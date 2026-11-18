import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';
import { randomUUID } from 'node:crypto';
let db: PGlite;
const userA = randomUUID(),
  userB = randomUUID();
let orgA: string,
  orgB: string,
  brandA: string,
  creatorA: string,
  campaignA: string,
  deliveryA: string,
  brandB: string,
  creatorB: string;
async function asUser(id: string) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)", [id]);
  await db.exec('set role authenticated');
}
async function createOrg(name: string) {
  return (await db.query<{ id: string }>('select public.create_organization($1) as id', [name]))
    .rows[0].id;
}
async function command(org: string, body: unknown) {
  return (
    await db.query<{ id: string }>('select public.workspace_command($1,$2::jsonb) as id', [
      org,
      JSON.stringify(body),
    ])
  ).rows[0].id;
}
beforeAll(async () => {
  db = new PGlite();
  await db.exec(
    `create role anon; create role authenticated; create schema auth; create table auth.users(id uuid primary key); grant usage on schema auth to authenticated; create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$; create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]); create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text); alter table storage.objects enable row level security; grant usage on schema storage to authenticated; grant select on storage.objects to authenticated; create function storage.foldername(text) returns text[] language sql immutable as $$select (string_to_array($1,'/'))[1:array_length(string_to_array($1,'/'),1)-1]$$;`,
  );
  for (const file of ['202611170001_schema.sql', '202611170002_commands.sql']) {
    const sql = await readFile(`supabase/migrations/${file}`, 'utf8');
    try {
      await db.exec(sql.replace('create extension if not exists pgcrypto;', ''));
    } catch (e) {
      const err = e as Error & {
        position?: string;
        internalPosition?: string;
        internalQuery?: string;
        where?: string;
      };
      throw new Error(
        `${file}: ${err.message} position=${err.position} internal=${err.internalPosition} context=${err.where} query=${err.internalQuery}`,
      );
    }
  }
  await db.query('insert into auth.users(id) values($1),($2)', [userA, userB]);
  await asUser(userA);
  orgA = await createOrg('Agência A');
  brandA = await command(orgA, { action: 'save', resource: 'brands', data: { name: 'Marca A' } });
  creatorA = await command(orgA, {
    action: 'save',
    resource: 'creators',
    data: { display_name: 'Criador A', handle: '@testeA', primary_platform: 'Instagram' },
  });
  campaignA = await command(orgA, {
    action: 'save',
    resource: 'campaigns',
    data: {
      name: 'Campanha A',
      brand_id: brandA,
      creator_ids: [creatorA],
      status: 'draft',
      start_date: '2026-11-01',
      due_date: '2026-12-31',
      assignee_id: userA,
    },
  });
  deliveryA = await command(orgA, {
    action: 'save',
    resource: 'deliverables',
    data: {
      title: 'Entrega A',
      campaign_id: campaignA,
      creator_id: creatorA,
      platform: 'Instagram',
      content_type: 'Reels',
      due_at: '2026-12-01T12:00:00Z',
      status: 'todo',
    },
  });
  await asUser(userB);
  orgB = await createOrg('Agência B');
  brandB = await command(orgB, { action: 'save', resource: 'brands', data: { name: 'Marca B' } });
  creatorB = await command(orgB, {
    action: 'save',
    resource: 'creators',
    data: { display_name: 'Criador B', handle: '@testeB', primary_platform: 'TikTok' },
  });
}, 60000);
afterAll(async () => {
  await db?.close();
});
describe('embedded PostgreSQL executes the actual migration/RLS SQL', () => {
  for (const table of [
    'brands',
    'creators',
    'campaigns',
    'deliverables',
    'organization_members',
    'subscriptions',
    'audit_logs',
    'comments',
  ])
    it(`isolates ${table} reads for organization B`, async () => {
      await asUser(userB);
      const r = await db.query(`select * from public.${table} where organization_id=$1`, [orgA]);
      expect(r.rows).toHaveLength(0);
    });
  it('denies direct SDK-style writes and cross-tenant commands', async () => {
    await asUser(userB);
    await expect(
      db.query('update public.brands set name=$1 where id=$2', ['Intrusão', brandA]),
    ).rejects.toThrow();
    await expect(
      db.query('delete from public.campaigns where id=$1', [campaignA]),
    ).rejects.toThrow();
    await expect(
      command(orgA, { action: 'archive', resource: 'brands', id: brandA, data: {} }),
    ).rejects.toThrow();
    await expect(
      command(orgB, { action: 'archive', resource: 'brands', id: brandA, data: {} }),
    ).rejects.toThrow();
    await expect(
      command(orgB, { action: 'comment', id: deliveryA, data: { body: 'Intrusão' } }),
    ).rejects.toThrow();
  });
  it('rejects cross-organization foreign keys through the real database', async () => {
    await db.exec('reset role');
    await expect(
      db.query(
        'insert into public.campaign_creators(organization_id,campaign_id,creator_id) values($1,$2,$3)',
        [orgA, campaignA, creatorB],
      ),
    ).rejects.toThrow();
    await asUser(userA);
    await expect(
      command(orgA, {
        action: 'save',
        resource: 'campaigns',
        data: {
          name: 'Mistura',
          brand_id: brandB,
          creator_ids: [creatorA],
          status: 'draft',
          start_date: '2026-11-01',
          due_date: '2026-12-31',
          assignee_id: userA,
        },
      }),
    ).rejects.toThrow();
  });
  it('blocks forged billing/ownership and anonymous RPCs', async () => {
    await asUser(userB);
    await expect(command(orgB, { action: 'billing', data: { plan: 'agency' } })).rejects.toThrow();
    await expect(
      command(orgB, {
        action: 'member',
        id: (
          await db.query<{ id: string }>(
            'select id from organization_members where organization_id=$1',
            [orgB],
          )
        ).rows[0].id,
        data: { role: 'member', status: 'inactive' },
      }),
    ).rejects.toThrow();
    await db.exec('reset role');
    await db.query("select set_config('request.jwt.claim.sub','',false)");
    await db.exec('set role anon');
    await expect(createOrg('Anonymous')).rejects.toThrow();
  });
  it('applies Storage RLS to an object tied to a delivery', async () => {
    await db.exec('reset role');
    const path = `${orgA}/${deliveryA}/sample.pdf`;
    await db.query('update public.deliverables set private_asset_path=$1 where id=$2', [
      path,
      deliveryA,
    ]);
    await db.query("insert into storage.objects(bucket_id,name) values('campaign-assets',$1)", [
      path,
    ]);
    await asUser(userB);
    expect((await db.query('select * from storage.objects')).rows).toHaveLength(0);
    await asUser(userA);
    expect((await db.query('select * from storage.objects')).rows).toHaveLength(1);
  });
  it('enforces member campaign assignment and non-member revocation', async () => {
    await db.exec('reset role');
    await db.query(
      "insert into public.organization_members(organization_id,user_id,role) values($1,$2,'member')",
      [orgA, userB],
    );
    await asUser(userB);
    expect(
      (await db.query('select * from campaigns where organization_id=$1', [orgA])).rows,
    ).toHaveLength(0);
    await db.exec('reset role');
    await db.query('update public.campaigns set assignee_id=$1 where id=$2', [userB, campaignA]);
    await asUser(userB);
    expect(
      (await db.query('select * from campaigns where organization_id=$1', [orgA])).rows,
    ).toHaveLength(1);
    await expect(
      command(orgA, { action: 'save', resource: 'brands', data: { name: 'Proibido' } }),
    ).rejects.toThrow();
    await db.exec('reset role');
    await db.query(
      "update organization_members set status='inactive' where organization_id=$1 and user_id=$2",
      [orgA, userB],
    );
    await asUser(userB);
    expect(
      (await db.query('select * from campaigns where organization_id=$1', [orgA])).rows,
    ).toHaveLength(0);
  });
});
