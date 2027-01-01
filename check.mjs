// Checks the site before it's pushed: node check.mjs
// Add --live to also try every link that goes to another website.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('./docs/', import.meta.url));
const all = readdirSync(root, { recursive: true }).map(String).filter((f) => statSync(join(root, f)).isFile());
const pages = all.filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((f) => [f, readFileSync(join(root, f), 'utf8')]));
const problems = [];
const used = new Set(['index.html', '404.html', 'site.css', 'CNAME', '.nojekyll', 'fonts/OFL.txt']);
const outside = new Set();

// Where an address on the site lands, or null if there's nothing there.
const file = (path) => {
  const f = relative(root, join(root, path.endsWith('/') ? path + 'index.html' : path));
  return existsSync(join(root, f)) && statSync(join(root, f)).isFile() ? f : null;
};

const follow = (from, address) => {
  if (address.startsWith('mailto:')) return;
  if (/^https?:/.test(address)) {
    const url = new URL(address);
    if (url.host !== 'polzinproductions.com') return void outside.add(address);
    address = url.pathname;
  }
  if (!/^[/#]/.test(address)) return void problems.push(`${from}: "${address}" should start with a slash`);
  const [path, id] = address.split('#');
  const to = path ? file(path) : from;
  if (!to) return void problems.push(`${from}: nothing at ${address}`);
  used.add(to);
  if (id && !html[to]?.includes(`id="${id}"`)) problems.push(`${from}: no "${id}" on ${to}`);
};

const part = (page, tag) => html[page].match(new RegExp(`<${tag}[ >].*?</${tag}>`, 's'))?.[0];
const titles = new Map();
for (const page of pages) {
  const text = html[page];
  for (const [, address] of text.matchAll(/(?:href|src)="([^"]*)"/g)) follow(page, address);
  for (const [, address] of text.matchAll(/property="og:(?:image|url)" content="([^"]*)"/g)) follow(page, address);
  const title = text.match(/<title>(.+?)<\/title>/)?.[1];
  if (!title) problems.push(`${page}: no title`);
  else if (titles.has(title)) problems.push(`${page}: same title as ${titles.get(title)}`);
  titles.set(title, page);
  if (!/<meta name="description" content="[^"]+">/.test(text)) problems.push(`${page}: no description`);
  if ((text.match(/<h1[ >]/g) ?? []).length !== 1) problems.push(`${page}: needs exactly one h1`);
  for (const [img] of text.matchAll(/<img [^>]*>/g)) if (!/ alt="/.test(img)) problems.push(`${page}: no alt on ${img}`);
  for (const [gap] of text.matchAll(/\[[^\]]+\]|<mark>|TODO|lorem ipsum/gi)) problems.push(`${page}: unfinished: ${gap}`);
  if (/<script|<iframe|<form/.test(text)) problems.push(`${page}: has a script, frame or form, and the privacy page says there's nothing like that`);
  const canonical = text.match(/rel="canonical" href="https:\/\/polzinproductions\.com([^"]*)"/)?.[1];
  if (page !== '404.html' && (!canonical || file(canonical) !== page)) problems.push(`${page}: the canonical address isn't its own`);
  for (const tag of ['header', 'footer']) if (part(page, tag) !== part('index.html', tag)) problems.push(`${page}: its ${tag} isn't the same as the front page's`);
}
for (const [, address] of readFileSync(join(root, 'site.css'), 'utf8').matchAll(/url\(([^)]+)\)/g)) follow('site.css', address);
for (const path of ['/privacy/', '/evenload/privacy/', '/gladiators/support/', '/gladiators/privacy/', '/tuesday/support/', '/tuesday/privacy/']) if (!file(path)) problems.push(`${path}: the app stores link here, and it's gone`);
for (const f of all) if (!used.has(f)) problems.push(`${f}: nothing uses it`);

if (process.argv.includes('--live')) {
  await Promise.all([...outside].map(async (url) => {
    const res = await fetch(url, { signal: AbortSignal.timeout(15000) }).catch((e) => ({ ok: false, status: e.cause?.code ?? e.name }));
    // LinkedIn answers 999 to anything that isn't a browser, whether or not the page is there.
    if (!res.ok && res.status !== 999) problems.push(`${url}: ${res.status}`);
  }));
}

console.log(problems.length ? problems.join('\n') : `${pages.length} pages, no problems.`);
process.exitCode = problems.length ? 1 : 0;
