import 'server-only';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import type { Database } from '@/domain/model';
import { assertDemo } from '../config';

export const hashToken = (s: string) => createHash('sha256').update(s).digest('hex');
export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return `${salt}:${scryptSync(password, salt, 64).toString('hex')}`;
}
export function checkPassword(password: string, hash: string) {
  const [salt, value] = hash.split(':');
  if (!salt || !value) return false;
  const given = scryptSync(password, salt, 64);
  const expected = Buffer.from(value, 'hex');
  return given.length === expected.length && timingSafeEqual(given, expected);
}
export function seed(): Database {
  const now = new Date();
  const at = now.toISOString();
  const day = (n: number) => new Date(now.getTime() + n * 86400000).toISOString();
  const org = randomUUID(),
    other = randomUUID(),
    user = randomUUID(),
    userB = randomUUID();
  const brand = randomUUID(),
    creator = randomUUID(),
    creator2 = randomUUID(),
    campaign = randomUUID();
  const base = { organization_id: org, created_at: at, updated_at: at };
  return {
    users: [
      {
        id: user,
        email: 'gestao@aurora.example',
        name: 'Ana',
        password_hash: hashPassword(randomBytes(32).toString('hex')),
      },
      {
        id: userB,
        email: 'gestao@orbita.example',
        name: 'Bruno',
        password_hash: hashPassword(randomBytes(32).toString('hex')),
      },
    ],
    sessions: [],
    organizations: [
      {
        id: org,
        name: 'Aurora Studio',
        slug: `aurora-${org.slice(0, 8)}`,
        owner_id: user,
        created_at: at,
      },
      {
        id: other,
        name: 'Órbita Agência',
        slug: `orbita-${other.slice(0, 8)}`,
        owner_id: userB,
        created_at: at,
      },
    ],
    organization_members: [
      { id: randomUUID(), organization_id: org, user_id: user, role: 'owner', status: 'active' },
      { id: randomUUID(), organization_id: other, user_id: userB, role: 'owner', status: 'active' },
    ],
    brands: [
      {
        ...base,
        id: brand,
        name: 'Nativa',
        contact_name: 'Equipe de marca',
        email: '',
        notes: 'Marca fictícia de bem-estar.',
        status: 'active',
      },
    ],
    creators: [
      {
        ...base,
        id: creator,
        display_name: 'Marina Costa',
        handle: '@marinacosta.demo',
        primary_platform: 'Instagram',
        email: '',
        status: 'active',
      },
      {
        ...base,
        id: creator2,
        display_name: 'Lucas Almeida',
        handle: '@lucas.demo',
        primary_platform: 'TikTok',
        email: '',
        status: 'active',
      },
    ],
    campaigns: [
      {
        ...base,
        id: campaign,
        name: 'Essencial é ser você',
        description:
          'Apresentar a linha de cuidados naturais em uma rotina real. Tom leve, próximo e sem promessas de resultado.',
        brand_id: brand,
        creator_ids: [creator, creator2],
        status: 'active',
        start_date: day(-7).slice(0, 10),
        due_date: day(14).slice(0, 10),
        budget_brl_cents: 1250000,
        created_by: user,
        assignee_id: user,
      },
    ],
    deliverables: [
      {
        ...base,
        id: randomUUID(),
        campaign_id: campaign,
        creator_id: creator,
        title: 'Reels · Minha rotina essencial',
        platform: 'Instagram',
        content_type: 'Reels',
        briefing: 'Vídeo vertical de 30 segundos. Incluir identificação publicitária.',
        due_at: day(-1),
        status: 'in_progress',
        submission_url: '',
      },
      {
        ...base,
        id: randomUUID(),
        campaign_id: campaign,
        creator_id: creator2,
        title: 'Vídeo · Um momento de pausa',
        platform: 'TikTok',
        content_type: 'Vídeo',
        briefing: 'Apresentação criativa com foco na textura e experiência.',
        due_at: day(2),
        status: 'submitted',
        submission_url: 'https://example.com/conteudo-demonstrativo',
      },
      {
        ...base,
        id: randomUUID(),
        campaign_id: campaign,
        creator_id: creator,
        title: 'Stories · Bastidores da criação',
        platform: 'Instagram',
        content_type: 'Stories',
        briefing: 'Sequência de três stories com contexto da campanha.',
        due_at: day(5),
        status: 'todo',
        submission_url: '',
      },
    ],
    audit_logs: [
      {
        ...base,
        id: randomUUID(),
        actor_user_id: user,
        action: 'created',
        entity_type: 'campaigns',
        entity_id: campaign,
        summary: 'Campanha criada na demonstração',
      },
    ],
    comments: [],
    subscriptions: [
      {
        ...base,
        id: randomUUID(),
        plan: 'studio',
        status: 'trialing',
        external_subscription_id: null,
        period_end: day(30),
      },
    ],
    webhook_events: [],
  };
}
const state = globalThis as typeof globalThis & { creatorStoreQueue?: Promise<unknown> };
export async function transact<T>(fn: (db: Database) => T | Promise<T>): Promise<T> {
  assertDemo();
  const result = (state.creatorStoreQueue ?? Promise.resolve())
    .catch(() => undefined)
    .then(async () => {
      const directory = resolve(
        process.cwd(),
        '.demo',
        process.env.DEMO_DATA_NAMESPACE === 'e2e' ? 'e2e' : 'local',
      );
      await mkdir(directory, { recursive: true });
      const path = resolve(directory, 'data.json');
      let db: Database;
      try {
        db = JSON.parse(await readFile(path, 'utf8')) as Database;
      } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
        db = seed();
      }
      const value = await fn(db);
      const temp = `${path}.${randomUUID()}.tmp`;
      await writeFile(temp, JSON.stringify(db), { mode: 0o600 });
      await rename(temp, path);
      return value;
    });
  state.creatorStoreQueue = result;
  return result;
}
