import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const [tool, ...args] = process.argv.slice(2);
const localPath = resolve('.tooling/node-path.txt');
const [major, minor] = process.versions.node.split('.').map(Number);
const compatible = major > 24 || (major === 24 && minor >= 15);
const node =
  process.env.CREATOR_NODE_PATH ||
  (compatible
    ? process.execPath
    : existsSync(localPath)
      ? readFileSync(localPath, 'utf8').trim()
      : '');
if (!node || !existsSync(node)) {
  console.error('Use Node.js 24.15+ ou defina CREATOR_NODE_PATH para um executável compatível.');
  process.exit(1);
}
const entries = {
  next: 'next/dist/bin/next',
  tsc: 'typescript/bin/tsc',
  eslint: 'eslint/bin/eslint.js',
  vitest: 'vitest/vitest.mjs',
  playwright: '@playwright/test/cli.js',
  prettier: 'prettier/bin/prettier.cjs',
  tsx: 'tsx/dist/cli.mjs',
  e2e: '../scripts/e2e.mjs',
};
if (!entries[tool]) throw new Error('Ferramenta não permitida.');
const result = spawnSync(node, [resolve('node_modules', entries[tool]), ...args], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NEXT_TELEMETRY_DISABLED: '1',
    PATH: `${resolve(node, '..')}${process.platform === 'win32' ? ';' : ':'}${process.env.PATH}`,
  },
});
process.exit(result.status ?? 1);
