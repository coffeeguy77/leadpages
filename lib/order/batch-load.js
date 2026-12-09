'use strict';

/**
 * Loading many rows safely from Supabase:
 *  - PostgREST returns at most 1000 rows per request, so read in pages.
 *  - A filter listing hundreds of ids (in.(...)) makes the request URL too long and the
 *    request fails, so ask for ids in small batches.
 * Errors are thrown, never swallowed (a swallowed error used to look like "no orders").
 */
const PAGE = 1000;
const ID_BATCH = 80;

/** Every row of a query, page by page. build() must return a fresh, ordered query each time. */
async function allRows(build) {
  const out = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await build().range(from, from + PAGE - 1);
    if (error) throw error;
    const rows = data || [];
    out.push.apply(out, rows);
    if (rows.length < PAGE) break;
  }
  return out;
}

/** order_items for these order ids (any number of them), in sort_order. */
async function itemsForOrders(admin, orderIds, select) {
  const ids = (orderIds || []).filter(Boolean);
  const out = [];
  for (let i = 0; i < ids.length; i += ID_BATCH) {
    const chunk = ids.slice(i, i + ID_BATCH);
    const rows = await allRows(function () {
      return admin.from('order_items').select(select || '*').in('order_id', chunk).order('sort_order').order('id');
    });
    out.push.apply(out, rows);
  }
  return out;
}

module.exports = { allRows, itemsForOrders, PAGE, ID_BATCH };
