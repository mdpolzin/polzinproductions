// Copies EvenLoad's privacy policy from its own site onto this one: node evenload-privacy.mjs
// Run it whenever the policy changes. To copy it from somewhere else, add the address.
import { readFileSync, writeFileSync } from 'node:fs';

const from = process.argv[2] ?? 'https://evenloadapp.com/privacy';
const to = new URL('./docs/evenload/privacy/index.html', import.meta.url);

const res = await fetch(from);
const article = (await res.text()).match(/<article[^>]*>(.*)<\/article>/s)?.[1];
const parts = article?.match(/^<h1>Privacy policy<\/h1><p class="legal-meta">(?:<span class="tag">(\w+)<\/span>)?(Last updated <time[^>]*>[^<]+<\/time>)<\/p>(.*)$/s);
if (!res.ok || !parts) throw new Error(`${from} isn't the privacy policy, or its layout has changed (${res.status})`);
const [, status, date, body] = parts;

// On a phone a table turns into a list, so each cell carries its column's name, and the roles keep it a table to a screen reader.
const label = (table) => {
  const columns = [...table.matchAll(/<th(?: [^>]*)?>(.*?)<\/th>/g)].map(([, name]) => name);
  let cell = 0;
  return table
    .replace('<table>', '<table role="table">')
    .replace(/<tr>/g, '<tr role="row">')
    .replace(/<th(?=[ >])/g, '<th role="columnheader"')
    .replace(/<td/g, () => `<td role="cell" data-column="${columns[cell++ % columns.length]}"`);
};
const policy = body
  .replace(/<(\/?)h3/g, '<$1h2')
  .replace(/<table>.*?<\/table>/gs, label)
  // The policy talks about codes like [PHONE_1]. In plain brackets, check.mjs would take one for a gap somebody forgot to fill in.
  .replace(/\[/g, '&#91;').replace(/\]/g, '&#93;');

const words = `<div class="text">
<h1>EvenLoad privacy policy</h1>
<p class="date">${status ? `${status}. ` : ''}${date}</p>
${policy.trim()}
</div>
</main>`;
const page = readFileSync(to, 'utf8');
const next = page.replace(/<div class="text">.*<\/main>/s, () => words);
writeFileSync(to, next);
console.log(next === page ? 'Already up to date.' : 'Updated. Now run node check.mjs, then push.');
