import nextEnv from '@next/env';
import { Client } from 'pg';
import { readdir, readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
nextEnv.loadEnvConfig(process.cwd());
const raw = process.env.LOCAL_DATABASE_URL;
if (!raw) throw new Error('Configure LOCAL_DATABASE_URL para o PostgreSQL local.');
const url = new URL(raw);
if (
  !['127.0.0.1', 'localhost', '[::1]'].includes(url.hostname) ||
  url.port !== '54322' ||
  url.pathname !== '/postgres'
)
  throw new Error('Operação recusada: apenas banco postgres em loopback:54322.');
const mode = process.argv[2];
if (!['migrate', 'test'].includes(mode))
  throw new Error('Use migrate ou test. Não há reset destrutivo.');
const client = new Client({ connectionString: raw, connectionTimeoutMillis: 3000 });
try {
  await client.connect();
  if (mode === 'migrate') {
    await client.query('create schema if not exists creator_migrations');
    await client.query(
      'create table if not exists creator_migrations.applied(version text primary key,applied_at timestamptz not null default now())',
    );
    for (const file of (await readdir('supabase/migrations'))
      .filter((f) => f.endsWith('.sql'))
      .sort()) {
      if (
        (await client.query('select 1 from creator_migrations.applied where version=$1', [file]))
          .rowCount
      )
        continue;
      const sql = await readFile(`supabase/migrations/${file}`, 'utf8');
      await client.query('begin');
      try {
        await client.query(sql);
        await client.query('insert into creator_migrations.applied(version) values($1)', [file]);
        await client.query('commit');
        console.log(`Migração aplicada: ${file}`);
      } catch {
        await client.query('rollback');
        throw new Error(
          `Migração falhou: ${file}. Transação revertida; consulte o banco local sem compartilhar segredos.`,
        );
      }
    }
  } else {
    await client.query('begin');
    const a = randomUUID(),
      b = randomUUID();
    await client.query('insert into auth.users(id) values($1),($2)', [a, b]);
    const auth = async (id: string) => {
      await client.query('reset role');
      await client.query("select set_config('request.jwt.claim.sub',$1,true)", [id]);
      await client.query('set local role authenticated');
    };
    await auth(a);
    const org = (await client.query("select public.create_organization('Agência teste A') as id"))
      .rows[0].id;
    const brand = (
      await client.query('select public.workspace_command($1,$2::jsonb) as id', [
        org,
        JSON.stringify({ action: 'save', resource: 'brands', data: { name: 'Marca isolada A' } }),
      ])
    ).rows[0].id;
    await auth(b);
    await client.query("select public.create_organization('Agência teste B')");
    if ((await client.query('select * from brands where id=$1', [brand])).rowCount !== 0)
      throw new Error('RLS de leitura falhou.');
    await client.query('savepoint denied');
    let denied = false;
    try {
      await client.query('delete from brands where id=$1', [brand]);
    } catch {
      denied = true;
    }
    await client.query('rollback to denied');
    if (!denied) throw new Error('DELETE indevido foi permitido.');
    await client.query('savepoint denied_rpc');
    denied = false;
    try {
      await client.query('select public.workspace_command($1,$2::jsonb)', [
        org,
        JSON.stringify({ action: 'archive', resource: 'brands', id: brand, data: {} }),
      ]);
    } catch {
      denied = true;
    }
    await client.query('rollback to denied_rpc');
    if (!denied) throw new Error('RPC cross-tenant foi permitida.');
    await client.query('rollback');
    console.log('RLS local: leitura, DELETE e RPC cross-tenant bloqueados; fixtures revertidas.');
  }
} catch (e) {
  console.error(
    e instanceof Error && e.message.startsWith('Migração')
      ? e.message
      : 'Banco local indisponível ou teste SQL falhou. Nenhuma credencial foi registrada.',
  );
  process.exitCode = 1;
} finally {
  await client.end();
}
