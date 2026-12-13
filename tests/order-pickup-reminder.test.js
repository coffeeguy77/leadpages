// Pickup reminder SMS: the day before pickup, at the shop's time (Sydney), once per order, off by default.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const PR = require('../lib/order/pickup-reminder');

test('off by default; 10:00 default; confirmed only unless asked', () => {
  const s = PR.parseSettings({ settings: {} });
  assert.strictEqual(s.enabled, false);
  assert.strictEqual(s.send_at, '10:00');
  assert.deepStrictEqual(PR.statusesFor(s), ['confirmed']);
  assert.deepStrictEqual(PR.statusesFor(PR.parseSettings({ settings: { pickup_reminder: { include_awaiting: true } } })), ['confirmed', 'awaiting_deposit']);
  assert.match(s.body, /\{\{first_name\}\}/);
  assert.match(s.body, /\{\{portal_link\}\}/);
});

test('due date is tomorrow (Sydney), only from the send time', () => {
  const s = PR.parseSettings({ settings: { pickup_reminder: { send_at: '10:00' } } });
  // 2026-12-21 09:30 Sydney (UTC+11) = 2026-12-20T22:30Z
  assert.strictEqual(PR.dueTomorrow(s, Date.parse('2026-12-20T22:30:00Z')), null);
  // 10:15 Sydney
  assert.strictEqual(PR.dueTomorrow(s, Date.parse('2026-12-20T23:15:00Z')), '2026-12-22');
  // 23:50 Sydney on the 21st, still the 22nd
  assert.strictEqual(PR.dueTomorrow(s, Date.parse('2026-12-21T12:50:00Z')), '2026-12-22');
});

test('SMS parts: emoji switch to the 70-character limit', () => {
  assert.strictEqual(PR.smsSegments('Hi John, see you tomorrow'), 1);
  assert.strictEqual(PR.smsSegments('a'.repeat(161)), 2);
  assert.strictEqual(PR.smsSegments('Hi 😘'), 1);
  assert.strictEqual(PR.smsSegments('😘' + 'a'.repeat(100)), 2);
});

test('pickup time text uses the window', () => {
  assert.strictEqual(PR.pickupTimeText({ pickup_window_start: '09:00:00', pickup_window_end: '10:00:00' }), '09:00–10:00');
});

test('wired: cron in vercel.json, settings fields, preview/test actions', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.ok(JSON.parse(read('vercel.json')).crons.some((c) => c.path === '/api/cron/order-pickup-reminder'));
  const html = read('orders.html');
  ['set-pr-enabled', 'set-pr-at', 'set-pr-who', 'set-pr-body', 'pr-preview-btn', 'pr-test-btn'].forEach((id) => assert.match(html, new RegExp('id="' + id + '"')));
  assert.match(html, /pickup_reminder: \$\('set-pr-enabled'\) \? prSettingsFromForm\(\)/);
  assert.match(read('api/order/sms.js'), /pickup_reminder_preview/);
});
