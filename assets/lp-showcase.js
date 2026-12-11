/**
 * LeadPages "Showcase" homepage layout (config.homeLayout = 'showcase').
 *
 * A full-page homepage design drawn from the site's existing settings, so the editor keeps
 * working: header menu (sections.navMenu), hero (sections.heroSlider slide 1), service cards
 * (services[]), feature band (sections.textBox), finishes tiles (sections.featuredProjects),
 * project carousel (sections.premiumGallery), why row (sections.why), the real quote form
 * (sections.quote — moved into place, never rebuilt, so lead capture / uploads / paths keep
 * working), one testimonial (sections.reviews.items) and the footer (sections.footer, phone,
 * email). Extra wording lives in sections.showcase (all optional):
 *
 *   topText            top bar text (pin icon)            heroEyebrow   small line over the headline (the page H1)
 *   heroImage / heroImagePos   hero photo (default: slide image) and its focus, e.g. 'center 30%'  svcEyebrow / svcHeading / svcHeadingItalic
 *   finBtnLabel / finBtnHref   button beside the finishes heading
 *   projEyebrow / projHeading / projHighlight / projText / projBtnLabel / projBtnHref
 *   projImages[]       carousel photo URLs (default: gallery photos marked featured, else the first 12)
 *   whyHeading         heading beside the why row         quoteImage   faint photo in the quote panel
 *   reviewIndex        which review to show (0 = first)   testiImage   photo behind the testimonial
 *   reviewStars        show 5 stars (only when the review really is a 5-star review)
 *   areaText           footer "Get in touch" area line    quickLinks[{label,target,on}] footer links
 *   accent             accent colour (default: the site's brand colour)
 *
 * Desktop (≥1200px) is drawn on a 1024-unit grid (--u = page width / 1024, capped at 1600px)
 * so the proportions hold at every desktop width; below that the sections stack.
 * Homepage only: landing pages keep their normal layout.
 */
