// Checkout options (shop sale) + whole-day customer copies.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const CO = require('../lib/order/checkout');

test('checkout mode: platform by default; shop sale skips weights in shop / either', () => {
  assert.strictEqual(CO.checkoutMode({}), 'platform');
  assert.strictEqual(CO.checkoutMode({ settings: { checkout_mode: 'nonsense' } }), 'platform');
  const plat = { settings: {} };
  const shop = { settings: { checkout_mode: 'shop' } };
  const both = { settings: { checkout_mode: 'both' } };
  assert.strictEqual(CO.shopSaleAllowed(plat), false);
  assert.strictEqual(CO.shopSaleAllowed(shop), true);
  assert.strictEqual(CO.weightsRequiredToClose(plat, false), true);
  assert.strictEqual(CO.weightsRequiredToClose(shop, false), false);
  assert.strictEqual(CO.weightsRequiredToClose(both, true), false);
  assert.strictEqual(CO.weightsRequiredToClose(both, false), true);
});

test('day customer copies: one customer per page, sorted by time, no shared list page', () => {
  const C = require('../lib/order/customer-copy');
  const o = (n, t, name) => ({ order: { order_number: n, pickup_date: '2026-12-24', pickup_window_start: t, pickup_window_end: t, customer_name: name }, items: [] });
  const html = C.buildCustomerCopyDay({ business: { business_name: 'GB' }, date: '2026-12-24', orders: [o('B2', '10:00', 'Bob'), o('A1', '09:00', 'Sue')] });
  assert.strictEqual((html.match(/class="cc-page"/g) || []).length, 2);
  assert.ok(html.indexOf('>A1<') < html.indexOf('>B2<'), '9am before 10am');
  assert.strictEqual((html.match(/class="cc-tick"/g) || []).length, 2, '1 per copy, beside the time');
  assert.ok(!/cc-list/.test(html), 'no checklist page listing several customers');
  const single = C.buildCustomerCopy({ order: { order_number: 'A1', pickup_date: '2026-12-24' }, items: [] });
  assert.ok(!/class="cc-tick"/.test(single), 'single copy unchanged');
});

test('wired in: print endpoint, Pickup Day button, order screen, settings, migration', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  assert.match(read('api/order/print.js'), /buildCustomerCopyDay\(/);
  assert.match(read('api/order/orders.js'), /shopSaleAllowed\(system\)/);
  assert.match(read('api/order/orders.js'), /checkout_mode: require\('..\/..\/lib\/order\/checkout'\)/);
  const html = read('orders.html');
  assert.match(html, /id="pd-print-copies"/);
  assert.match(html, /format=customer_copy&size=a4/);
  assert.match(html, /data-act="shop-sale"/);
  assert.match(html, /id="set-checkout-mode"/);
  assert.match(read('db/migrations/20261209_order_closed_in_shop.sql'), /closed_in_shop_at timestamptz/);
});

test('exact order number search: 1 matches ORD-2026-00001 only, not 11', () => {
  const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
  const api = read('api/order/orders.js');
  assert.match(api, /q\.filter\('order_number', 'match', '\(\^\|\[\^0-9\]\)0\*' \+ n \+ '\$'\)/);
  const re = (n) => new RegExp('(^|[^0-9])0*' + String(parseInt(n, 10)) + '$');
  assert.ok(re('1').test('ORD-2026-00001'));
  assert.ok(!re('1').test('ORD-2026-00011'));
  assert.ok(!re('1').test('ORD-2026-00021'));
  assert.ok(re('011').test('ORD-2026-00011'));
  assert.match(read('orders.html'), /id="orders-num"/);
});
