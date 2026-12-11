#!/usr/bin/env python3
"""Generates assets/lp-showcase.css. Desktop sizes are written as {n} = n units of the
1024-wide design grid (--u = page width / 1024, max 1600px wide)."""
import re, sys
import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'lp-showcase.css')

HEAD = r'''/* LeadPages "Showcase" homepage layout — config.homeLayout = 'showcase' (assets/lp-showcase.js).
   Generated: desktop measures are units of a 1024-wide design grid (--u), so the page keeps its
   proportions at every desktop width (≥1200px). Below 1200px the sections stack. */
'''

BASE = r'''
html.lps-pending body{opacity:0}
html.lps-on{--lps-o:#E96D20;--lps-ink:#151515;--lps-dark:#262728;--lps-light:#ebeae8;--u:1.40625px;--v:1.2834px;
  --lps-f:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--lps-fx:"Montserrat","Plus Jakarta Sans",sans-serif;
  --lps-tex-d:url("/assets/textures/concrete-dark.jpg");--lps-tex-l:url("/assets/textures/concrete-light.jpg")}
html.lps-on body{background:var(--lps-light)}
html.lps-on header.site,html.lps-on #lpFooter,html.lps-on main#top>section:not(.lps-quote),html.lps-on main#top>[data-sec="navMenu"]{display:none!important}
html.lps-on main#top{display:block!important;padding:0!important;margin:0!important}
.lps-head,.lps-body,.lps-foot{font-family:var(--lps-f);color:var(--lps-ink);-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
:where(.lps-head,.lps-body,.lps-foot) *{box-sizing:border-box}
.lps-body section{position:relative;overflow:hidden}
.lps-w{position:relative;margin:0 auto}
:where(.lps-body,.lps-head,.lps-foot) img{display:block;max-width:none}
:where(.lps-body,.lps-head,.lps-foot) :where(p,h1,h2,h3,figure,blockquote){margin:0;padding:0}
:where(.lps-head,.lps-body,.lps-foot) :where(ul){list-style:none;margin:0;padding:0}
:where(.lps-head,.lps-body,.lps-foot) :where(a){text-decoration:none;color:inherit}
.lps-ic,.lps-arr,.lps-chev,.lps-tick{display:block;flex:none}
.lps-tex-d{background:#2a2b2c var(--lps-tex-d) center/512px repeat}
.lps-tex-l{background:#e8e7e6 var(--lps-tex-l) center/512px repeat}

/* buttons */
.lps-btn{display:inline-flex;align-items:center;justify-content:center;background:var(--lps-o);color:#fff!important;font-weight:800;text-transform:uppercase;letter-spacing:0;line-height:1;white-space:nowrap;border:0;cursor:pointer;transition:filter .15s,background .15s,color .15s}
.lps-btn:hover{filter:brightness(1.08)}
.lps-btn:focus-visible,.lps-head a:focus-visible,.lps-body a:focus-visible,.lps-foot a:focus-visible,.lps-body button:focus-visible{outline:2px solid var(--lps-o);outline-offset:2px}
.lps-btn-ghost{background:transparent;box-shadow:inset 0 0 0 1.5px #fff}
.lps-btn-ghost:hover{background:rgba(255,255,255,.1);filter:none}
.lps-btn-line{background:rgba(255,255,255,.55);color:var(--lps-ink)!important;box-shadow:inset 0 0 0 1.5px var(--lps-o)}
.lps-btn-line .lps-arr{color:var(--lps-o)}
.lps-btn-line:hover{background:#fff;filter:none}

/* eyebrows */
.lps-eb{display:flex;align-items:center;color:var(--lps-o);font-weight:800;text-transform:uppercase;letter-spacing:0;line-height:1}
.lps-eb-line::after{content:"";display:block;height:1.5px;background:linear-gradient(90deg,var(--lps-o) 60%,color-mix(in srgb,var(--lps-o) 15%,transparent))}
.lps-eb-under{display:inline-block;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:.28em}
.lps-hl{color:var(--lps-o)}

/* top bar + header */
.lps-top{background:#1a1b1c;color:#ececec}
.lps-top-in{display:flex;align-items:center;justify-content:space-between}
.lps-top-area,.lps-top-ph{display:flex;align-items:center}
.lps-top-pin,.lps-top-phic{color:var(--lps-o)}
.lps-top-ph{color:#fff;font-weight:700}
.lps-hdr{background:#fff;position:relative;z-index:30}
.lps-hdr-in{display:flex;align-items:center}
.lps-brand{display:flex;align-items:center;flex:none}
.lps-logo{display:block;width:auto}
.lps-logo-txt{font-weight:800;font-size:22px;color:var(--lps-ink)}
.lps-nav>ul{display:flex;align-items:center}
.lps-nav li{position:relative}
.lps-nav>ul>li>a{display:flex;align-items:center;color:#161219;font-weight:500;white-space:nowrap;position:relative}
.lps-nav>ul>li.lps-here>a{font-weight:700}
.lps-nav>ul>li.lps-here>a::after{content:"";position:absolute;left:0;right:0;background:var(--lps-o)}
.lps-nav>ul>li>a:hover{color:var(--lps-o)}
.lps-sub{position:absolute;left:-14px;top:100%;min-width:220px;background:#fff;border-top:3px solid var(--lps-o);box-shadow:0 14px 30px rgba(0,0,0,.14);padding:8px 0;opacity:0;visibility:hidden;transform:translateY(6px);transition:opacity .15s,transform .15s,visibility .15s;z-index:40}
.lps-has-sub:hover>.lps-sub,.lps-has-sub:focus-within>.lps-sub{opacity:1;visibility:visible;transform:none}
.lps-sub a{display:block;padding:9px 18px;font-size:14px;font-weight:500;color:#1d1d1d;white-space:nowrap}
.lps-sub a:hover{background:#f4f2f0;color:var(--lps-o)}
.lps-hdr-call,.lps-burger{display:none}

/* hero */
.lps-hero{background:#2a2b2c var(--lps-tex-d) center/512px repeat;color:#fff}
.lps-hero-img{position:absolute;top:0;right:0;height:100%;object-fit:cover}
.lps-hero-shade,.lps-hero-s1,.lps-hero-s2{position:absolute;pointer-events:none}
.lps-hero-in{position:relative;z-index:2}
.lps-hero-eb{color:#fff}
.lps-hero-h{font-weight:800;text-transform:uppercase;letter-spacing:-.005em}
.lps-hero-h span{display:block}
.lps-hero-btns{display:flex;flex-wrap:wrap}

/* slogan */
.lps-slogan{background:var(--lps-o);color:#fff}
.lps-slogan-in{display:flex;align-items:center;justify-content:center}
.lps-slogan p{font-weight:800;font-style:italic;text-transform:uppercase;text-align:center;letter-spacing:.005em}
.lps-rule{display:block;height:1.2px;background:rgba(255,255,255,.85);flex:none}

/* headings */
.lps-h2{font-weight:800;color:#111;letter-spacing:-.012em}
.lps-h2 em{font-style:italic;font-weight:700;letter-spacing:-.01em}

/* service cards */
.lps-svc-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
.lps-card{display:flex;flex-direction:column;background:#fff;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08),0 6px 16px rgba(0,0,0,.08);transition:transform .2s,box-shadow .2s}
.lps-card:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(0,0,0,.08),0 14px 30px rgba(0,0,0,.14)}
.lps-card-img{display:block;overflow:hidden;background:#cfcfcf}
.lps-card-img img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.lps-card:hover .lps-card-img img{transform:scale(1.04)}
.lps-card-body{display:flex;align-items:flex-start;position:relative;flex:1}
.lps-card-ic{color:var(--lps-o)}
.lps-card-txt{display:flex;flex-direction:column;min-width:0}
.lps-card-t{font-weight:800;text-transform:uppercase;color:#111;width:min-content;max-width:100%}
.lps-card-p{color:#2b2b2b;font-weight:500}
.lps-card-body>.lps-arr{position:absolute;color:var(--lps-o)}

/* commercial band */
.lps-com{background:#2a2b2c}
.lps-com-photo{position:absolute;inset:0}
.lps-com-photo img{position:absolute;left:0;top:0;height:100%;object-fit:cover}
.lps-com-panel{position:absolute;inset:0;color:#fff}
.lps-com-stripe{position:absolute;inset:0;background:var(--lps-o)}
.lps-com-in{position:relative}
.lps-com-h{font-family:var(--lps-fx);font-weight:900;font-style:italic;text-transform:uppercase;color:#fff;letter-spacing:0}
.lps-com-p{color:#ececec;font-weight:500}
.lps-com-list{display:grid;grid-auto-flow:column}
.lps-com-list li{display:flex;align-items:center;font-weight:500;color:#fff}
.lps-tick{color:var(--lps-o)}

/* finishes */
.lps-fin-head{display:flex;justify-content:space-between;align-items:flex-start}
.lps-fin-p{color:#1f1f1f;font-weight:500}
.lps-fin-grid{display:grid;grid-template-columns:repeat(var(--n,5),minmax(0,1fr))}
.lps-tile{position:relative;display:block;overflow:hidden;background:#bdbdbd}
.lps-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .4s}
.lps-tile:hover img{transform:scale(1.05)}
.lps-tile-bar{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;background:rgba(30,28,27,.92);color:#fff}
.lps-tile-flag{position:absolute;left:0;top:0;bottom:0;background:var(--lps-o)}
.lps-tile-flag::before{content:"";position:absolute;left:0;bottom:100%;background:linear-gradient(0deg,color-mix(in srgb,var(--lps-o) 85%,transparent),color-mix(in srgb,var(--lps-o) 0%,transparent));opacity:.9}
.lps-tile-t{font-weight:800;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}

/* projects */
.lps-proj{color:#fff}
.lps-proj-in{display:flex}
.lps-proj-h{font-weight:800;text-transform:uppercase;color:#fff;letter-spacing:-.005em}
.lps-proj-h .lps-hl{display:block}
.lps-proj-p{color:#e4e4e4;font-weight:500}
.lps-car{position:relative}
.lps-car-track{display:grid;grid-auto-flow:column;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-ms-overflow-style:none}
.lps-car-track::-webkit-scrollbar{display:none}
.lps-car-item{scroll-snap-align:start;overflow:hidden;background:#444}
.lps-car-item img{width:100%;height:100%;object-fit:cover}
.lps-car-btn{position:absolute;z-index:2;display:flex;align-items:center;justify-content:center;border:0;border-radius:50%;background:#fff;color:#1b1b1b;cursor:pointer;padding:0;box-shadow:0 2px 8px rgba(0,0,0,.3)}
.lps-car-btn svg{display:block}
.lps-car-btn:hover{background:var(--lps-o);color:#fff}
.lps-car-dots{position:absolute;display:flex;justify-content:center}
.lps-car-dots button{border:0;padding:0;border-radius:50%;background:#a7a7a7;cursor:pointer}
.lps-car-dots button[aria-selected="true"]{background:var(--lps-o)}
.lps-car-one .lps-car-btn,.lps-car-one .lps-car-dots{display:none}

/* why */
.lps-why-in{display:flex;align-items:flex-start}
.lps-why-h{font-weight:800;text-transform:uppercase;color:#111;position:relative;flex:none;letter-spacing:-.005em}
.lps-why-h::after{content:"";position:absolute;left:0;background:var(--lps-o);clip-path:polygon(0 0,100% 0,97% 100%,0 100%)}
.lps-why-list{display:flex;align-items:stretch}
.lps-why-list li{flex:none;display:flex;flex-direction:column;align-items:center;text-align:center;font-weight:800;text-transform:uppercase;color:#111}
.lps-why-list li+li{border-left:1.3px solid var(--lps-o)}
.lps-why-ic{color:var(--lps-o)}
.lps-why-list li b{display:block;font-weight:inherit}

/* quote (the template's own form, re-arranged) */
html.lps-on .lps-quote{background:#f8f8f7;padding:0!important;margin:0!important;color:var(--lps-ink);font-family:var(--lps-f)}
.lps-quote::before,.lps-quote::after{display:none!important}
.lps-quote-bg{position:absolute;left:0;top:0;bottom:0;background:linear-gradient(100deg,color-mix(in srgb,var(--lps-o) 80%,#000) 0%,color-mix(in srgb,var(--lps-o) 90%,#000) 45%,var(--lps-o) 100%)}
.lps-quote-bg::after{content:"";position:absolute;inset:0;background:var(--lps-qimg) center/cover no-repeat;mix-blend-mode:multiply;opacity:.28;filter:grayscale(1) contrast(1.1)}
html.lps-on .lps-quote .wrap.quote-grid{position:relative;z-index:1;display:grid;margin:0 auto;max-width:none;padding:0;gap:0;align-items:start}
html.lps-on .lps-quote .quote-grid>div:first-child{color:#fff}
html.lps-on .lps-quote .quote-grid>div:first-child .eyebrow,html.lps-on .lps-quote .q-points,html.lps-on .lps-quote #quoteForm>h3,html.lps-on .lps-quote .q-fine{display:none!important}
html.lps-on .lps-quote .quote-grid>div:first-child h2{font-family:var(--lps-f);font-weight:800;text-transform:uppercase;color:#fff;letter-spacing:-.005em;margin:0}
html.lps-on .lps-quote .lead-sub{font-family:var(--lps-f);color:#fff;font-weight:500;margin:0;opacity:1}
html.lps-on .lps-quote .qcard{background:transparent!important;box-shadow:none!important;border:0!important;padding:0!important;border-radius:0!important;max-width:none!important}
html.lps-on .lps-quote #quoteForm{display:grid!important;align-items:start;margin:0;padding:0}
html.lps-on .lps-quote #quoteForm>.lp-hp{position:absolute!important;left:-9999px}
html.lps-on .lps-quote .lpq-paths{grid-column:1;grid-row:1;margin:0;padding:0;border:0;display:block;order:0}
html.lps-on .lps-quote .lpq-paths legend{float:left;font-weight:700;color:#111;text-transform:capitalize;margin:0;padding:0}
html.lps-on .lps-quote .lpq-seg{display:grid}
html.lps-on .lps-quote .lpq-seg label{min-height:0;padding:0;border:1px solid #c9c9c9;background:#fff;color:#1b1b1b;font-weight:500;gap:0}
html.lps-on .lps-quote .lpq-seg label:has(input:checked){background:var(--lps-o);border-color:var(--lps-o);color:#fff}
html.lps-on .lps-quote .lps-qmain{grid-column:1;grid-row:2;display:grid}
html.lps-on .lps-quote .lps-qmain>#quoteExtraFields,html.lps-on .lps-quote .lps-qmain>.form-row{display:contents!important}
html.lps-on .lps-quote .lps-qmain .ff{margin:0!important;min-width:0}
html.lps-on .lps-quote .lps-qmain .ff[hidden],html.lps-on .lps-quote .lps-qmain [data-qx-path][hidden]{display:none!important}
html.lps-on .lps-quote .lps-qmain>#quoteExtraFields{order:1}
html.lps-on .lps-quote .lps-qmain .form-row>.ff{order:2}
html.lps-on .lps-quote .lps-qmain>[data-qf]{order:3}
html.lps-on .lps-quote .lps-qmain label{display:block;font-family:var(--lps-f);font-weight:600;color:#111;text-transform:none;letter-spacing:0;margin:0}
html.lps-on .lps-quote .lp-qx-req,html.lps-on .lps-quote .lps-req{color:#111;margin-left:1px}
html.lps-on .lps-quote #quoteForm input:not([type=radio]):not([type=checkbox]):not([type=file]),html.lps-on .lps-quote #quoteForm select,html.lps-on .lps-quote #quoteForm textarea{
  width:100%;margin:0;border:1px solid #d2d2d2;background:#fff;color:#111;font-family:var(--lps-f);font-weight:500;box-shadow:none;outline:none;-webkit-appearance:none;appearance:none}
html.lps-on .lps-quote #quoteForm select{background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23111' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat}
html.lps-on .lps-quote #quoteForm select:invalid,html.lps-on .lps-quote #quoteForm select option[value=""]{color:#3a3a3a}
html.lps-on .lps-quote #quoteForm input::placeholder{color:#8a8a8a;opacity:1}
html.lps-on .lps-quote #quoteForm input:focus,html.lps-on .lps-quote #quoteForm select:focus{border-color:var(--lps-o);box-shadow:0 0 0 2px color-mix(in srgb,var(--lps-o) 20%,transparent)}
html.lps-on .lps-quote .lps-qside{grid-column:2;grid-row:1/span 2;display:flex;flex-direction:column}
html.lps-on .lps-quote .lps-qside>button{display:flex;align-items:center;justify-content:center;width:100%;margin:0!important;background:var(--lps-o)!important;color:#fff!important;font-family:var(--lps-f);font-weight:800;text-transform:uppercase;letter-spacing:0;border:0;box-shadow:none}
html.lps-on .lps-quote .lps-qside>button:hover{filter:brightness(1.08)}
/* upload box */
html.lps-on .lps-quote .lpf{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border:1.3px dashed #8f8f8f;background:rgba(255,255,255,.6);margin:0!important;cursor:pointer}
html.lps-on .lps-quote .lpf::before{content:"";display:block;background:currentColor;color:#111;-webkit-mask:var(--lps-cloud) center/contain no-repeat;mask:var(--lps-cloud) center/contain no-repeat;--lps-cloud:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M12 13v8'/%3E%3Cpath d='M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2'/%3E%3Cpath d='m8 17 4-4 4 4'/%3E%3C/svg%3E")}
html.lps-on .lps-quote .lpf>label:not(.lpf-add){font-weight:600!important;color:#111!important;text-transform:none!important}
html.lps-on .lps-quote .lpf .lpf-help{color:#555;font-weight:500}
html.lps-on .lps-quote .lpf .lpf-add{position:absolute!important;inset:0;opacity:0;border:0!important;padding:0!important;cursor:pointer}
html.lps-on .lps-quote .lpf .lpf-list{position:relative;z-index:1;width:100%;margin:4px 0 0;text-align:left}
html.lps-on .lps-quote .lpf .lpf-msg{position:relative;z-index:1}
html.lps-on .lps-quote .lpf.lps-drag{border-color:var(--lps-o);background:color-mix(in srgb,var(--lps-o) 7%,#fff)}
html.lps-on .lps-quote .q-success{position:relative;z-index:1}

/* testimonial */
.lps-testi{background:#232426 var(--lps-tex-d) center/512px repeat;color:#fff}
.lps-testi-img{position:absolute;right:0;top:0;height:100%;object-fit:cover}
.lps-testi-shade{position:absolute;inset:0;pointer-events:none}
.lps-testi-in{position:relative;z-index:1;display:flex;align-items:flex-start}
.lps-qm{color:var(--lps-o);flex:none}
.lps-testi blockquote{font-style:italic;font-weight:500;color:#fff}
.lps-testi figcaption{display:flex;align-items:center;justify-content:flex-end;color:#e2e2e2;font-weight:500}
.lps-stars{display:flex;color:var(--lps-o)}
.lps-stars svg{display:block}

/* footer */
.lps-ftr{color:#eee;background-color:#1b1c1e}
.lps-ftr-in{display:flex;align-items:flex-start}
.lps-ftr-logo{display:block;width:auto}
.lps-ftr-t{font-weight:800;text-transform:uppercase;color:#fff;text-decoration:underline;text-decoration-color:var(--lps-o);text-decoration-thickness:1.3px;text-underline-offset:.3em}
.lps-ftr-cols{display:flex}
.lps-ftr-cols a,.lps-ftr-contact a,.lps-ftr-contact span{color:#ececec;font-weight:500}
.lps-ftr a:hover{color:var(--lps-o)}
.lps-ftr-rule{display:block;background:var(--lps-o);flex:none}
.lps-ftr-contact li{display:flex;align-items:center}
.lps-ftr-contact .lps-ic{color:var(--lps-o)}
.lps-ftr-contact .lps-ftr-ph{font-weight:700;color:#fff}
.lps-ftr-social{display:flex;align-items:center;margin-left:auto}
.lps-ftr-social a{display:block;color:#fff}
.lps-ftr-social svg{display:block}
.lps-ftr-legal{color:#9a9a9a;font-size:12px}
'''

