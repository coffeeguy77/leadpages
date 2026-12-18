'use strict';

const { methodOk } = require('../../lib/order/http');
const { requireUser, assertSiteAccess, ensureOrderSystem } = require('../../lib/order/auth');
const { getAdmin } = require('../../lib/order/supabase');
const { resolveAccessToken } = require('../../lib/order/tokens');
const { supplyForDate } = require('../../lib/order/service');
const { formatAud } = require('../../lib/order/money');
const { buildPrintDocument, normaliseFormat, formatDateLabel } = require('../../lib/order/print-document');
const { attachPortalQrToOrders } = require('../../lib/order/qr');
const {
  collectProductSheetRows,
  groupProductSheetRowsByDate,
  summariseProductSearch,
  normaliseQuery,
  todayYmd
} = require('../../lib/order/product-search');

async function loadOrderWithItems(admin, orderId, siteId) {
  const { data: order, error } = await admin
    .from('order_orders')
    .select('*')
    .eq('id', orderId)
    .eq('site_id', siteId)
    .maybeSingle();
  if (error) throw error;
  if (!order) return null;
  const { data: items } = await admin
    .from('order_items')
    .select('*')
    .eq('order_id', order.id)
    .order('sort_order');
  return { order: order, items: items || [] };
}

async function loadOrdersForDateRange(admin, systemId, siteId, fromDate, toDate) {
  const orders = await require('../../lib/order/batch-load').allRows(function () {
    var qq = admin
      .from('order_orders')
      .select('*')
      .eq('order_system_id', systemId)
      .eq('site_id', siteId)
      .gte('pickup_date', fromDate)
      .not('status', 'in', '("draft","cancelled","refunded","collected","completed","archived")')
      .order('pickup_date')
      .order('order_number')
      .order('id');
    if (toDate) qq = qq.lte('pickup_date', toDate);
    return qq;
  });
  const ids = (orders || []).map(function (o) {
    return o.id;
  });
  if (!ids.length) return [];
  const items = await require('../../lib/order/batch-load').itemsForOrders(admin, ids);
  const byOrder = {};
  (orders || []).forEach(function (o) {
    byOrder[o.id] = Object.assign({}, o, { items: [] });
  });
  (items || []).forEach(function (it) {
    if (byOrder[it.order_id]) byOrder[it.order_id].items.push(it);
  });
  return Object.keys(byOrder).map(function (k) {
    return byOrder[k];
  });
}

async function loadOrdersForDate(admin, systemId, siteId, pickupDate) {
  const { data: orders, error } = await admin
    .from('order_orders')
    .select('*')
    .eq('order_system_id', systemId)
    .eq('site_id', siteId)
    .eq('pickup_date', pickupDate)
    .not('status', 'in', '("draft","cancelled","refunded","collected","completed","archived")');
  if (error) throw error;
  const ids = (orders || []).map(function (o) {
    return o.id;
  });
  if (!ids.length) return [];
  const items = await require('../../lib/order/batch-load').itemsForOrders(admin, ids);
  const byOrder = {};
  (orders || []).forEach(function (o) {
    byOrder[o.id] = Object.assign({}, o, { items: [] });
  });
  (items || []).forEach(function (it) {
    if (byOrder[it.order_id]) byOrder[it.order_id].items.push(it);
  });
  return Object.keys(byOrder).map(function (k) {
    return byOrder[k];
  });
}

/** Special price label on each line (customer view: "was" price per shop setting / order). */
function withSpecial(system, order, items) {
  const PO = require('../../lib/order/price-override');
  const showWas = PO.showWasPrice(system, order);
  return (items || []).map(function (it) {
    return it.price_override ? Object.assign({}, it, { special: PO.customerView(it, showWas) }) : it;
  });
}

function sendHtml(res, code, html) {
  res.statusCode = code;
  res.setHeader('content-type', 'text/html; charset=utf-8');
  res.setHeader('cache-control', 'no-store');
  res.end(html);
}

