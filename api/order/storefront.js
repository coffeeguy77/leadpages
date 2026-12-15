'use strict';

const { readBody, json, methodOk } = require('../../lib/order/http');
const { normalizeStorefrontSettings, resolveStorefrontAppearance } = require('../../lib/order/storefront-appearance');
const { getAdmin } = require('../../lib/order/supabase');
const { getOrderSystemForSite } = require('../../lib/order/auth');
const { formatAud } = require('../../lib/order/money');
const { earliestPickupDate, resolveChangeDeadline } = require('../../lib/order/cutoff');
const { storeCutoffRuleLabel, combinedCutoffRuleLabel, cutoffSummary, formatCutoffDateTime } = require('../../lib/order/cutoff-display');
const { resolvePaymentRule, computeDepositRequired } = require('../../lib/order/deposit');
const { listWindows, buildPickupSlots, parsePickupSchedule } = require('../../lib/order/fulfilment-windows');
const { isMasterLockActive, msUntilMasterLock } = require('../../lib/order/master-lock');
const { enrichSlotsWithCapacity, isDateAvailable } = require('../../lib/order/capacity');

// Only the two config parts the storefront appearance reads (not the whole site config).
const SITE_COLS = 'id,slug,business_name,cfg_os:config->sections->orderStorefront,cfg_co:config->colorOverrides';
function withConfig(row) {
  if (!row) return row;
  row.config = { sections: { orderStorefront: row.cfg_os || undefined }, colorOverrides: row.cfg_co || undefined };
  delete row.cfg_os;
  delete row.cfg_co;
  return row;
}
async function resolveSite(slug, siteId) {
  const admin = getAdmin();
  if (siteId) {
    const { data } = await admin
      .from('sites')
      .select(SITE_COLS)
      .eq('id', siteId)
      .maybeSingle();
    return withConfig(data);
  }
  if (!slug) return null;
  const { data } = await admin
    .from('sites')
    .select(SITE_COLS)
    .eq('slug', slug)
    .maybeSingle();
  return withConfig(data);
}