# ---------------- desktop (design grid) ----------------
DESK = r'''
@media (min-width:1200px){
.lps-w{width:{1024}}
/* top bar */
.lps-top-in{height:{28};padding:0 {53} 0 {51.3};font-size:{10.4};letter-spacing:.01em;word-spacing:.08em}
.lps-top-pin{width:{16};height:{16};margin-right:{6.2}}
.lps-top-phic{width:{16.8};height:{16.8};margin-right:{7.1}}
.lps-top-ph{font-size:{14.3}}
/* header */
.lps-hdr-in{height:{78};padding:0 {18} 0 {44}}
.lps-logo{height:{61};margin-top:{5}}
.lps-nav{margin-left:auto;margin-right:{15.5}}
.lps-nav>ul{gap:{14}}
.lps-nav>ul>li>a{font-size:{8.7};height:{78};padding-bottom:{9}}
.lps-nav>ul>li.lps-here>a::after{bottom:{31};height:{2}}
.lps-chev{width:{9};height:{9};margin:0 {-1.5} 0 {1.75}}
.lps-sub{left:{-12};min-width:{150}}
.lps-sub a{font-size:{9};padding:{6} {12}}
.lps-hdr-cta{margin-bottom:{6};height:{32};padding:0 {11.8} 0 {15.5};font-size:{9.9};border-radius:{3};box-shadow:0 {1} {3} rgba(0,0,0,.18)}
.lps-hdr-cta .lps-arr{width:{17.6};height:{17.6};margin-left:{3.6}}
/* hero */
.lps-hero{height:{254}}
.lps-hero-img{width:{644};right:max(0px,calc(50% - {512}));clip-path:polygon({98} 0,100% 0,100% 100%,0 100%)}
.lps-hero-shade{top:0;bottom:0;right:max(0px,calc(50% - {512}));width:{644};background:linear-gradient(97deg,rgba(42,43,44,1) 0%,rgba(42,43,44,.85) 6%,rgba(42,43,44,.45) 13%,rgba(42,43,44,.12) 20%,rgba(42,43,44,0) 26%)}
.lps-hero-s1{top:0;left:calc(50% - {512});width:{1024};height:100%;background:var(--lps-o);clip-path:polygon({460} 0,{478} 0,{437} {124},{419} {124});-webkit-mask:linear-gradient(180deg,#000 40%,transparent 50%);mask:linear-gradient(180deg,#000 40%,transparent 50%)}
.lps-hero-s2{top:0;left:calc(50% - {512});width:{1024};height:100%;background:linear-gradient(90deg,var(--lps-o) 0,var(--lps-o) 50%,#2b2c2d 50%) ;clip-path:polygon({1034} 0,{1124} 0,{1124} {254},{935} {254})}
.lps-hero-s2{background:none}
.lps-hero-s2::before,.lps-hero-s2::after{content:"";position:absolute;inset:0}
.lps-hero-s2::before{background:var(--lps-o);clip-path:polygon({1034} 0,{1079} 0,{980} {254},{935} {254})}
.lps-hero-s2::after{background:#2c2d2e;clip-path:polygon({1079} 0,{1124} 0,{1124} {254},{980} {254})}
.lps-hero-in{padding:{25} 0 0 {55.5}}
.lps-hero-eb{font-size:{11.6};line-height:{16};color:#fff}
.lps-hero-eb::after{width:{66};margin-left:{8.5}}
.lps-hero-h{font-size:{35};line-height:{39};margin-top:{12.9}}
.lps-hero-sub{font-size:{12.3};line-height:{16};margin-top:{4.7};max-width:{335};font-weight:500}
.lps-hero-btns{gap:{11};margin-top:{17.4}}
.lps-hero-btns .lps-btn{height:{34.5};font-size:{11};border-radius:{3.5}}
.lps-hero-btns .lps-btn:not(.lps-btn-ghost){padding:0 {14} 0 {19}}
.lps-hero-btns .lps-btn .lps-arr{width:{19.2};height:{19.2};margin-left:{7.3}}
.lps-hero-btns .lps-btn-ghost{padding:0 {24};min-width:{161};box-shadow:inset 0 0 0 {1.3} #fff}
/* slogan */
.lps-slogan-in{height:{39}}
.lps-slogan p{font-size:{18.6};letter-spacing:.058em;line-height:1;padding:0 {34}}
.lps-rule{width:{80}}
/* services */
.lps-svc{height:{243}}
.lps-svc .lps-w{padding:0 {29} 0 {31}}
.lps-svc .lps-eb{font-size:{12.4};line-height:{14};padding-top:{9.5};margin-left:{24.5}}
.lps-svc .lps-eb::after{width:{57};margin-left:{8.5}}
.lps-svc .lps-h2{font-size:{24.25};line-height:{28};margin:{-1.2} 0 0 {24.5}}
.lps-svc .lps-h2 em{font-size:{22.6}}
.lps-svc-grid{column-gap:{10.7};margin-top:{9.3}}
.lps-card{height:{162};border-radius:{4}}
.lps-card-img{height:{91}}
.lps-card-body{padding:{6.75} {12} 0 {13.75}}
.lps-card-ic{width:{31};height:{31};margin-top:{1.5}}
.lps-card-txt{margin-left:{26.25};margin-top:{-0.5};max-width:{141}}
.lps-card-t{font-size:{12.4};line-height:{14.5}}
.lps-card-p{font-size:{9};line-height:{11.5};margin-top:{4}}
.lps-card-body>.lps-arr{width:{17};height:{17};right:{7};top:{13.5}}
/* commercial */
.lps-com{height:{186}}
.lps-com-photo img{width:{560};left:calc(50% - {512});clip-path:polygon(0 0,{526} 0,{455} 100%,0 100%)}
.lps-com-panel{left:calc(50% - {512});width:calc(50% + {512});background:none}
.lps-com-panel::before{content:"";position:absolute;inset:0;background:#2b2c2d var(--lps-tex-d) center/512px repeat;clip-path:polygon({541} 0,100% 0,100% 100%,{470} 100%)}
.lps-com-stripe{clip-path:polygon({525} 0,{542} 0,{471} 100%,{454} 100%)}
.lps-com-in{padding:{11.5} 0 0 {590.5}}
.lps-com .lps-eb{font-size:{11.65};line-height:{13}}
.lps-com-h{font-size:{27.7};line-height:{26.5};margin-top:{5.75}}
.lps-com-p{font-size:{11.3};line-height:{14.5};max-width:{336};margin-top:{2.25}}
.lps-com-list{grid-template-columns:{213} {213};grid-template-rows:repeat(var(--rows,3),{13});row-gap:{4.75};margin-top:{7.25}}
.lps-com-list li{font-size:{10.15};line-height:{13};white-space:nowrap}
.lps-tick{width:{21};height:{21};margin:0 {6.9} 0 {-3.5}}
/* finishes */
.lps-fin{height:{179}}
.lps-fin .lps-w{padding:0 {46.5} 0 {49}}
.lps-fin-head{padding-left:{7.5}}
.lps-fin .lps-eb{font-size:{12.1};line-height:{14};padding-top:{10.5}}
.lps-fin .lps-eb::after{width:{16};margin-left:{6.5}}
.lps-fin .lps-h2{font-size:{19.75};line-height:{22};margin-top:{1}}
.lps-fin-p{font-size:{10.4};line-height:{13};margin-top:{2.5}}
.lps-fin .lps-btn-line{height:{27.5};padding:0 {11} 0 {16};font-size:{9.65};border-radius:{3};margin-top:{26}}
.lps-fin .lps-btn-line .lps-arr{width:{14.4};height:{14.4};margin-left:{5.6}}
.lps-fin-grid{column-gap:{9.7};margin-top:{7.5}}
.lps-tile{height:{93};border-radius:{4}}
.lps-tile-bar{height:{26};padding-left:{28.5}}
.lps-tile-flag{width:{14};clip-path:polygon(0 0,100% 0,{6} 100%,0 100%);overflow:visible}
.lps-tile-flag::before{width:{12};height:{22};left:{6};clip-path:polygon({6} 0,{12} 0,{6} 100%,0 100%)}
.lps-tile-t{font-size:{9.9}}
/* projects */
.lps-proj{height:{150}}
.lps-proj-in{padding-left:{55}}
.lps-proj-intro{width:{205.5};flex:none}
.lps-proj .lps-eb{font-size:{10.65};line-height:{12};padding-top:{9}}
.lps-proj .lps-eb::after{width:{24};margin-left:{5}}
.lps-proj-h{font-size:{18.55};line-height:{19.5};margin-top:{4.65}}
.lps-proj-p{font-size:{10.05};line-height:{12};margin-top:{4.5};max-width:{142}}
.lps-proj .lps-btn{height:{26};padding:0 {11.2} 0 {16};font-size:{10.2};border-radius:{3};margin-top:{7}}
.lps-proj .lps-btn .lps-arr{width:{16};height:{16};margin-left:{5.3}}
.lps-car{width:{727};margin-top:{10}}
.lps-car-track{grid-auto-columns:{222.5};column-gap:{9.5};width:{686.5};margin-left:{25}}
.lps-car-item{height:{117};border-radius:{1}}
.lps-car-btn{width:{23};height:{23};top:{47}}
.lps-car-btn svg{width:{12};height:{12}}
.lps-car-prev{left:0}
.lps-car-next{left:{704}}
.lps-car-dots{left:0;right:0;top:{126.5};gap:{6.5};padding-left:{5}}
.lps-car-dots button{width:{8};height:{8}}
/* why */
.lps-why{height:{77}}
.lps-why-in{padding-left:{59}}
.lps-why-h{font-size:{18.8};line-height:{18.25};padding-top:{13.5}}
.lps-why-h::after{width:{89};height:{2.6};top:{55.2}}
.lps-why-list{margin-left:{49}}
.lps-why-list li{font-size:{10.15};line-height:{12.5};padding-top:{11};letter-spacing:.01em}
.lps-why-list li+li{margin-left:{41.5};padding-left:{42.5}}
.lps-why-list li{height:{45};margin-top:{14};padding-top:0}
.lps-why-ic{width:{23};height:{23};margin:{-5} 0 {3.5}}
/* quote */
.lps-quote{min-height:{144}}
.lps-quote-bg{width:calc(50% - {162});clip-path:polygon(0 0,100% 0,calc(100% - {55}) 100%,0 100%)}
html.lps-on .lps-quote .wrap.quote-grid{width:{1024};grid-template-columns:{297.5} {623};padding:0 0 {16} {56.5}}
html.lps-on .lps-quote .quote-grid>div:first-child h2{font-size:{24};line-height:{25};padding-top:{23.2};max-width:{250}}
html.lps-on .lps-quote .lead-sub{font-size:{11.9};line-height:{15};margin-top:{8.9}!important;max-width:{212}}
html.lps-on .lps-quote #quoteForm{grid-template-columns:{458} {156};column-gap:{9};padding-top:{10}}
html.lps-on .lps-quote .lpq-paths legend{width:{89};padding-left:{11.5};font-size:{8.5};line-height:{10}}
html.lps-on .lps-quote .lpq-seg{grid-template-columns:{108.5} {106.5};column-gap:{12};padding-top:{5}}
html.lps-on .lps-quote .lpq-seg label{height:{21};border-radius:{4};font-size:{8}}
html.lps-on .lps-quote .lpq-seg svg{width:{13};height:{13};margin-right:{5}}
html.lps-on .lps-quote .lps-qmain{grid-template-columns:{148} {150} {124};column-gap:{18};row-gap:{8.5};margin-top:{3.5}}
html.lps-on .lps-quote .lps-qmain label{font-size:{8.4};line-height:{10};margin-bottom:{2}}
html.lps-on .lps-quote #quoteForm input:not([type=radio]):not([type=checkbox]):not([type=file]),html.lps-on .lps-quote #quoteForm select{height:{20.5};padding:0 {7.5};font-size:{8.5};border-radius:{3}}
html.lps-on .lps-quote #quoteForm select{padding-right:{20};background-size:{9};background-position:right {7} center}
html.lps-on .lps-quote .lpf{height:{68.5};margin-top:{13.5}!important;border-radius:{4};padding:{6} {10}}
html.lps-on .lps-quote .lpf::before{width:{28.8};height:{28.8};margin:{-6} 0 {-1}}
html.lps-on .lps-quote .lpf>label:not(.lpf-add){font-size:{9}!important;line-height:{11}!important;max-width:{100};margin:0!important}
html.lps-on .lps-quote .lpf .lpf-help{font-size:{7.4};line-height:{10};margin:{1} 0 0}
html.lps-on .lps-quote .lpf .lpf-list li{font-size:{8};padding:{2} {5}}
html.lps-on .lps-quote .lps-qside>button{height:{27.5};margin-top:{8.5}!important;font-size:{10.5};border-radius:{3};padding:0}
html.lps-on .lps-quote .lps-qside>button .lps-arr{width:{17.6};height:{17.6};margin-left:{7.6}}
/* testimonial */
.lps-testi{height:{77}}
.lps-testi-img{width:{560};right:max(0px,calc(50% - {512}))}
.lps-testi-shade{left:calc(50% - {512});width:{1024};background:linear-gradient(90deg,rgba(35,36,38,1) 0,rgba(35,36,38,1) {470},rgba(35,36,38,.85) {540},rgba(35,36,38,.25) {640},rgba(35,36,38,0) {720})}
.lps-testi-in{padding:{13} 0 0 {68}}
.lps-qm{width:{26};height:{20.8}}
.lps-testi figure{margin-left:{24.5};max-width:{352}}
.lps-testi blockquote{font-size:{11.85};line-height:{15.2};margin-top:{-3.6}}
.lps-testi figcaption{font-size:{9.9};margin-top:{1.9};gap:{11.5};padding-right:{12}}
.lps-stars svg{width:{14};height:{14}}
/* footer */
.lps-ftr-in{height:{80};padding:0 {54} 0 {55}}
.lps-ftr-brand{margin-top:{16}}
.lps-ftr-logo{height:{40}}
.lps-ftr-links{margin-left:auto;margin-left:0;position:absolute;left:{328};top:{8.5}}
.lps-ftr-t{font-size:{8.25};line-height:{12}}
.lps-ftr-cols{gap:0;margin-top:{3.5}}
.lps-ftr-cols ul{width:{93}}
.lps-ftr-cols ul+ul+ul{width:auto;margin-left:{19.5}}
.lps-ftr-cols li{font-size:{8.2};line-height:{14}}
.lps-ftr-rule{position:absolute;left:{606};top:{16};width:{1.3};height:{48}}
.lps-ftr-contact{position:absolute;left:{652};top:{8.5}}
.lps-ftr-contact ul{margin-top:{2.5}}
.lps-ftr-contact li{font-size:{8.5};line-height:{15.5}}
.lps-ftr-contact .lps-ic{width:{13};height:{13};margin-right:{10}}
.lps-ftr-contact .lps-ftr-ph{font-size:{9}}
.lps-ftr-social{position:absolute;right:{54};top:{24};gap:{18}}
.lps-ftr-social svg{width:{22};height:{22}}
.lps-ftr-legal{display:none}
}
'''

