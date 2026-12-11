/**
 * LeadPages layouts v2 — extra, opt-in layouts for existing trade-template apps.
 *
 * Runs after the template's own hydration (initial load + every editor preview
 * apply via a __applyTradeConfig wrapper, same pattern as the Instagram feeds).
 * Every layout here is OFF unless its config key is set, so existing sites render
 * exactly as before. All injected nodes carry data-lpl="…" and are removed and
 * rebuilt on each run, so it is safe to run repeatedly.
 *
 * Config keys (all optional):
 *   sections.heroSlider.badges[{icon,title,text,on}]   icon row under the sub-headline
 *   sections.heroSlider.textCase = 'normal'|'lower'|'upper'  headline as typed / lowercase / capitals
 *   sections.{heroSlider,hero,splitHero}.eyebrowCase = 'normal'|'lower'   eyebrow as typed / lowercase
 *   sections.{heroSlider,hero,splitHero}.eyebrowPos = 'below'          eyebrow under the headline
 *   sections.{hero,splitHero}.textCase                   same headline case options as the slider
 *   sections.header.btnShape = 'rect' / btnArrow = true  header button: square outline + arrow
 *   sections.navMenu.textStyle = 'caps'                  menu links in small spaced capitals
 *   logo.tint / sections.footer.logoTint = '#rrggbb'     paint an image logo one colour (keeps its transparency)
 *   sections.serviceProcess.steps[].image                step image instead of its icon
 *   sections.heroSlider.layout = 'half'                  half-height banner: eyebrow + title only
 *   buttonShape = 'square'|'rounded'|'pill'              every button on the site (Branding default)
 *   sections.<app>.btnShape / sections.header.btnShape   one app's buttons (overrides the default)
 *   sections.footer.layout = 'minimal'                   logo | text, right: LeadPages logo / button / nothing
 *     (+ minimalText, minimalRight 'button'|'none', minimalBtnLabel, minimalBtnHref)
 *   sections.orderStorefront.layout = 'editorial'        Order shop editorial look (lp-order-storefront.js)
 *     (+ stepImageSize px — scaled by iconScale; default follows the number size —
 *      stepImageTint '#rrggbb' paints transparent images one colour)
 *   sections.services.mode = 'story'                     eyebrow, heading, text and link beside a photo
 *     (+ storyImage, storyLinkLabel, storyLinkHref, storyTone soft|tint|dark, storySide 'left')
 *   sections.serviceProcess.layout = 'journey'           heading + link left, icon steps with arrows right
 *     (+ journeyTone soft|tint|dark; link = calloutLinkLabel / calloutLinkHref)
 *   homeLayout = 'showcase'                             whole-page homepage design (assets/lp-showcase.js + .css)
 *   look = 'architectural'                               site-wide architectural / industrial look: concrete
 *                                                        texture, drawing grid, orange diagonals, square edges
 *   sections.trustBar.mode = 'slogan' (+ slogan)         one line of text between two rules (a slogan band)
 *   sections.featuredProjects.layout = 'tiles'           row of photo tiles with a label bar (+ columns,
 *                                                        projects[].link, tilesShowText) — e.g. a finishes guide
 *   sections.featuredProjects.layout = 'cards'           photo cards: title + arrow, short text
 *     (+ projects[].link makes the whole card a link)
 *   sections.services.mode = 'tick'                    image + title + tick cards
 *   sections.services.tickTheme = 'dark'|'light'       band colour for tick cards (default dark)
 *   sections.activityCounter.style = 'strip'           compact icon + figure strip
 *   sections.textBox.features[{icon,text,on}]          two-column icon list
 *   sections.textBox.ctaLabel / ctaHref                outline button under the text
 *   sections.textBox.eyebrowStyle = 'tag'              eyebrow as a solid label
 *   sections.reviews.summaryRating / summaryText / summaryCtaLabel / summaryCtaHref
 *                                                      rating + "view all" in the heading row
 *   sections.reviews.theme = 'dark'                    dark band, white cards
 *   sections.reviews.badge = 'google'                  Google "G" on each card
 *   sections.aboutUs.layout = 'location'               address / hours / map / photo
 *     (+ address, hours, mapQuery, features[{icon,text}], ctaLabel, image)
 *   sections.specialOffer.layout = 'banner'            photo banner (+ bgImage, ctaHref, points[].icon)
 *   sections.serviceProcess.sideImage                  photo beside the steps
 *   sections.serviceProcess.calloutTitle / calloutText / calloutLinkLabel / calloutLinkHref / calloutIcon
 *                                                      card over that photo
 *   sections.faq.columns = 2                           two-column questions
 *   sections.faq.ctaLabel / ctaHref                    "view all" button (no link = opens every answer)
 *   sections.faq.emptyAnswer                           line shown for a question with no answer
 *
 * Apps drawn entirely here (empty <section> placeholders in the template):
 *   sections.mapHours  — Map & Hours: eyebrow, heading, intro, address, mapQuery (pin "lat,lng"
 *                        from the editor's address lookup), mapZoom, rows[{label,value}],
 *                        showPhone, ctaLabel (directions), mapSide 'left', tone 'dark',
 *                        addressTitle / hoursTitle / phoneTitle
 *   sections.ctaBanner — CTA Banner: eyebrow, heading, text, tone brand|dark|light|photo,
 *                        bgImage, align 'center', btn1/btn2 Label + Action
 *                        (booking|call|quote|section|link) + Target (section) / Url (link)
 */