module.exports = async function (req, res) {
  try {
    if (!methodOk(req, res, ['GET'])) return;
    const slug = (req.query && req.query.slug) || '';
    const siteId = (req.query && req.query.site_id) || '';
    const site = await resolveSite(slug, siteId);
    if (!site) return json(res, 404, { error: 'site_not_found' });

    const system = await getOrderSystemForSite(site.id);
    if (!system || !system.enabled) {
      return json(res, 404, { error: 'ordering_disabled' });
    }

    const admin = getAdmin();
    // Independent reads run together (this endpoint gates how fast the shop appears).
    const categoriesPromise = admin
      .from('order_categories')
      .select('id,name,slug,description,sort_order')
      .eq('order_system_id', system.id)
      .eq('active', true)
      .order('sort_order');

    const windowsPromise = listWindows(system.id);

    const productsPromise = admin
      .from('order_products')
      .select(
        'id,category_id,name,slug,short_description,description,image_url,gallery,sku,pricing_method,price_cents,price_per_kg_cents,price_label,weight_required,unit_label,stock_method,cutoff_mode,cutoff_value,lead_time_mode,lead_time_value,featured,tags,active,options'
      )
      .eq('order_system_id', system.id)
      .eq('active', true)
      .order('sort_order');
    const [{ data: categories }, { data: products }] = await Promise.all([categoriesPromise, productsPromise]);

    const productIds = (products || []).map(function (p) {
      return p.id;
    });
    let questions = [];
    let relationships = [];
    if (productIds.length) {
      const [q, r] = await Promise.all([
        admin
          .from('order_product_questions')
          .select('*')
          .in('product_id', productIds)
          .eq('staff_only', false)
          .order('sort_order'),
        admin
          .from('order_product_relationships')
          .select('*')
          .in('product_id', productIds)
          .order('sort_order')
      ]);
      questions = q.data || [];
      relationships = r.data || [];
    }

    const payRule = resolvePaymentRule({ system: system });
    const depositPreview = computeDepositRequired(payRule, {
      known_subtotal_cents: 0,
      has_unknown_prices: true
    });

    const earliest = earliestPickupDate(system.timezone || 'Australia/Sydney', products || []);
    const windows = await windowsPromise;
    const schedule = parsePickupSchedule(system);
    /* Next four eligible pickup dates for recurring patterns; full range for fixed/specific. */
    var slotOpts = {};
    var pat = schedule.pickup_pattern || 'weekly';
    if (pat !== 'fixed_range' && pat !== 'specific_dates') {
      slotOpts.maxEligibleDates = 4;
    }
    const pickup_slots_raw = buildPickupSlots(windows, earliest, 90, schedule, slotOpts);
    const pickup_slots = await enrichSlotsWithCapacity(system, pickup_slots_raw);
    const paySettings = (system.settings && system.settings.payments) || {};
    const storefrontSettings = normalizeStorefrontSettings(
      Object.assign(
        {
          show_all_categories: false,
          default_category_id: null,
          default_category_slug: null,
          shop_mode: 'fast',
          appearance: {}
        },
        (system.settings && system.settings.storefront) || {}
      )
    );
    storefrontSettings.appearance = resolveStorefrontAppearance(
      storefrontSettings,
      site.config || {}
    );

    const { packLabel, isPackSize, isEachSize, minimumKgOption } = require('../../lib/order/product-options');
    const { minimumKg, defaultWeightKg } = require('../../lib/order/product-weight');
    const { productCategoryIds, additionalCategoryIds } = require('../../lib/order/product-categories');
    const { parseGstSettings, productHasGst, gstPriceSuffix } = require('../../lib/order/gst');
    const gstSettings = parseGstSettings(system);
    const { specialInfo, specialSummary } = require('../../lib/order/specials');
    const shopTz = system.timezone || 'Australia/Sydney';
    // Stock-controlled products (hams, turkeys…): the real pieces left, each with its price.
    const stockInfo = await require('../../lib/order/stock').shopAvailability(system, products || []);
    const { mulWeightRate } = require('../../lib/order/money');
    const displayProducts = (products || []).map(function (raw) {
      // Live special: the shop sees the special price (as the cart/checkout will charge),
      // plus the normal price and saving for the badge. Special settings stay private.
      var sp = specialInfo(raw, { tz: shopTz });
      var p = raw;
      if (raw.options && raw.options.special) {
        p = Object.assign({}, raw, { options: Object.assign({}, raw.options) });
        delete p.options.special;
      }
      if (sp) {
        p = Object.assign({}, p, {
          regular_price_cents: raw.price_cents,
          regular_price_per_kg_cents: raw.price_per_kg_cents
        });
        p[sp.field] = sp.price_cents;
      }
      var qp =
        p.options && p.options.quantity_prompt ? String(p.options.quantity_prompt).trim() : '';
      var hasGst = productHasGst(p, gstSettings);
      var gstSuffix = gstPriceSuffix(hasGst);
      return Object.assign({}, p, {
        pack_label: packLabel(p) || null,
        is_pack_size: isPackSize(p),
        is_each_size: isEachSize(p),
        minimum_kg: minimumKg(p) || minimumKgOption(p) || null,
        default_weight_kg: defaultWeightKg(p),
        quantity_prompt: qp || null,
        category_ids: productCategoryIds(p),
        additional_category_ids: additionalCategoryIds(p),
        display_price:
          p.pricing_method === 'price_tbc' || p.pricing_method === 'quote_required'
            ? 'Price TBC'
            : p.price_label
              ? p.price_label + gstSuffix
              : p.pricing_method === 'per_weight'
                ? formatAud(p.price_per_kg_cents) + '/kg' + gstSuffix
                : p.pricing_method === 'from_price'
                  ? 'From ' + formatAud(p.price_cents) + gstSuffix
                  : p.pricing_method === 'estimated'
                    ? 'Approx. ' + formatAud(p.price_cents) + gstSuffix
                    : formatAud(p.price_cents) + gstSuffix,
        includes_gst: hasGst,
        stock: stockInfo[p.id]
          ? {
              tracked: true,
              sold_out: !stockInfo[p.id].shop_open || !stockInfo[p.id].pieces.length,
              pieces: stockInfo[p.id].pieces.map(function (x) {
                var cents = p.pricing_method === 'per_weight' ? mulWeightRate(x.weight_kg, p.price_per_kg_cents) : p.price_cents;
                return { id: x.id, weight_kg: x.weight_kg, price_cents: cents, price_display: cents != null ? formatAud(cents) : null };
              })
            }
          : null,
        special: sp
          ? Object.assign(specialSummary(sp), {
              was_display: formatAud(sp.was_cents) + (sp.per_kg ? '/kg' : ''),
              saving_display: formatAud(sp.saving_cents) + (sp.per_kg ? '/kg' : '')
            })
          : null,
        // Price range until weighed (e.g. "3.5-4" in the name → $107.80–$123.20).
        est_range: require('../../lib/order/price-display').kgPricesOnly(system) ? null : require('../../lib/order/pricing').estimateRange({
          name: p.name,
          pricing_method: p.pricing_method,
          rate_cents: p.price_per_kg_cents,
          quantity: 1,
          extras: { flat: 0, per_kg: 0 }
        }),
        questions: require('../../lib/order/product-options').withCookingRate(require('../../lib/order/cooking').shopQuestions(questions, system), system).filter(function (q) {
          return q.product_id === p.id;
        }),
        related: relationships.filter(function (r) {
          return r.product_id === p.id;
        })
      });
    });

    // Only expose categories that have at least one active product (primary or additional).
    const productCatIds = {};
    displayProducts.forEach(function (p) {
      (p.category_ids || []).forEach(function (id) {
        if (id) productCatIds[id] = true;
      });
    });
    const visibleCategories = (categories || []).filter(function (c) {
      return productCatIds[c.id];
    });

    const pickupDatePreview = (req.query && req.query.pickup_date) || '';
    var cutoffPreview = null;
    if (pickupDatePreview) {
      var cutoffCalc = resolveChangeDeadline(products || [], system, pickupDatePreview, schedule);
      if (cutoffCalc.effective_cutoff_at) {
        var sum = cutoffSummary(cutoffCalc.effective_cutoff_at);
        cutoffPreview = {
          pickup_date: pickupDatePreview,
          pickup_cutoff_at: cutoffCalc.pickup_cutoff_at || null,
          pickup_cutoff_reason: cutoffCalc.cutoff_source === 'master_lock' ? null : cutoffCalc.cutoff_reason,
          effective_cutoff_at: cutoffCalc.effective_cutoff_at,
          cutoff_source: cutoffCalc.cutoff_source,
          cutoff_reason: cutoffCalc.cutoff_reason,
          state: sum.state,
          countdown_label: sum.label,
          locked: sum.locked,
          display_at: formatCutoffDateTime(cutoffCalc.effective_cutoff_at, system.timezone)
        };
      }
    }

    var capacitySummary = { ok: true, enabled: !!system.capacity_enabled, per_day: system.capacity_per_day || null };
    if (system.capacity_enabled && system.capacity_per_day && pickupDatePreview) {
      capacitySummary = Object.assign(capacitySummary, await isDateAvailable(system, pickupDatePreview));
    }

    const tz = system.timezone || 'Australia/Sydney';
    // Same menu for every visitor: let the CDN serve it for a few seconds (edits show within a minute).
    if (!(req.query && req.query.fresh)) res.setHeader('Cache-Control', 'public, s-maxage=15, stale-while-revalidate=45');
    return json(res, 200, {
      site: { id: site.id, slug: site.slug, business_name: site.business_name },
      system: {
        id: system.id,
        cooking_rate_cents: require('../../lib/order/product-options').cookingRateCents(system),
        cooking_min_cents: require('../../lib/order/cooking').cookingSettings(system).min_cents,
        kg_prices_only: require('../../lib/order/price-display').kgPricesOnly(system),
        enabled: system.enabled,
        industry_preset: system.industry_preset,
        currency: system.currency,
        timezone: system.timezone,
        pickup_enabled: system.pickup_enabled,
        delivery_enabled: system.delivery_enabled,
        storefront_display_mode: system.storefront_display_mode,
        cross_sell_heading: system.cross_sell_heading,
        payment_rule: system.payment_rule,
        deposit_amount_cents: system.deposit_amount_cents,
        deposit_scope: system.deposit_scope,
        balance_settlement: system.balance_settlement,
        capacity_enabled: system.capacity_enabled,
        capacity_per_day: system.capacity_per_day,
        customer_editing_enabled: system.customer_editing_enabled,
        has_pickup_windows: pickup_slots.length > 0,
        storefront: storefrontSettings,
        payments: {
          provider: paySettings.provider || 'stripe',
          stripe_connected: !!(paySettings.stripe_connect_account_id || '').trim(),
          paypal_configured: !!(paySettings.paypal_client_id || '').trim()
        }
      },
      categories: visibleCategories,
      products: displayProducts,
      deposit: {
        rule: payRule,
        preview_cents: depositPreview.deposit_required_cents,
        preview_label: formatAud(depositPreview.deposit_required_cents),
        cta:
          depositPreview.deposit_required_cents > 0
            ? 'Review & pay deposit'
            : 'CONFIRM ORDER'
      },
      earliest_pickup_date: earliest,
      pickup_slots: pickup_slots,
      capacity: capacitySummary,
      cutoff: {
        rule_label: combinedCutoffRuleLabel(system, schedule.master_lock_date),
        pickup_rule_label: storeCutoffRuleLabel(system),
        preview: cutoffPreview
      },
      master_lock: {
        date: schedule.master_lock_date,
        time: schedule.master_lock_time || null,
        ends_at: (function () {
          var e = require('../../lib/order/master-lock').masterLockEndAt(schedule, tz);
          return e ? e.toISOString() : null;
        })(),
        active: isMasterLockActive(schedule, new Date(), tz),
        ms_until: msUntilMasterLock(schedule, new Date(), tz),
        countdown: {
          enabled: schedule.countdown_enabled !== false && !!schedule.master_lock_date,
          eyebrow: schedule.countdown_eyebrow || '',
          title: schedule.countdown_title || 'Order cutoff',
          intro: schedule.countdown_intro || ''
        },
        cart_disclaimer: schedule.cart_disclaimer || ''
      }
    });
  } catch (e) {
    console.error('order/storefront', e);
    return json(res, 500, { error: String((e && e.message) || e) });
  }
};
