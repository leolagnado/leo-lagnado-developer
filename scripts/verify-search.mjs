// Check the shipped, static HTML without requiring JavaScript or external services.
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const read = file => readFile(join('dist', file), 'utf8');
const robots = await read('robots.txt');
const sitemap = await read('sitemap.xml');
const root = new URL('.', robots.match(/^Sitemap: (.+)$/m)?.[1]);
assert.equal(root.protocol, 'https:');
assert.equal(root.origin, new URL(process.env.PAGES_ORIGIN || root).origin);
assert(robots.includes('Allow: /') && robots.includes('Sitemap: ' + root.href + 'sitemap.xml'));

const pages = (await readdir('dist', { recursive: true }))
  .filter(file => /(^|[/\\])index\.html$/.test(file))
  .map(file => file.replaceAll('\\', '/').slice(0, -'index.html'.length));
const submitted = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replaceAll('&amp;', '&'));
assert.deepEqual(submitted.sort(), pages.map(path => new URL(path, root).href).sort(), 'Sitemap coverage');

const titles = new Set();
const descriptions = new Set();
const products = new Map();
const policies = new Map();
for (const path of pages) {
  const html = await read(path + 'index.html');
  const canonical = new URL(path, root).href;
  const one = regex => {
    const matches = [...html.matchAll(regex)];
    assert.equal(matches.length, 1, canonical + ' ' + regex);
    return matches[0][1];
  };
  const main = one(/<main id="main-content">([\s\S]*?)<\/main>/g);
  assert(main.includes('<h1'), 'Missing or misplaced content on ' + canonical);
  const isPolicy = path.startsWith('legal/') && path !== 'legal/';
  if (isPolicy) assert(main.includes('id="policy-body"'));
  assert.equal(one(/<link rel="canonical" href="([^"]+)"/g), canonical);
  assert.equal(one(/<meta property="og:url" content="([^"]+)"/g), canonical);
  assert(!/\bnoindex\b|\bnosnippet\b|mailto:/i.test(html.split('</head>')[0]));
  const title = one(/<title>([^<]+)<\/title>/g);
  const description = one(/<meta name="description" content="([^"]+)"/g);
  assert(!titles.has(title) && !descriptions.has(description), 'Duplicate metadata on ' + canonical);
  titles.add(title);
  descriptions.add(description);

  const graph = JSON.parse(one(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g));
  assert.equal(graph['@context'], 'https://schema.org');
  const page = graph['@graph'].find(node => node['@id'] === canonical);
  assert.equal(page?.url, canonical);
  assert.equal(page.publisher['@id'], root.href + '#publisher');
  if (isPolicy) {
    assert(page.about?.['@id'], 'Missing policy subject on ' + canonical);
    policies.set(canonical, page.about['@id']);
  }
  if (main.includes('<article') && !isPolicy) assert(page.mainEntity, 'Missing catalogue on ' + canonical);
  if (!page.mainEntity) continue;
  const { itemListElement: items, numberOfItems } = page.mainEntity;
  assert.equal(items.length, numberOfItems);
  if (path === 'legal/') continue;
  const cards = [...html.matchAll(/<article [^>]*id="([^"]+)"/g)].map(m => canonical + '#' + m[1]);
  assert.deepEqual(items.map(entry => entry.item.url), cards, 'Check catalogue order on ' + canonical);
  for (const [index, { item, position }] of items.entries()) {
    assert.equal(position, index + 1);
    assert.equal(item['@id'], item.url);
    assert(!products.has(item.url), 'Duplicate card ' + item.url);
    products.set(item.url, item.subjectOf?.['@id']);
  }
}
for (const [url, policy] of products) {
  if (policy) assert.equal(policies.get(policy), url, 'Missing policy link for ' + url);
}
for (const [policy, url] of policies) assert.equal(products.get(url), policy);
console.log(`Verified ${pages.length} pages, ${products.size} products and ${policies.size} policy links at ${root.href}`);