# ---------------- tablet + phone ----------------
SMALL = r'''
@media (max-width:1199px){
html.lps-on .lps-w,html.lps-on .lps-quote .wrap.quote-grid{width:100%;max-width:1100px;padding-left:24px;padding-right:24px}
.lps-top-in{height:36px;font-size:13px}
.lps-top-pin,.lps-top-phic{width:16px;height:16px;margin-right:6px}
.lps-top-ph{font-size:15px}
.lps-hdr{position:sticky;top:0;box-shadow:0 1px 0 #e6e6e6}
.lps-hdr-in{height:72px;gap:12px}
.lps-logo{height:50px;max-width:62vw;object-fit:contain;object-position:left center}
.lps-nav{position:absolute;left:0;right:0;top:100%;background:#fff;box-shadow:0 18px 30px rgba(0,0,0,.18);border-top:3px solid var(--lps-o);display:none;max-height:calc(100vh - 110px);overflow:auto}
.lps-open .lps-nav{display:block}
.lps-nav>ul{flex-direction:column;align-items:stretch;padding:6px 0}
.lps-nav>ul>li>a{padding:13px 24px;font-size:16px;justify-content:space-between;border-bottom:1px solid #f0eeec}
.lps-nav>ul>li.lps-here>a::after{display:none}
.lps-chev{width:18px;height:18px}
.lps-sub{position:static;opacity:1;visibility:visible;transform:none;box-shadow:none;border:0;padding:0 0 6px;display:none;min-width:0;background:#faf9f8}
.lps-has-sub.lps-sub-open>.lps-sub{display:block}
.lps-sub a{padding:11px 36px;font-size:15px}
.lps-hdr-cta{margin-left:auto;height:42px;padding:0 14px 0 16px;font-size:13px;border-radius:4px}
.lps-hdr-cta .lps-arr{width:18px;height:18px;margin-left:6px}
.lps-hdr-call{display:flex;align-items:center;justify-content:center;width:42px;height:42px;border-radius:4px;background:#1a1b1c;color:#fff}
.lps-hdr-call .lps-ic{width:20px;height:20px}
.lps-burger{display:flex;flex-direction:column;justify-content:center;gap:5px;width:42px;height:42px;padding:0 10px;border:1.5px solid #ddd;border-radius:4px;background:#fff;cursor:pointer}
.lps-burger span{display:block;height:2px;background:#151515;border-radius:2px;transition:transform .2s,opacity .2s}
.lps-open .lps-burger span:nth-child(1){transform:translateY(7px) rotate(45deg)}
.lps-open .lps-burger span:nth-child(2){opacity:0}
.lps-open .lps-burger span:nth-child(3){transform:translateY(-7px) rotate(-45deg)}
/* hero */
.lps-hero{min-height:540px;display:flex;align-items:flex-end}
.lps-hero-img{width:100%;height:100%;left:0}
.lps-hero-shade{inset:0;background:linear-gradient(180deg,rgba(32,33,34,.25) 0%,rgba(32,33,34,.55) 40%,rgba(32,33,34,.94) 78%)}
.lps-hero-s1{left:0;top:0;width:18px;height:100%;background:var(--lps-o);clip-path:polygon(0 0,100% 0,0 70%);opacity:.95}
.lps-hero-s2{display:none}
.lps-hero-in{padding-top:120px;padding-bottom:40px}
.lps-hero-eb{font-size:13px;line-height:1.3}
.lps-hero-eb::after{width:48px;margin-left:10px}
.lps-hero-h{font-size:clamp(32px,6.4vw,56px);line-height:1.08;margin-top:14px}
.lps-hero-sub{font-size:17px;line-height:1.5;margin-top:14px;max-width:560px}
.lps-hero-btns{gap:12px;margin-top:24px}
.lps-hero-btns .lps-btn{height:52px;padding:0 22px;font-size:14px;border-radius:4px}
.lps-hero-btns .lps-btn .lps-arr{width:20px;height:20px;margin-left:8px}
.lps-hero-btns .lps-btn-ghost{box-shadow:inset 0 0 0 1.5px #fff}
/* slogan */
.lps-slogan-in{padding-top:16px;padding-bottom:16px}
.lps-slogan p{font-size:clamp(16px,2.6vw,24px);line-height:1.25;padding:0 18px}
.lps-rule{width:clamp(24px,8vw,80px)}
/* services */
.lps-svc{padding:48px 0 52px}
.lps-svc .lps-eb,.lps-fin .lps-eb,.lps-proj .lps-eb{font-size:13px;line-height:1.2}
.lps-eb-line::after{width:48px;margin-left:10px}
.lps-svc .lps-h2,.lps-fin .lps-h2{font-size:clamp(27px,4.4vw,38px);line-height:1.12;margin-top:10px}
.lps-svc-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:28px}
.lps-card{border-radius:6px}
.lps-card-img{aspect-ratio:16/9}
.lps-card-body{padding:18px 48px 20px 18px}
.lps-card-ic{width:40px;height:40px}
.lps-card-txt{margin-left:16px}
.lps-card-t{font-size:16px;line-height:1.2;width:auto}
.lps-card-p{font-size:14.5px;line-height:1.45;margin-top:6px}
.lps-card-body>.lps-arr{width:22px;height:22px;right:16px;top:20px}
/* commercial */
.lps-com{display:flex;flex-direction:column}
.lps-com-photo{position:relative;height:300px}
.lps-com-photo img{width:100%}
.lps-com-panel{position:relative}
.lps-com-stripe{bottom:auto;height:8px}
.lps-com-in{padding:40px 24px 44px;max-width:1100px;margin:0 auto}
.lps-com .lps-eb{font-size:13px}
.lps-com-h{font-size:clamp(28px,4.6vw,40px);line-height:1.05;margin-top:12px}
.lps-com-p{font-size:16px;line-height:1.55;margin-top:14px;max-width:640px}
.lps-com-list{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 24px;margin-top:20px}
.lps-com-list li{font-size:15.5px;line-height:1.35}
.lps-tick{width:20px;height:20px;margin-right:10px}
/* finishes */
.lps-fin{padding:48px 0 52px}
.lps-fin-head{flex-wrap:wrap;gap:18px}
.lps-fin-p{font-size:16px;line-height:1.5;margin-top:10px}
.lps-fin .lps-btn-line{height:46px;padding:0 16px 0 18px;font-size:13px;border-radius:4px}
.lps-fin .lps-btn-line .lps-arr{width:18px;height:18px;margin-left:8px}
.lps-fin-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-top:26px}
.lps-tile{aspect-ratio:4/3;border-radius:6px}
.lps-tile-bar{height:46px;padding-left:34px}
.lps-tile-flag{width:20px;clip-path:polygon(0 0,100% 0,8px 100%,0 100%)}
.lps-tile-flag::before{display:none}
.lps-tile-t{font-size:14px}
/* projects */
.lps-proj{padding:48px 0 44px}
.lps-proj-in{flex-direction:column}
.lps-proj-h{font-size:clamp(27px,4.4vw,38px);line-height:1.08;margin-top:10px}
.lps-proj-p{font-size:16px;line-height:1.5;margin-top:12px;max-width:520px}
.lps-proj .lps-btn{height:46px;padding:0 16px 0 18px;font-size:13px;border-radius:4px;margin-top:18px}
.lps-proj .lps-btn .lps-arr{width:18px;height:18px;margin-left:8px}
.lps-car{margin-top:26px;padding-bottom:30px}
.lps-car-track{grid-auto-columns:calc((100% - 14px)/2);column-gap:14px}
.lps-car-item{aspect-ratio:4/3;border-radius:4px}
.lps-car-btn{width:40px;height:40px;top:calc(50% - 35px)}
.lps-car-btn svg{width:18px;height:18px}
.lps-car-prev{left:-10px}
.lps-car-next{right:-10px}
.lps-car-dots{left:0;right:0;bottom:0;gap:10px}
.lps-car-dots button{width:10px;height:10px}
/* why */
.lps-why{padding:40px 0}
.lps-why-in{flex-direction:column}
.lps-why-h{font-size:clamp(26px,4vw,34px);line-height:1.08;padding-bottom:16px}
.lps-why-h::after{width:90px;height:3px;bottom:0}
.lps-why-list{flex-wrap:wrap;width:100%;margin-top:26px;gap:22px 0}
.lps-why-list li{flex:1 1 33%;font-size:13.5px;line-height:1.3;padding:0 12px}
.lps-why-list li+li{border-left:0}
.lps-why-ic{width:30px;height:30px;margin-bottom:8px}
/* quote */
.lps-quote{padding:0 0 36px!important}
.lps-quote-bg{right:0;width:auto;height:300px;bottom:auto;clip-path:polygon(0 0,100% 0,100% 82%,0 100%)}
html.lps-on .lps-quote .wrap.quote-grid{grid-template-columns:minmax(0,1fr);padding-top:44px}
html.lps-on .lps-quote .quote-grid>div:first-child{padding-bottom:70px}
html.lps-on .lps-quote .quote-grid>div:first-child h2{font-size:clamp(27px,4.4vw,38px);line-height:1.08}
html.lps-on .lps-quote .lead-sub{font-size:16.5px;line-height:1.5;margin-top:12px!important;max-width:520px}
html.lps-on .lps-quote .qcard{background:#fff!important;padding:22px!important;border-radius:6px!important;box-shadow:0 10px 30px rgba(0,0,0,.12)!important;margin-top:-10px}
html.lps-on .lps-quote #quoteForm{grid-template-columns:minmax(0,1fr) 240px;gap:16px 18px}
html.lps-on .lps-quote .lpq-paths legend{float:none;font-size:14px;margin-bottom:8px}
html.lps-on .lps-quote .lpq-seg{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
html.lps-on .lps-quote .lpq-seg label{height:46px;border-radius:5px;font-size:15px}
html.lps-on .lps-quote .lpq-seg svg{width:18px;height:18px;margin-right:8px}
html.lps-on .lps-quote .lps-qmain{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 16px}
html.lps-on .lps-quote .lps-qmain label{font-size:14px;line-height:1.3;margin-bottom:6px}
html.lps-on .lps-quote #quoteForm input:not([type=radio]):not([type=checkbox]):not([type=file]),html.lps-on .lps-quote #quoteForm select{height:46px;padding:0 12px;font-size:16px;border-radius:5px}
html.lps-on .lps-quote #quoteForm select{padding-right:36px;background-size:16px;background-position:right 12px center}
html.lps-on .lps-quote .lpf{min-height:150px;border-radius:6px;padding:14px}
html.lps-on .lps-quote .lpf::before{width:36px;height:36px;margin-bottom:6px}
html.lps-on .lps-quote .lpf>label:not(.lpf-add){font-size:15px!important;line-height:1.3!important}
html.lps-on .lps-quote .lpf .lpf-help{font-size:13px;margin-top:4px}
html.lps-on .lps-quote .lps-qside{gap:12px}
html.lps-on .lps-quote .lps-qside>button{height:52px;font-size:15px;border-radius:5px;margin-top:auto!important}
html.lps-on .lps-quote .lps-qside>button .lps-arr{width:20px;height:20px;margin-left:10px}
/* testimonial */
.lps-testi{padding:44px 0}
.lps-testi-img{width:100%;left:0}
.lps-testi-shade{background:rgba(32,33,35,.84)}
.lps-qm{width:44px;height:35px;margin-right:18px}
.lps-testi blockquote{font-size:clamp(17px,2.4vw,21px);line-height:1.5}
.lps-testi figcaption{justify-content:flex-start;font-size:15px;margin-top:12px;gap:10px}
.lps-stars svg{width:18px;height:18px}
/* footer */
.lps-ftr{padding:40px 0 28px}
.lps-ftr-in{flex-wrap:wrap;gap:30px 40px}
.lps-ftr-logo{height:46px}
.lps-ftr-brand{flex:1 0 100%}
.lps-ftr-t{font-size:13px}
.lps-ftr-cols{gap:0 36px;margin-top:10px}
.lps-ftr-cols li,.lps-ftr-contact li{font-size:15px;line-height:2}
.lps-ftr-rule{display:none}
.lps-ftr-contact ul{margin-top:8px}
.lps-ftr-contact .lps-ic{width:18px;height:18px;margin-right:12px}
.lps-ftr-social{gap:18px;margin-left:0;align-self:flex-end}
.lps-ftr-social svg{width:26px;height:26px}
.lps-ftr-legal{display:none}
}
@media (max-width:700px){
html.lps-on .lps-w,html.lps-on .lps-quote .wrap.quote-grid{padding-left:max(18px,env(safe-area-inset-left));padding-right:max(18px,env(safe-area-inset-right))}
.lps-top-in{font-size:12px;height:34px}
.lps-top-area span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:46vw}
.lps-top-ph{font-size:14px}
.lps-hdr-in{height:64px;gap:8px}
.lps-logo{height:40px;max-width:46vw}
.lps-hdr-cta{display:none}
.lps-hdr-call{margin-left:auto}
.lps-hero{min-height:560px}
.lps-hero-in{padding-top:110px;padding-bottom:34px}
.lps-hero-eb{font-size:12px}
.lps-hero-eb::after{width:28px}
.lps-hero-sub{font-size:16px}
.lps-hero-btns .lps-btn{flex:1 1 100%;height:52px}
.lps-svc-grid,.lps-fin-grid{grid-template-columns:minmax(0,1fr)}
.lps-fin-head .lps-btn-line{order:3}
.lps-com-photo{height:220px}
.lps-com-list{grid-template-columns:minmax(0,1fr)}
.lps-car-track{grid-auto-columns:86%}
.lps-car-prev{left:-6px}.lps-car-next{right:-6px}
.lps-why-list li{flex:1 1 50%}
html.lps-on .lps-quote #quoteForm{grid-template-columns:minmax(0,1fr)}
html.lps-on .lps-quote .lps-qmain{grid-template-columns:minmax(0,1fr)}
html.lps-on .lps-quote .lps-qside{grid-column:1;grid-row:auto}
html.lps-on .lps-quote .lpf{min-height:120px}
html.lps-on .lps-quote .qcard{padding:18px!important}
.lps-testi-in{flex-direction:column}
.lps-qm{margin:0 0 14px}
.lps-ftr-in{flex-direction:column}
.lps-ftr-cols{flex-wrap:wrap}
}
'''


