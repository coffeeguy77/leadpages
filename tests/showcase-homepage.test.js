'use strict';
// Showcase homepage layout (config.homeLayout = 'showcase'): lp-showcase.js / .css, the loader in
// lp-layouts.js and the editor settings. Off for every site that does not choose it.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

test('showcase files exist, parse and expose LPShowcase', () => {
  const js = read('assets/lp-showcase.js');
  const window = { addEventListener() {} };
  vm.runInNewContext(js, { window, document: { documentElement: {} }, location: { search: '', pathname: '/x' }, URLSearchParams });
  assert.equal(typeof window.LPShowcase.render, 'function');
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/textures/concrete-dark.jpg')));
  assert.ok(fs.existsSync(path.join(ROOT, 'assets/textures/concrete-light.jpg')));
});

test('showcase only switches on for the homepage of a site that chose it', () => {
  const window = { addEventListener() {} };
  const ctx = { window, document: { documentElement: {} }, location: { search: '', pathname: '/x' }, URLSearchParams };
  vm.runInNewContext(read('assets/lp-showcase.js'), ctx);
  const on = window.LPShowcase.on;
  assert.equal(on({}), false);
  assert.equal(on({ homeLayout: 'showcase', pageType: 'main' }), true);
  assert.equal(on({ homeLayout: 'showcase', pageType: 'landing_page', pageSlug: 'about' }), false);
  const pages = [{ slug: 'residential', showcase: { layout: 'service' } }, { slug: 'gallery', showcase: { layout: 'projects' } }, { slug: 'about' }];
  assert.equal(on({ homeLayout: 'showcase', pageType: 'landing_page', pageSlug: 'residential', pages }), true);
  assert.equal(on({ homeLayout: 'showcase', pageType: 'landing_page', pageSlug: 'gallery', pages }), true);
  assert.equal(on({ homeLayout: 'showcase', pageType: 'landing_page', pageSlug: 'about', pages }), false);
  assert.equal(on({ pageType: 'landing_page', pageSlug: 'residential', pages }), false, 'needs the Showcase homepage');
  assert.equal(on({ homeLayout: 'standard' }), false);
});

test('lp-layouts loads the showcase lazily, last, and keeps the architectural look off it', () => {
  const js = read('assets/lp-layouts.js');
  assert.match(js, /logoHome, showcase\];/);
  assert.match(js, /\/assets\/lp-showcase\.js\?v=/);
  assert.match(js, /C\.look === 'architectural' && !showcaseWanted\(C\)/);
  assert.match(js, /C\.homeLayout !== 'showcase'/);
});

test('showcase CSS is scoped to the showcase and has desktop + small-screen rules', () => {
  const css = read('assets/lp-showcase.css');
  const rules = css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/@media[^{]*\{/g, '').split('}').map((r) => r.split('{')[0].trim()).filter(Boolean);
  for (const sel of rules) {
    for (const part of sel.replace(/:where\([^)]*\)/g, (m) => m.replace(/,/g, '|')).split(',')) {
      assert.match(part.trim(), /lps-|^:where\(\.lps-|^html\.lps-/, 'unscoped selector: ' + part);
    }
  }
  assert.match(css, /@media \(min-width:1200px\)/);
  assert.match(css, /@media \(max-width:1199px\)/);
  assert.match(css, /@media \(max-width:700px\)/);
});

test('the quote form is moved, never rebuilt (lead capture keeps the template form)', () => {
  const js = read('assets/lp-showcase.js');
  assert.match(js, /getElementById\('quoteForm'\)/);
  assert.doesNotMatch(js, /fetch\(\s*'\/api\/leads'/);
});

test('editor: Homepage layout select and showcase fields', () => {
  const h = read('manage.html');
  assert.match(h, /id="lp-sl-home"/);
  assert.match(h, /<option value="showcase">Showcase/);
  assert.match(h, /function lpBindShowcaseFields\(c\)/);
  for (const k of ['topText', 'heroEyebrow', 'projImages', 'reviewStars', 'areaText']) assert.ok(h.includes("['" + k + "'"), k);
});

test('editor: page Showcase layout (service / projects) with its fields', () => {
  const h = read('manage.html');
  assert.match(h, /id="lp-sc-page"/);
  assert.match(h, /function lpScPageUi\(\)/);
  assert.match(h, /<option value="service">Showcase — service page/);
  assert.match(h, /<option value="projects">Showcase — projects page/);
});

test('lp-layouts loads the showcase for opted-in inner pages', () => {
  const js = read('assets/lp-layouts.js');
  assert.match(js, /L === 'service' \|\| L === 'projects'/);
});
