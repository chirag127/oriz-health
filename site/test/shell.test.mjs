// Build-output check: the site uses the Oriz kit shell (header, sidebar, cards, footer) with the owner look.
// Run after `pnpm build`: `pnpm test`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const page = (name) => readFileSync(new URL(`../dist/${name}`, import.meta.url), 'utf8');
const header = (html) => html.match(/<header data-oriz-header[\s\S]*?<\/header>/)?.[0] ?? '';
const footer = (html) => html.match(/<footer[\s\S]*?<\/footer>/)?.[0] ?? '';

for (const name of ['index.html', '404.html']) {
  test(`${name}: kit header with no pills`, () => {
    const h = header(page(name));
    assert.ok(h, 'kit header present');
    assert.doesNotMatch(h, /rounded-full/);
    assert.doesNotMatch(h, /\bsticky\b/);
    assert.match(h, /data-oriz-logo/);
  });

  test(`${name}: kit sidebar with site links`, () => {
    const html = page(name);
    assert.match(html, /<nav aria-label="Sidebar"[^>]*class="hidden w-56 shrink-0 border-r p-3 md:block"/);
    assert.match(html, /data-oriz-sidebar-heading[^>]*>Health</);
  });

  test(`${name}: kit footer says AGPL-3.0-or-later and Cookies, no MIT`, () => {
    const html = page(name);
    const f = footer(html);
    assert.match(f, /Open source under <a[^>]*>AGPL-3\.0-or-later<\/a>/);
    assert.match(f, /href="\/legal\/cookies\/"[^>]*>Cookies</);
    assert.doesNotMatch(html, /\bMIT\b/);
  });

  test(`${name}: kit page frame`, () => {
    assert.match(page(name), /data-oriz-frame-grid class="mx-auto w-full max-w-7xl"/);
  });
}

test('index.html: link grid uses kit cards with descriptions', () => {
  const html = page('index.html');
  const cards = html.match(/class="group\/card [^"]*"/g) ?? [];
  assert.ok(cards.length >= 3, `expected at least 3 kit cards, got ${cards.length}`);
  const descriptions = html.match(/data-oriz-card-description/g) ?? [];
  assert.equal(descriptions.length, cards.length, 'every card has a description');
});
