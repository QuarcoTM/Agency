import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = path => fs.readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('The public calendar rolls over after the last memorial at Sofia midnight', () => {
  let now = '2026-11-07T21:59:59Z';
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [now])); }
  }
  const nodes = {};
  const document = {
    querySelector(selector) {
      return nodes[selector] ??= {setAttribute(key, value) { this[key] = value; }};
    },
    addEventListener() {}
  };
  let update;
  const window = {addEventListener() {}, setInterval(fn) { update = fn; }};
  vm.runInNewContext(read('zadushnitsi.js'), {Date: Clock, document, window});
  const first = nodes['[data-zad-current]'];
  const second = nodes['[data-zad-next]'];
  const box = nodes['[data-zad-next-up]'];
  assert.match(box.innerHTML, /Днес е задушница/);
  assert.match(first.innerHTML, /2026-11-07/);
  now = '2026-11-07T22:00:00Z';
  update();
  assert.match(box.innerHTML, /6 март 2027/);
  assert.match(first['aria-label'], /2027/);
  assert.match(second['aria-label'], /2028/);
  assert.match(nodes['[data-zad-page-heading]'].textContent, /2027 и 2028/);
  assert.doesNotMatch(nodes['[data-zad-search-intent]'].innerHTML, /2026/);
  assert.deepEqual([...first.innerHTML.matchAll(/data-date="([^"]+)"/g)].map(m=>m[1]),
    ['2027-03-06','2027-06-19','2027-11-06']);
  assert.deepEqual([...second.innerHTML.matchAll(/data-date="([^"]+)"/g)].map(m=>m[1]),
    ['2028-02-19','2028-06-03','2028-11-04']);
  now = '2027-01-01T10:00:00Z';
  update();
  assert.match(first.innerHTML, /2027-03-06/);
  now = '2027-11-07T10:00:00Z';
  update();
  assert.match(first.innerHTML, /2028-02-19/);
  assert.match(second['aria-label'], /2029/);
});

test('Static calendar does not hard-code a countdown or upcoming date', () => {
  const html = read('zadushnitsi/index.html');
  assert.match(html, /data-zad-next-up[^>]*hidden><\/div>/);
  assert.doesNotMatch(html, /Остават \d+ дни/);
});