(function () {
  'use strict';

  var LAST = null;
  var BOUND = false;

  function cfgOf() {
    return LAST || window.__lpLiveCfg || ((typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG : null);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function txt(v) { return String(v == null ? '' : v).trim(); }
  /** LeadPages icon name → inline SVG; a short emoji / symbol typed in the editor is shown as text. */
  function icon(name, cls) {
    var p = name && window.LP_ICONS && window.LP_ICONS[name];
    // Stroke icons only: an emoji is drawn as its matching stroke icon (icons.js), never in colour.
    if (!p) return '';
    return '<svg class="lp-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  var CHECK = '<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
  var ARROW = '<svg class="lp-ic lpl-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
  var GOOGLE_G = '<svg class="lpl-g" viewBox="0 0 48 48" aria-label="Google"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';

  function sec(id) { return document.querySelector('[data-sec="' + id + '"]'); }
  function clear(root, key) {
    if (!root) return;
    var old = root.querySelectorAll('[data-lpl="' + key + '"]');
    for (var i = 0; i < old.length; i++) { if (old[i].parentNode) old[i].parentNode.removeChild(old[i]); }
  }
  function live(list) {
    return (Array.isArray(list) ? list : []).filter(function (it) { return it && it.on !== false; });
  }
  /* The template's plumbing starter services (never content a non-plumbing business chose). */
  var STARTER_SVC = { 'blocked drains': 1, 'burst & leaking pipes': 1, 'hot water systems': 1, 'cctv drain camera': 1, 'leak detection': 1, 'general plumbing': 1 };
  /** The site's service list, without untouched plumbing starters unless the site is a plumber. */
  function siteServices(C) {
    var list = live(C && C.services);
    var trade = String((C && (C.trade || C.tradeType)) || '');
    if (/plumb|drain|gas\s*fit/i.test(trade)) return list;
    return list.filter(function (x) { return !STARTER_SVC[txt(x.title).toLowerCase()]; });
  }
  /** '#quote', '/page', 'https://…', 'tel:…', 'mailto:…' pass through; a bare word becomes '#word'. */
  function hrefOf(v, fallback) {
    var s = txt(v);
    if (!s) return fallback || '#quote';
    if (/^\/(?!\/)/.test(s)) return withBase(s);
    if (/^(https?:\/\/|\/|#|tel:|mailto:)/i.test(s)) return s;
    if (/^[\w-]+$/.test(s)) return '#' + s;
    return fallback || '#quote';
  }
  /** The site's own path prefix ("/griffithbutchery" on the LeadPages address, "" on a custom
   *  domain) — the template's _siteBase(), same as the menu uses. */
  function siteBase() {
    // Mirrors the template's _siteBase(): the current path, minus a trailing landing-page slug
    // (or the built-in /order and /orders pages).
    try {
      var path = location.pathname.replace(/\/+$/, '');
      var seg = (path.split('/').pop() || '').toLowerCase();
      var C = cfgOf() || {};
      var pages = Array.isArray(C.pages) ? C.pages : [];
      var onPage = seg === 'order' || seg === 'orders' || pages.some(function (p) { return p && String(p.slug || '').toLowerCase() === seg; });
      return (onPage ? path.slice(0, path.length - seg.length) : path).replace(/\/+$/, '');
    } catch (e) { return ''; }
  }
  /** "/page" → "<site base>/page" (left alone when it already starts with the base). */
  function withBase(path) {
    var b = siteBase();
    if (!b || path === b || path.indexOf(b + '/') === 0) return path;
    return (b + '/' + path.replace(/^\/+/, '')).replace(/\/{2,}/g, '/');
  }
  /** The site's own shop page: the first published landing page with the Order Storefront app on it. */
  function shopPageSlug() {
    var C = cfgOf() || {};
    var pages = Array.isArray(C.pages) ? C.pages : [];
    for (var i = 0; i < pages.length; i++) {
      var p = pages[i];
      if (!p || !txt(p.slug) || (p.status && p.status !== 'published')) continue;
      var onPage = (Array.isArray(p.pageLayoutOrder) && p.pageLayoutOrder.indexOf('orderStorefront') >= 0) ||
        (Array.isArray(p.pageApps) && p.pageApps.some(function (a) { return a && (a.key || a.section_key) === 'orderStorefront'; }));
      var ps = p.pageSections && p.pageSections.orderStorefront;
      if (onPage && !(ps && ps.on === false)) return txt(p.slug).replace(/^\/+/, '');
    }
    return '';
  }
  /** Link to the shop opened on one category (by slug or name): the site's shop page when it has
   *  one (lands on the ordering form), else the built-in /order page. */
  function orderCatHref(cat) {
    var c = txt(cat);
    var q = c ? '?cat=' + encodeURIComponent(c) : '';
    var shop = shopPageSlug();
    return shop ? withBase('/' + shop) + q + '#lp-order-storefront' : withBase('/order') + q;
  }
  function shown(id) {
    var n = sec(id);
    return !!(n && getComputedStyle(n).display !== 'none');
  }
  function bookingHref() {
    return shown('bookingStorefront') ? '#bookingStorefront' : contactHref();
  }
  /** Where an enquiry button goes when no link is set: the quote form, else the
   *  booking bar, else a phone call — never a link to a section that isn't there. */
  function contactHref() {
    if (shown('quote')) return '#quote';
    if (shown('bookingStorefront')) return '#bookingStorefront';
    var C = cfgOf() || {};
    var ph = txt(C.phone).replace(/[^0-9+]/g, '');
    return ph ? 'tel:' + ph : '#quote';
  }
  function isExternal(h) { return /^https?:\/\//i.test(h); }
  function linkAttrs(h) {
    return 'href="' + esc(h) + '"' + (isExternal(h) ? ' target="_blank" rel="noopener noreferrer"' : '');
  }
  function bgUrl(u) { return txt(u).replace(/[)\s"'<>\\]/g, ''); }

  /* ---------- Hero slider: badge row + headline case ---------- */
  function heroSlider(C) {
    var node = sec('heroSlider'); if (!node) return;
    var HS = (C.sections && C.sections.heroSlider) || {};
    node.classList.toggle('hsl-case-normal', HS.textCase === 'normal');
    node.classList.toggle('hsl-half', HS.layout === 'half');
    // Highlight on its own line in italics, headline colour ("Property moves. / Made personal.").
    node.classList.toggle('hsl-hl-break', HS.highlightBreak === true);
    node.classList.toggle('hsl-sub-lead', HS.subLead === true);   // intro as an italic serif standfirst
    // Half banner: choose which text shows (eyebrow, title and intro all on by default).
    var half = HS.layout === 'half';
    node.classList.toggle('hsl-half-noeb', half && HS.halfEyebrow === false);
    node.classList.toggle('hsl-half-noh', half && HS.halfTitle === false);
    node.classList.toggle('hsl-half-intro', half && HS.halfIntro !== false);
    heroText(node, HS, '.hsl-h', '.hsl-eyebrow');
    clear(node, 'hb');
    var items = live(HS.badges).filter(function (b) { return txt(b.title) || txt(b.text) || txt(b.icon); });
    node.classList.toggle('hsl-has-badges', items.length > 0);
    if (!items.length) return;
    var html = '<div class="hsl-badges" data-lpl="hb">' + items.map(function (b) {
      return '<div class="hsl-badge">' + (icon(b.icon) ? '<span class="hsl-bic">' + icon(b.icon) + '</span>' : '') +
        (txt(b.title) ? '<strong>' + esc(b.title) + '</strong>' : '') +
        (txt(b.text) ? '<small>' + esc(b.text) + '</small>' : '') + '</div>';
    }).join('') + '</div>';
    var wraps = node.querySelectorAll('.hsl-slide .hsl-inner .wrap');
    for (var i = 0; i < wraps.length; i++) {
      var cta = wraps[i].querySelector('.hsl-cta');
      if (cta) cta.insertAdjacentHTML('beforebegin', html); else wraps[i].insertAdjacentHTML('beforeend', html);
    }
  }


  /* ---------- Hero text: headline / eyebrow case and eyebrow above or below ---------- */
  var CASES = { normal: 1, lower: 1, upper: 1 };
  function heroText(node, S, hSel, eSel) {
    var hc = CASES[S.textCase] ? S.textCase : '', ec = (S.eyebrowCase === 'normal' || S.eyebrowCase === 'lower') ? S.eyebrowCase : '';
    ['normal', 'lower', 'upper'].forEach(function (k) {
      node.classList.toggle('lpl-hcase-' + k, hc === k);
      node.classList.toggle('lpl-ecase-' + k, ec === k);
    });
    var below = S.eyebrowPos === 'below';
    node.classList.toggle('lpl-eb-below', below);
    var hs = node.querySelectorAll(hSel);
    for (var i = 0; i < hs.length; i++) {
      var h = hs[i], par = h.parentNode, e = null;
      for (var j = 0; j < par.children.length; j++) { if (par.children[j].matches(eSel)) { e = par.children[j]; break; } }
      if (!e) continue;
      var after = !!(h.compareDocumentPosition(e) & 4);
      if (below && !after) par.insertBefore(e, h.nextSibling);
      else if (!below && after) par.insertBefore(e, h);
    }
  }
  function heroBanners(C) {
    var S = C.sections || {};
    var h = sec('hero'); if (h) heroText(h, S.hero || {}, 'h1', '.eyebrow');
    var sp = sec('splitHero'); if (sp) heroText(sp, S.splitHero || {}, '.sph-h', '.sph-eyebrow');
  }

  /* ---------- Header button never covers the logo ----------
     The logo's position/offset settings move it with a transform, which doesn't push anything
     else down — so on phones the full-width header button could sit over the logo. Measure
     the real logo box and push the button just clear of it. */
  function ctaClearLogo() {
    var hc = document.getElementById('headCall');
    if (!hc) return;
    if (hc.__lpClear) { hc.style.marginTop = ''; hc.__lpClear = 0; }
    if (!hc.offsetParent) return;
    var head = hc.closest ? hc.closest('header') : null;
    var logos = (head || document).querySelectorAll('img.lp-logo, a.brand');
    var c = hc.getBoundingClientRect(), push = 0;
    for (var i = 0; i < logos.length; i++) {
      if (!logos[i].offsetParent) continue;
      var l = logos[i].getBoundingClientRect();
      if (!l.width || !l.height) continue;
      var overlap = !(c.left >= l.right || c.right <= l.left || c.top >= l.bottom || c.bottom <= l.top);
      // Only when the button sits below the top of the logo (stacked header on phones/tablets).
      if (overlap && c.top > l.top) push = Math.max(push, Math.ceil(l.bottom - c.top) + 8);
    }
    if (push > 0) {
      var cur = parseFloat(getComputedStyle(hc).marginTop) || 0;
      hc.style.marginTop = (cur + push) + 'px'; hc.__lpClear = 1;
    }
  }
  var _ctaClearT = null;
  function ctaClearSoon() { if (_ctaClearT) clearTimeout(_ctaClearT); _ctaClearT = setTimeout(ctaClearLogo, 60); }
  function bindCtaClear() {
    if (window.__lpCtaClearBound) return; window.__lpCtaClearBound = 1;
    window.addEventListener('resize', ctaClearSoon);
    window.addEventListener('load', ctaClearSoon);
    document.addEventListener('load', function (e) { var t = e.target; if (t && t.tagName === 'IMG' && t.closest && t.closest('header')) ctaClearSoon(); }, true);
  }

  /* ---------- Header button: square outline + arrow; menu in spaced capitals ---------- */
  function headerCta(C) {
    bindCtaClear(); ctaClearSoon(); setTimeout(ctaClearLogo, 400);
    var H = (C.sections && C.sections.header) || {};
    var hc = document.getElementById('headCall');
    if (hc) {
      hc.classList.toggle('lpl-cta-rect', H.btnShape === 'rect');
      clear(hc, 'hca');
      if (H.btnArrow === true) hc.insertAdjacentHTML('beforeend', '<span class="lpl-cta-arrow" data-lpl="hca">' + ARROW + '</span>');
    }
    var NM = (C.sections && C.sections.navMenu) || {};
    document.documentElement.classList.toggle('lpl-nav-caps', NM.textStyle === 'caps');
  }



  /* ---------- How it works: an uploaded image per step (in place of its icon) ---------- */
  function stepImages(node, SP) {
    clear(node, 'spi');
    var vis = (Array.isArray(SP.steps) ? SP.steps : []).filter(function (st) {
      return st && st.on !== false && (txt(st.title) || txt(st.text) || txt(st.icon));
    });
    var els = node.querySelectorAll('.sp-steps > .sp-step');
    // Step images follow "Number & icon size": by default they're a multiple of the number
    // badge size (CSS), and a chosen image size is scaled by the same slider.
    var px = parseInt(SP.stepImageSize, 10);
    var sc = parseInt(SP.iconScale, 10); if (isNaN(sc)) sc = 100; sc = Math.max(50, Math.min(250, sc));
    if (px >= 24 && px <= 240) node.style.setProperty('--sp-img-size', Math.round(px * sc / 100) + 'px'); else node.style.removeProperty('--sp-img-size');
    var tint = hexOk(SP.stepImageTint);
    for (var i = 0; i < els.length; i++) {
      var u = bgUrl(vis[i] && vis[i].image);
      els[i].classList.toggle('sp-has-img', !!u);
      if (!u) continue;
      var media = els[i].querySelector('.sp-media');
      if (!media) { els[i].insertAdjacentHTML('afterbegin', '<div class="sp-media" data-lpl="spi"></div>'); media = els[i].querySelector('.sp-media'); }
      media.insertAdjacentHTML('beforeend', '<div class="sp-img" data-lpl="spi"><img src="' + esc(u) + '" alt="' + esc((vis[i] && vis[i].title) || '') + '" loading="lazy"' + (tint ? ' class="lpl-tint-s"' : '') + '></div>');
    }
  }


  /* ---------- Button corners: a site default (Branding) and per-app overrides ---------- */
  var BTN_RADIUS = { square: '0px', rounded: '10px', pill: '999px' };
  function setShape(el, key) {
    if (!el) return;
    var r = BTN_RADIUS[key];
    el.classList.toggle('lpl-btn-own', !!r);
    if (r) el.style.setProperty('--lp-btn-radius', r); else el.style.removeProperty('--lp-btn-radius');
  }
  function buttonShapes(C) {
    var root = document.documentElement, g = BTN_RADIUS[C.buttonShape];
    root.classList.toggle('lpl-btn-shape', !!g);
    if (g) root.style.setProperty('--lp-btn-radius', g); else root.style.removeProperty('--lp-btn-radius');
    var S = C.sections || {};
    var secs = document.querySelectorAll('[data-sec]');
    for (var i = 0; i < secs.length; i++) {
      var id = secs[i].getAttribute('data-sec');
      setShape(secs[i], S[id] && S[id].btnShape);
    }
    setShape(document.querySelector('header.site'), S.header && S.header.btnShape);
  }

  /* ---------- Footer: minimal bar (logo | text, LeadPages logo / button / nothing) ---------- */
  function minimalFooter(C) {
    var ft = document.querySelector('footer.site[data-sec="footer"], footer[data-sec="footer"]');
    var F = (C.sections && C.sections.footer) || {};
    var on = !!ft && F.layout === 'minimal';
    document.documentElement.classList.remove('lpl-ftm-lp');
    if (!ft) return;
    ft.classList.toggle('ftm-on', on);
    clear(ft, 'ftm');
    if (!on) return;
    var right = F.minimalRight === 'button' || F.minimalRight === 'none' ? F.minimalRight : 'leadpages';
    var wrap = ft.querySelector('.wrap-wide') || ft;
    var brand = ft.querySelector('.footer-top .foot-logo-link, .footer-top .brand');
    var logo = brand ? brand.cloneNode(true) : null;
    var text = txt(F.minimalText);
    var html = '<div class="ftm" data-lpl="ftm"><div class="ftm-l">' + '<span class="ftm-logo"></span>' +
      (text ? '<span class="ftm-div" aria-hidden="true"></span><p class="ftm-text" data-lpe="minimalText">' + esc(text) + '</p>' : '') + '</div>';
    if (right === 'button' && txt(F.minimalBtnLabel)) {
      html += '<a class="lpl-btn lpl-btn-outline ftm-btn" data-lpe="minimalBtnLabel" ' + linkAttrs(hrefOf(F.minimalBtnHref, contactHref())) + '>' + esc(F.minimalBtnLabel) + ARROW + '</a>';
    } else if (right === 'leadpages') {
      html += '<a class="ftm-lp" href="https://www.leadpages.com.au" target="_blank" rel="noopener noreferrer" aria-label="LeadPages"><img class="lp-foot-logo" alt="LeadPages" src="/assets/leadpages-logo.svg" data-lp-logo="auto" data-lp-logo-pulse></a>';
    }
    html += '</div>';
    wrap.insertAdjacentHTML('beforeend', html);
    var slot = wrap.querySelector('[data-lpl="ftm"] .ftm-logo');
    if (slot && logo) { logo.removeAttribute('id'); slot.appendChild(logo); }
    // The LeadPages logo sits in the bar, so the usual strip underneath is not repeated.
    if (right === 'leadpages') {
      document.documentElement.classList.add('lpl-ftm-lp');
      ftmLeadPagesLogo(ft, wrap.querySelector('[data-lpl="ftm"] .ftm-lp'), C);
    }
  }

  /* The LeadPages logo in the minimal footer uses the LeadPages footer settings (feature
     colour, logo text colour, size) and keeps its animated pulse — same as the strip it replaces. */
  function bgOf(el) {
    while (el && el.nodeType === 1) {
      var m = (getComputedStyle(el).backgroundColor || '').match(/rgba?\(([^)]+)\)/);
      if (m) {
        var p = m[1].split(',').map(function (x) { return parseFloat(x); });
        if (p.length < 4 || p[3] > 0.5) return p;
      }
      el = el.parentElement;
    }
    return [255, 255, 255];
  }
  function ftmLeadPagesLogo(ft, host, C) {
    if (!host) return;
    var L = (C.sections && C.sections.lpFooter) || {};
    var T = C.theme || {};
    var accent = hexOk(L.accent) || hexOk(T.hivis) || hexOk(T.pipe) || '#ff6a1f';
    var rgb = bgOf(ft);
    var light = (0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]) / 255 > 0.62;
    var ink = hexOk(L.ink) || (light ? '#13161b' : '#ffffff');
    var size = +L.size; if (!size || isNaN(size)) size = 30; size = Math.max(10, Math.min(120, size));
    var paint = function (el) {
      if (!el) return;
      el.classList.add('lp-foot-logo');
      el.setAttribute('data-lp-logo-accent', accent);
      el.setAttribute('data-lp-logo-ink', 'custom');
      el.style.setProperty('--lp-logo-accent', accent, 'important');
      el.style.setProperty('--lp-logo-ink', ink, 'important');
      el.style.height = size + 'px'; el.style.width = 'auto'; el.style.maxHeight = size + 'px';
    };
    var logo = host.querySelector('.lp-foot-logo');
    paint(logo);
    if (window.LPLogo && window.LPLogo.mountLogo) {
      try {
        window.LPLogo.mountLogo(logo, { pulse: true, ink: ink, accent: accent }).then(function (w) {
          paint(w || host.querySelector('.lp-logo-wrap, .lp-foot-logo'));
        });
      } catch (e) {}
    }
  }

  /* ---------- Order Storefront: editorial layout switch (live in the editor preview) ---------- */
  function orderLayout(C) {
    var node = sec('orderStorefront'); if (!node) return;
    var OS = (C.sections && C.sections.orderStorefront) || {};
    var ed = OS.layout === 'editorial';
    var was = node.classList.contains('os-editorial');
    node.classList.toggle('os-editorial', ed);
    var mount = node.querySelector('#lp-order-storefront');
    if (mount) {
      if (ed) mount.setAttribute('data-layout', 'editorial'); else mount.removeAttribute('data-layout');
      [['catIntro', 'data-cat-intro'], ['searchPlaceholder', 'data-search-ph'], ['cartTitle', 'data-cart-title']].forEach(function (a) {
        if (txt(OS[a[0]])) mount.setAttribute(a[1], OS[a[0]]); else mount.removeAttribute(a[1]);
      });
      var tabs = (Array.isArray(OS.infoTabs) ? OS.infoTabs : []).filter(function (t) { return t && t.on !== false && txt(t.label); });
      var tabsJson = tabs.length ? JSON.stringify(tabs) : '';
      var tabsWas = mount.getAttribute('data-info-tabs') || '';
      if (tabsJson) mount.setAttribute('data-info-tabs', tabsJson); else mount.removeAttribute('data-info-tabs');
      var app = mount.__lpOeApp;
      if (app && app.state && app.state.catalogue && (was !== ed || tabsWas !== tabsJson) && typeof app.render === 'function') {
        try { app.render(); } catch (e) {}
      }
    }
  }

  /* ---------- Logo colour override: one transparent logo, any background ---------- */
  function hexOk(v) { v = txt(v); return /^#[0-9a-fA-F]{6}$/.test(v) ? v : ''; }
  function logoTint(C) {
    var head = hexOk(C.logo && C.logo.tint), foot = hexOk(C.sections && C.sections.footer && C.sections.footer.logoTint);
    var step = hexOk(C.sections && C.sections.serviceProcess && C.sections.serviceProcess.stepImageTint);
    var cbx = cbBoxTint((C.sections && C.sections.ctaBanner) || {});
    var defs = document.getElementById('lpl-tint-defs');
    if (!head && !foot && !step && !cbx && !defs) return;
    var f = function (id, col) {
      return col ? '<filter id="' + id + '" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feFlood flood-color="' + col + '"/><feComposite in2="SourceAlpha" operator="in"/></filter>' : '';
    };
    var html = f('lpl-tint-h', head) + f('lpl-tint-f', foot) + f('lpl-tint-s', step) + f('lpl-tint-cb', cbx);
    if (!defs) {
      defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      defs.id = 'lpl-tint-defs'; defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true');
      defs.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      document.body.appendChild(defs);
    }
    if (defs.getAttribute('data-k') !== html) { defs.innerHTML = '<defs>' + html + '</defs>'; defs.setAttribute('data-k', html); }
    var hi = document.querySelectorAll('header.site img.lp-logo');
    for (var i = 0; i < hi.length; i++) hi[i].classList.toggle('lpl-tint-h', !!head);
    var fi = document.querySelectorAll('footer img.foot-logo-img');
    for (var j = 0; j < fi.length; j++) fi[j].classList.toggle('lpl-tint-f', !!foot);
  }

  /* ---------- Project portfolio: feature cards ---------- */
  function featuredProjects(C) {
    var node = sec('featuredProjects'); if (!node) return;
    var FP = (C.sections && C.sections.featuredProjects) || {};
    var shop = FP.layout === 'shop';
    node.classList.toggle('fp-shop', shop);
    clear(node, 'fps');
    if (shop) { projectsShop(node, FP); }
    var tiles = FP.layout === 'tiles';
    node.classList.toggle('fp-tiles', tiles);
    clear(node, 'fpt');
    if (tiles) { projectsTiles(node, FP); }
    var on = FP.layout === 'cards';
    node.classList.toggle('fp-feature', on);
    clear(node, 'fpf');
    if (!on) return;
    var list = (Array.isArray(FP.projects) ? FP.projects : []).filter(function (p) { return p && p.on !== false; });
    var cards = node.querySelectorAll('.fp-grid > .fp-card');
    for (var i = 0; i < cards.length; i++) {
      var t = cards[i].querySelector('.fp-title');
      if (t) t.insertAdjacentHTML('beforeend', '<span class="fpf-arrow" data-lpl="fpf">' + ARROW + '</span>');
      var link = txt(list[i] && list[i].link);
      if (link) cards[i].insertAdjacentHTML('beforeend', '<a class="fpf-link" data-lpl="fpf" ' + linkAttrs(hrefOf(link)) + ' aria-label="' + esc((list[i] && list[i].title) || 'Open') + '"></a>');
    }
  }

  /* ---------- Project portfolio: "Photo tiles" — a row of photos, each with a label bar
     (e.g. a finishes guide). Each tile links to projects[].link when set. ---------- */
  function projectsTiles(node, FP) {
    var grid = node.querySelector('.fp-grid'); if (!grid) return;
    var list = liveIdx(FP.projects).filter(function (x) { return txt(x.it.title) || txt(x.it.image); });
    if (!list.length) return;
    var n = Math.max(2, Math.min(6, parseInt(FP.columns, 10) || list.length));
    var html = '<div class="fpt" data-lpl="fpt" style="--fpt-n:' + Math.min(n, list.length) + '">' + list.map(function (x) {
      var p = x.it, img = bgUrl(p.image), href = txt(p.link) ? hrefOf(p.link) : '';
      var tag = href ? 'a' : 'div';
      return '<' + tag + ' class="fpt-card"' + (href ? ' ' + linkAttrs(href) : '') + ' data-lpe="list:featuredProjects:' + x.i + ':title">' +
        '<span class="fpt-img">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(p.title || '') + '" loading="lazy" style="object-position:' + esc(p.imagePos || 'center') + '">' : '') + '</span>' +
        '<span class="fpt-label"><span>' + esc(p.title || '') + '</span>' + (href ? ARROW : '') + '</span>' +
        (txt(p.description) && FP.tilesShowText === true ? '<span class="fpt-text">' + esc(p.description) + '</span>' : '') +
        '</' + tag + '>';
    }).join('') + '</div>';
    grid.insertAdjacentHTML('beforebegin', html);
  }

  /* ---------- Project portfolio: "Product cards" — photo, title, outline button ---------- */
  function projectsShop(node, FP) {
    var grid = node.querySelector('.fp-grid'); if (!grid) return;
    var list = liveIdx(FP.projects).filter(function (x) { return txt(x.it.title) || txt(x.it.image); });
    if (!list.length) return;
    var html = '<div class="fps" data-lpl="fps" style="--fps-n:' + Math.min(list.length, 4) + '">' + list.map(function (x) {
      var p = x.it, img = bgUrl(p.image);
      var href = txt(p.orderCategory) ? orderCatHref(p.orderCategory) : (txt(p.link) ? hrefOf(p.link) : '');
      var lab = txt(p.btnLabel) || (href ? 'Explore' : '');
      var fit = p.imageFit === 'contain' ? 'contain' : 'cover';
      return '<div class="fps-card" data-lpe="list:featuredProjects:' + x.i + ':title">' +
        (img ? (href ? '<a class="fps-img" ' + linkAttrs(href) + ' tabindex="-1" aria-hidden="true">' : '<div class="fps-img">') +
          '<img src="' + esc(img) + '" alt="' + esc(p.title || '') + '" loading="lazy" style="object-fit:' + fit + ';object-position:' + esc(p.imagePos || 'center') + '">' + (href ? '</a>' : '</div>') : '') +
        (txt(p.title) ? '<h3 class="fps-t">' + esc(p.title) + '</h3>' : '') +
        (txt(p.description) && FP.shopShowText === true ? '<p class="fps-p">' + esc(p.description) + '</p>' : '') +
        (href && lab ? '<a class="lpl-btn lpl-btn-outline fps-btn" ' + linkAttrs(href) + '>' + esc(lab) + ARROW + '</a>' : '') +
        '</div>';
    }).join('') + '</div>';
    grid.insertAdjacentHTML('beforebegin', html);
  }

  /* ---------- Services: tick cards ---------- */
  function services(C) {
    var node = sec('services'); if (!node) return;
    var SV = (C.sections && C.sections.services) || {};
    var num = SV.mode === 'numbered';
    node.classList.toggle('svcs-num', num);
    node.classList.toggle('svn-headsplit', num && SV.numHeadSplit !== false);
    var oldLead = node.querySelector('.section-head > .svn-lead');
    if (oldLead) { while (oldLead.firstChild) oldLead.parentNode.insertBefore(oldLead.firstChild, oldLead); oldLead.parentNode.removeChild(oldLead); }
    clear(node, 'svn');
    var photo = SV.mode === 'photo';
    node.classList.toggle('svcs-photo', photo);
    clear(node, 'svp');
    if (photo) {
      ['svcs-num', 'svcs-story', 'svst-left', 'svcs-feature', 'svf-right', 'svcs-tick', 'svcs-tick-dark', 'svcs-iconrow', 'svcs-band-brand', 'svcs-band-dark', 'svcs-band-light', 'lpl-tone-soft', 'lpl-tone-tint', 'lpl-tone-dark'].forEach(function (k) { node.classList.remove(k); });
      node.classList.toggle('svn-headsplit', SV.photoHeadSplit === true);
      clear(node, 'svst'); clear(node, 'svf');
      servicesPhoto(node, C, SV);
      return;
    }
    if (num) {
      ['svcs-story', 'svst-left', 'svcs-feature', 'svf-right', 'svcs-tick', 'svcs-tick-dark', 'svcs-iconrow', 'svcs-band-brand', 'svcs-band-dark', 'svcs-band-light', 'lpl-tone-soft', 'lpl-tone-tint', 'lpl-tone-dark'].forEach(function (k) { node.classList.remove(k); });
      clear(node, 'svst'); clear(node, 'svf');
      servicesNumbered(node, C, SV);
      return;
    }
    var feature = SV.mode === 'feature';
    node.classList.toggle('svcs-feature', feature);
    node.classList.toggle('svf-right', feature && SV.featureSide === 'right');
    clear(node, 'svf');
    if (feature) {
      ['svcs-story', 'svst-left', 'svcs-tick', 'svcs-tick-dark', 'svcs-iconrow', 'svcs-band-brand', 'svcs-band-dark', 'svcs-band-light', 'lpl-tone-tint', 'lpl-tone-dark'].forEach(function (k) { node.classList.remove(k); });
      ['soft', 'tint', 'dark'].forEach(function (t) { node.classList.toggle('lpl-tone-' + t, SV.featureTone === t); });
      clear(node, 'svst');
      servicesFeature(node, C, SV);
      return;
    }
    var story = SV.mode === 'story';
    node.classList.toggle('svcs-story', story);
    ['soft', 'tint', 'dark'].forEach(function (t) { node.classList.toggle('lpl-tone-' + t, story && SV.storyTone === t); });
    node.classList.toggle('svst-left', story && SV.storySide === 'left');
    clear(node, 'svst');
    if (story) {
      ['svcs-tick', 'svcs-tick-dark', 'svcs-iconrow', 'svcs-band-brand', 'svcs-band-dark', 'svcs-band-light'].forEach(function (k) { node.classList.remove(k); });
      var head = node.querySelector('.section-head'), wrapS = node.querySelector('.wrap');
      var lab = txt(SV.storyLinkLabel);
      if (head && lab) head.insertAdjacentHTML('beforeend', '<a class="lpl-link" data-lpl="svst" data-lpe="storyLinkLabel" ' + linkAttrs(hrefOf(SV.storyLinkHref, contactHref())) + '>' + esc(lab) + ARROW + '</a>');
      var first = siteServices(C).filter(function (x) { return txt(x.image); })[0];
      var pic = bgUrl(SV.storyImage) || bgUrl(first && first.image);
      if (wrapS) wrapS.insertAdjacentHTML('beforeend', '<div class="svst-media" data-lpl="svst">' + (pic ? '<img src="' + esc(pic) + '" alt="" loading="lazy">' : '') + '</div>');
      return;
    }
    var on = SV.mode === 'tick';
    var row = SV.mode === 'iconrow';
    var band = ({ brand: 1, light: 1 })[SV.tickTheme] ? SV.tickTheme : 'dark';
    node.classList.toggle('svcs-tick', on);
    node.classList.toggle('svcs-tick-dark', on && SV.tickTheme !== 'light');
    node.classList.toggle('svcs-iconrow', row);
    ['brand', 'dark', 'light'].forEach(function (t) { node.classList.toggle('svcs-band-' + t, row && band === t); });
    if (!row) node.style.removeProperty('--svr-size');
    if (!on && !row) return;
    var grid = node.querySelector('.svcs'); if (!grid) return;
    var items = siteServices(C).filter(function (s) { return txt(s.title) || txt(s.image); });
    if (row) {
      // Icon row: icon, title and a short line per item (e.g. "Included with every hire").
      // Size applies to both icons and images (sections.services.iconRowSize, px).
      var rsz = Math.max(20, Math.min(160, Math.round(Number(SV.iconRowSize) || 40)));
      node.style.setProperty('--svr-size', rsz + 'px');
      grid.innerHTML = items.map(function (s) {
        var im = bgUrl(s.image);
        // Per-card size (the card's "Image + icon size" presets and % slider): Compact /
        // Large / Hero set the base, Standard uses the section size, the % scales it.
        var PRE = { compact: 56, large: 120, hero: 180 };
        var base = PRE[s.mediaSize] || rsz;
        var pct = parseInt(s.mediaScale, 10); if (isNaN(pct)) pct = 100;
        var px = Math.round(base * Math.max(50, Math.min(250, pct)) / 100);
        var st = px !== rsz ? ' style="--svr-size:' + px + 'px"' : '';
        var media = im ? '<span class="svr-ic svr-media"' + st + '><img class="svr-img" src="' + esc(im) + '" alt="' + esc(s.title || '') + '" loading="lazy"></span>'
          : '<span class="svr-ic"' + st + '>' + (icon(s.icon) || CHECK) + '</span>';
        return '<div class="svc svr">' + media +
          (txt(s.title) ? '<h3>' + esc(s.title) + '</h3>' : '') + (txt(s.body) ? '<p>' + esc(s.body) + '</p>' : '') + '</div>';
      }).join('');
      return;
    }
    grid.innerHTML = items.map(function (s) {
      var img = bgUrl(s.image);
      var media = img
        ? '<div class="svt-media"><img src="' + esc(img) + '" alt="' + esc(s.title || '') + '" loading="lazy"></div>'
        : (icon(s.icon) ? '<div class="svt-media svt-ico">' + icon(s.icon) + '</div>' : '');
      return '<div class="svc svt' + (media ? '' : ' svt-nomedia') + '">' + media +
        '<div class="svt-body">' + (txt(s.title) ? '<h3>' + esc(s.title) + '</h3>' : '') +
        (txt(s.body) ? '<p>' + esc(s.body) + '</p>' : '') +
        '<span class="svt-check">' + CHECK + '</span></div></div>';
    }).join('');
  }

  /* ---------- Services: numbered cards — big number, title, text, photo underneath ----------
   *  sections.services.mode = 'numbered'; numHeadSplit (default on) puts the eyebrow + heading
   *  left and the intro right; numLinkLabel / numLinkHref add a text link under the cards. */
  function servicesNumbered(node, C, SV) {
    var grid = node.querySelector('.svcs'); if (!grid) return;
    var items = siteServices(C).filter(function (s) { return txt(s.title) || txt(s.body) || txt(s.image); });
    var all = live(C && C.services);
    grid.innerHTML = items.map(function (s, i) {
      var img = bgUrl(s.image);
      var idx = all.indexOf(s);
      var n = (i + 1 < 10 ? '0' : '') + (i + 1);
      return '<div class="svc svn"' + (idx >= 0 ? ' data-lpe="list:services:' + idx + ':title"' : '') + '>' +
        '<span class="svn-n" aria-hidden="true">' + n + '</span>' +
        '<div class="svn-text">' + (txt(s.title) ? '<h3>' + esc(s.title) + '</h3>' : '') +
        (txt(s.body) ? '<p>' + esc(s.body) + '</p>' : '') + '</div>' +
        (img ? '<div class="svn-media"><img src="' + esc(img) + '" alt="' + esc(s.title || '') + '" loading="lazy"></div>' : '') +
        '</div>';
    }).join('');
    var head = node.querySelector('.section-head');
    if (head) {
      // Wrap eyebrow + heading so the intro can sit beside them.
      var lead = head.querySelector('.svn-lead');
      if (!lead) {
        lead = document.createElement('div');
        lead.className = 'svn-lead';
        lead.setAttribute('data-lpl', 'svn');
        var kids = head.querySelectorAll(':scope > .eyebrow, :scope > h2');
        for (var k = 0; k < kids.length; k++) lead.appendChild(kids[k]);
        head.insertBefore(lead, head.firstChild);
      }
    }
    var lab = txt(SV.numLinkLabel);
    if (lab) grid.insertAdjacentHTML('afterend', '<p class="svn-more" data-lpl="svn"><a class="lpl-link" data-lpe="numLinkLabel" ' + linkAttrs(hrefOf(SV.numLinkHref, contactHref())) + '>' + esc(lab) + ARROW + '</a></p>');
  }

  /* ---------- Services: photo cards — large photo, title, short text, link to the service ----------
   *  sections.services.mode = 'photo'. Each card links where its own button points
   *  (services[].cta: linkAction page/url/scroll), so the whole card is clickable.
   *  photoCols (2-4, default 3) · photoClamp (lines of text, default 4, 0 = all) ·
   *  photoHeadSplit (heading left, intro right) · photoLinkLabel / photoLinkHref (link under the cards). */
  function svcHref(s) {
    var c = (s && s.cta) || {};
    if (c.on === false) return '';
    var a = String(c.linkAction || '');
    if (a === 'page' && txt(c.linkPage)) return withBase('/' + txt(c.linkPage).replace(/^\/+/, ''));
    if (a === 'url' && txt(c.linkUrl)) return hrefOf(c.linkUrl);
    if (a === 'scroll') return '#' + (txt(c.linkTarget).replace(/^#/, '') || 'quote');
    return '';
  }
  /* A service's own image settings (editor: Image fit, Icon / image position, Image + icon size):
   * honoured on photo cards when set — fit (cover / contain / fill), left / centre / right,
   * up / down (mediaVAlign top / bottom), zoom %. */
  function svpImgStyle(s) {
    var st = '', f = String(s.imageFit || ''), a = String(s.mediaAlign || ''), z = parseFloat(s.mediaScale);
    var fit = f === 'contain' ? 'contain' : (f === 'fill' || f === 'stretch') ? 'fill' : f === 'cover' ? 'cover' : '';
    if (fit) st += 'object-fit:' + fit + ' !important;';
    var x = a === 'left' ? '0%' : a === 'right' ? '100%' : a === 'center' ? '50%' : '';
    var v = String(s.mediaVAlign || ''), y = v === 'top' ? '0%' : v === 'bottom' ? '100%' : '';
    if (x || y) st += 'object-position:' + (x || '50%') + ' ' + (y || '50%') + ' !important;';
    if (!isNaN(z) && z >= 50 && z <= 250 && z !== 100) st += 'transform:scale(' + (z / 100) + ');transform-origin:' + (x || '50%') + ' ' + (y || '50%') + ';';
    return st;
  }
  function servicesPhoto(node, C, SV) {
    var grid = node.querySelector('.svcs'); if (!grid) return;
    var items = siteServices(C).filter(function (s) { return txt(s.title) || txt(s.body) || txt(s.image); });
    var all = live(C && C.services);
    var cols = Math.max(2, Math.min(4, parseInt(SV.photoCols, 10) || 3));
    var clamp = parseInt(SV.photoClamp, 10); if (isNaN(clamp)) clamp = 4;
    node.style.setProperty('--svp-cols', String(cols));
    node.style.setProperty('--svp-clamp', clamp > 0 ? String(clamp) : 'none');
    node.classList.toggle('svp-noclamp', clamp <= 0);
    grid.innerHTML = items.map(function (s) {
      var img = bgUrl(s.image), idx = all.indexOf(s), href = svcHref(s);
      var lab = txt(s.cta && s.cta.label) || 'Learn more';
      var tag = href ? 'a' : 'div';
      return '<' + tag + ' class="svc svp"' + (href ? ' ' + linkAttrs(href) : '') + (idx >= 0 ? ' data-lpe="list:services:' + idx + ':title"' : '') + '>' +
        '<span class="svp-media' + (img && svpImgStyle(s) && /scale/.test(svpImgStyle(s)) ? ' svp-zoom' : '') + '">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(s.title || '') + '" loading="lazy"' + (svpImgStyle(s) ? ' style="' + svpImgStyle(s) + '"' : '') + '>' : (icon(s.icon) ? '<span class="svp-ico">' + icon(s.icon) + '</span>' : '')) + '</span>' +
        '<span class="svp-body">' + (img && SV.photoIconBadge === true && icon(s.icon) ? '<span class="svp-badge-ic" aria-hidden="true">' + icon(s.icon) + '</span>' : '') +
        (txt(s.title) ? '<h3>' + esc(s.title) + '</h3>' : '') +
        (txt(s.body) ? '<p>' + esc(s.body) + '</p>' : '') +
        (href ? '<span class="svp-more"' + (SV.photoMore === 'arrow' ? ' aria-label="' + esc(lab) + '"' : '') + '>' + (SV.photoMore === 'arrow' ? '' : esc(lab)) + ARROW + '</span>' : '') + '</span></' + tag + '>';
    }).join('');
    var side = SV.photoHeadSide === true;
    node.classList.toggle('svp-side', side);
    node.classList.toggle('svp-badge', SV.photoIconBadge === true);
    node.classList.toggle('svp-arrow', SV.photoMore === 'arrow');
    var head = node.querySelector('.section-head');
    if (head && SV.photoHeadSplit === true && !head.querySelector('.svn-lead')) {
      var lead = document.createElement('div');
      lead.className = 'svn-lead';
      lead.setAttribute('data-lpl', 'svn');
      var kids = head.querySelectorAll(':scope > .eyebrow, :scope > h2');
      for (var k = 0; k < kids.length; k++) lead.appendChild(kids[k]);
      head.insertBefore(lead, head.firstChild);
    }
    var more = txt(SV.photoLinkLabel);
    var moreCls = SV.photoLinkStyle === 'button' ? 'lpl-btn svp-btn' : 'lpl-link';
    var moreHtml = more ? '<p class="svn-more svp-after" data-lpl="svp"><a class="' + moreCls + '" data-lpe="photoLinkLabel" ' + linkAttrs(hrefOf(SV.photoLinkHref, contactHref())) + '>' + esc(more) + ARROW + '</a></p>' : '';
    if (side && head) {
      // Heading column beside the cards: the link sits under the intro.
      if (moreHtml) head.insertAdjacentHTML('beforeend', moreHtml);
    } else if (moreHtml) grid.insertAdjacentHTML('afterend', moreHtml);
  }

  /* ---------- Services: big photo beside a heading, intro and icon points ---------- */
  function servicesFeature(node, C, SV) {
    var wrap = node.querySelector('.wrap'); if (!wrap) return;
    // This page's own points (sections.services.featureItems) — once there is a list, even an
    // empty one, only it is shown; before any points are added, the site's service list.
    var hasOwn = Array.isArray(SV.featureItems);
    var own = live(SV.featureItems).filter(function (x) { return txt(x.title) || txt(x.text); });
    var items = hasOwn ? own.map(function (x) { return { icon: x.icon, image: x.image, title: x.title, body: x.text }; })
      : siteServices(C).filter(function (x) { return txt(x.title); }).map(function (x) { return { icon: x.icon, image: '', title: x.title, body: x.body }; });
    var pic = bgUrl(SV.featureImage);
    var cap = txt(SV.featureCaption);
    wrap.insertAdjacentHTML('afterbegin', '<figure class="svf-media" data-lpl="svf" data-lpe="featureImage">' +
      (pic ? '<img src="' + esc(pic) + '" alt="" loading="lazy">' : '<span class="svf-ph"></span>') +
      (cap ? '<figcaption>' + esc(cap) + '</figcaption>' : '') + '</figure>');
    if (!items.length) return;
    var listKey = own.length ? 'servicesFeatureItems' : '';
    wrap.insertAdjacentHTML('beforeend', '<ul class="svf-list" data-lpl="svf">' + items.map(function (it, i) {
      var im = bgUrl(it.image);
      var media = im ? '<img src="' + esc(im) + '" alt="" loading="lazy">' : (icon(it.icon) || CHECK);
      return '<li' + (listKey ? ' data-lpe="list:' + listKey + ':' + i + ':title"' : '') + '><span class="svf-ic">' + media + '</span><div>' +
        (txt(it.title) ? '<h3>' + esc(it.title) + '</h3>' : '') + (txt(it.body) ? '<p>' + esc(it.body) + '</p>' : '') + '</div></li>';
    }).join('') + '</ul>');
  }

  /* ---------- Activity counter: compact strip ---------- */
  function activityCounter(C) {
    var node = sec('activityCounter'); if (!node) return;
    var AC = (C.sections && C.sections.activityCounter) || {};
    var strip = AC.style === 'strip';
    node.classList.toggle('ac-strip', strip);
    var noHead = strip && !txt(AC.eyebrow) && !txt(AC.heading) && !txt(AC.intro);
    node.classList.toggle('ac-nohead', noHead);
  }

  /* ---------- Text box: icon features, button, tag eyebrow ---------- */
  function textBox(C) {
    var node = sec('textBox'); if (!node) return;
    var TB = (C.sections && C.sections.textBox) || {};
    node.classList.toggle('tbx-tag', TB.eyebrowStyle === 'tag');
    clear(node, 'tbx');
    clear(node, 'tbb');
    var bandOn = TB.layout === 'band';
    node.classList.toggle('tbx-band', bandOn);
    node.classList.toggle('tbx-band-dark', bandOn && TB.bandTone === 'dark');
    if (bandOn) { textBand(node, C, TB); return; }
    var blocksOn = TB.layout === 'blocks';
    node.classList.toggle('tbx-blocks', blocksOn);
    clear(node, 'tbk');
    if (blocksOn) {
      node.insertAdjacentHTML('afterbegin', '<div class="wrap tbk-wrap" data-lpl="tbk">' + lpbRender(TB.blocks || '') + '</div>');
      lpbEnquiry(node);
      lpbPopups();
      return;
    }
    var bleed = TB.layout === 'bleed';
    node.classList.toggle('tbx-bleed', bleed);
    node.classList.toggle('tbl-left', bleed && TB.imageSide === 'left');
    ['soft', 'tint', 'dark'].forEach(function (t) { node.classList.toggle('lpl-tone-' + t, bleed && TB.bleedTone === t); });
    if (bleed) { textBleed(node, C, TB); return; }
    var host = node.querySelector('.tb-text'); if (!host) return;
    var feats = live(TB.features).filter(function (f) { return txt(f.text); });
    var html = '';
    if (feats.length) {
      html += '<ul class="tbx-feats" data-lpl="tbx">' + feats.map(function (f) {
        return '<li>' + (icon(f.icon) ? '<span class="tbx-fic">' + icon(f.icon) + '</span>' : '<span class="tbx-fic tbx-dot">' + CHECK + '</span>') +
          '<span>' + esc(f.text) + '</span></li>';
      }).join('') + '</ul>';
    }
    if (txt(TB.ctaLabel)) {
      html += '<a class="lpl-btn lpl-btn-outline tbx-cta" data-lpl="tbx" ' + linkAttrs(hrefOf(TB.ctaHref, contactHref())) + '>' + esc(TB.ctaLabel) + ARROW + '</a>';
    }
    node.classList.toggle('tbx-has-feats', feats.length > 0);
    if (html) host.insertAdjacentHTML('beforeend', html);
  }

  /* ---------- Text box: brand band (spec rows, ticks, photo or box drawing) ---------- */
  /** "GVM: 4.5 tonne" or "GVM — 4.5 tonne" → spec row; anything else → tick item. */
  function specOf(t) {
    var m = /^(.{1,40}?)\s*(?::|\u2014|\u2013|\s-\s)\s*(.+)$/.exec(txt(t));
    return m ? { label: m[1], value: m[2] } : null;
  }
  function boxFigure(L, W, H, lift) {
    L = esc(txt(L)); W = esc(txt(W)); H = esc(txt(H)); lift = esc(txt(lift));
    return '<svg class="tbb-box" viewBox="0 0 640 400" role="img" aria-label="' + [L && L + ' long', W && W + ' wide', H && H + ' high'].filter(Boolean).join(', ') + '">' +
      '<g fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"><path d="M60 140 L380 140 L380 320 L60 320 Z"/><path d="M60 140 L160 80 L480 80 L380 140"/><path d="M480 80 L480 260 L380 320"/></g>' +
      '<g fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1.5" stroke-dasharray="5 5"><path d="M60 320 L160 260 L480 260"/><path d="M160 80 L160 260"/></g>' +
      (lift ? '<path d="M380 320 L480 260 L480 300 L380 360 Z" fill="#000" opacity=".3"/>' : '') +
      '<g fill="currentColor" font-weight="800" font-size="22">' +
      (L ? '<path d="M60 350 L380 350 M60 343 v14 M380 343 v14" stroke="currentColor" stroke-width="1.5"/><text x="220" y="380" text-anchor="middle">' + L + ' long</text>' : '') +
      (H ? '<path d="M30 140 L30 320 M23 140 h14 M23 320 h14" stroke="currentColor" stroke-width="1.5"/><text x="-230" y="20" transform="rotate(-90)" text-anchor="middle">' + H + ' high</text>' : '') +
      // Width runs along the box's top-left depth edge, offset outwards, with end ticks.
      (W ? '<path d="M52 126 L152 66 M49 121 L55 131 M149 61 L155 71" stroke="currentColor" stroke-width="1.5"/><text x="94" y="82" text-anchor="middle" transform="rotate(-31 94 82)">' + W + ' wide</text>' : '') +
      (lift ? '<text x="500" y="300" font-size="15" font-weight="700">' + lift + '</text>' : '') +
      '</g><text x="630" y="40" text-anchor="end" font-size="14" fill="currentColor" fill-opacity=".75">Dimensions are approximate</text></svg>';
  }
  function textBand(node, C, TB) {
    var feats = liveIdx(TB.features).filter(function (x) { return txt(x.it.text); });
    var specs = [], ticks = [];
    feats.forEach(function (x) { var sp = specOf(x.it.text); if (sp) specs.push({ sp: sp, i: x.i }); else ticks.push(x); });
    var hasBox = !!(txt(TB.dimLength) || txt(TB.dimWidth) || txt(TB.dimHeight));
    var img = bgUrl(TB.image);
    var lines = function (v) { return esc(v).replace(/\n/g, '<br>'); };
    var html = '<div class="wrap tbb" data-lpl="tbb"><div class="tbb-text">' +
      (txt(TB.eyebrow) ? '<span class="tbb-eyebrow" data-lpe="eyebrow">' + esc(TB.eyebrow) + '</span>' : '') +
      (txt(TB.heading) ? '<h2 class="tbb-h" data-lpe="heading">' + esc(TB.heading) + '</h2>' : '') +
      (txt(TB.intro) ? '<p class="tbb-intro" data-lpe="intro">' + lines(TB.intro) + '</p>' : '') +
      (txt(TB.content) ? '<div class="tbb-content" data-lpe="content">' + lines(TB.content) + '</div>' : '') +
      (specs.length ? '<dl class="tbb-specs">' + specs.map(function (x) {
        return '<div data-lpe="list:textBoxFeatures:' + x.i + ':text"><dt>' + esc(x.sp.label) + '</dt><dd>' + esc(x.sp.value) + '</dd></div>';
      }).join('') + '</dl>' : '') +
      (ticks.length ? '<ul class="tbb-ticks">' + ticks.map(function (x) {
        return '<li data-lpe="list:textBoxFeatures:' + x.i + ':text">' + (icon(x.it.icon) || CHECK) + '<span>' + esc(x.it.text) + '</span></li>';
      }).join('') + '</ul>' : '') +
      (txt(TB.ctaLabel) ? '<a class="lpl-btn tbb-cta" data-lpe="ctaLabel" ' + linkAttrs(hrefOf(TB.ctaHref, contactHref())) + '>' + esc(TB.ctaLabel) + ARROW + '</a>' : '') +
      '</div>' +
      (hasBox ? '<div class="tbb-fig" data-lpe="dimLength">' + boxFigure(TB.dimLength, TB.dimWidth, TB.dimHeight, TB.dimLift) + '</div>'
        : (img ? '<div class="tbb-fig tbb-photo" data-lpe="image"><img src="' + esc(img) + '" alt="' + esc(TB.imageAlt || '') + '" loading="lazy"></div>' : '')) +
      '</div>';
    node.insertAdjacentHTML('afterbegin', html);
  }

  /* ---------- Text box: split with a photo that runs to the page edge ---------- */
  function textBleed(node, C, TB) {
    node.classList.toggle('tbl-feats-side', TB.featuresSide === true);
    var img = bgUrl(TB.image);
    var lines = function (v) { return esc(v).replace(/\n/g, '<br>'); };
    var feats = live(TB.features).filter(function (f) { return txt(f.text); });
    var featList = '<ul class="tbx-feats">' + feats.map(function (f) {
      var t = esc(f.text).replace(/\(([^)]*)\)\s*$/, '<br><span class="tbx-sub">($1)</span>');
      return '<li>' + (icon(f.icon) ? '<span class="tbx-fic">' + icon(f.icon) + '</span>' : '<span class="tbx-fic tbx-dot">' + CHECK + '</span>') + '<span>' + (TB.featuresSide === true ? t : esc(f.text)) + '</span></li>';
    }).join('') + '</ul>';
    node.insertAdjacentHTML('afterbegin', '<div class="tbl" data-lpl="tbb"><div class="tbl-text"><div class="tbl-in">' +
      (txt(TB.eyebrow) ? '<span class="eyebrow tbl-eyebrow" data-lpe="eyebrow">' + esc(TB.eyebrow) + '</span>' : '') +
      (txt(TB.heading) ? '<h2 class="tbl-h" data-lpe="heading">' + lines(TB.heading) + '</h2>' : '') +
      (txt(TB.intro) ? '<p class="tbl-intro" data-lpe="intro">' + lines(TB.intro) + '</p>' : '') +
      (txt(TB.content) ? '<div class="tbl-content" data-lpe="content">' + lines(TB.content) + '</div>' : '') +
      (feats.length && TB.featuresSide !== true ? featList : '') +
      (txt(TB.ctaLabel) ? '<a class="lpl-btn lpl-btn-outline tbx-cta" data-lpe="ctaLabel" ' + linkAttrs(hrefOf(TB.ctaHref, contactHref())) + '>' + esc(TB.ctaLabel) + ARROW + '</a>' : '') +
      '</div>' + (feats.length && TB.featuresSide === true ? '<div class="tbl-side">' + featList + '</div>' : '') + '</div>' +
      '<div class="tbl-media" data-lpe="image">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(TB.imageAlt || '') + '" loading="lazy">' : '') + '</div></div>');
  }

  /* ---------- Reviews: summary row, dark band, Google badge ---------- */
  function reviews(C) {
    var node = sec('reviews'); if (!node) return;
    var RV = (C.sections && C.sections.reviews) || {};
    node.classList.toggle('rv-quotes', RV.layout === 'quotes');
    node.classList.toggle('rv-qstars', RV.layout === 'quotes' && RV.quoteStars === true);
    node.classList.toggle('rv-dark', RV.theme === 'dark');
    var bg = bgUrl(RV.bgImage);
    if (RV.theme === 'dark' && bg) node.style.setProperty('--rv-dark-img', 'url("' + bg + '")');
    else node.style.removeProperty('--rv-dark-img');
    clear(node, 'rv');
    var S = { rating: RV.summaryRating, text: RV.summaryText, ctaLabel: RV.summaryCtaLabel, ctaHref: RV.summaryCtaHref };
    var head = node.querySelector('.section-head');
    // "View all" needs somewhere to go (e.g. the Google reviews page); without a link it is hidden.
    var hasBtn = !!(txt(S.ctaLabel) && txt(S.ctaHref));
    var hasSum = !!(txt(S.rating) || txt(S.text) || hasBtn);
    node.classList.toggle('rv-has-summary', hasSum);
    if (head && hasSum) {
      var stars = '';
      for (var i = 0; i < 5; i++) stars += '<span class="rv-sstar">★</span>';
      var line = [txt(S.rating), txt(S.text)].filter(Boolean).join(' ');
      head.insertAdjacentHTML('beforeend', '<div class="rv-summary" data-lpl="rv">' +
        (txt(S.rating) || txt(S.text) ? '<span class="rv-sstars" aria-hidden="true">' + stars + '</span><span class="rv-stext">' + esc(line) + '</span>' : '') +
        (hasBtn ? '<a class="lpl-btn lpl-btn-ghost rv-sbtn" ' + linkAttrs(hrefOf(S.ctaHref, '#reviews')) + '>' + esc(S.ctaLabel) + ARROW + '</a>' : '') +
        '</div>');
    }
    var cards = node.querySelectorAll('.reviews .review');
    for (var c = 0; c < cards.length; c++) {
      if (RV.badge === 'google') cards[c].insertAdjacentHTML('beforeend', '<span class="rv-gbadge" data-lpl="rv">' + GOOGLE_G + '</span>');
      if (RV.theme === 'dark') {
        var who = cards[c].querySelector('.who');
        if (who) {
          var name = txt(who.textContent).replace(/^[—–-]\s*/, '');
          if (name) who.insertAdjacentHTML('afterbegin', '<span class="rv-av" data-lpl="rv" aria-hidden="true">' + esc(name.charAt(0).toUpperCase()) + '</span>');
        }
      }
    }
  }

  /* ---------- About Us: location layout ---------- */
  function aboutUs(C) {
    var node = sec('aboutUs'); if (!node) return;
    var AU = (C.sections && C.sections.aboutUs) || {};
    var on = AU.layout === 'location';
    node.classList.toggle('au-is-location', on);
    node.classList.toggle('au-is-profile', AU.layout === 'profile');
    node.classList.toggle('au-is-ticks', AU.layout === 'ticks');
    clear(node, 'au');
    if (AU.layout === 'profile') { aboutProfile(node, C, AU); return; }
    if (AU.layout === 'ticks') {
      // Ticks: picture | eyebrow, heading, intro | a tick list (ticks: ['…'] or ticks: [{text}]).
      var tk = (Array.isArray(AU.ticks) ? AU.ticks : []).map(function (t) { return txt(t && typeof t === 'object' ? t.text : t); }).filter(Boolean);
      var ti = bgUrl(AU.image);
      node.insertAdjacentHTML('afterbegin', '<div class="wrap aut" data-lpl="au">' +
        (ti ? '<div class="aut-media"><img src="' + esc(ti) + '" alt="' + esc(AU.imageAlt || '') + '" loading="lazy"></div>' : '') +
        '<div class="aut-text">' + (txt(AU.eyebrow) ? '<span class="eyebrow aut-eyebrow" data-lpe="eyebrow">' + esc(AU.eyebrow) + '</span>' : '') +
        (txt(AU.heading) ? '<h2 class="aut-h" data-lpe="heading">' + esc(AU.heading) + '</h2>' : '') +
        (txt(AU.intro) ? '<p class="aut-intro" data-lpe="intro">' + esc(AU.intro).replace(/\n/g, '<br>') + '</p>' : '') + '</div>' +
        (tk.length ? '<ul class="aut-ticks">' + tk.map(function (t) { return '<li><span class="aut-tick" aria-hidden="true">' + icon('check') + '</span>' + esc(t) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>');
      return;
    }
    if (!on) return;
    var addr = txt(AU.address);
    var hours = txt(AU.hours);
    var q = txt(AU.mapQuery) || addr.replace(/\n+/g, ', ');
    var img = bgUrl(AU.image);
    var feats = live(AU.features).filter(function (f) { return txt(f.text); });
    var lines = function (s) { return esc(s).replace(/\n/g, '<br>'); };
    var dir = q ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q) : '';
    var html = '<div class="wrap aul" data-lpl="au"><div class="aul-text">' +
      (txt(AU.eyebrow) ? '<span class="eyebrow aul-eyebrow">' + esc(AU.eyebrow) + '</span>' : '') +
      (txt(AU.heading) ? '<h2 class="aul-h">' + esc(AU.heading) + '</h2>' : '') +
      (addr ? '<div class="aul-row"><span class="aul-ic">' + icon('map-pin') + '</span><p>' + lines(addr) + '</p></div>' : '') +
      (hours ? '<div class="aul-row"><span class="aul-ic">' + icon('clock') + '</span><p class="aul-hours">' + lines(hours) + '</p></div>' : '') +
      (txt(AU.intro) ? '<p class="aul-intro">' + lines(AU.intro) + '</p>' : '') +
      ((txt(AU.ctaLabel) && dir) ? '<a class="lpl-btn aul-cta" ' + linkAttrs(dir) + '>' + esc(AU.ctaLabel) + ARROW + '</a>' : '') +
      '</div>' +
      (q ? '<div class="aul-map"><iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=14&output=embed"></iframe></div>' : '') +
      ((img || feats.length) ? '<div class="aul-photo"' + (img ? ' style="background-image:url(&quot;' + esc(img) + '&quot;)"' : '') + '>' +
        (feats.length ? '<ul class="aul-feats">' + feats.map(function (f) {
          return '<li><span class="aul-fic">' + (icon(f.icon) || CHECK) + '</span>' + esc(f.text) + '</li>';
        }).join('') + '</ul>' : '') + '</div>' : '') +
      '</div>';
    node.insertAdjacentHTML('afterbegin', html);
  }

  /* ---------- About Us: profile (text, focus card, expertise cards | sidebar card) ----------
   * heading + intro (blank line = new paragraph); focusTitle, focusIntro, focusIcon, focusItems[{title,text}];
   * expertiseTitle, expertise[{icon,title,text}]; sidebar: qualsTitle + features[{icon,text}],
   * summaryIcon / summaryTitle / summaryText, membershipsIcon / membershipsTitle / membershipsImage,
   * memberships[{text}]. Empty parts are left out. */
  function aboutProfile(node, C, AU) {
    var paras = function (s) { return txt(s).split(/\n\s*\n/).map(function (p) { return '<p>' + esc(p.trim()).replace(/\n/g, '<br>') + '</p>'; }).join(''); };
    var focus = live(AU.focusItems).filter(function (f) { return txt(f.title) || txt(f.text); });
    var exp = live(AU.expertise).filter(function (f) { return txt(f.title) || txt(f.text); });
    var quals = live(AU.features).filter(function (f) { return txt(f.text); });
    var mems = live(AU.memberships).filter(function (f) { return txt(f.text); });
    var h2 = function (t, k) { return '<h2 class="aup-h" data-lpe="' + k + '"><i aria-hidden="true"></i>' + esc(t) + '</h2>'; };
    var main = '' +
      (txt(AU.heading) ? h2(AU.heading, 'heading') : '') +
      (txt(AU.intro) ? '<div class="aup-text" data-lpe="intro">' + paras(AU.intro) + '</div>' : '') +
      ((txt(AU.focusTitle) || focus.length) ? '<div class="aup-focus">' +
        '<div class="aup-focus-head">' + (icon(AU.focusIcon) ? '<span class="aup-focus-ic">' + icon(AU.focusIcon) + '</span>' : '') +
          '<div>' + (txt(AU.focusTitle) ? '<h3 data-lpe="focusTitle">' + esc(AU.focusTitle) + '</h3>' : '') + (txt(AU.focusIntro) ? '<p data-lpe="focusIntro">' + esc(AU.focusIntro) + '</p>' : '') + '</div></div>' +
        (focus.length ? '<ol class="aup-focus-list">' + focus.map(function (f, i) {
          return '<li data-lpe="list:aboutUsFocus:' + i + ':title"><span class="aup-num">' + (i + 1) + '</span><div>' + (txt(f.title) ? '<strong>' + esc(f.title) + '</strong>' : '') + (txt(f.text) ? '<span>' + esc(f.text) + '</span>' : '') + '</div></li>';
        }).join('') + '</ol>' : '') + '</div>' : '') +
      ((txt(AU.expertiseTitle) || exp.length) ? (txt(AU.expertiseTitle) ? h2(AU.expertiseTitle, 'expertiseTitle') : '') +
        (exp.length ? '<div class="aup-exp" style="--aup-cols:' + Math.min(4, exp.length) + '">' + exp.map(function (f, i) {
          return '<div class="aup-card" data-lpe="list:aboutUsExpertise:' + i + ':title">' + (icon(f.icon) ? '<span class="aup-card-ic">' + icon(f.icon) + '</span>' : '') +
            (txt(f.title) ? '<strong>' + esc(f.title) + '</strong>' : '') + (txt(f.text) ? '<span>' + esc(f.text) + '</span>' : '') + '</div>';
        }).join('') + '</div>' : '') : '');
    var memImg = bgUrl(AU.membershipsImage);
    var side = '' +
      ((txt(AU.qualsTitle) || quals.length) ? '<div class="aup-sb">' + (txt(AU.qualsTitle) ? '<h3 data-lpe="qualsTitle">' + esc(AU.qualsTitle) + '</h3>' : '') +
        '<ul class="aup-quals">' + quals.map(function (f, i) {
          return '<li data-lpe="list:aboutUsFeatures:' + i + ':text"><span class="aup-q-ic">' + (icon(f.icon) || CHECK) + '</span><span>' + esc(f.text).replace(/\s\(([^)]*)\)\s*$/, '<br>($1)') + '</span></li>';
        }).join('') + '</ul></div>' : '') +
      ((txt(AU.summaryTitle) || txt(AU.summaryText)) ? '<div class="aup-sb">' + '<div class="aup-sb-head">' + (icon(AU.summaryIcon) ? '<span class="aup-sb-ic">' + icon(AU.summaryIcon) + '</span>' : '') +
        (txt(AU.summaryTitle) ? '<h3 data-lpe="summaryTitle">' + esc(AU.summaryTitle) + '</h3>' : '') + '</div>' +
        (txt(AU.summaryText) ? '<div class="aup-sb-text" data-lpe="summaryText">' + paras(AU.summaryText) + '</div>' : '') + '</div>' : '') +
      ((txt(AU.membershipsTitle) || mems.length || memImg) ? '<div class="aup-sb">' + '<div class="aup-sb-head">' + (icon(AU.membershipsIcon) ? '<span class="aup-sb-ic">' + icon(AU.membershipsIcon) + '</span>' : '') +
        (txt(AU.membershipsTitle) ? '<h3 data-lpe="membershipsTitle">' + esc(AU.membershipsTitle) + '</h3>' : '') + '</div>' +
        (memImg ? '<img class="aup-mem-img" src="' + esc(memImg) + '" alt="' + esc(AU.membershipsImageAlt || '') + '" loading="lazy">' : '') +
        (mems.length ? '<ul class="aup-mems">' + mems.map(function (f, i) {
          return '<li data-lpe="list:aboutUsMemberships:' + i + ':text"><span class="aup-m-ic">' + CHECK + '</span><span>' + esc(f.text) + '</span></li>';
        }).join('') + '</ul>' : '') + '</div>' : '');
    node.insertAdjacentHTML('afterbegin', '<div class="wrap aup" data-lpl="au"><div class="aup-main">' + main + '</div>' +
      (side ? '<aside class="aup-side">' + side + '</aside>' : '') + '</div>');
  }

  /* ---------- Special offer: photo banner ---------- */
  function specialOffer(C) {
    var node = sec('specialOffer'); if (!node) return;
    var SO = (C.sections && C.sections.specialOffer) || {};
    var on = SO.layout === 'banner';
    node.classList.toggle('so-banner', on);
    var bg = bgUrl(SO.bgImage);
    if (on && bg) node.style.setProperty('--so-bg', 'url("' + bg + '")'); else node.style.removeProperty('--so-bg');
    var cta = node.querySelector('.so-cta');
    if (cta) {
      var want = txt(SO.ctaHref) ? hrefOf(SO.ctaHref, contactHref()) : (on ? bookingHref() : '');
      if (want) cta.setAttribute('href', want);
      if (on && !cta.querySelector('.lpl-arrow')) cta.insertAdjacentHTML('beforeend', ARROW);
    }
    if (!on) return;
    var pts = node.querySelector('.so-points');
    var items = live(SO.points).filter(function (p) { return txt(p.text); });
    if (pts && items.length) {
      pts.innerHTML = items.map(function (p) {
        return '<span class="so-pt"><span class="so-pic">' + (icon(p.icon) || CHECK) + '</span>' + esc(p.text) + '</span>';
      }).join('');
    }
  }

  /* ---------- How it works: side photo + callout ---------- */
  function serviceProcess(C) {
    var node = sec('serviceProcess'); if (!node) return;
    var SP = (C.sections && C.sections.serviceProcess) || {};
    var img = bgUrl(SP.sideImage);
    var co = { title: SP.calloutTitle, text: SP.calloutText, linkLabel: SP.calloutLinkLabel, linkHref: SP.calloutLinkHref, icon: SP.calloutIcon };
    var hasCo = !!(txt(co.title) || txt(co.text));
    var numbered = SP.layout === 'numbered';
    var journey = SP.layout === 'journey';
    var milestone = SP.layout === 'milestone';
    node.classList.toggle('sp-numbered', numbered);
    node.classList.toggle('sp-journey', journey);
    node.classList.toggle('sp-milestone', milestone);
    ['soft', 'tint', 'dark'].forEach(function (t) { node.classList.toggle('lpl-tone-' + t, (journey || milestone) && SP.journeyTone === t); });
    node.classList.toggle('sp-has-side', !!img && !numbered && !journey);
    clear(node, 'sp');
    stepImages(node, SP);
    if (milestone) { spMilestone(node, SP, co); return; }
    if (journey) {
      var jh = node.querySelector('.section-head');
      if (jh && txt(co.linkLabel)) jh.insertAdjacentHTML('beforeend', '<a class="lpl-link" data-lpl="sp" data-lpe="calloutLinkLabel" ' + linkAttrs(hrefOf(co.linkHref, contactHref())) + '>' + esc(co.linkLabel) + ARROW + '</a>');
      return;
    }
    if (numbered) {
      // Callout panel under the steps; the button calls the business unless a link is set.
      if (!hasCo) return;
      var wrapN = node.querySelector('.wrap'); if (!wrapN) return;
      var ph = phoneOf(C);
      var btn = txt(co.linkLabel)
        ? '<a class="lpl-btn lpl-btn-outline sp-co-btn" data-lpe="calloutLinkLabel" ' + linkAttrs(hrefOf(co.linkHref, contactHref())) + '>' + esc(co.linkLabel) + ARROW + '</a>'
        : (ph ? '<a class="lpl-btn lpl-btn-outline sp-co-btn" data-lpe="calloutLinkLabel" href="' + esc(ph.href) + '">' + icon('phone') + 'Call ' + esc(ph.text) + '</a>' : '');
      wrapN.insertAdjacentHTML('beforeend', '<div class="sp-co" data-lpl="sp"><div>' +
        (txt(co.title) ? '<h3 data-lpe="calloutTitle">' + esc(co.title) + '</h3>' : '') +
        (txt(co.text) ? '<p data-lpe="calloutText">' + esc(co.text) + '</p>' : '') + '</div>' + btn + '</div>');
      return;
    }
    if (!img) return;
    var wrap = node.querySelector('.wrap'); if (!wrap) return;
    wrap.insertAdjacentHTML('beforeend', '<div class="sp-side" data-lpl="sp"><img src="' + esc(img) + '" alt="" loading="lazy">' +
      (hasCo ? '<div class="sp-callout">' + (txt(co.title) ? '<strong>' + esc(co.title) + '</strong>' : '') +
        '<div class="sp-c-body">' + (icon(co.icon || 'map-pin') ? '<span class="sp-c-ic">' + icon(co.icon || 'map-pin') + '</span>' : '') +
        '<div>' + (txt(co.text) ? '<p>' + esc(co.text) + '</p>' : '') +
        (txt(co.linkLabel) ? '<a ' + linkAttrs(hrefOf(co.linkHref, contactHref())) + '>' + esc(co.linkLabel) + ARROW + '</a>' : '') +
        '</div></div></div>' : '') + '</div>');
  }

  /* ---------- How it works: "Milestone" — big figure | heading, intro, link + watermark ---------- */
  function spMilestone(node, SP, co) {
    var wrap = node.querySelector('.wrap'); if (!wrap) return;
    var fig = txt(SP.msFigure);
    if (fig) wrap.insertAdjacentHTML('afterbegin', '<div class="spm-fig" data-lpl="sp" data-lpe="msFigure">' + esc(fig) + '</div>');
    var head = node.querySelector('.section-head');
    if (head && txt(co.linkLabel)) head.insertAdjacentHTML('beforeend', '<a class="spm-link" data-lpl="sp" data-lpe="calloutLinkLabel" ' + linkAttrs(hrefOf(co.linkHref, contactHref())) + '>' + esc(co.linkLabel) + ARROW + '</a>');
    var wm = bgUrl(SP.msWatermark);
    node.classList.toggle('spm-has-wm', !!wm);
    if (wm) {
      var op = parseInt(SP.msWatermarkOpacity, 10); if (isNaN(op)) op = 35; op = Math.max(5, Math.min(100, op));
      node.insertAdjacentHTML('afterbegin', '<div class="spm-wm" data-lpl="sp" aria-hidden="true" style="background-image:url(&quot;' + esc(wm) + '&quot;);opacity:' + (op / 100) + '"></div>');
    }
  }

  /* ---------- FAQ: two columns + view all ---------- */
  function faq(C) {
    var node = sec('faq'); if (!node) return;
    var FQ = (C.sections && C.sections.faq) || {};
    var split = FQ.layout === 'split';
    node.classList.toggle('faq-split', split);
    node.classList.toggle('faq-2col', Number(FQ.columns) === 2 && !split);
    clear(node, 'fq');
    var head = node.querySelector('.section-head');
    var has = !!txt(FQ.ctaLabel);
    node.classList.toggle('faq-has-cta', has);
    if (head && has) {
      if (txt(FQ.ctaHref)) {
        head.insertAdjacentHTML('beforeend', '<a class="lpl-btn lpl-btn-outline faq-all" data-lpl="fq" ' + linkAttrs(hrefOf(FQ.ctaHref, '#faq')) + '>' + esc(FQ.ctaLabel) + ARROW + '</a>');
      } else {
        // No separate FAQ page: the button opens (and closes) every answer here.
        head.insertAdjacentHTML('beforeend', '<button type="button" class="lpl-btn lpl-btn-outline faq-all" data-lpl="fq" aria-expanded="false">' + esc(FQ.ctaLabel) + ARROW + '</button>');
        var btn = head.querySelector('button.faq-all');
        btn.addEventListener('click', function () {
          var all = node.querySelectorAll('.faq details');
          var open = btn.getAttribute('aria-expanded') !== 'true';
          for (var k = 0; k < all.length; k++) { if (open) all[k].setAttribute('open', ''); else all[k].removeAttribute('open'); }
          btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
      }
    }
    // A question saved without an answer opens to a short "ask us" line instead of
    // an empty panel (two-column layout, or when sections.faq.emptyAnswer is set).
    var fb = txt(FQ.emptyAnswer);
    if (Number(FQ.columns) === 2 || split || fb) {
      var ph = txt(C.phone).replace(/[^0-9+]/g, '');
      var phText = txt(C.phoneText) || txt(C.phone);
      var fbHtml = fb ? esc(fb) : (ph
        ? 'Good question \u2014 call us on <a href="tel:' + esc(ph) + '">' + esc(phText) + '</a> and we\u2019ll answer it for you.'
        : 'Good question \u2014 get in touch and we\u2019ll answer it for you.');
      var ds = node.querySelectorAll('.faq details');
      for (var i = 0; i < ds.length; i++) {
        var p = ds[i].querySelector('p');
        var empty = !p || !txt(p.textContent) || p.getAttribute('data-lpl-fb') === '1';
        ds[i].classList.toggle('faq-noans', empty);
        if (!empty) continue;
        if (!p) { p = document.createElement('p'); ds[i].appendChild(p); }
        p.setAttribute('data-lpl-fb', '1');
        p.innerHTML = fbHtml;
      }
    }
  }

  function phoneOf(C) {
    var ph = txt(C.phone).replace(/[^0-9+]/g, '');
    return ph ? { href: 'tel:' + ph, text: txt(C.phoneText) || txt(C.phone) } : null;
  }
  /** List items with their index in the saved list (so the editor can find the row). */
  function liveIdx(list) {
    return (Array.isArray(list) ? list : []).map(function (it, i) { return { it: it, i: i }; })
      .filter(function (x) { return x.it && x.it.on !== false; });
  }

  /* ---------- Map & Hours app (sections.mapHours) ---------- */
  function mapHours(C) {
    var node = sec('mapHours'); if (!node) return;
    var M = (C.sections && C.sections.mapHours) || {};
    node.classList.toggle('mh-map-left', M.mapSide === 'left');
    node.classList.toggle('mh-dark', M.tone === 'dark');
    node.classList.toggle('mh-grey', M.tone === 'grey');
    node.classList.toggle('mh-mapgrey', M.mapStyle === 'grey');
    node.classList.toggle('mh-bleed', M.layout === 'bleed');
    if (M.on !== true) { clear(node, 'mh'); return; }
    var addr = txt(M.address);
    var pin = txt(M.mapQuery);
    var q = pin || addr.replace(/\s*\n+\s*/g, ', ');
    var zoom = Math.min(20, Math.max(3, Math.round(Number(M.mapZoom) || 15)));
    var rows = liveIdx(M.rows).filter(function (x) { return txt(x.it.label) || txt(x.it.value); });
    var ph = M.showPhone === false ? null : phoneOf(C);
    var dir = q ? 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q) : '';
    var lines = function (s) { return esc(s).replace(/\n/g, '<br>'); };
    var block = function (ic, title, body, lpe) {
      return '<div class="mh-block"' + (lpe ? ' data-lpe="' + lpe + '"' : '') + '><span class="mh-ic">' + icon(ic) + '</span><div class="mh-bbody">' +
        (title ? '<strong class="mh-bt">' + esc(title) + '</strong>' : '') + body + '</div></div>';
    };
    var text = (txt(M.eyebrow) ? '<span class="eyebrow mh-eyebrow" data-lpe="eyebrow">' + esc(M.eyebrow) + '</span>' : '') +
      (txt(M.heading) ? '<h2 class="mh-h" data-lpe="heading">' + esc(M.heading) + '</h2>' : '') +
      (txt(M.intro) ? '<p class="mh-intro" data-lpe="intro">' + lines(M.intro) + '</p>' : '') +
      '<div class="mh-blocks">' +
      (addr ? block('map-pin', txt(M.addressTitle) || 'Address', '<p class="mh-addr">' + lines(addr) + '</p>', 'address') : '') +
      (rows.length ? block('clock', txt(M.hoursTitle) || 'Opening hours', '<dl class="mh-hours">' + rows.map(function (x) {
        return '<div class="mh-row"><dt data-lpe="list:mapHoursRows:' + x.i + ':label">' + esc(x.it.label) + '</dt>' +
          '<dd data-lpe="list:mapHoursRows:' + x.i + ':value">' + esc(x.it.value) + '</dd></div>';
      }).join('') + '</dl>', '') : '') +
      (ph ? block('phone', txt(M.phoneTitle) || 'Phone', '<a class="mh-phone" href="' + esc(ph.href) + '">' + esc(ph.text) + '</a>', 'showPhone') : '') +
      '</div>' +
      ((txt(M.ctaLabel) && dir) ? '<a class="lpl-btn mh-cta" data-lpe="ctaLabel" ' + linkAttrs(dir) + '>' + icon('navigation') + esc(M.ctaLabel) + '</a>' : '');
    var box = node.querySelector('[data-lpl="mh"]');
    if (!box) {
      node.insertAdjacentHTML('afterbegin', '<div class="wrap mh" data-lpl="mh"><div class="mh-text"></div><div class="mh-map"></div></div>');
      box = node.querySelector('[data-lpl="mh"]');
    }
    box.querySelector('.mh-text').innerHTML = text;
    node.classList.toggle('mh-nomap', !q);
    // The map is only redrawn when its address changes (and not on every keystroke),
    // so editing other fields never reloads it.
    var map = box.querySelector('.mh-map');
    var src = q ? 'https://maps.google.com/maps?q=' + encodeURIComponent(q) + '&z=' + zoom + '&output=embed' : '';
    if (map.getAttribute('data-src') === src && map.firstChild) return;
    var draw = function () {
      map.setAttribute('data-src', src);
      map.classList.toggle('mh-map-empty', !src);
      if (src) {
        map.removeAttribute('data-lpe');
        map.innerHTML = '<iframe title="Map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + esc(src) + '"></iframe>' +
          '<div class="lp-as-shield" data-lpe="address" aria-hidden="true"></div>';
      } else {
        map.setAttribute('data-lpe', 'address');
        map.innerHTML = '<span>' + icon('map-pin') + 'Add an address to show the map</span>';
      }
    };
    clearTimeout(node.__mhT);
    if (!map.firstChild) draw(); else node.__mhT = setTimeout(draw, 700);
  }

  /* ---------- CTA Banner app (sections.ctaBanner) ---------- */
  var FLOW_P = null;
  function flowScript() {
    if (window.LPBookingFlow) return Promise.resolve(window.LPBookingFlow);
    if (FLOW_P) return FLOW_P;
    if (!document.querySelector('link[href^="/assets/lp-booking-hire.css"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/lp-booking-hire.css?v=3';
      document.head.appendChild(l);
    }
    FLOW_P = new Promise(function (resolve) {
      var sc = document.createElement('script');
      sc.src = '/assets/lp-booking-flow.js?v=1'; sc.async = true;
      sc.onload = function () { resolve(window.LPBookingFlow || null); };
      sc.onerror = function () { FLOW_P = null; resolve(null); };
      document.head.appendChild(sc);
    });
    return FLOW_P;
  }
  function goTo(href) {
    if (!href) return;
    if (href.charAt(0) === '#') {
      var t = document.getElementById(href.slice(1)) || sec(href.slice(1));
      if (t) { try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { t.scrollIntoView(); } return; }
    }
    window.location.href = href;
  }
  /** "Open the booking calendar": the live hire calendar when Bookings is set up,
   *  otherwise the booking bar, the quote form or a phone call. */
  function openBooking() {
    var C = cfgOf() || {};
    var slug = txt(C.slug) || ((typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG && SITE_CONFIG.slug) || '');
    var fallback = function () { goTo(bookingHref()); };
    if (!slug) { fallback(); return; }
    flowScript().then(function (F) {
      if (!F) return fallback();
      return F.load(slug).then(function (cal) {
        if (!cal || !cal.live) return fallback();
        var accent = '';
        try { accent = getComputedStyle(document.documentElement).getPropertyValue('--hivis').trim(); } catch (e) {}
        F.open({ accent: accent });
      });
    }).catch(fallback);
  }
  function ctaBtn(C, M, n) {
    var label = txt(M['btn' + n + 'Label']);
    if (!label) return '';
    var act = M['btn' + n + 'Action'] || (n === 1 ? 'quote' : 'call');
    var cls = 'lpl-btn cb-btn ' + (n === 1 ? 'cb-btn1' : 'cb-btn2');
    var lpe = ' data-lpe="btn' + n + 'Label"';
    if (act === 'booking') {
      return '<button type="button" class="' + cls + '" data-cb-act="booking"' + lpe + '>' + icon('calendar-days') + esc(label) + '</button>';
    }
    var href, ic = '';
    if (act === 'call') { var ph = phoneOf(C); href = ph ? ph.href : contactHref(); ic = icon('phone'); }
    else if (act === 'section') { var t = txt(M['btn' + n + 'Target']).replace(/[^\w-]/g, ''); href = t ? '#' + t : contactHref(); }
    else if (act === 'link') { href = hrefOf(M['btn' + n + 'Url'], contactHref()); }
    else { href = contactHref(); }
    var own = icon(txt(M['btn' + n + 'Icon']));   // optional icon before the label (no arrow then)
    if (own) ic = own;
    return '<a class="' + cls + '"' + lpe + ' ' + linkAttrs(href) + '>' + ic + esc(label) + (ic ? '' : ARROW) + '</a>';
  }
  function ctaBanner(C) {
    var node = sec('ctaBanner'); if (!node) return;
    var M = (C.sections && C.sections.ctaBanner) || {};
    clear(node, 'cb');
    var tone = ({ brand: 1, dark: 1, light: 1, photo: 1, clear: 1 })[M.tone] ? M.tone : 'brand';
    ['brand', 'dark', 'light', 'photo', 'clear'].forEach(function (t) { node.classList.toggle('cb-tone-' + t, t === tone); });
    // No background: the banner sits on the section's own colour (Section container style), so
    // text follows that colour — dark text on a light section, light text otherwise.
    node.classList.toggle('cb-clear-light', tone === 'clear' && cbClearLight(M));
    node.classList.toggle('cb-center', M.align === 'center');
    node.classList.toggle('cb-full', M.width === 'full');
    var bg = bgUrl(M.bgImage);
    if (tone === 'photo' && bg) node.style.setProperty('--cb-bg', 'url("' + bg + '")'); else node.style.removeProperty('--cb-bg');
    // Optional own colours: banner, text and (Title + boxes) box outline / icon size.
    var cardBg = (tone !== 'photo' && tone !== 'clear') ? hexOk(M.cardBg) : '', ink = hexOk(M.cardText), line = hexOk(M.boxBorder);
    [['--cb-card', cardBg, 'cb-has-bg'], ['--cb-ink', ink, 'cb-has-ink'], ['--cbx-line', line, 'cb-has-line']].forEach(function (v) {
      if (v[1]) node.style.setProperty(v[0], v[1]); else node.style.removeProperty(v[0]);
      node.classList.toggle(v[2], !!v[1]);
    });
    var icPx = CBX_IC[M.boxIconSize];
    if (icPx) node.style.setProperty('--cbx-ic', icPx + 'px'); else node.style.removeProperty('--cbx-ic');
    node.classList.toggle('cbx-ic-set', !!icPx);
    var tint = cbBoxTint(M);
    if (tint) node.style.setProperty('--cbx-tint', tint); else node.style.removeProperty('--cbx-tint');
    node.classList.toggle('cbx-tinted', !!tint);
    if (M.on !== true) { node.classList.remove('cb-notice'); node.classList.remove('cb-quote'); node.classList.remove('cb-feature'); node.classList.remove('cb-strip'); return; }
    var boxesOn = M.layout === 'boxes';
    node.classList.toggle('cb-boxes', boxesOn);
    if (boxesOn) { ctaBoxes(node, C, M); return; }
    var noticeOn = M.layout === 'notice';
    node.classList.toggle('cb-notice', noticeOn);
    if (noticeOn) { ctaNotice(node, C, M); return; }
    var quoteOn = M.layout === 'quote';
    node.classList.toggle('cb-quote', quoteOn);
    var dec = (quoteOn || M.layout === 'feature') ? bgUrl(M.decorImage) : '';
    if (dec) node.style.setProperty('--cbq-decor', 'url("' + dec + '")'); else node.style.removeProperty('--cbq-decor');
    node.classList.toggle('cbq-decor', !!dec);
    if (quoteOn) {
      var qb = ctaBtn(C, M, 1);
      node.insertAdjacentHTML('afterbegin', '<div class="wrap cb-wrap cbq-wrap" data-lpl="cb"><div class="cbq">' +
        '<blockquote class="cbq-q"><span class="cbq-mark" aria-hidden="true">\u201C</span><p data-lpe="text">' + esc(M.text).replace(/\n/g, '<br>') + '\u201D</p></blockquote>' +
        (qb ? '<div class="cbq-btn">' + qb + '</div>' : '') + '</div></div>');
      return;
    }
    // Strip: one slim band — heading | phone number | button.
    var stripOn = M.layout === 'strip';
    node.classList.toggle('cb-strip', stripOn);
    if (stripOn) {
      var sph = phoneOf(C), sb = ctaBtn(C, M, 1);
      node.insertAdjacentHTML('afterbegin', '<div class="wrap cb-wrap" data-lpl="cb"><div class="cb cbs">' +
        (txt(M.heading) ? '<h2 class="cb-h" data-lpe="heading">' + esc(M.heading) + '</h2>' : '') +
        (sph && M.stripPhone !== false ? '<span class="cbs-div" aria-hidden="true"></span><a class="cbs-ph" href="' + esc(sph.href) + '">' + icon('phone') + '<span>' + esc(sph.text || sph.label || '') + '</span></a>' : '') +
        (sb ? '<span class="cbs-div" aria-hidden="true"></span><div class="cb-btns">' + sb + '</div>' : '') + '</div></div>');
      return;
    }
    var featOn = M.layout === 'feature';
    node.classList.toggle('cb-feature', featOn);
    if (featOn) {
      // Feature: round icon (or a decorative image) | divider | heading + text | button.
      var fImg = bgUrl(M.featureImage), fIc = icon(txt(M.icon) || 'calendar');
      var fb = ctaBtn(C, M, 1) + ctaBtn(C, M, 2);
      node.insertAdjacentHTML('afterbegin', '<div class="wrap cb-wrap" data-lpl="cb"><div class="cb cbf' + (fImg ? ' cbf-has-img' : '') + '">' +
        (fImg ? '<span class="cbf-img" aria-hidden="true"><img src="' + esc(fImg) + '" alt=""></span>' : '<span class="cbf-ic" aria-hidden="true">' + fIc + '</span>') +
        '<span class="cbf-div" aria-hidden="true"></span><div class="cb-text">' +
        (txt(M.heading) ? '<h2 class="cb-h" data-lpe="heading">' + esc(M.heading) + '</h2>' : '') +
        (txt(M.text) ? '<p class="cb-p" data-lpe="text">' + esc(M.text).replace(/\n/g, '<br>') + '</p>' : '') +
        '</div>' + (fb ? '<div class="cb-btns">' + fb + '</div>' : '') + '</div></div>');
      return;
    }
    var btns = ctaBtn(C, M, 1) + ctaBtn(C, M, 2);
    node.insertAdjacentHTML('afterbegin', '<div class="wrap cb-wrap" data-lpl="cb"><div class="cb"><div class="cb-text">' +
      (txt(M.eyebrow) ? '<span class="cb-eyebrow" data-lpe="eyebrow">' + esc(M.eyebrow) + '</span>' : '') +
      (txt(M.heading) ? '<h2 class="cb-h" data-lpe="heading">' + esc(M.heading) + '</h2>' : '') +
      (txt(M.text) ? '<p class="cb-p" data-lpe="text">' + esc(M.text).replace(/\n/g, '<br>') + '</p>' : '') +
      '</div>' + (btns ? '<div class="cb-btns">' + btns + '</div>' : '') + '</div></div>');
    if (!node.__cbBound) {
      node.__cbBound = true;
      node.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('[data-cb-act="booking"]') : null;
        if (!b || e.defaultPrevented) return;
        e.preventDefault();
        openBooking();
      });
    }
  }

  /* ---------- CTA banner: title + outlined boxes (icon, title, text) ---------- */
  var CBX_IC = { sm: 26, lg: 60, xl: 88, xxl: 128 };
  function hexLum(h) { var n = parseInt(h.slice(1), 16); var c = [n >> 16, (n >> 8) & 255, n & 255].map(function (x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  /** Colour box images/icons are painted (transparent images become that colour), or ''.
   *  Auto: dark banners paint them the text colour (white by default) so dark line drawings
   *  show up; light banners keep the images' own colours. */
  function cbClearLight(M) { var b = hexOk(M && M.appearance && M.appearance.containerBg); return !!b && hexLum(b) >= 0.4; }
  function cbBoxTint(M) {
    if (!M || M.layout !== 'boxes' || M.boxImgMode === 'original') return '';
    if (M.boxImgMode === 'tint') return hexOk(M.boxImgTint);
    var bg = (M.tone !== 'photo' && M.tone !== 'clear') ? hexOk(M.cardBg) : '';
    var dark = bg ? hexLum(bg) < 0.4 : (M.tone === 'clear' ? !cbClearLight(M) : M.tone !== 'light');
    if (!dark) return '';
    return hexOk(M.cardText) || '#ffffff';
  }
  function ctaBoxes(node, C, M) {
    var boxes = liveIdx(M.boxes).filter(function (x) { return txt(x.it.title) || txt(x.it.text); });
    var btns = M.boxesButtons === true ? (ctaBtn(C, M, 1) + ctaBtn(C, M, 2)) : '';
    var lines = function (v) { return esc(v).replace(/\n/g, '<br>'); };
    node.insertAdjacentHTML('afterbegin', '<div class="wrap cb-wrap" data-lpl="cb"><div class="cb cbx">' +
      '<div class="cbx-text">' +
      (txt(M.eyebrow) ? '<span class="cb-eyebrow" data-lpe="eyebrow">' + esc(M.eyebrow) + '</span>' : '') +
      (txt(M.heading) ? '<h2 class="cb-h" data-lpe="heading">' + lines(M.heading) + '</h2>' : '') +
      (txt(M.text) ? '<p class="cb-p" data-lpe="text">' + lines(M.text) + '</p>' : '') +
      (btns ? '<div class="cb-btns">' + btns + '</div>' : '') + '</div>' +
      (boxes.length ? '<div class="cbx-grid" style="--cbx-n:' + Math.min(boxes.length, 4) + '">' + boxes.map(function (x) {
        var im = bgUrl(x.it.image);
        var media = im ? '<img class="cbx-img' + (cbBoxTint(M) ? ' lpl-tint-cb' : '') + '" src="' + esc(im) + '" alt="" loading="lazy">' : icon(x.it.icon);
        var inner = (media ? '<span class="cbx-ic">' + media + '</span>' : '') +
          (txt(x.it.title) ? '<h3 class="cbx-t">' + lines(x.it.title) + '</h3>' : '') +
          (txt(x.it.text) ? '<p class="cbx-p">' + lines(x.it.text) + '</p>' : '');
        var href = txt(x.it.link) ? hrefOf(x.it.link) : '';
        return href ? '<a class="cbx-box" data-lpe="list:ctaBannerBoxes:' + x.i + ':title" ' + linkAttrs(href) + '>' + inner + '</a>'
          : '<div class="cbx-box" data-lpe="list:ctaBannerBoxes:' + x.i + ':title">' + inner + '</div>';
      }).join('') + '</div>' : '') + '</div></div>');
  }

  /* ---------- Shared: a week of prices from the Bookings rate cards ---------- */
  var DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  var DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  /** Rate cards labelled by day ("Mon – Thu", "Friday", "Weekends & Public Holidays") → 7 days,
   *  each { price, unit, i } (i = the rate card's row). null when the labels don't cover every day. */
  function weekFromRates(rates) {
    var out = [null, null, null, null, null, null, null];
    var idx = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 };
    liveIdx(rates).forEach(function (x) {
      var l = txt(x.it.label).toLowerCase(), p = txt(x.it.price);
      if (!p) return;
      var cell = { price: p, unit: txt(x.it.unit), i: x.i };
      var put = function (d) { if (!out[d]) out[d] = cell; };
      if (/weekend/.test(l)) { put(5); put(6); }
      if (/weekday/.test(l)) { for (var w = 0; w < 5; w++) put(w); }
      var range = l.match(/(mon|tue|wed|thu|fri|sat|sun)[a-z]*\.?\s*(?:-|–|—|to)\s*(mon|tue|wed|thu|fri|sat|sun)/);
      if (range) { for (var i = idx[range[1]]; i <= idx[range[2]]; i++) put(i); return; }
      Object.keys(idx).forEach(function (k) { if (new RegExp('\\b' + k).test(l)) put(idx[k]); });
    });
    return out.every(Boolean) ? out : null;
  }
  function centsOf(s) { var n = Number(String(s || '').replace(/[^0-9.]/g, '')); return isFinite(n) && n > 0 ? Math.round(n * 100) : 0; }
  function money(c) { return '$' + (c / 100).toFixed(c % 100 ? 2 : 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function slugOfCfg(C) { return txt(C && C.slug) || ((typeof SITE_CONFIG !== 'undefined' && SITE_CONFIG && SITE_CONFIG.slug) || ''); }

  /* ---------- Bookings: "Price week" layout ---------- */
  function bookingWeek(C) {
    var node = sec('bookingStorefront'); if (!node) return;
    var S = (C.sections && C.sections.bookingStorefront) || {};
    var on = S.layout === 'priceweek';
    node.classList.toggle('bkw-on', on);
    clear(node, 'bkw');
    if (!on) return;
    var week = weekFromRates(S.rates);
    var cards = liveIdx(S.rates).filter(function (x) { return txt(x.it.label) || txt(x.it.price); });
    var notes = liveIdx(S.points).filter(function (x) { return txt(x.it.text); });
    var base = week ? week[0].price : '';
    var cells = week
      ? week.map(function (c, d) {
        var cls = c.price === base ? '' : (d >= 5 && c.price === week[5].price ? ' we' : ' mid');
        return '<div class="bkw-d' + cls + '" data-lpe="list:bookingRates:' + c.i + ':price"><span class="bkw-day">' + DAY_NAMES[d] + '</span>' +
          '<span class="bkw-amt">' + esc(c.price) + '</span>' + (c.unit ? '<span class="bkw-u">' + esc(c.unit) + '</span>' : '') + '</div>';
      }).join('')
      : cards.map(function (x) {
        return '<div class="bkw-d" data-lpe="list:bookingRates:' + x.i + ':price"><span class="bkw-day">' + esc(x.it.label) + '</span>' +
          '<span class="bkw-amt">' + esc(x.it.price) + '</span>' + (txt(x.it.unit) ? '<span class="bkw-u">' + esc(x.it.unit) + '</span>' : '') + '</div>';
      }).join('');
    var head = txt(S.weekHeading), intro = txt(S.weekIntro);
    node.insertAdjacentHTML('afterbegin', '<div class="wrap bkw" data-lpl="bkw">' +
      ((head || intro) ? '<div class="bkw-head">' + (head ? '<h2 class="bkw-h" data-lpe="weekHeading">' + esc(head) + '</h2>' : '') +
        (intro ? '<p data-lpe="weekIntro">' + esc(intro) + '</p>' : '') + '</div>' : '') +
      (cells ? '<div class="bkw-week' + (week ? ' bkw-7' : '') + '" style="--bkw-n:' + (week ? 7 : Math.max(1, cards.length)) + '">' + cells + '</div>'
        : '<p class="bkw-empty" data-lpe="list:bookingRates:0:price">Add rate cards in Bookings to show prices here.</p>') +
      (notes.length ? '<p class="bkw-notes">' + notes.map(function (x) {
        return '<span data-lpe="list:bookingPoints:' + x.i + ':text">' + (icon(x.it.icon) || CHECK) + esc(x.it.text) + '</span>';
      }).join('') + '</p>' : '') + '</div>');
  }

  /* ---------- Hero slider: "Booking card" layout (headline, photo, live calendar) ---------- */
  var HB = { month: '', sel: '', end: '', today: '', live: false, settings: null, days: {}, fetched: {}, total: 0, slug: '', week: null, bound: false };
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function addDays(ymd, n) { var p = ymd.split('-').map(Number); var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n, 12)); return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
  function dow(ymd) { var p = ymd.split('-').map(Number); return (new Date(Date.UTC(p[0], p[1] - 1, p[2], 12)).getUTCDay() + 6) % 7; }
  function localToday() { var d = new Date(); try { return d.toLocaleDateString('en-CA', { timeZone: 'Australia/Sydney' }); } catch (e) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); } }
  function niceDay(ymd) { var p = ymd.split('-').map(Number); return DAY_SHORT[dow(ymd)] + ' ' + p[2] + ' ' + MONTHS[p[1] - 1].slice(0, 3); }
  function hm12(hm) { var p = hm.split(':').map(Number); return (p[0] % 12 || 12) + (p[1] ? ':' + pad2(p[1]) : '') + (p[0] < 12 ? 'am' : 'pm'); }
  function hq(k) { return document.querySelector('[data-lpl="hbk"] [data-hb="' + k + '"]'); }
  function hbPrice(ymd) {
    var d = HB.days[ymd];
    if (d && d.from_cents) return d.from_cents;
    return HB.week ? centsOf(HB.week[dow(ymd)].price) : 0;
  }
  /** Range picking (like an accommodation calendar): tap a start day, then an end day.
   *  sections.heroSlider.bookRange === false turns it off (single day + duration list). */
  function hbRangeOn() { return HS0().bookRange !== false; }
  function hbBlocked(ymd) {
    var firstOk = addDays(HB.today, (HB.settings && HB.settings.min_notice_days) || 0);
    if (ymd < firstOk) return true;
    var dd = HB.days[ymd];
    return !!(HB.live && dd && (dd.closed || !dd.free));
  }
  function hbSpan(a, b) { var n = 0, d = a; while (d <= b && n < 400) { n++; d = addDays(d, 1); } return n; }
  /** Number of hire days: the picked range, else the duration list, else 1. */
  function hbDays() {
    if (HB.sel && HB.end) return hbSpan(HB.sel, HB.end);
    return Number((hq('len') || {}).value) || 1;
  }
  function hbPickDay(ymd) {
    if (!hbRangeOn() || !HB.sel || HB.end || ymd <= HB.sel) { HB.sel = ymd; HB.end = ''; return; }
    var span = hbSpan(HB.sel, ymd);
    // A booked-out / closed day inside the range (or a range longer than the longest hire) starts again from this day.
    for (var d = HB.sel, i = 0; i < span; i++, d = addDays(d, 1)) { if (hbBlocked(d)) { HB.sel = ymd; HB.end = ''; return; } }
    if (span > ((HB.settings && Number(HB.settings.max_days)) || 60)) { HB.sel = ymd; HB.end = ''; return; }
    HB.end = ymd;
  }
  function hbHover(ymd) {
    var host = hq('days'); if (!host) return;
    var on = hbRangeOn() && HB.sel && !HB.end && ymd && ymd > HB.sel;
    var btns = host.querySelectorAll('.hbk-day[data-ymd]');
    for (var i = 0; i < btns.length; i++) {
      var y = btns[i].getAttribute('data-ymd');
      btns[i].classList.toggle('hov', !!(on && y > HB.sel && y <= ymd));
    }
  }
  function hbFetch(from, to) {
    var key = from + '|' + to;
    if (HB.fetched[key]) return HB.fetched[key];
    HB.fetched[key] = fetch('/api/bookings/hire/public?slug=' + encodeURIComponent(HB.slug) + '&action=calendar&from=' + from + '&to=' + to, { credentials: 'omit' })
      .then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) return null;
        Object.keys(j.days || {}).forEach(function (k) { HB.days[k] = j.days[k]; });
        HB.live = !!j.live; HB.settings = j.settings || HB.settings; HB.today = j.today || HB.today; HB.total = j.fleet_total || 0;
        return j;
      }).catch(function () { return null; });
    return HB.fetched[key];
  }
  function hbPaint() {
    var host = hq('days'); if (!host) return;
    var ym = HB.month, y = Number(ym.slice(0, 4)), mo = Number(ym.slice(5, 7));
    var mn = hq('mname'); if (mn) mn.textContent = MONTHS[mo - 1] + ' ' + y;
    var lead = dow(ym + '-01'), dim = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    var firstOk = addDays(HB.today, (HB.settings && HB.settings.min_notice_days) || 0);
    var h = '';
    for (var b = 0; b < lead; b++) h += '<span class="hbk-day blank"></span>';
    for (var d = 1; d <= dim; d++) {
      var ymd = ym + '-' + pad2(d), past = ymd < firstOk, dd = HB.days[ymd], price = hbPrice(ymd), cls = 'hbk-day', state = '';
      if (past) cls += ' past';
      else if (HB.live && dd) {
        if (dd.closed) { cls += ' full'; state = 'Closed'; }
        else if (!dd.free) { cls += ' full'; state = 'Full'; }
        else if (dd.free <= 2) cls += ' few';
        else cls += ' free';
      }
      if (ymd === HB.sel) cls += ' sel' + (HB.end ? ' rs' : '');
      if (HB.end && ymd === HB.end) cls += ' sel re';
      if (HB.end && ymd > HB.sel && ymd < HB.end) cls += ' rng';
      var off = past || / full/.test(cls);
      h += '<button type="button" class="' + cls + '" data-ymd="' + ymd + '"' + (off ? ' disabled' : '') + ' aria-label="' + esc(niceDay(ymd) + (state ? ', ' + state : (price ? ', ' + money(price) : ''))) + '">' +
        '<span class="n">' + d + '</span>' + (past ? '' : '<span class="p">' + (state || (price ? money(price) : '')) + '</span>') + '<span class="l"></span></button>';
    }
    host.innerHTML = h;
    var lg = hq('legend'); if (lg) lg.hidden = !HB.live;
    var pv = hq('prev'); if (pv) pv.disabled = ym <= HB.today.slice(0, 7);
  }
  function hbPick() {
    var s = HB.settings || {}, t = hq('time'), l = hq('len'), pk = hq('pick');
    if (!t || !l || !pk) return;
    if (!t.options.length) {
      var o = String(s.open_time || '07:30').split(':').map(Number), c = String(s.close_time || '17:00').split(':').map(Number), st = Number(s.time_step) || 30;
      for (var m = o[0] * 60 + (o[1] || 0); m <= c[0] * 60 + (c[1] || 0); m += st) { var hm = pad2(Math.floor(m / 60)) + ':' + pad2(m % 60); t.insertAdjacentHTML('beforeend', '<option value="' + hm + '">' + hm12(hm) + '</option>'); }
      var ds = Array.isArray(s.durations) && s.durations.length ? s.durations : [{ label: '1 day (24 hours)', days: 1 }, { label: '2 days', days: 2 }, { label: '3 days', days: 3 }, { label: '1 week', days: 7 }];
      ds.forEach(function (x) { l.insertAdjacentHTML('beforeend', '<option value="' + Number(x.days) + '">' + esc(x.label) + '</option>'); });
    }
    pk.hidden = false;
  }
  function hbQuote() {
    var when = hq('qwhen'), amt = hq('qamt'), left = hq('left');
    if (!when) return;
    hbLen();
    if (!HB.sel) { when.textContent = hbRangeOn() ? 'Choose a start day' : 'Choose a day'; amt.textContent = ''; left.textContent = ''; return; }
    var n = hbDays(), sum = 0, all = true, minFree = null;
    for (var i = 0; i < n; i++) {
      var dy = addDays(HB.sel, i), p = hbPrice(dy), dd = HB.days[dy];
      if (!p) all = false; sum += p;
      if (dd && dd.free != null && (minFree === null || dd.free < minFree)) minFree = dd.free;
    }
    var len = n === 1 ? '1 day' : n === 7 ? '1 week' : n + ' days';
    when.textContent = (HB.end ? niceDay(HB.sel) + ' \u2013 ' + niceDay(HB.end) : niceDay(HB.sel)) + ' · ' + len;
    amt.textContent = sum && all ? ((HB.days[HB.sel] && HB.days[HB.sel].from_cents) ? 'from ' : '') + money(sum) : '';
    left.textContent = HB.live && minFree && minFree <= 2
      ? (minFree === 1 ? 'Only 1' : 'Only ' + minFree) + (HB.total ? ' of ' + HB.total : '') + ' left ' + (n > 1 ? 'for those days.' : 'that day.')
      : (hbRangeOn() && !HB.end ? 'Tap another day for a longer hire.' : '');
  }
  /** With a range picked, the duration list shows it and is locked; one day frees it again. */
  function hbLen() {
    var l = hq('len'); if (!l) return;
    var x = l.querySelector('option[data-range]');
    if (HB.sel && HB.end) {
      var n = hbSpan(HB.sel, HB.end);
      if (!x) { x = document.createElement('option'); x.setAttribute('data-range', '1'); l.insertBefore(x, l.firstChild); }
      x.value = String(n); x.textContent = n + ' days (picked on the calendar)';
      l.value = String(n); x.selected = true; l.disabled = true;
    } else {
      if (x) { l.removeChild(x); l.selectedIndex = 0; }
      l.disabled = false;
    }
  }
  function HS0() { var C = cfgOf() || {}; return (C.sections && C.sections.heroSlider) || {}; }
  /** The card button reads "Continue" when online booking is live, "Call to book" until then. */
  function hbLabel(go, key, label) {
    if (go.textContent !== label) go.textContent = label;
    go.setAttribute('data-lpe', key);
  }
  function hbState(C) {
    var go = hq('go'), sub = hq('sub'), fine = hq('fine'), ph = phoneOf(C);
    if (!go) return;
    if (HB.live) {
      if (sub) sub.textContent = 'Each day shows its price. The dot shows what’s free.' + (hbRangeOn() ? ' Tap a start and end day for a longer hire.' : '');
      hbPick();
      go.removeAttribute('data-call');
      hbLabel(go, 'bookCta', txt(HS0().bookCta) || 'Continue');
    } else {
      if (sub) sub.textContent = (HB.week ? 'Each day shows its price.' : '') + (hbRangeOn() ? ' Tap a start and end day for a longer hire.' : '');
      go.setAttribute('data-call', '1');
      hbLabel(go, 'bookCtaCall', txt(HS0().bookCtaCall) || (ph ? 'Call to book' : 'Get in touch'));
      if (fine && ph && !fine.getAttribute('data-set')) fine.innerHTML = 'Prefer to talk? Call <a href="' + esc(ph.href) + '">' + esc(ph.text) + '</a>.';
    }
  }
  function hbMonth(ym, C) {
    HB.month = ym;
    var y = Number(ym.slice(0, 4)), mo = Number(ym.slice(5, 7));
    var from = ym + '-01', to = ym + '-' + pad2(new Date(Date.UTC(y, mo, 0)).getUTCDate());
    if (from < HB.today) from = HB.today;
    hbPaint(); hbState(C);
    if (!HB.slug) return;
    var host = hq('days'); if (host) host.classList.add('loading');
    hbFetch(from, to).then(function () {
      var h2 = hq('days'); if (h2) h2.classList.remove('loading');
      hbState(cfgOf() || C); hbPaint(); hbQuote();
    });
  }
  function hbBind() {
    if (HB.bound) return; HB.bound = true;
    document.addEventListener('click', function (e) {
      var root = document.querySelector('[data-lpl="hbk"]'); if (!root || !root.contains(e.target) || e.defaultPrevented) return;
      var C = cfgOf() || {};
      var day = e.target.closest('.hbk-day[data-ymd]');
      if (day && !day.disabled) { hbPickDay(day.getAttribute('data-ymd')); hbPaint(); hbQuote(); return; }
      if (e.target.closest('[data-hb="prev"]')) { var p = HB.month.split('-').map(Number); hbMonth(p[1] === 1 ? (p[0] - 1) + '-12' : p[0] + '-' + pad2(p[1] - 1), C); return; }
      if (e.target.closest('[data-hb="next"]')) { var n = HB.month.split('-').map(Number); hbMonth(n[1] === 12 ? (n[0] + 1) + '-01' : n[0] + '-' + pad2(n[1] + 1), C); return; }
      var go = e.target.closest('[data-hb="go"]');
      if (!go) return;
      var ph = phoneOf(C);
      if (go.getAttribute('data-call') === '1' || !HB.live) { goTo(ph ? ph.href : contactHref()); return; }
      go.disabled = true;
      flowScript().then(function (F) {
        go.disabled = false;
        if (!F) { goTo(ph ? ph.href : contactHref()); return; }
        F.load(HB.slug).then(function () {
          var accent = ''; try { accent = getComputedStyle(document.documentElement).getPropertyValue('--hivis').trim(); } catch (x) {}
          F.open({ date: HB.sel, time: (hq('time') || {}).value, days: hbDays(), accent: accent });
        });
      });
    });
    document.addEventListener('mouseover', function (e) {
      var day = e.target && e.target.closest ? e.target.closest('[data-lpl="hbk"] .hbk-day[data-ymd]') : null;
      if (day) hbHover(day.getAttribute('data-ymd'));
    });
    document.addEventListener('mouseout', function (e) {
      var host = hq('days'); if (host && e.target && host.contains(e.target) && !(e.relatedTarget && host.contains(e.relatedTarget))) hbHover('');
    });
    document.addEventListener('change', function (e) {
      var k = e.target && e.target.getAttribute && e.target.getAttribute('data-hb');
      if (k === 'len' || k === 'time') hbQuote();
    });
  }
  function heroBooking(C) {
    var node = sec('heroSlider'); if (!node) return;
    var HS = (C.sections && C.sections.heroSlider) || {};
    var on = HS.layout === 'booking';
    node.classList.toggle('hbk-on', on);
    var old = node.querySelector('[data-lpl="hbk"]');
    if (!on) { if (old) old.parentNode.removeChild(old); return; }
    var slides = liveIdx(HS.slides);
    var s0 = slides.length ? slides[0] : { it: {}, i: 0 };
    var S = s0.it, si = s0.i;
    var badges = liveIdx(HS.badges).filter(function (x) { return txt(x.it.title) || txt(x.it.text); });
    var BS = (C.sections && C.sections.bookingStorefront) || {};
    var img = bgUrl(S.imageUrl);
    var L = function (k) { return 'list:heroSlides:' + si + ':' + k; };
    var intro = '<div class="hbk-intro">' +
      (txt(S.eyebrow) ? '<span class="eyebrow hbk-eyebrow" data-lpe="' + L('eyebrow') + '">' + esc(S.eyebrow) + '</span>' : '') +
      '<h1 class="hbk-h">' + (txt(S.heading) ? '<span data-lpe="' + L('heading') + '">' + esc(S.heading) + '</span>' : '') +
      (txt(S.highlightText) ? ' <span class="hl" data-lpe="' + L('highlightText') + '">' + esc(S.highlightText) + '</span>' : '') + '</h1>' +
      (txt(S.subText) ? '<p class="hbk-sub" data-lpe="' + L('subText') + '">' + esc(S.subText) + '</p>' : '') +
      (badges.length ? '<ul class="hbk-facts">' + badges.map(function (x) {
        return '<li data-lpe="list:heroSliderBadges:' + x.i + ':title">' + (icon(x.it.icon) || CHECK) + '<span>' + esc(txt(x.it.title) || txt(x.it.text)) + '</span></li>';
      }).join('') + '</ul>' : '') + '</div>';
    var photo = img ? '<figure class="hbk-photo" data-lpe="' + L('imageUrl') + '"><img src="' + esc(img) + '" alt="' + esc(txt(HS.imageCaption) || txt(S.heading)) + '">' +
      (txt(HS.imageCaption) ? '<figcaption data-lpe="imageCaption">' + esc(HS.imageCaption) + '</figcaption>' : '') + '</figure>' : '';
    var card = '<aside class="hbk-card" aria-label="' + esc(txt(HS.bookTitle) || 'Pick your day') + '">' +
      '<h2 data-lpe="bookTitle">' + esc(txt(HS.bookTitle) || 'Pick your day') + '</h2><p class="hbk-csub" data-hb="sub"></p>' +
      '<div class="hbk-mhead"><button type="button" class="hbk-mnav" data-hb="prev" aria-label="Previous month">‹</button><strong data-hb="mname"></strong><button type="button" class="hbk-mnav" data-hb="next" aria-label="Next month">›</button></div>' +
      '<div class="hbk-wd" aria-hidden="true">' + DAY_SHORT.map(function (d) { return '<span>' + d + '</span>'; }).join('') + '</div>' +
      '<div class="hbk-days" data-hb="days"></div>' +
      '<div class="hbk-legend" data-hb="legend" hidden><span><i class="free"></i>Free</span><span><i class="few"></i>1–2 left</span><span><i class="out"></i>Booked out</span></div>' +
      '<div class="hbk-pick" data-hb="pick" hidden><label>' + esc(txt(BS.timeLabel) || 'Pick-up time') + '<select data-hb="time"></select></label><label>' + esc(txt(BS.durationLabel) || 'How long') + '<select data-hb="len"></select></label></div>' +
      '<div class="hbk-quote"><span data-hb="qwhen">Choose a day</span><b data-hb="qamt"></b></div><p class="hbk-left" data-hb="left" aria-live="polite"></p>' +
      '<button type="button" class="lpl-btn hbk-go" data-hb="go" data-lpe="bookCta">' + esc(txt(HS.bookCta) || 'Continue') + '</button>' +
      '<p class="hbk-fine" data-hb="fine"' + (txt(HS.bookNote) ? ' data-set="1" data-lpe="bookNote">' + esc(HS.bookNote) : '>') + '</p></aside>';
    var key = JSON.stringify([HS.layout, S.eyebrow, S.heading, S.highlightText, S.subText, S.imageUrl, HS.badges, HS.bookTitle, HS.bookCta, HS.bookNote, HS.imageCaption, BS.rates, BS.timeLabel, BS.durationLabel, C.phone, C.phoneText]);
    if (old && old.__key === key) return;
    var html = '<div class="hbk" data-lpl="hbk"><div class="wrap hbk-grid">' + intro + photo + card + '</div></div>';
    if (old) old.outerHTML = html; else node.insertAdjacentHTML('afterbegin', html);
    node.querySelector('[data-lpl="hbk"]').__key = key;
    HB.slug = slugOfCfg(C);
    HB.week = weekFromRates(BS.rates);
    HB.today = HB.today || localToday();
    if (HB.sel && HB.sel < HB.today) HB.sel = '';
    hbBind();
    hbMonth(HB.month || HB.today.slice(0, 7), C);
    hbQuote();
  }

  /* ---------- Hero slider: "Split" — slide 1 text and buttons beside its photo ----------
   *  sections.heroSlider.layout = 'split'; splitH1 (optional small H1 above the headline),
   *  splitTone ('' | soft | tint | dark), splitSide ('' = photo right | left).
   *  Buttons are copies of slide 1's own buttons; a click is passed to the original so
   *  call tracking, scrolling and booking keep working. Badges show as a short dot line. */
  function heroSplit(C) {
    var node = sec('heroSlider'); if (!node) return;
    var HS = (C.sections && C.sections.heroSlider) || {};
    var cover = HS.layout === 'cover';
    var on = HS.layout === 'split' || cover;
    node.classList.toggle('hsp-on', on);
    node.classList.toggle('hsp-cover', cover);
    ['soft', 'tint', 'dark'].forEach(function (t) { node.classList.toggle('lpl-tone-' + t, on && HS.splitTone === t); });
    node.classList.toggle('hsp-left', on && HS.splitSide === 'left');
    var old = node.querySelector('[data-lpl="hsp"]');
    if (old) old.parentNode.removeChild(old);
    if (!on) return;
    var slides = liveIdx(HS.slides);
    var s0 = slides.length ? slides[0] : { it: {}, i: 0 };
    var S = s0.it, si = s0.i;
    var L = function (k) { return 'list:heroSlides:' + si + ':' + k; };
    var img = bgUrl(S.imageUrl);
    var h1 = txt(HS.splitH1);
    var badges = live(HS.badges).map(function (b) { return txt(b.title) || txt(b.text); }).filter(Boolean);
    var headTag = h1 ? 'h2' : 'h1';
    var hlIn = HS.highlightInline === true && txt(S.heading) && txt(S.highlightText) && String(S.heading).indexOf(txt(S.highlightText)) >= 0;
    var head = (txt(S.heading) || txt(S.highlightText)) ? '<' + headTag + ' class="hsp-h">' +
      (hlIn
        ? '<span data-lpe="' + L('heading') + '">' + String(S.heading).split(txt(S.highlightText)).map(function (part) { return esc(part).replace(/\n/g, '<br>'); })
            .join('<span class="hl">' + esc(txt(S.highlightText)) + '</span>') + '</span>'
        : (txt(S.heading) ? '<span data-lpe="' + L('heading') + '">' + esc(S.heading).replace(/\n/g, '<br>') + '</span>' : '') +
          (txt(S.highlightText) ? ' <span class="hl" data-lpe="' + L('highlightText') + '">' + esc(S.highlightText) + '</span>' : '')) +
      '</' + headTag + '>' : '';
    var html = '<div class="hsp" data-lpl="hsp"><div class="wrap hsp-grid"><div class="hsp-text">' +
      (txt(S.eyebrow) ? '<span class="eyebrow hsp-eyebrow" data-lpe="' + L('eyebrow') + '">' + esc(S.eyebrow) + '</span>' : '') +
      (h1 ? '<h1 class="hsp-h1" data-lpe="splitH1">' + esc(h1) + '</h1>' : '') + head +
      (txt(HS.tagline) ? '<p class="hsp-tagline" data-lpe="tagline">' + esc(HS.tagline).replace(/\s+\|\s+/g, '<i aria-hidden="true">|</i>') + '</p>' : '') +
      (txt(S.subText) ? '<p class="hsp-sub" data-lpe="' + L('subText') + '">' + esc(S.subText).replace(/\n/g, ' <br>') + '</p>' : '') +
      '<div class="hsp-cta"></div>' +
      (badges.length ? (HS.badgeStyle === 'icons'
        ? '<ul class="hsp-ibadges">' + live(HS.badges).filter(function (b) { return txt(b.title) || txt(b.text); }).map(function (b, i) {
            return '<li data-lpe="list:heroSliderBadges:' + i + ':title">' + (icon(b.icon) ? '<span class="hsp-ib-ic">' + icon(b.icon) + '</span>' : '') +
              '<span class="hsp-ib-tx">' + esc(txt(b.title) || txt(b.text)).replace(/\n/g, '<br>') + '</span></li>';
          }).join('') + '</ul>'
        : '<p class="hsp-line" data-lpe="list:heroSliderBadges:0:title">' + badges.map(esc).join('<i aria-hidden="true">\u2022</i>') + '</p>') : '') +
      '</div>' +
      '<figure class="hsp-media" data-lpe="' + L('imageUrl') + '">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(txt(HS.imageAlt) || txt(S.heading) || txt(h1)) + '">' : '<span class="hsp-ph"></span>') + '</figure>' +
      '</div></div>';
    if (cover) {
      // Photo banner: the photo fills the band at its own proportions (so a name card can sit on
      // a fixed spot of it); the text sits over its left side. Phones: text, then the photo.
      var ar = String(HS.coverRatio || '').match(/^(\d+(?:\.\d+)?)\s*[:\/x]\s*(\d+(?:\.\d+)?)$/);
      var ratio = ar ? (ar[1] + ' / ' + ar[2]) : '16 / 6';
      html = '<div class="hsp hsc" data-lpl="hsp" style="--hsc-ratio:' + ratio + '">' +
        '<figure class="hsc-media" data-lpe="' + L('imageUrl') + '">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(txt(HS.imageAlt)) + '"' + (txt(HS.coverFocus) ? ' style="object-position:' + esc(txt(HS.coverFocus).replace(/[^\w %.-]/g, '')) + '"' : '') + '>' : '') + '</figure>' +
        '<div class="wrap hsc-grid"><div class="hsp-text">' + html.split('<div class="hsp-text">')[1].split('</div><figure')[0] + '</div></div></div>';
    }
    node.insertAdjacentHTML('afterbegin', html);
    var box = node.querySelector('[data-lpl="hsp"] .hsp-cta');
    var slideEls = node.querySelectorAll('.hsl-slide');
    var src = slideEls.length ? slideEls[0].querySelector('.hsl-cta') : null;
    if (!box) return;
    if (!src || !src.children.length) { box.parentNode.removeChild(box); return; }
    for (var i = 0; i < src.children.length; i++) {
      (function (orig) {
        var cp = orig.cloneNode(true);
        cp.removeAttribute('id');
        cp.addEventListener('click', function (ev) {
          try { ev.preventDefault(); } catch (_e) {}
          orig.click();
        });
        box.appendChild(cp);
      })(src.children[i]);
    }
  }

  /* ---------- Font set (config.fontSet): render.js sets it for saved sites; this switches it
   *  live in the editor preview. Definitions: /assets/lp-fonts.js ---------- */
  var FONTS_P = null;
  function fontSet(C) {
    var key = txt(C.fontSet);
    var has = !!document.getElementById('lp-fontset');
    if (!key && !has) return;
    var go = function () { if (window.LP_FONTS) window.LP_FONTS.apply(document, key); };
    if (window.LP_FONTS) { go(); return; }
    if (!FONTS_P) {
      FONTS_P = new Promise(function (resolve) {
        var sc = document.createElement('script'); sc.src = '/assets/lp-fonts.js?v=6'; sc.async = true;
        sc.onload = resolve; sc.onerror = function () { FONTS_P = null; resolve(); };
        document.head.appendChild(sc);
      });
    }
    FONTS_P.then(function () { var C2 = cfgOf() || C; key = txt(C2.fontSet); go(); });
  }

  /** Bookings hire bar: render.js loads it for saved sites; this loads it in the editor
   *  preview when the layout is switched to 'hire' before the page has been re-rendered. */
  function bookingHire(C) {
    var S = C.sections && C.sections.bookingStorefront;
    if (!S || S.layout !== 'hire' || S.on !== true) return;
    if (document.querySelector('script[src^="/assets/lp-booking-hire.js"]')) return;
    if (!document.querySelector('link[href^="/assets/lp-booking-hire.css"]')) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/lp-booking-hire.css?v=3';
      document.head.appendChild(l);
    }
    window.__lpBkhCfg = C;
    var s = document.createElement('script'); s.src = '/assets/lp-booking-hire.js?v=2'; s.async = true;
    document.body.appendChild(s);
  }

  /* ---------- Trust bar: "Icons above, text below" — icon row with dividers ---------- */
  function trustBar(C) {
    var node = sec('trustBar'); if (!node) return;
    var TB = (C.sections && C.sections.trustBar) || {};
    // Slogan band: one line of text (e.g. the business's slogan) between two rules.
    var slogan = TB.mode === 'slogan' && txt(TB.slogan);
    node.classList.toggle('tb-slogan', !!slogan);
    clear(node, 'tbsl');
    var _hx = function (v) { v = txt(v); return /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(v) ? v : ''; };
    if (slogan && _hx(TB.bg)) node.style.setProperty('--tb-bg', _hx(TB.bg)); else node.style.removeProperty('--tb-bg');
    if (slogan && _hx(TB.fg)) node.style.setProperty('--tb-fg', _hx(TB.fg)); else node.style.removeProperty('--tb-fg');
    if (slogan) {
      node.insertAdjacentHTML('afterbegin', '<div class="wrap tbsl" data-lpl="tbsl"><span class="tbsl-rule" aria-hidden="true"></span><p class="tbsl-text">' + esc(slogan) + '</p><span class="tbsl-rule" aria-hidden="true"></span></div>');
    }
    var on = TB.mode === 'stacked';
    node.classList.toggle('tb-stacked', on);
    node.classList.toggle('tbs-nodiv', on && TB.stackDividers === false);
    node.classList.toggle('tbs-nocaps', on && TB.stackCaps === false);
    ['soft', 'tint', 'dark'].forEach(function (t) { node.classList.toggle('lpl-tone-' + t, on && TB.stackTone === t); });
    clear(node, 'tbs');
    if (!on) { node.style.removeProperty('--tbs-ic'); return; }
    var px = parseInt(TB.stackIconSize, 10); if (!(px >= 20 && px <= 120)) px = 44;
    node.style.setProperty('--tbs-ic', px + 'px');
    var items = liveIdx(TB.badges).filter(function (x) { return txt(x.it.label) || txt(x.it.icon) || txt(x.it.image); });
    ['compact', 'roomy'].forEach(function (k) { node.classList.toggle('tbs-sp-' + k, TB.stackSpacing === k); });
    if (!items.length) return;
    // Items per row: all on one line by default (or a set number); phones 2 unless set.
    var per = parseInt(TB.stackPerRow, 10); if (!(per >= 1 && per <= 12)) per = items.length;
    // Phones by default: 2 per row for up to 4 items, otherwise balanced rows of up to 4.
    var perM = parseInt(TB.stackPerRowMobile, 10); if (!(perM >= 1 && perM <= 6)) perM = items.length <= 4 ? 2 : Math.ceil(items.length / Math.ceil(items.length / 4));
    per = Math.min(per, items.length); perM = Math.min(perM, items.length);
    node.insertAdjacentHTML('afterbegin', '<div class="wrap tbs" data-lpl="tbs" style="--tbs-n:' + per + ';--tbs-nm:' + perM + '">' + items.map(function (x, k) {
      var b = x.it, im = bgUrl(b.image);
      var media = im ? '<img src="' + esc(im) + '" alt="" loading="lazy">' : icon(b.icon);
      var inner = (media ? '<span class="tbs-ic">' + media + '</span>' : '') + (txt(b.label) ? '<span class="tbs-t">' + esc(b.label).replace(/\n/g, '<br>') + '</span>' : '');
      var act = b.linkAction, href = '';
      if (act === 'page' && txt(b.linkPage)) href = withBase('/' + txt(b.linkPage).replace(/^\/+/, ''));
      else if (act === 'url' && txt(b.linkUrl)) href = hrefOf(b.linkUrl);
      else if (act === 'scroll' && txt(b.linkTarget)) href = '#' + txt(b.linkTarget).replace(/^#/, '');
      else if (act === 'orderCat' && txt(b.orderCategory)) href = orderCatHref(b.orderCategory);
      // Row starts (no divider before them) for the desktop and phone column counts.
      var cls = 'tbs-item' + (k % per === 0 ? ' tbs-rs' : '') + (k % perM === 0 ? ' tbs-rsm' : '');
      return href ? '<a class="' + cls + '" data-lpe="list:trustBar:' + x.i + ':label" ' + linkAttrs(href) + '>' + inner + '</a>'
        : '<div class="' + cls + '" data-lpe="list:trustBar:' + x.i + ':label">' + inner + '</div>';
    }).join('') + '</div>');
  }

  /* ---------- Phones: room under the footer for the fixed call / directions bar ----------
     The bar sits over the bottom of the page, so the last footer gets a spacer the bar's
     height (in the footer's own colour) and nothing ends up hidden behind it. */
  var MBAR_BOUND = false;
  function mobileBarSpace() {
    var old = document.querySelectorAll('[data-lpl="mbs"]');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
    var bar = document.querySelector('.mobile-call');
    if (!MBAR_BOUND) { MBAR_BOUND = true; window.addEventListener('resize', function () { try { mobileBarSpace(); } catch (e) {} }); }
    if (!bar || document.querySelector('.lpbuy-bar')) return;
    var cs = getComputedStyle(bar);
    var h = (cs.display !== 'none' && cs.position === 'fixed') ? bar.offsetHeight : 0;
    if (!h) return;
    var shown = function (el) { return el && getComputedStyle(el).display !== 'none' && el.offsetHeight > 0; };
    var lpf = document.getElementById('lpFooter');
    var site = document.querySelector('footer.site[data-sec="footer"], footer[data-sec="footer"]');
    var host = shown(lpf) ? lpf : (shown(site) ? site : null);
    var html = '<div class="lpl-mbar-space" data-lpl="mbs" aria-hidden="true" style="height:' + h + 'px"></div>';
    if (host) host.insertAdjacentHTML('beforeend', html); else document.body.insertAdjacentHTML('beforeend', html);
  }

  /* ---------- Timeline app (sections.storyTimeline): milestones with year, title, text ----------
   layout: '' line (horizontal line, markers above, centred text) · 'alternate' (zig-zag down a
   centre line, optional photos) · 'rail' (down a line on the left) · 'cards' (year badges on a
   line, a photo card under each). marker: ring · dot · icon · year. tone: page · soft · dark.
   On phones every layout becomes the side rail. */
  var STL_LAYOUTS = { line: 1, alternate: 1, rail: 1, cards: 1 };
  function storyTimeline(C) {
    var node = sec('storyTimeline'); if (!node) return;
    var M = (C.sections && C.sections.storyTimeline) || {};
    clear(node, 'stl');
    var layout = STL_LAYOUTS[M.layout] ? M.layout : 'line';
    ['line', 'alternate', 'rail', 'cards'].forEach(function (l) { node.classList.toggle('stl-' + l, l === layout); });
    ['soft', 'dark'].forEach(function (t) { node.classList.toggle('stl-tone-' + t, M.tone === t); });
    // Space above / below: standard · compact · small · none (to join the app next to it).
    ['Top', 'Bottom'].forEach(function (side) {
      var v = M['space' + side];
      ['compact', 'small', 'none'].forEach(function (k) { node.classList.toggle('stl-sp' + side.charAt(0).toLowerCase() + '-' + k, v === k); });
    });
    var lc = hexOk(M.lineColor);
    if (lc) node.style.setProperty('--stl-accent', lc); else node.style.removeProperty('--stl-accent');
    if (M.on !== true) return;
    var marker = ({ dot: 1, icon: 1, year: 1 })[M.marker] ? M.marker : 'ring';
    var items = liveIdx(M.items).filter(function (x) { return txt(x.it.year) || txt(x.it.title) || txt(x.it.text); });
    var per = parseInt(M.perRow, 10);
    var cols = Math.max(1, Math.min(items.length || 1, (per >= 2 && per <= 6) ? per : Math.min(items.length || 1, 5)));
    var lines = function (v) { return esc(v).replace(/\n/g, '<br>'); };
    var head = (txt(M.eyebrow) ? '<span class="eyebrow stl-eyebrow" data-lpe="eyebrow">' + esc(M.eyebrow) + '</span>' : '') +
      (txt(M.heading) ? '<h2 class="stl-h" data-lpe="heading">' + lines(M.heading) + '</h2>' : '') +
      (txt(M.intro) ? '<p class="stl-intro" data-lpe="intro">' + lines(M.intro) + '</p>' : '');
    var showImg = layout === 'alternate' || layout === 'cards' || M.showImages === true;
    var list = items.map(function (x, k) {
      var it = x.it, yr = txt(it.year);
      var mk = marker === 'year' && yr ? '<span class="stl-mk stl-mk-year">' + esc(yr) + '</span>'
        : (marker === 'icon' && icon(it.icon) ? '<span class="stl-mk stl-mk-icon">' + icon(it.icon) + '</span>'
          : '<span class="stl-mk stl-mk-' + (marker === 'dot' ? 'dot' : 'ring') + '"></span>');
      var im = showImg ? bgUrl(it.image) : '';
      var col = k % cols;
      var cls = 'stl-item' + (col === 0 ? ' stl-first' : '') + (col === cols - 1 || k === items.length - 1 ? ' stl-last' : '') + (k % 2 ? ' stl-even' : ' stl-odd');
      var yearHtml = (yr && !(marker === 'year' && layout !== 'cards')) ? '<div class="stl-year" data-lpe="list:storyTimelineItems:' + x.i + ':year">' + lines(yr) + '</div>' : '';
      return '<li class="' + cls + '">' + mk + '<div class="stl-body">' +
        (layout === 'cards' ? yearHtml : '') +
        (im ? '<div class="stl-img"><img src="' + esc(im) + '" alt="' + esc(txt(it.title)) + '" loading="lazy"></div>' : '') +
        '<div class="stl-txt">' + (layout === 'cards' ? '' : yearHtml) +
        (txt(it.title) ? '<h3 class="stl-t" data-lpe="list:storyTimelineItems:' + x.i + ':title">' + lines(it.title) + '</h3>' : '') +
        (txt(it.text) ? '<p class="stl-p" data-lpe="list:storyTimelineItems:' + x.i + ':text">' + lines(it.text) + '</p>' : '') +
        '</div></div></li>';
    }).join('');
    node.insertAdjacentHTML('afterbegin', '<div class="wrap stl-wrap" data-lpl="stl">' +
      (head ? '<div class="stl-head">' + head + '</div>' : '') +
      (list ? '<ol class="stl-list stl-m-' + marker + '" style="--stl-cols:' + cols + '">' + list + '</ol>' : '') + '</div>');
  }

  /* ---------- Story rows app (sections.storyRows): alternating image + text rows ----------
   Each row: a photo (fills its half to the page edge) or a drawing (whole image, padded), on the
   left or right; eyebrow, heading, short rule, text, a bold note and an optional button; its own
   background (page · soft · tint · dark); photos can fade into the row colour. Optional heading
   above the rows. On phones the image sits above the text. */
  var SRW_TONES = { soft: 1, tint: 1, dark: 1 };
  function storyRows(C) {
    var node = sec('storyRows'); if (!node) return;
    var M = (C.sections && C.sections.storyRows) || {};
    clear(node, 'srw');
    ['Top', 'Bottom'].forEach(function (side) {
      var v = M['space' + side];
      ['compact', 'small', 'none'].forEach(function (k) { node.classList.toggle('srw-sp' + side.charAt(0).toLowerCase() + '-' + k, v === k); });
    });
    var tint = hexOk(M.tintColor);
    if (tint) node.style.setProperty('--srw-tint', tint); else node.style.removeProperty('--srw-tint');
    var soft = hexOk(M.softColor);
    if (soft) node.style.setProperty('--srw-soft', soft); else node.style.removeProperty('--srw-soft');
    var dk = hexOk(M.darkColor);
    if (dk) node.style.setProperty('--srw-dark', dk); else node.style.removeProperty('--srw-dark');
    var ac = hexOk(M.ruleColor);
    if (ac) node.style.setProperty('--srw-rule', ac); else node.style.removeProperty('--srw-rule');
    node.classList.toggle('srw-norule', M.rule === false);
    node.classList.toggle('srw-tall', M.rowHeight === 'tall');
    node.classList.toggle('srw-compact', M.rowHeight === 'compact');
    if (M.on !== true) return;
    var lines = function (v) { return esc(v).replace(/\n/g, '<br>'); };
    var paras = function (v, i) {
      return txt(v).split(/\n\s*\n/).map(function (pp) { return txt(pp) ? '<p class="srw-p">' + lines(txt(pp)) + '</p>' : ''; }).join('');
    };
    var head = (txt(M.eyebrow) ? '<span class="eyebrow srw-eyebrow" data-lpe="eyebrow">' + esc(M.eyebrow) + '</span>' : '') +
      (txt(M.heading) ? '<h2 class="srw-h" data-lpe="heading">' + lines(M.heading) + '</h2>' : '') +
      (txt(M.intro) ? '<p class="srw-intro" data-lpe="intro">' + lines(M.intro) + '</p>' : '');
    var rows = liveIdx(M.items).filter(function (x) {
      var it = x.it; return txt(it.title) || txt(it.text) || txt(it.image) || txt(it.note);
    }).map(function (x) {
      var it = x.it, k = 'list:storyRowsItems:' + x.i + ':';
      var im = bgUrl(it.image);
      var kind = it.imageKind === 'drawing' ? 'drawing' : 'photo';
      var side = it.imageSide === 'right' ? 'right' : 'left';
      var tone = SRW_TONES[it.tone] ? it.tone : '';
      var cls = 'srw-row srw-' + kind + ' srw-img-' + side + (tone ? ' srw-tone-' + tone : '') +
        (it.fade === 'fade' && kind === 'photo' && im ? ' srw-fade' : '') + (im ? '' : ' srw-noimg');
      var btn = txt(it.btnLabel) ? '<a class="srw-btn" ' + linkAttrs(hrefOf(it.btnLink)) + ' data-lpe="' + k + 'btnLabel">' + esc(it.btnLabel) + '</a>' : '';
      var text = (txt(it.eyebrow) ? '<span class="eyebrow srw-row-eyebrow" data-lpe="' + k + 'eyebrow">' + esc(it.eyebrow) + '</span>' : '') +
        (txt(it.title) ? '<h3 class="srw-t" data-lpe="' + k + 'title">' + lines(it.title) + '</h3>' : '') +
        (txt(it.title) ? '<span class="srw-rule" aria-hidden="true"></span>' : '') +
        (txt(it.text) ? '<div class="srw-body" data-lpe="' + k + 'text">' + paras(it.text) + '</div>' : '') +
        (txt(it.note) ? '<p class="srw-note" data-lpe="' + k + 'note">' + lines(it.note) + '</p>' : '') + btn;
      return '<div class="' + cls + '">' +
        (im ? '<div class="srw-media"><img src="' + esc(im) + '" alt="' + esc(txt(it.alt) || txt(it.title).replace(/\n/g, ' ')) + '" loading="lazy"></div>' : '') +
        '<div class="srw-text"><div class="srw-inner">' + text + '</div></div></div>';
    }).join('');
    node.insertAdjacentHTML('afterbegin', '<div class="srw-wrap" data-lpl="srw">' +
      (head ? '<div class="wrap srw-head">' + head + '</div>' : '') +
      (rows ? '<div class="srw-list">' + rows + '</div>' : '') + '</div>');
  }

  /* ---------- Hero / hero slider / trust bar width: theme default, full width or site width ---------- */
  var WIDTH_SECS = ['heroSlider', 'hero', 'splitHero', 'trustBar'];
  function appWidths(C) {
    WIDTH_SECS.forEach(function (k) {
      var n = sec(k); if (!n) return;
      var m = (C.sections && C.sections[k] && C.sections[k].widthMode) || '';
      n.classList.toggle('lpw-full', m === 'full');
      n.classList.toggle('lpw-site', m === 'site');
    });
  }

  /* ---------- Headings: a line break typed in the editor shows as a line break ---------- */
  var BR_SEL = 'h1,h2,h3,h4,h5,[data-lpe$="heading"],[data-lpe$="title"],[data-lpe$="Title"],[data-lpe$="Heading"],.eyebrow,.lp-eyebrow';
  function headingBreaks() {
    var els = document.querySelectorAll('main ' + BR_SEL.split(',').join(',main ') + ',footer h1,footer h2,footer h3,footer h4,section[data-sec] h2,section[data-sec] h3');
    for (var i = 0; i < els.length; i++) {
      var tw = document.createTreeWalker(els[i], 4 /* NodeFilter.SHOW_TEXT */, null), nodes = [], n;
      while ((n = tw.nextNode())) { if (/\S[ \t]*\n\s*\S/.test(n.nodeValue) && !(n.parentNode && /^(SCRIPT|STYLE|TEXTAREA)$/.test(n.parentNode.nodeName))) nodes.push(n); }
      nodes.forEach(function (tn) {
        var parts = tn.nodeValue.replace(/^\s+|\s+$/g, function (m) { return m.replace(/\n/g, ' '); }).split(/[ \t]*\n\s*/);
        var frag = document.createDocumentFragment();
        parts.forEach(function (p, k) { if (k) frag.appendChild(document.createElement('br')); frag.appendChild(document.createTextNode(p)); });
        tn.parentNode.replaceChild(frag, tn);
      });
    }
  }
  /* ---------- Stroke icons only: emoji left in an icon spot become their stroke icon ---------- */
  var EMOJI_RE = /[\u2190-\u2bff\u2600-\u27bf\ud83c-\udbff\ufe0f\u200d\u20e3]/;
  var ICON_SPOT = '.ic,.b-ic,.svf-ic,.tbs-ic,.cbx-ic,.hb-ic,.mh-ic,.stl-mk,.lp-icon,[class$="-ic"],[class*="-ic "]';
  function strokeIcons() {
    var els = document.querySelectorAll(ICON_SPOT);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.children.length) continue;
      var t = (el.textContent || '').trim();
      if (!t || t.length > 8 || !EMOJI_RE.test(t)) continue;
      var map = window.LP_EMOJI_ICONS || {};
      var name = map[t] || map[t.replace(/\ufe0f/g, '')] || map[t + '\ufe0f'];
      if (name) el.innerHTML = icon(name);
      else if (/[\ud83c-\udbff]/.test(t)) el.innerHTML = ''; // an unknown colour emoji: no icon
    }
  }

  /* ==========================================================================================
   * Clinical / professional-practice options (Nov 2026, first used by Pam Connor & Associates).
   * All OFF unless set, so existing sites are unchanged.
   *   siteWidth (px, 960–1600)                         content width for the whole site
   *   sections.header.items[{icon,text,href,on}]       contact items beside the logo (desktop)
   *     itemsColor / itemsIconColor                    their text and icon colours
   *   sections.header.btnIcon                          icon before the header button text
   *   sections.header.ctaPlace = 'menu'                header button sits at the end of the menu bar
   *                                                    (navMenu.placement 'bar'; desktop only)
   *   sections.navMenu.activeStyle = 'fill'            current page's menu item filled (fill colour)
   *   sections.navMenu.barMobile = 'hamburger'         menu bar hidden on phones (the ☰ menu has the links)
   *   sections.heroSlider.splitFit = 'portrait'        split hero photo uncropped, standing on the band
   *   sections.heroSlider.splitBg                      split hero band colour
   *   sections.heroSlider.accentRule = true            short accent line under the headline
   *   sections.heroSlider.nameCard{title,text}         dark name card over the split hero photo
   *   sections.featureStrip.layout = 'band'            compact band, dividers, plain-case titles
   *   sections.services photo mode: photoHeadSide       heading, intro and link in a column beside
   *     the cards; photoIconBadge (round icon over each photo); photoLinkStyle 'button';
   *     photoMore 'arrow' (arrow only, no label, on each card)
   *   sections.ctaBanner.layout = 'notice' (+ icon)    icon + heading | divider | text, full width
   *   sections.footer.brandContact[{icon,text,href}]   address / phone / email under the footer logo
   *   sections.footer.decorImage                       faint decorative image, bottom right of the footer
   *   sections.heroSlider.layout = 'cover'             photo banner: photo across the band at its own
   *     proportions (coverRatio '1114:353', coverFocus), text over its left; nameCardTitle /
   *     nameCardText / nameCardX / nameCardY (% on the photo) place the name card
   *   sections.textBox.featuresSide = true             bleed layout: the icon list in its own column
   *   sections.heroSlider.tagline / eyebrowRule        split / cover: a serif line under the headline
   *                                                    ("A | B" shows a divider); a short line after the eyebrow
   *   sections.aboutUs.layout = 'profile'              text, focus card, expertise cards | sidebar card
   *   sections.ctaBanner.layout = 'quote' (+ decorImage) large quote, divider, button
   *   pageStyle = 'banner' (+ pageEyebrow)             sub-pages: H1 in a band at the top, text on white
   * ========================================================================================== */
  function siteWidth(C) {
    var w = parseInt(C && C.siteWidth, 10);
    var de = document.documentElement;
    if (w >= 960 && w <= 1600) de.style.setProperty('--maxw', w + 'px'); else de.style.removeProperty('--maxw');
  }
  function headerItems(C) {
    var H = (C.sections && C.sections.header) || {};
    var bar = document.querySelector('header.site .bar'); if (!bar) return;
    clear(bar, 'hitems');
    var items = live(H.items).filter(function (it) { return txt(it.text); });
    var hdr = bar.parentNode;
    if (hdr && hdr.style) {
      var ic = hexOk(H.itemsIconColor), fg = hexOk(H.itemsColor);
      if (ic) hdr.style.setProperty('--lpl-hi-ic', ic); else hdr.style.removeProperty('--lpl-hi-ic');
      if (fg) hdr.style.setProperty('--lpl-hi-fg', fg); else hdr.style.removeProperty('--lpl-hi-fg');
    }
    document.documentElement.classList.toggle('lpl-has-hitems', items.length > 0);
    if (items.length) {
      var html = '<div class="lpl-hitems" data-lpl="hitems">' + items.map(function (it) {
        var h = txt(it.href) ? hrefOf(it.href, '') : '';
        var inner = (icon(it.icon) ? '<span class="lpl-hi-ic">' + icon(it.icon) + '</span>' : '') + '<span>' + esc(it.text) + '</span>';
        var cls = 'lpl-hi' + (it.style === 'button' ? ' lpl-hi-btn' : '');   // style 'button': a filled pill (e.g. the phone number)
        return h ? '<a class="' + cls + '" ' + linkAttrs(h) + '>' + inner + '</a>' : '<span class="' + cls + '">' + inner + '</span>';
      }).join('') + '</div>';
      var call = bar.querySelector('.head-call');
      if (call) call.insertAdjacentHTML('beforebegin', html); else bar.insertAdjacentHTML('beforeend', html);
    }
    // Icon before the header button text.
    var hc = document.getElementById('headCall');
    if (hc) {
      clear(hc, 'hbi');
      if (icon(H.btnIcon)) hc.insertAdjacentHTML('afterbegin', '<span class="lpl-hb-ic" data-lpl="hbi">' + icon(H.btnIcon) + '</span>');
    }
    menuCta(C, H, hc);
  }
  function menuCta(C, H, hc) {
    var NM = (C.sections && C.sections.navMenu) || {};
    var node = sec('navMenu');
    // No button text = no menu button (never an empty icon-only button).
    var on = H.ctaPlace === 'menu' && NM.on === true && NM.placement === 'bar' && !!hc && H.on !== false && !!txt(H.button);
    document.documentElement.classList.toggle('lpl-cta-menu', on);
    if (node) clear(node, 'mcta');
    if (!on || !node) return;
    var inner = node.querySelector('.nm-inner'); if (!inner) return;
    var a = document.createElement('a');
    a.className = 'btn lpl-menu-cta';
    a.setAttribute('data-lpl', 'mcta');
    a.setAttribute('href', hc.getAttribute('href') || '#');
    if (hc.getAttribute('target')) { a.setAttribute('target', hc.getAttribute('target')); a.setAttribute('rel', 'noopener'); }
    a.innerHTML = hc.innerHTML;
    // Clicks go through the header button so its own actions (call tracking, booking popup…) still run.
    a.addEventListener('click', function (ev) {
      var href = hc.getAttribute('href') || '';
      if (!href || href === '#' || /^javascript:/i.test(href)) { try { ev.preventDefault(); } catch (_e) {} hc.click(); }
    });
    inner.appendChild(a);
  }
  /* ---------- Stacked header (Nov 2026): logo left | contact items over the menu, right-aligned ----------
   * sections.header.layout = 'stack' with the menu bar on. Desktop (≥ 961px): the menu bar's links move
   * into the header beside the logo, under the contact items; phones keep the normal bar / ☰ menu. */
  /* ---------- Site text size (Nov 2026): config.textScale = 100–130 (%) scales the whole page ----------
   * Uses CSS zoom on <html> so every size on the page grows together (text, buttons, spacing), like the
   * browser's own zoom. Phones get half the increase. The visitor accessibility "bigger text" choice
   * multiplies on top (--lp-visitor-zoom). */
  function textScale(C) {
    var de = document.documentElement;
    var n = parseFloat(C.textScale);
    var on = n > 100 && n <= 130;
    if (on) {
      var z = n / 100;
      de.style.setProperty('--lp-zoom', String(z));
      de.style.setProperty('--lp-zoom-m', String(1 + (z - 1) / 2));
      de.setAttribute('data-lp-zoom', '');
    } else {
      de.style.removeProperty('--lp-zoom');
      de.style.removeProperty('--lp-zoom-m');
      if (!de.style.getPropertyValue('--lp-visitor-zoom')) de.removeAttribute('data-lp-zoom');
    }
  }
  var HSTACK_MQ = '(min-width: 961px)';
  function headerStack(C) {
    var H = (C.sections && C.sections.header) || {};
    var NM = (C.sections && C.sections.navMenu) || {};
    var de = document.documentElement;
    var bar = document.querySelector('header.site .bar');
    var navSec = document.querySelector('[data-sec="navMenu"]');
    var on = H.layout === 'stack' && H.on !== false && NM.on === true && NM.placement === 'bar' && !!bar && !!navSec;
    var stack = bar ? bar.querySelector('.lpl-hstack') : null;
    de.classList.toggle('lpl-hs-nobtn', on && !txt(H.button));
    function putBack() {
      // The menu section goes back where it came from (marked by a comment), items back to the bar.
      var mark = window.__lplHsMark;
      if (stack && navSec && navSec.parentNode === stack && mark && mark.parentNode) mark.parentNode.insertBefore(navSec, mark);
      var hi = stack && stack.querySelector('.lpl-hitems');
      if (hi && bar) bar.insertBefore(hi, stack);
      if (stack && stack.parentNode) stack.parentNode.removeChild(stack);
      stack = null;
      de.classList.remove('lpl-hstack-on');
    }
    if (!on) { putBack(); return; }
    var wide = !window.matchMedia || window.matchMedia(HSTACK_MQ).matches;
    if (!wide) { putBack(); }
    else {
      if (!stack) {
        stack = document.createElement('div');
        stack.className = 'lpl-hstack';
        stack.setAttribute('data-lpl', 'hstack');
        bar.appendChild(stack);
      }
      var hi = bar.querySelector(':scope > .lpl-hitems');
      if (hi) stack.insertBefore(hi, stack.firstChild);
      if (navSec.parentNode !== stack) {
        if (!window.__lplHsMark || !window.__lplHsMark.parentNode) {
          window.__lplHsMark = document.createComment('lpl-hstack-menu');
          navSec.parentNode.insertBefore(window.__lplHsMark, navSec);
        }
        stack.appendChild(navSec);
      }
      de.classList.add('lpl-hstack-on');
    }
    if (!window.__lplHstackMq && window.matchMedia) {
      window.__lplHstackMq = true;
      var mq = window.matchMedia(HSTACK_MQ);
      var again = function () { var c = cfgOf(); if (c) headerStack(c); };
      if (mq.addEventListener) mq.addEventListener('change', again); else if (mq.addListener) mq.addListener(again);
    }
  }
  function navActive(C) {
    var NM = (C.sections && C.sections.navMenu) || {};
    // Phones: the menu bar hides when the header's ☰ menu holds the same links.
    document.documentElement.classList.toggle('lpl-bar-ham', NM.on === true && NM.placement === 'bar' && NM.barMobile === 'hamburger' && NM.mobileHamburger !== false);
    var node = sec('navMenu');
    var on = NM.activeStyle === 'fill' || NM.activeStyle === 'bar';   // 'bar': accent bar under the current page's link
    document.documentElement.classList.toggle('lpl-nav-fill', NM.activeStyle === 'fill');
    document.documentElement.classList.toggle('lpl-nav-bar', NM.activeStyle === 'bar');
    var links = document.querySelectorAll('[data-sec="navMenu"] .nm-link, header.site .head-nav .hn-link, [data-sec="navMenu"] .nm-sub-link');
    var here = location.pathname.replace(/\/+$/, '') || '/';
    for (var i = 0; i < links.length; i++) {
      var l = links[i], href = l.getAttribute('href');
      var hit = false;
      if (on && href && !/^(#|https?:|tel:|mailto:)/i.test(href)) hit = ((href.replace(/[?#].*$/, '').replace(/\/+$/, '') || '/') === here);
      l.classList.toggle('lpl-nav-on', hit);
      if (hit) l.setAttribute('aria-current', 'page'); else if (l.getAttribute('aria-current') === 'page') l.removeAttribute('aria-current');
    }
    var parents = document.querySelectorAll('[data-sec="navMenu"] .nm-drop');
    for (var j = 0; j < parents.length; j++) {
      var p = parents[j].querySelector('.nm-parent');
      if (p) p.classList.toggle('lpl-nav-on', on && !!parents[j].querySelector('.nm-sub-link.lpl-nav-on'));
    }
    if (node) node.classList.toggle('lpl-nav-fill', NM.activeStyle === 'fill');
  }
  /** Sub-pages: the menu bar (placement 'bar') stays first and keeps its own background. */
  function subPageNav(C) {
    var NM = (C.sections && C.sections.navMenu) || {};
    var node = sec('navMenu'); if (!node) return;
    var main = document.getElementById('top');
    var onSub = !!(main && main.querySelector(':scope > section.lp-page'));
    if (!onSub && Array.isArray(C.pages)) {
      // Pages built only from apps have no article: match the URL's last segment to a page slug.
      var seg = String(location.pathname || '').replace(/\/+$/, '').split('/').pop();
      onSub = !!seg && C.pages.some(function (pg) { return pg && pg.slug === seg; });
    }
    if (!onSub || NM.on !== true || NM.placement !== 'bar') return;
    node.style.setProperty('order', '-1', 'important');
    var bg = hexOk(NM.bg);
    if (bg) node.style.setProperty('background', bg, 'important');
  }
  function heroPortrait(C) {
    var node = sec('heroSlider'); if (!node) return;
    var HS = (C.sections && C.sections.heroSlider) || {};
    var on = HS.layout === 'split' || HS.layout === 'cover';
    node.classList.toggle('hsp-portrait', HS.layout === 'split' && HS.splitFit === 'portrait');
    node.classList.toggle('hsp-rule', on && HS.accentRule === true && !txt(HS.tagline));
    node.classList.toggle('hsp-eb-rule', on && HS.eyebrowRule === true);
    node.classList.toggle('hsp-bold', on && HS.headingWeight === 'bold');
    var tw = parseFloat(HS.coverTextWidth);   // cover: text column width, % of the page width
    if (HS.layout === 'cover' && tw >= 25 && tw <= 70) node.style.setProperty('--hsc-w', tw + '%'); else node.style.removeProperty('--hsc-w');
    var mh = parseInt(HS.coverMinHeight, 10);   // cover: smallest banner height in px (default 420)
    if (HS.layout === 'cover' && mh >= 200 && mh <= 800) node.style.setProperty('--hsc-min', mh + 'px'); else node.style.removeProperty('--hsc-min');
    var bg = on ? hexOk(HS.splitBg) : '';
    if (bg) node.style.setProperty('--hsp-bg', bg); else node.style.removeProperty('--hsp-bg');
    node.classList.toggle('hsp-has-bg', !!bg);
    var fig = node.querySelector('[data-lpl="hsp"] .hsc-media') || node.querySelector('[data-lpl="hsp"] .hsp-media'); if (!fig) return;
    clear(fig, 'hnc');
    var NC = HS.nameCard || {};
    var ncT = txt(HS.nameCardTitle) || txt(NC.title), ncS = txt(HS.nameCardText) || txt(NC.text);
    if (on && (ncT || ncS)) {
      // Position on the photo (percent from its left / top); default bottom right.
      var pos = '';
      var nx = parseFloat(HS.nameCardX), ny = parseFloat(HS.nameCardY);
      if (!isNaN(nx) && nx >= 0 && nx <= 95) pos += 'left:' + nx + '%;right:auto;';
      if (!isNaN(ny) && ny >= 0 && ny <= 95) pos += 'top:' + ny + '%;bottom:auto;';
      if (HS.nameCardLook === 'call') {
        // "On call" card: phone icon, title (text after "·" in the accent colour) and two lines;
        // the whole card calls the site's phone number.
        var ncPh = txt(C.phone) || txt(C.phoneText), ncH = ncPh ? 'tel:' + ncPh.replace(/[^\d+]/g, '') : '';
        var ncTag = ncH ? 'a' : 'div';
        var tParts = String(ncT || '').split(/\s*\u00b7\s*/);
        fig.insertAdjacentHTML('beforeend', '<' + ncTag + ' class="hsp-namecard hnc-call" data-lpl="hnc"' + (ncH ? ' href="' + esc(ncH) + '"' : '') + (pos ? ' style="' + pos + '"' : '') + '>' +
          '<span class="hnc-ic">' + icon('phone-call') + '</span>' +
          '<span class="hnc-tx">' + (ncT ? '<strong data-lpe="nameCardTitle">' + esc(tParts[0]) +
            (tParts.length > 1 ? '<i aria-hidden="true">\u00b7</i><em>' + esc(tParts.slice(1).join(' \u00b7 ')) + '</em>' : '') + '</strong>' : '') +
          (ncS ? '<span class="hnc-sub" data-lpe="nameCardText">' + esc(ncS).replace(/\n/g, '<br>') + '</span>' : '') + '</span></' + ncTag + '>');
      } else {
        fig.insertAdjacentHTML('beforeend', '<div class="hsp-namecard" data-lpl="hnc"' + (pos ? ' style="' + pos + '"' : '') + '>' +
          (ncT ? '<strong data-lpe="nameCardTitle">' + esc(ncT) + '</strong>' : '') +
          (ncS ? '<span data-lpe="nameCardText">' + esc(ncS) + '</span>' : '') + '<i aria-hidden="true"></i></div>');
      }
    }
  }
  function featureBand(C) {
    var node = sec('featureStrip'); if (!node) return;
    var FS = (C.sections && C.sections.featureStrip) || {};
    node.classList.toggle('fstr-band', FS.layout === 'band');
  }
  function footerContact(C) {
    var F = (C.sections && C.sections.footer) || {};
    var ft = document.querySelector('footer.site') || document.querySelector('[data-sec="footer"]'); if (!ft) return;
    clear(ft, 'fbc');
    var items = live(F.brandContact).filter(function (it) { return txt(it.text); });
    if (!items.length) return;
    var brand = ft.querySelector('.f-brand') || ft.querySelector('.f-col-brand') || ft.querySelector('.f-grid > :first-child'); if (!brand) return;
    brand.insertAdjacentHTML('beforeend', '<ul class="lpl-fbc" data-lpl="fbc">' + items.map(function (it, i) {
      var h = txt(it.href) ? hrefOf(it.href, '') : '';
      var t = esc(it.text).replace(/\n/g, '<br>');
      return '<li data-lpe="list:footerBrandContact:' + i + ':text">' + (icon(it.icon) ? '<span class="lpl-fbc-ic">' + icon(it.icon) + '</span>' : '<span class="lpl-fbc-ic"></span>') +
        (h ? '<a ' + linkAttrs(h) + '>' + t + '</a>' : '<span>' + t + '</span>') + '</li>';
    }).join('') + '</ul>');
  }
  function footerDecor(C) {
    var F = (C.sections && C.sections.footer) || {};
    var ft = document.querySelector('footer.site'); if (!ft) return;
    var u = bgUrl(F.decorImage);
    ft.classList.toggle('lpl-f-decor', !!u);
    if (u) ft.style.setProperty('--lpl-f-decor', 'url("' + u + '")'); else ft.style.removeProperty('--lpl-f-decor');
    // footer.logoMode = 'none': no logo in the footer (contact details stay).
    ft.classList.toggle('lpl-f-nologo', F.logoMode === 'none');
    // footer.ctaLabel (+ ctaHref, ctaIcon): a button in the footer's open space, top right.
    clear(ft, 'fcta');
    var top = ft.querySelector('.footer-top');
    if (top && txt(F.ctaLabel)) {
      top.insertAdjacentHTML('beforeend', '<div class="lpl-fcta" data-lpl="fcta"><a class="btn lpl-fcta-btn" ' +
        linkAttrs(hrefOf(F.ctaHref, contactHref())) + '>' + (icon(txt(F.ctaIcon)) || '') + '<span>' + esc(F.ctaLabel) + '</span></a></div>');
    }
    ft.classList.toggle('lpl-f-has-cta', !!(top && txt(F.ctaLabel)));
  }
  /**
   * Theme-coloured logo (Nov 2026). logo.themed = true (header) / footer.logoThemed = true (footer)
   * with an .svg logo: the SVG is drawn inline over the logo image, so colours it writes as
   * var(--hivis) / var(--steel-900) / var(--lpl-logo-ink) follow the site colours and Try colours.
   * The <img> stays (invisible) so every existing size / shrink rule still applies.
   */
  var _lplSvgCache = {};
  function _lplSvgText(url) {
    if (!_lplSvgCache[url]) {
      _lplSvgCache[url] = fetch(url, { credentials: 'omit' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
        t = String(t || '').replace(/<\?xml[^>]*>/i, '').trim();
        if (!/^<svg[\s>]/i.test(t)) return '';
        // Safety: no scripts, event handlers, foreign objects or javascript: links.
        return t.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
          .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/(href\s*=\s*["'])\s*javascript:[^"']*/gi, '$1#');
      }).catch(function () { return ''; });
    }
    return _lplSvgCache[url];
  }
  var _lplSvgN = 0;
  function _lplInlineSvg(img, url, cls) {
    var host = img.parentNode; if (!host) return;
    var cur = host.querySelector(':scope > .lpl-logo-svg');
    if (cur && cur.getAttribute('data-src') === url) return;
    _lplSvgText(url).then(function (t) {
      if (!t || !img.isConnected) return;
      var old = host.querySelector(':scope > .lpl-logo-svg'); if (old) old.parentNode.removeChild(old);
      var n = ++_lplSvgN;
      // Unique ids, so the header and footer copies don't share gradients / masks.
      t = t.replace(/\bid="([^"]+)"/g, 'id="$1-l' + n + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1-l' + n + ')').replace(/href="#([^"]+)"/g, 'href="#$1-l' + n + '"');
      var span = document.createElement('span');
      span.className = 'lpl-logo-svg ' + cls; span.setAttribute('data-lpl', 'logosvg'); span.setAttribute('data-src', url);
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = t;
      host.classList.add('lpl-logo-svg-host');
      host.appendChild(span);
      img.classList.add('lpl-logo-svg-img');
      // Sit exactly on the image's own box (its wrapper can be shorter than the image).
      var fit = function () {
        span.style.left = img.offsetLeft + 'px'; span.style.top = img.offsetTop + 'px';
        span.style.width = img.offsetWidth + 'px'; span.style.height = img.offsetHeight + 'px';
      };
      fit();
      if (window.ResizeObserver) { try { new ResizeObserver(fit).observe(img); } catch (e) { /* ignore */ } }
      img.addEventListener('load', fit);
    });
  }
  function _lplDropSvg(img) {
    var host = img.parentNode; if (!host) return;
    var cur = host.querySelector(':scope > .lpl-logo-svg'); if (cur) cur.parentNode.removeChild(cur);
    img.classList.remove('lpl-logo-svg-img'); host.classList.remove('lpl-logo-svg-host');
  }
  function logoThemed(C) {
    var L = C.logo || {}, F = (C.sections && C.sections.footer) || {};
    var isSvg = function (u) { return /\.svg(\?|#|$)/i.test(String(u || '')); };
    var hu = L.themed === true && isSvg(L.imageUrl) ? L.imageUrl : '';
    document.querySelectorAll('header.site img.lp-logo').forEach(function (img) { if (hu) _lplInlineSvg(img, hu, 'lpl-logo-svg-h'); else _lplDropSvg(img); });
    var fu = F.logoThemed === true ? (isSvg(F.logoImage) ? F.logoImage : (L.themed === true && isSvg(L.imageUrl) ? L.imageUrl : '')) : '';
    document.querySelectorAll('footer.site img.foot-logo-img').forEach(function (img) { if (fu) _lplInlineSvg(img, fu, 'lpl-logo-svg-f'); else _lplDropSvg(img); });
  }
  /** pageStyle 'banner': a sub-page's H1 sits in a band at the top (eyebrow = site name), text on white. */
  function pageBanner(C) {
    var art = document.querySelector('main#top > section.lp-page'); if (!art) return;
    var on = C.pageStyle === 'banner';
    art.classList.toggle('lpl-pb', on);
    var old = art.querySelector(':scope > .lpl-pband');
    if (!on) { if (old) { var h = old.querySelector('h1'); var t = art.querySelector('.lp-text'); if (h && t) t.insertBefore(h, t.firstChild); old.parentNode.removeChild(old); } return; }
    if (old) return;
    var h1 = art.querySelector('.lp-text > h1'); if (!h1) return;
    var eb = txt(C.pageEyebrow);
    var band = document.createElement('div');
    band.className = 'lpl-pband';
    band.innerHTML = '<div class="lp-wrap lpl-pband-in">' + (eb ? '<span class="eyebrow lpl-pband-eb">' + esc(eb) + '</span>' : '') + '</div>';
    band.firstChild.appendChild(h1);
    art.insertBefore(band, art.firstChild);
  }
  function ctaNotice(node, C, M) {
    var ic = icon(txt(M.icon) || 'info');
    node.insertAdjacentHTML('afterbegin', '<div class="wrap cb-wrap cbn-wrap" data-lpl="cb"><div class="cbn">' +
      '<div class="cbn-head">' + (ic ? '<span class="cbn-ic">' + ic + '</span>' : '') +
      (txt(M.heading) ? '<h2 class="cbn-h" data-lpe="heading">' + esc(M.heading) + '</h2>' : '') + '</div>' +
      (txt(M.text) ? '<p class="cbn-p" data-lpe="text">' + esc(M.text).replace(/\n/g, '<br>') + '</p>' : '') +
      '</div></div>');
  }


  /* ---------- Content blocks (Nov 2026): designed page sections written as text ----------
   * Opt-in: a page with blocks === true, or textBox.layout === 'blocks' (textBox.blocks text).
   * A block opens with ":::type [title] [key=value …]" and closes with ":::". Blocks nest
   * (cols > col > blocks). Anything outside a block is plain text (markdown: ## headings,
   * **bold**, *italic*, [links](/page), - lists, 1. lists, | tables |).
   *   heading  Title            h2 with a short rule; text inside = intro
   *   cols ratio=3:2 / col     side-by-side columns (stack on phones)
   *   panel icon= title= tone=soft|white|alert price= priceNote=   card; "- " lines = ticks
   *   cards cols=4 style=center|side|link more="Learn More"   lines: icon | Title | text | link
   *   steps                    lines: icon | Title | text  (numbered, arrows between)
   *   notice tone=alert|info   one-line notice with an icon
   *   faq                      "? Question" (or "? icon | Question") then answer text
   *   contacts                 lines: icon | Title | text   (big contact rows)
   *   members                  lines: icon-or-image-url | Name | detail  (3 across)
   *   image src= alt=          rounded photo
   *   consent                  the page's online consent form (page.consentForm) */
  var LPB_WARN = '<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>';
  function lpbAttrs(s) {
    var a = {}, rest = String(s || '').replace(/(\w+)=("([^"]*)"|(\S+))/g, function (_, k, __, q, v) { a[k] = q != null ? q : v; return ''; });
    a._title = txt(rest);
    return a;
  }
  /* ---------- Visual page editing (editor preview only; visitors never turn this on) ----------
   * While the editor sets window.__lpbEdit, every piece of page text is wrapped in
   * <span class="lpb-ed" data-lpb-at data-lpb-len> naming the exact characters of the page
   * code it came from, so the editor can let people type over it and write the change back
   * to that spot without touching the layout code around it. A string is matched to its
   * n-th whole-field occurrence (a field = what sits between line start, "|", a list/heading
   * marker or an attribute quote and line end, "|" or a quote), in the order it is drawn. */
  var LPB_MAP = null;
  function lpbMapFind(s) {
    var M = LPB_MAP; s = String(s == null ? '' : s);
    if (!M || !txt(s)) return -1;
    var src = M.src, k = M.seen[s] || 0, n = 0, pos, from = 0;
    while ((pos = src.indexOf(s, from)) >= 0) {
      from = pos + 1;
      var ls = src.lastIndexOf('\n', pos - 1) + 1, le = src.indexOf('\n', pos + s.length); if (le < 0) le = src.length;
      if (src.indexOf('\n', pos) >= 0 && src.indexOf('\n', pos) < pos + s.length) continue;
      var pre = src.slice(ls, pos), post = src.slice(pos + s.length, le);
      var preT = pre.replace(/\s+$/, ''), postT = post.replace(/^\s+/, '');
      var attr = /=["']$/.test(pre);
      var okPre = attr || preT === '' || /(^#{1,4}|^[-*]|^\d+[.)]|\||^\?{1,3}|^:::\s*[a-z][\w-]*)$/i.test(preT) || /^[ \t]{2,}[-*]$/.test(pre.replace(/\s$/, ''));
      var okPost = postT === '' || (postT.charAt(0) === '|' && !attr) || (attr && /^["']/.test(post));
      if (!okPre || !okPost) continue;
      if (n === k) { M.seen[s] = k + 1; return pos; }
      n++;
    }
    return -1;
  }
  function lpbMapWrap(s, html) {
    var at = lpbMapFind(s);
    if (at < 0) return html;
    return '<span class="lpb-ed" data-lpb-at="' + at + '" data-lpb-len="' + String(s).length + '">' + html + '</span>';
  }
  /** The plain-text ("rich") page format, drawn like the template draws it, with every line mapped. */
  function lpRichMapped(src) {
    var lines = String(src || '').replace(/\r/g, '').split('\n'), out = '', i = 0, para = [];
    function flushP() { if (para.length) { out += '<p>' + para.join(' ') + '</p>'; para = []; } }
    function cells(r) { return r.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return txt(c); }); }
    while (i < lines.length) {
      var l = lines[i], m;
      if (!txt(l)) { flushP(); i++; continue; }
      if ((m = /^(#{1,3}) (.*)$/.exec(l))) { flushP(); var lv = m[1].length === 3 ? 3 : 2; out += '<h' + lv + '>' + lpbInline(m[2]) + '</h' + lv + '>'; i++; continue; }
      if (/\|/.test(l) && i + 1 < lines.length && /^[ \t]*\|?[ \t]*:?-{3,}/.test(lines[i + 1])) {
        flushP(); var head = cells(l), rows = []; i += 2;
        while (i < lines.length && /\|/.test(lines[i]) && txt(lines[i])) { rows.push(cells(lines[i])); i++; }
        out += '<div class="lp-table"><table><thead><tr>' + head.map(function (c) { return '<th>' + lpbInline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + lpbInline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
        continue;
      }
      if (/^\?\?\?\s+/.test(l)) {
        flushP(); var q = l.replace(/^\?\?\?\s+/, ''), ans = []; i++;
        while (i < lines.length && !/^\?\?\?\s+/.test(lines[i]) && !/^#{1,3} /.test(lines[i])) { if (txt(lines[i])) ans.push('<p>' + lpbInline(txt(lines[i])) + '</p>'); i++; }
        out += '<details class="lp-faq" open><summary>' + lpbInline(txt(q)) + '</summary><div class="lp-faq-a">' + ans.join('') + '</div></details>';
        continue;
      }
      if (/^[ \t]{0,1}[-*] /.test(l) || /^[ \t]{2,}[-*] /.test(l)) {
        flushP(); var ul = '';
        while (i < lines.length && /^[ \t]*[-*] /.test(lines[i])) {
          var sub = /^[ \t]{2,}/.test(lines[i]);
          ul += '<li' + (sub ? ' class="lp-sub"' : '') + '>' + lpbInline(lines[i].replace(/^[ \t]*[-*] /, '')) + '</li>'; i++;
        }
        out += '<ul>' + ul + '</ul>'; continue;
      }
      if ((m = /^(\d{1,3})\. (.*)$/.exec(l))) {
        flushP(); var ol = '';
        while (i < lines.length && (m = /^(\d{1,3})\. (.*)$/.exec(lines[i]))) { ol += '<li class="lp-oli" value="' + m[1] + '">' + lpbInline(m[2]) + '</li>'; i++; }
        out += '<ol>' + ol + '</ol>'; continue;
      }
      para.push(lpbInline(txt(l))); i++;
    }
    flushP();
    return out;
  }
  var LPB_SOLO = { image: 1, consent: 1 };   // blocks with no content: no closing ":::" needed
  function lpbParse(src) {
    var root = { type: 'root', kids: [] }, stack = [root], buf = [];
    function flush() {
      var t = buf.join('\n'); buf = [];
      if (txt(t)) stack[stack.length - 1].kids.push({ type: 'md', text: t });
    }
    String(src || '').replace(/\r/g, '').split('\n').forEach(function (line) {
      var open = /^\s*:::\s*([a-z][\w-]*)\s*(.*)$/i.exec(line);
      if (open) { flush(); var n = { type: open[1].toLowerCase(), a: lpbAttrs(open[2]), kids: [] }; stack[stack.length - 1].kids.push(n); if (!LPB_SOLO[n.type]) stack.push(n); return; }
      if (/^\s*:::\s*$/.test(line)) { flush(); if (stack.length > 1) stack.pop(); return; }
      buf.push(line);
    });
    flush();
    return root;
  }
  /** Inline markdown: **bold**, *italic*, [text](link). */
  function lpbInline(s) {
    var out = esc(s);
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) {
      var h = hrefOf(u.replace(/&amp;/g, '&'), '#');
      var ext = /^https?:/i.test(h) && h.indexOf(location.host) < 0;
      return '<a href="' + esc(h) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + (LPB_MAP ? ' data-lpb-href="' + u + '"' : '') + '>' + t + '</a>';
    });
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2</em>');
    return LPB_MAP ? lpbMapWrap(s, out) : out;
  }
  /** Block markdown: headings, lists ("- " ticks when ticks=true), numbered lists, tables, paragraphs. */
  function lpbMd(t, ticks) {
    var lines = String(t || '').split('\n'), html = '', i = 0;
    while (i < lines.length) {
      var l = lines[i];
      if (!txt(l)) { i++; continue; }
      var h = /^\s*(#{2,4})\s+(.*)$/.exec(l);
      if (h) { var lv = Math.min(h[1].length + 1, 4); html += '<h' + lv + ' class="lpb-h' + lv + '">' + lpbInline(h[2]) + '</h' + lv + '>'; i++; continue; }
      if (/^\s*\|/.test(l)) {
        var rows = [];
        while (i < lines.length && /^\s*\|/.test(lines[i])) { rows.push(lines[i]); i++; }
        var cells = function (r) { return r.trim().replace(/^\||\|$/g, '').split('|').map(function (c) { return c.trim(); }); };
        var head = cells(rows[0]), body = rows.slice(1).filter(function (r) { return !/^\s*\|?\s*:?-{2,}/.test(r); });
        html += '<div class="lpb-table-wrap"><table class="lpb-table"><thead><tr>' + head.map(function (c) { return '<th>' + lpbInline(c) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          body.map(function (r) { return '<tr>' + cells(r).map(function (c) { return '<td>' + lpbInline(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
        continue;
      }
      if (/^\s*[-*]\s+/.test(l)) {
        var li = [];
        while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) { li.push(lines[i].replace(/^\s*[-*]\s+/, '')); i++; }
        html += '<ul class="' + (ticks ? 'lpb-ticks' : 'lpb-ul') + '">' + li.map(function (x) { return '<li>' + (ticks ? '<span class="lpb-tick">' + CHECK + '</span>' : '') + '<span>' + lpbInline(x) + '</span></li>'; }).join('') + '</ul>';
        continue;
      }
      if (/^\s*\d+[.)]\s+/.test(l)) {
        var ol = [];
        while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) { ol.push(lines[i].replace(/^\s*\d+[.)]\s+/, '')); i++; }
        html += '<ol class="lpb-ol">' + ol.map(function (x) { return '<li>' + lpbInline(x) + '</li>'; }).join('') + '</ol>';
        continue;
      }
      var para = [];
      while (i < lines.length && txt(lines[i]) && !/^\s*(#{2,4}\s|\||[-*]\s|\d+[.)]\s)/.test(lines[i])) { para.push(txt(lines[i])); i++; }
      html += '<p>' + lpbInline(para.join(' ')) + '</p>';
    }
    return html;
  }
  function lpbRows(n) {
    return n.kids.filter(function (k) { return k.type === 'md'; }).map(function (k) { return k.text; }).join('\n').split('\n')
      .map(function (l) { return txt(l); }).filter(Boolean).map(function (l) { return l.split('|').map(function (c) { return txt(c); }); });
  }
  function lpbIcon(name, cls) {
    name = txt(name);
    if (/^(https?:)?\/\//.test(name) || /^\/.+\.(png|jpe?g|svg|webp)$/i.test(name)) return '<img class="lpb-logo" src="' + esc(name) + '" alt="" loading="lazy">';
    return icon(name, cls) || '';
  }
  function lpbKids(n) { return n.kids.map(lpbNode).join(''); }
  function lpbNode(n) {
    var a = n.a || {};
    switch (n.type) {
      case 'md': return lpbMd(n.text);
      case 'heading':
        return '<div class="lpb-head' + (a.rule === 'under' ? ' lpb-head-under' : '') + '"><h2 class="lpb-h2"><span class="lpb-rule" aria-hidden="true"></span>' + lpbInline(a._title) + '</h2>' +
          (n.kids.length ? '<div class="lpb-intro">' + lpbKids(n) + '</div>' : '') + '</div>';
      case 'cols':
        var fr = txt(a.ratio).split(':').map(function (x) { return parseFloat(x); }).filter(function (x) { return x > 0; });
        var tpl = fr.length ? fr.map(function (x) { return x + 'fr'; }).join(' ') : '';
        return '<div class="lpb-cols' + (a.align === 'center' ? ' lpb-cols-mid' : '') + '"' + (tpl ? ' style="--lpb-cols:' + tpl + '"' : '') + '>' + lpbKids(n) + '</div>';
      case 'col': return '<div class="lpb-col">' + lpbKids(n) + '</div>';
      case 'panel':
        var tone = ({ soft: 1, white: 1, alert: 1, plain: 1 })[a.tone] ? a.tone : 'soft';
        var ic = lpbIcon(a.icon);
        var md = n.kids.map(function (k) { return k.type === 'md' ? lpbMd(k.text, a.ticks !== 'no') : lpbNode(k); }).join('');
        return '<div class="lpb-panel lpb-t-' + tone + (a.layout === 'side' ? ' lpb-panel-side' : '') + (a.iconStyle === 'circle' ? ' lpb-ic-circle' : '') + '">' +
          (ic ? '<span class="lpb-panel-ic">' + ic + '</span>' : '') + '<div class="lpb-panel-body">' +
          (a._title || a.title || txt(a.price) ? '<div class="lpb-panel-head">' + (a.title || a._title ? '<h3 class="lpb-panel-t">' + lpbInline(a.title || a._title) + '</h3>' : '') +
            (txt(a.price) ? '<span class="lpb-price"><b>' + (LPB_MAP ? lpbMapWrap(a.price, esc(a.price)) : esc(a.price)) + '</b>' + (txt(a.priceNote) ? '<small>' + (LPB_MAP ? lpbMapWrap(a.priceNote, esc(a.priceNote)) : esc(a.priceNote)) + '</small>' : '') + '</span>' : '') + '</div>' : '') +
          md + '</div></div>';
      case 'cards':
        var rows = lpbRows(n), cols = Math.max(1, Math.min(6, parseInt(a.cols, 10) || rows.length || 3));
        var style = ({ center: 1, side: 1, link: 1 })[a.style] ? a.style : 'center';
        return '<div class="lpb-cards lpb-cards-' + style + '" style="--lpb-n:' + cols + '">' + rows.map(function (r) {
          var href = r[3] ? hrefOf(r[3], '') : '';
          return '<div class="lpb-card">' + (lpbIcon(r[0]) ? '<span class="lpb-card-ic">' + lpbIcon(r[0]) + '</span>' : '') +
            '<div class="lpb-card-body">' + (r[1] ? '<h3 class="lpb-card-t">' + lpbInline(r[1]) + '</h3>' : '') + (r[2] ? '<p>' + lpbInline(r[2]) + '</p>' : '') +
            (href ? '<a class="lpb-more" ' + linkAttrs(href) + '>' + esc(r[4] || a.more || 'Learn more') + ARROW + '</a>' : '') + '</div></div>';
        }).join('') + '</div>';
      case 'tabs':
        // :::tabs > :::tab id=x icon=y title="..." (href=/page makes a tab that links to another page).
        var tabs = n.kids.filter(function (k) { return k.type === 'tab'; });
        var tid = function (t, i) { return (txt((t.a || {}).id).replace(/[^\w-]/g, '') || 't' + (i + 1)); };
        var first = -1; tabs.forEach(function (t, i) { if (first < 0 && !txt((t.a || {}).href)) first = i; });
        return '<div class="lpb-tabs" data-lpb-tabs><div class="lpb-tablist" role="tablist" style="--lpb-n:' + Math.max(1, tabs.length) + '">' + tabs.map(function (t, i) {
          var ta = t.a || {}, label = lpbInline(ta.title || ta._title || ''), ic = lpbIcon(ta.icon);
          var inner = (ic ? '<span class="lpb-tab-ic">' + ic + '</span>' : '') + '<span class="lpb-tab-t">' + label + '</span>';
          if (txt(ta.href)) return '<a class="lpb-tab lpb-tab-link" ' + linkAttrs(hrefOf(ta.href, '#')) + '>' + inner + '<span class="lpb-tab-go" aria-hidden="true">' + ARROW + '</span></a>';
          return '<button type="button" class="lpb-tab' + (i === first ? ' is-on' : '') + '" role="tab" id="lpbt-' + tid(t, i) + '" aria-controls="lpbp-' + tid(t, i) + '" aria-selected="' + (i === first) + '" data-lpb-tab="' + tid(t, i) + '">' + inner + '</button>';
        }).join('') + '</div>' + tabs.map(function (t, i) {
          if (txt((t.a || {}).href)) return '';
          return '<div class="lpb-tabpanel" role="tabpanel" id="lpbp-' + tid(t, i) + '" aria-labelledby="lpbt-' + tid(t, i) + '"' + (i === first ? '' : ' hidden') + '>' + lpbKids(t) + '</div>';
        }).join('') + '</div>';
      case 'steps':
        var st = lpbRows(n);
        if (a.layout === 'rows') return '<ol class="lpb-rows">' + st.map(function (r, i) {
          var no = txt(r[0]) && !lpbIcon(r[0]) ? txt(r[0]) : (i < 9 ? '0' : '') + (i + 1);
          var body = r.slice(2).join(' | ').split(/\\n/).map(function (x) { return '<p>' + lpbInline(txt(x)) + '</p>'; }).join('');
          return '<li class="lpb-row"><span class="lpb-row-no" aria-hidden="true">' + esc(no) + '</span><h3 class="lpb-row-t">' + lpbInline(r[1] || '') + '</h3><div class="lpb-row-b">' + body + '</div></li>';
        }).join('') + '</ol>';
        if (a.layout === 'list') return '<ol class="lpb-steps lpb-steps-list">' + st.map(function (r, i) {
          return '<li class="lpb-step"><span class="lpb-num">' + (i + 1) + '</span><div class="lpb-step-card">' + (lpbIcon(r[0]) ? '<span class="lpb-step-ic">' + lpbIcon(r[0]) + '</span>' : '') +
            '<div class="lpb-step-body"><h3 class="lpb-step-t">' + lpbInline(r[1] || '') + '</h3>' + (r[2] ? '<p>' + lpbInline(r.slice(2).join(' | ')) + '</p>' : '') + '</div></div></li>';
        }).join('') + '</ol>';
        return '<ol class="lpb-steps" style="--lpb-n:' + Math.max(1, st.length) + '">' + st.map(function (r, i) {
          return '<li class="lpb-step"><span class="lpb-num">' + (i + 1) + '</span>' + (lpbIcon(r[0]) ? '<span class="lpb-step-ic">' + lpbIcon(r[0]) + '</span>' : '') +
            '<div class="lpb-step-body"><h3 class="lpb-step-t">' + lpbInline(r[1] || '') + '</h3>' + (r[2] ? '<p>' + lpbInline(r[2]) + '</p>' : '') + '</div></li>';
        }).join('') + '</ol>';
      case 'notice':
        var nt = a.tone === 'info' ? 'info' : 'alert';
        return '<div class="lpb-notice lpb-n-' + nt + '" role="note"><span class="lpb-notice-ic">' + (lpbIcon(a.icon) || (nt === 'alert' ? LPB_WARN : icon('info'))) + '</span>' +
          '<div>' + n.kids.map(function (k) { return k.type === 'md' ? lpbInline(txt(k.text).replace(/\n+/g, ' ')) : ''; }).join('') + '</div></div>';
      case 'lead':
        // :::lead — a standfirst: one larger italic paragraph in the heading font.
        return '<p class="lpb-lead">' + lpbInline(n.kids.map(function (k) { return k.type === 'md' ? txt(k.text) : ''; }).join(' ').replace(/\s+/g, ' ')) + '</p>';
      case 'quote':
        // :::quote cite="..." — a large italic quote with a short brand line and a caption.
        var qt = n.kids.map(function (k) { return k.type === 'md' ? txt(k.text) : ''; }).join(' ').replace(/\s+/g, ' ');
        return '<figure class="lpb-quote"><blockquote>' + lpbInline(qt) + '</blockquote><span class="lpb-rule" aria-hidden="true"></span>' +
          (txt(a.cite) ? '<figcaption>' + lpbInline(a.cite) + '</figcaption>' : '') + '</figure>';
      case 'faq':
        var qs = [], cur = null;
        n.kids.filter(function (k) { return k.type === 'md'; }).forEach(function (k) {
          k.text.split('\n').forEach(function (l) {
            var q = /^\s*\?\s+(.*)$/.exec(l);
            if (q) { cur = { q: q[1], a: [] }; qs.push(cur); } else if (cur) cur.a.push(l);
          });
        });
        if (a.layout === 'list') return '<div class="lpb-faql">' + qs.map(function (x) {
          var p2 = x.q.split('|'), qt2 = p2.length > 1 ? p2.slice(1).join('|') : x.q;
          return '<div class="lpb-faql-i"><h3 class="lpb-faql-q">' + lpbInline(txt(qt2)) + '</h3><div class="lpb-faql-a">' + lpbMd(x.a.join('\n')) + '</div></div>';
        }).join('') + '</div>';
        return '<div class="lpb-faq">' + qs.map(function (x) {
          var p = x.q.split('|'), qi = p.length > 1 ? lpbIcon(p[0]) : '', qt = p.length > 1 ? p.slice(1).join('|') : x.q;
          return '<details class="lpb-faq-i"><summary>' + (qi ? '<span class="lpb-faq-ic">' + qi + '</span>' : '') + '<span class="lpb-faq-q">' + lpbInline(txt(qt)) + '</span><span class="lpb-faq-x" aria-hidden="true">' + icon('plus') + '</span></summary>' +
            '<div class="lpb-faq-a">' + lpbMd(x.a.join('\n')) + '</div></details>';
        }).join('') + '</div>';
      case 'contacts':
        return '<div class="lpb-contacts">' + lpbRows(n).map(function (r) {
          return '<div class="lpb-contact"><span class="lpb-contact-ic">' + lpbIcon(r[0]) + '</span><div><h3>' + lpbInline(r[1] || '') + '</h3><p>' + lpbInline(r.slice(2).join(' | ')) + '</p></div></div>';
        }).join('') + '</div>';
      case 'members':
        return '<div class="lpb-members">' + lpbRows(n).map(function (r) {
          return '<div class="lpb-member"><span class="lpb-member-ic">' + lpbIcon(r[0]) + '</span><div><h3>' + lpbInline(r[1] || '') + '</h3>' + (r[2] ? '<p>' + lpbInline(r[2]) + '</p>' : '') + '</div></div>';
        }).join('') + '</div>';
      case 'image':
        var src = bgUrl(a.src);
        return src ? '<figure class="lpb-img' + (a.phone === 'hide' ? ' lpb-img-nophone' : '') + (a.frame === 'none' ? ' lpb-img-plain' : '') + '"' + (txt(a.ratio) ? ' style="aspect-ratio:' + esc(a.ratio.replace(':', '/')) + '"' : '') + '><img src="' + esc(src) + '" alt="' + esc(a.alt || '') + '" loading="lazy"></figure>' : '';
      case 'consent': return '<div class="lpb-consent" data-lp-consent></div>';
      case 'popup':
        // :::popup id=x title="..." — hidden until a link to #popup-x is clicked (lpbPopups).
        var pid = txt(a.id).replace(/[^\w-]/g, '');
        if (!pid) return '';
        return '<dialog class="lpb-pop" id="lpb-pop-' + pid + '" aria-labelledby="lpb-pop-' + pid + '-t"><div class="lpb-pop-head">' +
          '<h2 class="lpb-pop-t" id="lpb-pop-' + pid + '-t">' + lpbInline(a.title || a._title || '') + '</h2>' +
          '<button type="button" class="lpb-pop-x" data-lpb-pop-close aria-label="Close">' + (icon('x') || '&times;') + '</button></div>' +
          '<div class="lpb-pop-body">' + lpbKids(n) + '</div></dialog>';
      case 'enquiry':
        // Contact form for the site's normal lead inbox (/api/leads: same spam checks, CRM and email).
        return '<form class="lpb-enq" data-lpb-enq novalidate>' + (a._title || a.title ? '<h2 class="lpb-enq-t">' + lpbInline(a.title || a._title) + '</h2>' : '') +
          (n.kids.length ? '<div class="lpb-enq-intro">' + lpbKids(n) + '</div>' : '') +
          '<div class="lpb-enq-grid">' +
          '<label><span>Name <em>*</em></span><input name="name" autocomplete="name" required></label>' +
          '<label><span>Phone <em>*</em></span><input name="phone" type="tel" autocomplete="tel" required></label>' +
          '<label class="full"><span>Email <em>*</em></span><input name="email" type="email" autocomplete="email" required></label>' +
          '<label class="full"><span>' + esc(a.messageLabel || 'Message') + ' <em>*</em></span><textarea name="detail" rows="4" required></textarea></label>' +
          '<label class="lpb-enq-hp" aria-hidden="true">Leave empty<input name="lp_hp" tabindex="-1" autocomplete="off"></label></div>' +
          '<div class="lpb-enq-btns"><button type="submit" class="lpl-btn lpb-enq-send">' + icon('send') + esc(a.button || 'Send Enquiry') + '</button>' +
          '<button type="reset" class="lpl-btn lpb-enq-reset">Reset</button></div><p class="lpb-enq-msg" role="status"></p></form>';
      default: return lpbKids(n);
    }
  }
  function lpbRender(src) { return '<div class="lpb">' + lpbKids(lpbParse(src)) + '</div>'; }
  function lpbCurrentPage(C) {
    if (!Array.isArray(C.pages)) return null;
    var seg = String(location.pathname || '').replace(/\/+$/, '').split('/').pop();
    for (var i = 0; i < C.pages.length; i++) { var p = C.pages[i]; if (p && p.slug === seg) return p; }
    // The editor's preview opens a page as /<site>?page=<slug> (manage.html previewPageQuery).
    var q = ''; try { q = new URLSearchParams(location.search).get('page') || ''; } catch (_q) {}
    if (q) for (var j = 0; j < C.pages.length; j++) { var pq = C.pages[j]; if (pq && pq.slug === q) return pq; }
    return null;
  }
  /** Loads the consent form script once a consent block is on the page. */
  function lpbConsent(C, page) {
    var host = document.querySelector('[data-lp-consent]'); if (!host) return;
    var cfgForm = (page && page.consentForm) || null;
    if (!cfgForm) { host.innerHTML = ''; return; }
    host.__lpConsent = { site: C, page: page, form: cfgForm };
    if (window.LPConsent) { window.LPConsent.mount(host); return; }
    if (document.getElementById('lp-consent-js')) return;
    var s = document.createElement('script'); s.id = 'lp-consent-js'; s.src = '/assets/lp-consent.js?v=6'; s.defer = true;
    s.onload = function () { var h = document.querySelector('[data-lp-consent]'); if (h && window.LPConsent) window.LPConsent.mount(h); };
    document.head.appendChild(s);
  }
  function lpbEnquiry(root) {
    var forms = (root || document).querySelectorAll('[data-lpb-enq]');
    Array.prototype.forEach.call(forms, function (f) {
      if (f.__lpbBound) return; f.__lpbBound = true; f.__t = Date.now();
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = function (n) { var el = f.querySelector('[name="' + n + '"]'); return el ? String(el.value || '').trim() : ''; };
        var msg = f.querySelector('.lpb-enq-msg'), bad = [];
        ['name', 'phone', 'email', 'detail'].forEach(function (n) {
          var el = f.querySelector('[name="' + n + '"]'), x = v(n);
          var wrong = !x || (n === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x));
          el.classList.toggle('lpb-bad', wrong); if (wrong) bad.push(el);
        });
        if (bad.length) { msg.textContent = 'Please fill in the highlighted fields.'; bad[0].focus(); return; }
        var SC = ((typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG : window.SITE_CONFIG) || {}, btn = f.querySelector('.lpb-enq-send');
        btn.disabled = true; msg.textContent = 'Sending\u2026';
        var extra = {}; try { extra = (window.LPAttribution && LPAttribution.leadFields) ? LPAttribution.leadFields() : {}; } catch (er) { extra = {}; }
        var body = Object.assign({ site: SC.business, siteId: SC.siteId, slug: SC.slug, kind: 'trade', name: v('name'), email: v('email'), phone: v('phone'),
          lp_hp: v('lp_hp'), _t: f.__t, details: { job: 'Website enquiry', detail: v('detail') } }, extra);
        fetch('/api/leads', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
          .catch(function () { return null; })
          .then(function (r) {
            // "How many arrows?" miscount: keep the form (lp-challenge.js shows a new picture).
            if (r && r.status === 400 && window.LPChallenge) { btn.disabled = false; msg.textContent = ''; return; }
            f.innerHTML = '<div class="lpb-enq-done">' + icon('circle-check') + '<h2 class="lpb-enq-t">Thank you</h2><p>Your enquiry has been sent. We\u2019ll get back to you as soon as possible.</p></div>';
          });
      });
    });
  }
  function pageBlocks(C) {
    var p = lpbCurrentPage(C);
    var art = document.querySelector('#top > section.lp-page');
    if (!art) return;
    art.classList.remove('lp-blocks-wait');
    var edit = window.__lpbEdit === true;
    if (!p || p.blocks !== true) {
      art.classList.remove('lp-has-blocks');
      // Visual editing of a plain-text page: drawn like the template draws it, every line mapped.
      if (edit && p && p.rich === true) {
        var rb = art.querySelector('.lp-body');
        if (rb) {
          LPB_MAP = { src: String(p.body || '').replace(/\r/g, ''), seen: {} };
          var rh; try { rh = lpRichMapped(p.body || ''); } finally { LPB_MAP = null; }
          if (rb.__lpbSrc !== rh) { rb.innerHTML = rh; rb.__lpbSrc = rh; }
          try { document.dispatchEvent(new CustomEvent('lpb:edit-render')); } catch (_e) {}
        }
      }
      return;
    }
    var body = art.querySelector('.lp-body'); if (!body) return;
    if (edit) LPB_MAP = { src: String(p.body || '').replace(/\r/g, ''), seen: {} };
    var html; try { html = lpbRender(p.body || ''); } finally { LPB_MAP = null; }
    if (body.__lpbSrc !== html) { body.innerHTML = html; body.__lpbSrc = html; }
    if (edit) { try { document.dispatchEvent(new CustomEvent('lpb:edit-render')); } catch (_e2) {} }
    art.classList.add('lp-has-blocks');
    lpbConsent(C, p);
    lpbEnquiry(art);
    lpbTabs(art);
    lpbPopups();
  }
  /** Tabs block: click to switch; a #id link (or the page URL's #id) opens that tab. */
  function lpbShowTab(box, id, scroll) {
    var btn = box.querySelector('[data-lpb-tab="' + id + '"]'); if (!btn) return false;
    Array.prototype.forEach.call(box.querySelectorAll('[data-lpb-tab]'), function (b) { var on = b === btn; b.classList.toggle('is-on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    Array.prototype.forEach.call(box.querySelectorAll('.lpb-tabpanel'), function (p) { p.hidden = p.id !== 'lpbp-' + id; });
    if (scroll) try { box.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_s) {}
    return true;
  }
  function lpbHashTab(scroll) {
    var id = String(location.hash || '').replace(/^#/, '').replace(/[^\w-]/g, ''); if (!id) return false;
    var hit = false;
    Array.prototype.forEach.call(document.querySelectorAll('[data-lpb-tabs]'), function (box) { if (lpbShowTab(box, id, scroll)) hit = true; });
    return hit;
  }
  function lpbTabs(root) {
    if (!(root || document).querySelector('[data-lpb-tabs]')) return;
    lpbHashTab(false);
    if (lpbTabs.__bound) return; lpbTabs.__bound = true;
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-lpb-tab]');
      if (b) { lpbShowTab(b.closest('[data-lpb-tabs]'), b.getAttribute('data-lpb-tab'), false); return; }
      var a = e.target.closest && e.target.closest('.lpb a[href^="#"]');
      if (a) { var id = a.getAttribute('href').slice(1).replace(/[^\w-]/g, ''); var hit = false;
        Array.prototype.forEach.call(document.querySelectorAll('[data-lpb-tabs]'), function (box) { if (lpbShowTab(box, id, true)) hit = true; });
        if (hit) { e.preventDefault(); try { history.replaceState(null, '', '#' + id); } catch (_h) {} } }
    });
    window.addEventListener('hashchange', function () { lpbHashTab(true); });
  }

  /** Pop-ups: a link to #popup-<id> opens the :::popup block with that id. Close: ×, backdrop, Esc. */
  function lpbPopups() {
    if (lpbPopups.__bound) return; lpbPopups.__bound = true;
    var de = document.documentElement;
    function close(d) { try { d.close(); } catch (_c) { d.removeAttribute('open'); } }
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#popup-"]');
      if (a) {
        var d = document.getElementById('lpb-pop-' + a.getAttribute('href').slice(7).replace(/[^\w-]/g, ''));
        if (!d) return;
        e.preventDefault();
        if (typeof d.showModal === 'function') { try { d.showModal(); } catch (_m) { d.setAttribute('open', ''); } } else d.setAttribute('open', '');
        de.classList.add('lpb-pop-open');
        var x = d.querySelector('[data-lpb-pop-close]'); if (x) try { x.focus({ preventScroll: true }); } catch (_f) {}
        return;
      }
      var c = e.target.closest && e.target.closest('[data-lpb-pop-close]');
      if (c) { close(c.closest('dialog')); return; }
      if (e.target && e.target.classList && e.target.classList.contains('lpb-pop')) {
        // A click on the backdrop (outside the box) closes it.
        var r = e.target.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) close(e.target);
      }
    });
    document.addEventListener('close', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('lpb-pop') && !document.querySelector('dialog.lpb-pop[open]')) de.classList.remove('lpb-pop-open');
    }, true);
  }

  /* ---------- Dark section colours, footer text columns, plain photo cards, serif quotes ---------- */
  function hexLum(h) {
    var m = /^#?([0-9a-f]{6})$/i.exec(txt(h)); if (!m) return -1;
    var n = parseInt(m[1], 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  function darkSections(C) {
    // A section given a dark background (Section container style) gets light content text.
    var S = (C && C.sections) || {};
    Object.keys(S).forEach(function (k) {
      var node = sec(k); if (!node) return;
      var ap = S[k] && S[k].appearance, l = ap && ap.custom ? hexLum(ap.containerBg) : -1;
      node.classList.toggle('lpl-on-dark', l >= 0 && l < 0.12);
    });
  }
  function textBoxBand(TB) {
    // textBox bleed: diagonal photo edge and an optional picture on the far side (decorImage).
    var n = sec('textBox'); if (!n) return;
    n.classList.toggle('tbx-diag', TB.layout === 'bleed' && TB.bleedEdge === 'diagonal');
    var old = n.querySelector('[data-lpl="tbd"]'); if (old) old.parentNode.removeChild(old);
    var di = TB.layout === 'bleed' ? bgUrl(TB.decorImage) : '';
    n.classList.toggle('tbx-has-decor', !!di);
    var tl = n.querySelector('.tbl'); if (di && tl) tl.insertAdjacentHTML('beforeend', '<div class="tbx-decor" data-lpl="tbd" aria-hidden="true"><img src="' + esc(di) + '" alt=""></div>');
  }
  function ctaExtras(M) {
    // Feature/strip CTA: eyebrow line, sub text, a leading icon and a picture on the far side.
    var n = sec('ctaBanner'); if (!n) return;
    Array.prototype.forEach.call(n.querySelectorAll('[data-lpl="cbx"]'), function (e) { e.parentNode.removeChild(e); });
    if (M.on !== true) return;
    var cb = n.querySelector('.cb'); if (!cb) return;
    var h = cb.querySelector('.cb-h');
    var ok = M.layout === 'feature' || M.layout === 'strip';
    n.classList.toggle('cbx-inset', M.layout === 'strip' && M.width !== 'full');
    if (!ok || !h) return;
    if (txt(M.eyebrow)) h.insertAdjacentHTML('beforebegin', '<span class="cbx-eyebrow" data-lpl="cbx">' + esc(M.eyebrow) + '</span>');
    if (M.layout === 'strip' && txt(M.text)) h.insertAdjacentHTML('afterend', '<p class="cbx-sub" data-lpl="cbx">' + esc(M.text) + '</p>');
    if (M.layout === 'strip' && txt(M.icon) && icon(M.icon)) cb.insertAdjacentHTML('afterbegin', '<span class="cbx-ic" data-lpl="cbx" aria-hidden="true">' + icon(M.icon) + '</span>');
    var di = M.layout === 'feature' ? bgUrl(M.sideImage) : '';
    n.classList.toggle('cbx-has-decor', !!di);
    if (di) cb.insertAdjacentHTML('beforeend', '<span class="cbx-decor" data-lpl="cbx" aria-hidden="true"><img src="' + esc(di) + '" alt=""></span>');
    // Group the heading lines so eyebrow / heading / sub stack together.
    if (M.layout === 'strip' && !cb.querySelector('.cbx-tx')) {
      var wrapT = document.createElement('div'); wrapT.className = 'cbx-tx'; wrapT.setAttribute('data-lpl', 'cbx');
      h.parentNode.insertBefore(wrapT, h);
      [].slice.call(cb.querySelectorAll('.cbx-eyebrow, .cb-h, .cbx-sub')).forEach(function (e) { wrapT.appendChild(e); });
    }
  }
  function subPageAnchors() {
    // On a landing page, "#section" menu/footer links point at sections that only exist on the
    // home page: send them to the home page's section instead.
    // Sections can be linked as "#services", "#reviews"… (their app name), unless that id is taken.
    Array.prototype.forEach.call(document.querySelectorAll('[data-sec]'), function (n) {
      var k = n.getAttribute('data-sec');
      if (k && !n.id && !document.getElementById(k)) n.id = k;
    });
    var footer = document.querySelector('footer.site'); if (footer && !footer.id && !document.getElementById('footer')) footer.id = 'footer';
    var path = String(location.pathname || '').replace(/\/+$/, ''), base = siteBase();
    if (path === base || path === '') return;
    Array.prototype.forEach.call(document.querySelectorAll('header.site a[href^="#"], footer.site a[href^="#"], .nm-drawer a[href^="#"], [data-sec="navMenu"] a[href^="#"]'), function (a) {
      var id = a.getAttribute('href').slice(1);
      if (!id || id === 'top' || id === 'quote' || document.getElementById(id)) return;
      a.setAttribute('href', (base || '') + '/#' + id);
    });
  }
  function footerTextCols(C) {
    // Footer columns set to "text" show their lines (an address, hours) instead of links.
    var F = (C && C.sections && C.sections.footer) || {};
    var cols = (Array.isArray(F.columns) ? F.columns : []).filter(function (c) { return c && c.on !== false; });
    var els = document.querySelectorAll('footer.site .f-nav > .f-col');
    cols.forEach(function (c, i) {
      var el = els[i]; if (!el) return;
      var old = el.querySelector('[data-lpl="ftx"]'); if (old) old.parentNode.removeChild(old);
      if (c.mode !== 'text' || !txt(c.text)) return;
      el.insertAdjacentHTML('beforeend', '<p class="f-text" data-lpl="ftx">' + esc(txt(c.text)).replace(/\n/g, '<br>') + '</p>');
    });
  }
  function editorialLooks(C) {
    var S = (C && C.sections) || {};
    var sv = sec('services'); if (sv) sv.classList.toggle('svp-plain', (S.services || {}).photoCard === 'plain');
    // Story layout: blank lines in the intro start new paragraphs.
    var SV = S.services || {}, sp = sv && SV.mode === 'story' ? sv.querySelector('.section-head > p') : null;
    if (sp && /\n\s*\n/.test(txt(SV.intro))) {
      sp.innerHTML = txt(SV.intro).split(/\n\s*\n/).map(function (x) { return esc(txt(x)); }).join('<span class="svst-gap"></span>');
      sp.classList.add('svst-paras');
    }
    var rv = sec('reviews'); if (rv) rv.classList.toggle('rv-qserif', (S.reviews || {}).layout === 'quotes' && (S.reviews || {}).quoteLook === 'serif');
    var tb = sec('trustBar'); if (tb) { tb.classList.toggle('tbs-serif', (S.trustBar || {}).stackFont === 'heading'); tb.classList.toggle('tbs-iconside', (S.trustBar || {}).stackIconSide === true); }
    if (sv) sv.classList.toggle('svp-overlay', (S.services || {}).photoCard === 'overlay');
    var de = document.documentElement;
    de.classList.toggle('lpl-head-italic', C && C.headingItalic === true);     // italic headings site-wide
    de.classList.toggle('lpl-look-arch', C && C.look === 'architectural' && !showcaseWanted(C));   // (the Showcase homepage has its own look)     // architectural / industrial site look
    de.classList.toggle('lpl-eyebrow-lines', C && C.eyebrowLines === true);    // centred eyebrows get a line each side
    Object.keys(S).forEach(function (k) {                                       // per-section heading alignment
      var n = sec(k); if (n) n.classList.toggle('lpl-head-center', (S[k] || {}).headAlign === 'center');
    });
    var fs = sec('featureStrip'); if (fs) fs.classList.toggle('fstr-fit', (S.featureStrip || {}).bandFit === true);
    var wy = sec('why'), W = S.why || {};
    if (wy) { wy.classList.toggle('why-row', W.layout === 'row'); }
    var rvs = sec('reviews'); if (rvs) rvs.classList.toggle('rv-headside', (S.reviews || {}).headSide === true);
    var hs = sec('heroSlider'); if (hs) hs.classList.toggle('hsl-hl-swoosh', (S.heroSlider || {}).highlightSwoosh === true);
    var hd = document.querySelector('header.site'); if (hd) hd.classList.toggle('lpl-phone-pill', (S.header || {}).phoneStyle === 'button');
    de.classList.toggle('lpl-nav-normal', (S.navMenu || {}).textCase === 'normal');   // menu links in normal case
    de.classList.toggle('lpl-btn-normal', C && C.buttonCase === 'normal');            // buttons in normal case
    if (hs) hs.classList.toggle('hsl-curve', (S.heroSlider || {}).bottomCurve === 'swoosh');
    if (hs) hs.classList.toggle('hsl-xl', (S.heroSlider || {}).headingSize === 'xl');
    // Split/cover hero: the slide's highlight colour.
    var s0 = ((S.heroSlider || {}).slides || []).filter(function (x) { return x && x.on !== false; })[0] || {};
    var eb = hs && hs.querySelector('.hsp-eyebrow'); if (eb) { if (txt(s0.eyebrowColor)) eb.style.setProperty('color', txt(s0.eyebrowColor), 'important'); else eb.style.removeProperty('color'); }
    var hl = hs && hs.querySelector('.hsp-h .hl'); if (hl) { if (txt(s0.highlightColor)) hl.style.setProperty('color', txt(s0.highlightColor), 'important'); else hl.style.removeProperty('color'); }   // white curve + brand line along the bottom
    Object.keys(S).forEach(function (k) {                                                     // compact section spacing
      var n = sec(k); if (n) n.classList.toggle('lpl-pad-compact', (S[k] || {}).pad === 'compact');
    });
    // Overlay photo cards: the service's icon before its title.
    if (sv) Array.prototype.forEach.call(sv.querySelectorAll('.svc.svp'), function (card, i) {
      var h = card.querySelector('h3'); if (!h) return;
      var old = h.querySelector('[data-lpl="svi"]'); if (old) old.parentNode.removeChild(old);
      var it = (Array.isArray(C.services) ? C.services : []).filter(function (x) { return x && x.on !== false; })[i] || {};
      var pcard = (S.services || {}).photoCard;
      if ((pcard === 'overlay' || pcard === 'bar') && icon(it.icon)) {
        var icc = hexOk(it.iconColor) || (pcard === 'bar' ? hexOk((S.services || {}).iconColor) : '');
        h.insertAdjacentHTML('afterbegin', '<span class="svp-tic" data-lpl="svi" aria-hidden="true"' + (icc ? ' style="color:' + icc + '"' : '') + '>' + icon(it.icon) + '</span>');
      }
    });
    textBoxBand(S.textBox || {});
    ctaExtras(S.ctaBanner || {});
    document.documentElement.classList.toggle('lpl-head-line', C && C.sectionHeadLine === true);
  }

  /**
   * Card looks (Nov 2026, Duncan's Heating & Cooling design) — all opt-in:
   *   sections.header.logoDivider = true          thin line between the logo and the menu
   *   sections.navMenu.spread = true              menu links spread across the bar (menu in the header)
   *   sections.navMenu.activeStyle = 'bar'        accent bar (fill colour) under the current page's link
   *   sections.heroSlider.eyebrowLook = 'plain'   cover/split eyebrow as plain text (no tracking / bold)
   *   sections.heroSlider.headingPx = 52          cover/split headline size at full width (scales down)
   *   sections.heroSlider.coverShade = true       cover: shade behind the text on screens narrower than the photo
   *   config.sectionHeadLine = 'under'            short accent bar under section headings
   *   sections.services.photoCard = 'bar'         photo on top, tinted bar with icon + title + arrow
   *   sections.textBox.bleedEdge = 'fade'         bleed photo fades into the band colour
   *   sections.textBox.featuresLook = 'ticks'     icon list as one column of filled accent ticks
   *   sections.quote.layout = 'card' (+ overlap)  white card: text | divider | compact form; overlap pulls
   *     it up over the section above; emailPh / jobPh placeholders, btnIcon before the button text
   *   sections.reviews.cardStyle = 'soft'         borderless cards with a soft shadow
   *   sections.footer.colDividers = true          vertical lines between footer columns
   *   sections.footer.columns[].mode = 'contact'  icon lines [{icon,text,href}] + optional pill button
   *     (btnLabel, btnAccent, btnIcon, btnHref); mode = 'social' shows the links as icons
   *   sections.footer.hills = true                soft hills along the bottom of the footer
   *   sections.footer.legalRight                  text on the right of the bottom bar
   */
  function cardLooks(C) {
    var S = (C && C.sections) || {}, de = document.documentElement;
    var HD = S.header || {}, NM2 = S.navMenu || {}, HS = S.heroSlider || {};
    var hd = document.querySelector('header.site');
    if (hd) { hd.classList.toggle('lpl-logo-div', HD.logoDivider === true); hd.classList.toggle('lpl-nav-spread', NM2.spread === true); }
    var hs = sec('heroSlider');
    if (hs) {
      hs.classList.toggle('hsp-eb-plain', HS.eyebrowLook === 'plain');
      hs.classList.toggle('hsc-shade', HS.layout === 'cover' && HS.coverShade === true);
      var hp = parseInt(HS.headingPx, 10);
      if (hp >= 28 && hp <= 96) hs.style.setProperty('--hsp-hpx', hp); else hs.style.removeProperty('--hsp-hpx');
      hs.classList.toggle('hsp-hpx', hp >= 28 && hp <= 96);
    }
    de.classList.toggle('lpl-head-under', C && C.sectionHeadLine === 'under');
    var sv = sec('services'); if (sv) sv.classList.toggle('svp-bar', (S.services || {}).photoCard === 'bar');
    var TB = S.textBox || {}, tb = sec('textBox');
    if (tb) {
      tb.classList.toggle('tbx-fade', TB.layout === 'bleed' && TB.bleedEdge === 'fade');
      tb.classList.toggle('tbx-ticks', TB.featuresLook === 'ticks');
      var tbg = hexOk(((TB.appearance || {}).containerBg));
      if (tbg) tb.style.setProperty('--tbx-bg', tbg); else tb.style.removeProperty('--tbx-bg');
    }
    // Quote card
    var Q = S.quote || {}, qs = sec('quote'), card = Q.layout === 'card';
    if (qs) {
      qs.classList.toggle('q-card', card);
      qs.classList.toggle('q-overlap', card && Q.overlap === true);
      de.classList.toggle('lpl-q-overlap', card && Q.overlap === true && Q.on !== false);
      var qbg = card ? hexOk(Q.bg) : '';
      if (qbg) qs.style.setProperty('--q-sec-bg', qbg); else qs.style.removeProperty('--q-sec-bg');
      var em = qs.querySelector('#email');
      if (em) { if (card && txt(Q.emailPh)) { em.setAttribute('placeholder', txt(Q.emailPh)); em.setAttribute('data-lpl-ph', '1'); } else if (em.getAttribute('data-lpl-ph')) { em.removeAttribute('placeholder'); em.removeAttribute('data-lpl-ph'); } }
      var job = qs.querySelector('#job');
      if (job) {
        var ph = job.querySelector('option[data-lpl="qph"]');
        if (card && txt(Q.jobPh)) {
          if (!ph) { job.insertAdjacentHTML('afterbegin', '<option value="" data-lpl="qph" disabled hidden></option>'); ph = job.querySelector('option[data-lpl="qph"]'); if (!job.getAttribute('data-lpl-touched')) job.value = ''; }
          ph.textContent = txt(Q.jobPh);
          if (!job.__lplPh) { job.__lplPh = true; job.addEventListener('change', function () { job.setAttribute('data-lpl-touched', '1'); job.classList.toggle('q-ph', !job.value); }); }
          job.classList.toggle('q-ph', !job.value);
        } else if (ph) { ph.parentNode.removeChild(ph); job.classList.remove('q-ph'); }
      }
      var bi = card && txt(Q.btnIcon) && window.LP_ICONS && window.LP_ICONS[txt(Q.btnIcon)];
      if (bi) {
        var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + window.LP_ICONS[txt(Q.btnIcon)] + '</svg>';
        qs.style.setProperty('--q-btn-ic', 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")');
      } else qs.style.removeProperty('--q-btn-ic');
      qs.classList.toggle('q-btn-ic', !!bi);
    }
    var rv = sec('reviews'); if (rv) rv.classList.toggle('rv-soft', (S.reviews || {}).cardStyle === 'soft');
    // Footer
    var F = S.footer || {}, ft = document.querySelector('footer.site');
    if (!ft) return;
    ft.classList.toggle('lpl-f-dividers', F.colDividers === true);
    // Columns that don't fit beside the logo: logo goes above them (checked again on resize).
    var fitCheck = function () {
      ft.classList.remove('lpl-f-stack');
      var nav = ft.querySelector('.f-nav');
      if (F.colDividers !== true || !nav) return;
      var need = 0; Array.prototype.forEach.call(nav.children, function (c) { need += c.getBoundingClientRect().width; });
      if (need > nav.clientWidth + 2) ft.classList.add('lpl-f-stack');
    };
    fitCheck();
    if (!ft.__lplFit) { ft.__lplFit = true; window.addEventListener('resize', function () { clearTimeout(ft.__lplFitT); ft.__lplFitT = setTimeout(fitCheck, 120); }); }
    ft.classList.toggle('lpl-f-hills', F.hills === true);
    clear(ft, 'flr');
    var meta = ft.querySelector('.f-bottom-meta');
    if (meta && txt(F.legalRight)) meta.insertAdjacentHTML('beforeend', '<span class="lpl-f-right" data-lpl="flr" data-lpe="legalRight">' + esc(txt(F.legalRight)) + '</span>');
    ft.classList.toggle('lpl-f-has-right', !!(meta && txt(F.legalRight)));
    var cols = (Array.isArray(F.columns) ? F.columns : []).filter(function (c) { return c && c.on !== false; });
    var els = ft.querySelectorAll('.f-nav > .f-col');
    cols.forEach(function (c, i) {
      var el = els[i]; if (!el) return;
      clear(el, 'fcc');
      el.classList.toggle('lpl-fc-contact', c.mode === 'contact');
      el.classList.toggle('lpl-fc-social', c.mode === 'social');
      if (c.mode === 'contact') {
        var lines = live(c.lines).filter(function (l) { return txt(l.text); });
        var html = '<ul class="lpl-fc-lines" data-lpl="fcc">' + lines.map(function (l, j) {
          var h = txt(l.href) ? hrefOf(l.href, '') : '', t = esc(txt(l.text)).replace(/\n/g, '<br>');
          return '<li data-lpe="list:footerColLines:' + i + ':' + j + ':text">' + '<span class="lpl-fc-ic">' + (icon(txt(l.icon)) || '') + '</span>' +
            (h ? '<a ' + linkAttrs(h) + '>' + t + '</a>' : '<span>' + t + '</span>') + '</li>';
        }).join('') + '</ul>';
        if (txt(c.btnLabel) || txt(c.btnAccent)) {
          var bh = txt(c.btnHref) ? hrefOf(c.btnHref, '') : '';
          html += '<a class="lpl-fc-btn" data-lpl="fcc" ' + (bh ? linkAttrs(bh) : 'href="#"') + '>' + (icon(txt(c.btnIcon)) || '') +
            '<span>' + esc(txt(c.btnLabel)) + (txt(c.btnAccent) ? ' <em>' + esc(txt(c.btnAccent)) + '</em>' : '') + '</span></a>';
        }
        el.insertAdjacentHTML('beforeend', html);
      }
      if (c.mode === 'social') {
        var ls = live(c.links);
        Array.prototype.forEach.call(el.querySelectorAll(':scope > a'), function (a, j) {
          var it = ls[j] || {}, u = String(txt(it.href) || a.getAttribute('href') || '').toLowerCase();
          var guess = /facebook\.com|fb\.com/.test(u) ? 'facebook' : /instagram\.com/.test(u) ? 'instagram' : /linkedin\.com/.test(u) ? 'linkedin' :
            /youtube\.com|youtu\.be/.test(u) ? 'youtube' : /(twitter|x)\.com/.test(u) ? 'x-twitter' : /tiktok\.com/.test(u) ? 'tiktok' : /^mailto:/.test(u) ? 'mail' : /^tel:/.test(u) ? 'phone' : 'globe';
          var ic = icon(txt(it.icon)) || icon(guess);
          if (ic && !a.querySelector('.lpl-fc-soc')) { a.setAttribute('aria-label', a.textContent.trim()); a.innerHTML = '<span class="lpl-fc-soc">' + ic + '</span>'; }
        });
      }
      if (F.colDividers === true) Array.prototype.forEach.call(el.querySelectorAll('a[href^="#"][target="_blank"]'), function (a) { a.removeAttribute('target'); a.removeAttribute('rel'); });
    });
  }

  /** Logo = Home: on a sub-page the header/footer logo goes to the site's homepage (on the
   *  homepage it keeps scrolling to the top). Only logos still pointing at "#top" are changed. */
  function logoHome(C) {
    var base = siteBase();
    var path = location.pathname.replace(/\/+$/, '');
    var onHome = path === base || (!base && path === '');
    var home = base || '/';
    var links = document.querySelectorAll('header.site a.brand, .footer-top a.foot-logo-link');
    Array.prototype.forEach.call(links, function (a) {
      var h = a.getAttribute('href') || '';
      var ours = a.hasAttribute('data-lp-home');
      if (!(h === '#top' || ours)) return;
      if (onHome) { if (ours) { a.setAttribute('href', '#top'); a.removeAttribute('data-lp-home'); } return; }
      a.setAttribute('href', home); a.setAttribute('data-lp-home', '');
      if (!a.getAttribute('aria-label')) a.setAttribute('aria-label', 'Home');
    });
  }

  /* ---------- Showcase homepage (config.homeLayout = 'showcase', Dec 2026) ----------
   *  A whole-page homepage design drawn by /assets/lp-showcase.js from the site's own settings.
   *  Loaded only when a site turns it on (homepage only); every other site is untouched. */
  var SHOWCASE_V = '3';
  function showcaseWanted(C) {
    if (!C || C.homeLayout !== 'showcase') return false;
    var slug = C.pageSlug || '';
    try { slug = slug || new URLSearchParams(location.search).get('page') || ''; } catch (_e) {}
    if (!slug) return !(C.pageType && C.pageType !== 'main');
    // Inner pages opt in one by one: page.showcase.layout = 'service' | 'projects'.
    var pg = (Array.isArray(C.pages) ? C.pages : []).filter(function (p) { return p && p.slug === slug; })[0];
    var L = pg && pg.showcase && pg.showcase.layout;
    return L === 'service' || L === 'projects';
  }
  function showcase(C) {
    var want = showcaseWanted(C);
    if (!want) { if (window.LPShowcase) window.LPShowcase.render(C); document.documentElement.classList.remove('lps-pending'); return; }
    if (window.LPShowcase) { window.LPShowcase.render(C); return; }
    if (window.__lpsLoading) return;
    window.__lpsLoading = true;
    var head = document.head;
    if (!document.getElementById('lp-showcase-fonts')) {
      var f = document.createElement('link'); f.id = 'lp-showcase-fonts'; f.rel = 'stylesheet';
      f.href = 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500;1,700;1,800&family=Montserrat:ital,wght@1,900&display=swap';
      head.appendChild(f);
    }
    var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/assets/lp-showcase.css?v=' + SHOWCASE_V; head.appendChild(l);
    var sc = document.createElement('script'); sc.src = '/assets/lp-showcase.js?v=' + SHOWCASE_V;
    sc.onload = function () { var c = cfgOf(); if (window.LPShowcase && c) window.LPShowcase.render(c); };
    sc.onerror = function () { document.documentElement.classList.remove('lps-pending'); };
    document.body.appendChild(sc);
  }
  // Hide the template's own homepage until the showcase has drawn (no flash of the old layout).
  try {
    var _lpsC = (typeof SITE_CONFIG !== 'undefined') ? SITE_CONFIG : null;
    if (showcaseWanted(_lpsC)) {
      document.documentElement.classList.add('lps-pending');
      var _lpsSt = document.createElement('style'); _lpsSt.textContent = 'html.lps-pending body{opacity:0}';
      document.head.appendChild(_lpsSt);
      setTimeout(function () { document.documentElement.classList.remove('lps-pending'); }, 3500);
    }
  } catch (_lpsE) {}

  var STEPS = [heroSlider, heroBanners, headerCta, minimalFooter, logoTint, buttonShapes, orderLayout, featuredProjects, services, activityCounter, textBox, reviews, aboutUs, specialOffer, serviceProcess, faq, trustBar, mapHours, ctaBanner, storyTimeline, storyRows, bookingWeek, heroBooking, bookingHire, fontSet, mobileBarSpace, heroSplit, appWidths, headingBreaks, strokeIcons, siteWidth, headerItems, navActive, subPageNav, heroPortrait, featureBand, footerContact, footerDecor, pageBanner, pageBlocks, headerStack, textScale, logoThemed, darkSections, footerTextCols, editorialLooks, subPageAnchors, cardLooks, logoHome, showcase];

  function run(cfg) {
    // On a landing page the template builds the page's own config (homepage + the page's
    // unique apps) — use that, not the homepage config the editor preview passes in.
    var live = window.__lpLiveCfg;
    if (live && live.__lpPageMerged) LAST = live;
    else if (cfg) LAST = cfg;
    var C = cfgOf();
    if (!C) return;
    try { if (window.LP_registerIcons) window.LP_registerIcons(C.iconLib); } catch (_il) {}
    for (var i = 0; i < STEPS.length; i++) {
      try { STEPS[i](C); } catch (e) { try { console.warn('[lp-layouts]', STEPS[i].name, e && e.message); } catch (_x) {} }
    }
  }

  function bind() {
    if (BOUND) return;
    var o = window.__applyTradeConfig;
    if (typeof o === 'function' && !o.__lplWrapped) {
      var w = function (cfg) {
        var r, err = null;
        try { r = o.apply(this, arguments); } catch (e) { err = e; }
        try { run(cfg); } catch (e) {}
        // Scripts wrapped around this one (e.g. the Bookings bar) can redraw a section after us.
        setTimeout(function () { try { run(); } catch (e) {} }, 0);
        if (err) throw err;
        return r;
      };
      w.__lplWrapped = true;
      window.__applyTradeConfig = w;
      BOUND = true;
    }
  }

  /* Links to a shop category (/order?cat=… or <shop page>?cat=…): when the shop is on this page,
     switch it to that category and scroll to it instead of leaving the page — also while the
     menu is still loading (the category opens as soon as it arrives). */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null; if (!a) return;
    var u; try { u = new URL(a.getAttribute('href'), location.href); } catch (_e) { return; }
    var cat = u.searchParams.get('cat');
    if (!cat || u.origin !== location.origin) return;
    var here = u.pathname.replace(/\/+$/, '') === location.pathname.replace(/\/+$/, '');
    if (!here && !/\/order\/?$/.test(u.pathname)) return;
    var mount = document.getElementById('lp-order-storefront');
    if (!mount || !mount.offsetParent) return;
    var app = mount.__lpOeApp;
    var ready = !!(app && app.state && app.state.catalogue);
    if (ready) {
      if (typeof app.openCategory !== 'function' || !app.openCategory(cat)) return;
    } else {
      // Not loaded yet: remember the category in the address (the shop reads ?cat= when it loads).
      try { var nu = new URL(location.href); nu.searchParams.set('cat', cat); history.replaceState(history.state, '', nu.pathname + nu.search + nu.hash); } catch (_h) { return; }
    }
    e.preventDefault();
    var secN = mount.closest('[data-sec]') || mount;
    try {
      var hh = 0;
      document.querySelectorAll('header, .hdr, .site-header, [data-sec="header"]').forEach(function (el) {
        var cs = getComputedStyle(el), r = el.getBoundingClientRect();
        if ((cs.position === 'fixed' || cs.position === 'sticky') && r.top <= 1 && r.bottom > hh && r.bottom < innerHeight / 2) hh = r.bottom;
      });
      secN.style.scrollMarginTop = Math.round(hh) + 8 + 'px';
    } catch (_m) {}
    try { secN.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_s) { secN.scrollIntoView(); }
  });

  window.__lpLayoutsRun = run;
  /* ---------- In-page links to an app: "#services", "#textBox" …
   *  Most app sections have no id, only data-sec, so a menu / footer / button link to
   *  "#<app>" did nothing. When no element has that id but an app section does, scroll to
   *  the app (and keep the hash in the address). Links to real ids are left alone. */
  function bindSectionLinks() {
    if (window.__lplSecLinks) return;
    window.__lplSecLinks = true;
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a) return;
      var name = (a.getAttribute('href') || '').slice(1);
      if (!/^[A-Za-z][\w-]*$/.test(name) || document.getElementById(name)) return;
      var t = sec(name);
      if (!t) return;
      e.preventDefault();
      try { t.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (_e) { t.scrollIntoView(); }
      try { history.replaceState(null, '', '#' + name); } catch (_h) {}
    });
  }

  function init() { bind(); bindSectionLinks(); run(); }
  if (document.readyState !== 'loading') init();
  else document.addEventListener('DOMContentLoaded', init);
  setTimeout(bind, 0);
  // Other scripts (About Us, IG feeds) finish after load; run once more so our
  // nodes sit on top of their final markup.
  window.addEventListener('load', function () { setTimeout(function () { run(); }, 50); });
})();
