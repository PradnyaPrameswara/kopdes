import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const documents = [
  { label: 'home', filename: join('dist', 'index.html') },
  { label: 'tujuan', filename: join('dist', 'tujuan', 'index.html') },
  { label: 'gerai', filename: join('dist', 'gerai', 'index.html') },
  { label: 'keanggotaan', filename: join('dist', 'keanggotaan', 'index.html') },
  { label: 'tentang', filename: join('dist', 'tentang', 'index.html') },
  { label: 'lokasi', filename: join('dist', 'lokasi', 'index.html') },
  { label: 'faq', filename: join('dist', 'faq', 'index.html') },
  { label: 'daftar', filename: join('dist', 'daftar', 'index.html') },
  { label: '404', filename: join('dist', '404.html') },
];

const failures = [];

for (const doc of documents) {
  const html = readFileSync(doc.filename, 'utf8');
  const attributes = [...html.matchAll(/\b(?:href|src|srcset|imagesrcset|data-fallback-src|data-fallback-srcset)\s*=\s*["']([^"']*)["']/g)];
  const headingCount = [...html.matchAll(/<h1\b/g)].length;

  if (headingCount !== 1) failures.push(doc.label + ': expected one H1, got ' + headingCount);

  for (const [, value] of attributes) {
    for (const part of value.split(',')) {
      const url = part.trim().split(/\s+/)[0];

      if (!url.startsWith('/') || url.startsWith('//')) continue;

      const [pathname, hash] = url.split('#');
      const clean = pathname.split('?')[0];
      const target = clean === '/' ? 'dist/index.html' : join('dist', clean.replace(/^[/]+/, ''));

      const resolved = clean.endsWith('/') || !clean.includes('.', clean.lastIndexOf('/') + 1)
        ? join(target, 'index.html')
        : target;

      const correct = clean === '/' ? 'dist/index.html' : resolved;

      if (!existsSync(correct)) failures.push(doc.label + ': missing internal target ' + url);

      if (hash && clean === '/' && !html.includes('id="' + hash + '"')) {
        const home = readFileSync('dist/index.html', 'utf8');

        if (!home.includes('id="' + hash + '"')) failures.push(doc.label + ': missing homepage anchor ' + hash);
      }
    }
  }

  console.log('CHECK navigation and semantics /' + doc.label);
}

if (failures.length) {
  for (const failure of failures) console.error('FAIL ' + failure);

  process.exitCode = 1;
} else {
  console.log('PASS all routes + 404.html local links, asset paths, and single H1 headings.');
}
