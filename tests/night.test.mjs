import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const read = file => readFileSync(new URL(file, root));

test('The original Den i Nosht logo is unchanged on every public page', () => {
  const logo = 'assets/logo-den-i-nosht.webp';
  assert.equal(createHash('sha256').update(read(logo)).digest('hex'),
    '0b8db6b688d8daff7c9e5c6ff0535b710ce75921e188aba9dac8538507069336');
  const pages = readdirSync(root, {recursive:true}).filter(file =>
    !file.startsWith('admin/') && (file.endsWith('index.html') || file === '404.html'));
  assert.ok(pages.length >= 26);
  for (const file of pages) {
    const html = read(file).toString();
    const images = html.match(/<img [^>]+>/g);
    for (const marker of ['class="brand"', 'class="footer-logo"']) {
      const area = html.slice(html.indexOf(marker)).split('</a>')[0];
      assert.ok(html.includes(marker) && area.includes('src="' + logo + '"'), file);
    }
    assert.ok(images.some(tag => tag.includes(logo)), file);
    assert.ok(html.includes('class="header-phone" href="tel:+359893646668"'), file);
    assert.ok(html.includes('/night.css') && html.includes('/night.js'), file);
  }
});

test('Night homepage keeps direct call links and both landscape sizes', () => {
  const html = read('index.html').toString();
  assert.match(html, /class="night-call" href="tel:\+359893646668"/);
  assert.match(html, /class="night-backup" href="tel:\+359898242434"/);
  for (const file of ['assets/night.webp', 'assets/night-mobile.webp']) {
    assert.equal(read(file).toString('ascii', 8, 12), 'WEBP');
    assert.ok(read('night.css').toString().includes(file));
  }
});
