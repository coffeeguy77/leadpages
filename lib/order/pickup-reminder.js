'use strict';

/**
 * Pickup reminder SMS — the day before an order's pickup date.
 * Settings (order_systems.settings.pickup_reminder):
 *   enabled          false unless the shop turns it on
 *   send_at          'HH:MM' Sydney time on the day before (default 10:00)
 *   include_awaiting send to orders still awaiting a deposit too (default false: confirmed only)
 *   body             the SMS ({{first_name}}, {{order_number}}, {{portal_link}}, {{business_name}},
 *                    {{pickup_date}}, {{pickup_time}})
 * Each order gets it once (audit event pickup_reminder_sent).
 */

const TZ = 'Australia/Sydney';
const DEFAULT_BODY =
  'Hi {{first_name}}, just a friendly reminder your Christmas order will be ready to pick up tomorrow from your favourite butcher 😘 ' +
  'Please have your order number ({{order_number}}) ready — it’s on your order here: {{portal_link}}';

function parseSettings(system) {
  const s = (system && system.settings && system.settings.pickup_reminder) || {};
  const at = /^([01]\d|2[0-3]):[0-5]\d$/.test(String(s.send_at || '')) ? s.send_at : '10:00';
  return {
    enabled: s.enabled === true,
    send_at: at,
    include_awaiting: s.include_awaiting === true,
    body: String(s.body || '').trim() || DEFAULT_BODY
  };
}

function sydneyParts(ms) {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const p = {};
  f.formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = x.value; });
  return { date: p.year + '-' + p.month + '-' + p.day, time: p.hour + ':' + p.minute };
}

function addDays(ymd, n) {
  const d = new Date(ymd + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

/** Which pickup date is due a reminder right now (null before the send time). */
function dueTomorrow(settings, nowMs) {
  const now = sydneyParts(nowMs == null ? Date.now() : nowMs);
  if (now.time < settings.send_at) return null;
  return addDays(now.date, 1);
}

function statusesFor(settings) {
  return settings.include_awaiting ? ['confirmed', 'awaiting_deposit'] : ['confirmed'];
}

function pickupTimeText(o) {
  if (o && o.pickup_window_start && o.pickup_window_end) {
    return String(o.pickup_window_start).slice(0, 5) + '–' + String(o.pickup_window_end).slice(0, 5);
  }
  return o && o.pickup_time ? String(o.pickup_time).slice(0, 5) : '';
}

/** GSM-7 vs Unicode (emoji etc.) segment estimate for the cost note. */
function smsSegments(text) {
  const s = String(text || '');
  const unicode = /[^\n\r !"#$%&'()*+,\-./0-9:;<=>?@A-Z\[\\\]^_a-z{|}~£¥èéùìòÇØøÅåΔΦΓΛΩΠΨΣΘΞÆæßÉÄÖÑÜ§¿äöñüà€]/.test(s);
  const len = Array.from(s).length;
  if (unicode) return len <= 70 ? 1 : Math.ceil(len / 67);
  return len <= 160 ? 1 : Math.ceil(len / 153);
}

async function alreadySent(admin, orderId) {
  const { count } = await admin
    .from('order_audit_events')
    .select('id', { count: 'exact', head: true })
    .eq('order_id', orderId)
    .eq('event_type', 'pickup_reminder_sent');
  return (count || 0) > 0;
}

/**
 * Send due reminders for one order system. opts: { admin, system, site, nowMs, dryRun, limit }
 * Returns { date, sent, skipped, failed, would_send }.
 */
async function runForSystem(opts) {
  const admin = opts.admin;
  const system = opts.system;
  const site = opts.site;
  const settings = parseSettings(system);
  const out = { date: null, sent: 0, skipped: 0, failed: 0, would_send: 0, errors: [] };
  if (!settings.enabled && !opts.dryRun) return out;
  const date = opts.date || dueTomorrow(settings, opts.nowMs);
  out.date = date;
  if (!date) return out;

  const { allRows } = require('./batch-load');
  const orders = await allRows(function () {
    return admin
      .from('order_orders')
      .select('*')
      .eq('order_system_id', system.id)
      .eq('pickup_date', date)
      .in('status', statusesFor(settings))
      .order('order_number')
      .order('id');
  });

  const { createAccessToken } = require('./tokens');
  const { orderLinkBase } = require('./public-base');
  const { notifyEvent } = require('./notify');
  const { writeAudit } = require('./audit');
  const base = await orderLinkBase(site);
  const limit = opts.limit || 400;

  for (const order of orders) {
    if (out.sent + out.failed >= limit) break;
    if (opts.deadlineMs && Date.now() > opts.deadlineMs) { out.more = true; break; }
    if (!String(order.customer_phone || '').trim()) { out.skipped += 1; continue; }
    if (await alreadySent(admin, order.id)) { out.skipped += 1; continue; }
    if (opts.dryRun) { out.would_send += 1; continue; }
    try {
      const portal = await createAccessToken(order.id, site.id, 'portal', 24 * 14);
      let link = base + '/order-portal?t=' + encodeURIComponent(portal.token);
      if (site.slug) link += '&slug=' + encodeURIComponent(site.slug);
      const body = settings.body.replace(/\{\{\s*pickup_time\s*\}\}/g, pickupTimeText(order));
      const r = await notifyEvent({
        event_type: 'pickup_reminder',
        template_category: 'pickup_reminder_setting',
        fallback_body: body,
        system: system,
        site: site,
        order: order,
        portal_link: link,
        channel: 'sms',
        source: 'system'
      });
      const msg = r && r.sent && r.sent[0];
      const status = msg ? msg.status : (r && r.skipped) || 'not_sent';
      // Record the attempt either way so a failing number isn't re-texted every 15 minutes.
      await writeAudit({
        order_system_id: system.id,
        site_id: site.id,
        order_id: order.id,
        event_type: 'pickup_reminder_sent',
        actor_label: 'system',
        source: 'system',
        payload: { pickup_date: date, status: status }
      });
      if (status === 'sent') out.sent += 1;
      else { out.failed += 1; out.errors.push({ order: order.order_number, error: status }); }
    } catch (e) {
      out.failed += 1;
      out.errors.push({ order: order.order_number, error: String((e && e.message) || e) });
    }
  }
  return out;
}

module.exports = { DEFAULT_BODY, parseSettings, dueTomorrow, sydneyParts, addDays, statusesFor, smsSegments, pickupTimeText, runForSystem };
