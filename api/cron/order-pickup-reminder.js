'use strict';

/**
 * Pickup reminder SMS cron — the day before pickup, at the shop's chosen time (Sydney).
 * Only shops with settings.pickup_reminder.enabled === true. Each order once.
 * Auth: Authorization: Bearer <CRON_SECRET> when CRON_SECRET is set.
 */
const { createClient } = require('@supabase/supabase-js');
const { runForSystem } = require('../../lib/order/pickup-reminder');

const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

module.exports = async function (req, res) {
  const json = function (code, obj) {
    res.statusCode = code;
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(obj));
  };
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const h = req.headers.authorization || '';
    if (h !== 'Bearer ' + secret) return json(401, { ok: false, error: 'unauthorized' });
  }
  // Stop well inside the 300s limit; whatever is left goes out on the next run (every 15 min).
  const deadlineMs = Date.now() + 240 * 1000;
  try {
    const { data: systems, error } = await admin.from('order_systems').select('*').eq('enabled', true).limit(500);
    if (error) throw error;
    const results = [];
    for (const system of systems || []) {
      const pr = (system.settings && system.settings.pickup_reminder) || {};
      if (pr.enabled !== true) continue;
      const { data: site } = await admin.from('sites').select('id,slug,business_name').eq('id', system.site_id).maybeSingle();
      if (!site) continue;
      try {
        if (Date.now() > deadlineMs) break;
        const r = await runForSystem({ admin: admin, system: system, site: site, deadlineMs: deadlineMs });
        if (r.sent || r.failed) results.push(Object.assign({ site: site.slug }, r));
      } catch (e) {
        console.error('cron/order-pickup-reminder', site.slug, e);
        results.push({ site: site.slug, error: String((e && e.message) || e) });
      }
    }
    return json(200, { ok: true, results: results });
  } catch (e) {
    console.error('cron/order-pickup-reminder', e);
    return json(500, { ok: false, error: String((e && e.message) || e) });
  }
};
