'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {
  productMatchesItem,
  collectProductSheetRows,
  groupProductSheetRowsByDate,
  summariseProductSearch,
  sortProductSheetRows,
  serializeProductSheetRows,
  todayYmd
} = require('../lib/order/product-search');
const { buildPrintDocument } = require('../lib/order/print-document');
const fs = require('fs');
const path = require('path');

var orders = [
  {
    id: 'o1',
    order_number: 'ORD-100',
    customer_name: 'Alice',
    customer_phone: '0400111222',
    pickup_date: '2026-12-24',
    items: [
      {
        product_name: 'Turkey — bird size',
        quantity: 1,
        product_snapshot: { selected_options: [{ label: 'Buff basting' }] }
      },
      { product_name: 'Ham half', quantity: 1 },
      { product_name: 'Whole ham', quantity: 1 }
    ]
  },
  {
    id: 'o2',
    order_number: 'ORD-101',
    customer_name: 'Bob',
    customer_phone: '0400333444',
    pickup_date: '2026-12-25',
    items: [
      {
        product_name: 'Stuffed turkey roll',
        quantity: 2,
        options_snapshot: { selected: [{ question: 'Size', label: 'Large' }] }
      }
    ]
  }
];

test('productMatchesItem — partial matches turkey variants', function () {
  assert.equal(productMatchesItem(orders[0].items[0], 'turkey', 'partial'), true);
  assert.equal(productMatchesItem(orders[0].items[1], 'turkey', 'partial'), false);
  assert.equal(productMatchesItem(orders[1].items[0], 'turkey', 'partial'), true);
});

test('productMatchesItem — exact matches full product name only', function () {
  assert.equal(productMatchesItem(orders[1].items[0], 'stuffed turkey roll', 'exact'), true);
  assert.equal(productMatchesItem(orders[0].items[0], 'turkey', 'exact'), false);
});

test('productMatchesItem — secondary refine narrows ham to whole', function () {
  assert.equal(productMatchesItem({ product_name: 'Whole ham' }, 'ham', 'partial', 'whole'), true);
  assert.equal(productMatchesItem({ product_name: 'Ham half' }, 'ham', 'partial', 'whole'), false);
  assert.equal(productMatchesItem({ product_name: 'Ham', quantity: 1, notes: 'whole bone-in' }, 'ham', 'partial', 'whole'), true);
});

test('collectProductSheetRows with refine filters to whole hams', function () {
  var rows = collectProductSheetRows(orders, 'ham', 'partial', 'whole');
  assert.equal(rows.length, 1);
  assert.equal(rows[0].item.product_name, 'Whole ham');
});

test('collectProductSheetRows groups and sorts by date then order', function () {
  var rows = collectProductSheetRows(orders, 'turkey', 'partial');
  assert.equal(rows.length, 2);
  assert.equal(rows[0].order.order_number, 'ORD-100');
  assert.equal(rows[1].order.order_number, 'ORD-101');
});

test('sortProductSheetRows toggles asc/desc by customer name', function () {
  var rows = collectProductSheetRows(orders, 'turkey', 'partial');
  var byName = sortProductSheetRows(rows, 'name', 'asc');
  assert.equal(byName[0].order.customer_name, 'Alice');
  assert.equal(byName[1].order.customer_name, 'Bob');
  var desc = sortProductSheetRows(rows, 'name', 'desc');
  assert.equal(desc[0].order.customer_name, 'Bob');
  assert.equal(desc[1].order.customer_name, 'Alice');
  var byProduct = sortProductSheetRows(rows, 'product', 'asc');
  assert.equal(byProduct[0].item.product_name, 'Stuffed turkey roll');
  assert.equal(byProduct[1].item.product_name, 'Turkey — bird size');
});

test('serializeProductSheetRows returns compact live-list fields', function () {
  var rows = serializeProductSheetRows(collectProductSheetRows(orders, 'turkey', 'partial'));
  assert.equal(rows.length, 2);
  assert.equal(rows[0].order_number, 'ORD-100');
  assert.equal(rows[0].customer_name, 'Alice');
  assert.equal(rows[0].product_name, 'Turkey — bird size');
  assert.match(String(rows[0].options || ''), /Buff basting/);
  assert.ok(rows[0].qty_label);
  assert.ok(rows[0].weight_label);
});

test('todayYmd returns YYYY-MM-DD', function () {
  assert.match(todayYmd(), /^\d{4}-\d{2}-\d{2}$/);
});

test('orders.html product search sheet UX hooks', function () {
  var html = fs.readFileSync(path.join(__dirname, '../orders.html'), 'utf8');
  assert.match(html, /id="ps-suggest"/);
  assert.match(html, /id="ps-tbody"/);
  assert.match(html, /id="ps-refine"/);
  assert.match(html, /id="ps-mode-btn"/);
  assert.match(html, /from_today/);
  assert.match(html, /data-ps-sort="name"/);
  assert.match(html, /wireProductSearchSheet/);
  assert.match(html, /All containing “/);
  assert.match(html, /Print A4 list/);
});

test('groupProductSheetRowsByDate splits range days', function () {
  var rows = collectProductSheetRows(orders, 'turkey', 'partial');
  var groups = groupProductSheetRowsByDate(rows);
  assert.equal(groups.length, 2);
  assert.equal(groups[0].date, '2026-12-24');
  assert.equal(groups[1].date, '2026-12-25');
});

test('summariseProductSearch counts lines and orders', function () {
  var rows = collectProductSheetRows(orders, 'turkey', 'partial');
  var s = summariseProductSearch(rows);
  assert.equal(s.match_count, 2);
  assert.equal(s.order_count, 2);
  assert.deepEqual(s.dates, ['2026-12-24', '2026-12-25']);
});

test('buildPrintDocument — product_sheet includes options and day headings', function () {
  var rows = collectProductSheetRows(orders, 'turkey', 'partial');
  var groups = groupProductSheetRowsByDate(rows);
  var html = buildPrintDocument({
    format: 'product_sheet',
    business: { business_name: 'Griffith Butcher' },
    product_groups: groups,
    meta: {
      product_query: 'Turkey',
      product_mode: 'partial',
      match_count: 2,
      order_count: 2,
      show_date_heading: true
    }
  });
  assert.match(html, /Product sheet — Turkey/);
  assert.match(html, /ORD-100/);
  assert.match(html, /ORD-101/);
  assert.match(html, /Alice/);
  assert.doesNotMatch(html, /0400111222/, 'no phone number on the product sheet');
  assert.match(html, /<th>Date<\/th>/);
  assert.match(html, /class="chk"/);
  assert.match(html, /Buff basting/);
  assert.match(html, /Large/);
  assert.match(html, /day-head/);
  assert.match(html, /Stuffed turkey roll/);
});