# ---------------- inner pages (service + projects) ----------------
PAGES_BASE = r'''
/* inner-page hero */
.lps-ph{background:#2a2b2c var(--lps-tex-d) center/512px repeat;color:#fff}
.lps-ph-img{position:absolute;top:0;right:0;height:100%;object-fit:cover}
.lps-ph-shade,.lps-ph-s1,.lps-ph-s2{position:absolute;pointer-events:none}
.lps-ph-in{position:relative;z-index:2}
.lps-crumb{display:flex;align-items:center;color:#e9e9e9;font-weight:500}
.lps-crumb a:hover{color:var(--lps-o)}
.lps-ph-eb{color:var(--lps-o)}
.lps-ph--projects .lps-ph-eb{color:#fff}
.lps-ph-h{font-weight:800;text-transform:uppercase;letter-spacing:-.005em}
.lps-ph-h span{display:block}
.lps-ph-sub{font-weight:500}
.lps-ph-btns{display:flex;flex-wrap:wrap}
/* service cards */
.lps-sc-h{font-weight:800;color:#111;letter-spacing:-.012em}
.lps-sc-p{color:#1f1f1f;font-weight:500}
.lps-sc-grid{display:grid;grid-template-columns:repeat(var(--n,6),minmax(0,1fr))}
.lps-scard{display:flex;flex-direction:column;background:#fff;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08),0 6px 16px rgba(0,0,0,.08);transition:transform .2s,box-shadow .2s}
.lps-scard:hover{transform:translateY(-3px);box-shadow:0 2px 4px rgba(0,0,0,.08),0 14px 30px rgba(0,0,0,.14)}
.lps-scard-img{display:flex;align-items:center;justify-content:center;overflow:hidden;background:#cfcfcf;flex:none}
.lps-scard-img img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.lps-scard:hover .lps-scard-img img{transform:scale(1.04)}
.lps-scard-big{color:var(--lps-o);opacity:.9}
.lps-scard-img.lps-scard-noimg{background:#2a2b2c var(--lps-tex-d) center/512px repeat}
.lps-scard-body{position:relative;display:flex;flex-direction:column;flex:1}
.lps-scard-ic{color:var(--lps-o)}
.lps-scard-t{font-weight:800;color:#111;letter-spacing:-.005em}
.lps-scard-p{color:#2b2b2b;font-weight:500}
.lps-go{position:absolute;display:flex;align-items:center;justify-content:center;border-radius:50%;background:var(--lps-o);color:#fff}
.lps-go svg{display:block}
/* finishes strip */
.lps-fs{color:#fff}
.lps-fs-in{position:relative;height:100%}
.lps-fs-intro{position:relative;z-index:3}
.lps-fs .lps-eb{color:var(--lps-o)}
.lps-fs-h{font-weight:800;text-transform:uppercase;color:#fff;letter-spacing:-.005em}
.lps-fs-p{color:#e8e8e8;font-weight:500}
.lps-btn-dark{background:transparent!important;color:#fff!important}
.lps-btn-dark .lps-arr{color:var(--lps-o)}
.lps-btn-dark:hover{background:rgba(255,255,255,.08)!important}
.lps-fst{position:absolute;top:0;bottom:0;display:block;overflow:hidden;color:#fff}
.lps-fst img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .4s}
.lps-fst:hover img{transform:scale(1.05)}
.lps-fst-bar,.lps-fst-flag{position:absolute;left:0;right:0;bottom:0}
.lps-fst-bar{background:rgba(24,24,25,.8)}
.lps-fst-flag{top:0;background:var(--lps-o)}
.lps-fst-t{position:absolute;font-weight:800;text-transform:uppercase;letter-spacing:.01em}
/* page why row + projects carousel variants share the homepage styles */
/* article */
.lps-art-in{display:grid;align-items:start}
.lps-art-rule{display:block;background:var(--lps-o)}
.lps-art-h{font-weight:800;color:#111;letter-spacing:-.015em}
.lps-art-lead{display:flex;align-items:flex-start}
.lps-art-lead img{flex:none;object-fit:cover}
.lps-art-lt p,.lps-art-r p,.lps-art-r li{color:#1b1b1b;font-weight:500}
.lps-art-r{position:relative}
.lps-art-r::before{content:"";position:absolute;top:0;bottom:0;background:#9a9a9a}
.lps-art-r h2{display:flex;align-items:center;font-weight:800;color:#111;letter-spacing:-.01em}
.lps-dash{display:block;flex:none;background:var(--lps-o)}
.lps-art-r ul{list-style:none}
.lps-art-r li{position:relative}
.lps-art-r li::before{content:"";position:absolute;left:0;border-radius:50%;background:var(--lps-o)}
.lps-art a{color:var(--lps-o);font-weight:700}
.lps-art a.lps-tel{font-weight:800}
.lps-art a:hover{text-decoration:underline}
/* quote as one row (service pages) */
html.lps-on .lps-quote-row .lpq-paths,html.lps-on .lps-quote-row .lpf{display:none!important}
/* projects page */
.lps-pj-tabs{display:flex;justify-content:center;flex-wrap:wrap}
.lps-pj-tabs button{display:flex;align-items:center;background:#fff;border:1px solid #cfcfcf;color:#151515;font-family:var(--lps-f);font-weight:600;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.05);transition:background .15s,color .15s,border-color .15s}
.lps-pj-tabs button:hover{border-color:var(--lps-o)}
.lps-pj-tabs button[aria-selected="true"]{background:var(--lps-o);border-color:var(--lps-o);color:#fff}
.lps-pj-tic{color:var(--lps-o)}
.lps-pj-tabs button[aria-selected="true"] .lps-pj-tic{color:#fff}
.lps-pj-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
.lps-pcard{display:flex;flex-direction:column;background:#fff;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,.08),0 6px 16px rgba(0,0,0,.08)}
.lps-pcard[hidden]{display:none}
.lps-pcard-img{display:block;overflow:hidden;background:#cfcfcf;flex:none}
.lps-pcard-img img{width:100%;height:100%;object-fit:cover;transition:transform .4s}
.lps-pcard:hover .lps-pcard-img img{transform:scale(1.04)}
.lps-pcard-body{position:relative;display:flex;flex-direction:column;flex:1}
.lps-pcard-t{font-weight:800;color:#111;letter-spacing:-.01em;margin:0}
.lps-pcard-tags{display:flex;flex-wrap:wrap}
.lps-tag{display:inline-flex;align-items:center;font-weight:700;text-transform:uppercase;background:#ececec;border:1px solid #cfcfcf;color:#2a2a2a;white-space:nowrap}
.lps-tag-o{background:#fff;border-color:var(--lps-o);color:var(--lps-o)}
.lps-pcard-p{color:#262626;font-weight:500}
.lps-pcard-go{position:absolute}
.lps-pcard-go .lps-go{position:static}
.lps-pj-more-wrap{display:flex;justify-content:center}
.lps-pj-more-wrap[hidden]{display:none}
.lps-pj-more{display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.7);border:1.5px solid var(--lps-o);color:#111;font-family:var(--lps-f);font-weight:800;text-transform:uppercase;cursor:pointer}
.lps-pj-more svg{color:var(--lps-o);display:block}
.lps-pj-more:hover{background:#fff}
/* call to action band */
.lps-cta{background:#c9c9c9;color:#fff}
.lps-cta-img{position:absolute;right:0;top:0;height:100%;object-fit:cover}
.lps-cta-bg{position:absolute;left:0;top:0;bottom:0;background:var(--lps-o) var(--lps-tex-l) center/512px;background-blend-mode:multiply}
.lps-cta-in{position:relative;z-index:1;display:grid;align-items:center}
.lps-cta-h{font-family:var(--lps-fx);font-weight:900;font-style:italic;text-transform:uppercase;color:#fff;letter-spacing:0}
.lps-cta-p{color:#fff;font-weight:500}
.lps-btn-white{background:#fff!important;color:color-mix(in srgb,var(--lps-o) 82%,#000)!important;justify-self:start;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.lps-btn-white .lps-arr{color:var(--lps-o)}
'''