module.exports = async function (req, res) {
  try {
    if (!methodOk(req, res, ['GET'])) return;

    const admin = getAdmin();
    const portalToken = req.query && req.query.t;
    const format = (req.query && req.query.format) || 'slip';
    const autoprint = (req.query && req.query.autoprint) === '1';
    const pickupDate = req.query && req.query.pickup_date;
    const pickupFrom = req.query && req.query.pickup_from;
    const pickupTo = req.query && req.query.pickup_to;
    const productQ = req.query && req.query.product_q;
    const productRefine = (req.query && req.query.product_refine) || '';
    const productMode = (req.query && req.query.product_mode) === 'exact' ? 'exact' : 'partial';
    const orderId = req.query && req.query.order_id;

    if (portalToken) {
      const tokenRow = await resolveAccessToken(portalToken);
      if (!tokenRow || !tokenRow.order_id) {
        return sendHtml(res, 401, buildPrintDocument({
          format: 'receipt',
          business: { business_name: 'Order' },
          order: { order_number: 'Access denied' },
          items: [],
          autoprint: false
        }));
      }
      const loaded = await loadOrderWithItems(admin, tokenRow.order_id, tokenRow.site_id);
      if (!loaded) return sendHtml(res, 404, buildPrintDocument({ format: 'receipt', order: { order_number: 'Not found' }, items: [] }));
      const { data: site } = await admin
        .from('sites')
        .select('id,slug,business_name')
        .eq('id', tokenRow.site_id)
        .maybeSingle();
      const fmt = normaliseFormat(format, true);
      const { data: tokSystem } = await admin.from('order_systems').select('*').eq('id', loaded.order.order_system_id).maybeSingle();
      return sendHtml(
        res,
        200,
        buildPrintDocument({
          format: fmt,
          business: site || {},
          order: loaded.order,
          items: withSpecial(tokSystem, loaded.order, require('../../lib/order/price-display').applyKgOnly(tokSystem, loaded.items)),
          autoprint: autoprint
        })
      );
    }

    const user = await requireUser(req);
    if (!user) return sendHtml(res, 401, buildPrintDocument({ format: 'slip', order: { order_number: 'Sign in required' }, items: [] }));
    const siteId = req.query && req.query.site_id;
    const access = await assertSiteAccess(user, siteId);
    if (!access.ok) {
      return sendHtml(res, access.code, buildPrintDocument({ format: 'slip', order: { order_number: 'Access denied' }, items: [] }));
    }
    const system = await ensureOrderSystem(siteId);
    const business = access.site || {};

    // Customer copy: the customer's own order page, printed over the counter (A4 or 80mm docket).
    if (String(format).toLowerCase() === 'customer_copy') {
      // A whole pickup day: a checklist page, then one A4 customer copy per order (tick box by the time).
      if (!orderId && pickupDate) {
        const dayOrders = await loadOrdersForDate(admin, system.id, siteId, pickupDate);
        const itemIds = [];
        const orderIds = [];
        dayOrders.forEach(function (o) {
          orderIds.push(o.id);
          (o.items || []).forEach(function (it) { itemIds.push(it.id); });
        });
        const [dAns, dPay, dSite] = await Promise.all([
          itemIds.length ? admin.from('order_item_answers').select('*').in('order_item_id', itemIds) : Promise.resolve({ data: [] }),
          orderIds.length ? admin.from('order_payments').select('*').in('order_id', orderIds).order('created_at') : Promise.resolve({ data: [] }),
          admin
            .from('sites')
            .select('id,slug,business_name,cfg_logo:config->logo,cfg_phone:config->phoneText,cfg_phone2:config->phone,cfg_email:config->email')
            .eq('id', siteId)
            .maybeSingle()
        ]);
        const dsite = dSite.data || {};
        try { await attachPortalQrToOrders(dayOrders, siteId, { qrWidth: 120 }); } catch (e) { console.error('order/print customer_copy day qr', e); }
        const ansByItem = {};
        (dAns.data || []).forEach(function (a) { (ansByItem[a.order_item_id] = ansByItem[a.order_item_id] || []).push(a); });
        const payByOrder = {};
        (dPay.data || []).forEach(function (pr) { (payByOrder[pr.order_id] = payByOrder[pr.order_id] || []).push(pr); });
        return sendHtml(
          res,
          200,
          require('../../lib/order/customer-copy').buildCustomerCopyDay({
            system: system,
            date: pickupDate,
            autoprint: autoprint,
            business: {
              business_name: dsite.business_name || business.business_name,
              logo_url: (dsite.cfg_logo && typeof dsite.cfg_logo === 'object' && dsite.cfg_logo.imageUrl) || null,
              phone: dsite.cfg_phone || dsite.cfg_phone2 || null,
              email: dsite.cfg_email || null
            },
            orders: dayOrders.map(function (o) {
              const its = o.items || [];
              return {
                order: o,
                items: its,
                answer_rows: [].concat.apply([], its.map(function (it) { return ansByItem[it.id] || []; })),
                payments: payByOrder[o.id] || []
              };
            })
          })
        );
      }
      if (!orderId) {
        return sendHtml(res, 400, buildPrintDocument({ format: 'slip', business: business, order: { order_number: 'order_id or pickup_date required' }, items: [] }));
      }
      const loaded = await loadOrderWithItems(admin, orderId, siteId);
      if (!loaded) {
        return sendHtml(res, 404, buildPrintDocument({ format: 'slip', business: business, order: { order_number: 'Not found' }, items: [] }));
      }
      const size = (req.query && req.query.size) === '80mm' ? '80mm' : 'a4';
      const ids = loaded.items.map(function (it) { return it.id; });
      const [ansRes, payRes, siteRes] = await Promise.all([
        ids.length ? admin.from('order_item_answers').select('*').in('order_item_id', ids) : Promise.resolve({ data: [] }),
        admin.from('order_payments').select('*').eq('order_id', loaded.order.id).order('created_at'),
        admin
          .from('sites')
          .select('id,slug,business_name,cfg_logo:config->logo,cfg_phone:config->phoneText,cfg_phone2:config->phone,cfg_email:config->email')
          .eq('id', siteId)
          .maybeSingle()
      ]);
      const site = siteRes.data || {};
      try { await attachPortalQrToOrders([loaded.order], siteId, { qrWidth: 120 }); } catch (e) { console.error('order/print customer_copy qr', e); }
      const other = new URLSearchParams(Object.assign({}, req.query || {}, { size: size === '80mm' ? 'a4' : '80mm', autoprint: '0' }));
      return sendHtml(
        res,
        200,
        require('../../lib/order/customer-copy').buildCustomerCopy({
          system: system,
          order: loaded.order,
          items: loaded.items,
          answer_rows: ansRes.data || [],
          payments: payRes.data || [],
          business: {
            business_name: site.business_name || business.business_name,
            logo_url: (site.cfg_logo && typeof site.cfg_logo === 'object' && site.cfg_logo.imageUrl) || null,
            phone: site.cfg_phone || site.cfg_phone2 || null,
            email: site.cfg_email || null
          },
          size: size,
          autoprint: autoprint,
          other_size_url: '/api/order/print?' + other.toString()
        })
      );
    }

    const fmt = normaliseFormat(format, false);

    if (fmt === 'label' || fmt === 'item_labels') {
      let orders = [];
      let dateLabel = pickupDate || null;
      if (pickupDate) {
        orders = await loadOrdersForDate(admin, system.id, siteId, pickupDate);
      } else if (orderId) {
        const loaded = await loadOrderWithItems(admin, orderId, siteId);
        if (!loaded) {
          return sendHtml(res, 404, buildPrintDocument({ format: 'slip', business: business, order: { order_number: 'Not found' }, items: [] }));
        }
        orders = [Object.assign({}, loaded.order, { items: loaded.items })];
        dateLabel = loaded.order.pickup_date;
      } else {
        return sendHtml(
          res,
          400,
          buildPrintDocument({
            format: 'slip',
            business: business,
            order: { order_number: 'pickup_date or order_id required' },
            items: []
          })
        );
      }
      await attachPortalQrToOrders(orders, siteId);
      return sendHtml(
        res,
        200,
        buildPrintDocument({
          format: fmt,
          business: business,
          pickup_date: dateLabel,
          orders: orders,
          autoprint: autoprint
        })
      );
    }

    if (fmt === 'product_sheet') {
      const q = normaliseQuery(productQ);
      if (!q) {
        return sendHtml(
          res,
          400,
          buildPrintDocument({
            format: 'slip',
            business: business,
            order: { order_number: 'product_q required' },
            items: []
          })
        );
      }
      var openEnded =
        String((req.query && req.query.open_ended) || '') === '1' ||
        String((req.query && req.query.date_mode) || '') === 'from_today' ||
        String((req.query && req.query.date_mode) || '') === 'all';
      var fromDate = pickupFrom || pickupDate || (openEnded ? todayYmd() : null);
      var toDate = pickupTo || null;
      if (!openEnded && !toDate) toDate = pickupDate || pickupFrom || fromDate;
      if (!fromDate) fromDate = todayYmd();
      if (toDate && toDate < fromDate) {
        var swap = fromDate;
        fromDate = toDate;
        toDate = swap;
      }
      if (openEnded) toDate = null;
      const rangeOrders = await loadOrdersForDateRange(admin, system.id, siteId, fromDate, toDate);
      const sheetRows = collectProductSheetRows(rangeOrders, q, productMode, productRefine);
      const summary = summariseProductSearch(sheetRows);
      const groups = groupProductSheetRowsByDate(sheetRows);
      var dateLabel = !toDate
        ? 'from ' + formatDateLabel(fromDate)
        : fromDate === toDate
          ? formatDateLabel(fromDate)
          : formatDateLabel(fromDate) + ' – ' + formatDateLabel(toDate);
      var queryLabel = productQ + (productRefine ? ' + ' + productRefine : '');
      return sendHtml(
        res,
        200,
        buildPrintDocument({
          format: 'product_sheet',
          business: business,
          product_groups: groups,
          meta: {
            product_query: queryLabel,
            product_mode: productMode,
            match_count: summary.match_count,
            order_count: summary.order_count,
            date_label: dateLabel,
            show_date_heading: !toDate || fromDate !== toDate || groups.length > 1
          },
          autoprint: autoprint
        })
      );
    }

    if (fmt === 'prep' || fmt === 'procurement' || fmt === 'allocation' || fmt === 'day_run' || fmt === 'pick_list' || fmt === 'exceptions') {
      if (!pickupDate) {
        return sendHtml(res, 400, buildPrintDocument({ format: 'slip', business: business, order: { order_number: 'pickup_date required' }, items: [] }));
      }
      const orders = await loadOrdersForDate(admin, system.id, siteId, pickupDate);
      if (fmt === 'prep' || fmt === 'procurement' || fmt === 'allocation') {
        const supply = await supplyForDate(system.id, siteId, pickupDate);
        let known = 0;
        let deposits = 0;
        orders.forEach(function (o) {
          known += Number(o.final_subtotal_cents != null ? o.final_subtotal_cents : o.known_subtotal_cents) || 0;
          deposits += Number(o.deposit_paid_cents) || 0;
        });
        return sendHtml(
          res,
          200,
          buildPrintDocument({
            format: fmt,
            business: business,
            pickup_date: pickupDate,
            supply: supply,
            meta: {
              order_count: supply.order_count,
              known_value_label: formatAud(known),
              deposits_label: formatAud(deposits)
            },
            autoprint: autoprint
          })
        );
      }
      return sendHtml(
        res,
        200,
        buildPrintDocument({
          format: fmt,
          business: business,
          pickup_date: pickupDate,
          orders: orders,
          autoprint: autoprint
        })
      );
    }

    if (!orderId) {
      return sendHtml(res, 400, buildPrintDocument({ format: 'slip', business: business, order: { order_number: 'order_id required' }, items: [] }));
    }
    const loaded = await loadOrderWithItems(admin, orderId, siteId);
    if (!loaded) {
      return sendHtml(res, 404, buildPrintDocument({ format: fmt, business: business, order: { order_number: 'Not found' }, items: [] }));
    }
    return sendHtml(
      res,
      200,
      buildPrintDocument({
        format: fmt,
        business: business,
        order: loaded.order,
        items: withSpecial(system, loaded.order, require('../../lib/order/price-display').applyKgOnly(system, loaded.items)),
        autoprint: autoprint
      })
    );
  } catch (e) {
    console.error('order/print', e);
    return sendHtml(
      res,
      500,
      buildPrintDocument({ format: 'slip', order: { order_number: 'Error' }, items: [], autoprint: false })
    );
  }
};
