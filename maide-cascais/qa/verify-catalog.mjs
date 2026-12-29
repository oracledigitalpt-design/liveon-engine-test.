import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { groups, products } from '../dist/menu.js';

const entries = groups.flatMap(group => group.sections.flatMap(section => section[1]));
assert.equal(entries.length, Object.keys(products).length, 'Duplicate product IDs');

if (process.argv[2]) {
  const { products: previous } = await import(pathToFileURL(process.argv[2]));
  for (const [id, item] of Object.entries(previous)) {
    assert.equal(products[id].name, item.name, id);
    assert.equal(products[id].price, item.price, id);
    if (item.description) assert.equal(products[id].description, item.description, id);
    assert.equal(products[id].source, item.source, id);
  }
  console.log(Object.keys(previous).length + ' original names, prices, sources and descriptions preserved.');
}

const registered = new Map();
for (const product of Object.values(products)) {
  const stem = product.id;
  const png = await readFile(new URL('../photo-originals/' + stem + '.png', import.meta.url));
  assert.equal(png.toString('hex', 0, 8), '89504e470d0a1a0a', stem);
  assert.equal(png[25], 6, 'The source PNG must be RGBA: ' + stem);
  assert.ok(png.readUInt32BE(16) >= 120 && png.readUInt32BE(20) >= 120, 'Small PNG: ' + stem);

  const webp = await readFile(new URL('../dist/assets/catalog/' + stem + '.webp', import.meta.url));
  assert.equal(webp.toString('ascii', 8, 12), 'WEBP', stem);
  assert.equal(webp.toString('ascii', 12, 16), 'VP8X', 'WebP with alpha expected: ' + stem);
  assert.ok(webp[20] & 16, 'WebP alpha flag missing: ' + stem);
  const hash = createHash('sha256').update(webp).digest('hex');
  assert.ok(!registered.has(hash), stem + ' duplicates ' + registered.get(hash));
  registered.set(hash, stem);
}

console.log(registered.size + ' distinct product WebPs with alpha and matching RGBA PNG sources.');
