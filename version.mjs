// Run before publishing: node version.mjs
// Adds a short fingerprint to every CSS and JS link, so browsers fetch a changed file straight away
// instead of reusing the old one they saved.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const root = new URL('./', import.meta.url);
for (const page of readdirSync(root).filter((name) => name.endsWith('.html'))) {
  const html = readFileSync(new URL(page, root), 'utf8');
  const updated = html.replace(/(href|src)="((?:css|js)\/[^"?]+)(?:\?v=\w+)?"/g, (_, attribute, file) => {
    const hash = createHash('sha256').update(readFileSync(new URL(file, root))).digest('hex').slice(0, 8);
    return `${attribute}="${file}?v=${hash}"`;
  });
  if (updated !== html) writeFileSync(new URL(page, root), updated);
}