PAGES_DESK = r'''
@media (min-width:1200px){
/* ===== service page (1122-unit grid: --v) ===== */
.lps-body--service .lps-w{width:{v:1122}}
.lps-ph--service{height:{v:228}}
.lps-ph--service .lps-ph-img{width:{v:670};right:max(0px,calc(50% - {v:561}));clip-path:polygon({v:95} 0,100% 0,100% 100%,{v:25} 100%)}
.lps-ph--service .lps-ph-shade{top:0;bottom:0;right:max(0px,calc(50% - {v:561}));width:{v:670};background:linear-gradient(97deg,rgba(42,43,44,.9) 0%,rgba(42,43,44,.35) 9%,rgba(42,43,44,0) 18%)}
.lps-ph--service .lps-ph-s1{top:0;left:calc(50% - {v:561});width:{v:1122};height:100%;background:var(--lps-o);clip-path:polygon({v:522} 0,{v:547} 0,{v:477} 100%,{v:452} 100%)}
.lps-ph-s2{top:0;left:calc(50% - {v:561});width:{v:1122};height:100%}
.lps-ph-s2::before,.lps-ph-s2::after{content:"";position:absolute;inset:0}
.lps-ph-s2::before{background:var(--lps-o);clip-path:polygon({v:1148} 0,{v:1182} 0,{v:1093} 100%,{v:1059} 100%)}
.lps-ph-s2::after{background:#2c2d2e;clip-path:polygon({v:1182} 0,{v:1240} 0,{v:1240} 100%,{v:1093} 100%)}
.lps-ph--service .lps-ph-in{padding:{v:15} 0 0 {v:62}}
.lps-crumb{font-size:{v:9.7};line-height:{v:14};gap:{v:6}}
.lps-ph--service .lps-ph-eb{font-size:{v:17};line-height:{v:18};margin-top:{v:8}}
.lps-ph--service .lps-ph-eb::after{width:{v:76};margin-left:{v:9}}
.lps-ph--service .lps-ph-h{font-size:{v:35.7};line-height:{v:32.5};margin-top:{v:3.75}}
.lps-ph--service .lps-ph-sub{font-size:{v:12.85};line-height:{v:15.5};margin-top:{v:5};max-width:{v:352}}
.lps-ph-btns{gap:{v:13};margin-top:{v:7.7}}
.lps-ph-btns .lps-btn{height:{v:30.5};font-size:{v:11};border-radius:{v:3}}
.lps-ph-btns .lps-btn:not(.lps-btn-ghost){padding:0 {v:13} 0 {v:16.5};min-width:{v:161}}
.lps-ph-btns .lps-btn .lps-arr{width:{v:19.2};height:{v:19.2};margin-left:{v:8.8}}
.lps-ph-btns .lps-btn-ghost{padding:0 {v:16};min-width:{v:191};box-shadow:inset 0 0 0 {v:1.3} #fff}
/* service cards */
.lps-sc{height:{v:295}}
.lps-sc .lps-w{padding:0 {v:46} 0 {v:45.5}}
.lps-sc .lps-eb{font-size:{v:11.8};line-height:{v:14};padding-top:{v:9};margin-left:{v:15}}
.lps-sc .lps-eb::after{width:{v:44};margin-left:{v:7}}
.lps-sc-h{font-size:{v:20.7};line-height:{v:24};margin:{v:-2.95} 0 0 {v:15}}
.lps-sc-p{font-size:{v:10.74};line-height:{v:13};margin:{v:2.55} 0 0 {v:15};max-width:{v:484}}
.lps-sc-grid{column-gap:{v:17};margin-top:{v:13.4}}
.lps-scard{height:{v:197};border-radius:{v:6}}
.lps-scard-img{height:{v:92.5}}
.lps-scard-big{width:{v:46};height:{v:46}}
.lps-scard-body{padding:{v:4.5} {v:10} 0 {v:14}}
.lps-scard-ic{width:{v:26};height:{v:26};margin-left:{v:-1}}
.lps-scard-t{font-size:{v:12.4};line-height:{v:11};margin-top:{v:2.5}}
.lps-scard-p{font-size:{v:9.84};line-height:{v:12};margin-top:{v:5};max-width:{v:122}}
.lps-scard .lps-go{width:{v:20};height:{v:20};right:{v:7};bottom:{v:5}}
.lps-scard .lps-go svg{width:{v:12};height:{v:12}}
/* finishes strip */
.lps-fs{height:{v:137}}
.lps-fs-intro{padding:{v:9} 0 0 {v:65};width:{v:300}}
.lps-fs .lps-eb{font-size:{v:11.75};line-height:{v:13}}
.lps-fs-h{font-size:{v:23.1};line-height:{v:17.5};margin-top:{v:0.45}}
.lps-fs-p{font-size:{v:10.34};line-height:{v:12.2};margin-top:{v:3.6};max-width:{v:220}}
.lps-fs .lps-btn-line{height:{v:22.5};padding:0 {v:11} 0 {v:15};font-size:{v:10.5};border-radius:{v:3};margin-top:{v:6.9};box-shadow:inset 0 0 0 {v:1.3} var(--lps-o)}
.lps-fs .lps-btn-line .lps-arr{width:{v:19.2};height:{v:19.2};margin-left:{v:5.3}}
.lps-fst{left:calc((var(--a) - 55) * var(--v));width:calc((var(--b) - var(--a) + 55) * var(--v));clip-path:polygon({v:56.5} 0,calc(100% - {v:1.5}) 0,calc(100% - {v:56.5}) 100%,{v:1.5} 100%)}
.lps-fst:first-of-type{-webkit-mask:linear-gradient(90deg,transparent 0,#000 {v:60});mask:linear-gradient(90deg,transparent 0,#000 {v:60})}
.lps-fs-in::after{content:"";position:absolute;top:0;bottom:0;left:{v:305};right:{v:-60};background:rgba(225,225,225,.75);clip-path:polygon({v:58} 0,100% 0,100% 100%,0 100%);z-index:0}
.lps-fst{z-index:1}
.lps-fst-bar{height:{v:40}}
.lps-fst-flag{clip-path:polygon({v:16} {v:97},{v:29} {v:97},{v:13} 100%,0 100%)}
.lps-fst-t{left:{v:54};top:{v:101.35};font-size:{v:10.84};line-height:{v:12.5}}
/* why row (page) */
.lps-why--pg{height:{v:63}}
.lps-why--pg .lps-why-in{padding-left:{v:73}}
.lps-why--pg .lps-why-h{font-size:{v:19.7};line-height:{v:17.5};padding-top:{v:7.8}}
.lps-why--pg .lps-why-h::after{width:{v:83};height:{v:3.5};top:{v:46.75}}
.lps-why--pg .lps-why-list{margin-left:{v:78.75}}
.lps-why--pg .lps-why-list li{position:relative;justify-content:flex-end;font-size:{v:10.5};line-height:{v:11};height:{v:54};margin-top:0;padding-top:0}
.lps-why--pg .lps-why-list li+li{border-left:0;margin-left:{v:44};padding-left:{v:44}}
.lps-why--pg .lps-why-list li+li::before{content:"";position:absolute;left:0;top:{v:7.5};height:{v:45};width:1.3px;background:var(--lps-o)}
.lps-why--pg .lps-why-ic{width:{v:26};height:{v:26};margin:0 0 {v:4}}
.lps-why--pg .lps-why-list li:has(br+br) .lps-why-ic,.lps-why--pg .lps-why-list li:has(br ~ br) .lps-why-ic{width:{v:19};height:{v:19};margin-bottom:{v:2}}
/* projects carousel (page) */
.lps-proj--pg{height:{v:125}}
.lps-proj--pg .lps-proj-in{padding-left:{v:67.5}}
.lps-proj--pg .lps-proj-intro{width:{v:219.5}}
.lps-proj--pg .lps-eb{font-size:{v:12.17};line-height:{v:14};padding-top:{v:6}}
.lps-proj--pg .lps-eb::after{display:none}
.lps-proj--pg .lps-proj-h{font-size:{v:21.17};line-height:{v:16.5};margin-top:{v:-1}}
.lps-proj--pg .lps-proj-p{font-size:{v:10.98};line-height:{v:11};margin-top:{v:1.6};max-width:{v:150}}
.lps-proj--pg .lps-btn{height:{v:22};padding:0 {v:13.5} 0 {v:15};font-size:{v:10.4};border-radius:{v:3};margin-top:{v:4.9}}
.lps-proj--pg .lps-btn .lps-arr{width:{v:14.4};height:{v:14.4};margin-left:{v:6}}
.lps-proj--pg .lps-car{width:{v:796.5};margin-top:{v:8}}
.lps-proj--pg .lps-car-track{grid-auto-columns:{v:243.2};column-gap:{v:9};width:{v:747.5};margin-left:{v:25}}
.lps-proj--pg .lps-car-item{height:{v:97};border-radius:{v:1}}
.lps-proj--pg .lps-car-btn{width:{v:22};height:{v:22};top:{v:37}}
.lps-proj--pg .lps-car-btn svg{width:{v:11};height:{v:11}}
.lps-proj--pg .lps-car-next{left:{v:774.5}}
.lps-proj--pg .lps-car-dots{top:{v:102.5};gap:{v:7.25};padding-left:0}
.lps-proj--pg .lps-car-dots button{width:{v:7};height:{v:7}}
/* article */
.lps-art{min-height:{v:310}}
.lps-art-in{grid-template-columns:{v:472} {v:530};column-gap:{v:26.5};padding:0 {v:46} {v:16} {v:47.5}}
.lps-art-rule{width:{v:60};height:{v:2.5};margin:{v:16.75} 0 0 {v:30.5}}
.lps-art-h{font-size:{v:24.9};line-height:{v:28};margin:{v:5.65} 0 0 {v:30.5}}
.lps-art-lead{margin-top:{v:19.6};gap:{v:11.5}}
.lps-art-lead img{width:{v:209.5};height:{v:205};border-radius:{v:8}}
.lps-art-lt{padding-top:{v:2.1}}
.lps-art-lt p{font-size:{v:9.36};line-height:{v:15.1}}
.lps-art-lt p+p{margin-top:{v:6}}
.lps-art-lt a.lps-tel{font-size:{v:12}}
.lps-art-r{padding-top:{v:9.5}}
.lps-art-r::before{left:{v:-26.5};top:{v:17};width:1px;bottom:{v:2}}
.lps-art-r h2{font-size:{v:14.97};line-height:{v:17};margin:0}
.lps-art-r h2:not(:first-child){margin-top:{v:9}}
.lps-dash{width:{v:25};height:{v:2.5};margin-right:{v:6}}
.lps-art-r p,.lps-art-r li{font-size:{v:9.81};line-height:{v:10.75}}
.lps-art-r h2+p,.lps-art-r h2+ul{margin-top:{v:1.3}}
.lps-art-r p+p,.lps-art-r p+ul,.lps-art-r ul+p{margin-top:{v:6.25}}
.lps-art-r li{padding-left:{v:11}}
.lps-art-r li+li{margin-top:{v:3}}
.lps-art-r li::before{width:{v:4};height:{v:4};top:{v:3.6}}
.lps-art-r a.lps-tel{font-size:{v:11.5}}
/* quote, one row */
html.lps-on .lps-quote.lps-quote-row{min-height:{v:90}}
.lps-quote-row .lps-quote-bg{width:calc(50% - {v:163.5});clip-path:polygon(0 0,100% 0,calc(100% - {v:40}) 100%,0 100%)}
html.lps-on .lps-quote-row .wrap.quote-grid{width:{v:1122};grid-template-columns:{v:357} {v:652.5};padding:0 0 {v:10} {v:59}}
html.lps-on .lps-quote-row .quote-grid>div:first-child h2{font-size:{v:17};line-height:{v:18.5};padding-top:{v:6.9};max-width:{v:320}}
html.lps-on .lps-quote-row .lead-sub{font-size:{v:13.07};line-height:{v:16.5};margin-top:{v:4.4}!important;max-width:{v:232}}
html.lps-on .lps-quote-row #quoteForm{grid-template-columns:{v:493.5} {v:135.5};column-gap:{v:23.5};padding-top:{v:4.5}}
html.lps-on .lps-quote-row .lps-qmain{grid-row:1;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:{v:28};row-gap:{v:11};margin-top:0}
html.lps-on .lps-quote-row .lps-qmain label{font-size:{v:7.8};line-height:{v:9};margin-bottom:{v:3.5};font-weight:700}
html.lps-on .lps-quote-row #quoteForm input:not([type=radio]):not([type=checkbox]):not([type=file]),html.lps-on .lps-quote-row #quoteForm select{height:{v:18.5};padding:0 {v:7.5};font-size:{v:8.5};border-radius:{v:3}}
html.lps-on .lps-quote-row #quoteForm select{background-size:{v:9};background-position:right {v:8} center}
html.lps-on .lps-quote-row .lps-qside{grid-row:1;justify-content:flex-start}
html.lps-on .lps-quote-row .lps-qside>button{height:{v:28.5};margin-top:{v:36.5}!important;font-size:{v:10.1};border-radius:{v:4}}
html.lps-on .lps-quote-row .lps-qside>button .lps-arr{width:{v:16};height:{v:16};margin-left:{v:7}}

/* ===== projects page (1024-unit grid: --u) ===== */
.lps-ph--projects{height:{230}}
.lps-ph--projects .lps-ph-img{width:{604};right:max(0px,calc(50% - {512}));clip-path:polygon({85} 0,100% 0,100% 100%,{17} 100%)}
.lps-ph--projects .lps-ph-shade{top:0;bottom:0;right:max(0px,calc(50% - {512}));width:{604};background:linear-gradient(100deg,rgba(42,43,44,.85) 0%,rgba(42,43,44,.3) 14%,rgba(42,43,44,0) 26%)}
.lps-ph--projects .lps-ph-s1{top:0;left:calc(50% - {512});width:{1024};height:100%;background:var(--lps-o);clip-path:polygon({470} 0,{505} 0,{437} 100%,{402} 100%);-webkit-mask:linear-gradient(180deg,#000 45%,transparent 75%);mask:linear-gradient(180deg,#000 45%,transparent 75%)}
.lps-ph--projects .lps-ph-in{padding:{35} 0 0 {51}}
.lps-ph--projects .lps-ph-eb{font-size:{15.07};line-height:{18}}
.lps-ph--projects .lps-ph-eb::after{width:{91};margin-left:{11}}
.lps-ph--projects .lps-ph-h{font-size:{45.2};line-height:{46};margin-top:{11.9}}
.lps-ph--projects .lps-ph-sub{font-size:{14};line-height:{19.5};margin-top:{9.35};max-width:{420}}
.lps-pj{padding-bottom:{22}}
.lps-pj-tabs{gap:{13.5};padding-top:{23.5}}
.lps-pj-tabs button{height:{37.5};padding:0 {24.5};gap:{15};font-size:{11.5};border-radius:{7}}
.lps-pj-tic{width:{26};height:{26}}
.lps-pj-grid{gap:{14} {10};padding:0 {12} 0 {12.5};margin-top:{26.5}}
.lps-pcard{height:{234};border-radius:{6}}
.lps-pcard-img{height:{152}}
.lps-pcard-body{padding:{3.5} {19.5} 0}
.lps-pcard-t{font-size:{14.4};line-height:{18};white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lps-pcard-tags{gap:{6} {12};margin-top:{7.5}}
.lps-tag{height:{18.5};padding:0 {10};border-radius:{5};font-size:{8.8}}
.lps-tag-o{font-size:{10}}
.lps-pcard-p{font-size:{8.92};line-height:{12};margin-top:{10.5};max-width:{252};display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.lps-pcard-go{right:{13.5};top:{42}}
.lps-pcard .lps-go{width:{24};height:{24}}
.lps-pcard .lps-go svg{width:{14};height:{14}}
.lps-pj-more-wrap{margin-top:{23}}
.lps-pj-more{width:{226};height:{33};gap:{14};font-size:{12.67};border-radius:{7}}
.lps-pj-more svg{width:{15};height:{15}}
.lps-cta{height:{110}}
.lps-cta-img{width:{240};right:max(0px,calc(50% - {512}))}
.lps-cta-bg{width:calc(50% + {368});clip-path:polygon(0 0,100% 0,calc(100% - {40}) 100%,0 100%)}
.lps-cta-in{grid-template-columns:{589} auto;padding:0 0 0 {53.5};height:100%}
.lps-cta-h{font-size:{31.5};line-height:{34};margin-top:{-2}}
.lps-cta-p{font-size:{15.86};line-height:{20};margin-top:{7.8}}
.lps-cta .lps-btn{height:{37};min-width:{185.5};padding:0 {18};font-size:{12.86};border-radius:{5};margin-top:{1}}
.lps-cta .lps-btn .lps-arr{width:{19};height:{19};margin-left:{13}}
}
'''