(function () {
  'use strict';

  var VER = '1';
  var LAST = null;

  function esc(s) {
    s = String(s == null ? '' : s);
    // Visible text gets typographic apostrophes (it's → it’s); links and image addresses are left alone.
    if (!/^(https?:|\/|#|tel:|mailto:|data:)/i.test(s)) s = s.replace(/(\w)'(\w)/g, '$1\u2019$2');
    return s.replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function txt(v) { return String(v == null ? '' : v).trim(); }
  function live(list) { return (Array.isArray(list) ? list : []).filter(function (x) { return x && x.on !== false; }); }
  function svg(name, cls, sw) {
    var p = name && window.LP_ICONS && window.LP_ICONS[name];
    if (!p) return '';
    return '<svg class="lps-ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) +
      '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  var ARROW = '<svg class="lps-arr" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15"/><path d="m13 6 6 6-6 6"/></svg>';
  var CHEV = '<svg class="lps-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  var TICK = '<svg class="lps-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';
  var QUOTE = '<svg class="lps-qm" viewBox="0 0 40 32" aria-hidden="true"><path fill="currentColor" d="M0 32V19.6C0 8.9 5.3 2.4 15.8 0l1.9 4.1C12 6 9.2 9.6 9 14.6h7.7V32H0Zm22.3 0V19.6C22.3 8.9 27.6 2.4 38.1 0L40 4.1c-5.7 1.9-8.5 5.5-8.7 10.5H39V32H22.3Z"/></svg>';
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 2.4 2.9 6.1 6.7.8-4.9 4.6 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6-4.9-4.6 6.7-.8z"/></svg>';
  var SOCIAL = {
    facebook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.6 22v-8.4h2.8l.5-3.3h-3.3V8.2c0-.9.3-1.6 1.7-1.6H17V3.7c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.5v3.3h2.8V22h3.3Z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6.9 21H3.4V9h3.5v12ZM5.1 7.4a2 2 0 1 1 0-4 2 2 0 0 1 0 4ZM21 21h-3.5v-5.8c0-1.4 0-3.2-2-3.2s-2.2 1.5-2.2 3.1V21H9.8V9h3.3v1.6h.1c.5-.9 1.6-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.4V21Z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M22 8.2s-.2-1.5-.8-2.1c-.8-.8-1.7-.8-2.1-.9C16.2 5 12 5 12 5s-4.2 0-7.1.2c-.4.1-1.3.1-2.1.9-.6.6-.8 2.1-.8 2.1S2 9.9 2 11.6v1.6c0 1.7.2 3.4.2 3.4s.2 1.5.8 2.1c.8.8 1.9.8 2.4.9 1.7.2 6.6.2 6.6.2s4.2 0 7.1-.2c.4-.1 1.3-.1 2.1-.9.6-.6.8-2.1.8-2.1s.2-1.7.2-3.4v-1.6c0-1.7-.2-3.4-.2-3.4ZM10 15V9l5.2 3L10 15Z"/></svg>',
    tiktok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.6 3c.3 2.3 1.6 3.7 3.9 3.9v2.6c-1.3.1-2.5-.3-3.9-1.1v5.1c0 6.5-7.1 8.5-10 3.9-1.9-3-.7-8.2 5.4-8.4v2.7c-.5.1-1 .2-1.4.3-1.4.5-2.2 1.3-2 2.8.4 2.9 5.7 3.8 5.3-1.9V3h2.7Z"/></svg>'
  };

  function S(C) { return (C && C.sections) || {}; }
  function SC(C) { return S(C).showcase || {}; }

  /* ---------- links ---------- */
  function siteBase(C) {
    try {
      var path = location.pathname.replace(/\/+$/, '');
      var seg = (path.split('/').pop() || '').toLowerCase();
      var pages = Array.isArray(C.pages) ? C.pages : [];
      var onPage = seg === 'order' || seg === 'orders' || pages.some(function (p) { return p && String(p.slug || '').toLowerCase() === seg; });
      return (onPage ? path.slice(0, path.length - seg.length) : path).replace(/\/+$/, '');
    } catch (e) { return ''; }
  }
  function pageHref(C, slug) { return (siteBase(C) + '/' + String(slug).replace(/^\/+/, '')).replace(/\/{2,}/g, '/') + (/[?&]preview=1/.test(location.search) ? '?preview=1' : ''); }
  function homeHref(C) { return (siteBase(C) || '/') + (/[?&]preview=1/.test(location.search) ? '?preview=1' : ''); }
  /** 'home' · 'page:slug' · '#quote' · '/slug' · 'https://…' · 'tel:…' → href */
  function linkOf(C, t, fallback) {
    var s = txt(t);
    if (!s) return fallback || '#quote';
    if (s === 'home') return homeHref(C);
    if (s === 'quote') return '#quote';
    if (/^page:/.test(s)) return pageHref(C, s.slice(5));
    if (/^\/(?!\/)/.test(s)) return pageHref(C, s);
    if (/^(https?:\/\/|#|tel:|mailto:)/i.test(s)) return s;
    if (/^[\w-]+$/.test(s)) return '#' + s;
    return fallback || '#quote';
  }
  function navTarget(it) {
    if (!it) return '';
    if (txt(it.url)) return txt(it.url);
    return txt(it.target);
  }
  function ctaHref(C, action, page, url) {
    var a = txt(action);
    if (a === 'page' && txt(page)) return pageHref(C, page);
    if (a === 'url' && txt(url)) return txt(url);
    if (a === 'call') return 'tel:' + txt(C.phone);
    return '#quote';
  }
  function phoneText(C) {
    var t = txt(C.phoneText);
    if (t) return t;
    var p = txt(C.phone).replace(/^\+61/, '0').replace(/\s+/g, '');
    if (/^04\d{8}$/.test(p)) return p.slice(0, 4) + ' ' + p.slice(4, 7) + ' ' + p.slice(7);
    if (/^0\d{9}$/.test(p)) return p.slice(0, 2) + ' ' + p.slice(2, 6) + ' ' + p.slice(6);
    return txt(C.phone);
  }

  /* ---------- pieces ---------- */
  function logoImg(C, cls) {
    var L = C.logo || {};
    var src = txt(L.imageUrl) || txt(C.logoUrl);
    var name = txt(C.business) || txt(L.text);
    if (src && L.mode !== 'text') return '<img class="' + cls + '" src="' + esc(src) + '" alt="' + esc(name) + '" decoding="async">';
    return '<span class="' + cls + ' lps-logo-txt">' + esc(name) + '</span>';
  }

  function navItems(C) {
    var N = S(C).navMenu || {};
    var items = Array.isArray(N.items) ? N.items : [];
    return items.filter(function (it) { return it && it.on !== false && txt(it.label); });
  }
  function isHere(C, t) { return t === 'home'; }

  function header(C, X) {
    var tel = 'tel:' + txt(C.phone).replace(/\s+/g, '');
    var top = '<div class="lps-top"><div class="lps-w lps-top-in">' +
      (txt(X.topText) ? '<span class="lps-top-area">' + svg('map-pin', 'lps-top-pin', 2.2) + '<span>' + esc(X.topText) + '</span></span>' : '<span></span>') +
      (txt(C.phone) ? '<a class="lps-top-ph" href="' + esc(tel) + '">' + svg('phone', 'lps-top-phic', 2.2) + '<span>' + esc(phoneText(C)) + '</span></a>' : '') +
      '</div></div>';
    var nav = navItems(C).map(function (it, i) {
      var kids = it.kind === 'parent' ? live(it.children).filter(function (k) { return txt(k.label); }) : [];
      var t = navTarget(it);
      var here = i === 0 && isHere(C, t);
      if (kids.length) {
        var first = navTarget(kids[0]);
        return '<li class="lps-has-sub"><a href="' + esc(linkOf(C, t || first)) + '" aria-haspopup="true">' + esc(it.label) + CHEV + '</a><ul class="lps-sub">' +
          kids.map(function (k) { return '<li><a href="' + esc(linkOf(C, navTarget(k))) + '"' + (k.opens === '_blank' ? ' target="_blank" rel="noopener"' : '') + '>' + esc(k.label) + '</a></li>'; }).join('') + '</ul></li>';
      }
      return '<li' + (here ? ' class="lps-here"' : '') + '><a href="' + esc(linkOf(C, t)) + '"' + (here ? ' aria-current="page"' : '') + (it.opens === '_blank' ? ' target="_blank" rel="noopener"' : '') + '>' + esc(it.label) + '</a></li>';
    }).join('');
    var H = S(C).header || {};
    var cta = txt(X.headerCta) || txt(H.btnText) || 'Get a quote';
    return top + '<div class="lps-hdr"><div class="lps-w lps-hdr-in">' +
      '<a class="lps-brand" href="' + esc(homeHref(C)) + '">' + logoImg(C, 'lps-logo') + '</a>' +
      '<nav class="lps-nav" aria-label="Main"><ul>' + nav + '</ul></nav>' +
      '<a class="lps-btn lps-hdr-cta" href="#quote">' + esc(cta) + ARROW + '</a>' +
      '<a class="lps-hdr-call" href="' + esc(tel) + '" aria-label="Call ' + esc(phoneText(C)) + '">' + svg('phone', '', 2.2) + '</a>' +
      '<button class="lps-burger" type="button" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>' +
      '</div></div>';
  }

  function hero(C, X) {
    var HS = S(C).heroSlider || {};
    var sl = live(HS.slides)[0] || {};
    var img = txt(X.heroImage) || txt(sl.imageUrl);
    var h1 = txt(X.heroEyebrow) || txt(HS.splitH1) || txt(sl.eyebrow);
    var a = txt(sl.heading), b = txt(sl.highlightText);
    var sub = txt(X.heroSub) || txt(sl.subText);
    var b1 = txt(sl.primaryCtaText), b2 = txt(sl.secondaryCtaText);
    return '<section class="lps-hero" aria-label="Introduction">' +
      (img ? '<img class="lps-hero-img" src="' + esc(img) + '" alt="" fetchpriority="high" decoding="async"' + (/^[\w\s.%-]+$/.test(txt(X.heroImagePos)) ? ' style="object-position:' + esc(X.heroImagePos) + '"' : '') + '>' : '') +
      '<span class="lps-hero-shade" aria-hidden="true"></span><span class="lps-hero-s1" aria-hidden="true"></span><span class="lps-hero-s2" aria-hidden="true"></span>' +
      '<div class="lps-w lps-hero-in">' +
      (h1 ? '<h1 class="lps-eb lps-eb-line lps-hero-eb">' + esc(h1) + '</h1>' : '') +
      ((a || b) ? '<p class="lps-hero-h">' + (a ? '<span>' + esc(a) + '</span>' : '') + (b ? '<span class="lps-hl">' + esc(b) + '</span>' : '') + '</p>' : '') +
      (sub ? '<p class="lps-hero-sub">' + esc(sub) + '</p>' : '') +
      '<div class="lps-hero-btns">' +
      (b1 ? '<a class="lps-btn" href="' + esc(ctaHref(C, sl.primaryCtaAction, sl.primaryCtaPage, sl.primaryCtaUrl)) + '">' + esc(b1) + ARROW + '</a>' : '') +
      (b2 ? '<a class="lps-btn lps-btn-ghost" href="' + esc(ctaHref(C, sl.secondaryCtaAction, sl.secondaryCtaPage, sl.secondaryCtaUrl)) + '">' + esc(b2) + '</a>' : '') +
      '</div></div></section>';
  }

  function slogan(C) {
    var TB = S(C).trustBar || {};
    var t = txt(TB.slogan);
    if (!t || TB.on === false) return '';
    return '<section class="lps-slogan" aria-label="Our motto"><div class="lps-w lps-slogan-in"><span class="lps-rule"></span><p>' + esc(t) + '</p><span class="lps-rule"></span></div></section>';
  }

  function cardHref(C, c) {
    var k = c.cta || {};
    if (k.linkAction === 'page' && txt(k.linkPage)) return pageHref(C, k.linkPage);
    if (k.linkAction === 'url' && txt(k.linkUrl)) return txt(k.linkUrl);
    if (txt(c.link)) return linkOf(C, c.link);
    return '#quote';
  }
  function services(C, X) {
    var list = live(C.services).filter(function (c) { return txt(c.title); }).slice(0, 4);
    if (!list.length || (S(C).services || {}).on === false) return '';
    var it = txt(X.svcHeadingItalic);
    return '<section class="lps-svc lps-tex-l" id="services-overview" aria-labelledby="lps-svc-h"><div class="lps-w">' +
      (txt(X.svcEyebrow) ? '<p class="lps-eb lps-eb-line">' + esc(X.svcEyebrow) + '</p>' : '') +
      '<h2 class="lps-h2" id="lps-svc-h">' + esc(txt(X.svcHeading) || txt((S(C).services || {}).heading)) + (it ? ' <em>' + esc(it) + '</em>' : '') + '</h2>' +
      '<div class="lps-svc-grid">' + list.map(function (c) {
        return '<a class="lps-card" href="' + esc(cardHref(C, c)) + '">' +
          '<span class="lps-card-img">' + (txt(c.image) ? '<img src="' + esc(c.image) + '" alt="' + esc(txt(c.imageAlt) || txt(c.title)) + '" loading="lazy" decoding="async">' : '') + '</span>' +
          '<span class="lps-card-body">' + (svg(txt(c.icon) || 'check', 'lps-card-ic', 1.6) || '<span class="lps-card-ic"></span>') +
          '<span class="lps-card-txt"><span class="lps-card-t">' + esc(c.title) + '</span><span class="lps-card-p">' + esc(txt(c.body)) + '</span></span>' +
          ARROW + '</span></a>';
      }).join('') + '</div></div></section>';
  }

  function commercial(C) {
    var T = S(C).textBox || {};
    if (T.on === false || !txt(T.heading)) return '';
    var feats = live(T.features).filter(function (f) { return txt(f.text); });
    var img = txt(T.image);
    return '<section class="lps-com" aria-labelledby="lps-com-h">' +
      '<div class="lps-com-photo">' + (img ? '<img src="' + esc(img) + '" alt="' + esc(txt(T.imageAlt)) + '" loading="lazy" decoding="async">' : '') + '</div>' +
      '<div class="lps-com-panel lps-tex-d"><span class="lps-com-stripe" aria-hidden="true"></span><div class="lps-com-in">' +
      (txt(T.eyebrow) ? '<p class="lps-eb lps-eb-under">' + esc(T.eyebrow) + '</p>' : '') +
      '<h2 class="lps-com-h" id="lps-com-h">' + esc(T.heading).replace(/^(\S+\s+\S+)\s+/, '$1<br>') + '</h2>' +
      (txt(T.content) ? '<p class="lps-com-p">' + esc(T.content) + '</p>' : '') +
      (feats.length ? '<ul class="lps-com-list">' + feats.map(function (f) { return '<li>' + TICK + '<span>' + esc(f.text) + '</span></li>'; }).join('') + '</ul>' : '') +
      '</div></div></section>';
  }

  function finishes(C, X) {
    var F = S(C).featuredProjects || {};
    var list = live(F.projects).filter(function (p) { return txt(p.title); });
    if (F.on === false || !list.length) return '';
    var bl = txt(X.finBtnLabel);
    return '<section class="lps-fin lps-tex-l" aria-labelledby="lps-fin-h"><div class="lps-w">' +
      '<div class="lps-fin-head"><div>' +
      (txt(F.eyebrow) ? '<p class="lps-eb lps-eb-line">' + esc(F.eyebrow) + '</p>' : '') +
      '<h2 class="lps-h2" id="lps-fin-h">' + esc(F.heading) + '</h2>' +
      (txt(F.intro) ? '<p class="lps-fin-p">' + esc(F.intro) + '</p>' : '') +
      '</div>' + (bl ? '<a class="lps-btn lps-btn-line" href="' + esc(linkOf(C, X.finBtnHref, '#quote')) + '">' + esc(bl) + ARROW + '</a>' : '') + '</div>' +
      '<div class="lps-fin-grid" style="--n:' + list.length + '">' + list.map(function (p) {
        var href = txt(p.link) ? linkOf(C, p.link) : '';
        var tag = href ? 'a' : 'div';
        return '<' + tag + ' class="lps-tile"' + (href ? ' href="' + esc(href) + '"' : '') + '>' +
          (txt(p.image) ? '<img src="' + esc(p.image) + '" alt="' + esc(txt(p.alt) || txt(p.title)) + '" loading="lazy" decoding="async">' : '') +
          '<span class="lps-tile-bar"><span class="lps-tile-flag" aria-hidden="true"></span><span class="lps-tile-t">' + esc(p.title) + '</span></span></' + tag + '>';
      }).join('') + '</div></div></section>';
  }

  function projectImages(C, X) {
    var own = (Array.isArray(X.projImages) ? X.projImages : []).map(function (x) { return typeof x === 'string' ? { src: x } : x; })
      .filter(function (x) { return x && txt(x.src); });
    if (own.length) return own;
    var G = S(C).premiumGallery || {};
    var imgs = live(G.images).filter(function (x) { return txt(x.src); });
    var fav = imgs.filter(function (x) { return x.featured === true; });
    return (fav.length >= 3 ? fav : imgs).slice(0, 12);
  }
  function projects(C, X) {
    var imgs = projectImages(C, X);
    if (!imgs.length) return '';
    var bl = txt(X.projBtnLabel);
    return '<section class="lps-proj lps-tex-d" aria-labelledby="lps-proj-h"><div class="lps-w lps-proj-in">' +
      '<div class="lps-proj-intro">' +
      (txt(X.projEyebrow) ? '<p class="lps-eb lps-eb-line">' + esc(X.projEyebrow) + '</p>' : '') +
      '<h2 class="lps-proj-h" id="lps-proj-h">' + esc(X.projHeading) + (txt(X.projHighlight) ? '<span class="lps-hl">' + esc(X.projHighlight) + '</span>' : '') + '</h2>' +
      (txt(X.projText) ? '<p class="lps-proj-p">' + esc(X.projText) + '</p>' : '') +
      (bl ? '<a class="lps-btn" href="' + esc(linkOf(C, X.projBtnHref, '#quote')) + '">' + esc(bl) + ARROW + '</a>' : '') +
      '</div><div class="lps-car" data-lps-car>' +
      '<button class="lps-car-btn lps-car-prev" type="button" aria-label="Previous photos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="m11 6-6 6 6 6"/></svg></button>' +
      '<div class="lps-car-track" tabindex="0" aria-label="Project photos">' + imgs.map(function (x) {
        return '<figure class="lps-car-item"><img src="' + esc(x.src) + '" alt="' + esc(txt(x.alt) || txt(x.title) || 'Project photo') + '" loading="lazy" decoding="async"></figure>';
      }).join('') + '</div>' +
      '<button class="lps-car-btn lps-car-next" type="button" aria-label="Next photos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg></button>' +
      '<div class="lps-car-dots" role="tablist" aria-label="Photo pages"></div>' +
      '</div></div></section>';
  }

  function why(C, X) {
    var W = S(C).why || {};
    var items = live(W.items).filter(function (x) { return txt(x.title); }).slice(0, 6);
    if (W.on === false || !items.length) return '';
    var h = txt(X.whyHeading) || txt(W.heading);
    return '<section class="lps-why lps-tex-l" aria-labelledby="lps-why-h"><div class="lps-w lps-why-in">' +
      '<h2 class="lps-why-h" id="lps-why-h">' + esc(h).replace(/^(\S+\s+\S+)\s+/, '$1<br>') + '</h2>' +
      '<ul class="lps-why-list" style="--n:' + items.length + '">' + items.map(function (x) {
        var t = txt(x.title), k = t.lastIndexOf(' ');
        // Two lines, the last word on the second ("Quality / workmanship").
        var label = k > 0 ? esc(t.slice(0, k)) + ' <b>' + esc(t.slice(k + 1)) + '</b>' : esc(t);
        return '<li>' + svg(txt(x.icon) || 'check', 'lps-why-ic', 1.8) + '<span>' + label + '</span></li>';
      }).join('') + '</ul></div></section>';
  }

  function testimonial(C, X) {
    var R = S(C).reviews || {};
    if (R.on === false) return '';
    var items = live(R.items).filter(function (r) { return txt(r.text); });
    if (!items.length) return '';
    var i = Math.max(0, Math.min(items.length - 1, parseInt(X.reviewIndex, 10) || 0));
    var r = items[i];
    var img = txt(X.testiImage);
    var stars = X.reviewStars === true ? '<span class="lps-stars" aria-label="5 out of 5 stars">' + STAR + STAR + STAR + STAR + STAR + '</span>' : '';
    return '<section class="lps-testi" aria-label="Customer review">' +
      (img ? '<img class="lps-testi-img" src="' + esc(img) + '" alt="" loading="lazy" decoding="async">' : '') +
      '<span class="lps-testi-shade" aria-hidden="true"></span>' +
      '<div class="lps-w lps-testi-in">' + QUOTE + '<figure><blockquote>“' + esc(r.text) + '”</blockquote>' +
      '<figcaption>' + stars + '<span>– ' + esc(txt(r.who) || 'Customer') + '</span></figcaption></figure></div></section>';
  }

  function quickLinks(C, X) {
    var own = live(X.quickLinks).filter(function (l) { return txt(l.label); });
    if (own.length) return own.map(function (l) { return { label: l.label, href: linkOf(C, l.target) }; });
    var out = navItems(C).map(function (it) {
      var t = navTarget(it);
      if (!t && it.kind === 'parent') t = navTarget(live(it.children)[0]);
      return { label: it.label, href: linkOf(C, t) };
    });
    var pages = Array.isArray(C.pages) ? C.pages : [];
    var contact = pages.filter(function (p) { return p && p.status === 'published' && /^contact/.test(String(p.slug || '')); })[0];
    if (contact && !out.some(function (l) { return /contact/i.test(l.label); })) out.push({ label: 'Contact', href: pageHref(C, contact.slug) });
    return out;
  }
  function footer(C, X) {
    var F = S(C).footer || {};
    var links = quickLinks(C, X);
    var per = Math.ceil(links.length / 3) || 1;
    var cols = [links.slice(0, per), links.slice(per, per * 2), links.slice(per * 2)].filter(function (c) { return c.length; });
    var tel = 'tel:' + txt(C.phone).replace(/\s+/g, '');
    var socials = live(F.social).filter(function (s) { return txt(s.url) && SOCIAL[s.network]; });
    var area = txt(X.areaText);
    var legal = txt(F.legal);
    return '<footer class="lps-ftr"><div class="lps-w lps-ftr-in">' +
      '<a class="lps-ftr-brand" href="' + esc(homeHref(C)) + '">' + logoImg(C, 'lps-ftr-logo') + '</a>' +
      '<nav class="lps-ftr-links" aria-label="Quick links"><p class="lps-ftr-t">' + esc(txt(X.linksTitle) || 'Quick links') + '</p><div class="lps-ftr-cols">' +
      cols.map(function (c) { return '<ul>' + c.map(function (l) { return '<li><a href="' + esc(l.href) + '">' + esc(l.label) + '</a></li>'; }).join('') + '</ul>'; }).join('') +
      '</div></nav><span class="lps-ftr-rule" aria-hidden="true"></span>' +
      '<div class="lps-ftr-contact"><p class="lps-ftr-t">' + esc(txt(X.contactTitle) || 'Get in touch') + '</p><ul>' +
      (txt(C.phone) ? '<li>' + svg('phone', '', 2) + '<a class="lps-ftr-ph" href="' + esc(tel) + '">' + esc(phoneText(C)) + '</a></li>' : '') +
      (txt(C.email) ? '<li>' + svg('mail', '', 1.8) + '<a href="mailto:' + esc(C.email) + '">' + esc(C.email) + '</a></li>' : '') +
      (area ? '<li>' + svg('map-pin', '', 2) + '<span>' + esc(area) + '</span></li>' : '') +
      '</ul></div>' +
      (socials.length ? '<div class="lps-ftr-social">' + socials.map(function (s) {
        return '<a href="' + esc(s.url) + '" target="_blank" rel="noopener" aria-label="' + esc(s.network) + '">' + SOCIAL[s.network] + '</a>';
      }).join('') + '</div>' : '') +
      '</div>' + (legal ? '<div class="lps-w lps-ftr-legal">' + esc(legal) + '</div>' : '') + '</footer>';
  }

  /* ---------- quote form: the template's own form, re-arranged ---------- */
  function arrangeQuote(qs, C, X) {
    var form = document.getElementById('quoteForm');
    if (!qs || !form) return;
    qs.classList.add('lps-quote');
    if (!qs.querySelector(':scope > .lps-quote-bg')) {
      qs.insertAdjacentHTML('afterbegin', '<span class="lps-quote-bg" aria-hidden="true"></span>');
    }
    var bg = qs.querySelector(':scope > .lps-quote-bg');
    var qi = txt(X.quoteImage);
    bg.style.setProperty('--lps-qimg', qi ? 'url("' + qi.replace(/"/g, '') + '")' : 'none');
    var main = form.querySelector(':scope > .lps-qmain');
    if (!main) { main = document.createElement('div'); main.className = 'lps-qmain'; form.appendChild(main); }
    var side = form.querySelector(':scope > .lps-qside');
    if (!side) { side = document.createElement('div'); side.className = 'lps-qside'; form.appendChild(side); }
    ['#quoteExtraFields', ':scope > .form-row', ':scope > [data-qf]'].forEach(function (sel) {
      Array.prototype.forEach.call(form.querySelectorAll(sel), function (n) { if (n.parentNode === form) main.appendChild(n); });
    });
    var ex = document.getElementById('quoteExtraFields');
    if (ex && ex.parentNode !== main) main.insertBefore(ex, main.firstChild);
    var fr = form.querySelector('.form-row'); if (fr && fr.parentNode !== main) main.appendChild(fr);
    var btn = form.querySelector(':scope > button, :scope > .lps-qside > button');
    var box = form.querySelector('[data-lpf]');
    if (box && box.parentNode !== side) side.insertBefore(box, side.firstChild);
    if (btn && btn.parentNode !== side) side.appendChild(btn);
    if (btn && !btn.querySelector('.lps-arr')) btn.insertAdjacentHTML('beforeend', ARROW);
    var nm = document.getElementById('name'), ph = document.getElementById('phone');
    if (nm && txt(X.namePh)) nm.placeholder = txt(X.namePh);
    if (ph && txt(X.phonePh)) ph.placeholder = txt(X.phonePh);
    var nl = form.querySelector('label[for="name"]'); if (nl && txt(X.nameLabel)) nl.textContent = txt(X.nameLabel);
    if (box && !box.__lpsDrop) {
      box.__lpsDrop = true;
      box.addEventListener('dragover', function (e) { e.preventDefault(); box.classList.add('lps-drag'); });
      box.addEventListener('dragleave', function () { box.classList.remove('lps-drag'); });
      box.addEventListener('drop', function (e) {
        e.preventDefault(); box.classList.remove('lps-drag');
        var inp = box.querySelector('.lpf-input');
        if (!inp || !e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
        try { inp.files = e.dataTransfer.files; inp.dispatchEvent(new Event('change', { bubbles: true })); } catch (_d) {}
      });
    }
    // Required base fields are marked with a star, like the extra fields.
    var Q = S(C).quote || {};
    [['name', 'reqName', true], ['phone', 'reqPhone', true]].forEach(function (r) {
      var lab = form.querySelector('label[for="' + r[0] + '"]');
      var req = Q[r[1]] === true || (Q[r[1]] == null && r[2]);
      if (lab && req && !lab.querySelector('.lps-req')) lab.insertAdjacentHTML('beforeend', '<span class="lps-req" aria-hidden="true">*</span>');
    });
  }
  /* Upload box: the template draws it after the form is set up (and again on path change). */
  function watchQuote(C, X) {
    var form = document.getElementById('quoteForm');
    if (!form || form.__lpsObs) return;
    form.__lpsObs = new MutationObserver(function () {
      var qs = document.querySelector('[data-sec="quote"]');
      var box = form.querySelector(':scope > [data-lpf], :scope > button');
      if (box && qs) arrangeQuote(qs, LAST || C, SC(LAST || C));
    });
    form.__lpsObs.observe(form, { childList: true });
  }

  /* ---------- behaviour ---------- */
  function sizeUnit(root) {
    var w = Math.min(document.documentElement.clientWidth || window.innerWidth, 1600);
    document.documentElement.style.setProperty('--u', (w / 1024).toFixed(4) + 'px');
  }
  function carousel(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-lps-car]'), function (car) {
      var track = car.querySelector('.lps-car-track'), dots = car.querySelector('.lps-car-dots');
      var items = track.children;
      function per() {
        var a = items[0], b = items[1];
        if (!a) return 1;
        var step = b ? b.offsetLeft - a.offsetLeft : a.offsetWidth;
        return Math.max(1, Math.round(track.clientWidth / (step || 1)));
      }
      function pages() { return Math.max(1, Math.ceil(items.length / per())); }
      function cur() { var p = per(); var step = items[1] ? items[1].offsetLeft - items[0].offsetLeft : track.clientWidth; return Math.round(track.scrollLeft / (step * p || 1)); }
      function go(i) {
        var p = per(); var n = pages(); i = (i + n) % n;
        var it = items[Math.min(items.length - 1, i * p)];
        if (it) track.scrollTo({ left: it.offsetLeft - items[0].offsetLeft, behavior: 'smooth' });
      }
      function paint() {
        var n = pages(), c = Math.min(cur(), n - 1);
        if (dots.children.length !== n) {
          dots.innerHTML = Array.apply(null, Array(n)).map(function (_, i) { return '<button type="button" role="tab" aria-label="Photos page ' + (i + 1) + '"></button>'; }).join('');
        }
        Array.prototype.forEach.call(dots.children, function (d, i) { d.setAttribute('aria-selected', i === c ? 'true' : 'false'); });
        car.classList.toggle('lps-car-one', n < 2);
      }
      car.querySelector('.lps-car-prev').addEventListener('click', function () { go(cur() - 1); });
      car.querySelector('.lps-car-next').addEventListener('click', function () { go(cur() + 1); });
      dots.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(Array.prototype.indexOf.call(dots.children, b)); });
      var t; track.addEventListener('scroll', function () { clearTimeout(t); t = setTimeout(paint, 60); }, { passive: true });
      window.addEventListener('resize', paint);
      paint();
    });
  }
  function menu(hdr) {
    var b = hdr.querySelector('.lps-burger'), nav = hdr.querySelector('.lps-nav');
    if (!b || !nav) return;
    b.addEventListener('click', function () {
      var open = !hdr.classList.contains('lps-open');
      hdr.classList.toggle('lps-open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) {
      var a = e.target.closest('a'); if (!a) return;
      var li = a.parentNode;
      // Phone/tablet menu: the first tap on a parent opens its list.
      if (hdr.classList.contains('lps-open') && li.classList.contains('lps-has-sub') && !li.classList.contains('lps-sub-open')) {
        e.preventDefault(); li.classList.add('lps-sub-open'); return;
      }
      if (/^#/.test(a.getAttribute('href') || '')) { hdr.classList.remove('lps-open'); b.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- page ---------- */
  function isHome(C) {
    if (!C) return false;
    if (C.pageSlug || (C.pageType && C.pageType !== 'main')) return false;
    try { if (new URLSearchParams(location.search).get('page')) return false; } catch (_e) {}
    return true;
  }
  function on(C) { return !!(C && C.homeLayout === 'showcase' && isHome(C)); }

  /* The template's own homepage apps stay in the page (the editor and other scripts keep working
     on them) but are hidden while the showcase is drawn. Some apps set an inline !important
     display, so hide them the same way and remember what was there. */
  function templateNodes() {
    var out = [];
    var main = document.getElementById('top') || document.querySelector('main');
    if (main) Array.prototype.forEach.call(main.children, function (n) { if (n.tagName === 'SECTION' && !n.classList.contains('lps-quote')) out.push(n); });
    Array.prototype.forEach.call(document.querySelectorAll('header.site, footer.site, #lpFooter, footer[data-sec="footer"]'), function (n) { out.push(n); });
    return out;
  }
  function hideTemplate() {
    templateNodes().forEach(function (n) {
      if (!n.hasAttribute('data-lps-hid')) n.setAttribute('data-lps-hid', (n.style.getPropertyValue('display') || '') + '|' + (n.style.getPropertyPriority('display') || ''));
      n.style.setProperty('display', 'none', 'important');
    });
  }
  function showTemplate() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-lps-hid]'), function (n) {
      var v = String(n.getAttribute('data-lps-hid')).split('|');
      n.removeAttribute('data-lps-hid');
      if (v[0]) n.style.setProperty('display', v[0], v[1] || ''); else n.style.removeProperty('display');
    });
  }

  function teardown() {
    var de = document.documentElement;
    var qs = document.querySelector('[data-sec="quote"]');
    var hold = document.querySelector('[data-lps-quote-home]');
    if (qs && hold && hold.parentNode) { hold.parentNode.insertBefore(qs, hold); }
    if (qs) qs.classList.remove('lps-quote');
    ['.lps-head', '.lps-body', '.lps-foot'].forEach(function (s) { var n = document.querySelector(s); if (n && n.parentNode) n.parentNode.removeChild(n); });
    showTemplate();
    de.classList.remove('lps-on', 'lps-pending');
  }

  function render(C) {
    LAST = C;
    var de = document.documentElement;
    if (!on(C)) { teardown(); return; }
    var X = SC(C);
    var main = document.getElementById('top') || document.querySelector('main');
    if (!main) return;
    var acc = txt(X.accent) || txt(C.brand) || txt((C.colors || {}).accent) || txt((C.theme || {}).accent);
    if (/^#[0-9a-f]{3,8}$/i.test(acc)) de.style.setProperty('--lps-o', acc); else de.style.removeProperty('--lps-o');

    var qs = document.querySelector('[data-sec="quote"]');
    // Remember where the quote section lives so switching the layout off puts it back.
    if (qs && !document.querySelector('[data-lps-quote-home]')) {
      var mark = document.createElement('i'); mark.hidden = true; mark.setAttribute('data-lps-quote-home', '');
      qs.parentNode.insertBefore(mark, qs);
    }
    var oldBody = document.querySelector('.lps-body');
    if (oldBody && qs && oldBody.contains(qs)) { var hm = document.querySelector('[data-lps-quote-home]'); hm.parentNode.insertBefore(qs, hm); }
    ['.lps-head', '.lps-body', '.lps-foot'].forEach(function (s) { var n = document.querySelector(s); if (n && n.parentNode) n.parentNode.removeChild(n); });

    var head = document.createElement('div'); head.className = 'lps-head'; head.setAttribute('data-lpl', 'showcase');
    head.innerHTML = header(C, X);
    main.parentNode.insertBefore(head, main);
    var body = document.createElement('div'); body.className = 'lps-body'; body.setAttribute('data-lpl', 'showcase');
    body.innerHTML = hero(C, X) + slogan(C) + services(C, X) + commercial(C) + finishes(C, X) + projects(C, X) + why(C, X) + '<i data-lps-quote-slot hidden></i>' + testimonial(C, X);
    main.insertBefore(body, main.firstChild);
    var slot = body.querySelector('[data-lps-quote-slot]');
    if (qs && (S(C).quote || {}).on !== false) { slot.parentNode.insertBefore(qs, slot); arrangeQuote(qs, C, X); watchQuote(C, X); }
    var ft = document.createElement('div'); ft.className = 'lps-foot'; ft.setAttribute('data-lpl', 'showcase');
    ft.innerHTML = footer(C, X);
    main.parentNode.insertBefore(ft, main.nextSibling);

    de.classList.add('lps-on');
    hideTemplate();
    sizeUnit();
    carousel(body);
    menu(head.querySelector('.lps-hdr'));
    requestAnimationFrame(function () { de.classList.remove('lps-pending'); });
  }

  window.addEventListener('resize', function () { if (document.documentElement.classList.contains('lps-on')) sizeUnit(); });
  window.LPShowcase = { render: render, on: on, version: VER };
})();
