'use strict';
// Quote form enquiry paths (Residential / Commercial) + date/number fields, and the
// opt-in "Architectural" look, slogan band and photo tiles in lp-layouts.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const { LIB } = require('../scripts/patch-quote-paths.js');

test('every copy of the quote code carries the enquiry-paths version', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/patch-quote-paths.js'), '--check'], { stdio: 'pipe' });
  for (const f of ['trade.template.json', 'landing-shell-neutral-v1.template.json']) {
    const h = JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')).html;
    assert.equal(h.split('/*LPQX-paths-v1*/').length - 1, 1, f);
    assert.equal(h.split('/*LPQX*/').length - 1, 1, f);
  }
  assert.ok(fs.readFileSync(path.join(ROOT, 'marketplace/demos/demo-shared.js'), 'utf8').includes('/*LPQX-paths-v1*/'));
});

test('requiring the patch script does not patch anything (no side effects)', () => {
  const out = execFileSync(process.execPath, ['-e', "require('./scripts/patch-quote-paths.js')"], { cwd: ROOT }).toString();
  assert.equal(out, '');
});

function lib() {
  const window = {};
  const sandbox = { window, document: { getElementById: () => null }, CustomEvent: function () {} };
  vm.createContext(sandbox);
  vm.runInContext(LIB.replace('/*LPQX*/', ''), sandbox);
  return sandbox;
}

test('active path: first path by default, the chosen one when valid, none without two paths', () => {
  const s = lib();
  const Q = { paths: [{ key: 'residential', label: 'Residential' }, { key: 'commercial', label: 'Commercial' }] };
  assert.equal(s._lpQxActive(Q), 'residential');
  s.window._lpQxPath = 'commercial';
  assert.equal(s._lpQxActive(Q), 'commercial');
  s.window._lpQxPath = 'nope';
  assert.equal(s._lpQxActive(Q), 'residential');
  assert.equal(s._lpQxActive({ paths: [{ key: 'only', label: 'Only' }] }), '', 'one path = no switch');
  assert.equal(s._lpQxActive({}), '');
  assert.equal(s._lpQxActive({ paths: [{ key: 'a', label: 'A', on: false }, { key: 'b', label: 'B' }] }), '', 'switched-off paths do not count');
});

test('a form without paths renders exactly as before (no path attributes, no switch)', () => {
  // The renderer only adds data-qx-path when the form has two or more paths.
  assert.ok(LIB.includes("var pth=(ps.length>=2&&String(x.path||'').trim())"));
  assert.ok(LIB.includes('if(ps.length>=2){'));
});

test('hidden path fields are never collected; the chosen path is sent first; dates read as dd/mm/yyyy', () => {
  assert.ok(LIB.includes("if(el.hasAttribute('hidden')) return;"));
  assert.ok(LIB.includes("res.extras.push({ label:(lg&&lg.textContent.trim())||'Project type'"));
  assert.ok(LIB.includes("v=m[3]+'/'+m[2]+'/'+m[1]"));
});

test('upload box takes its wording from the chosen path and follows the switch', () => {
  const js = fs.readFileSync(path.join(ROOT, 'assets/lp-lead-files.js'), 'utf8');
  assert.match(js, /function activePath\(q\)/);
  assert.match(js, /txt\(pth && pth\.uploadsLabel\) \|\| txt\(q\.uploadsLabel\)/);
  assert.match(js, /addEventListener\('lpq:path'/);
  const h = JSON.parse(fs.readFileSync(path.join(ROOT, 'trade.template.json'), 'utf8')).html;
  assert.ok(h.includes('/assets/lp-lead-files.js?v=2'), 'cache-busted');
});

test('editor exposes paths, path per field, date and number types, field order', () => {
  const m = fs.readFileSync(path.join(ROOT, 'manage.html'), 'utf8');
  assert.ok(m.includes("['number','Number'],['date','Date']"));
  assert.ok(m.includes("{k:'path',label:'Only on enquiry path"));
  assert.ok(m.includes("quotePaths:{secId:'quote',key:'paths'"));
  assert.ok(m.includes("lists:[['quotePaths','Enquiry paths'"));
  assert.ok(m.includes("{t:'sel',k:'fieldOrder',label:'Field order'"));
});

test('lp-layouts: architectural look, slogan band and photo tiles are opt-in', () => {
  const js = fs.readFileSync(path.join(ROOT, 'assets/lp-layouts.js'), 'utf8');
  const css = fs.readFileSync(path.join(ROOT, 'assets/lp-layouts.css'), 'utf8');
  assert.ok(js.includes("de.classList.toggle('lpl-look-arch', C && C.look === 'architectural')"));
  assert.ok(js.includes("var slogan = TB.mode === 'slogan' && txt(TB.slogan);"));
  assert.ok(js.includes("var tiles = FP.layout === 'tiles';"));
  // every look rule is scoped to the look class
  const block = css.slice(css.indexOf('Look: Architectural'));
  const rules = block.split('}').map((r) => r.trim()).filter((r) => r && !r.startsWith('@media') && /\{/.test(r));
  for (const r of rules) {
    const sel = r.slice(r.lastIndexOf('*/') >= 0 && r.lastIndexOf('*/') < r.indexOf('{') ? r.lastIndexOf('*/') + 2 : 0, r.indexOf('{')).trim();
    if (!sel || sel.startsWith('@media')) continue;
    if (/tb-slogan|fp-tiles/.test(sel) && !/lpl-look-arch/.test(sel)) continue; // base styles for opt-in layouts
    for (const part of sel.split(',')) assert.match(part.trim(), /^(html\.lpl-look-arch|@media)/, 'unscoped: ' + part.trim());
  }
  // slogan / tiles base rules only apply to sections that switched them on
  const base = css.slice(css.indexOf('Slogan band —'), css.indexOf('Look: Architectural'));
  base.split('}').map((r) => r.trim()).filter((r) => /\{/.test(r) && !r.startsWith('@media')).forEach((r) => {
    const sel = r.slice(r.lastIndexOf('*/') >= 0 && r.lastIndexOf('*/') < r.indexOf('{') ? r.lastIndexOf('*/') + 2 : 0, r.indexOf('{')).trim();
    if (!sel || sel.startsWith('@media')) return;
    for (const part of sel.split(',')) assert.match(part.trim(), /\.(tb-slogan|fp-tiles)\b/, 'unscoped: ' + part.trim());
  });
});
