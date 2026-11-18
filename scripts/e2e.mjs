import { fork, spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { resolve } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
const url = 'http://127.0.0.1:3100';
await mkdir('.tooling', { recursive: true });
const log = createWriteStream('.tooling/e2e-server.log');
const env = {
  ...process.env,
  NODE_ENV: 'development',
  DEMO_MODE: 'true',
  DEMO_DATA_NAMESPACE: 'e2e',
  APP_URL: url,
  BILLING_MODE: 'demo',
  NEXT_TELEMETRY_DISABLED: '1',
  TURBOPACK: '1',
  __NEXT_DEV_SERVER: '1',
  NEXT_PRIVATE_WORKER: '1',
};
let server;
try {
  try {
    await fetch(url, { signal: AbortSignal.timeout(1000) });
    throw new Error('A porta 3100 já está ocupada; pare somente o servidor deste projeto.');
  } catch (error) {
    if (error instanceof Error && error.message.startsWith('A porta')) throw error;
  }
  server = fork(resolve('scripts/test-server.mjs'), {
    execPath: process.execPath,
    env,
    stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
    windowsHide: true,
  });
  server.stdout.pipe(log, { end: false });
  server.stderr.pipe(log, { end: false });
  const deadline = Date.now() + 120000;
  let ready = false;
  while (Date.now() < deadline) {
    if (server.exitCode !== null)
      throw new Error(
        'O servidor de teste encerrou antes de iniciar. Veja .tooling/e2e-server.log.',
      );
    try {
      ready = (await fetch(url, { signal: AbortSignal.timeout(1000) })).ok;
    } catch {
      /* startup */
    }
    if (ready) break;
    await sleep(250);
  }
  if (!ready) throw new Error('Tempo esgotado ao iniciar servidor de teste.');
  const test = spawn(
    process.execPath,
    [resolve('node_modules/@playwright/test/cli.js'), 'test', ...process.argv.slice(2)],
    { env, stdio: 'inherit', windowsHide: true },
  );
  process.exitCode = await new Promise((resolveExit, reject) => {
    test.once('exit', (code) => resolveExit(code ?? 1));
    test.once('error', reject);
  });
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Falha no E2E.');
  process.exitCode = 1;
} finally {
  if (server && server.exitCode === null) {
    server.send('stop');
    await Promise.race([
      new Promise((resolveExit) => server.once('exit', resolveExit)),
      sleep(5000),
    ]);
    if (server.exitCode === null) server.kill();
  }
  log.end();
}
