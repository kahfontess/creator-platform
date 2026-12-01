import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = resolve(root, 'dist/presentation');
await mkdir(resolve(destination, 'screens'), { recursive: true });
// Deliberate allowlist: the public artifact never traverses the application or local data.
const files = [
  ['presentation/index.html', 'index.html'],
  ['presentation/style.css', 'style.css'],
  ['presentation/tour.js', 'tour.js'],
  ['evidence/dashboard-desktop.png', 'screens/dashboard-desktop.png'],
  ['evidence/dashboard-mobile.png', 'screens/dashboard-mobile.png'],
];
for (const [source, target] of files) await copyFile(resolve(root, source), resolve(destination, target));
await writeFile(resolve(destination, '.nojekyll'), '', 'utf8');
const html = await readFile(resolve(destination, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"#]+)"/g)) {
  const reference = match[1];
  if (/^https:\/\/github\.com\/kahfontess\/creator-platform(?:$|\/)/.test(reference)) continue;
  if (reference.includes('..') || reference.startsWith('/') || reference.includes(':')) throw new Error(`Unexpected public reference: ${reference}`);
  await readFile(resolve(destination, reference));
}
console.log(`Presentation built: ${destination} (5 allowlisted assets + .nojekyll; no app data or environment files).`);
