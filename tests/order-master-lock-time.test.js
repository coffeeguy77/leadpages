// Season cut-off can close at a set time (e.g. 6pm) instead of the end of the day.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const ML = require('../lib/order/master-lock');
const PS = require('../lib/order/pickup-schedule');

test('cut-off time: closes at 6pm Sydney; no time = end of day as before', () => {
  const s = { master_lock_date: '2026-12-15', master_lock_time: '18:00' };
  assert.strictEqual(ML.masterLockEndAt(s, 'Australia/Sydney').toISOString(), '2026-12-15T07:00:00.000Z');
  assert.strictEqual(ML.isMasterLockActive(s, new Date('2026-12-15T06:59:00Z'), 'Australia/Sydney'), false);
  assert.strictEqual(ML.isMasterLockActive(s, new Date('2026-12-15T07:01:00Z'), 'Australia/Sydney'), true);
  assert.strictEqual(ML.masterLockEndAt({ master_lock_date: '2026-12-15' }, 'Australia/Sydney').toISOString(), '2026-12-15T12:59:59.000Z');
});

test('time is kept by parse + save, cleared when blank', () => {
  assert.strictEqual(PS.parsePickupSchedule({ settings: { pickup_schedule: { master_lock_date: '2026-12-15', master_lock_time: '18:00' } } }).master_lock_time, '18:00');
  assert.strictEqual(PS.parsePickupSchedule({ settings: { pickup_schedule: { master_lock_date: '2026-12-15' } } }).master_lock_time, null);
  const merged = PS.mergePickupScheduleSettings({ pickup_schedule: { master_lock_date: '2026-12-15' } }, { master_lock_time: '18:00' });
  assert.strictEqual((merged.pickup_schedule || merged).master_lock_time, '18:00');
});

test('wired: staff field, save, storefront countdown uses ends_at', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.match(read('orders.html'), /id="pw-master-lock-time"/);
  assert.match(read('api/order/fulfilment-windows.js'), /master_lock_time: body\.master_lock_time/);
  assert.match(read('api/order/storefront.js'), /ends_at:/);
  assert.match(read('assets/lp-order-storefront.js'), /ml\.ends_at \? new Date\(ml\.ends_at\)/);
});
