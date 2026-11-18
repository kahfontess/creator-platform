import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { seed, checkPassword, hashPassword } from '@/server/repositories/demo-store';
import { context, execute, snapshot } from '@/server/repositories/demo-workspace';
import {
  dashboard,
  checkTransition,
  creatorSchema,
  campaignSchema,
  deliverableSchema,
  commandSchema,
  findEntity,
} from '@/domain/rules';
import type { Context, Database, Resource } from '@/domain/model';
import { isDemo } from '@/server/config';
let db: Database, a: Context, b: Context;
beforeEach(() => {
  db = seed();
  a = context(db, db.users[0].id);
  b = context(db, db.users[1].id);
});
afterEach(() => vi.unstubAllEnvs());
describe('tenants, roles and integrity', () => {
  it('creates a campaign with minimal API fields', () => {
    const id = execute(db, a, {
      action: 'save',
      resource: 'campaigns',
      data: {
        name: 'Campanha API',
        brand_id: db.brands[0].id,
        creator_ids: [db.creators[0].id],
        status: 'draft',
        start_date: '2026-01-01',
        due_date: '2030-12-31',
        assignee_id: a.user_id,
      },
    });
    expect(db.campaigns.find((c) => c.id === id)?.status).toBe('draft');
  });
  it('returns only the active tenant snapshot', () => {
    expect(snapshot(db, b).brands).toEqual([]);
    expect(snapshot(db, a).organizations).toHaveLength(1);
    expect(() => context(db, b.user_id, a.organization_id)).toThrow();
  });
  for (const resource of ['brands', 'creators', 'campaigns', 'deliverables'] as Resource[])
    it(`blocks reading/editing/archiving foreign ${resource}`, () => {
      const id = db[resource][0].id;
      expect(() => findEntity(db, b, resource, id)).toThrow('Registro não encontrado');
      expect(() => execute(db, b, { action: 'save', resource, id, data: {} })).toThrow();
      expect(() => execute(db, b, { action: 'archive', resource, id, data: {} })).toThrow();
    });
  it('rejects brand and creator IDs from another tenant', () => {
    const foreign = execute(db, b, {
      action: 'save',
      resource: 'brands',
      data: { name: 'Marca B' },
    });
    const c = db.campaigns[0];
    expect(() =>
      execute(db, a, {
        action: 'save',
        resource: 'campaigns',
        id: c.id,
        data: {
          name: c.name,
          brand_id: foreign,
          creator_ids: c.creator_ids,
          status: c.status,
          start_date: c.start_date,
          due_date: c.due_date,
          assignee_id: a.user_id,
        },
      }),
    ).toThrow();
  });
  it('restricts a member to assigned campaigns, and hides billing', () => {
    const member = { ...a, user_id: b.user_id, role: 'member' as const };
    expect(snapshot(db, member).campaigns).toEqual([]);
    expect(snapshot(db, member).subscriptions).toEqual([]);
    expect(() => execute(db, member, { action: 'billing', data: { plan: 'agency' } })).toThrow();
  });
  it('does not allow a member to manage directories or membership', () => {
    const member = { ...a, role: 'member' as const };
    expect(() =>
      execute(db, member, { action: 'save', resource: 'brands', data: { name: 'Teste' } }),
    ).toThrow();
    expect(() =>
      execute(db, member, {
        action: 'member',
        id: db.organization_members[0].id,
        data: { role: 'admin', status: 'inactive' },
      }),
    ).toThrow();
  });
  it('prevents admins from removing the owner', () => {
    expect(() =>
      execute(
        db,
        { ...a, role: 'admin' },
        {
          action: 'member',
          id: db.organization_members[0].id,
          data: { role: 'member', status: 'inactive' },
        },
      ),
    ).toThrow();
  });
  it('enforces creator limits on the backend', () => {
    for (let i = 0; i < 3; i++)
      execute(db, a, {
        action: 'save',
        resource: 'creators',
        data: { display_name: `Fictício ${i}`, handle: `@demo${i}`, primary_platform: 'Instagram' },
      });
    expect(() =>
      execute(db, a, {
        action: 'save',
        resource: 'creators',
        data: { display_name: 'Sexto', handle: '@sexto', primary_platform: 'TikTok' },
      }),
    ).toThrow('Limite');
  });
  it('blocks closed campaigns with pending deliveries and invalid transitions', () => {
    const c = db.campaigns[0];
    const data = {
      name: c.name,
      brand_id: c.brand_id,
      creator_ids: c.creator_ids,
      start_date: c.start_date,
      due_date: c.due_date,
      assignee_id: a.user_id,
      status: 'completed',
    };
    expect(() => execute(db, a, { action: 'save', resource: 'campaigns', id: c.id, data })).toThrow(
      'Conclua',
    );
    expect(() => checkTransition('campaigns', 'draft', 'completed')).toThrow();
    expect(() => checkTransition('deliverables', 'todo', 'approved')).toThrow();
  });
  it('archives without deleting history and records audit authorship', () => {
    const id = db.creators[0].id;
    execute(db, a, { action: 'archive', resource: 'creators', id, data: {} });
    expect(db.creators[0].status).toBe('archived');
    expect(db.deliverables.some((d) => d.creator_id === id)).toBe(true);
    expect(db.audit_logs.at(-1)?.actor_user_id).toBe(a.user_id);
  });
  it('calculates late and review counters from the actual records', () => {
    expect(dashboard(snapshot(db, a).campaigns, snapshot(db, a).deliverables)).toEqual({
      active: 1,
      pending: 3,
      late: 1,
      review: 1,
    });
    db.deliverables[0].status = 'approved';
    expect(dashboard(db.campaigns, db.deliverables).late).toBe(0);
  });
  it('records a private comment and refuses cross-tenant comments', () => {
    const id = db.deliverables[0].id;
    execute(db, a, { action: 'comment', id, data: { body: 'Ajuste fictício' } });
    expect(db.comments[0].actor_user_id).toBe(a.user_id);
    expect(() => execute(db, b, { action: 'comment', id, data: { body: 'Intrusão' } })).toThrow();
  });
  it('creates a linked delivery and progresses through submission and approval', () => {
    const c = db.campaigns[0];
    const data = {
      title: 'Entrega de regressão',
      campaign_id: c.id,
      creator_id: c.creator_ids[0],
      platform: 'Instagram',
      content_type: 'Reels',
      due_at: new Date().toISOString(),
      status: 'todo',
      submission_url: '',
    };
    const id = execute(db, a, { action: 'save', resource: 'deliverables', data });
    for (const status of ['in_progress', 'submitted', 'approved'])
      execute(db, a, {
        action: 'save',
        resource: 'deliverables',
        id,
        data: {
          ...data,
          status,
          submission_url: status === 'in_progress' ? '' : 'https://example.com/conteudo',
        },
      });
    expect(db.deliverables.find((d) => d.id === id)?.status).toBe('approved');
  });
});
describe('validation and authentication boundaries', () => {
  it('rejects invalid email, money, dates and protocol', () => {
    expect(
      creatorSchema.safeParse({
        display_name: 'Nome',
        handle: '@teste',
        primary_platform: 'Instagram',
        email: 'inválido',
      }).success,
    ).toBe(false);
    expect(campaignSchema.safeParse({}).success).toBe(false);
    const d = db.deliverables[0];
    const values = {
      title: d.title,
      campaign_id: d.campaign_id,
      creator_id: d.creator_id,
      platform: d.platform,
      content_type: d.content_type,
      due_at: d.due_at,
      submission_url: 'javascript:alert(1)',
    };
    expect(deliverableSchema.safeParse(values).success).toBe(false);
    expect(
      commandSchema.safeParse({ action: 'save', organization_id: b.organization_id, data: {} })
        .success,
    ).toBe(false);
  });
  it('stores salted password hashes, not passwords', () => {
    const h = hashPassword('ficticia-muito-segura');
    expect(h).not.toContain('ficticia');
    expect(checkPassword('ficticia-muito-segura', h)).toBe(true);
    expect(checkPassword('incorreta', h)).toBe(false);
  });
  it('does not activate demo in a production runtime', () => {
    vi.stubEnv('DEMO_MODE', 'true');
    vi.stubEnv('NODE_ENV', 'production');
    expect(isDemo()).toBe(false);
    vi.stubEnv('NODE_ENV', 'development');
    expect(isDemo()).toBe(true);
  });
});