PAGES_SMALL = r'''
@media (max-width:1199px){
.lps-ph{min-height:480px;display:flex;align-items:flex-end}
.lps-ph-img{width:100%;left:0}
.lps-ph-shade{inset:0;background:linear-gradient(180deg,rgba(32,33,34,.3) 0%,rgba(32,33,34,.6) 40%,rgba(32,33,34,.95) 80%)}
.lps-ph-s1{left:0;top:0;width:18px;height:100%;background:var(--lps-o);clip-path:polygon(0 0,100% 0,0 70%)}
.lps-ph-s2{display:none}
.lps-ph-in{padding-top:110px;padding-bottom:36px}
.lps-crumb{font-size:13px;gap:8px;margin-bottom:10px}
.lps-ph-eb{font-size:14px;line-height:1.3}
.lps-ph-h{font-size:clamp(32px,6vw,52px);line-height:1.06;margin-top:12px}
.lps-ph-sub{font-size:17px;line-height:1.5;margin-top:12px;max-width:600px}
.lps-ph-btns{gap:12px;margin-top:22px}
.lps-ph-btns .lps-btn{height:50px;padding:0 20px;font-size:14px;border-radius:4px}
.lps-ph-btns .lps-btn .lps-arr{width:20px;height:20px;margin-left:8px}
.lps-ph-btns .lps-btn-ghost{box-shadow:inset 0 0 0 1.5px #fff}
.lps-sc{padding:44px 0 48px}
.lps-sc .lps-eb{font-size:13px}
.lps-sc-h{font-size:clamp(24px,3.8vw,34px);line-height:1.15;margin-top:10px}
.lps-sc-p{font-size:16px;line-height:1.5;margin-top:10px;max-width:640px}
.lps-sc-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-top:24px}
.lps-scard{border-radius:6px}
.lps-scard-img{aspect-ratio:16/10}
.lps-scard-big{width:56px;height:56px}
.lps-scard-body{padding:14px 16px 46px}
.lps-scard-ic{width:30px;height:30px}
.lps-scard-t{font-size:16px;line-height:1.2;margin-top:8px}
.lps-scard-p{font-size:14.5px;line-height:1.45;margin-top:6px}
.lps-scard .lps-go{width:30px;height:30px;right:12px;bottom:12px}
.lps-scard .lps-go svg{width:17px;height:17px}
.lps-fs{padding:40px 0 0}
.lps-fs-in{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.lps-fs-intro{grid-column:1/-1;padding-bottom:16px}
.lps-fs .lps-eb{font-size:13px}
.lps-fs-h{font-size:clamp(26px,4vw,36px);line-height:1.05;margin-top:8px}
.lps-fs-p{font-size:16px;line-height:1.5;margin-top:10px;max-width:520px}
.lps-fs .lps-btn-line{height:46px;padding:0 16px 0 18px;font-size:13px;border-radius:4px;margin-top:16px;box-shadow:inset 0 0 0 1.5px var(--lps-o)}
.lps-fs .lps-btn-line .lps-arr{width:18px;height:18px;margin-left:8px}
.lps-fst{position:relative;aspect-ratio:4/3;border-radius:6px}
.lps-fst-bar{height:52px}
.lps-fst-flag{clip-path:polygon(0 calc(100% - 52px),14px calc(100% - 52px),6px 100%,0 100%)}
.lps-fst-t{left:28px;bottom:10px;font-size:13.5px;line-height:1.2}
.lps-fs{padding-bottom:40px}
.lps-art{padding:40px 0}
.lps-art-in{grid-template-columns:minmax(0,1fr);gap:28px}
.lps-art-rule{width:60px;height:3px}
.lps-art-h{font-size:clamp(26px,4vw,36px);line-height:1.15;margin-top:12px}
.lps-art-lead{margin-top:20px;gap:22px}
.lps-art-lead img{width:min(42%,360px);aspect-ratio:1/1;height:auto;border-radius:8px}
.lps-art-lt p,.lps-art-r p,.lps-art-r li{font-size:16px;line-height:1.6}
.lps-art-lt p+p,.lps-art-r p+p,.lps-art-r p+ul,.lps-art-r ul+p{margin-top:12px}
.lps-art-r::before{display:none}
.lps-art-r h2{font-size:21px;line-height:1.25}
.lps-art-r h2:not(:first-child){margin-top:24px}
.lps-art-r h2+p,.lps-art-r h2+ul{margin-top:8px}
.lps-dash{width:24px;height:3px;margin-right:10px}
.lps-art-r li{padding-left:18px}
.lps-art-r li+li{margin-top:6px}
.lps-art-r li::before{width:6px;height:6px;top:11px}
html.lps-on .lps-quote-row #quoteForm{grid-template-columns:minmax(0,1fr)}
html.lps-on .lps-quote-row .lps-qside{grid-column:1;grid-row:auto}
html.lps-on .lps-quote-row .lps-qside>button{margin-top:0!important}
.lps-pj{padding:30px 0 44px}
.lps-pj-tabs{gap:10px}
.lps-pj-tabs button{height:46px;padding:0 16px;gap:10px;font-size:15px;border-radius:7px}
.lps-pj-tic{width:22px;height:22px}
.lps-pj-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin-top:26px}
.lps-pcard{border-radius:6px}
.lps-pcard-img{aspect-ratio:16/10}
.lps-pcard-body{padding:14px 18px 20px}
.lps-pcard-t{font-size:18px;line-height:1.25;padding-right:40px}
.lps-pcard-tags{gap:8px;margin-top:10px}
.lps-tag{height:26px;padding:0 10px;border-radius:5px;font-size:12px}
.lps-tag-o{font-size:12px}
.lps-pcard-p{font-size:15px;line-height:1.45;margin-top:10px}
.lps-pcard-go{right:16px;top:12px}
.lps-pcard .lps-go{width:32px;height:32px}
.lps-pcard .lps-go svg{width:18px;height:18px}
.lps-pj-more-wrap{margin-top:28px}
.lps-pj-more{height:50px;padding:0 26px;gap:12px;font-size:15px;border-radius:7px}
.lps-pj-more svg{width:18px;height:18px}
.lps-cta{padding:40px 0}
.lps-cta-img{width:100%;left:0}
.lps-cta-bg{right:0;width:auto;opacity:.95}
.lps-cta-in{grid-template-columns:minmax(0,1fr);gap:20px}
.lps-cta-h{font-size:clamp(26px,4.4vw,40px);line-height:1.08}
.lps-cta-p{font-size:17px;line-height:1.5;margin-top:10px}
.lps-cta .lps-btn{height:52px;padding:0 22px;font-size:14px;border-radius:5px}
.lps-cta .lps-btn .lps-arr{width:20px;height:20px;margin-left:10px}
}
@media (max-width:700px){
.lps-sc-grid,.lps-pj-grid{grid-template-columns:minmax(0,1fr)}
.lps-fs-in{grid-template-columns:minmax(0,1fr)}
.lps-art-lead{flex-direction:column}
.lps-art-lead img{width:100%;aspect-ratio:4/3}
.lps-ph-btns .lps-btn{flex:1 1 100%}
.lps-pj-tabs{justify-content:flex-start;flex-wrap:nowrap;overflow-x:auto;margin:0 -18px;padding:0 18px 4px;scrollbar-width:none}
.lps-pj-tabs::-webkit-scrollbar{display:none}
.lps-pj-tabs button{flex:none}
}
'''

def conv(s):
    s = re.sub(r'\{v:(-?[\d.]+)\}', lambda m: ('calc(%s*var(--v))' % m.group(1)), s)
    return re.sub(r'\{(-?[\d.]+)\}', lambda m: ('calc(%s*var(--u))' % m.group(1)), s)

css = HEAD + BASE + PAGES_BASE + conv(DESK) + conv(PAGES_DESK) + SMALL + PAGES_SMALL
open(OUT, 'w').write(css)
print('wrote', OUT, len(css))
