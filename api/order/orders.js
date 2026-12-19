'use strict';

const { readBody, json, methodOk } = require('../../lib/order/http');
const { orderLinkBase } = require('../../lib/order/public-base');
const { syncPendingPayments } = require('../../lib/order/stripe-pay');
const { requireUser, assertSiteAccess, ensureOrderSystem } = require('../../lib/order/auth');
const { getAdmin } = require('../../lib/order/supabase');
const {
  createStaffOrder,
  lockOrdersForDate,
  finaliseItemPrice,
  recalculateOrder
} = require('../../lib/order/service');
const { writeAudit } = require('../../lib/order/audit');
const { createAccessToken } = require('../../lib/order/tokens');
const { formatAud } = require('../../lib/order/money');

const PUBLIC_BASE = (process.env.PUBLIC_BASE_URL || 'https://leadpages.com.au').replace(/\/+$/, '');

module.exports = async function (req, res) {
  try {
    if (!methodOk(req, res, ['GET', 'POST', 'PATCH'])) return;
    const user = await requireUser(req);
    if (!user) return json(res, 401, { error: 'auth' });
    const body = req.method === 'GET' ? {} : await readBody(req);
    const siteId = (req.query && req.query.site_id) || body.site_id;
    const access = await assertSiteAccess(user, siteId);
    if (!access.ok) return json(res, access.code, { error: access.error });
    const system = await ensureOrderSystem(siteId);
    const admin = getAdmin();
    const actor = { user_id: user.id, label: user.email };

    if (req.method === 'GET') {
      const id = req.query && req.query.id;
      if (id) {
        // Staff see a Stripe-paid deposit even if the webhook hasn't arrived.
        try { await syncPendingPayments({ orderId: id }); } catch (e) { console.error('order/orders sync', e); }
        const { data: order, error } = await admin
          .from('order_orders')
          .select('*')
          .eq('id', id)
          .eq('site_id', siteId)
          .maybeSingle();
        if (error) throw error;
        if (!order) return json(res, 404, { error: 'not_found' });
        const { data: items } = await admin
          .from('order_items')
          .select('*')
          .eq('order_id', id)
          .order('sort_order');
        const { data: payments } = await admin
          .from('order_payments')
          .select('*')
          .eq('order_id', id)
          .order('created_at', { ascending: false });
        const { data: changes } = await admin
          .from('order_changes')
          .select('*')
          .eq('order_id', id)
          .order('created_at', { ascending: false })
          .limit(100);
        const { data: messages } = await admin
          .from('order_messages')
          .select('*')
          .eq('order_id', id)
          .order('created_at', { ascending: false })
          .limit(50);
        const { data: auditEvents } = await admin
          .from('order_audit_events')
          .select('*')
          .eq('order_id', id)
          .order('created_at', { ascending: false })
          .limit(100);
        const itemIds = (items || []).map(function (it) { return it.id; });
        // Stock pieces on each line, and which lines are stock-tracked (hams / turkeys).
        const linePieces = {};
        if (itemIds.length) {
          const lp = await admin.from('order_stock_pieces').select('id,weight_kg,tag,order_item_id').in('order_item_id', itemIds).eq('status', 'allocated');
          (lp.data || []).forEach(function (pc) { (linePieces[pc.order_item_id] = linePieces[pc.order_item_id] || []).push({ id: pc.id, weight_kg: Number(pc.weight_kg), tag: pc.tag || null }); });
        }
        const trackedCats = require('../../lib/order/stock').trackedCategoryIds(system);
        let itemAnswers = [];
        if (itemIds.length) {
          const ans = await admin
            .from('order_item_answers')
            .select('*')
            .in('order_item_id', itemIds);
          itemAnswers = ans.data || [];
        }
        return json(res, 200, {
          order: order,
          checkout_mode: require('../../lib/order/checkout').checkoutMode(system),
          items: require('../../lib/order/price-display').applyKgOnly(system, (items || []).map(function (it) {
            const P = require('../../lib/order/pricing');
            return Object.assign({}, it, {
              est_range: require('../../lib/order/price-override').estimateRange(it),
              cooking_cents: P.lineCookingCents(it),
              special: require('../../lib/order/price-override').describe(it),
              stock_pieces: linePieces[it.id] || [],
              stock_tracked: !!(it.product_snapshot && it.product_snapshot.category_id && trackedCats.indexOf(String(it.product_snapshot.category_id)) >= 0),
              piece_weights: require('../../lib/order/order-item-mutations').pieceWeights(it),
              target_kg: require('../../lib/order/stock').targetWeightKg ? require('../../lib/order/stock').targetWeightKg(it, null) : null
            });
          })),
          payments: payments || [],
          changes: changes || [],
          messages: messages || [],
          audit_events: auditEvents || [],
          item_answers: itemAnswers,
          display: {
            kg_prices_only: require('../../lib/order/price-display').kgPricesOnly(system),
            known_subtotal: formatAud(order.known_subtotal_cents),
            deposit_required: formatAud(order.deposit_required_cents),
            deposit_paid: formatAud(order.deposit_paid_cents),
            balance: order.balance_cents != null ? formatAud(order.balance_cents) : 'TBC'
          }
        });
      }

      let q = admin
        .from('order_orders')
        .select('*')
        .eq('order_system_id', system.id)
        .order('created_at', { ascending: false })
        .limit(Math.min(parseInt((req.query && req.query.limit) || '100', 10) || 100, 300));
      if (req.query && req.query.active === '1') {
        q = q.not('status', 'in', '("cancelled","draft","archived","completed","refunded")');
      } else if (req.query && req.query.status === 'archived') {
        q = q.in('status', ['archived', 'completed']);
      } else if (req.query && req.query.status) {
        q = q.eq('status', req.query.status);
      }
      if (req.query && req.query.pickup_date) q = q.eq('pickup_date', req.query.pickup_date);
      // Previous years' orders stay out of the list / search unless asked for (customer file still has them).
      if (!(req.query && req.query.past_years === '1') && !(req.query && req.query.pickup_date)) {
        const yr = new Intl.DateTimeFormat('en-CA', { timeZone: 'Australia/Sydney', year: 'numeric' }).format(new Date());
        q = q.or('pickup_date.gte.' + yr + '-01-01,and(pickup_date.is.null,created_at.gte.' + yr + '-01-01T00:00:00+11:00)');
      }
      if (req.query && req.query.price_tbc === '1') q = q.eq('has_unknown_prices', true);
      if (req.query && req.query.editing_state) q = q.eq('editing_state', req.query.editing_state);
      // Exact order number: "1" is ORD-2026-00001 only (not 11 or 21); the prefix isn't typed.
      const numDigits = req.query && req.query.num != null ? (String(req.query.num).match(/(\d+)\s*$/) || [])[1] : null;
      if (numDigits) {
        const n = String(parseInt(numDigits, 10));
        q = q.filter('order_number', 'match', '(^|[^0-9])0*' + n + '$');
      }
      if (req.query && req.query.q) {
        const s = '%' + String(req.query.q).slice(0, 80) + '%';
        q = q.or(
          'order_number.ilike.' + s + ',customer_name.ilike.' + s + ',customer_phone.ilike.' + s + ',customer_email.ilike.' + s
        );
      }
      const { data, error } = await q;
      if (error) throw error;
      let list = data || [];
      // Cooked / glazed only (Kitchen): orders with a line the kitchen cooks, or a note asking for it.
      if (req.query && req.query.cooked === '1' && list.length) {
        const C = require('../../lib/order/cooking');
        const settings = C.cookingSettings(system);
        const ids = list.map(function (o) { return o.id; });
        const keep = {};
        for (let i = 0; i < ids.length; i += 200) {
          const { data: its, error: iErr } = await admin.from('order_items')
            .select('order_id,product_name,notes,options_snapshot,product_snapshot,kitchen').in('order_id', ids.slice(i, i + 200));
          if (iErr) throw iErr;
          const byId = {};
          list.forEach(function (o) { byId[o.id] = o; });
          (its || []).forEach(function (it) {
            const info = C.itemCookInfo(it, byId[it.order_id], settings);
            if (info.cook || info.check) keep[it.order_id] = true;
          });
        }
        list = list.filter(function (o) { return keep[o.id]; });
      }
      return json(res, 200, { orders: list });
    }

    if (req.method === 'POST') {
      const action = body.action || 'create';

      if (action === 'create') {
        const result = await createStaffOrder({
          system: system,
          site: access.site,
          actor: actor,
          body: body,
          allow_price_override: true
        });
        const linkBase = await orderLinkBase(access.site);
        return json(res, 200, {
          order: result.order,
          items: result.items,
          portal_url: linkBase + '/order-portal?t=' + encodeURIComponent(result.portal_token),
          deposit_url: result.deposit_token
            ? linkBase + '/order-portal?t=' + encodeURIComponent(result.deposit_token)
            : null,
          after_create: result.after_create || {}
        });
      }

      if (action === 'lock_date') {
        if (!body.pickup_date) return json(res, 400, { error: 'pickup_date_required' });
        if (!body.confirm) return json(res, 400, { error: 'confirm_required' });
        const out = await lockOrdersForDate(system, access.site, body.pickup_date, actor);
        return json(res, 200, out);
      }

      if (action === 'lock_order') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const now = new Date().toISOString();
        const { data, error } = await admin
          .from('order_orders')
          .update({
            editing_state: 'locked',
            status: 'locked',
            locked_at: now,
            locked_by: user.id,
            lock_source: 'admin',
            updated_at: now
          })
          .eq('id', body.order_id)
          .eq('site_id', siteId)
          .select('*')
          .single();
        if (error) throw error;
        await writeAudit({
          order_system_id: system.id,
          site_id: siteId,
          order_id: data.id,
          event_type: 'order_locked',
          actor_user_id: user.id,
          source: 'admin',
          payload: {}
        });
        return json(res, 200, { order: data });
      }

      if (action === 'set_status') {
        if (!body.order_id || !body.status) return json(res, 400, { error: 'order_id_and_status_required' });
        // Collected / completed is the final bill: every weighed item needs its weight first, so nothing is missed.
        // Shop sale: the shop's till does the final bill — close the order off (completed), no weights needed.
        const CO = require('../../lib/order/checkout');
        const shopSale = body.shop_sale === true;
        if (shopSale) {
          if (!CO.shopSaleAllowed(system)) {
            return json(res, 400, { error: 'Shop sales are off. Turn them on in Settings → Payments → Checkout.', code: 'shop_sale_off' });
          }
          body.status = 'completed';
        }
        if ((body.status === 'collected' || body.status === 'completed') && CO.weightsRequiredToClose(system, shopSale)) {
          const { data: its, error: iErr } = await admin.from('order_items').select('*').eq('order_id', body.order_id).eq('site_id', siteId);
          if (iErr) throw iErr;
          const missing = require('../../lib/order/cooking').linesMissingWeight(its || []);
          if (missing.length) {
            return json(res, 409, {
              error: 'Weigh ' + (missing.length === 1 ? 'this item' : 'these ' + missing.length + ' items') + ' first, so the final bill is right: ' +
                missing.map(function (m) { return m.product_name; }).join(', '),
              code: 'weights_missing',
              lines: missing.map(function (m) { return { id: m.id, product_name: m.product_name }; })
            });
          }
        }
        const patch = { status: body.status, updated_at: new Date().toISOString() };
        if (body.status === 'ready') patch.ready_at = patch.updated_at;
        if (body.status === 'collected') patch.collected_at = patch.updated_at;
        if (body.status === 'completed') patch.completed_at = patch.updated_at;
        if (body.status === 'cancelled') patch.cancelled_at = patch.updated_at;
        if (shopSale) {
          patch.closed_in_shop_at = patch.updated_at;
          patch.collected_at = patch.updated_at;
        }
        const { data, error } = await admin
          .from('order_orders')
          .update(patch)
          .eq('id', body.order_id)
          .eq('site_id', siteId)
          .select('*')
          .single();
        if (error) throw error;
        if (body.status === 'cancelled' || body.status === 'refunded') {
          // Hams / turkeys given to this order go back into stock.
          await require('../../lib/order/stock').releaseForOrder(system, data.id, actor, 'admin');
        }
        await writeAudit({
          order_system_id: system.id,
          site_id: siteId,
          order_id: data.id,
          event_type: 'status_changed',
          actor_user_id: user.id,
          source: 'admin',
          payload: shopSale ? { status: body.status, shop_sale: true } : { status: body.status }
        });
        return json(res, 200, { order: data });
      }

      if (action === 'set_price_override') {
        if (!body.order_id || !body.item_id) return json(res, 400, { error: 'order_id_and_item_id_required' });
        const out = await require('../../lib/order/price-override').setLineOverride({
          order_id: body.order_id,
          item_id: body.item_id,
          site_id: siteId,
          override: body.override || null,
          actor: actor
        });
        return json(res, 200, out);
      }

      if (action === 'set_hide_normal_price') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const { data: upd, error: hErr } = await admin
          .from('order_orders')
          .update({ hide_normal_price: !!body.hide, updated_at: new Date().toISOString() })
          .eq('id', body.order_id)
          .eq('site_id', siteId)
          .select('*')
          .maybeSingle();
        if (hErr) throw hErr;
        if (!upd) return json(res, 404, { error: 'not_found' });
        await require('../../lib/order/audit').writeAudit({
          order_system_id: system.id, site_id: siteId, order_id: upd.id, event_type: 'hide_normal_price',
          actor_user_id: actor.user_id || null, actor_label: actor.label || null, source: 'admin', payload: { hide: !!body.hide }
        });
        return json(res, 200, { order: upd });
      }

      if (action === 'finalise_item') {
        if (!body.order_item_id) return json(res, 400, { error: 'order_item_id_required' });
        const out = await finaliseItemPrice(
          body.order_item_id,
          body.actual_weight_kg,
          body.rate_cents != null ? body.rate_cents : body.unit_price_cents,
          actor
        );
        return json(res, 200, out);
      }

      if (action === 'set_item_packed') {
        if (!body.order_item_id) return json(res, 400, { error: 'order_item_id_required' });
        if (body.packed == null) return json(res, 400, { error: 'packed_required' });
        const { setItemPacked } = require('../../lib/order/service');
        const out = await setItemPacked({
          order_item_id: body.order_item_id,
          site_id: siteId,
          system: system,
          actor: actor,
          packed: !!body.packed
        });
        return json(res, 200, out);
      }

      if (action === 'recalculate') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const out = await recalculateOrder(body.order_id);
        return json(res, 200, out);
      }

      if (action === 'add_order_item') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const { addOrderItem } = require('../../lib/order/order-item-mutations');
        const out = await addOrderItem({
          order_id: body.order_id,
          site_id: siteId,
          system: system,
          site: access.site,
          actor: actor,
          line: {
            product_id: body.product_id,
            quantity: body.quantity,
            requested_weight_kg: body.requested_weight_kg,
            notes: body.notes,
            answers: body.answers,
            stock_piece_id: body.stock_piece_id || null
          }
        });
        return json(res, 200, out);
      }

      if (action === 'set_item_quantity') {
        if (!body.order_item_id) return json(res, 400, { error: 'order_item_id_required' });
        const { setOrderItemQuantity } = require('../../lib/order/order-item-mutations');
        const out = await setOrderItemQuantity({
          order_item_id: body.order_item_id,
          quantity: body.quantity,
          site_id: siteId,
          system: system,
          actor: actor
        });
        return json(res, 200, out);
      }

      if (action === 'set_piece_weight' || action === 'remove_piece') {
        if (!body.order_item_id) return json(res, 400, { error: 'order_item_id_required' });
        const M = require('../../lib/order/order-item-mutations');
        const args = { order_item_id: body.order_item_id, index: body.index, weight_kg: body.weight_kg, piece_id: body.piece_id || null, site_id: siteId, system: system, actor: actor };
        const out = action === 'set_piece_weight' ? await M.setPieceWeight(args) : await M.removePiece(args);
        return json(res, 200, out);
      }

      if (action === 'remove_order_item') {
        if (!body.order_item_id) return json(res, 400, { error: 'order_item_id_required' });
        const { removeOrderItem } = require('../../lib/order/order-item-mutations');
        const out = await removeOrderItem({
          order_item_id: body.order_item_id,
          site_id: siteId,
          system: system,
          actor: actor
        });
        return json(res, 200, out);
      }

      if (action === 'send_deposit_link') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const { sendDepositLink } = require('../../lib/order/staff-order-actions');
        const out = await sendDepositLink({
          order_id: body.order_id,
          site_id: siteId,
          system: system,
          site: access.site,
          actor: actor,
          phone: body.phone,
          email: body.email,
          channel: body.channel || 'both'
        });
        return json(res, 200, out);
      }

      if (action === 'void_order') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const { voidOrder } = require('../../lib/order/staff-order-actions');
        const out = await voidOrder({
          order_id: body.order_id,
          site_id: siteId,
          system: system,
          actor: actor,
          reason: body.reason
        });
        return json(res, 200, out);
      }

      if (action === 'restore_order') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const { restoreOrder } = require('../../lib/order/staff-order-actions');
        const out = await restoreOrder({
          order_id: body.order_id,
          site_id: siteId,
          system: system,
          actor: actor
        });
        return json(res, 200, out);
      }

      if (action === 'record_inhouse_payment') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const { data: order } = await admin
          .from('order_orders')
          .select('*')
          .eq('id', body.order_id)
          .eq('site_id', siteId)
          .maybeSingle();
        if (!order) return json(res, 404, { error: 'not_found' });
        const { recordInhousePayment } = require('../../lib/order/manual-payment');
        const out = await recordInhousePayment({
          order: order,
          system: system,
          site: access.site,
          actor: actor,
          method: body.method,
          amount_cents: body.amount_cents,
          notes: body.notes,
          received_on: body.received_on,
          payer_name: body.payer_name,
          bank_reference: body.bank_reference
        });
        return json(res, 200, out);
      }

      if (action === 'correct_payment' || action === 'void_payment') {
        if (!body.payment_id) return json(res, 400, { error: 'payment_id_required' });
        const mp = require('../../lib/order/manual-payment');
        const args = Object.assign({}, body, { site_id: siteId, actor: actor });
        const out = action === 'void_payment' ? await mp.voidInhousePayment(args) : await mp.correctInhousePayment(args);
        return json(res, 200, out);
      }

      if (action === 'send_receipt') {
        if (!body.order_id) return json(res, 400, { error: 'order_id_required' });
        const { sendOrderReceipt } = require('../../lib/order/staff-order-actions');
        const out = await sendOrderReceipt({
          order_id: body.order_id,
          site_id: siteId,
          system: system,
          site: access.site,
          actor: actor,
          channel: body.channel || 'both'
        });
        return json(res, 200, out);
      }

      if (action === 'send_deposit_reminders') {
        const { sendBulkDepositReminders } = require('../../lib/order/deposit-reminder');
        const out = await sendBulkDepositReminders({
          system: system,
          site: access.site,
          actor: actor,
          order_ids: body.order_ids,
          manual: body.manual !== false,
          channel: body.channel || 'both',
          limit: body.limit || 80
        });
        return json(res, 200, out);
      }

      return json(res, 400, { error: 'unknown_action' });
    }

    if (req.method === 'PATCH') {
      const id = body.id || body.order_id;
      if (!id) return json(res, 400, { error: 'id_required' });
      const { patchOrderWithAudit } = require('../../lib/order/staff-order-actions');
      const out = await patchOrderWithAudit({
        order_id: id,
        site_id: siteId,
        system: system,
        actor: actor,
        body: body
      });
      return json(res, 200, out);
    }
  } catch (e) {
    console.error('order/orders', e);
    const code = e && e.code === 400 ? 400 : e && e.code === 404 ? 404 : e && e.code === 409 ? 409 : 500;
    const STOCK_MSG = {
      piece_taken: 'That piece has just been taken — choose another.',
      choose_piece: 'Choose the actual piece from what is in stock.',
      piece_twice: 'The same piece is in the order twice.'
    };
    const key = String((e && e.message) || e);
    return json(res, code, {
      error: key,
      message: STOCK_MSG[key] ? STOCK_MSG[key] + (e.product_name ? ' (' + e.product_name + ')' : '') : undefined
    });
  }
};
