// Copies EvenLoad's privacy policy from its own site onto this one: node evenload-privacy.mjs
// .github/workflows/evenload-privacy.yml runs it every day. To copy from somewhere else, add the address.
import { readFileSync, writeFileSync } from 'node:fs';

const site = 'https://evenloadapp.com';
const to = new URL('./docs/evenload/privacy/index.html', import.meta.url);

const res = await fetch(process.argv[2] ?? `${site}/privacy`).catch((e) => {
  // Until evenloadapp.com has an address, its test site has the policy. Take this out once it does.
  if (e.cause?.code === 'ENOTFOUND' && !process.argv[2]) return fetch('https://dev.evenloadapp.com/privacy');
  throw e;
});
const article = (await res.text()).match(/<article[^>]*>(.*)<\/article>/s)?.[1];
const parts = article?.match(/^<h1>Privacy policy<\/h1><p class="legal-meta">(?:<span class="tag">(\w+)<\/span>)?(Last updated <time[^>]*>[^<]+<\/time>)<\/p>(.*)$/s);
if (!res.ok || !parts) throw new Error(`${res.url} isn't the privacy policy, or its layout has changed (${res.status})`);
const [, status, date, body] = parts;

// Nobody looks at the page before it goes live, so anything besides plain text, lists, links and tables stops here.
const plain = /<\/?(?:h3|p|ul|ol|li|strong|em|code|a|br|table|thead|tbody|tr|th|td)(?: (?:id|href|align)="[^"]*")*>/g;
const [other] = body.replace(plain, '').match(/<[^>]*>?/) ?? [];
if (other) throw new Error(`${res.url} has ${other} in it, which this copy doesn't handle yet`);

// On a phone a table turns into a list, so each cell carries its column's name, and the roles keep it a table to a screen reader.
const label = (table) => {
  const columns = [...table.matchAll(/<th(?: [^>]*)?>(.*?)<\/th>/g)].map(([, name]) => name.replace(/<[^>]*>/g, ''));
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
  // Links to EvenLoad's other pages have to leave this site.
  .replace(/href="\//g, `href="${site}/`)
  // The policy talks about codes like [PHONE_1]. In plain brackets, check.mjs would take one for a gap somebody forgot to fill in.
  .replace(/\[/g, '&#91;').replace(/\]/g, '&#93;');

const words = `<div class="text">
<!-- A copy of the policy on EvenLoad's own site, made by evenload-privacy.mjs. Change it there, not here. -->
<h1>EvenLoad privacy policy</h1>
<p class="date">${status ? `${status}. ` : ''}${date}</p>
${policy.trim()}
</div>
</main>`;
const page = readFileSync(to, 'utf8');
const next = page.replace(/<div class="text">.*<\/main>/s, () => words);
if (!next.includes(words)) throw new Error("This site's page has changed, so there's nowhere to put the policy");
if (next.length < page.length * 0.75) throw new Error(`${res.url} has lost a lot of its text, so it wasn't copied`);
writeFileSync(to, next);
console.log(next === page ? 'Already up to date.' : 'Updated. Now run node check.mjs, then push.');
