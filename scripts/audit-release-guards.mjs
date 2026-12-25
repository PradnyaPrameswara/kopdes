import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const domain = 'kopdesmerahputih.web.id';
const expectedSite = 'https://' + domain;
const routes = ['', 'tujuan', 'gerai', 'keanggotaan', 'tentang', 'lokasi', 'faq', 'daftar'];

if (!existsSync('dist/CNAME')) {
  throw new Error('Missing dist/CNAME for custom domain deployment');
}

const cname = readFileSync('dist/CNAME', 'utf8').trim();

if (cname !== domain) {
  throw new Error('Unexpected dist/CNAME value: ' + cname);
}

const robots = readFileSync('dist/robots.txt', 'utf8');

if (!/^Allow:\s*\/$/m.test(robots)) {
  throw new Error('Production robots.txt must allow crawling');
}

if (!robots.includes('Sitemap: ' + expectedSite + '/sitemap-index.xml')) {
  throw new Error('Production robots.txt must declare sitemap-index.xml');
}

if (!existsSync('dist/sitemap-index.xml') || !existsSync('dist/sitemap-0.xml')) {
  throw new Error('Missing generated sitemap files in dist/');
}

const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');

if (!sitemap.includes(expectedSite + '/')) {
  throw new Error('Generated sitemap does not target ' + expectedSite);
}

if (sitemap.includes('/404')) {
  throw new Error('Generated sitemap must exclude the 404 error page');
}

for (const route of routes) {
  const page = readFileSync(join('dist', route, 'index.html'), 'utf8');

  if (!/<meta\s+name="robots"\s+content="index, follow"/.test(page)) {
    throw new Error('Expected indexable robots meta at route /' + route);
  }
}

if (!existsSync('dist/404.html')) {
  throw new Error('Missing custom dist/404.html');
}

const notFoundPage = readFileSync('dist/404.html', 'utf8');

if (!/<meta\s+name="robots"\s+content="noindex, nofollow"/.test(notFoundPage)) {
  throw new Error('Custom 404.html must remain noindex, nofollow');
}

console.log('PASS production release guard: CNAME, robots.txt, sitemap, 8 indexable routes, and noindex 404.html.');
