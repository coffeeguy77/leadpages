/**
 * LeadPages Order Engine — customer storefront mount.
 * Mount: <div id="lp-order-storefront" data-slug="site-slug"></div>
 * Or open /order-shop?slug=…
 */
(function () {
  'use strict';

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function money(c) {
    if (c == null) return 'TBC';
    return '$' + (Number(c) / 100).toFixed(2);
  }
  function qtyTotal(items) {
    var n = 0;
    (items || []).forEach(function (it) {
      n += Number(it.quantity) || 0;
    });
    return n;
  }

  function answerValues(raw) {
    if (raw == null) return [];
    var v = raw;
    if (typeof raw === 'object' && !Array.isArray(raw) && raw.value !== undefined) v = raw.value;
    if (Array.isArray(v)) {
      return v
        .map(function (x) {
          return String(x == null ? '' : x).trim();
        })
        .filter(Boolean);
    }
    var s = String(v).trim();
    if (!s) return [];
    if (s.indexOf(',') >= 0) {
      return s
        .split(',')
        .map(function (x) {
          return x.trim();
        })
        .filter(Boolean);
    }
    return [s];
  }

  function missingRequiredQuestions(questions, answers) {
    var missing = [];
    (questions || []).forEach(function (q) {
      if (!q || !q.required || q.staff_only) return;
      var key = q.key || q.id;
      var raw = answers && (answers[key] != null ? answers[key] : answers[q.id]);
      if (!answerValues(raw).length) missing.push(q);
    });
    return missing;
  }

  function productHasRequiredQuestions(questions) {
    return (questions || []).some(function (q) {
      return q && q.required && !q.staff_only;
    });
  }

  function productHasOptionalQuestions(questions) {
    return (questions || []).some(function (q) {
      return q && !q.required && !q.staff_only;
    });
  }

  function showOptionsToggleForQuestions(questions) {
    return productHasOptionalQuestions(questions) && !productHasRequiredQuestions(questions);
  }

  function fastAddButtonLabel(questions, answers, added) {
    if (added) return 'Added';
    if (missingRequiredQuestions(questions, answers).length) return 'Choose Options';
    return 'Add';
  }

  /** Height of a fixed / sticky site header at the top, so landing on the form doesn't hide under it. */
  function stickyTop() {
    var h = 0;
    try {
      document.querySelectorAll('header, .hdr, .site-header, [data-sec="header"]').forEach(function (el) {
        var cs = getComputedStyle(el);
        if ((cs.position === 'fixed' || cs.position === 'sticky') && cs.display !== 'none') {
          var r = el.getBoundingClientRect();
          if (r.top <= 1 && r.bottom > h && r.bottom < window.innerHeight / 2) h = r.bottom;
        }
      });
    } catch (_e) {}
    return Math.round(h);
  }

  /** The menu request the page started in <head> (api/render.js), used once. */
  function takePrefetch(path, opts) {
    try {
      var pre = window.__lpOePre;
      if (!pre || opts.method || opts.body || pre.url !== path || !pre.p) return null;
      window.__lpOePre = null;
      return pre.p;
    } catch (_e) {
      return null;
    }
  }

  async function api(path, opts) {
    opts = opts || {};
    var pre = takePrefetch(path, opts);
    if (pre) {
      var got = await pre;
      if (got && got.ok) return got.j;
      if (got && got.status) throw Object.assign(new Error((got.j && (got.j.message || got.j.error)) || 'request_failed'), { status: got.status, data: got.j });
      // Network error on the early request: fall through and try again.
    }
    var r = await fetch(path, {
      method: opts.method || 'GET',
      headers: opts.body ? { 'content-type': 'application/json' } : undefined,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    var j = null;
    try {
      j = await r.json();
    } catch (e) {
      j = {};
    }
    if (!r.ok) throw Object.assign(new Error((j && (j.message || j.error)) || 'request_failed'), { status: r.status, data: j });
    return j;
  }

  function cartKey(slug) {
    return 'lp.order.cart.' + slug;
  }

  function portalSessionKey(slug) {
    return 'lp.order.portal.' + slug;
  }

  function firstName(name) {
    // Title-cased given name. Keep in sync with lib/order/customer-name.js
    return displayFullNameClient(name).split(/\s+/)[0] || '';
  }

  /** "Mary Anne Smith" → { first: 'Mary Anne', last: 'Smith' } (last word is the surname). */
  function splitNameClient(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length < 2) return { first: parts[0] || '', last: '' };
    return { first: parts.slice(0, -1).join(' '), last: parts[parts.length - 1] };
  }

  function displayFullNameClient(name) {
    var raw = String(name || '').trim();
    if (!raw) return '';
    function titleCaseWord(word) {
      var w = String(word || '').trim();
      if (!w) return '';
      return w
        .toLowerCase()
        .split(/([-'])/)
        .map(function (part) {
          if (part === '-' || part === "'") return part;
          if (!part) return '';
          return part.charAt(0).toUpperCase() + part.slice(1);
        })
        .join('');
    }
    function isAllCapsWord(word) {
      var w = String(word || '');
      return w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w);
    }
    if (raw.indexOf(',') >= 0) {
      var commaBits = raw.split(',').map(function (p) { return p.trim(); }).filter(Boolean);
      if (commaBits.length >= 2) {
        if (isAllCapsWord(commaBits[0]) && !isAllCapsWord(commaBits[1])) {
          return titleCaseWord(commaBits[1].split(/\s+/)[0]) + ' ' + titleCaseWord(commaBits[0]);
        }
        return commaBits.map(function (b) {
          return b.split(/\s+/).map(titleCaseWord).join(' ');
        }).join(' ');
      }
    }
    var parts = raw.split(/\s+/).filter(Boolean);
    if (!parts.length) return '';
    if (parts.length === 1) return titleCaseWord(parts[0]);
    if (isAllCapsWord(parts[0]) && !isAllCapsWord(parts[parts.length - 1])) {
      return titleCaseWord(parts[parts.length - 1]) + ' ' + parts.slice(0, -1).map(titleCaseWord).join(' ');
    }
    return parts.map(titleCaseWord).join(' ');
  }

  function statusLabel(status) {
    var s = String(status || '').replace(/_/g, ' ');
    if (!s) return 'Order';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  function OrderStorefront(root) {
    this.root = root;
    this.slug = root.getAttribute('data-slug') || '';
    this.mode = root.getAttribute('data-mode') || 'embedded';
    this.showPortal = root.getAttribute('data-show-portal') !== '0';
    this.portalLabel =
      root.getAttribute('data-portal-label') || 'Sign in to your orders';
    this.state = {
      catalogue: null,
      cartId: localStorage.getItem(cartKey(this.slug)) || '',
      cart: null,
      items: [],
      pickupSlots: [],
      view: 'shop',
      listMode: (localStorage.getItem('lp.order.listMode.' + this.slug) === '1'),
      activeCategoryId: '',
      search: '',
      selected: null,
      busy: false,
      msg: '',
      msgKind: '',
      mobileShowCart: false,
      notesOpen: {},
      optionsOpen: {},
      fastDrafts: {},
      customerToken: '',
      customer: null,
      orders: [],
      authModal: {
        open: false,
        step: 'phone',
        phone: '',
        code: '',
        email: '',
        err: '',
        busy: false,
        info: ''
      },
      emailPromptSkipped: false,
      checkoutDraft: {
        name: '',
        phone: '',
        email: '',
        date: '',
        slotId: '',
        notes: ''
      }
    };
  }

  /** Editorial layout: the section's Layout option (sections.orderStorefront.layout). */
  OrderStorefront.prototype.isEditorial = function () {
    if (this.root.getAttribute('data-layout') === 'editorial') return true;
    var sec = this.root.closest && this.root.closest('[data-sec="orderStorefront"]');
    return !!(sec && sec.classList.contains('os-editorial'));
  };
  /**
   * Editorial rows listed under their own category heading drop the repeated prefix
   * ("SAUSAGES - Spicy Beef" under "Sausages" reads "Spicy Beef"). Everywhere else — order
   * summary, search results, Specials, All products — the full name is kept, so
   * "TURKEY - Whole 4-4.8 kg" never becomes just "Whole 4-4.8 kg".
   */
  OrderStorefront.prototype.displayName = function (p) {
    var name = String((p && p.name) || '');
    if (!this.isEditorial() || !this._headingCat) return name;
    var m = /^\s*([^-–—:|]{2,40}?)\s*[-–—:|]\s+(.+)$/.exec(name);
    if (!m) return name;
    var head = m[1].trim().toLowerCase().replace(/s$/, '');
    var n = String(this._headingCat).trim().toLowerCase().replace(/s$/, '');
    return n && n === head ? m[2].trim() : name;
  };

  OrderStorefront.prototype.isFastMode = function () {
    return this.storefrontCfg().shop_mode !== 'traditional';
  };

  OrderStorefront.prototype.needsWeight = function (p) {
    if (!p) return false;
    if (this.isPackSize(p) || this.isEachSize(p)) return false;
    return !!(p.weight_required || p.pricing_method === 'per_weight' || p.pricing_method === 'price_tbc');
  };

  /** Sold by weight → customer enters kg only (qty fixed at 1). Pack/units → qty only. */
  OrderStorefront.prototype.showsQuantity = function (p) {
    return !this.needsWeight(p);
  };

  OrderStorefront.prototype.isPackSize = function (p) {
    var o = (p && p.options) || {};
    return o.size_mode === 'pack' || o.size_mode === 'fixed' || !!p.is_pack_size;
  };

  OrderStorefront.prototype.isEachSize = function (p) {
    var o = (p && p.options) || {};
    return o.size_mode === 'each' || o.size_mode === 'unit' || o.size_mode === 'individual' || !!p.is_each_size;
  };

  OrderStorefront.prototype.minimumWeightKg = function (p) {
    // Packs / individual items are whole units: a kg minimum doesn't apply.
    if (this.isPackSize(p) || this.isEachSize(p)) return null;
    if (p && p.minimum_kg != null) {
      var n = Number(p.minimum_kg);
      if (Number.isFinite(n) && n > 0) return n;
    }
    var o = (p && p.options) || {};
    if (o.minimum_kg != null) {
      var m = Number(o.minimum_kg);
      if (Number.isFinite(m) && m > 0) return m;
    }
    return null;
  };

  OrderStorefront.prototype.kgFieldLabel = function (p) {
    var minKg = this.minimumWeightKg(p);
    if (minKg != null) {
      var s = String(minKg).replace(/\.0$/, '');
      return 'KG (MIN ' + s + 'KG)';
    }
    return 'KG';
  };

  OrderStorefront.prototype.defaultWeightKg = function (p) {
    if (p && p.default_weight_kg != null) {
      var d = Number(p.default_weight_kg);
      if (Number.isFinite(d) && d > 0) return d;
    }
    var min = this.minimumWeightKg(p);
    return min != null ? min : 1;
  };

  OrderStorefront.prototype.quantityPrompt = function (p) {
    if (p && p.quantity_prompt) return String(p.quantity_prompt).trim();
    var o = (p && p.options) || {};
    return o.quantity_prompt ? String(o.quantity_prompt).trim() : '';
  };

  OrderStorefront.prototype.packLabel = function (p) {
    if (!this.isPackSize(p)) return '';
    if (p && p.pack_label) return String(p.pack_label);
    var o = (p && p.options) || {};
    if (o.pack_label) return String(o.pack_label);
    var w = Number(o.pack_weight_kg);
    if (!Number.isFinite(w) || w <= 0) return '';
    if (w >= 1) return w + ' kg';
    return Math.round(w * 1000) + 'g';
  };

  /** "≈ $11.60 per pack" for per-kg packs with a set pack weight (final price when weighed). */
  OrderStorefront.prototype.packPriceText = function (p) {
    if (!this.isPackSize(p) || !p || p.pricing_method !== 'per_weight') return '';
    var o = p.options || {};
    var w = Number(o.pack_weight_kg);
    var rate = Number(p.price_per_kg_cents);
    if (!(w > 0) || !(rate > 0)) return '';
    return '≈ ' + money(Math.round(w * rate)) + ' per pack';
  };

  OrderStorefront.prototype.stepperHtml = function (opts) {
    opts = opts || {};
    var step = opts.step != null ? opts.step : 1;
    var min = opts.min != null ? opts.min : 1;
    var val = opts.value != null ? opts.value : min;
    var idAttr = opts.id ? ' id="' + esc(opts.id) + '"' : '';
    var dataAttr = opts.dataAttr || '';
    return (
      '<div class="lp-oe-stepper" data-step="' +
      esc(step) +
      '" data-min="' +
      esc(min) +
      '">' +
      '<button type="button" class="lp-oe-stepper-btn" data-stepper-dir="-1" aria-label="Decrease">−</button>' +
      '<input type="number" min="' +
      esc(min) +
      '" step="' +
      esc(step) +
      '" inputmode="decimal" value="' +
      esc(val) +
      '"' +
      idAttr +
      ' ' +
      dataAttr +
      '>' +
      '<button type="button" class="lp-oe-stepper-btn" data-stepper-dir="1" aria-label="Increase">+</button>' +
      '</div>'
    );
  };

  OrderStorefront.prototype.captureFastDrafts = function () {
    var self = this;
    if (!this.root) return;
    this.root.querySelectorAll('[data-fast-row]').forEach(function (row) {
      var id = row.getAttribute('data-fast-row');
      if (!id) return;
      var qty = row.querySelector('[data-fast-qty]');
      var kg = row.querySelector('[data-fast-kg]');
      var notes = row.querySelector('[data-fast-notes]');
      var draft = self.state.fastDrafts[id] || (self.state.fastDrafts[id] = {});
      if (qty) draft.qty = qty.value;
      if (kg) draft.kg = kg.value;
      if (notes) draft.notes = notes.value;
      var collected = self.collectAnswers(row);
      draft.answers = {};
      Object.keys(collected).forEach(function (k) {
        draft.answers[k] = collected[k].value;
      });
    });
  };

  OrderStorefront.prototype.portalUrl = function () {
    return '/order-portal?slug=' + encodeURIComponent(this.slug || '');
  };

  OrderStorefront.prototype.isLoggedIn = function () {
    return !!(this.state.customerToken && this.state.customer);
  };

  OrderStorefront.prototype.customerDisplayName = function () {
    var c = this.state.customer;
    var fromCustomer = (c && c.name) || '';
    var orders = this.state.orders || [];
    var fromOrder = '';
    for (var i = 0; i < orders.length; i++) {
      if (orders[i] && orders[i].customer_name) {
        fromOrder = orders[i].customer_name;
        break;
      }
    }
    var a = String(fromCustomer).trim();
    var b = String(fromOrder).trim();
    var pick = a;
    if (!a) pick = b;
    else if (!b) pick = a;
    else if (b.split(/\s+/).length > a.split(/\s+/).length) pick = b;
    else if (/[a-z]/.test(b) && !/[a-z]/.test(a)) pick = b;
    return displayFullNameClient(pick);
  };

  OrderStorefront.prototype.customerNeedsEmail = function () {
    var c = this.state.customer;
    if (!c) return false;
    if (c.needs_email === true) return true;
    return !String(c.email || '').trim();
  };

  OrderStorefront.prototype.maybePromptForEmail = function () {
    if (!this.isLoggedIn() || !this.customerNeedsEmail()) return false;
    if (this.state.emailPromptSkipped) return false;
    this.state.authModal = {
      open: true,
      step: 'email',
      phone: '',
      code: '',
      email: (this.state.checkoutDraft && this.state.checkoutDraft.email) || '',
      err: '',
      busy: false,
      info: ''
    };
    return true;
  };

  OrderStorefront.prototype.captureAuthDraft = function () {
    var m = this.state.authModal;
    if (!m || !m.open) return;
    var phone = $('#oe-auth-phone', this.root);
    var code = $('#oe-auth-code', this.root);
    var email = $('#oe-auth-email', this.root);
    if (phone) m.phone = phone.value;
    if (code) m.code = code.value;
    if (email) m.email = email.value;
  };

  OrderStorefront.prototype.restoreCustomerSession = async function () {
    if (!this.slug) return;
    var token = '';
    try {
      token = localStorage.getItem(portalSessionKey(this.slug)) || '';
    } catch (_e) {}
    if (!token) return;
    try {
      var data = await api('/api/order/portal-auth?token=' + encodeURIComponent(token));
      this.state.customerToken = token;
      this.state.customer = data.customer || null;
      this.state.orders = data.orders || [];
      this.prefillCheckoutFromCustomer();
      this.maybePromptForEmail();
    } catch (_e) {
      this.state.customerToken = '';
      this.state.customer = null;
      this.state.orders = [];
      try {
        localStorage.removeItem(portalSessionKey(this.slug));
      } catch (_e2) {}
    }
  };

  OrderStorefront.prototype.prefillCheckoutFromCustomer = function () {
    var c = this.state.customer;
    if (!c) return;
    var d = this.state.checkoutDraft || (this.state.checkoutDraft = {});
    if (!d.name && c.name) d.name = displayFullNameClient(c.name);
    else if (d.name) d.name = displayFullNameClient(d.name);
    if (!String(d.firstName || '').trim() && !String(d.lastName || '').trim() && d.name) {
      var sp = splitNameClient(d.name);
      d.firstName = sp.first;
      d.lastName = sp.last;
    }
    if (!d.phone && (c.phone || c.phone_e164)) d.phone = c.phone || c.phone_e164;
    if (!d.email && c.email) d.email = c.email;
  };

  OrderStorefront.prototype.refreshOrders = async function () {
    if (!this.state.customerToken) return;
    var data = await api(
      '/api/order/portal-auth?token=' + encodeURIComponent(this.state.customerToken)
    );
    this.state.customer = data.customer || this.state.customer;
    this.state.orders = data.orders || [];
  };

  OrderStorefront.prototype.openAuthModal = function () {
    this.state.authModal = {
      open: true,
      step: 'phone',
      phone: (this.state.checkoutDraft && this.state.checkoutDraft.phone) || '',
      code: '',
      email: '',
      err: '',
      busy: false,
      info: ''
    };
    this.render();
  };

  OrderStorefront.prototype.closeAuthModal = function () {
    this.captureAuthDraft();
    this.state.authModal.open = false;
    this.state.authModal.err = '';
    this.state.authModal.info = '';
    this.state.authModal.busy = false;
    this.render();
  };

  var RESEND_SECONDS = 60;
  /** Seconds until another code may be requested (0 = allowed). */
  OrderStorefront.prototype.resendWait = function () {
    var m = this.state.authModal || {};
    if (!m.sentAt) return 0;
    return Math.max(0, Math.ceil(RESEND_SECONDS - (Date.now() - m.sentAt) / 1000));
  };
  /** Keep the "Resend code in Ns" link counting down without re-rendering the modal. */
  OrderStorefront.prototype.tickResend = function () {
    var self = this;
    if (this._resendTimer) clearInterval(this._resendTimer);
    this._resendTimer = setInterval(function () {
      var m = self.state.authModal;
      var btn = self.root && self.root.querySelector('[data-resend="1"]');
      if (!m || !m.open || m.step !== 'code' || !btn) { clearInterval(self._resendTimer); self._resendTimer = null; return; }
      var w = self.resendWait();
      btn.disabled = w > 0 || !!m.busy;
      btn.textContent = w > 0 ? 'Resend code in ' + w + 's' : 'Didn’t get it? Resend code';
      if (w <= 0) { clearInterval(self._resendTimer); self._resendTimer = null; }
    }, 1000);
  };

  OrderStorefront.prototype.friendlyAuthError = function (msg) {
    var m = String(msg || '');
    if (m === 'bad_phone') return 'Enter a valid Australian mobile number.';
    if (m === 'bad_email') return 'Enter a valid email address.';
    if (m === 'sms_not_configured')
      return 'SMS is not set up for this shop yet. Ask the shop for help, or use the link from your confirmation SMS.';
    if (m === 'sms_failed') return 'Could not send the SMS code. Please try again in a moment.';
    if (m === 'invalid_code') return 'That code is incorrect or expired. Request a new one.';
    if (m === 'bad_input') return 'Enter your mobile and the 6-digit code.';
    if (m === 'customer_not_found') return 'We could not find orders for that number.';
    if (m === 'resend_too_soon') return 'A code was just sent — check your texts. You can request another in a minute.';
    if (/duplicate key|token_hash/i.test(m)) return 'Please try sending the code again.';
    return m || 'Something went wrong. Please try again.';
  };

  OrderStorefront.prototype.rememberSlug = function () {
    if (!this.slug) return;
    try {
      localStorage.setItem('lp.order.lastSlug', this.slug);
    } catch (_e) {}
  };

  OrderStorefront.prototype.applyPacked = function (packed) {
    if (!packed) return;
    this.state.cart = packed.cart || this.state.cart;
    this.state.items = packed.items || [];
    if (packed.deposit) this.state.deposit = packed.deposit;
    if (packed.display) this.state.display = packed.display;
    if (packed.earliest_pickup_date) this.state.earliest = packed.earliest_pickup_date;
    if (packed.pickup_slots) this.state.pickupSlots = packed.pickup_slots;
  };

  OrderStorefront.prototype.flashMsg = function (msg, kind) {
    this.state.msg = msg || '';
    this.state.msgKind = kind || '';
    var el = this.root.querySelector('.lp-oe-msg');
    if (!el) return;
    el.textContent = this.state.msg;
    el.className =
      'lp-oe-msg' +
      (kind === 'error' ? ' is-error' : kind === 'ok' ? ' is-ok' : '');
    el.style.display = this.state.msg ? '' : 'none';
  };

  OrderStorefront.prototype.bumpCartTotalsOptimistic = function () {
    var items = this.state.items || [];
    var known = 0;
    var hasUnknown = false;
    items.forEach(function (it) {
      if (it.price_status === 'tbc' || it.price_status === 'estimate') hasUnknown = true;
      known += Number(it.line_known_cents) || 0;
    });
    if (!this.state.cart) this.state.cart = {};
    this.state.cart.known_subtotal_cents = known;
    this.state.cart.has_unknown_prices = hasUnknown;
    this.state.cart.item_count = items.reduce(function (sum, it) {
      return sum + (Number(it.quantity) || 0);
    }, 0);
  };

  OrderStorefront.prototype.optimisticAddProduct = function (product, opts) {
    if (!product) return;
    opts = opts || {};
    var self = this;
    var qty = Number(opts.quantity) || 1;
    var weight = opts.requested_weight_kg;
    var notes = opts.notes || null;
    var answers = opts.answers || {};
    var items = (this.state.items || []).slice();
    var existing = items.find(function (it) {
      if (it.product_id !== product.id) return false;
      if (String(it.notes || '') !== String(notes || '')) return false;
      try {
        if (JSON.stringify(it.answers || {}) !== JSON.stringify(answers)) return false;
      } catch (_e) {
        return false;
      }
      if (self.needsWeight(product)) {
        if (weight == null || it.requested_weight_kg == null) return false;
        return Math.abs(Number(it.requested_weight_kg) - Number(weight)) < 0.0001;
      }
      return true;
    });
    var lineCents = 0;
    if (product.pricing_method === 'fixed') lineCents = (Number(product.price_cents) || 0) * qty;
    else if (product.pricing_method === 'per_weight' && weight) {
      lineCents = Math.round((Number(product.price_per_kg_cents) || 0) * Number(weight));
    }
    if (existing) {
      existing.quantity = Number(existing.quantity || 0) + qty;
      if (lineCents) existing.line_known_cents = (Number(existing.line_known_cents) || 0) + lineCents;
      existing._optimistic = true;
    } else {
      items.push({
        id: 'opt-' + Date.now(),
        product_id: product.id,
        quantity: qty,
        requested_weight_kg: weight,
        notes: notes,
        answers: answers,
        product_snapshot: {
          name: product.name,
          pricing_method: product.pricing_method,
          pack_label: product.options && product.options.pack_label
        },
        line_known_cents: lineCents,
        price_status: product.pricing_method === 'price_tbc' ? 'estimate' : 'known',
        _optimistic: true
      });
    }
    this.state.items = items;
    this.bumpCartTotalsOptimistic();
  };

  OrderStorefront.prototype.mountShopMain = function () {
    var main = this.root.querySelector('.lp-oe-main');
    if (!main) {
      this.render();
      return;
    }
    var c = this.state.catalogue;
    var html = this.renderClientNav();
    html += this.renderShopToolbar();
    if (this.isFastMode()) {
      html += this.renderFastMenu();
    } else {
      var sysMode = (c && c.system && c.system.storefront_display_mode) || 'compact_cards';
      var gridMode = this.state.listMode
        ? 'product_list'
        : sysMode === 'product_list'
          ? 'compact_cards'
          : sysMode;
      html += this.renderGrid(gridMode);
    }
    main.innerHTML = html;
    this.bindScoped(main);
    this.updateFastAddButtons();
  };

  OrderStorefront.prototype.renderLoadingShell = function () {
    if (!this.root) return;
    this.root.innerHTML =
      '<div class="lp-oe lp-oe-loading"><p class="lp-oe-sub" style="margin:0;padding:24px 0">Loading menu…</p></div>';
  };

  OrderStorefront.prototype.refreshCartChrome = function () {
    var aside = document.getElementById('oe-aside');
    if (aside) {
      aside.innerHTML = this.renderLiveCart();
    }
    var n = qtyTotal(this.state.items);
    this.root.querySelectorAll('.lp-oe-mobile-cart').forEach(function (btn) {
      btn.textContent = 'Cart (' + n + ')';
    });
    this.bindCartActions();
  };

  OrderStorefront.prototype.bindCartActions = function () {
    var self = this;
    var aside = document.getElementById('oe-aside');
    if (!aside) return;
    aside.querySelectorAll('[data-act]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        self.onAct(el.getAttribute('data-act'), el);
      });
    });
  };

  OrderStorefront.prototype.updateProductAddButton = function () {
    if (this.state.view !== 'product' || !this.state.selected) return;
    var product = this.state.selected;
    var btn = this.root.querySelector('[data-act="add-product"]');
    if (!btn) return;
    var answers = this.collectAnswers(this.root);
    var missing = missingRequiredQuestions(product.questions || [], answers);
    var label = fastAddButtonLabel(product.questions || [], answers, false);
    btn.textContent = label === 'Add' ? 'Add to cart' : label;
    btn.classList.toggle('needs-options', missing.length > 0);
    btn.disabled = !!this.state.busy;
  };

  OrderStorefront.prototype.updateFastAddButtons = function () {
    var self = this;
    this.captureFastDrafts();
    this.root.querySelectorAll('[data-fast-row]').forEach(function (row) {
      var id = row.getAttribute('data-fast-row');
      var product = (self.state.catalogue.products || []).find(function (p) {
        return p.id === id;
      });
      if (!product) return;
      var btn = row.querySelector('[data-act="add-inline"]');
      if (!btn) return;
      var draft = self.state.fastDrafts[id] || {};
      var answers = draft.answers || {};
      var missing = missingRequiredQuestions(product.questions || [], answers);
      var label = fastAddButtonLabel(product.questions || [], answers, false);
      btn.textContent = label;
      btn.classList.toggle('needs-options', missing.length > 0);
      btn.disabled = !!self.state.busy;
    });
  };

  OrderStorefront.prototype.fastRowAnswers = function (row, productId) {
    var draft = this.state.fastDrafts[productId] || {};
    if (row) {
      var collected = this.collectAnswers(row);
      var out = {};
      Object.keys(collected).forEach(function (k) {
        out[k] = collected[k];
      });
      return out;
    }
    var ans = draft.answers || {};
    var mapped = {};
    Object.keys(ans).forEach(function (k) {
      mapped[k] = { value: ans[k], label: k };
    });
    return mapped;
  };

  OrderStorefront.prototype.storefrontCfg = function () {
    var sys = this.state.catalogue && this.state.catalogue.system;
    return (sys && sys.storefront) || {};
  };

  OrderStorefront.prototype.visibleCategories = function () {
    return (this.state.catalogue && this.state.catalogue.categories) || [];
  };

  /** Category id from ?cat= (matches the category slug, name or id, case-insensitive), or ''. */
  OrderStorefront.prototype.categoryFromUrl = function () {
    var want = '';
    try { want = String(new URLSearchParams(location.search).get('cat') || '').trim().toLowerCase(); } catch (e) { return ''; }
    return this.categoryIdFor(want);
  };

  /** Category id for a slug, name or id (case-insensitive), or ''. */
  OrderStorefront.prototype.categoryIdFor = function (want) {
    want = String(want || '').trim().toLowerCase();
    if (!want) return '';
    var cats = this.visibleCategories();
    var hit = cats.find(function (c) {
      return String(c.slug || '').toLowerCase() === want || String(c.name || '').trim().toLowerCase() === want || String(c.id || '').toLowerCase() === want;
    });
    return hit ? hit.id : '';
  };

  /** Switch the shop to a category in place (same as pressing its category button). */
  OrderStorefront.prototype.openCategory = function (want) {
    var id = this.categoryIdFor(want);
    if (!id || !this.state.catalogue) return false;
    try { this.captureCheckoutDraft(); this.captureFastDrafts(); } catch (e) {}
    this.state.activeCategoryId = id;
    this.state.search = '';
    this.state.view = 'shop';
    this.state.selected = null;
    this.render();
    return true;
  };

  OrderStorefront.prototype.resolveDefaultCategory = function () {
    var cats = this.visibleCategories();
    if (!cats.length) return '';
    var cfg = this.storefrontCfg();
    var wantId = cfg.default_category_id || '';
    var wantSlug = String(cfg.default_category_slug || '').toLowerCase();
    if (wantId && cats.some(function (c) { return c.id === wantId; })) return wantId;
    if (wantSlug) {
      var bySlug = cats.find(function (c) {
        return String(c.slug || '').toLowerCase() === wantSlug;
      });
      if (bySlug) return bySlug.id;
    }
    return cats[0].id;
  };

  OrderStorefront.prototype.applyAppearance = function () {
    var cfg = this.storefrontCfg();
    var a = cfg.appearance || {};
    var el = this.root.querySelector('.lp-oe');
    if (!el) return;
    // Page-editor / CSS-override colours live on the section. Prefer those so live
    // preview and Branding → CSS Override remaps are not wiped by API defaults.
    var section = this.root.closest('[data-sec="orderStorefront"],section.order-storefront');
    function sectionVar(name) {
      if (!section) return '';
      try {
        // Only trust inline section styles from the page editor / CSS override inject.
        // Computed styles can inherit unrelated theme tokens and fight the catalogue.
        var inline = section.style && section.style.getPropertyValue(name);
        return inline && String(inline).trim() ? String(inline).trim() : '';
      } catch (_e) {
        return '';
      }
    }
    function sectionBg() {
      if (!section || !section.style) return '';
      try {
        var bg = section.style.background || section.style.backgroundColor || '';
        bg = String(bg || '').trim();
        if (/^#[0-9a-fA-F]{6}$/.test(bg)) return bg;
        var m = /^rgba?\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i.exec(bg);
        if (m) {
          function hx(n) { n = Number(n); return ('0' + n.toString(16)).slice(-2); }
          return '#' + hx(m[1]) + hx(m[2]) + hx(m[3]);
        }
      } catch (_e) {}
      return '';
    }
    var map = {
      '--lp-oe-maxw': sectionVar('--lp-oe-maxw') || (a.max_width ? (Number(a.max_width) + 'px') : ''),
      '--lp-oe-pad': sectionVar('--lp-oe-pad') || (a.padding != null && a.padding !== '' ? (Number(a.padding) + 'px') : ''),
      '--lp-oe-radius': sectionVar('--lp-oe-radius') || (a.radius != null && a.radius !== '' ? (Number(a.radius) + 'px') : ''),
      '--lp-oe-accent': sectionVar('--lp-oe-accent') || a.accent || '',
      '--lp-oe-card': sectionVar('--lp-oe-card') || a.card_bg || '',
      '--lp-oe-line': sectionVar('--lp-oe-line') || a.card_border || '',
      '--lp-oe-ink': sectionVar('--lp-oe-ink') || a.text || '',
      '--lp-oe-muted': sectionVar('--lp-oe-muted') || a.muted || '',
      '--lp-oe-btn-bg': sectionVar('--lp-oe-btn-bg') || a.btn_bg || '',
      '--lp-oe-btn-text': sectionVar('--lp-oe-btn-text') || a.btn_text || '',
      '--lp-oe-input-bg': sectionVar('--lp-oe-input-bg') || a.input_bg || '',
      '--lp-oe-input-border': sectionVar('--lp-oe-input-border') || a.input_border || '',
      '--lp-oe-page-bg': sectionVar('--lp-oe-page-bg') || sectionBg() || a.page_bg || ''
    };
    Object.keys(map).forEach(function (k) {
      if (map[k]) el.style.setProperty(k, map[k]);
      else el.style.removeProperty(k);
    });
    // Keep catalogue + cart aliases in lockstep with section/API colours so
    // render-inject rules (--accent/--card) and JS rules (--oe-*) match the CSS.
    var aliases = {
      '--oe-accent': map['--lp-oe-accent'],
      '--oe-card': map['--lp-oe-card'],
      '--oe-line': map['--lp-oe-line'],
      '--oe-ink': map['--lp-oe-ink'],
      '--oe-muted': map['--lp-oe-muted'],
      '--oe-btn': map['--lp-oe-btn-bg'] || map['--lp-oe-accent'],
      '--oe-btn-text': map['--lp-oe-btn-text'],
      '--accent': map['--lp-oe-accent'],
      '--card': map['--lp-oe-card'],
      '--line': map['--lp-oe-line'],
      '--ink': map['--lp-oe-ink'],
      '--muted': map['--lp-oe-muted']
    };
    Object.keys(aliases).forEach(function (k) {
      if (aliases[k]) el.style.setProperty(k, aliases[k]);
      else el.style.removeProperty(k);
    });
  };

  OrderStorefront.prototype.init = async function () {
    try {
      this.rememberSlug();
      this.renderLoadingShell();
      var slug = this.slug;
      try {
        var params = new URLSearchParams(location.search);
        var qCart = params.get('cart_id') || params.get('cart');
        if (qCart) {
          this.state.cartId = qCart;
          localStorage.setItem(cartKey(this.slug), qCart);
        }
      } catch (_eUrl) {}
      var cartId = this.state.cartId;
      var catalogPromise = api('/api/order/storefront?slug=' + encodeURIComponent(slug));
      var sessionPromise = this.restoreCustomerSession();
      var cartPromise = cartId
        ? api(
            '/api/order/cart?slug=' +
              encodeURIComponent(slug) +
              '&cart_id=' +
              encodeURIComponent(cartId) +
              '&lite=1'
          ).catch(function () {
            return null;
          })
        : Promise.resolve(null);

      this.state.catalogue = await catalogPromise;
      this.state.pickupSlots = this.state.catalogue.pickup_slots || [];
      this.state.earliest = this.state.catalogue.earliest_pickup_date;
      this.state.masterLock = this.state.catalogue.master_lock || null;
      this.state.cutoffRule =
        (this.state.catalogue.cutoff && this.state.catalogue.cutoff.rule_label) || '';
      var cfg = this.storefrontCfg();
      if (cfg.show_all_categories) {
        this.state.activeCategoryId = '';
      } else {
        this.state.activeCategoryId = this.resolveDefaultCategory();
      }
      // ?cat=<slug or name> (e.g. a "Explore beef" button) opens that category.
      var linkedCat = this.categoryFromUrl();
      if (linkedCat) this.state.activeCategoryId = linkedCat;
      this.render();
      // Arrived from a category link on another page (…?cat=beef#lp-order-storefront): land on the form.
      if (linkedCat && location.hash === '#lp-order-storefront') {
        var land = this.root;
        try { land.style.scrollMarginTop = stickyTop() + 12 + 'px'; } catch (_sm) {}
        try { land.scrollIntoView({ block: 'start' }); } catch (_sc) {}
        // Images above may still be loading and push it down: settle once more.
        setTimeout(function () { try { if (Math.abs(land.getBoundingClientRect().top) > 40) land.scrollIntoView({ block: 'start' }); } catch (_s2) {} }, 900);
      }
      if (!this.state.cartId) {
        var warmSelf = this;
        this.ensureCart().catch(function () {});
      }
      await sessionPromise;
      var packed = await cartPromise;
      if (packed) {
        this.applyPacked(packed);
        this.refreshCartChrome();
      }
      try {
        var params2 = new URLSearchParams(location.search);
        if (params2.get('account') === '1' && this.isLoggedIn()) {
          this.state.view = 'account';
          this.render();
        }
      } catch (_e2) {}
    } catch (e) {
      this.root.innerHTML =
        '<div class="lp-oe-empty"><p>Online ordering is not available right now.</p><p class="muted">' +
        esc(e.message) +
        '</p></div>';
    }
  };

  OrderStorefront.prototype.ensureCart = async function () {
    if (this.state.cartId) return this.state.cartId;
    var r = await api('/api/order/cart', {
      method: 'POST',
      body: { action: 'create', slug: this.slug }
    });
    this.state.cartId = r.cart.id;
    this.state.cart = r.cart;
    localStorage.setItem(cartKey(this.slug), this.state.cartId);
    return this.state.cartId;
  };

  OrderStorefront.prototype.refreshCart = async function () {
    if (!this.state.cartId) return;
    var packed = await api(
      '/api/order/cart?slug=' +
        encodeURIComponent(this.slug) +
        '&cart_id=' +
        encodeURIComponent(this.state.cartId) +
        '&lite=1'
    );
    this.applyPacked(packed);
  };

  OrderStorefront.prototype.captureCheckoutDraft = function () {
    var d = this.state.checkoutDraft || (this.state.checkoutDraft = {});
    var fname = $('#oe-fname', this.root);
    var lname = $('#oe-lname', this.root);
    var phone = $('#oe-phone', this.root);
    var email = $('#oe-email', this.root);
    var date = $('#oe-date', this.root);
    var slot = $('#oe-slot', this.root);
    var notes = $('#oe-cnotes', this.root);
    if (fname || lname) {
      d.firstName = fname ? fname.value : d.firstName || '';
      d.lastName = lname ? lname.value : d.lastName || '';
      d.name = [String(d.firstName || '').trim(), String(d.lastName || '').trim()].filter(Boolean).join(' ');
    }
    if (phone) d.phone = phone.value;
    if (email) d.email = email.value;
    if (date) d.date = date.value;
    var dateSel = $('#oe-pickup-date', this.root);
    if (dateSel) d.date = dateSel.value;
    if (slot) d.slotId = slot.value;
    if (notes) d.notes = notes.value;
  };

  OrderStorefront.prototype.formatCountdown = function (ms) {
    if (ms == null || !isFinite(ms) || ms <= 0) return 'Locked';
    var days = Math.floor(ms / 86400000);
    var hours = Math.floor((ms % 86400000) / 3600000);
    var mins = Math.floor((ms % 3600000) / 60000);
    var parts = [];
    if (days) parts.push(days + 'd');
    if (hours || days) parts.push(hours + 'h');
    parts.push(mins + 'm');
    return parts.join(' ');
  };

  OrderStorefront.prototype.masterLockState = function () {
    var ml =
      this.state.masterLock ||
      (this.state.catalogue && this.state.catalogue.master_lock) ||
      null;
    return ml;
  };

  OrderStorefront.prototype.formatAuDateShort = function (iso) {
    if (!iso) return '';
    var p = String(iso).slice(0, 10).split('-');
    if (p.length !== 3) return iso;
    return p[2] + '/' + p[1] + '/' + p[0];
  };

  /** ", 6:00 pm" for a cut-off time (blank when the lock is end of day). */
  function lockTimeText(t) {
    var m = /^(\d{2}):(\d{2})/.exec(String(t || ''));
    if (!m) return '';
    var h = Number(m[1]);
    return ', ' + (h % 12 || 12) + ':' + m[2] + ' ' + (h < 12 ? 'am' : 'pm');
  }

  OrderStorefront.prototype.renderMasterLockCountdown = function () {
    var ml = this.masterLockState();
    if (!ml || !ml.countdown || !ml.countdown.enabled || !ml.date) return '';
    var c = ml.countdown;
    var ms = ml.ms_until != null ? ml.ms_until : null;
    if (ml.active) ms = 0;
    var html = '<div class="lp-oe-lock-countdown' + (ml.active ? ' is-locked' : ms != null && ms <= 8 * 3600000 ? ' is-soon' : '') + '" id="oe-master-lock-banner" role="status" aria-live="polite">';
    if (c.eyebrow) {
      html += '<p class="lp-oe-lock-ey">' + esc(c.eyebrow) + '</p>';
    }
    html += '<p class="lp-oe-lock-title">' + esc(c.title || 'Order cutoff') + '</p>';
    if (c.intro) {
      html += '<p class="lp-oe-lock-intro">' + esc(c.intro) + '</p>';
    }
    html += '<div class="lp-oe-lock-timer">';
    if (ml.active) {
      html += '<span class="lp-oe-lock-val">Ordering closed</span>';
      html += '<span class="lp-oe-lock-meta">Closed ' + esc(this.formatAuDateShort(ml.date) + lockTimeText(ml.time)) + '</span>';
    } else {
      html += '<span class="lp-oe-lock-val" id="oe-master-lock-val">' + esc(this.formatCountdown(ms)) + '</span>';
      html += '<span class="lp-oe-lock-meta">until ' + esc(this.formatAuDateShort(ml.date) + lockTimeText(ml.time)) + '</span>';
    }
    html += '</div></div>';
    return html;
  };

  OrderStorefront.prototype.renderCartDisclaimer = function () {
    var ml = this.masterLockState();
    var text = ml && ml.cart_disclaimer ? String(ml.cart_disclaimer).trim() : '';
    if (!text) return '';
    var html = '<div class="lp-oe-cart-disclaimer" role="note">';
    text.split(/\n/).forEach(function (line) {
      line = String(line || '').trim();
      if (!line) return;
      html += '<p>' + esc(line) + '</p>';
    });
    html += '</div>';
    return html;
  };

  OrderStorefront.prototype.refreshCutoffPreview = async function (dateStr) {
    if (!dateStr || !this.slug) {
      this.state.cutoffPreview = null;
      return;
    }
    try {
      var data = await api(
        '/api/order/storefront?slug=' +
          encodeURIComponent(this.slug) +
          '&pickup_date=' +
          encodeURIComponent(dateStr)
      );
      if (data.cutoff && data.cutoff.rule_label) this.state.cutoffRule = data.cutoff.rule_label;
      this.state.cutoffPreview = data.cutoff && data.cutoff.preview;
    } catch (_e) {
      this.state.cutoffPreview = null;
    }
  };

  OrderStorefront.prototype.renderCutoffBanner = function () {
    var rule =
      this.state.cutoffRule ||
      (this.state.catalogue && this.state.catalogue.cutoff && this.state.catalogue.cutoff.rule_label) ||
      '';
    if (!rule && !this.state.cutoffPreview) return '';
    var prev = this.state.cutoffPreview;
    var html = '<div class="lp-oe-cutoff" id="oe-cutoff-banner">';
    if (rule) {
      html +=
        '<p class="lp-oe-cutoff-rule"><strong>Final chance to change your order</strong> — ' + esc(rule) + '</p>';
    }
    if (prev && prev.effective_cutoff_at) {
      var ms = new Date(prev.effective_cutoff_at).getTime() - Date.now();
      html +=
        '<p class="lp-oe-cutoff-timer' +
        (ms <= 0 ? ' is-locked' : ms <= 8 * 3600000 ? ' is-soon' : '') +
        '">';
      if (ms <= 0) {
        html +=
          prev.cutoff_source === 'master_lock'
            ? 'The season cutoff has passed — no further changes.'
            : 'Changes are closed for this pickup date.';
      } else {
        html +=
          'Time left to change your order: <strong id="oe-cutoff-val">' +
          esc(this.formatCountdown(ms)) +
          '</strong>';
        if (prev.display_at) {
          html +=
            ' (closes ' +
            esc(prev.display_at) +
            (prev.cutoff_source === 'master_lock' ? ' — season cutoff' : ' — pickup lock') +
            ')';
        }
      }
      html += '</p>';
    } else if (rule) {
      html +=
        '<p class="lp-oe-cutoff-timer">Choose a pickup date to see your personal deadline (season cutoff or pickup lock — whichever is sooner).</p>';
    }
    html += '</div>';
    return html;
  };

  OrderStorefront.prototype.render = function () {
    var c = this.state.catalogue;
    var biz = (c && c.site && c.site.business_name) || 'Order';
    var html = '';
    html += '<div class="lp-oe' + (this.mode === 'embedded' ? ' lp-oe-embedded' : '') + (this.isEditorial() ? ' lp-oe-ed' : '') + '">';
    if (this.mode === 'embedded') {
      html += '<div class="lp-oe-head lp-oe-head-compact">';
      html += '<div class="lp-oe-head-actions">';
      html +=
        '<button type="button" class="lp-oe-cart-btn lp-oe-mobile-cart" data-act="toggle-cart">Cart (' +
        qtyTotal(this.state.items) +
        ')</button>';
      html += '</div></div>';
    } else {
      var secEy = this.root.getAttribute('data-eyebrow') || 'Order online';
      var secHead = this.root.getAttribute('data-heading') || ((c && c.site && c.site.business_name) || 'Order');
      var secIntro =
        this.root.getAttribute('data-intro') ||
        'Browse the menu, adjust your cart, and checkout on one page.';
      html +=
        '<header class="lp-oe-head"><div><p class="lp-oe-ey">' +
        esc(secEy) +
        '</p><h2 class="lp-oe-brand">' +
        esc(secHead) +
        '</h2><p class="lp-oe-sub">' +
        esc(secIntro) +
        '</p></div>';
      html += '<div class="lp-oe-head-actions">';
      html +=
        '<button type="button" class="lp-oe-cart-btn lp-oe-mobile-cart" data-act="toggle-cart">Cart (' +
        qtyTotal(this.state.items) +
        ')</button>';
      html += '</div></header>';
    }

    if (this.state.msg) {
      html +=
        '<p class="lp-oe-msg' +
        (this.state.msgKind === 'error' ? ' is-error' : this.state.msgKind === 'ok' ? ' is-ok' : '') +
        '">' +
        esc(this.state.msg) +
        '</p>';
    }

    html += '<div class="lp-oe-layout">';
    html += '<div class="lp-oe-main">';
    html += this.renderClientNav();
    if (this.state.view === 'specials' && !this.specialProducts().length) this.state.view = 'shop';
    if (this.state.view === 'info' && this.activeInfoTab()) {
      html += this.renderInfoTab(this.activeInfoTab());
    } else if (this.state.view === 'specials') {
      html += this.renderSpecials();
    } else if (this.state.view === 'account') {
      html += this.renderAccountOrders();
    } else if (!this.isFastMode() && this.state.view === 'product' && this.state.selected) {
      html += this.renderProduct(this.state.selected);
    } else {
      html += this.renderShopToolbar();
      if (this.isFastMode()) {
        html += this.renderFastMenu();
      } else {
        var sysMode = (c && c.system && c.system.storefront_display_mode) || 'compact_cards';
        // Cards toggle must never fall back to product_list (that mode is List only).
        var gridMode = this.state.listMode
          ? 'product_list'
          : sysMode === 'product_list'
            ? 'compact_cards'
            : sysMode;
        html += this.renderGrid(gridMode);
      }
    }
    html += '</div>';
    html +=
      '<aside class="lp-oe-aside" id="oe-aside">' +
      this.renderLiveCart() +
      '</aside>';
    html += '</div>';
    if (this.state.authModal && this.state.authModal.open) {
      html += this.renderAuthModal();
    }
    html += '</div>';
    this.root.innerHTML = html;
    this.applyAppearance();
    this.bind();
  };

  OrderStorefront.prototype.renderClientNav = function () {
    var tabs = this.infoTabs();
    var specials = this.specialProducts().length;
    if (!this.slug || (!this.showPortal && !tabs.length && !specials)) return '';
    var onInfo = this.state.view === 'info' && !!this.activeInfoTab();
    var onOrders = this.state.view === 'account';
    var onSpecials = this.state.view === 'specials' && specials > 0;
    var onShop = !onOrders && !onInfo && !onSpecials;
    var self = this;
    var html = '<nav class="lp-oe-client-nav' + (tabs.length || specials ? ' has-info' : '') + '" aria-label="Shop and orders">';
    html +=
      '<button type="button" class="lp-oe-client-tab' +
      (onShop ? ' on' : '') +
      '" data-act="back-shop">Browse menu</button>';
    if (this.showPortal) {
      html +=
        '<button type="button" class="lp-oe-client-tab' +
        (onOrders ? ' on' : '') +
        '" data-act="view-orders">My orders</button>';
    }
    tabs.forEach(function (t, i) {
      html +=
        '<button type="button" class="lp-oe-client-tab lp-oe-info-tab' +
        (onInfo && self.state.infoTab === i ? ' on' : '') +
        '" data-act="info-tab" data-tab="' + i + '">' + esc(t.label) + '</button>';
    });
    if (specials) {
      html +=
        '<button type="button" class="lp-oe-client-tab lp-oe-info-tab lp-oe-specials-tab' +
        (onSpecials ? ' on' : '') +
        '" data-act="specials-tab">Specials</button>';
    }
    if (this.isLoggedIn()) {
      var greet = firstName(this.customerDisplayName());
      if (greet) {
        html += '<span class="lp-oe-client-greet">Welcome, ' + esc(greet) + '</span>';
      }
    }
    html += '</nav>';
    return html;
  };

  /* ---------- Info tabs (sections.orderStorefront.infoTabs → data-info-tabs) ---------- */
  function infoStr(v, max) {
    return String(v == null ? '' : v).trim().slice(0, max || 4000);
  }
  OrderStorefront.prototype.infoTabs = function () {
    var raw = (this.root && this.root.getAttribute('data-info-tabs')) || '';
    if (raw === this._infoRaw) return this._infoTabs || [];
    this._infoRaw = raw;
    var list = [];
    try { list = raw ? JSON.parse(raw) : []; } catch (_e) { list = []; }
    this._infoTabs = (Array.isArray(list) ? list : [])
      .filter(function (t) { return t && t.on !== false && infoStr(t.label, 60); })
      .slice(0, 6)
      .map(function (t) {
        return {
          label: infoStr(t.label, 60),
          eyebrow: infoStr(t.eyebrow, 120),
          heading: infoStr(t.heading, 200),
          intro: infoStr(t.intro),
          hoursTitle: infoStr(t.hoursTitle, 120),
          hours: (Array.isArray(t.hours) ? t.hours : [])
            .filter(function (r) { return r && r.on !== false && (infoStr(r.label) || infoStr(r.value)); })
            .slice(0, 60)
            .map(function (r) { return { label: infoStr(r.label, 120), value: infoStr(r.value, 120) }; }),
          groups: (Array.isArray(t.groups) ? t.groups : [])
            .filter(function (g) { return g && g.on !== false; })
            .slice(0, 30)
            .map(function (g) {
              return {
                eyebrow: infoStr(g.eyebrow, 160),
                title: infoStr(g.title, 160),
                text: infoStr(g.text),
                note: infoStr(g.note),
                items: (Array.isArray(g.items) ? g.items : [])
                  .filter(function (it) { return it && infoStr(it.label, 200); })
                  .slice(0, 60)
                  .map(function (it) {
                    return { label: infoStr(it.label, 200), detail: infoStr(it.detail, 200), product: infoStr(it.product, 200) };
                  })
              };
            }),
          footnote: infoStr(t.footnote)
        };
      });
    if (this.state.view === 'info' && !this._infoTabs[this.state.infoTab]) this.state.view = 'shop';
    return this._infoTabs;
  };

  OrderStorefront.prototype.activeInfoTab = function () {
    var tabs = this.infoTabs();
    return tabs[this.state.infoTab] || null;
  };

  /** Catalogue product for a slug, name or id (case-insensitive). Inactive products aren't in the catalogue. */
  OrderStorefront.prototype.productFor = function (want) {
    want = String(want || '').trim().toLowerCase();
    if (!want) return null;
    var products = (this.state.catalogue && this.state.catalogue.products) || [];
    return (
      products.find(function (p) { return String(p.slug || '').toLowerCase() === want; }) ||
      products.find(function (p) { return String(p.id || '').toLowerCase() === want; }) ||
      products.find(function (p) { return String(p.name || '').trim().toLowerCase() === want; }) ||
      null
    );
  };

  function infoParas(text) {
    return String(text || '')
      .split(/\n{2,}/)
      .map(function (para) { return para.trim(); })
      .filter(Boolean)
      .map(function (para) { return '<p>' + esc(para).replace(/\n/g, '<br>') + '</p>'; })
      .join('');
  }

  OrderStorefront.prototype.renderInfoTab = function (t) {
    var self = this;
    var html = '<section class="lp-oe-info" aria-label="' + esc(t.label) + '">';
    if (t.eyebrow || t.heading || t.intro) {
      html += '<header class="lp-oe-info-head">';
      if (t.eyebrow) html += '<p class="lp-oe-info-ey">' + esc(t.eyebrow) + '</p>';
      if (t.heading) html += '<h3>' + esc(t.heading) + '</h3>';
      if (t.intro) html += '<div class="lp-oe-info-intro">' + infoParas(t.intro) + '</div>';
      html += '</header>';
    }
    if (t.hours.length) {
      html += '<div class="lp-oe-info-hours">';
      if (t.hoursTitle) html += '<h4>' + esc(t.hoursTitle) + '</h4>';
      html += '<dl>';
      t.hours.forEach(function (r) {
        var closed = /^closed$/i.test(r.value);
        html += '<div class="lp-oe-info-hr' + (closed ? ' is-closed' : '') + '"><dt>' + esc(r.label) + '</dt><dd>' + esc(r.value) + '</dd></div>';
      });
      html += '</dl></div>';
    }
    if (t.groups.length) {
      html += '<div class="lp-oe-info-groups">';
      t.groups.forEach(function (g) {
        html += '<article class="lp-oe-info-group">';
        if (g.eyebrow) html += '<p class="lp-oe-info-gey">' + esc(g.eyebrow) + '</p>';
        if (g.title) html += '<h4>' + esc(g.title) + '</h4>';
        if (g.text) html += '<div class="lp-oe-info-text">' + infoParas(g.text) + '</div>';
        if (g.items.length) {
          html += '<ul class="lp-oe-info-items">';
          g.items.forEach(function (it) {
            var p = it.product ? self.productFor(it.product) : null;
            var inner =
              '<span class="lp-oe-info-il">' + esc(it.label) + '</span>' +
              (it.detail ? '<span class="lp-oe-info-id">' + esc(it.detail) + '</span>' : '');
            if (p) {
              html +=
                '<li><button type="button" class="lp-oe-info-item" data-act="goto-product" data-product="' + esc(p.id) +
                '" aria-label="' + esc(it.label + (it.detail ? ' ' + it.detail : '') + ' — order') + '">' + inner +
                '<span class="lp-oe-info-go" aria-hidden="true">Order →</span></button></li>';
            } else {
              html += '<li><span class="lp-oe-info-item is-plain">' + inner + '</span></li>';
            }
          });
          html += '</ul>';
        }
        if (g.note) html += '<div class="lp-oe-info-note">' + infoParas(g.note) + '</div>';
        html += '</article>';
      });
      html += '</div>';
    }
    if (t.footnote) html += '<div class="lp-oe-info-foot">' + infoParas(t.footnote) + '</div>';
    html +=
      '<p class="lp-oe-info-back"><button type="button" class="lp-oe-primary" data-act="back-shop">Browse the menu</button></p>';
    html += '</section>';
    return html;
  };

  /** Jump from an info tab to a product: switch to Browse menu, pick its category, scroll to + highlight it. */
  OrderStorefront.prototype.gotoProduct = function (id) {
    var self = this;
    var p = this.productFor(id);
    if (!p) return false;
    try { this.captureCheckoutDraft(); this.captureFastDrafts(); } catch (_e) {}
    this.state.view = 'shop';
    this.state.selected = null;
    this.state.search = '';
    var cats = this.visibleCategories();
    var cur = this.state.activeCategoryId;
    var catId = '';
    if (cur && this.productInCategory(p, cur)) catId = cur;
    else {
      var hit = cats.find(function (c) { return self.productInCategory(p, c.id); });
      if (hit) catId = hit.id;
    }
    if (catId) this.state.activeCategoryId = catId;
    else if (this.storefrontCfg().show_all_categories) this.state.activeCategoryId = '';
    else if (this.isFastMode() && this.isEditorial()) this.state.search = String(p.name || '');
    else if (!this.isFastMode()) {
      this.state.view = 'product';
      this.state.selected = p;
    } else this.state.activeCategoryId = '';
    this.render();
    var sel = '[data-fast-row="' + String(p.id).replace(/["\\]/g, '') + '"],[data-open="' + String(p.id).replace(/["\\]/g, '') + '"].lp-oe-card';
    var el = this.root.querySelector(sel);
    if (!el && this.state.view === 'product') el = this.root.querySelector('.lp-oe-main');
    if (el) {
      try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_e) { try { el.scrollIntoView(); } catch (_e2) {} }
      el.classList.add('lp-oe-linked');
      setTimeout(function () { try { el.classList.remove('lp-oe-linked'); } catch (_e) {} }, 2600);
    }
    return true;
  };

  OrderStorefront.prototype.renderShopToolbar = function () {
    var self = this;
    var cfg = this.storefrontCfg();
    var cats = this.visibleCategories();
    var showAll = !!cfg.show_all_categories;
    var html = '<div class="lp-oe-toolbar">';
    if (this.isEditorial() && this.isFastMode()) {
      html +=
        '<label class="lp-oe-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>' +
        '<input type="search" data-oe-search placeholder="' +
        esc(this.root.getAttribute('data-search-ph') || 'Search our range') +
        '" value="' + esc(this.state.search || '') + '" aria-label="Search products"></label>';
    }
    html += '<div class="lp-oe-filters" role="tablist" aria-label="Categories">';
    if (showAll) {
      html +=
        '<button type="button" class="' +
        (!self.state.activeCategoryId ? 'on' : '') +
        '" data-act="cat" data-cat="">All</button>';
    }
    cats.forEach(function (cat) {
      html +=
        '<button type="button" class="' +
        (self.state.activeCategoryId === cat.id && !self.state.search ? 'on' : '') +
        '" data-act="cat" data-cat="' +
        esc(cat.id) +
        '">' +
        esc(cat.name) +
        '</button>';
    });
    html += '</div>';
    if (!this.isFastMode()) {
      html += '<div class="lp-oe-view-toggle" role="group" aria-label="Layout">';
      html +=
        '<button type="button" class="lp-oe-view-btn' +
        (!this.state.listMode ? ' on' : '') +
        '" data-act="view-grid">Cards</button>';
      html +=
        '<button type="button" class="lp-oe-view-btn' +
        (this.state.listMode ? ' on' : '') +
        '" data-act="view-list">List</button>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  };

  OrderStorefront.prototype.productInCategory = function (p, categoryId) {
    if (!categoryId) return true;
    var want = String(categoryId);
    if (Array.isArray(p.category_ids) && p.category_ids.length) {
      return p.category_ids.indexOf(want) >= 0;
    }
    if (Array.isArray(p.additional_category_ids) && p.additional_category_ids.indexOf(want) >= 0) {
      return true;
    }
    return String(p.category_id || '') === want;
  };

  /* ---------- Specials (product.special from /api/order/storefront) ---------- */
  /** "Est. $107.80–$123.20 each · cooked +$33.25–$38.00" for sized weight items not yet weighed. */
  OrderStorefront.prototype.rangeHtml = function (p) {
    var r = p && p.est_range;
    if (!r) return '';
    var cookKg = 0;
    var cookMin = 0;
    (p.questions || []).forEach(function (q) {
      (q.options || []).forEach(function (o) {
        if (o && o.cooking && o.per_kg_cents > cookKg) cookKg = Number(o.per_kg_cents) || 0;
        if (o && o.cooking && Number(o.cook_min_cents) > cookMin) cookMin = Number(o.cook_min_cents);
      });
    });
    var txt = 'Est. ' + money(r.low_cents) + '–' + money(r.high_cents) + ' each (final when weighed)';
    if (cookKg) {
      // Cooking: the greater of kg × rate and the shop's minimum.
      var cLow = Math.max(Math.round(r.low_kg * cookKg), cookMin);
      var cHigh = Math.max(Math.round(r.high_kg * cookKg), cookMin);
      txt += ' · cooked +' + (cLow === cHigh ? money(cLow) : money(cLow) + '–' + money(cHigh));
    }
    return '<p class="lp-oe-range">' + esc(txt) + '</p>';
  };

  OrderStorefront.prototype.priceHtml = function (p, tag) {
    tag = tag === 'p' ? 'p' : 'div';
    var sp = p && p.special;
    if (!sp || !sp.price_cents) return '<' + tag + ' class="lp-oe-price">' + esc(p.display_price) + '</' + tag + '>' + this.rangeHtml(p);
    return (
      '<' + tag + ' class="lp-oe-price is-special">' +
      '<span class="lp-oe-special-badge">Special</span> ' +
      '<span class="lp-oe-special-now">' + esc(p.display_price) + '</span> ' +
      (sp.was_display ? '<s class="lp-oe-special-was">' + esc(sp.was_display) + '</s> ' : '') +
      (sp.saving_display ? '<span class="lp-oe-special-save">Save ' + esc(sp.saving_display) + '</span>' : '') +
      '</' + tag + '>' +
      this.rangeHtml(p)
    );
  };

  OrderStorefront.prototype.specialProducts = function () {
    var products = (this.state.catalogue && this.state.catalogue.products) || [];
    return products.filter(function (p) { return p && p.special && p.special.price_cents; });
  };

  function specialEnds(ymd) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(ymd || ''));
    if (!m) return '';
    var months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return Number(m[3]) + ' ' + months[Number(m[2]) - 1];
  }

  OrderStorefront.prototype.renderSpecials = function () {
    var self = this;
    var list = this.specialProducts();
    var html = '<section class="lp-oe-specials" aria-label="Specials">';
    html += '<div class="lp-oe-cat-head"><h3>Specials</h3><p>' +
      (list.length ? list.length + ' product' + (list.length === 1 ? '' : 's') + ' on special right now.' : 'No specials right now — check back soon.') +
      '</p></div>';
    if (this.isFastMode()) {
      html += '<div class="lp-oe-fast" role="list">';
      list.forEach(function (p) {
        html += self.renderFastRow(p);
        if (p.special.ends) html = html.replace(/<\/article>$/, '<p class="lp-oe-special-ends">Special ends ' + esc(specialEnds(p.special.ends)) + '</p></article>');
      });
      html += '</div>';
    } else {
      html += '<div class="lp-oe-grid">';
      list.forEach(function (p) {
        var hasImg = !!p.image_url;
        html += '<article class="lp-oe-card' + (hasImg ? '' : ' no-img') + '" data-open="' + esc(p.id) + '">';
        if (hasImg) html += '<div class="lp-oe-img" style="background-image:url(\'' + esc(p.image_url) + '\')"></div>';
        html += '<div class="lp-oe-body"><h3>' + esc(p.name) + '</h3>';
        if (p.short_description) html += '<p>' + esc(p.short_description) + '</p>';
        html += self.priceHtml(p, 'div');
        if (p.special.ends) html += '<p class="lp-oe-special-ends">Special ends ' + esc(specialEnds(p.special.ends)) + '</p>';
        html += '<button type="button" data-open="' + esc(p.id) + '">Add</button></div></article>';
      });
      html += '</div>';
    }
    html += '</section>';
    return html;
  };

  OrderStorefront.prototype.renderFastMenu = function () {
    var self = this;
    var products = (this.state.catalogue && this.state.catalogue.products) || [];
    var active = this.state.activeCategoryId;
    var q = this.isEditorial() ? String(this.state.search || '').trim().toLowerCase() : '';
    var html = '';
    if (q) {
      products = products.filter(function (p) {
        return (String(p.name || '') + ' ' + String(p.short_description || '')).toLowerCase().indexOf(q) >= 0;
      });
      html += '<div class="lp-oe-cat-head"><h3>Results for \u201c' + esc(this.state.search.trim()) + '\u201d</h3><p>' + products.length + ' product' + (products.length === 1 ? '' : 's') + '</p></div>';
    } else {
      if (active) {
        products = products.filter(function (p) {
          return self.productInCategory(p, active);
        });
      }
      if (this.isEditorial()) {
        var cat = (this.visibleCategories() || []).find(function (c) { return c.id === active; });
        var intro = (cat && cat.description) || this.root.getAttribute('data-cat-intro') || 'Choose your quantity and add any preparation notes.';
        html += '<div class="lp-oe-cat-head"><h3>' + esc(cat ? cat.name : 'All products') + '</h3>' + (intro ? '<p>' + esc(intro) + '</p>' : '') + '</div>';
        // Only rows under their own category heading may drop the repeated prefix.
        if (cat) this._headingCat = cat.name;
      }
    }
    html += '<div class="lp-oe-fast" role="list">';
    try {
      if (!products.length) {
        html += '<p class="lp-oe-empty">No products in this category yet.</p>';
      } else {
        products.forEach(function (p) {
          html += self.renderFastRow(p);
        });
      }
    } finally {
      this._headingCat = null;
    }
    html += '</div>';
    var dep = this.state.catalogue && this.state.catalogue.deposit;
    if (dep && dep.preview_cents > 0) {
      html +=
        '<p class="lp-oe-note">Deposit due upon placement of order: <strong>' +
        esc(dep.preview_label) +
        '</strong>. Final order price will be confirmed after items are prepared/weighed where needed.</p>';
    }
    return html;
  };

  OrderStorefront.prototype.choiceLabel = function (o) {
    if (typeof o === 'string') return o;
    var label = o.label || o.value || '';
    if (o.cooking) return label + (o.per_kg_cents ? ' (+' + money(o.per_kg_cents) + '/kg' + (Number(o.cook_min_cents) > 0 ? ', min ' + money(o.cook_min_cents) : '') + ')' : '');
    var price = Number(o.price_cents) || 0;
    if (price > 0) return label + ' (+' + money(price) + ')';
    if (price === 0 && (o.price_cents === 0 || o.price_cents === '0')) return label;
    return label;
  };

  OrderStorefront.prototype.renderQuestionFields = function (questions, answers) {
    var self = this;
    var html = '';
    answers = answers || {};
    (questions || []).forEach(function (q) {
      if (q.staff_only) return;
      var qv = answers[q.key] != null ? answers[q.key] : '';
      var selected = Array.isArray(qv)
        ? qv
        : String(qv || '')
            .split(',')
            .map(function (x) {
              return x.trim();
            })
            .filter(Boolean);
      html += '<div class="lp-oe-option-group">';
      html += '<p class="lp-oe-option-title">' + esc(q.label) + (q.required ? ' *' : '') + '</p>';
      if (q.field_type === 'checkboxes') {
        html += '<div class="lp-oe-option-list" data-q-multi="' + esc(q.key) + '">';
        (q.options || []).forEach(function (o) {
          var v = typeof o === 'string' ? o : o.value || o.label;
          var on = selected.indexOf(String(v)) >= 0;
          html +=
            '<label class="lp-oe-option-chip' +
            (on ? ' on' : '') +
            '"><input type="checkbox" data-q-check="' +
            esc(q.key) +
            '" value="' +
            esc(v) +
            '"' +
            (on ? ' checked' : '') +
            '> <span>' +
            esc(self.choiceLabel(o)) +
            '</span></label>';
        });
        html += '</div>';
      } else if (q.field_type === 'dropdown' || q.field_type === 'radio' || q.field_type === 'yes_no') {
        if (q.field_type === 'yes_no' && !(q.options || []).length) {
          q = Object.assign({}, q, { options: [{ label: 'Yes', value: 'Yes' }, { label: 'No', value: 'No' }] });
        }
        html += '<div class="lp-oe-option-list">';
        (q.options || []).forEach(function (o) {
          var v = typeof o === 'string' ? o : o.value || o.label;
          var on = String(qv) === String(v);
          html +=
            '<label class="lp-oe-option-chip' +
            (on ? ' on' : '') +
            '"><input type="radio" name="q-' +
            esc(q.key) +
            '" data-q="' +
            esc(q.key) +
            '" value="' +
            esc(v) +
            '"' +
            (on ? ' checked' : '') +
            '> <span>' +
            esc(self.choiceLabel(o)) +
            '</span></label>';
        });
        html += '</div>';
      } else if (q.field_type === 'long_text') {
        html +=
          '<textarea data-q="' +
          esc(q.key) +
          '" rows="1" class="lp-oe-notes-grow">' +
          esc(qv) +
          '</textarea>';
      } else {
        html += '<input data-q="' + esc(q.key) + '" value="' + esc(qv) + '">';
      }
      html += '</div>';
    });
    return html;
  };

  OrderStorefront.prototype.collectAnswers = function (scope) {
    var answers = {};
    var root = scope || this.root;
    root.querySelectorAll('[data-q]').forEach(function (inp) {
      if (inp.type === 'radio' && !inp.checked) return;
      answers[inp.getAttribute('data-q')] = {
        value: inp.value,
        label: inp.getAttribute('data-q')
      };
    });
    var multiKeys = {};
    root.querySelectorAll('[data-q-check]').forEach(function (inp) {
      var key = inp.getAttribute('data-q-check');
      if (!multiKeys[key]) multiKeys[key] = [];
      if (inp.checked) multiKeys[key].push(inp.value);
    });
    Object.keys(multiKeys).forEach(function (key) {
      answers[key] = { value: multiKeys[key], label: key };
    });
    return answers;
  };

  /* ---------- Stock-controlled products (hams, turkeys…): pick a real piece ---------- */
  OrderStorefront.prototype.isStockProduct = function (p) {
    return !!(p && p.stock && p.stock.tracked);
  };
  /** Fresh pieces list after one was taken (bypasses the short catalogue cache). */
  OrderStorefront.prototype.reloadStock = async function () {
    try {
      var fresh = await api('/api/order/storefront?slug=' + encodeURIComponent(this.slug) + '&fresh=1');
      var byId = {};
      (fresh.products || []).forEach(function (p) { byId[p.id] = p; });
      (this.state.catalogue.products || []).forEach(function (p) {
        if (byId[p.id]) p.stock = byId[p.id].stock || null;
      });
    } catch (_e) {}
    try { await this.refreshCart(); } catch (_e2) {}
  };
  /** Pieces still on offer: in stock and not already in this cart. */
  OrderStorefront.prototype.piecesLeft = function (p) {
    if (!this.isStockProduct(p) || p.stock.sold_out) return [];
    var inCart = {};
    (this.state.items || []).forEach(function (it) {
      var sp = it.product_snapshot && it.product_snapshot.stock_piece;
      if (sp && sp.id) inCart[sp.id] = true;
    });
    return (p.stock.pieces || []).filter(function (x) { return !inCart[x.id]; });
  };
  OrderStorefront.prototype.stockPickerHtml = function (p, where) {
    var left = this.piecesLeft(p);
    if (!left.length) return '<p class="lp-oe-soldout">Sold out</p>';
    var busy = this.state.busy ? ' disabled' : '';
    var html = '<div class="lp-oe-pieces" role="group" aria-label="Choose yours">';
    html += '<p class="lp-oe-pieces-h">Choose yours \u2014 exact weight and price</p><div class="lp-oe-pieces-list">';
    left.forEach(function (x) {
      html +=
        '<button type="button" class="lp-oe-piece" data-act="add-piece" data-where="' + esc(where) + '" data-id="' + esc(p.id) + '" data-piece="' + esc(x.id) + '"' + busy + '>' +
        '<span class="lp-oe-piece-w">' + esc(fmtKg(x.weight_kg)) + '</span>' +
        (x.price_display ? '<span class="lp-oe-piece-p">' + esc(x.price_display) + '</span>' : '') +
        '</button>';
    });
    html += '</div></div>';
    return html;
  };
  function fmtKg(w) {
    var n = Math.round(Number(w) * 100) / 100;
    return (isFinite(n) ? String(n) : String(w)) + ' kg';
  }

  OrderStorefront.prototype.renderFastRow = function (p) {
    var id = p.id;
    var draft = this.state.fastDrafts[id] || {};
    var notesOpen = !!this.state.notesOpen[id];
    var optionsOpen = !!this.state.optionsOpen[id];
    var needsW = this.needsWeight(p);
    var showQty = this.showsQuantity(p);
    var pack = this.packLabel(p);
    var qtyPrompt = this.quantityPrompt(p);
    var hasQs = (p.questions || []).length > 0;
    var qtyVal = draft.qty != null && draft.qty !== '' ? draft.qty : '1';
    var minKg = this.minimumWeightKg(p);
    var defaultKg = this.defaultWeightKg(p);
    var kgVal = draft.kg != null && draft.kg !== '' ? draft.kg : '';
    var notesVal = draft.notes || '';
    var answerMap = {};
    Object.keys(draft.answers || {}).forEach(function (k) {
      answerMap[k] = { value: draft.answers[k] };
    });
    var addLabel = fastAddButtonLabel(p.questions || [], answerMap, false);
    var hasImg = !!p.image_url;
    var html = '';
    html +=
      '<article class="lp-oe-fast-row' +
      (notesOpen ? ' is-notes-open' : '') +
      (optionsOpen ? ' is-options-open' : '') +
      (hasImg ? '' : ' no-img') +
      '" data-fast-row="' +
      esc(id) +
      '" role="listitem">';
    html += '<div class="lp-oe-fast-main' + (hasImg ? '' : ' no-img') + '">';
    if (hasImg) {
      html +=
        '<div class="lp-oe-fast-img" style="background-image:url(\'' +
        esc(p.image_url) +
        '\')"></div>';
    }
    html += '<div class="lp-oe-fast-info">';
    html += '<h3>' + esc(this.displayName(p)) + '</h3>';
    if (pack) html += '<p class="lp-oe-pack">' + esc(pack) + ' pack' + (this.packPriceText(p) ? ' · ' + esc(this.packPriceText(p)) : '') + '</p>';
    if (qtyPrompt && !this.isStockProduct(p)) html += '<p class="lp-oe-qty-prompt">' + esc(qtyPrompt) + '</p>';
    if (p.short_description) html += '<p class="lp-oe-fast-desc">' + esc(p.short_description) + '</p>';
    html += this.priceHtml(p, 'div');
    html += '</div>';
    var stockP = this.isStockProduct(p);
    if (stockP) {
      needsW = false;
      showQty = false;
    }
    html += '<div class="lp-oe-fast-controls">';
    if (showQty) {
      html +=
        '<label class="lp-oe-fast-field">Qty' +
        this.stepperHtml({ min: 1, step: 1, value: qtyVal, dataAttr: 'data-fast-qty' }) +
        '</label>';
      if (pack) {
        html += '<span class="lp-oe-fast-packchip" title="Fixed pack size">' + esc(pack) + '</span>';
      }
    }
    if (needsW) {
      html +=
        '<label class="lp-oe-fast-field">' +
        esc(this.kgFieldLabel(p)) +
        this.stepperHtml({
          min: minKg != null ? minKg : 0.1,
          step: 0.1,
          value: kgVal || String(defaultKg),
          dataAttr: 'data-fast-kg'
        }) +
        '</label>';
    }
    if (showOptionsToggleForQuestions(p.questions)) {
      html +=
        '<button type="button" class="lp-oe-fast-notes-btn' +
        (optionsOpen ? ' on' : '') +
        '" data-act="toggle-options" data-id="' +
        esc(id) +
        '" aria-expanded="' +
        (optionsOpen ? 'true' : 'false') +
        '">Options</button>';
    }
    html +=
      '<button type="button" class="lp-oe-fast-notes-btn' +
      (notesOpen ? ' on' : '') +
      '" data-act="toggle-notes" data-id="' +
      esc(id) +
      '" aria-expanded="' +
      (notesOpen ? 'true' : 'false') +
      '">Notes</button>';
    if (!stockP) {
      html +=
        '<button type="button" class="lp-oe-fast-add' +
        (addLabel === 'Choose Options' ? ' needs-options' : '') +
        '" data-act="add-inline" data-id="' +
        esc(id) +
        '"' +
        (this.state.busy ? ' disabled' : '') +
        '>' +
        esc(addLabel) +
        '</button>';
    }
    html += '</div></div>';
    if (stockP) html += '<div class="lp-oe-fast-extra lp-oe-fast-pieces">' + this.stockPickerHtml(p, 'row') + '</div>';
    if (optionsOpen && hasQs) {
      html += '<div class="lp-oe-fast-extra lp-oe-fast-options">';
      html += this.renderQuestionFields(p.questions, draft.answers || {});
      html += '</div>';
    }
    if (notesOpen) {
      html +=
        '<div class="lp-oe-fast-extra lp-oe-fast-notes"><label class="lp-oe-field">Notes<textarea class="lp-oe-notes-grow" rows="1" data-fast-notes placeholder="Optional notes">' +
        esc(notesVal) +
        '</textarea></label></div>';
    }
    html += '</article>';
    return html;
  };

  OrderStorefront.prototype.renderGrid = function (mode) {
    var self = this;
    var products = (this.state.catalogue && this.state.catalogue.products) || [];
    var active = this.state.activeCategoryId;
    if (active) {
      products = products.filter(function (p) {
        return self.productInCategory(p, active);
      });
    }
    var html = '';
    var cls =
      mode === 'product_list'
        ? 'lp-oe-list'
        : mode === 'quick_order_table'
          ? 'lp-oe-table'
          : 'lp-oe-grid';
    html += '<div class="' + cls + '">';
    products.forEach(function (p) {
      var hasImg = !!p.image_url;
      var pack = self.packLabel(p);
      html +=
        '<article class="lp-oe-card' +
        (hasImg ? '' : ' no-img') +
        '" data-cat="' +
        esc(p.category_id || '') +
        '" data-open="' +
        esc(p.id) +
        '">';
      if (hasImg) {
        html += '<div class="lp-oe-img" style="background-image:url(\'' + esc(p.image_url) + '\')"></div>';
      }
      html += '<div class="lp-oe-body"><h3>' + esc(p.name) + '</h3>';
      if (pack) html += '<p class="lp-oe-pack">' + esc(pack) + ' pack</p>';
      if (p.short_description) html += '<p>' + esc(p.short_description) + '</p>';
      html += self.priceHtml(p, 'div');
      if (self.isStockProduct(p) && !self.piecesLeft(p).length) html += '<p class="lp-oe-soldout">Sold out</p>';
      else html += '<button type="button" data-open="' + esc(p.id) + '">' + (self.isStockProduct(p) ? 'Choose' : 'Add') + '</button>';
      html += '</div></article>';
    });
    if (!products.length) html += '<p class="lp-oe-empty">No products in this category yet.</p>';
    html += '</div>';
    var dep = this.state.catalogue && this.state.catalogue.deposit;
    if (dep && dep.preview_cents > 0) {
      html +=
        '<p class="lp-oe-note">Deposit due upon placement of order: <strong>' +
        esc(dep.preview_label) +
        '</strong>. Final order price will be confirmed after items are prepared/weighed where needed.</p>';
    }
    return html;
  };

  OrderStorefront.prototype.renderProduct = function (p) {
    var pack = this.packLabel(p);
    var qtyPrompt = this.quantityPrompt(p);
    var stockP = this.isStockProduct(p);
    var needsW = stockP ? false : this.needsWeight(p);
    var showQty = stockP ? false : this.showsQuantity(p);
    var minKg = this.minimumWeightKg(p);
    var defaultKg = this.defaultWeightKg(p);
    var html = '<div class="lp-oe-detail">';
    html += '<button type="button" class="lp-oe-link" data-act="back-shop">← Back</button>';
    html += '<h3>' + esc(p.name) + '</h3>';
    if (pack) html += '<p class="lp-oe-pack">' + esc(pack) + ' pack</p>';
    if (qtyPrompt && !stockP) html += '<p class="lp-oe-qty-prompt">' + esc(qtyPrompt) + '</p>';
    html += this.priceHtml(p, 'p');
    if (p.description || p.short_description)
      html += '<p class="lp-oe-desc">' + esc(p.description || p.short_description) + '</p>';
    html += '<div class="lp-oe-fields lp-oe-fields-app">';
    html += '<div class="lp-oe-field-row">';
    if (showQty) {
      html +=
        '<label class="lp-oe-field">Quantity' +
        this.stepperHtml({ min: 1, step: 1, value: 1, id: 'oe-qty' }) +
        '</label>';
      if (pack) {
        html += '<p class="lp-oe-pack-note">Sold as ' + esc(pack) + ' packs — choose quantity only.</p>';
      }
    }
    if (needsW) {
      html +=
        '<label class="lp-oe-field">' +
        esc(this.kgFieldLabel(p)) +
        this.stepperHtml({
          min: minKg != null ? minKg : 0.1,
          step: 0.1,
          value: String(defaultKg),
          id: 'oe-kg'
        }) +
        '</label>';
      if (minKg == null) {
        html += '<p class="lp-oe-pack-note">Sold by weight — enter how much you want (e.g. 1 kg).</p>';
      }
    }
    html +=
      '<label class="lp-oe-field">Notes<textarea id="oe-notes" class="lp-oe-notes-grow" rows="1" placeholder="Optional"></textarea></label>';
    html += '</div>';
    html += this.renderQuestionFields(p.questions || {}, {});
    html += '</div>';
    var detailAddLabel = fastAddButtonLabel(p.questions || [], {}, false);
    if (stockP) {
      html += this.stockPickerHtml(p, 'detail');
    } else {
      html +=
        '<button type="button" class="lp-oe-primary' +
        (detailAddLabel === 'Choose Options' ? ' needs-options' : '') +
        '" data-act="add-product" data-id="' +
        esc(p.id) +
        '"' +
        (this.state.busy ? ' disabled' : '') +
        '>' +
        (detailAddLabel === 'Add' ? 'Add to cart' : detailAddLabel) +
        '</button>';
    }
    if ((p.related || []).length && this.state.catalogue) {
      var heading =
        (this.state.catalogue.system && this.state.catalogue.system.cross_sell_heading) ||
        'You Might Also Like';
      html += '<div class="lp-oe-related"><h4>' + esc(heading) + '</h4><ul>';
      var self = this;
      p.related.forEach(function (rel) {
        var rp = (self.state.catalogue.products || []).find(function (x) {
          return x.id === rel.related_product_id;
        });
        if (rp)
          html +=
            '<li><button type="button" data-open="' +
            esc(rp.id) +
            '">' +
            esc(rp.name) +
            '</button></li>';
      });
      html += '</ul></div>';
    }
    html += '</div>';
    return html;
  };

  OrderStorefront.prototype.linePriceLabel = function (it) {
    // Shop set to "kg prices only": a line not weighed yet shows its $/kg rate, no estimate.
    if (it.kg_only_rate && it.unit_price_cents != null) return money(it.unit_price_cents) + '/kg · priced when weighed';
    // Not weighed yet but the size is known (e.g. 3.5–4 kg): show the range, incl. cooking.
    if (it.est_range) return 'Est. ' + money(it.est_range.low_cents) + '–' + money(it.est_range.high_cents);
    if (it.price_status === 'tbc' || it.price_status === 'quote_required') return 'Price TBC';
    if (it.line_known_cents != null) {
      return money(it.line_known_cents) + (it.price_status === 'estimated' ? ' est.' : '');
    }
    return 'Price TBC';
  };

  OrderStorefront.prototype.renderCart = function () {
    return this.renderLiveCart();
  };

  OrderStorefront.prototype.renderAccountBox = function () {
    if (!this.showPortal || !this.slug) return '';
    var html = '<div class="lp-oe-account" role="complementary" aria-label="Your account">';
    html += '<p class="lp-oe-account-ey">Your account</p>';
    if (this.isLoggedIn()) {
      var greet = firstName(this.customerDisplayName());
      html +=
        '<p class="lp-oe-account-name">' +
        (greet ? 'Welcome, ' + esc(greet) : 'Signed in') +
        '</p>';
      html +=
        '<p class="lp-oe-account-meta">' +
        esc((this.state.orders || []).length) +
        ' past order' +
        ((this.state.orders || []).length === 1 ? '' : 's') +
        '</p>';
      html += '<div class="lp-oe-account-actions">';
      html +=
        '<button type="button" class="lp-oe-account-btn ghost" data-act="sign-out">Sign out</button>';
      html += '</div>';
    } else {
      html += '<p class="lp-oe-account-name">Already ordered?</p>';
      html +=
        '<p class="lp-oe-account-meta">Sign in with your mobile to see last year’s order and reorder in a tap.</p>';
      html += '<div class="lp-oe-account-actions">';
      html +=
        '<button type="button" class="lp-oe-account-btn" data-act="open-auth">Sign in with SMS</button>';
      html += '</div>';
    }
    html += '</div>';
    return html;
  };

  /** "2025-12-23" → "Tue 23 Dec 2025" (calendar date, no timezone shift). */
  function niceOrderDate(ymd) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(ymd || ''));
    if (!m) return ymd || '';
    var dt = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
    try {
      return dt.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    } catch (_e) {
      return ymd;
    }
  }

  OrderStorefront.prototype.renderAccountOrders = function () {
    var self = this;
    var html = '';
    html += '<div class="lp-oe-orders">';
    html += '<div class="lp-oe-orders-head">';
    var greet = firstName(this.customerDisplayName());
    html +=
      '<h2 class="lp-oe-orders-title">' +
      (greet ? 'Welcome, ' + esc(greet) : 'Your orders') +
      '</h2>';
    html +=
      '<p class="lp-oe-orders-sub">Review what you ordered before — weights included — then order again. Switch to <button type="button" class="lp-oe-text-link" data-act="back-shop">Browse menu</button> anytime.</p>';
    html += '</div>';

    if (!this.isLoggedIn()) {
      html +=
        '<div class="lp-oe-orders-empty"><p>Sign in with your mobile to view your order history.</p>';
      html +=
        '<button type="button" class="lp-oe-primary" data-act="open-auth">Sign in with SMS</button></div>';
      html += '</div>';
      return html;
    }

    if (this.customerNeedsEmail()) {
      html += '<div class="lp-oe-email-nudge" role="region" aria-label="Add email">';
      html +=
        '<p><strong>Add your email</strong> so we can send order updates and reminders without SMS every time.</p>';
      html +=
        '<button type="button" class="lp-oe-primary" data-act="prompt-email">Add email</button>';
      html += '</div>';
    }

    var orders = this.state.orders || [];
    if (!orders.length) {
      html +=
        '<div class="lp-oe-orders-empty"><p>No past orders found for this mobile yet.</p>';
      html +=
        '<button type="button" class="lp-oe-primary" data-act="back-shop">Browse the menu</button></div>';
      html += '</div>';
      return html;
    }

    orders.forEach(function (o) {
      html += '<article class="lp-oe-order-card">';
      html += '<div class="lp-oe-order-top">';
      html += '<div>';
      html += '<h3>Order ' + esc(o.order_number || '') + '</h3>';
      html +=
        '<p class="lp-oe-order-meta">Pickup ' +
        esc(niceOrderDate(o.pickup_date) || '—') +
        ' · ' +
        esc(statusLabel(o.status)) +
        '</p>';
      html += '</div>';
      // Every order opens the docket view; "Make changes" shows there only while changes are allowed.
      html += '<div class="lp-oe-order-btns">';
      html +=
        '<button type="button" class="lp-oe-primary" data-act="edit-order" data-order-id="' +
        esc(o.id) +
        '"' +
        (self.state.busy ? ' disabled' : '') +
        '>View order</button>';
      html +=
        '<button type="button" class="lp-oe-account-btn ghost lp-oe-reorder" data-act="reorder" data-order-id="' +
        esc(o.id) +
        '"' +
        (self.state.busy ? ' disabled' : '') +
        '>Order again</button>';
      html += '</div>';
      html += '</div>';
      html += '<ul class="lp-oe-order-lines">';
      (o.items || []).forEach(function (it) {
        html += '<li>';
        html += '<span class="lp-oe-order-line-name">' + esc(it.product_name || 'Item') + '</span>';
        var bits = [];
        if (it.quantity != null && Number(it.quantity) !== 1) bits.push('Qty ' + it.quantity);
        else if (it.quantity != null && it.requested_weight_kg == null) bits.push('Qty ' + it.quantity);
        if (it.requested_weight_kg != null) bits.push('~' + it.requested_weight_kg + ' kg');
        if (it.notes) bits.push(it.notes);
        if (bits.length) {
          html += '<span class="lp-oe-order-line-meta">' + esc(bits.join(' · ')) + '</span>';
        }
        if (it.selected_options && it.selected_options.length) {
          html +=
            '<span class="lp-oe-order-line-meta">' +
            esc(it.selected_options.join(' · ')) +
            '</span>';
        }
        html += '</li>';
      });
      html += '</ul>';
      html += '</article>';
    });
    html += '</div>';
    return html;
  };

  OrderStorefront.prototype.renderAuthModal = function () {
    var m = this.state.authModal || {};
    var html = '';
    html +=
      '<div class="lp-oe-modal-backdrop" data-act="close-auth" role="presentation">';
    html +=
      '<div class="lp-oe-modal" role="dialog" aria-modal="true" aria-labelledby="oe-auth-title" data-stop="1">';
    html +=
      '<button type="button" class="lp-oe-modal-close" data-act="close-auth" aria-label="Close">×</button>';

    if (m.step === 'email') {
      html += '<p class="lp-oe-account-ey">Stay in the loop</p>';
      html += '<h2 id="oe-auth-title" class="lp-oe-modal-title">Add your email</h2>';
      html +=
        '<p class="lp-oe-modal-sub">We’ve got your mobile. Add an email so we can send order updates, pickup reminders, and occasional news without relying only on SMS.</p>';
      html += '<div class="lp-oe-fields lp-oe-fields-app">';
      html +=
        '<label class="lp-oe-field">Email<input id="oe-auth-email" type="email" autocomplete="email" placeholder="you@example.com" value="' +
        esc(m.email || '') +
        '"' +
        (m.busy ? ' disabled' : '') +
        ' required></label>';
      html += '</div>';
      if (m.info) html += '<p class="lp-oe-auth-info">' + esc(m.info) + '</p>';
      if (m.err) html += '<p class="lp-oe-auth-err">' + esc(m.err) + '</p>';
      html += '<div class="lp-oe-modal-actions">';
      html +=
        '<button type="button" class="lp-oe-primary" data-act="auth-save-email"' +
        (m.busy ? ' disabled' : '') +
        '>Save email</button>';
      html +=
        '<button type="button" class="lp-oe-account-btn ghost" data-act="auth-skip-email"' +
        (m.busy ? ' disabled' : '') +
        '>Not now</button>';
      html += '</div>';
      html += '</div></div>';
      return html;
    }

    html += '<p class="lp-oe-account-ey">Secure sign-in</p>';
    html += '<h2 id="oe-auth-title" class="lp-oe-modal-title">Your orders</h2>';
    html +=
      '<p class="lp-oe-modal-sub">Enter the mobile used on your orders. We’ll text a one-time code — you stay on this page.</p>';
    html += '<div class="lp-oe-fields lp-oe-fields-app">';
    html +=
      '<label class="lp-oe-field">Mobile<input id="oe-auth-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="04xx xxx xxx" value="' +
      esc(m.phone || '') +
      '"' +
      (m.busy ? ' disabled' : '') +
      '></label>';
    if (m.step === 'code') {
      html +=
        '<label class="lp-oe-field">SMS code<input id="oe-auth-code" type="text" inputmode="numeric" autocomplete="one-time-code" placeholder="6-digit code" value="' +
        esc(m.code || '') +
        '"' +
        (m.busy ? ' disabled' : '') +
        '></label>';
    }
    html += '</div>';
    if (m.info) html += '<p class="lp-oe-auth-info">' + esc(m.info) + '</p>';
    if (m.err) html += '<p class="lp-oe-auth-err">' + esc(m.err) + '</p>';
    html += '<div class="lp-oe-modal-actions">';
    if (m.step === 'code') {
      // Verify is the action; the code also submits itself once all 6 digits are in.
      html +=
        '<button type="button" class="lp-oe-primary" data-act="auth-verify"' +
        (m.busy ? ' disabled' : '') +
        '>Verify &amp; view orders</button>';
    } else {
      html +=
        '<button type="button" class="lp-oe-primary" data-act="auth-send"' +
        (m.busy ? ' disabled' : '') +
        '>Send code</button>';
    }
    html += '</div>';
    if (m.step === 'code') {
      // Resend is a quiet link, locked for 60 s after each send (the server enforces it too).
      var wait = this.resendWait();
      html +=
        '<p class="lp-oe-resend"><button type="button" class="lp-oe-text-link" data-act="auth-send" data-resend="1"' +
        (m.busy || wait > 0 ? ' disabled' : '') +
        '>' +
        (wait > 0 ? 'Resend code in ' + wait + 's' : 'Didn’t get it? Resend code') +
        '</button></p>';
    }
    html += '</div></div>';
    return html;
  };

  OrderStorefront.prototype.renderLiveCart = function () {
    var self = this;
    var d = this.state.checkoutDraft || {};
    var html = '';
    var ed = this.isEditorial();
    html += this.renderMasterLockCountdown();
    if (ed) {
      var nItems = qtyTotal(this.state.items);
      html += '<div class="lp-oe-order-card">';
      html += '<div class="lp-oe-order-head"><h3>' + esc(this.root.getAttribute('data-cart-title') || 'Your order') + '</h3><span>' + nItems + ' item' + (nItems === 1 ? '' : 's') + '</span></div>';
    } else {
      html += this.renderAccountBox();
      html += '<h3>Your cart</h3>';
    }

    if (!this.state.items.length) {
      html += '<p class="lp-oe-empty" style="padding:12px 0">' + (ed ? 'Nothing added yet \u2014 choose products from the menu.' : 'Cart is empty — add items from the menu.') + '</p>';
      html += this.renderCartDisclaimer();
      if (ed) html += '</div>' + this.renderAccountBox();
      return html;
    }
    this.state.items.forEach(function (it) {
      var snap = it.product_snapshot || {};
      var q = Number(it.quantity) || 1;
      html += '<div class="lp-oe-line" data-line="' + esc(it.id) + '">';
      html += '<div class="lp-oe-line-main"><strong>' + esc(snap.name || 'Item') + '</strong>';
      if (snap.stock_piece) {
        html += '<p class="lp-oe-line-meta">' + esc(fmtKg(snap.stock_piece.weight_kg)) + ' (exact weight)</p>';
        if (it.stock_unavailable) html += '<p class="lp-oe-line-warn">Sorry \u2014 this one has just been taken. Remove it and choose another.</p>';
      } else if (snap.pack_label) {
        html += '<p class="lp-oe-line-meta">' + esc(snap.pack_label) + ' pack</p>';
      } else if (it.requested_weight_kg != null) {
        html += '<p class="lp-oe-line-meta">~' + esc(it.requested_weight_kg) + 'kg</p>';
      }
      if (snap.selected_options && snap.selected_options.length) {
        html +=
          '<p class="lp-oe-line-meta">' +
          esc(
            snap.selected_options
              .map(function (o) {
                return o.label + (o.per_kg_cents ? ' (+' + money(o.per_kg_cents) + '/kg)' : o.price_cents ? ' (+' + money(o.price_cents) + ')' : '');
              })
              .join(', ')
          ) +
          '</p>';
      }
      html += '<p class="lp-oe-price">' + esc(self.linePriceLabel(it)) + '</p></div>';
      html += '<div class="lp-oe-line-actions">';
      if (!snap.stock_piece) {
      html += '<div class="lp-oe-qty" role="group" aria-label="Quantity">';
      html +=
        '<button type="button" class="lp-oe-qty-btn" data-act="qty-dec" data-id="' +
        esc(it.id) +
        '"' +
        (self.state.busy ? ' disabled' : '') +
        ' aria-label="Decrease">−</button>';
      html += '<span class="lp-oe-qty-val">' + esc(q) + '</span>';
      html +=
        '<button type="button" class="lp-oe-qty-btn" data-act="qty-inc" data-id="' +
        esc(it.id) +
        '"' +
        (self.state.busy ? ' disabled' : '') +
        ' aria-label="Increase">+</button>';
      html += '</div>';
      }
      html +=
        '<button type="button" class="lp-oe-remove" data-act="remove" data-id="' +
        esc(it.id) +
        '"' +
        (self.state.busy ? ' disabled' : '') +
        '>Remove</button>';
      html += '</div></div>';
    });
    html += '<div class="lp-oe-summary">';
    var knownLbl =
      (this.state.display && this.state.display.known_subtotal) ||
      money(this.state.cart && this.state.cart.known_subtotal_cents);
    var estLbl = this.state.display && this.state.display.estimated_subtotal;
    if (estLbl && estLbl !== knownLbl) {
      html +=
        '<div class="row"><span>Estimated items</span><strong>' + esc(estLbl) + '</strong></div>';
    } else {
      html +=
        '<div class="row"><span>Known items</span><strong>' + esc(knownLbl) + '</strong></div>';
    }
    if (this.state.cart && this.state.cart.has_unknown_prices)
      html += (this.state.display && this.state.display.kg_prices_only)
        ? '<div class="row"><span>Weighed items</span><strong>Priced when weighed</strong></div>'
        : '<div class="row"><span>Other items</span><strong>Price TBC</strong></div>';
    html +=
      '<div class="row emph"><span>Deposit due upon placement</span><strong>' +
      esc((this.state.display && this.state.display.deposit) || '—') +
      '</strong></div>';
    html +=
      '<p class="lp-oe-note" style="margin:8px 0 0">Final balance TBC after preparation where products are weighed or quoted.</p>';
    html += '</div>';

    html += this.renderCutoffBanner();

    var slots = this.state.pickupSlots || [];
    html += '<div class="lp-oe-fields">';
    var nm = d.firstName != null || d.lastName != null
      ? { first: d.firstName || '', last: d.lastName || '' }
      : splitNameClient(displayFullNameClient(d.name || '') || d.name || '');
    html +=
      '<div class="lp-oe-name-row">' +
      '<label>First name<input id="oe-fname" required autocomplete="given-name" value="' + esc(nm.first) + '"></label>' +
      '<label>Last name<input id="oe-lname" required autocomplete="family-name" value="' + esc(nm.last) + '"></label>' +
      '</div>';
    html +=
      '<label>Mobile<input id="oe-phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="04xx xxx xxx" value="' +
      esc(d.phone || '') +
      '"></label>';
    html +=
      '<label>Email<input id="oe-email" type="email" autocomplete="email" value="' +
      esc(d.email || '') +
      '"></label>';
    if (slots.length) {
      var byDate = Object.create(null);
      var dateOrder = [];
      slots.forEach(function (s) {
        if (!s || !s.date) return;
        if (!byDate[s.date]) {
          byDate[s.date] = {
            date: s.date,
            date_label: s.date_label || s.label || s.date,
            windows: []
          };
          dateOrder.push(s.date);
        }
        byDate[s.date].windows.push(s);
      });
      var selectedDate = d.date || '';
      if (selectedDate && !byDate[selectedDate]) selectedDate = '';
      if (!selectedDate && dateOrder.length === 1) selectedDate = dateOrder[0];
      html += '<label>Pickup date<select id="oe-pickup-date" required>';
      html += '<option value="">Choose a pickup day…</option>';
      dateOrder.forEach(function (dk) {
        var g = byDate[dk];
        var optionLabel = g.date_label;
        if (g.windows.length === 1) {
          var hours = g.windows[0].window_label || '';
          if (!hours && g.windows[0].label && g.windows[0].label.indexOf('—') >= 0) {
            hours = g.windows[0].label.split('—').slice(1).join('—').trim();
          }
          if (hours) optionLabel = g.date_label + ' (' + hours + ')';
        } else if (g.windows.length > 1) {
          optionLabel = g.date_label + ' (' + g.windows.length + ' times)';
        }
        var dayFull = g.windows.every(function (s) {
          return s.available === false || (s.capacity_info && s.capacity_info.ok === false);
        });
        var remHint = '';
        var dayCap = g.windows[0] && g.windows[0].capacity_info;
        if (dayCap && dayCap.scope === 'day' && dayCap.remaining != null && dayCap.max != null) {
          remHint = dayFull ? ' — full' : ' — ' + dayCap.remaining + ' left';
        } else if (dayFull) {
          remHint = ' — full';
        }
        html +=
          '<option value="' +
          esc(g.date) +
          '"' +
          (selectedDate === g.date ? ' selected' : '') +
          (dayFull ? ' disabled' : '') +
          '>' +
          esc(optionLabel + remHint) +
          '</option>';
      });
      html += '</select></label>';
      var windows = selectedDate && byDate[selectedDate] ? byDate[selectedDate].windows : [];
      if (windows.length > 1) {
        html += '<label>Pickup time<select id="oe-slot" required>';
        html += '<option value="">Choose a pickup time…</option>';
        windows.forEach(function (s) {
          var full = s.available === false || (s.capacity_info && s.capacity_info.ok === false);
          var tLabel = s.window_label || s.label || '';
          if (s.capacity_info && s.capacity_info.remaining != null && s.capacity_info.max != null) {
            tLabel += full ? ' (full)' : ' (' + s.capacity_info.remaining + ' left)';
          } else if (full) {
            tLabel += ' (full)';
          }
          html +=
            '<option value="' +
            esc(s.id) +
            '"' +
            (d.slotId === s.id ? ' selected' : '') +
            (full ? ' disabled' : '') +
            '>' +
            esc(tLabel) +
            '</option>';
        });
        html += '</select></label>';
      } else if (windows.length === 1) {
        html +=
          '<input type="hidden" id="oe-slot" value="' +
          esc(windows[0].id) +
          '">';
        if (!d.slotId) d.slotId = windows[0].id;
      } else {
        html += '<input type="hidden" id="oe-slot" value="">';
      }
    } else {
      html +=
        '<p class="lp-oe-pickup-hours" style="margin:0 0 12px;font-size:13px;opacity:.9">No pickup times are available right now. Please check back later or contact the shop.</p>';
    }
    html +=
      '<label class="lp-oe-field lp-oe-field-notes">Order notes<textarea id="oe-cnotes" class="lp-oe-notes-grow" rows="1" placeholder="Optional notes">' +
      esc(d.notes || '') +
      '</textarea></label>';
    html += '</div>';
    html +=
      '<button type="button" class="lp-oe-primary" data-act="confirm"' +
      (this.state.busy ? ' disabled' : '') +
      '>' +
      esc((this.state.display && this.state.display.cta) || 'Place order') +
      '</button>';
    html += this.renderCartDisclaimer();
    if (ed) html += '</div>' + this.renderAccountBox();
    return html;
  };

  OrderStorefront.prototype.bindScoped = function (scope) {
    var self = this;
    if (!scope) return;
    if (!this.isFastMode()) {
      scope.querySelectorAll('[data-open]').forEach(function (el) {
        el.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var id = el.getAttribute('data-open');
          self.state.selected = (self.state.catalogue.products || []).find(function (p) {
            return p.id === id;
          });
          self.state.view = 'product';
          self.render();
        });
      });
    }
    scope.querySelectorAll('[data-oe-search]').forEach(function (inp) {
      var t = null;
      inp.addEventListener('input', function () {
        clearTimeout(t);
        t = setTimeout(function () {
          self.captureFastDrafts();
          self.state.search = inp.value;
          self.mountShopMain();
          var again = self.root.querySelector('[data-oe-search]');
          if (again) { again.focus(); try { var n = again.value.length; again.setSelectionRange(n, n); } catch (_e) {} }
        }, 160);
      });
    });
    scope.querySelectorAll('[data-act]').forEach(function (el) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        self.onAct(el.getAttribute('data-act'), el);
      });
    });
    scope.querySelectorAll('.lp-oe-option-chip input').forEach(function (inp) {
      inp.addEventListener('change', function () {
        var chip = inp.closest('.lp-oe-option-chip');
        if (!chip) return;
        if (inp.type === 'radio') {
          var name = inp.name;
          scope.querySelectorAll('input[name="' + name + '"]').forEach(function (r) {
            var c = r.closest('.lp-oe-option-chip');
            if (c) c.classList.toggle('on', r.checked);
          });
        } else {
          chip.classList.toggle('on', inp.checked);
        }
        self.captureFastDrafts();
        self.updateFastAddButtons();
        self.updateProductAddButton();
      });
    });
    scope.querySelectorAll('[data-fast-row] input, [data-fast-row] textarea, [data-fast-row] select').forEach(function (inp) {
      inp.addEventListener('input', function () {
        self.captureFastDrafts();
        self.updateFastAddButtons();
      });
      inp.addEventListener('change', function () {
        self.captureFastDrafts();
        self.updateFastAddButtons();
      });
    });
    scope.querySelectorAll('.lp-oe-detail input, .lp-oe-detail textarea, .lp-oe-detail select').forEach(function (inp) {
      inp.addEventListener('input', function () {
        self.updateProductAddButton();
      });
      inp.addEventListener('change', function () {
        self.updateProductAddButton();
      });
    });
  };

  OrderStorefront.prototype.bind = function () {
    var self = this;
    this.bindScoped(this.root);
    var modal = this.root.querySelector('.lp-oe-modal');
    if (modal) {
      modal.addEventListener('click', function (ev) {
        ev.stopPropagation();
      });
    }
    ['oe-auth-phone', 'oe-auth-code', 'oe-auth-email'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        self.captureAuthDraft();
        if (id === 'oe-auth-code') {
          var digits = String(el.value || '').replace(/\D/g, '');
          var am = self.state.authModal;
          if (digits.length === 6 && am && !am.busy && am.autoTried !== digits) {
            am.autoTried = digits; // try each full code once automatically
            am.code = digits;
            self.onAct('auth-verify', el);
          }
        }
      });
      el.addEventListener('keydown', function (ev) {
        if (ev.key !== 'Enter') return;
        ev.preventDefault();
        if (id === 'oe-auth-phone') self.onAct('auth-send', el);
        else if (id === 'oe-auth-email') self.onAct('auth-save-email', el);
        else self.onAct('auth-verify', el);
      });
    });
    this.root.querySelectorAll('textarea.lp-oe-notes-grow').forEach(function (ta) {
      function grow() {
        ta.style.height = 'auto';
        var next = Math.min(Math.max(ta.scrollHeight, 40), 160);
        ta.style.height = next + 'px';
      }
      ta.setAttribute('rows', '1');
      grow();
      ta.addEventListener('input', grow);
    });
    this.root.querySelectorAll('.lp-oe-stepper').forEach(function (wrap) {
      var input = wrap.querySelector('input');
      if (!input) return;
      var step = Number(wrap.getAttribute('data-step') || input.step || 1) || 1;
      var min = Number(wrap.getAttribute('data-min') || input.min || 0);
      wrap.querySelectorAll('[data-stepper-dir]').forEach(function (btn) {
        btn.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          var dir = Number(btn.getAttribute('data-stepper-dir')) || 0;
          var cur = Number(input.value);
          if (!Number.isFinite(cur)) cur = min;
          var next = Math.round((cur + dir * step) * 1000) / 1000;
          if (next < min) next = min;
          input.value = step < 1 ? next.toFixed(1) : String(next);
          input.dispatchEvent(new Event('input', { bubbles: true }));
        });
      });
    });
    this.updateFastAddButtons();
    this.updateProductAddButton();
    // Preserve checkout fields while typing
    ['oe-fname', 'oe-lname', 'oe-phone', 'oe-email', 'oe-date', 'oe-pickup-date', 'oe-slot', 'oe-cnotes'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        self.captureCheckoutDraft();
      });
      el.addEventListener('change', function () {
        self.captureCheckoutDraft();
        if (id === 'oe-date' || id === 'oe-pickup-date' || id === 'oe-slot') {
          var dateStr = '';
          if (id === 'oe-date' || id === 'oe-pickup-date') {
            dateStr = el.value;
            if (id === 'oe-pickup-date') {
              self.state.checkoutDraft.slotId = '';
              self.render();
            }
          } else {
            var slot = (self.state.pickupSlots || []).find(function (s) {
              return s.id === el.value;
            });
            dateStr = slot && slot.date;
          }
          if (dateStr) {
            self.refreshCutoffPreview(dateStr).then(function () {
              if (id !== 'oe-pickup-date') self.render();
            });
          }
        }
      });
    });
    if (!this._cutoffTick) {
      var tickSelf = this;
      this._cutoffTick = setInterval(function () {
        var el = document.getElementById('oe-cutoff-val');
        if (el && tickSelf.state.cutoffPreview && tickSelf.state.cutoffPreview.effective_cutoff_at) {
          var ms = new Date(tickSelf.state.cutoffPreview.effective_cutoff_at).getTime() - Date.now();
          el.textContent = tickSelf.formatCountdown(ms);
        }
        var mlEl = document.getElementById('oe-master-lock-val');
        var ml = tickSelf.masterLockState();
        if (mlEl && ml && ml.date && !ml.active) {
          var end = ml.ends_at ? new Date(ml.ends_at).getTime() : new Date(String(ml.date).slice(0, 10) + 'T23:59:59').getTime();
          var mlMs = end - Date.now();
          mlEl.textContent = tickSelf.formatCountdown(mlMs);
          var banner = document.getElementById('oe-master-lock-banner');
          if (banner) {
            banner.classList.toggle('is-locked', mlMs <= 0);
            banner.classList.toggle('is-soon', mlMs > 0 && mlMs <= 8 * 3600000);
          }
        }
      }, 30000);
    }
    if (this.state.authModal && this.state.authModal.open) {
      try {
        var focusId =
          this.state.authModal.step === 'code'
            ? 'oe-auth-code'
            : this.state.authModal.step === 'email'
            ? 'oe-auth-email'
            : 'oe-auth-phone';
        var focusEl = document.getElementById(focusId);
        if (focusEl) focusEl.focus();
      } catch (_e) {}
      if (!this._escBound) {
        this._escBound = true;
        var escSelf = this;
        document.addEventListener('keydown', function (ev) {
          if (ev.key === 'Escape' && escSelf.state.authModal && escSelf.state.authModal.open) {
            escSelf.closeAuthModal();
          }
        });
      }
    }
  };

  OrderStorefront.prototype.setQty = async function (itemId, nextQty) {
    var item = (this.state.items || []).find(function (it) {
      return it.id === itemId;
    });
    if (!item) return;
    if (nextQty <= 0) {
      await this.removeLine(itemId);
      return;
    }
    var productId = item.product_id;
    var out = await api('/api/order/cart', {
      method: 'POST',
      body: {
        action: 'update_item',
        slug: this.slug,
        cart_id: this.state.cartId,
        cart_item_id: itemId,
        product_id: productId,
        quantity: nextQty,
        requested_weight_kg: item.requested_weight_kg,
        notes: item.notes,
        answers: item.answers || {}
      }
    });
    this.applyPacked(out);
  };

  OrderStorefront.prototype.removeLine = async function (itemId) {
    var out = await api('/api/order/cart', {
      method: 'POST',
      body: {
        action: 'remove_item',
        slug: this.slug,
        cart_id: this.state.cartId,
        cart_item_id: itemId
      }
    });
    this.applyPacked(out);
  };

  OrderStorefront.prototype.onAct = async function (act, el) {
    var self = this;
    var freeActs = {
      'back-shop': 1,
      'open-cart': 1,
      'toggle-cart': 1,
      'view-grid': 1,
      'view-list': 1,
      'toggle-notes': 1,
      'toggle-options': 1,
      cat: 1,
      'open-auth': 1,
      'close-auth': 1,
      'view-orders': 1,
      'info-tab': 1,
      'specials-tab': 1,
      'goto-product': 1,
      'sign-out': 1,
      'auth-save-email': 1,
      'auth-skip-email': 1,
      'prompt-email': 1
    };
    if (self.state.busy && !freeActs[act]) return;
    try {
      self.state.msg = '';
      self.state.msgKind = '';
      if (act === 'open-auth') {
        self.captureCheckoutDraft();
        self.openAuthModal();
        return;
      }
      if (act === 'prompt-email') {
        self.state.emailPromptSkipped = false;
        self.maybePromptForEmail();
        self.render();
        return;
      }
      if (act === 'close-auth') {
        if (self.state.authModal && self.state.authModal.step === 'email') {
          self.state.emailPromptSkipped = true;
        }
        self.closeAuthModal();
        return;
      }
      if (act === 'view-orders') {
        self.captureCheckoutDraft();
        if (!self.isLoggedIn()) {
          self.openAuthModal();
          return;
        }
        self.state.busy = true;
        self.render();
        try {
          await self.refreshOrders();
        } catch (_e) {
          self.state.msg = 'Could not refresh your orders. Please sign in again.';
          self.state.customerToken = '';
          self.state.customer = null;
          self.state.orders = [];
        } finally {
          self.state.busy = false;
        }
        self.state.view = 'account';
        self.state.selected = null;
        self.render();
        return;
      }
      if (act === 'sign-out') {
        try {
          localStorage.removeItem(portalSessionKey(self.slug));
        } catch (_e) {}
        self.state.customerToken = '';
        self.state.customer = null;
        self.state.orders = [];
        if (self.state.view === 'account') self.state.view = 'shop';
        self.state.msg = 'Signed out.';
        self.render();
        return;
      }
      if (act === 'auth-send') {
        if (self.state.authModal && self.state.authModal.busy) return;
        if (self.resendWait() > 0) return; // one code per 60 s
        self.captureAuthDraft();
        var am = self.state.authModal;
        am.err = '';
        am.info = '';
        am.busy = true;
        self.render();
        try {
          await api('/api/order/portal-auth', {
            method: 'POST',
            body: { action: 'send_code', slug: self.slug, phone: am.phone }
          });
          am.step = 'code';
          am.code = '';
          am.sentAt = Date.now();
          am.info = 'Code sent — enter it below and you’ll be signed in.';
        } catch (e) {
          var ra = e && e.data && e.data.retry_after;
          if (e && e.data && e.data.error === 'resend_too_soon') {
            am.step = 'code';
            am.sentAt = Date.now() - (RESEND_SECONDS - (Number(ra) || RESEND_SECONDS)) * 1000;
            am.info = 'A code was just sent — check your texts.';
          } else {
            am.err = self.friendlyAuthError((e && e.message) || e);
          }
        } finally {
          am.busy = false;
        }
        self.render();
        self.tickResend();
        return;
      }
      if (act === 'auth-verify') {
        if (self.state.authModal && self.state.authModal.busy) return;
        self.captureAuthDraft();
        var am2 = self.state.authModal;
        am2.err = '';
        am2.info = '';
        am2.busy = true;
        self.render();
        try {
          var out = await api('/api/order/portal-auth', {
            method: 'POST',
            body: {
              action: 'verify_code',
              slug: self.slug,
              phone: am2.phone,
              code: am2.code
            }
          });
          try {
            localStorage.setItem(portalSessionKey(self.slug), out.token);
          } catch (_e) {}
          self.state.customerToken = out.token;
          if (out.customer) self.state.customer = out.customer;
          await self.refreshOrders();
          self.prefillCheckoutFromCustomer();
          am2.busy = false;
          self.state.view = 'account';
          self.state.selected = null;
          if (out.needs_email || self.customerNeedsEmail()) {
            am2.open = true;
            am2.step = 'email';
            am2.email = (self.state.checkoutDraft && self.state.checkoutDraft.email) || '';
            am2.err = '';
            am2.info = '';
            self.state.msg = 'Signed in — add your email so we can reach you without SMS.';
          } else {
            am2.open = false;
            var greetMsg = firstName(self.customerDisplayName());
            self.state.msg = greetMsg ? 'Welcome, ' + greetMsg + '.' : 'Signed in.';
          }
        } catch (e) {
          am2.err = self.friendlyAuthError((e && e.message) || e);
          am2.busy = false;
        }
        self.render();
        return;
      }
      if (act === 'auth-save-email') {
        if (self.state.authModal && self.state.authModal.busy) return;
        self.captureAuthDraft();
        var amE = self.state.authModal;
        amE.err = '';
        amE.info = '';
        var emailVal = String(amE.email || '').trim();
        if (!emailVal || emailVal.indexOf('@') < 0) {
          amE.err = 'Enter a valid email address.';
          self.render();
          return;
        }
        amE.busy = true;
        self.render();
        try {
          var saved = await api('/api/order/portal-auth', {
            method: 'POST',
            body: {
              action: 'save_email',
              slug: self.slug,
              token: self.state.customerToken,
              email: emailVal
            }
          });
          if (saved.customer) self.state.customer = saved.customer;
          else if (self.state.customer) {
            self.state.customer.email = emailVal;
            self.state.customer.needs_email = false;
          }
          self.prefillCheckoutFromCustomer();
          self.state.emailPromptSkipped = false;
          amE.open = false;
          amE.busy = false;
          self.state.msg = 'Thanks — we’ll use your email for updates and reminders.';
        } catch (e) {
          amE.err = self.friendlyAuthError((e && e.message) || e);
          amE.busy = false;
        }
        self.render();
        return;
      }
      if (act === 'auth-skip-email') {
        self.state.emailPromptSkipped = true;
        if (self.state.authModal) {
          self.state.authModal.open = false;
          self.state.authModal.busy = false;
        }
        self.state.msg = 'You can add your email anytime from Your orders.';
        self.render();
        return;
      }
      if (act === 'edit-order') {
        if (!self.isLoggedIn()) {
          self.openAuthModal();
          return;
        }
        var editOrderId = el.getAttribute('data-order-id');
        self.state.busy = true;
        self.render();
        try {
          var link = await api('/api/order/portal-auth', {
            method: 'POST',
            body: {
              action: 'order_portal_link',
              slug: self.slug,
              token: self.state.customerToken,
              order_id: editOrderId
            }
          });
          if (link.portal_url) {
            window.location.href = link.portal_url;
            return;
          }
          throw new Error('Could not open order editor');
        } catch (e) {
          self.state.busy = false;
          self.state.msg = (e && e.message) || String(e);
          self.render();
        }
        return;
      }
      if (act === 'reorder') {
        if (!self.isLoggedIn()) {
          self.openAuthModal();
          return;
        }
        var orderId = el.getAttribute('data-order-id');
        // Switch to shop immediately so the cart column is visible while we fill it.
        self.state.view = 'shop';
        self.state.selected = null;
        self.state.mobileShowCart = true;
        self.state.busy = true;
        self.state.msg = 'Adding previous order to your cart…';
        self.render();
        try {
          var re = await api('/api/order/portal-auth', {
            method: 'POST',
            body: {
              action: 'reorder',
              slug: self.slug,
              token: self.state.customerToken,
              order_id: orderId
            }
          });
          if (re.cart_id) {
            self.state.cartId = re.cart_id;
            localStorage.setItem(cartKey(self.slug), re.cart_id);
          }
          if (re.cart && re.items) {
            self.applyPacked(re);
          } else if (re.cart_id) {
            await self.refreshCart();
          }
          var added = (re.added || []).length;
          var pick = (re.skipped || []).filter(function (x) { return x.reason === 'choose_piece'; });
          var skipped = (re.skipped || []).length - pick.length;
          self.state.msg =
            'Added ' +
            added +
            ' item' +
            (added === 1 ? '' : 's') +
            ' to your cart' +
            (skipped ? ' (' + skipped + ' unavailable skipped)' : '') +
            '. Review weights, then checkout.' +
            (pick.length
              ? ' Choose your ' + pick.map(function (x) { return x.name; }).join(', ') + ' from what is in stock.'
              : '');
        } catch (e) {
          self.state.msg = self.friendlyAuthError((e && e.message) || e);
          self.state.msgKind = 'error';
        } finally {
          self.state.busy = false;
          if (!self.state.msgKind) self.state.msgKind = 'ok';
        }
        self.render();
        try {
          var asideR = document.getElementById('oe-aside');
          if (asideR) asideR.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (_e) {}
        return;
      }
      if (act === 'toggle-notes') {
        self.captureFastDrafts();
        var nid = el.getAttribute('data-id');
        self.state.notesOpen[nid] = !self.state.notesOpen[nid];
        self.render();
        return;
      }
      if (act === 'toggle-options') {
        self.captureFastDrafts();
        var oid = el.getAttribute('data-id');
        self.state.optionsOpen[oid] = !self.state.optionsOpen[oid];
        self.render();
        return;
      }
      if (act === 'cat') {
        self.captureCheckoutDraft();
        self.captureFastDrafts();
        self.state.activeCategoryId = el.getAttribute('data-cat') || '';
        self.state.search = '';
        self.state.view = 'shop';
        self.state.selected = null;
        self.render();
        return;
      }
      if (act === 'open-cart' || act === 'toggle-cart') {
        self.captureCheckoutDraft();
        await self.refreshCart();
        self.state.mobileShowCart = !self.state.mobileShowCart;
        try {
          var aside = document.getElementById('oe-aside');
          if (aside) aside.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (_e) {}
        self.render();
        return;
      }
      if (act === 'view-list') {
        self.captureCheckoutDraft();
        self.state.listMode = true;
        try { localStorage.setItem('lp.order.listMode.' + self.slug, '1'); } catch (_e) {}
        self.render();
        return;
      }
      if (act === 'view-grid') {
        self.captureCheckoutDraft();
        self.state.listMode = false;
        try { localStorage.setItem('lp.order.listMode.' + self.slug, '0'); } catch (_e) {}
        self.render();
        return;
      }
      if (act === 'info-tab') {
        self.captureCheckoutDraft();
        try { self.captureFastDrafts(); } catch (_e) {}
        self.state.infoTab = Number(el.getAttribute('data-tab')) || 0;
        self.state.view = self.activeInfoTab() ? 'info' : 'shop';
        self.state.selected = null;
        self.render();
        try {
          var nav = self.root.querySelector('.lp-oe-client-nav');
          if (nav && nav.getBoundingClientRect().top < 0) nav.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (_e) {}
        return;
      }
      if (act === 'specials-tab') {
        self.captureCheckoutDraft();
        try { self.captureFastDrafts(); } catch (_e) {}
        self.state.view = self.specialProducts().length ? 'specials' : 'shop';
        self.state.selected = null;
        self.render();
        try {
          var navS = self.root.querySelector('.lp-oe-client-nav');
          if (navS && navS.getBoundingClientRect().top < 0) navS.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (_e) {}
        return;
      }
      if (act === 'goto-product') {
        self.gotoProduct(el.getAttribute('data-product'));
        return;
      }
      if (act === 'back-shop') {
        self.captureCheckoutDraft();
        self.state.view = 'shop';
        self.state.selected = null;
        self.render();
        return;
      }
      if (act === 'to-checkout') {
        self.captureCheckoutDraft();
        await self.refreshCart();
        try {
          var aside2 = document.getElementById('oe-aside');
          if (aside2) aside2.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } catch (_e) {}
        self.render();
        return;
      }
      if (act === 'qty-inc' || act === 'qty-dec') {
        var id = el.getAttribute('data-id');
        var item = (self.state.items || []).find(function (it) {
          return it.id === id;
        });
        if (!item) return;
        var prevQty = Number(item.quantity) || 1;
        var nextQty = act === 'qty-inc' ? prevQty + 1 : prevQty - 1;
        if (nextQty <= 0) {
          self.state.items = (self.state.items || []).filter(function (it) {
            return it.id !== id;
          });
          self.bumpCartTotalsOptimistic();
          self.refreshCartChrome();
          try {
            await self.removeLine(id);
          } catch (_eRm) {
            await self.refreshCart();
            self.refreshCartChrome();
          }
          return;
        }
        item.quantity = nextQty;
        item._optimistic = true;
        self.bumpCartTotalsOptimistic();
        self.refreshCartChrome();
        try {
          await self.setQty(id, nextQty);
          self.refreshCartChrome();
        } catch (_eQty) {
          await self.refreshCart();
          self.refreshCartChrome();
        }
        return;
      }
      if (act === 'remove') {
        var rid = el.getAttribute('data-id');
        var backupItems = (self.state.items || []).slice();
        self.state.items = backupItems.filter(function (it) {
          return it.id !== rid;
        });
        self.bumpCartTotalsOptimistic();
        self.refreshCartChrome();
        try {
          await self.removeLine(rid);
          self.refreshCartChrome();
        } catch (_eRm2) {
          self.state.items = backupItems;
          self.bumpCartTotalsOptimistic();
          await self.refreshCart();
          self.refreshCartChrome();
        }
        return;
      }
      if (act === 'add-piece') {
        var pieceProductId = el.getAttribute('data-id');
        var pieceId = el.getAttribute('data-piece');
        var inDetail = el.getAttribute('data-where') === 'detail';
        var pieceProduct = (self.state.catalogue.products || []).find(function (p) { return p.id === pieceProductId; });
        if (!pieceProduct) return;
        var pieceRow = inDetail ? null : el.closest('[data-fast-row]');
        if (!inDetail) self.captureFastDrafts();
        var pieceAnswers = inDetail ? self.collectAnswers(self.root) : self.fastRowAnswers(pieceRow, pieceProductId);
        if (missingRequiredQuestions(pieceProduct.questions || [], pieceAnswers).length) {
          if (!inDetail) self.state.optionsOpen[pieceProductId] = true;
          self.state.msg = 'Choose required options for ' + (pieceProduct.name || 'this item') + ' first.';
          self.render();
          return;
        }
        var pieceDraft = self.state.fastDrafts[pieceProductId] || {};
        var pieceNotesEl = inDetail ? $('#oe-notes', self.root) : pieceRow && pieceRow.querySelector('[data-fast-notes]');
        var pieceNotes = (pieceNotesEl && pieceNotesEl.value) || pieceDraft.notes || null;
        el.disabled = true;
        self.state.busy = true;
        try {
          await self.ensureCart();
          var outPiece = await api('/api/order/cart', {
            method: 'POST',
            body: {
              action: 'add_item',
              slug: self.slug,
              cart_id: self.state.cartId,
              product_id: pieceProductId,
              stock_piece_id: pieceId,
              notes: pieceNotes,
              answers: pieceAnswers
            }
          });
          self.applyPacked(outPiece);
          self.state.fastDrafts[pieceProductId] = { qty: '1', kg: '', notes: '', answers: {} };
          self.state.notesOpen[pieceProductId] = false;
          self.state.optionsOpen[pieceProductId] = false;
          if (inDetail) { self.state.view = 'shop'; self.state.selected = null; }
          self.state.busy = false;
          self.flashMsg('Added to cart', 'ok');
          self.render();
        } catch (pieceErr) {
          self.state.busy = false;
          var pieceCode = (pieceErr && pieceErr.data && pieceErr.data.error) || (pieceErr && pieceErr.message);
          if (pieceCode === 'piece_unavailable' || pieceCode === 'piece_in_cart' || pieceCode === 'choose_piece') {
            await self.reloadStock();
            self.flashMsg('Sorry \u2014 that one has just gone. Here is what is left.', 'error');
          } else {
            self.flashMsg(pieceCode || 'Could not add to cart', 'error');
          }
          self.render();
        }
        return;
      }
      if (act === 'add-inline') {
        self.captureFastDrafts();
        var row = el.closest('[data-fast-row]');
        var productId = el.getAttribute('data-id');
        var product = (self.state.catalogue.products || []).find(function (p) {
          return p.id === productId;
        });
        var answers = self.fastRowAnswers(row, productId);
        var addLabel = fastAddButtonLabel(product.questions || [], answers, false);
        if (product && (addLabel === 'Choose Options' || missingRequiredQuestions(product.questions || [], answers).length)) {
          self.state.optionsOpen[productId] = true;
          self.state.msg = 'Choose required options for ' + (product.name || 'this item') + '.';
          self.render();
          return;
        }
        var draft = self.state.fastDrafts[productId] || {};
        var qtyVal = self.needsWeight(product)
          ? 1
          : Number((row && row.querySelector('[data-fast-qty]') || {}).value || draft.qty || 1);
        var kgEl = row && row.querySelector('[data-fast-kg]');
        var kgVal = kgEl && kgEl.value !== '' ? Number(kgEl.value) : (draft.kg !== '' && draft.kg != null ? Number(draft.kg) : null);
        if (product && self.needsWeight(product) && (kgVal == null || !isFinite(kgVal) || kgVal <= 0)) {
          self.state.msg = 'Enter an approximate weight in kg for ' + (product.name || 'this item') + '.';
          self.render();
          return;
        }
        var minKgInline = product && self.minimumWeightKg(product);
        if (product && self.needsWeight(product) && minKgInline != null && kgVal + 0.0001 < minKgInline) {
          self.state.msg =
            'Minimum weight for ' +
            (product.name || 'this item') +
            ' is ' +
            minKgInline +
            ' kg.';
          self.render();
          return;
        }
        var notesEl = row && row.querySelector('[data-fast-notes]');
        var notesVal = (notesEl && notesEl.value) || draft.notes || null;
        var addPayload = {
          quantity: qtyVal,
          requested_weight_kg: kgVal,
          notes: notesVal || null,
          answers: answers
        };
        self.optimisticAddProduct(product, addPayload);
        self.flashMsg('', '');
        self.refreshCartChrome();
        el.disabled = true;
        (async function () {
          try {
            await self.ensureCart();
            var outInline = await api('/api/order/cart', {
              method: 'POST',
              body: {
                action: 'add_item',
                slug: self.slug,
                cart_id: self.state.cartId,
                product_id: productId,
                quantity: qtyVal,
                requested_weight_kg: kgVal,
                notes: notesVal || null,
                answers: answers
              }
            });
            self.applyPacked(outInline);
            self.state.fastDrafts[productId] = { qty: '1', kg: '', notes: '', answers: {} };
            self.state.notesOpen[productId] = false;
            self.state.optionsOpen[productId] = false;
            self.flashMsg('Added to cart', 'ok');
          } catch (addErr) {
            await self.refreshCart();
            var errCode = (addErr && addErr.data && addErr.data.error) || (addErr && addErr.message);
            if (errCode === 'required_options_missing') {
              self.state.optionsOpen[productId] = true;
              self.flashMsg('Choose required options for ' + (product.name || 'this item') + '.', 'error');
              self.render();
              return;
            }
            self.flashMsg(errCode || 'Could not add to cart', 'error');
          } finally {
            el.disabled = false;
            self.refreshCartChrome();
            self.updateFastAddButtons();
          }
        })();
        return;
      }
      if (act === 'add-product') {
        var answers = self.collectAnswers(self.root);
        var kgEl = $('#oe-kg', self.root);
        var qtyEl = $('#oe-qty', self.root);
        var productId = el.getAttribute('data-id');
        var product = (self.state.catalogue.products || []).find(function (p) {
          return p.id === productId;
        });
        if (product && missingRequiredQuestions(product.questions || [], answers).length) {
          self.state.msg = 'Choose required options for ' + (product.name || 'this item') + '.';
          self.render();
          return;
        }
        var qtyVal = product && self.needsWeight(product) ? 1 : Number((qtyEl || {}).value || 1);
        var kgVal = kgEl && kgEl.value ? Number(kgEl.value) : null;
        var notesVal = (($('#oe-notes', self.root) || {}).value) || null;
        if (product && self.needsWeight(product) && (kgVal == null || !isFinite(kgVal) || kgVal <= 0)) {
          self.state.msg = 'Enter an approximate weight in kg.';
          self.render();
          return;
        }
        var minKgDetail = product && self.minimumWeightKg(product);
        if (product && self.needsWeight(product) && minKgDetail != null && kgVal + 0.0001 < minKgDetail) {
          self.state.msg = 'Minimum weight is ' + minKgDetail + ' kg for this item.';
          self.render();
          return;
        }
        self.optimisticAddProduct(product, {
          quantity: qtyVal,
          requested_weight_kg: kgVal,
          notes: notesVal,
          answers: answers
        });
        self.state.view = 'shop';
        self.state.selected = null;
        self.flashMsg('', '');
        self.mountShopMain();
        self.refreshCartChrome();
        el.disabled = true;
        (async function () {
          try {
            await self.ensureCart();
            var out = await api('/api/order/cart', {
              method: 'POST',
              body: {
                action: 'add_item',
                slug: self.slug,
                cart_id: self.state.cartId,
                product_id: productId,
                quantity: qtyVal,
                requested_weight_kg: kgVal,
                notes: notesVal,
                answers: answers
              }
            });
            self.applyPacked(out);
            self.flashMsg('Added to cart', 'ok');
          } catch (addProdErr) {
            await self.refreshCart();
            var prodErrCode = (addProdErr && addProdErr.data && addProdErr.data.error) || (addProdErr && addProdErr.message);
            if (prodErrCode === 'required_options_missing') {
              self.flashMsg('Choose required options for ' + (product.name || 'this item') + '.', 'error');
              self.render();
              return;
            }
            self.flashMsg(prodErrCode || 'Could not add to cart', 'error');
          } finally {
            el.disabled = false;
            self.refreshCartChrome();
          }
        })();
        return;
      }
      if (act === 'confirm') {
        self.captureCheckoutDraft();
        var draft = self.state.checkoutDraft || {};
        var firstName = displayFullNameClient(String(draft.firstName || '').trim());
        var lastName = displayFullNameClient(String(draft.lastName || '').trim());
        if (draft.firstName == null && draft.lastName == null) {
          var sp = splitNameClient(displayFullNameClient(draft.name) || draft.name);
          firstName = sp.first;
          lastName = sp.last;
        }
        if (!firstName || !lastName) {
          self.state.msg = 'Please enter your first and last name.';
          self.render();
          return;
        }
        var name = firstName + ' ' + lastName;
        draft.name = name;
        var phone = draft.phone;
        var email = draft.email;
        var notes = draft.notes;
        var slots = self.state.pickupSlots || [];
        var pickup_date = draft.date;
        var pickup_slot_id = draft.slotId || null;
        var pickup_window_start = null;
        var pickup_window_end = null;
        if (slots.length) {
          var slot = slots.find(function (s) {
            return s.id === pickup_slot_id;
          });
          if (!slot) {
            self.state.msg = 'Please choose a pickup window.';
            self.render();
            return;
          }
          pickup_date = slot.date;
          pickup_window_start = slot.window_start;
          pickup_window_end = slot.window_end;
        }
        if (!name || !pickup_date) {
          self.state.msg = 'Name and pickup date are required.';
          self.render();
          return;
        }
        self.state.busy = true;
        self.render();
        try {
          var out = await api('/api/order/cart', {
            method: 'POST',
            body: {
              action: 'checkout',
              slug: self.slug,
              cart_id: self.state.cartId,
              customer_name: name,
              customer_phone: phone,
              customer_email: email,
              pickup_date: pickup_date,
              pickup_slot_id: pickup_slot_id,
              pickup_window_start: pickup_window_start,
              pickup_window_end: pickup_window_end,
              customer_notes: notes || null,
              fulfilment_type: 'pickup'
            }
          });
          localStorage.removeItem(cartKey(self.slug));
          self.state.cartId = '';
          self.state.checkoutDraft = { name: '', phone: '', email: '', date: '', slotId: '', notes: '' };
          // Always land on order confirmation (portal) — customer presses Pay when ready.
          if (out.portal_url) {
            window.location = out.portal_url;
            return;
          }
          self.root.innerHTML =
            '<div class="lp-oe-empty"><h3>Order confirmed</h3><p>' +
            esc(out.order && out.order.order_number) +
            '</p></div>';
        } catch (e) {
          var msg = (e && e.message) || 'Something went wrong';
          if (msg === 'pickup_too_soon') {
            msg =
              'That pickup date is too soon' +
              (e.data && e.data.earliest_pickup_date
                ? ' — earliest is ' + e.data.earliest_pickup_date
                : '') +
              '.';
            if (e.data && e.data.earliest_pickup_date) self.state.earliest = e.data.earliest_pickup_date;
          } else if (msg === 'pickup_slot_required') {
            msg = 'Please choose a pickup window from the list.';
            if (e.data && e.data.pickup_slots) self.state.pickupSlots = e.data.pickup_slots;
          } else if (msg === 'date_at_capacity') {
            msg = 'That pickup day is full — please choose another.';
          } else if (msg === 'window_at_capacity') {
            msg = 'That pickup time is full — please choose another.';
          } else if (msg === 'piece_taken' || msg === 'choose_piece') {
            msg =
              'Sorry \u2014 ' +
              (e.data && e.data.product_name ? e.data.product_name + ' you chose' : 'one of the items you chose') +
              ' has just been taken. Remove it from your order and choose another.';
            await self.reloadStock();
          }
          self.state.msg = msg;
          self.state.busy = false;
          self.render();
          return;
        } finally {
          self.state.busy = false;
        }
      }
    } catch (e) {
      self.state.busy = false;
      self.state.msg = (e && e.message) || 'Something went wrong';
      if (self.state.view === 'checkout') self.captureCheckoutDraft();
      self.render();
    }
  };

  function ensureStyles() {
    if (document.getElementById('lp-oe-storefront-css')) return;
    var st = document.createElement('style');
    st.id = 'lp-oe-storefront-css';
    st.textContent = [
      '.lp-oe{--oe-accent:var(--lp-oe-accent,var(--hivis,var(--accent,var(--pipe,#1f7a63))));--oe-card:var(--lp-oe-card,var(--card,var(--paper,#fffcf7)));--oe-line:var(--lp-oe-line,var(--line,#e4e0d8));--oe-ink:var(--lp-oe-ink,var(--ink,#1c241e));--oe-muted:var(--lp-oe-muted,var(--muted,#667066));--oe-btn:var(--lp-oe-btn-bg,var(--oe-accent));--oe-btn-text:var(--lp-oe-btn-text,#fff);--oe-radius:var(--lp-oe-radius,14px);--oe-pad:var(--lp-oe-pad,16px);--oe-maxw:var(--lp-oe-maxw,1440px);--accent:var(--oe-accent);--card:var(--oe-card);--line:var(--oe-line);--ink:var(--oe-ink);--muted:var(--oe-muted);color:var(--oe-ink);font:400 14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;max-width:var(--oe-maxw);margin:0 auto;padding:var(--oe-pad);box-sizing:border-box;background:var(--lp-oe-page-bg,transparent)}',
      '.lp-oe *,.lp-oe *::before,.lp-oe *::after{box-sizing:border-box}',
      '.lp-oe-ey{margin:0 0 6px;font-size:13px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--oe-accent)}',
      '.lp-oe-brand{font-size:clamp(32px,4.4vw,52px);margin:10px 0 0;font-weight:650;letter-spacing:-.02em;line-height:1.15}',
      '.lp-oe-sub{margin:13px 0 0;color:var(--oe-muted);font-size:18px;font-weight:500;line-height:1.45;max-width:62ch}',
      '.lp-oe-head{display:flex;flex-wrap:wrap;gap:14px 18px;align-items:flex-start;justify-content:space-between;margin:0 0 18px}',
      '.lp-oe-head-compact{justify-content:flex-end;margin:0 0 12px}',
      '.lp-oe-embedded{padding-top:4px}',
      '.lp-oe-head-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}',
      '.lp-oe-client-nav{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:0 0 14px;padding:8px;border:1px solid var(--oe-line);border-radius:14px;background:color-mix(in srgb,var(--oe-accent) 6%,var(--oe-card))}',
      '.lp-oe-client-tab{appearance:none;border:1px solid transparent;background:transparent;color:var(--oe-muted);font:650 13px/1 system-ui,sans-serif;padding:10px 14px;border-radius:10px;cursor:pointer}',
      '.lp-oe-client-tab:hover{color:var(--oe-accent);background:color-mix(in srgb,var(--oe-accent) 8%,transparent)}',
      '.lp-oe-client-tab.on{color:var(--oe-accent);border-color:color-mix(in srgb,var(--oe-accent) 30%,var(--oe-line));background:var(--oe-card);box-shadow:0 4px 12px rgba(28,36,30,.05)}',
      '.lp-oe-info{display:grid;gap:22px;margin:4px 0 8px}',
      '.lp-oe-info-ey,.lp-oe-info-gey{margin:0 0 6px;font:700 12px/1.3 system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--oe-accent)}',
      '.lp-oe-info-head h3{margin:0;font-size:clamp(24px,3vw,34px);line-height:1.15;letter-spacing:-.01em;color:var(--oe-ink)}',
      '.lp-oe-info-intro,.lp-oe-info-text,.lp-oe-info-note,.lp-oe-info-foot{color:var(--oe-muted);font-size:15px;line-height:1.6}',
      '.lp-oe-info-intro p,.lp-oe-info-text p,.lp-oe-info-note p,.lp-oe-info-foot p{margin:10px 0 0}',
      '.lp-oe-info-hours{border:1px solid color-mix(in srgb,var(--oe-line) 45%,transparent);border-radius:var(--oe-radius);background:var(--oe-card);padding:16px 18px}',
      '.lp-oe-info-hours h4,.lp-oe-info-group h4{margin:0 0 10px;font-size:18px;line-height:1.25;color:var(--oe-ink)}',
      '.lp-oe-info-hours dl{margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));column-gap:28px}',
      '.lp-oe-info-hr{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-bottom:1px dashed color-mix(in srgb,var(--oe-line) 30%,transparent)}',
      '.lp-oe-info-hr dt{font-weight:600;color:var(--oe-ink)}',
      '.lp-oe-info-hr dd{margin:0;color:var(--oe-ink);text-align:right;white-space:nowrap}',
      '.lp-oe-info-hr.is-closed dd{color:var(--oe-muted);font-style:italic}',
      '.lp-oe-info-groups{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:16px}',
      '.lp-oe-info-group{border:1px solid color-mix(in srgb,var(--oe-line) 45%,transparent);border-radius:var(--oe-radius);background:var(--oe-card);padding:18px}',
      '.lp-oe-info-text p:first-child{margin-top:0}',
      '.lp-oe-info-items{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:6px}',
      '.lp-oe-info-item{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;color:var(--oe-ink);background:color-mix(in srgb,var(--oe-accent) 4%,transparent);border:1px solid color-mix(in srgb,var(--oe-line) 22%,transparent);border-radius:10px;padding:10px 12px;cursor:pointer;transition:border-color .15s,background .15s}',
      'button.lp-oe-info-item:hover,button.lp-oe-info-item:focus-visible{border-color:var(--oe-accent);background:color-mix(in srgb,var(--oe-accent) 10%,transparent)}',
      '.lp-oe-info-item.is-plain{cursor:default;background:none}',
      '.lp-oe-info-il{font-weight:600;flex:1 1 auto;min-width:0}',
      '.lp-oe-info-id{color:var(--oe-muted);white-space:nowrap}',
      '.lp-oe-info-go{flex:0 0 auto;font:700 12px/1 system-ui,sans-serif;color:var(--oe-accent);letter-spacing:.02em}',
      '.lp-oe-info-back{margin:0}',
      '.lp-oe-linked{outline:2px solid var(--oe-accent);outline-offset:3px;border-radius:var(--oe-radius);animation:lpOeLinked 2.4s ease}',
      '@keyframes lpOeLinked{0%,30%{background:color-mix(in srgb,var(--oe-accent) 14%,transparent)}100%{background:transparent}}',
      '@media (max-width:640px){.lp-oe-client-nav.has-info{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.lp-oe-client-nav.has-info .lp-oe-client-tab{flex:0 0 auto;white-space:nowrap}.lp-oe-info-item{flex-wrap:wrap;row-gap:2px}.lp-oe-info-id{white-space:normal;order:3;flex:1 0 100%;font-size:13px}}',
      '.lp-oe-client-greet{margin-left:auto;font:650 13px/1.2 system-ui,sans-serif;color:var(--oe-ink);padding:0 6px}',
      '.lp-oe-text-link{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;font-weight:700;color:var(--oe-accent);text-decoration:underline;text-underline-offset:2px;cursor:pointer}',
      '.lp-oe-portal{display:inline-flex;align-items:center;font:700 13px/1.2 system-ui,sans-serif;color:var(--oe-accent);text-decoration:underline;text-underline-offset:3px}',
      '.lp-oe-cart-btn,.lp-oe-primary,.lp-oe-card button,.lp-oe-link,.lp-oe-view-btn{appearance:none;border:1px solid var(--oe-btn);background:var(--oe-btn);color:var(--oe-btn-text);font:600 13px/1 system-ui,sans-serif;padding:10px 14px;border-radius:10px;cursor:pointer}',
      '.lp-oe-view-toggle{display:inline-flex;gap:6px;flex:none;position:relative;z-index:3}',
      '.lp-oe-view-btn{background:transparent;color:var(--oe-accent);border-color:var(--oe-line);padding:8px 12px;pointer-events:auto}',
      '.lp-oe-view-btn.on{background:color-mix(in srgb,var(--oe-accent) 12%,transparent);border-color:var(--oe-accent)}',
      '.lp-oe-link{background:transparent;color:var(--oe-accent);border-color:transparent;padding:0;margin:0 0 12px}',
      '.lp-oe-toolbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:0 0 14px;position:relative;z-index:2}',
      '.lp-oe-filters{display:flex;flex-wrap:wrap;gap:8px;margin:0;flex:1;min-width:0}',
      '.lp-oe-filters button{appearance:none;background:transparent;border:1px solid var(--oe-line);color:var(--oe-muted);border-radius:999px;padding:8px 12px;font:600 12.5px/1 system-ui,sans-serif;cursor:pointer;pointer-events:auto}',
      '.lp-oe-filters button.on{border-color:var(--oe-accent);color:var(--oe-accent);background:color-mix(in srgb,var(--oe-accent) 10%,transparent)}',
      '.lp-oe-layout{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:22px;align-items:start}',
      '@media(max-width:960px){.lp-oe-layout{grid-template-columns:1fr}.lp-oe-aside{position:static!important;max-height:none!important}.lp-oe-mobile-cart{display:inline-flex!important}}',
      '.lp-oe-main{min-width:0}',
      '.lp-oe-aside{position:sticky;top:16px;background:var(--oe-card);border:1px solid var(--oe-line);border-radius:var(--oe-radius);padding:16px;box-shadow:0 12px 28px rgba(28,36,30,.05);max-height:calc(100vh - 32px);overflow:auto}',
      '.lp-oe-aside h3{margin:0 0 10px;font-size:22px}',
      '.lp-oe-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:16px}',
      '.lp-oe-list{display:flex;flex-direction:column;gap:12px;padding:8px 4px 16px;margin:0}',
      '.lp-oe-list .lp-oe-card{display:grid;grid-template-columns:88px minmax(0,1fr) auto;gap:14px;align-items:center;padding:16px 18px}',
      '.lp-oe-list .lp-oe-card.no-img{grid-template-columns:minmax(0,1fr) auto}',
      '.lp-oe-card.no-img .lp-oe-body{padding-top:18px}',
      '.lp-oe-pack{margin:0 0 4px;font-size:13px;font-weight:700;color:var(--oe-accent);letter-spacing:.02em}',
      '.lp-oe-qty-prompt{margin:0 0 6px;color:var(--oe-muted);font-size:15px;font-weight:500;line-height:1.35}',
      '.lp-oe-field-hint{display:block;font-size:11px;font-weight:600;color:var(--oe-muted);margin:0 0 4px}',
      '.lp-oe-pack-note{margin:0;color:var(--oe-muted);font-size:14px;align-self:center}',
      '.lp-oe input[type=number]{-moz-appearance:textfield;appearance:textfield}',
      '.lp-oe input[type=number]::-webkit-outer-spin-button,.lp-oe input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}',
      '.lp-oe-stepper{display:inline-flex;align-items:stretch;border:1px solid var(--oe-line);border-radius:12px;overflow:hidden;background:var(--lp-oe-input-bg,#fff);min-height:44px}',
      '.lp-oe-stepper-btn{appearance:none;border:0;background:color-mix(in srgb,var(--oe-accent) 8%,var(--oe-card));color:var(--oe-ink);width:44px;min-width:44px;font:700 22px/1 system-ui,sans-serif;cursor:pointer;padding:0}',
      '.lp-oe-stepper-btn:hover{background:color-mix(in srgb,var(--oe-accent) 16%,var(--oe-card))}',
      '.lp-oe-stepper-btn:active{background:color-mix(in srgb,var(--oe-accent) 22%,var(--oe-card))}',
      '.lp-oe-stepper input{width:64px;border:0;border-left:1px solid var(--oe-line);border-right:1px solid var(--oe-line);border-radius:0;text-align:center;font:700 15px/1.2 system-ui,sans-serif;min-height:44px;padding:0 6px;background:transparent;color:var(--oe-ink)}',
      '.lp-oe-option-group{display:grid;gap:8px;margin:0 0 4px}',
      '.lp-oe-option-title{margin:0;font-size:12px;font-weight:700;color:var(--oe-muted);letter-spacing:.03em;text-transform:uppercase}',
      '.lp-oe-option-list{display:flex;flex-wrap:wrap;gap:8px}',
      '.lp-oe-option-chip{display:inline-flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid var(--oe-line);border-radius:12px;cursor:pointer;font:600 13px/1.2 system-ui,sans-serif;color:var(--oe-ink);background:#fff;user-select:none}',
      '.lp-oe-option-chip input{accent-color:var(--oe-accent);width:16px;height:16px;margin:0}',
      '.lp-oe-option-chip.on{border-color:var(--oe-accent);background:color-mix(in srgb,var(--oe-accent) 10%,var(--oe-card));color:var(--oe-accent)}',
      '.lp-oe-list .lp-oe-img{aspect-ratio:1;width:88px;border-radius:12px;margin:0;flex:none}',
      '.lp-oe-list .lp-oe-body{padding:0;min-width:0}',
      '.lp-oe-list .lp-oe-body h3{font-size:30px;margin:0 0 4px;line-height:1.2;letter-spacing:-.02em}',
      '.lp-oe-list .lp-oe-body p{margin:0;font-size:15px}',
      '.lp-oe-list .lp-oe-price{margin-top:6px;font-size:16px}',
      '.lp-oe-list .lp-oe-card button{width:auto;margin:0;padding:9px 14px;justify-self:end}',
      '.lp-oe-card{background:var(--oe-card);border:1px solid var(--oe-line);border-radius:var(--oe-radius);overflow:hidden;box-shadow:0 8px 22px rgba(28,36,30,.04);cursor:pointer}',
      '.lp-oe-img{aspect-ratio:4/3;background:#e8e2d6 center/cover no-repeat}',
      '.lp-oe-img.text{display:flex;align-items:center;justify-content:center;background:linear-gradient(145deg,#e8efe9,#f3ebe1)}',
      '.lp-oe-img.text span{font-size:48px;color:var(--oe-accent);opacity:.7}',
      '.lp-oe-body{padding:16px}',
      '.lp-oe-body h3{margin:0 0 8px;font-size:32px;line-height:1.2;letter-spacing:-.02em;font-weight:650}',
      '.lp-oe-body p,.lp-oe-desc{margin:0;color:var(--oe-muted);font-size:15px;line-height:1.45}',
      '.lp-oe-price{margin-top:10px;font-weight:700;color:var(--oe-accent);font-size:16px}',
      '.lp-oe-price.is-special{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}',
      '.lp-oe-name-row{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
      '.lp-oe-resend{margin:12px 0 0;text-align:center;font-size:13px}',
      '.lp-oe-resend .lp-oe-text-link:disabled{opacity:.55;cursor:default;text-decoration:none}',
      '.lp-oe-order-btns{display:flex;flex-direction:column;gap:8px;align-items:stretch;flex:0 0 auto}',
      '.lp-oe-order-btns button{white-space:nowrap}',
      '@media (max-width:420px){.lp-oe-name-row{grid-template-columns:1fr}}',
      '.lp-oe-special-badge{display:inline-block;padding:2px 8px;border-radius:999px;background:#b42318;color:#fff;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;line-height:1.5;align-self:center}',
      '.lp-oe-special-now{color:#b42318}',
      '.lp-oe-special-was{color:var(--oe-muted,#6b7280);font-weight:500;font-size:.88em}',
      '.lp-oe-special-save{color:#067647;font-weight:700;font-size:.85em}',
      '.lp-oe-special-ends{margin:4px 0 0;font-size:12px;color:var(--oe-muted,#6b7280)}',
      '.lp-oe-fast-row>.lp-oe-special-ends{padding:0 14px 10px}',
      '.lp-oe-client-tab.lp-oe-specials-tab:not(.on){color:#b42318}',
      '.lp-oe-card button{width:100%;margin-top:10px}',
      '.lp-oe-note{color:var(--oe-muted);font-size:13px;line-height:1.45;margin:14px 0 0}',
      '.lp-oe-empty{padding:28px 12px;text-align:center;color:var(--oe-muted)}',
      '.lp-oe-msg{background:color-mix(in srgb,var(--oe-accent) 10%,var(--oe-card));border:1px solid color-mix(in srgb,var(--oe-accent) 28%,var(--oe-line));color:var(--oe-ink);padding:10px 12px;border-radius:10px;margin:0 0 12px;font-size:13.5px;line-height:1.4}',
      '.lp-oe-msg.is-ok{background:color-mix(in srgb,var(--oe-accent) 12%,var(--oe-card));border-color:color-mix(in srgb,var(--oe-accent) 35%,var(--oe-line));color:var(--oe-ink)}',
      '.lp-oe-msg.is-error{background:color-mix(in srgb,#8a2f1d 8%,var(--oe-card));border-color:color-mix(in srgb,#8a2f1d 28%,var(--oe-line));color:#6e2416}',
      '.lp-oe-cutoff{margin:0 0 12px;padding:10px 12px;border-radius:10px;border:1px solid color-mix(in srgb,var(--oe-accent) 25%,var(--oe-line));background:color-mix(in srgb,var(--oe-accent) 7%,var(--oe-card));font-size:13px;line-height:1.45}',
      '.lp-oe-cutoff-rule{margin:0 0 6px;color:var(--oe-ink)}',
      '.lp-oe-cutoff-timer{margin:0;color:var(--oe-muted)}',
      '.lp-oe-cutoff-timer.is-soon{color:#b45309;border-top:1px dashed color-mix(in srgb,#d97706 35%,var(--oe-line));padding-top:8px;margin-top:8px}',
      '.lp-oe-cutoff-timer.is-locked{color:#b91c1c}',
      '.lp-oe-lock-countdown{margin:0 0 14px;padding:14px;border-radius:14px;border:1px solid color-mix(in srgb,var(--oe-accent) 30%,var(--oe-line));background:linear-gradient(165deg,color-mix(in srgb,var(--oe-accent) 12%,var(--oe-card)),var(--oe-card));box-shadow:0 8px 22px rgba(28,36,30,.05)}',
      '.lp-oe-lock-countdown.is-soon{border-color:color-mix(in srgb,#d97706 45%,var(--oe-line));background:linear-gradient(165deg,color-mix(in srgb,#d97706 10%,var(--oe-card)),var(--oe-card))}',
      '.lp-oe-lock-countdown.is-locked{border-color:color-mix(in srgb,#b91c1c 40%,var(--oe-line));background:linear-gradient(165deg,color-mix(in srgb,#b91c1c 8%,var(--oe-card)),var(--oe-card))}',
      '.lp-oe-lock-ey{margin:0 0 6px;font-size:10px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:var(--oe-accent)}',
      '.lp-oe-lock-title{margin:0 0 6px;font-size:17px;font-weight:700;line-height:1.25;color:var(--oe-ink)}',
      '.lp-oe-lock-intro{margin:0 0 10px;font-size:12.5px;line-height:1.45;color:var(--oe-muted)}',
      '.lp-oe-lock-timer{display:flex;flex-direction:column;gap:4px}',
      '.lp-oe-lock-val{font-size:22px;font-weight:700;letter-spacing:-.02em;color:var(--oe-ink)}',
      '.lp-oe-lock-countdown.is-soon .lp-oe-lock-val{color:#b45309}',
      '.lp-oe-lock-countdown.is-locked .lp-oe-lock-val{color:#b91c1c}',
      '.lp-oe-lock-meta{font-size:12px;color:var(--oe-muted)}',
      '.lp-oe-cart-disclaimer{margin-top:14px;padding:12px 14px;border-radius:12px;border:1px dashed color-mix(in srgb,var(--oe-accent) 28%,var(--oe-line));background:color-mix(in srgb,var(--oe-accent) 5%,var(--oe-card));font-size:12.5px;line-height:1.5;color:var(--oe-muted)}',
      '.lp-oe-cart-disclaimer p{margin:0 0 8px}',
      '.lp-oe-cart-disclaimer p:last-child{margin-bottom:0}',
      '.lp-oe-detail{background:var(--oe-card);border:1px solid var(--oe-line);border-radius:var(--oe-radius);padding:16px;margin:0 0 14px}',
      '.lp-oe-fields{display:grid;gap:10px;margin:14px 0}',
      '.lp-oe-fields-app{gap:12px}',
      '.lp-oe-field-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px;align-items:start}',
      '.lp-oe-field{display:grid;gap:5px;font-size:11.5px;font-weight:700;color:var(--oe-muted);letter-spacing:.02em;align-content:start}',
      '.lp-oe-field input,.lp-oe-field textarea,.lp-oe-field select,.lp-oe-fields input,.lp-oe-fields textarea,.lp-oe-fields select{width:100%;font:500 14px/1.35 system-ui,sans-serif;padding:10px 12px;border-radius:10px;border:1px solid var(--lp-oe-input-border,var(--oe-line));background:var(--lp-oe-input-bg,#fff);color:var(--oe-ink);min-height:42px}',
      '.lp-oe-field-notes{grid-column:1/-1}',
      '.lp-oe-notes-grow{min-height:42px;max-height:160px;resize:none;overflow-y:auto;line-height:1.4;field-sizing:content}',
      '.lp-oe-line{display:flex;justify-content:space-between;gap:14px;align-items:flex-start;padding:14px 0;border-bottom:1px solid var(--oe-line)}',
      '.lp-oe-line-main{flex:1;min-width:0}',
      '.lp-oe-line-meta{margin:4px 0 0;color:var(--oe-muted);font-size:13px}',
      '.lp-oe-line-actions{display:flex;flex-direction:column;align-items:flex-end;gap:8px;flex:none}',
      '.lp-oe-qty{display:inline-flex;align-items:center;border:1px solid var(--oe-line);border-radius:12px;overflow:hidden;background:#fff;min-height:44px}',
      '.lp-oe-qty-btn{appearance:none;border:0;background:color-mix(in srgb,var(--oe-accent) 8%,var(--oe-card));width:44px;height:44px;font:700 22px/1 system-ui,sans-serif;cursor:pointer;color:var(--oe-ink)}',
      '.lp-oe-qty-btn:hover{background:color-mix(in srgb,var(--oe-accent) 16%,var(--oe-card))}',
      '.lp-oe-qty-val{min-width:36px;text-align:center;font:700 16px/1 system-ui,sans-serif;padding:0 6px}',
      '.lp-oe-remove{appearance:none;border:1px solid #c45c26;background:transparent;color:#c45c26;font:600 12px/1 system-ui,sans-serif;padding:8px 12px;border-radius:999px;cursor:pointer}',
      '.lp-oe-summary{margin:14px 0;padding:14px;background:color-mix(in srgb,var(--oe-accent) 6%,#f7f3ec);border:1px solid var(--oe-line);border-radius:12px}',
      '.lp-oe-summary .row{display:flex;justify-content:space-between;gap:10px;margin:0 0 8px;font-size:14px}',
      '.lp-oe-summary .row.emph{font-weight:700;padding-top:8px;border-top:1px dashed var(--oe-line)}',
      '.lp-oe-account{margin:0 0 16px;padding:14px;border:1px solid var(--oe-line);border-radius:14px;background:linear-gradient(165deg,color-mix(in srgb,var(--oe-accent) 10%,var(--oe-card)),var(--oe-card));box-shadow:0 8px 20px rgba(28,36,30,.04)}',
      '.lp-oe-email-nudge{margin:0 0 14px;padding:12px 14px;border-radius:12px;border:1px dashed color-mix(in srgb,var(--oe-accent) 40%,var(--oe-line));background:color-mix(in srgb,var(--oe-accent) 8%,var(--oe-card))}',
      '.lp-oe-email-nudge p{margin:0 0 10px;font-size:13px;line-height:1.45;color:var(--oe-ink)}',
      '.lp-oe-email-nudge .lp-oe-primary{width:auto;padding:9px 14px;font-size:13px}',
      '.lp-oe-account-ey{margin:0 0 4px;font-size:10px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--oe-accent)}',
      '.lp-oe-account-name{margin:0 0 4px;font-size:15px;font-weight:700;letter-spacing:-.01em;color:var(--oe-ink)}',
      '.lp-oe-account-meta{margin:0 0 10px;font-size:12.5px;line-height:1.4;color:var(--oe-muted)}',
      '.lp-oe-account-actions{display:flex;flex-wrap:wrap;gap:8px}',
      '.lp-oe-account-btn{appearance:none;border:1px solid var(--oe-accent);background:var(--oe-accent);color:#fff;font:600 12.5px/1 system-ui,sans-serif;padding:9px 12px;border-radius:10px;cursor:pointer}',
      '.lp-oe-account-btn.ghost{background:transparent;color:var(--oe-accent)}',
      '.lp-oe-account-btn.on,.lp-oe-account-btn:hover{filter:brightness(1.05)}',
      '.lp-oe-orders{display:flex;flex-direction:column;gap:14px}',
      '.lp-oe-orders-head{margin:0 0 4px}',
      '.lp-oe-orders-title{margin:8px 0 6px;font-size:clamp(22px,3vw,28px);font-weight:650;letter-spacing:-.02em}',
      '.lp-oe-orders-sub{margin:0;color:var(--oe-muted);font-size:13.5px;line-height:1.45;max-width:52ch}',
      '.lp-oe-orders-empty{padding:28px 16px;text-align:center;border:1px dashed var(--oe-line);border-radius:14px;background:var(--oe-card);color:var(--oe-muted)}',
      '.lp-oe-orders-empty .lp-oe-primary{margin-top:14px}',
      '.lp-oe-order-card{background:var(--oe-card);border:1px solid var(--oe-line);border-radius:14px;padding:16px;box-shadow:0 8px 22px rgba(28,36,30,.04);animation:lpOeNotesIn .22s ease}',
      '.lp-oe-order-top{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:flex-start;margin:0 0 12px}',
      '.lp-oe-order-top h3{margin:0 0 4px;font-size:17px;letter-spacing:-.01em}',
      '.lp-oe-order-meta{margin:0;color:var(--oe-muted);font-size:13px}',
      '.lp-oe-reorder{width:auto!important;margin:0!important;padding:10px 14px!important}',
      '.lp-oe-order-lines{list-style:none;margin:0;padding:0;display:grid;gap:8px}',
      '.lp-oe-order-lines li{display:grid;gap:2px;padding:10px 12px;border-radius:10px;background:color-mix(in srgb,var(--oe-accent) 5%,#f7f3ec)}',
      '.lp-oe-order-line-name{font-weight:650;font-size:14px}',
      '.lp-oe-order-line-meta{font-size:12.5px;color:var(--oe-muted);line-height:1.35}',
      '.lp-oe-modal-backdrop{position:fixed;inset:0;z-index:10050;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(18,24,20,.48);backdrop-filter:blur(2px);animation:lpOeFadeIn .18s ease}',
      '.lp-oe-modal{position:relative;width:min(420px,100%);background:var(--oe-card);border:1px solid var(--oe-line);border-radius:18px;padding:22px 20px 18px;box-shadow:0 24px 60px rgba(18,24,20,.22);animation:lpOeModalIn .22s ease}',
      '.lp-oe-modal-close{position:absolute;top:10px;right:12px;appearance:none;border:0;background:transparent;font:700 22px/1 system-ui,sans-serif;color:var(--oe-muted);cursor:pointer;padding:6px}',
      '.lp-oe-modal-title{margin:0 0 6px;font-size:24px;font-weight:650;letter-spacing:-.02em}',
      '.lp-oe-modal-sub{margin:0 0 14px;color:var(--oe-muted);font-size:13.5px;line-height:1.45}',
      '.lp-oe-modal-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}',
      '.lp-oe-auth-info{margin:8px 0 0;font-size:13px;color:var(--oe-accent);font-weight:600}',
      '.lp-oe-auth-err{margin:8px 0 0;font-size:13px;color:#8a2f1d;font-weight:600}',
      '@keyframes lpOeFadeIn{from{opacity:0}to{opacity:1}}',
      '@keyframes lpOeModalIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}',
      '.lp-oe-mobile-cart{display:none}',
      '.lp-oe-primary:disabled,.lp-oe-cart-btn:disabled,.lp-oe-qty-btn:disabled,.lp-oe-remove:disabled{opacity:.55;cursor:not-allowed}',
      '.lp-oe-related ul{list-style:none;padding:0;display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 0}',
      '.lp-oe-related button{background:transparent;color:var(--oe-accent);border-color:var(--oe-line)}',
      '.lp-oe-fast{display:flex;flex-direction:column;gap:12px;padding:4px 0 12px}',
      '.lp-oe-fast-row{background:var(--oe-card);border:1px solid var(--oe-line);border-radius:var(--oe-radius);padding:12px 14px;box-shadow:0 8px 20px rgba(28,36,30,.04);transition:border-color .15s ease,box-shadow .15s ease}',
      '.lp-oe-fast-row.is-notes-open{border-color:color-mix(in srgb,var(--oe-accent) 35%,var(--oe-line));box-shadow:0 10px 24px rgba(28,36,30,.07)}',
      '.lp-oe-fast-main{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px 14px;align-items:center}',
      '.lp-oe-fast-main.no-img{grid-template-columns:minmax(0,1fr) auto}',
      '@media(max-width:720px){.lp-oe-fast-main{grid-template-columns:56px minmax(0,1fr);}.lp-oe-fast-main.no-img{grid-template-columns:1fr}.lp-oe-fast-controls{grid-column:1/-1;justify-content:flex-start}}',
      '.lp-oe-fast-img{width:64px;height:64px;border-radius:12px;background:#e8e2d6 center/cover no-repeat;flex:none}',
      '.lp-oe-fast-info{min-width:0}',
      '.lp-oe-fast-info h3{margin:0 0 4px;font-size:30px;line-height:1.2;letter-spacing:-.02em;font-weight:650}',
      '.lp-oe-fast-desc{margin:0;color:var(--oe-muted);font-size:14px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '.lp-oe-fast-info .lp-oe-price{margin-top:6px;font-size:15px}',
      '.lp-oe-fast-packchip{display:inline-flex;align-items:center;min-height:44px;padding:0 12px;border-radius:12px;border:1px dashed var(--oe-line);color:var(--oe-accent);font:700 12px/1 system-ui,sans-serif;letter-spacing:.02em}',
      '.lp-oe-fast-field .lp-oe-stepper{width:100%}',
      '.lp-oe-fast-field .lp-oe-stepper input{width:52px}',
      '.lp-oe-fast-controls{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;justify-content:flex-end}',
      '.lp-oe-fast-field{display:grid;gap:3px;font-size:10.5px;font-weight:700;color:var(--oe-muted);letter-spacing:.03em;text-transform:uppercase}',
      '.lp-oe-fast-notes-btn,.lp-oe-fast-add{appearance:none;min-height:44px;padding:0 16px;border-radius:12px;font:600 13px/1 system-ui,sans-serif;cursor:pointer}',
      '.lp-oe-fast-notes-btn{border:1px solid var(--oe-line);background:transparent;color:var(--oe-muted)}',
      '.lp-oe-fast-notes-btn.on{border-color:var(--oe-accent);color:var(--oe-accent);background:color-mix(in srgb,var(--oe-accent) 10%,transparent)}',
      '.lp-oe-fast-add{border:1px solid var(--oe-btn);background:var(--oe-btn);color:var(--oe-btn-text)}',
      '.lp-oe-fast-pieces{padding-top:2px}',
      '.lp-oe-pieces{margin:10px 0 0}',
      '.lp-oe-pieces-h{margin:0 0 8px;font-size:13px;color:var(--oe-muted)}',
      '.lp-oe-pieces-list{display:flex;flex-wrap:wrap;gap:8px}',
      '.lp-oe-piece{display:inline-flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:92px;padding:9px 12px;border:1px solid var(--oe-line);border-radius:10px;background:var(--oe-card);color:var(--oe-ink);font:inherit;cursor:pointer;text-align:left}',
      '.lp-oe-piece:hover,.lp-oe-piece:focus-visible{border-color:var(--oe-accent);outline:none;box-shadow:0 0 0 2px color-mix(in srgb,var(--oe-accent) 22%,transparent)}',
      '.lp-oe-piece:disabled{opacity:.55;cursor:default}',
      '.lp-oe-piece-w{font-weight:700;font-variant-numeric:tabular-nums}',
      '.lp-oe-piece-p{font-size:13px;color:var(--oe-muted);font-variant-numeric:tabular-nums}',
      '.lp-oe-soldout{display:inline-block;width:max-content;max-width:100%;justify-self:start;align-self:flex-start;margin:8px 0 0;padding:4px 10px;border:1px solid var(--oe-line);border-radius:999px;font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--oe-muted)}',
      '.lp-oe-line-warn{margin:4px 0 0;font-size:13px;color:#b91c1c}',
      '.lp-oe-range{margin:2px 0 0;font-size:12.5px;color:var(--oe-muted)}',
      '.lp-oe-fast-add.needs-options{background:transparent;color:var(--oe-accent);border-color:color-mix(in srgb,var(--oe-accent) 45%,var(--oe-line))}',
      '.lp-oe-primary.needs-options{background:transparent;color:var(--oe-accent);border-color:color-mix(in srgb,var(--oe-accent) 45%,var(--oe-line))}',
      '.lp-oe-fast-add:disabled{opacity:.55;cursor:not-allowed}',
      '.lp-oe-fast-extra{margin-top:12px;padding-top:12px;border-top:1px dashed var(--oe-line);display:grid;gap:10px;animation:lpOeNotesIn .18s ease}',
      '@keyframes lpOeNotesIn{from{opacity:0;transform:translateY(-4px)}to{opacity:1;transform:none}}',
      /* ---------- Editorial layout (sections.orderStorefront.layout = 'editorial') ---------- */
      '.lp-oe-ed{--oe-r:var(--lp-btn-radius,8px);font-family:var(--lp-font-body,inherit);padding-left:0;padding-right:0}',
      '.lp-oe-ed .lp-oe-layout{grid-template-columns:minmax(0,1.7fr) minmax(300px,1fr);gap:clamp(24px,4vw,48px)}',
      '.lp-oe-ed .lp-oe-aside{position:static;max-height:none;overflow:visible;background:none;border:0;box-shadow:none;padding:0;border-radius:0}',
      '.lp-oe-ed .lp-oe-client-nav{background:none;border:0;border-bottom:1px solid var(--oe-line);border-radius:0;padding:0;gap:26px;margin:0 0 20px}',
      '.lp-oe-ed .lp-oe-client-tab{border:0;border-bottom:2px solid transparent;border-radius:0;padding:12px 0;font:500 16px/1 var(--lp-font-body,inherit);color:var(--oe-muted);background:none;margin-bottom:-1px}',
      '.lp-oe-ed .lp-oe-client-tab.on{color:var(--oe-ink);border-bottom-color:var(--oe-ink);background:none}',
      '.lp-oe-ed .lp-oe-toolbar{display:grid;gap:14px;margin:0 0 6px}',
      '.lp-oe-ed .lp-oe-search{display:flex;align-items:center;gap:10px;border:1px solid var(--oe-line);border-radius:var(--oe-r);padding:0 14px;background:var(--lp-oe-input-bg,var(--oe-card));max-width:420px}',
      '.lp-oe-ed .lp-oe-search svg{width:18px;height:18px;fill:none;stroke:var(--oe-muted);stroke-width:2;flex:0 0 auto}',
      '.lp-oe-ed .lp-oe-search input{border:0;outline:0;background:none;font:400 15px/1 var(--lp-font-body,inherit);color:var(--oe-ink);padding:13px 0;width:100%;min-width:0}',
      '.lp-oe-ed .lp-oe-filters{gap:8px;margin:0}',
      '.lp-oe-ed .lp-oe-filters button{border-radius:var(--oe-r);padding:10px 18px;font:500 14px/1 var(--lp-font-body,inherit);color:var(--oe-ink);border-color:var(--oe-line);background:var(--oe-card)}',
      '.lp-oe-ed .lp-oe-filters button.on{background:var(--oe-btn)!important;border-color:var(--oe-btn)!important;color:var(--oe-btn-text)!important}',
      '.lp-oe-ed .lp-oe-cat-head{margin:26px 0 10px}',
      '.lp-oe-ed .lp-oe-cat-head h3{margin:0;font-family:var(--lp-font-head,inherit);font-weight:500;font-size:clamp(28px,3vw,38px);line-height:1.1;letter-spacing:-.01em;text-transform:none;color:var(--oe-ink)}',
      '.lp-oe-ed .lp-oe-cat-head p{margin:8px 0 0;color:var(--oe-muted);font-size:16px}',
      '.lp-oe-ed .lp-oe-fast{gap:0;padding:0}',
      '.lp-oe-ed .lp-oe-fast-row{background:none;border:0;border-top:1px solid var(--oe-line);border-radius:0;box-shadow:none;padding:16px 0}',
      '.lp-oe-ed .lp-oe-fast-row:last-child{border-bottom:1px solid var(--oe-line)}',
      '.lp-oe-ed .lp-oe-fast-row.is-notes-open{box-shadow:none}',
      '.lp-oe-ed .lp-oe-fast-main{gap:10px 18px}',
      '.lp-oe-ed .lp-oe-fast-img{border-radius:var(--oe-r)}',
      '.lp-oe-ed .lp-oe-fast-info h3{font-family:var(--lp-font-head,inherit);font-weight:500;font-size:21px;line-height:1.2;letter-spacing:-.005em;text-transform:none;margin:0 0 3px;color:var(--oe-ink)}',
      '.lp-oe-ed .lp-oe-fast-info{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:8px}',
      '.lp-oe-ed .lp-oe-fast-info h3,.lp-oe-ed .lp-oe-fast-info .lp-oe-fast-desc,.lp-oe-ed .lp-oe-fast-info .lp-oe-qty-prompt{flex:1 1 100%}',
      '.lp-oe-ed .lp-oe-pack,.lp-oe-ed .lp-oe-fast-info .lp-oe-price{margin:0;font-size:14.5px;font-weight:400;color:var(--oe-muted)}',
      '.lp-oe-ed .lp-oe-pack + .lp-oe-price::before{content:"\\00b7";margin-right:8px}',
      '.lp-oe-ed .lp-oe-fast-packchip{display:none}',
      '.lp-oe-ed .lp-oe-fast-controls{align-items:center;gap:12px}',
      '.lp-oe-ed .lp-oe-fast-field{font-size:0;gap:0}',
      '.lp-oe-ed .lp-oe-stepper{border-radius:var(--oe-r);border-color:var(--oe-line);overflow:hidden}',
      '.lp-oe-ed .lp-oe-stepper-btn{background:var(--oe-card);font-weight:400;width:40px;min-width:40px}',
      '.lp-oe-ed .lp-oe-fast-notes-btn{border:0;background:none;min-height:0;padding:4px 2px;color:var(--oe-muted);text-decoration:underline;text-underline-offset:3px;font:400 14px/1 var(--lp-font-body,inherit)}',
      '.lp-oe-ed .lp-oe-fast-notes-btn.on{color:var(--oe-ink);background:none}',
      '.lp-oe-ed .lp-oe-fast-add{border-radius:var(--oe-r);min-width:100px;font:500 15px/1 var(--lp-font-body,inherit)}',
      '.lp-oe-ed .lp-oe-fast-add:not(.needs-options)::after{content:" +";}',
      '.lp-oe-ed .lp-oe-note{font-size:13.5px}',
      '.lp-oe-ed .lp-oe-lock-countdown{border:0;border-radius:var(--oe-r);background:color-mix(in srgb,var(--oe-ink) 7%,var(--oe-card));padding:20px 22px;margin:0 0 16px}',
      '.lp-oe-ed .lp-oe-lock-ey{color:var(--oe-ink);font-family:var(--lp-font-label,inherit);letter-spacing:.18em;font-weight:500}',
      '.lp-oe-ed .lp-oe-lock-title{font-family:var(--lp-font-head,inherit);font-weight:500;font-size:24px}',
      '.lp-oe-ed .lp-oe-order-card{background:var(--oe-card);border:1px solid var(--oe-line);border-radius:var(--oe-r);padding:22px 22px 20px}',
      '.lp-oe-ed .lp-oe-order-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding-bottom:14px;border-bottom:1px solid var(--oe-line);margin-bottom:4px}',
      '.lp-oe-ed .lp-oe-order-head h3{margin:0;font-family:var(--lp-font-head,inherit);font-weight:500;font-size:30px;line-height:1.1;letter-spacing:-.01em}',
      '.lp-oe-ed .lp-oe-order-head span{color:var(--oe-muted);font-size:14px}',
      '.lp-oe-ed .lp-oe-line strong{font-family:var(--lp-font-head,inherit);font-weight:500;font-size:17px}',
      '.lp-oe-ed .lp-oe-line .lp-oe-price{color:var(--oe-ink);font-weight:600;margin-top:4px}',
      '.lp-oe-ed .lp-oe-qty{border-radius:var(--oe-r);border-color:var(--oe-line)}',
      '.lp-oe-ed .lp-oe-remove{border:0;background:none;color:var(--oe-muted);text-decoration:underline;text-underline-offset:3px;padding:2px;border-radius:0}',
      '.lp-oe-ed .lp-oe-remove:hover{background:none;color:var(--oe-ink)}',
      '.lp-oe-ed .lp-oe-summary{background:none;border:0;border-top:1px solid var(--oe-line);border-radius:0;padding:14px 0 0}',
      '.lp-oe-ed .lp-oe-primary{width:100%;min-height:50px;border-radius:var(--oe-r);font:500 16px/1 var(--lp-font-body,inherit)}',
      '.lp-oe-ed .lp-oe-fields input,.lp-oe-ed .lp-oe-fields select,.lp-oe-ed .lp-oe-fields textarea{border-radius:var(--oe-r)}',
      '.lp-oe-ed .lp-oe-account{margin:16px 0 0;background:var(--oe-card);border-radius:var(--oe-r);padding:20px 22px}',
      '.lp-oe-ed .lp-oe-account-name{font-family:var(--lp-font-head,inherit);font-weight:500;font-size:20px}',
      '.lp-oe-ed .lp-oe-account-btn{background:none;border:0;padding:0;color:var(--oe-ink);text-decoration:underline;text-underline-offset:4px;font:500 14px/1 var(--lp-font-body,inherit)}',
      '.lp-oe-ed .lp-oe-account-btn::after{content:" \\2192"}',
      '@media(max-width:960px){.lp-oe-ed .lp-oe-layout{grid-template-columns:1fr}}',
      '@media(max-width:720px){.lp-oe-ed .lp-oe-fast-controls{justify-content:flex-start}.lp-oe-ed .lp-oe-fast-add{margin-left:auto}.lp-oe-ed .lp-oe-search{max-width:none}}'
    ].join('');
    document.head.appendChild(st);
  }

  function boot(root) {
    if (!root) return;
    ensureStyles();
    if (root.__lpOeBooted && root.__lpOeApp) {
      try {
        if (typeof root.__lpOeApp.applyAppearance === 'function') root.__lpOeApp.applyAppearance();
      } catch (_re) {}
      return;
    }
    root.__lpOeBooted = true;
    var app = new OrderStorefront(root);
    root.__lpOeApp = app;
    app.init();
  }

  function scan() {
    document.querySelectorAll('#lp-order-storefront, [data-lp-order-storefront]').forEach(function (el) {
      if (!el.getAttribute('data-slug')) return;
      boot(el);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', scan);
  else scan();

  window.LPOrderStorefront = { boot: boot, scan: scan };
})();
