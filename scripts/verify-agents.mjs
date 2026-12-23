import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const read = path => readFile(join('dist', path), 'utf8');
const json = async path => JSON.parse(await read(path));
const robots = await read('robots.txt');
const root = new URL('.', robots.match(/^Sitemap: (.+)$/m)[1]).href;
assert.deepEqual(robots.match(/^Content-Signal:.*$/gmi), ['Content-Signal: search=yes, ai-input=yes']);
const pathFor = url => {
  assert(url.startsWith(root) && new URL(url).href === url, 'Off-site or invalid canonical URL ' + url);
  return url.slice(root.length).split('#')[0];
};

// Pages now includes hidden paths. Fail closed on anything except the generated files.
const hidden = [
  '.well-known/api-catalog', '.well-known/ai-catalog.json', '.well-known/agent-skills/index.json',
  '.well-known/agent-skills/read-pepper-plum/SKILL.md',
];
const files = [];
async function walk(dir = '') {
  for (const entry of await readdir(join('dist', dir), { withFileTypes: true })) {
    const path = dir + entry.name;
    assert(!entry.isSymbolicLink(), 'Unexpected symlink ' + path);
    if (entry.isDirectory()) await walk(path + '/');
    else files.push(path);
  }
}
await walk();
assert.deepEqual(files.filter(p => /(^|\/)\./.test(p)).sort(), [...hidden].sort());

const guide = await read('llms.txt');
const full = await read('llms-full.txt');
const documents = new Map();
for (const [, url] of (await read('sitemap.xml')).matchAll(/<loc>([^<]+)<\/loc>/g)) {
  const html = await read(pathFor(url) + 'index.html');
  const links = [...html.matchAll(/<link rel="(alternate|describedby)" type="text\/markdown" href="([^"]+)"/g)];
  assert.equal(links.length, 1, url);
  const [, rel, alternate] = links[0];
  const summary = html.includes('id="policy-body"');
  assert.equal(rel, summary ? 'describedby' : 'alternate');
  assert.equal(alternate, url + (summary ? 'summary.md' : 'index.md'));
  const text = await read(pathFor(alternate));
  assert(text.startsWith('# ') && text.includes(`[Source](${url})`) && full.includes(`[Source](${url})`));
  if (summary) assert(text.includes('[full policy]') && text.includes('Effective:'));
  for (const resource of ['llms.txt', 'llms-full.txt', 'catalog.json', 'openapi.json', ...hidden.slice(0, 3)]) {
    assert(html.includes('href="' + root + resource + '"'), url + ' missing ' + resource);
  }
  documents.set(url, text);
}

const catalog = await json('catalog.json');
const api = await json('openapi.json');
assert.equal(api.servers[0].url + '/catalog.json', root + 'catalog.json');
assert.deepEqual(Object.keys(api.paths['/catalog.json']), ['get']);
assert.equal(catalog.support, root + 'contact/');
const { linkset } = await json(hidden[0]);
assert.equal(linkset[0].anchor, root + 'catalog.json');
assert.equal(linkset[0]['service-desc'][0].href, root + 'openapi.json');
for (const entry of (await json(hidden[1])).entries) assert(files.includes(pathFor(entry.url)));
const [skill] = (await json(hidden[2])).skills;
assert.equal(skill.url, root + hidden[3]);
const contents = await read(hidden[3]);
assert(contents.startsWith(`---\nname: ${skill.name}\ndescription: ${skill.description}\n---\n`));
assert.equal(skill.digest, 'sha256:' + createHash('sha256').update(contents).digest('hex'));

const booksHtml = await read('books/index.html');
const isbns = new Set();
const products = catalog.products;
for (const item of products) {
  const url = item.url.split('#')[0];
  const doc = documents.get(url);
  assert(guide.includes(item.url) && doc.includes(item.url) && full.includes(item.url));
  assert(doc.includes(item.description) && full.includes(item.description));
  assert(files.includes(pathFor(item.image)));
  for (const store of item.stores) assert(doc.includes(store.url) && store.url.startsWith('https:'));
  if (item.category === 'books') {
    assert.equal(new Set(item.stores.map(store => store.url)).size, 4);
    const card = booksHtml.split('id="' + item.url.split('#')[1] + '"')[1].split('</article>')[0];
    assert(card.includes('datetime="' + item.datePublished + '"') && doc.includes(item.datePublished));
    assert.deepEqual(item.editions.map(e => e.format), ['Paperback', 'Hardcover']);
    assert.deepEqual(item.editions.flatMap(e => e.storeUrls).sort(), item.stores.map(s => s.url).sort());
    const rows = [...card.matchAll(/<li class="edition"[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1]);
    assert.equal(rows.length, item.editions.length);
    for (const [index, { format, isbn, storeUrls }] of item.editions.entries()) {
      assert(/^97[89][0-9]{10}$/.test(isbn) && !isbns.has(isbn));
      assert.equal([...isbn].reduce((sum, d, i) => sum + Number(d) * (i % 2 ? 3 : 1), 0) % 10, 0);
      isbns.add(isbn);
      assert(doc.includes(format + ' ISBN ' + isbn) && full.includes(isbn));
      const row = rows[index];
      assert(row.includes('>' + format + '<') && row.includes('ISBN ' + isbn));
      assert.equal((row.match(/<a /g) ?? []).length, 1);
      assert.equal(storeUrls.length, 2);
      const [bn, indigo] = storeUrls;
      assert.equal(new URL(bn).hostname, 'www.barnesandnoble.com');
      assert.equal(new URL(bn).searchParams.get('ean'), isbn);
      assert.equal(new URL(indigo).hostname, 'www.indigo.ca');
      assert(row.includes('href="' + bn + '"') && row.includes('data-indigo-url="' + indigo + '"'));
      assert(row.includes('data-edition="' + item.name + ' ' + format.toLowerCase() + '"'));
    }
  }
  if (item.policy) assert(doc.includes(item.policy) && documents.get(item.policy).includes(item.url));
  if (item.status) assert(doc.includes(item.status));
  if (item.platforms?.includes('Steam')) assert(item.status || item.stores.length);
}
assert.deepEqual(products.filter(p => p.policy).map(p => p.policy), catalog.policies.map(p => p.url));
const story = products.find(p => p.name === 'NeuroHub').feature;
assert.equal(story.datePublished, '2025-08-08T19:38:26Z');
assert(guide.includes(story.url) && full.includes(story.title));
for (const file of [...hidden, 'catalog.json', 'openapi.json', 'llms.txt', 'llms-full.txt', ...files.filter(f => f.endsWith('.md'))]) {
  const text = await read(file);
  assert(!/formspree|mailto:|\S+@\S+\.|\/workspace\/|\/Leo\/Apps\/|smtp-relay|<script|<form|_gotcha/i.test(text), file);
  for (const [, url] of text.matchAll(/\]\((https:[^\s)]+)\)/g)) {
    if (url.startsWith(root)) assert(documents.has(url.split('#')[0]) || files.includes(pathFor(url)), url);
  }
}
console.log(`Verified ${documents.size} Markdown documents, ${products.length} products, public discovery files and skill digest.`);
