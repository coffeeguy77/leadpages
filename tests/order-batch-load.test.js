// Big date ranges: hundreds of orders must still load all their lines (batched ids, paged rows).
const test = require('node:test');
const assert = require('node:assert');
const BL = require('../lib/order/batch-load');

function fakeAdmin(items) {
  const calls = [];
  return {
    calls,
    from() {
      const st = { ids: null, from: 0, to: 999 };
      const q = {
        select() { return q; },
        in(col, ids) { st.ids = ids; return q; },
        order() { return q; },
        range(a, b) {
          st.from = a; st.to = b;
          calls.push(st.ids.length);
          if (st.ids.length > BL.ID_BATCH) return Promise.resolve({ data: null, error: new Error('URI too long') });
          const rows = items.filter((it) => st.ids.indexOf(it.order_id) >= 0).slice(a, b + 1);
          return Promise.resolve({ data: rows, error: null });
        }
      };
      return q;
    }
  };
}

test('itemsForOrders: 655 orders, 1141 lines all come back (ids batched, never one huge request)', async () => {
  const ids = Array.from({ length: 655 }, (_, i) => 'o' + i);
  const items = [];
  ids.forEach((id, i) => { for (let k = 0; k < (i % 3) + 1; k++) items.push({ id: id + '-' + k, order_id: id, sort_order: k }); });
  const admin = fakeAdmin(items);
  const got = await BL.itemsForOrders(admin, ids);
  assert.strictEqual(got.length, items.length);
  assert.ok(admin.calls.every((n) => n <= BL.ID_BATCH));
});

test('allRows pages past 1000 rows and throws errors instead of returning nothing', async () => {
  const rows = Array.from({ length: 2345 }, (_, i) => ({ i }));
  const got = await BL.allRows(() => ({ range: (a, b) => Promise.resolve({ data: rows.slice(a, b + 1), error: null }) }));
  assert.strictEqual(got.length, 2345);
  await assert.rejects(BL.allRows(() => ({ range: () => Promise.resolve({ data: null, error: new Error('boom') }) })), /boom/);
});
