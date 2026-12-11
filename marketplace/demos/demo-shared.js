// Shared apply script for section demos
(function(){
  function esc(s){return String(s==null?'':s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  function lpIcon(v){ if(v==null) return ''; v=String(v); if(/^[a-z0-9-]+$/.test(v)||(window.LP_EMOJI_ICONS&&window.LP_EMOJI_ICONS[v])){ var _i=(window.LP_ICONS&&window.LP_ICONS[v]); if(_i) return '<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_i+'</svg>'; } return esc(v); }
  function shade(hex,pct){ if(!hex||hex.charAt(0)!=='#'||hex.length<7) return hex; function cl(n){return Math.max(0,Math.min(255,Math.round(n)));} var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16),f=pct/100; r=cl(r+(pct<0?r:255-r)*f); g=cl(g+(pct<0?g:255-g)*f); b=cl(b+(pct<0?b:255-b)*f); return '#'+[r,g,b].map(function(x){return ('0'+x.toString(16)).slice(-2);}).join(''); }
  function applyThemeVars(th){
    th=th||{}; var rs=document.documentElement.style;
    function setv(v,name,deep,pct){ if(v){ rs.setProperty(name,v); if(deep) rs.setProperty(deep,shade(v,pct)); } else { rs.removeProperty(name); if(deep) rs.removeProperty(deep); } }
    setv(th.pipe,'--pipe','--pipe-deep',-22); if(th.pipe){ rs.setProperty('--pipe-glow',shade(th.pipe,14)); } else { rs.removeProperty('--pipe-glow'); }
    setv(th.hivis,'--hivis','--hivis-600',-12);
    if(th.steel){ rs.setProperty('--steel-900',th.steel); rs.setProperty('--steel-950',shade(th.steel,-30)); rs.setProperty('--steel-800',shade(th.steel,18)); } else { rs.removeProperty('--steel-900'); rs.removeProperty('--steel-950'); rs.removeProperty('--steel-800'); }
    setv(th.safety,'--safety',null,0);
    setv(th.lightBg,'--light',null,0);
  }
  /* Site Button look — law for fill / outline / stroke thickness / text (config.buttonLook) */
  var LP_BTN_STROKE_PX={fine:'1px',thin:'1.5px',medium:'2px',normal:'2.5px'};
  function lpBtnStrokePx(key){ return LP_BTN_STROKE_PX[key]||LP_BTN_STROKE_PX.medium; }
  function applyButtonLook(C){
    C=C||{}; var BL=C.buttonLook||{}; var th=C.theme||{}; var rs=document.documentElement.style;
    function hex(v){ v=String(v==null?'':v).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; }
    var fill=BL.fill!==false; var outline=BL.outline===true;
    var bg=hex(BL.bg)||hex(th.hivis)||'';
    var fg=hex(BL.fg)||'#ffffff';
    var stroke=hex(BL.strokeColor)||(outline?(fg||bg):'');
    var sw=lpBtnStrokePx(BL.strokeWidth||'medium');
    if(bg) rs.setProperty('--lp-btn-bg', fill?bg:'transparent'); else rs.removeProperty('--lp-btn-bg');
    if(fg) rs.setProperty('--lp-btn-fg', fg); else rs.removeProperty('--lp-btn-fg');
    if(outline||stroke){ rs.setProperty('--lp-btn-stroke', stroke||fg||'#ffffff'); rs.setProperty('--lp-btn-stroke-w', outline?sw:(fill?'0px':sw)); }
    else { rs.removeProperty('--lp-btn-stroke'); rs.setProperty('--lp-btn-stroke-w', '0px'); }
    /* Secondary / outline default — white stroke on dark heroes */
    var sFill=BL.secondaryFill===true; var sOutline=BL.secondaryOutline!==false;
    var sBg=hex(BL.secondaryBg)||'#ffffff';
    var sFg=hex(BL.secondaryFg)||(hex(th.steel)||'#1a2230');
    var sStroke=hex(BL.secondaryStrokeColor)||sFg;
    var sSw=lpBtnStrokePx(BL.secondaryStrokeWidth||BL.strokeWidth||'medium');
    if(sFill&&sBg) rs.setProperty('--lp-btn-sec-bg', sBg); else rs.setProperty('--lp-btn-sec-bg', 'transparent');
    rs.setProperty('--lp-btn-sec-fg', sFg);
    rs.setProperty('--lp-btn-sec-stroke', sStroke||sFg);
    rs.setProperty('--lp-btn-sec-stroke-w', (sOutline||!sFill)?sSw:'0px');
    try{
      var de=document.documentElement;
      de.classList.toggle('lp-btn-fill', fill);
      de.classList.toggle('lp-btn-outline', outline);
      de.classList.toggle('lp-btn-sec-outline', sOutline);
    }catch(_e){}
  }
  function applySiteMaxWidth(cfg){
    cfg=cfg||{};
    var de=document.documentElement;
    var rs=de.style;
    var raw=cfg.maxSiteWidth;
    var mode=String(raw==null||raw===''?'1920':raw).trim().toLowerCase();
    if(mode==='full'||mode==='none'||mode==='100%'){
      var clsF=(de.className||'').split(' ').filter(function(x){ return x && x.indexOf('site-width-')!==0 && x.indexOf('site-max-')!==0; });
      clsF.push('site-width-full');
      de.className=clsF.join(' ');
      rs.removeProperty('--site-maxw');
      rs.setProperty('--maxw','none');
      return;
    }
    var px=parseInt(mode,10);
    if(!isFinite(px)||px<1) px=1920;
    var clsC=(de.className||'').split(' ').filter(function(x){ return x && x.indexOf('site-width-')!==0 && x.indexOf('site-max-')!==0; });
    clsC.push('site-width-capped');
    if(px<=1440) clsC.push('site-max-1440');
    de.className=clsC.join(' ');
    rs.setProperty('--site-maxw',px+'px');
    rs.setProperty('--maxw',px+'px');
  }
  /* Platform breakpoint defaults — keep in sync with lib/breakpoints.js */
  var LP_BP_DEFAULTS={version:1,mobilePortraitMax:430,mobileLandscapeMax:560,tabletPortraitMax:768,tabletLandscapeMax:900};
  function __lpResolveBreakpoints(cfg){
    function clamp(v,fb){ var n=parseInt(v,10); if(!isFinite(n)||n<320) return fb; return n>4096?4096:n; }
    var plat=LP_BP_DEFAULTS;
    var bp=(cfg&&cfg.breakpoints&&typeof cfg.breakpoints==='object')?cfg.breakpoints:null;
    var useCustom=!!(bp&&bp.source==='custom');
    var src=useCustom?bp:plat;
    var mobileP=clamp(src.mobilePortraitMax,plat.mobilePortraitMax);
    var mobileL=clamp(src.mobileLandscapeMax,plat.mobileLandscapeMax);
    var tabletP=clamp(src.tabletPortraitMax,plat.tabletPortraitMax);
    var tabletL=clamp(src.tabletLandscapeMax,plat.tabletLandscapeMax);
    if(mobileL<mobileP) mobileL=mobileP;
    if(tabletP<mobileL) tabletP=mobileL;
    if(tabletL<tabletP) tabletL=tabletP;
    return {source:useCustom?'custom':'platform',mobilePortraitMax:mobileP,mobileLandscapeMax:mobileL,tabletPortraitMax:tabletP,tabletLandscapeMax:tabletL,desktopMin:tabletL+1,version:plat.version};
  }
  function applyBreakpoints(cfg){
    var bp=__lpResolveBreakpoints(cfg);
    var de=document.documentElement;
    var rs=de.style;
    rs.setProperty('--lp-bp-mobile-p',bp.mobilePortraitMax+'px');
    rs.setProperty('--lp-bp-mobile-l',bp.mobileLandscapeMax+'px');
    rs.setProperty('--lp-bp-tablet-p',bp.tabletPortraitMax+'px');
    rs.setProperty('--lp-bp-tablet-l',bp.tabletLandscapeMax+'px');
    rs.setProperty('--lp-bp-desktop-min',bp.desktopMin+'px');
    var st=document.getElementById('lp-bp-hide-css');
    if(!st){ st=document.createElement('style'); st.id='lp-bp-hide-css'; document.head.appendChild(st); }
    st.textContent='@media(max-width:'+bp.mobileLandscapeMax+'px){.lp-hide-mobile{display:none!important}}'
      +'@media(min-width:'+(bp.mobileLandscapeMax+1)+'px) and (max-width:'+bp.tabletLandscapeMax+'px){.lp-hide-tablet{display:none!important}}';
  }
  function applyDeviceVisibility(C){
    var SEC=C&&C.sections||{};
    Object.keys(SEC).forEach(function(id){
      var node=document.querySelector('[data-sec="'+id+'"]');
      if(!node) return;
      var s=SEC[id]||{};
      node.classList.toggle('lp-hide-mobile', s.hideOnMobile===true);
      node.classList.toggle('lp-hide-tablet', s.hideOnTablet===true);
    });
  }
  function __lpApplyColorOverrides(cfg){
    function norm(v){v=String(v==null?'':v).trim();if(!v)return'';if(v.charAt(0)!=='#')v='#'+v;if(/^#[0-9a-fA-F]{3}$/.test(v))v='#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3);return /^#[0-9a-fA-F]{6}$/.test(v)?v.toLowerCase():'';}
    function mapOf(list){var m={},arr=Array.isArray(list)?list:[];arr.forEach(function(r){if(!r)return;var f=norm(r.from),t=norm(r.to);if(f&&t&&f!==t)m[f]=t;});return m;}
    function rewrite(s,m){return String(s).replace(/#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})\b/g,function(x){var k=norm(x);return m[k]||x;});}
    var m=mapOf(cfg&&cfg.colorOverrides);if(!Object.keys(m).length)return cfg;
    var kept=cfg.colorOverrides;var clone;try{clone=JSON.parse(JSON.stringify(cfg));}catch(e){return cfg;}
    function walk(o){if(typeof o==='string')return rewrite(o,m);if(Array.isArray(o)){for(var i=0;i<o.length;i++)o[i]=walk(o[i]);return o;}if(o&&typeof o==='object'){Object.keys(o).forEach(function(k){o[k]=walk(o[k]);});return o;}return o;}
    walk(clone);clone.colorOverrides=kept;return clone;
  }
  
/**
 * Premium Gallery renderer — injected into demo-shared.js (IIFE scope with esc()).
 */
function _pgDefaults(){
  return {
    structureMode:'simple', eyebrow:'Our work', heading:'A gallery of completed projects',
    intro:'Browse a selection of recent work — mixed portrait and landscape photography arranged for a premium finish.',
    supporting:'', badge:'', headerLayout:'centred', showEyebrow:true, showTitle:true, showIntro:true,
    showSupporting:false, showBadge:false, showCount:true, showBreadcrumb:true, showBack:true, showCta:false,
    ctaText:'Get a quote', ctaAction:'quote', coverImage:'', layout:'smart-mosaic', density:'balanced',
    imageSize:'standard', ratio:'original', columnsDesktop:4, columnsTablet:3, columnsMobile:2, gap:12, radius:12,
    hover:'zoom', overlay:'bottom-gradient', loadMoreCount:16, lightboxOn:true, lightboxStyle:'dark',
    lightboxCaptions:true, lightboxThumbnails:true, filtersEnabled:true, filterStyle:'pills', filterSource:'tags',
    filterMultiple:false, showAllTab:true, showFilterCounts:false, autoplay:false, autoplayDelay:5000,
    cardLayout:'overlay', smartPreset:'dynamic', mosaicLocked:true, mosaicSeed:7, mosaicRandomize:'locked',
    mosaicLayout:[], collageRotation:4, collageOverlap:12, virtualizeAt:48, urlMode:'hash', seoTitle:'',
    seoDescription:'', seoIndex:true, analyticsOn:true, categories:[], albums:[], images:[]
  };
}
function _pgSmartPresets(){
  return {
    clean:{layout:'grid',density:'airy',ratio:'square',hover:'none',radius:8,gap:18,headerLayout:'centred',mosaicLocked:true},
    editorial:{layout:'editorial',density:'editorial',ratio:'original',hover:'caption',radius:4,gap:20,headerLayout:'split',mosaicLocked:true},
    dynamic:{layout:'smart-mosaic',density:'balanced',ratio:'original',hover:'zoom',radius:12,gap:12,headerLayout:'centred',mosaicLocked:false,mosaicRandomize:'once'},
    minimal:{layout:'grid',density:'compact',ratio:'original',hover:'none',radius:0,gap:8,headerLayout:'minimal',mosaicLocked:true},
    cinematic:{layout:'feature-grid',density:'edge',ratio:'21:9',hover:'zoom',radius:0,gap:4,headerLayout:'hero',lightboxStyle:'dark',mosaicLocked:true},
    collage:{layout:'collage',density:'balanced',ratio:'original',hover:'lift',radius:10,gap:10,headerLayout:'centred',mosaicLocked:true,collageRotation:4,collageOverlap:12}
  };
}
function _pgApplySmartPreset(PG){
  var id=String(PG.smartPreset||'').toLowerCase();
  var p=_pgSmartPresets()[id];
  if(!p) return PG;
  Object.keys(p).forEach(function(k){ if(PG[k]==null||PG._presetApplied!==id) PG[k]=p[k]; });
  PG._presetApplied=id;
  return PG;
}
function _pgTrack(PG, name, props){
  if(PG&&PG.analyticsOn===false) return;
  try{
    if(typeof trackEvent==='function') trackEvent(name, Object.assign({location:'premiumGallery'}, props||{}));
  }catch(_e){}
}
function _pgSeed(PG){
  var d=_pgDefaults();
  Object.keys(d).forEach(function(k){ if(PG[k]==null) PG[k]=d[k]; });
  if(!Array.isArray(PG.images)||!PG.images.length){
    try{
      PG.images=[
        {id:'pg-img-1',on:true,src:'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&h=800&fit=crop&q=80',alt:'Modern open-plan living space',title:'Open-plan living',orientation:'landscape',ratio:1.5,categoryId:'cat-extensions',albumId:'alb-living',tags:['Modern','Residential'],featured:true,size:'wide'},
        {id:'pg-img-2',on:true,src:'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?w=800&h=1200&fit=crop&q=80',alt:'Ensuite with freestanding bath',title:'Ensuite bath',orientation:'portrait',ratio:0.67,categoryId:'cat-bathrooms',albumId:'alb-ensuite',tags:['Luxury','Residential'],featured:false,size:'tall'},
        {id:'pg-img-3',on:true,src:'https://images.unsplash.com/photo-1556912173-46c336c7fd55?w=1200&h=900&fit=crop&q=80',alt:'Kitchen with island bench',title:'Island kitchen',orientation:'landscape',ratio:1.33,categoryId:'cat-kitchens',albumId:'alb-kitchen',tags:['Modern','Residential'],featured:true,size:'large'},
        {id:'pg-img-4',on:true,src:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&h=900&fit=crop&q=80',alt:'Detail of timber joinery',title:'Timber detail',orientation:'square',ratio:1,categoryId:'cat-kitchens',albumId:'alb-kitchen',tags:['Luxury'],featured:false,size:'standard'},
        {id:'pg-img-5',on:true,src:'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1600&h=700&fit=crop&q=80',alt:'Wide view of landscaped courtyard',title:'Courtyard panorama',orientation:'panoramic',ratio:2.28,categoryId:'cat-outdoor',albumId:'alb-outdoor',tags:['Outdoor','Residential'],featured:true,size:'full'},
        {id:'pg-img-6',on:true,src:'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=800&h=1100&fit=crop&q=80',alt:'Family bathroom vanity',title:'Family bathroom',orientation:'portrait',ratio:0.73,categoryId:'cat-bathrooms',albumId:'alb-family',tags:['Modern','Small Space'],featured:false,size:'tall'},
        {id:'pg-img-7',on:true,src:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&h=800&fit=crop&q=80',alt:'Living room with natural light',title:'Natural light living',orientation:'landscape',ratio:1.5,categoryId:'cat-extensions',albumId:'alb-living',tags:['Modern','Residential'],featured:false,size:'standard'},
        {id:'pg-img-8',on:true,src:'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1000&h=750&fit=crop&q=80',alt:'Outdoor entertaining deck',title:'Entertaining deck',orientation:'landscape',ratio:1.33,categoryId:'cat-outdoor',albumId:'alb-outdoor',tags:['Outdoor','Luxury'],featured:false,size:'wide'},
        {id:'pg-img-9',on:true,src:'https://images.unsplash.com/photo-1556911220-bff31c812dba?w=900&h=1200&fit=crop&q=80',alt:'Kitchen shelving detail',title:'Open shelving',orientation:'portrait',ratio:0.75,categoryId:'cat-kitchens',albumId:'alb-kitchen',tags:['Modern'],featured:false,size:'tall'},
        {id:'pg-img-10',on:true,src:'https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=1200&h=800&fit=crop&q=80',alt:'Spa-style bathroom',title:'Spa bathroom',orientation:'landscape',ratio:1.5,categoryId:'cat-bathrooms',albumId:'alb-ensuite',tags:['Luxury','Accessible'],featured:false,size:'standard'},
        {id:'pg-img-11',on:true,src:'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdbc?w=1100&h=900&fit=crop&q=80',alt:'Extension exterior at dusk',title:'Dusk exterior',orientation:'landscape',ratio:1.22,categoryId:'cat-extensions',albumId:'alb-living',tags:['Residential'],featured:false,size:'standard'},
        {id:'pg-img-12',on:true,src:'https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=900&h=900&fit=crop&q=80',alt:'Stone path through garden',title:'Garden path',orientation:'square',ratio:1,categoryId:'cat-outdoor',albumId:'alb-outdoor',tags:['Outdoor'],featured:false,size:'standard'}
      ];
      PG.categories=[
        {id:'cat-bathrooms',on:true,name:'Bathrooms',eyebrow:'Renovations',intro:'Ensuites, family bathrooms and accessible upgrades.',cover:PG.images[1].src,slug:'bathrooms'},
        {id:'cat-kitchens',on:true,name:'Kitchens',eyebrow:'Renovations',intro:'Island benches, joinery and lighting that make the room work harder.',cover:PG.images[2].src,slug:'kitchens'},
        {id:'cat-extensions',on:true,name:'Extensions',eyebrow:'Additions',intro:'Light-filled living spaces and open-plan connections.',cover:PG.images[0].src,slug:'extensions'},
        {id:'cat-outdoor',on:true,name:'Outdoor Living',eyebrow:'Exteriors',intro:'Decks, courtyards and landscaped entertaining zones.',cover:PG.images[4].src,slug:'outdoor-living'}
      ];
      PG.albums=[
        {id:'alb-ensuite',on:true,categoryId:'cat-bathrooms',title:'Yarralumla Ensuite',intro:'A calm ensuite with freestanding bath and soft lighting.',location:'Yarralumla, ACT',cover:PG.images[1].src,slug:'yarralumla-ensuite',featured:true},
        {id:'alb-family',on:true,categoryId:'cat-bathrooms',title:'Gungahlin Family Bathroom',intro:'Practical family bathroom with durable finishes.',location:'Gungahlin, ACT',cover:PG.images[5].src,slug:'gungahlin-family-bathroom'},
        {id:'alb-kitchen',on:true,categoryId:'cat-kitchens',title:'Red Hill Kitchen',intro:'Island bench, open shelving and integrated appliances.',location:'Red Hill, ACT',cover:PG.images[2].src,slug:'red-hill-kitchen',featured:true},
        {id:'alb-living',on:true,categoryId:'cat-extensions',title:'Campbell Living Extension',intro:'Open-plan living that opens to the garden.',location:'Campbell, ACT',cover:PG.images[0].src,slug:'campbell-living-extension',featured:true},
        {id:'alb-outdoor',on:true,categoryId:'cat-outdoor',title:'Forrest Entertaining Deck',intro:'Hardwood deck and courtyard for year-round entertaining.',location:'Forrest, ACT',cover:PG.images[7].src,slug:'forrest-entertaining-deck'}
      ];
    }catch(_e){}
  }
  return PG;
}
function _pgSlug(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,48); }
function _pgSizeClass(it, layout, seed, idx, layoutMap){
  if(layoutMap&&it.id&&layoutMap[it.id]) {
    var sz=layoutMap[it.id];
    if(sz==='standard') return '';
    if(sz==='feature') return 'pg-s-large';
    return 'pg-s-'+sz;
  }
  if(it.size&&['standard','wide','tall','large','feature','full'].indexOf(it.size)>=0){
    if(it.size==='feature') return 'pg-s-large';
    if(it.size==='full') return 'pg-s-full';
    if(it.size==='standard') return '';
    return 'pg-s-'+it.size;
  }
  var o=String(it.orientation||'');
  if(o==='panoramic'||(it.ratio&&it.ratio>=2)) return 'pg-s-full';
  if(o==='portrait'||(it.ratio&&it.ratio<0.9)) return 'pg-s-tall';
  if(o==='landscape'&&it.featured) return 'pg-s-wide';
  if(layout==='random-mosaic'||layout==='smart-mosaic'||layout==='collage'){
    var n=((seed||7)*31+idx*17)%10;
    if(n===0) return 'pg-s-large';
    if(n===1||n===2) return 'pg-s-wide';
    if(n===3||n===4) return 'pg-s-tall';
  }
  if(layout==='editorial'){
    var m=idx%6;
    if(m===0) return 'pg-s-large';
    if(m===3) return 'pg-s-wide';
    if(m===5) return 'pg-s-tall';
  }
  return '';
}
function _pgReadUrlState(PG, cats, albums){
  var mode=String(PG.urlMode||'hash');
  if(mode==='none') return null;
  try{
    var path='', parts=[];
    if(mode==='hash'){
      path=String(location.hash||'').replace(/^#\/?/, '');
      if(path.indexOf('pg/')===0) path=path.slice(3);
      else if(path.indexOf('gallery/')===0) path=path.slice(8);
      else if(path==='pg'||path==='gallery') path='';
      else return null;
      parts=path.split('/').filter(Boolean);
    } else if(mode==='query'){
      var q=new URLSearchParams(location.search);
      var pg=q.get('pg')||q.get('gallery')||'';
      parts=String(pg).split('/').filter(Boolean);
    } else if(mode==='path'){
      var segs=location.pathname.replace(/\/+$/,'').split('/').filter(Boolean);
      var gi=segs.indexOf('gallery');
      if(gi<0) return null;
      parts=segs.slice(gi+1);
    }
    if(!parts.length) return {view:'root'};
    var cat=null, alb=null;
    for(var i=0;i<cats.length;i++){ if(_pgSlug(cats[i].slug||cats[i].name)===parts[0]||cats[i].id===parts[0]){ cat=cats[i]; break; } }
    if(cat&&parts[1]){
      for(var j=0;j<albums.length;j++){ if(albums[j].categoryId===cat.id&&(_pgSlug(albums[j].slug||albums[j].title)===parts[1]||albums[j].id===parts[1])){ alb=albums[j]; break; } }
    }
    if(alb) return {view:'album', categoryId:cat.id, albumId:alb.id};
    if(cat) return {view:'category', categoryId:cat.id};
  }catch(_e){}
  return null;
}
function _pgWriteUrlState(PG, st, cats, albums){
  var mode=String(PG.urlMode||'hash');
  if(mode==='none') return;
  try{
    var cat=null, alb=null;
    for(var i=0;i<cats.length;i++) if(cats[i].id===st.categoryId) cat=cats[i];
    for(var j=0;j<albums.length;j++) if(albums[j].id===st.albumId) alb=albums[j];
    var bits=[];
    if(cat) bits.push(_pgSlug(cat.slug||cat.name||cat.id));
    if(alb) bits.push(_pgSlug(alb.slug||alb.title||alb.id));
    if(mode==='hash'){
      var h=bits.length?('#/gallery/'+bits.join('/')):'#/gallery';
      if(location.hash!==h) history.replaceState(null,'',h);
    } else if(mode==='query'){
      var u=new URL(location.href);
      if(bits.length) u.searchParams.set('pg', bits.join('/')); else u.searchParams.delete('pg');
      history.replaceState(null,'',u.pathname+u.search+u.hash);
    }
  }catch(_e){}
}
function _pgApplySeo(PG, title, intro){
  try{
    if(PG.seoIndex===false){
      var robots=document.querySelector('meta[name="robots"]');
      if(!robots){ robots=document.createElement('meta'); robots.setAttribute('name','robots'); document.head.appendChild(robots); }
      robots.setAttribute('content','noindex,follow');
    }
    var t=PG.seoTitle||title;
    var d=PG.seoDescription||intro||'';
    if(t) document.title=t;
    if(d){
      var m=document.querySelector('meta[name="description"]');
      if(!m){ m=document.createElement('meta'); m.setAttribute('name','description'); document.head.appendChild(m); }
      m.setAttribute('content', String(d).slice(0,160));
    }
  }catch(_e){}
}
/*LPG-SHIM*/
var _LPG_SRC='/assets/lp-gallery.js?v=lpg-1', _LPG_CSS='/assets/lp-gallery.css?v=lpg-1';
function _pgFlushEngine(){
  try{ document.querySelectorAll('[data-sec="premiumGallery"]').forEach(function(n){ var p=n.__lpgPending; if(p&&window.LPGallery){ n.__lpgPending=null; window.LPGallery.mount(n,p.PG,p.ctx); } }); }catch(_e){}
}
function _pgEngineFailed(){
  window.__LPG_FAILED=true;
  try{ document.querySelectorAll('[data-sec="premiumGallery"]').forEach(function(n){ var p=n.__lpgPending; if(p){ n.__lpgPending=null; _pgRenderPremiumGallery(p.PG, n); } }); }catch(_e){}
}
/* Returns true when the new engine handled (or will handle) this render. */
function _pgUseEngine(PG, node, C){
  try{
    if(window.__LPG_DISABLE||window.__LPG_FAILED) return false;
    var ctx={ phone:(C&&C.phone)||'' };
    if(!PG||PG.on!==true){ if(node.__lpg&&window.LPGallery) window.LPGallery.mount(node, PG, ctx); node.style.display='none'; return true; }
    if(window.LPGallery&&window.LPGallery.mount){ window.LPGallery.mount(node, PG, ctx); return true; }
    node.__lpgPending={ PG:PG, ctx:ctx };
    if(!document.querySelector('link[data-lpg-css]')){ var l=document.createElement('link'); l.rel='stylesheet'; l.href=_LPG_CSS; l.setAttribute('data-lpg-css','1'); document.head.appendChild(l); }
    var s=document.querySelector('script[data-lpg-js]');
    if(!s){ s=document.createElement('script'); s.src=_LPG_SRC; s.async=true; s.setAttribute('data-lpg-js','1'); document.head.appendChild(s); }
    if(!s.__lpgHooked){ s.__lpgHooked=true; s.addEventListener('load',_pgFlushEngine); s.addEventListener('error',_pgEngineFailed); }
    return true;
  }catch(e){ try{ console.error('lp-gallery', e); }catch(_e){} return false; }
}
function _pgRenderPremiumGallery(PG, node){
  if(!node) return;
  if(_pgUseEngine(PG, node, arguments[2])) return;
  // Off-by-default marketplace app — only show when explicitly enabled.
  if(!PG || PG.on!==true){ node.style.display='none'; return; }
  PG=_pgSeed(PG||{});
  PG=_pgApplySmartPreset(PG);
  node.style.display='';
  var cats=(Array.isArray(PG.categories)?PG.categories:[]).filter(function(c){return c&&c.on!==false;});
  var albums=(Array.isArray(PG.albums)?PG.albums:[]).filter(function(a){return a&&a.on!==false;});
  var imgs=(Array.isArray(PG.images)?PG.images:[]).filter(function(im){return im&&im.on!==false&&im.src&&String(im.src).trim();});
  (function ensureIds(){
    function slug(s){ return _pgSlug(s)||('id'+Math.random().toString(36).slice(2,7)); }
    cats.forEach(function(c,i){ if(c&&!c.id) c.id='cat-'+slug(c.name||i); });
    albums.forEach(function(a,i){ if(a&&!a.id) a.id='alb-'+slug(a.title||i); });
    imgs.forEach(function(im,i){ if(im&&!im.id) im.id='img-'+i+'-'+slug(im.title||''); if(im&&im.featured==='true') im.featured=true; if(im&&typeof im.tags==='string') im.tags=im.tags.split(',').map(function(x){return x.trim();}).filter(Boolean); });
  })();

  var st=node.__pgState||{view:'root', categoryId:null, albumId:null, filter:'all', shown:0, slide:0, impressed:false};
  if(!node.__pgHydrated){
    var fromUrl=_pgReadUrlState(PG, cats, albums);
    if(fromUrl){ st.view=fromUrl.view||'root'; st.categoryId=fromUrl.categoryId||null; st.albumId=fromUrl.albumId||null; }
    node.__pgHydrated=true;
  }
  node.__pgState=st;

  // Mosaic lock / randomize
  var layout=String(PG.layout||'smart-mosaic');
  var randMode=String(PG.mosaicRandomize||(PG.mosaicLocked===false?'once':'locked'));
  if((layout==='smart-mosaic'||layout==='random-mosaic'||layout==='collage')&&randMode==='every-load'&&!st._seeded){
    PG.mosaicSeed=Math.floor(Math.random()*9999)+1;
    st._seeded=true;
  }
  var layoutMap={};
  if(Array.isArray(PG.mosaicLayout)&&PG.mosaicLayout.length&&PG.mosaicLocked!==false){
    PG.mosaicLayout.forEach(function(row){ if(row&&row.id) layoutMap[row.id]=row.size; });
  }

  var mode=String(PG.structureMode||'simple');
  var dens=String(PG.density||'balanced');
  var colsD=parseInt(PG.columnsDesktop,10); if(!(colsD>=2&&colsD<=6)) colsD=4;
  var colsT=parseInt(PG.columnsTablet,10); if(!(colsT>=1&&colsT<=4)) colsT=3;
  var colsM=parseInt(PG.columnsMobile,10); if(!(colsM>=1&&colsM<=3)) colsM=2;
  var gap=parseInt(PG.gap,10); if(isNaN(gap)) gap=(dens==='airy'?22:dens==='compact'?8:dens==='edge'?2:12);
  var radius=parseInt(PG.radius,10); if(isNaN(radius)) radius=12;
  var loadN=parseInt(PG.loadMoreCount,10); if(isNaN(loadN)||loadN<4) loadN=16;
  var virtAt=parseInt(PG.virtualizeAt,10); if(isNaN(virtAt)) virtAt=48;
  node.style.setProperty('--pg-cols', String(colsD));
  node.style.setProperty('--pg-cols-tab', String(colsT));
  node.style.setProperty('--pg-cols-mob', String(colsM));
  node.style.setProperty('--pg-gap', gap+'px');
  node.style.setProperty('--pg-radius', radius+'px');
  node.style.setProperty('--pg-collage-rot', (parseInt(PG.collageRotation,10)||4)+'deg');
  node.style.setProperty('--pg-collage-overlap', (parseInt(PG.collageOverlap,10)||12)+'px');
  function setC(css,val){ val=String(val||'').trim(); if(val) node.style.setProperty(css,val); else node.style.removeProperty(css); }
  setC('--pg-eyebrow', PG.eyebrowColor); setC('--pg-title', PG.titleColor); setC('--pg-intro', PG.introColor);
  setC('--pg-cap', PG.captionColor||''); setC('--pg-filter', PG.filterColor); setC('--pg-filter-active', PG.activeFilterColor);
  setC('--pg-badge-bg', PG.badgeBg); setC('--pg-badge-fg', PG.badgeText);
  node.className=node.className.replace(/\bpg-\S+/g,'').replace(/\s+/g,' ').trim()+' section';
  node.classList.add('pg-dense-'+dens);
  if(dens==='edge') node.classList.add('pg-edge');
  if(PG.hover==='zoom') node.classList.add('pg-hover-zoom');
  if(PG.hover==='lift') node.classList.add('pg-hover-lift');
  if(PG.hover==='caption'||PG.hover==='reveal-caption') node.classList.add('pg-hover-caption');

  function catById(id){ for(var i=0;i<cats.length;i++) if(cats[i].id===id) return cats[i]; return null; }
  function albById(id){ for(var i=0;i<albums.length;i++) if(albums[i].id===id) return albums[i]; return null; }
  var title=PG.heading||'Gallery';
  var intro=PG.intro||'';
  var eyebrow=PG.eyebrow||'';
  var crumb=[];
  var visibleImgs=imgs.slice();
  var cards=null;
  if(mode==='categories'||mode==='categories-albums'){
    if(st.view==='root'){
      cards=cats.map(function(c){
        var n=imgs.filter(function(im){return im.categoryId===c.id;}).length;
        var aN=albums.filter(function(a){return a.categoryId===c.id;}).length;
        return {kind:'category', id:c.id, title:c.name, intro:c.intro, cover:c.cover||'', meta:(mode==='categories-albums'?(aN+' projects · '+n+' photos'):(n+' photos'))};
      });
    } else if(st.view==='category'){
      var cat=catById(st.categoryId);
      if(cat){ title=cat.name; intro=cat.intro||''; eyebrow=cat.eyebrow||eyebrow; crumb=['Gallery', cat.name]; if(cat.seoTitle) title=cat.seoTitle; if(cat.seoDescription) intro=cat.seoDescription; }
      if(mode==='categories-albums'){
        cards=albums.filter(function(a){return a.categoryId===st.categoryId;}).map(function(a){
          var n=imgs.filter(function(im){return im.albumId===a.id;}).length;
          return {kind:'album', id:a.id, title:a.title, intro:a.intro, cover:a.cover||'', meta:(a.location?a.location+' · ':'')+n+' photos'};
        });
      } else {
        visibleImgs=imgs.filter(function(im){return im.categoryId===st.categoryId;});
      }
    } else if(st.view==='album'){
      var alb=albById(st.albumId); var c2=alb?catById(alb.categoryId):null;
      if(alb){ title=alb.title; intro=alb.intro||''; eyebrow=alb.eyebrow||eyebrow; crumb=['Gallery', c2?c2.name:'Category', alb.title]; if(alb.seoTitle) title=alb.seoTitle; if(alb.seoDescription) intro=alb.seoDescription; }
      visibleImgs=imgs.filter(function(im){return im.albumId===st.albumId;});
    }
  }
  if(mode==='filtered'||(mode==='simple'&&PG.filtersEnabled&&PG.filterSource==='tags')){
    if(st.filter&&st.filter!=='all'){
      visibleImgs=visibleImgs.filter(function(im){
        var t=Array.isArray(im.tags)?im.tags:String(im.tags||'').split(',').map(function(x){return x.trim();}).filter(Boolean);
        return t.indexOf(st.filter)>=0 || im.categoryId===st.filter;
      });
    }
  }
  if(!st.shown) st.shown=Math.min(loadN, visibleImgs.length||loadN);
  // Virtualisation: cap rendered DOM window for huge galleries
  var useVirt=visibleImgs.length>=virtAt && (layout==='grid'||layout==='smart-mosaic'||layout==='editorial'||layout==='masonry'||layout==='justified'||layout==='collage');
  if(useVirt&&st.shown>virtAt+loadN){
    // keep a sliding window ending at shown
    st._virtStart=Math.max(0, st.shown-(virtAt+loadN));
  } else {
    st._virtStart=0;
  }

  _pgWriteUrlState(PG, st, cats, albums);
  _pgApplySeo(PG, title, intro);
  if(!st.impressed){ st.impressed=true; _pgTrack(PG,'gallery_impression',{layout:layout, mode:mode, count:visibleImgs.length}); }

  var host=node.querySelector('.pg-root'); if(!host){ host=document.createElement('div'); host.className='pg-root'; node.appendChild(host); }
  var hl=String(PG.headerLayout||'centred');
  var headCls='pg-head pg-h-'+hl;
  var headStyle='';
  if(hl==='hero'&&(PG.coverImage||(visibleImgs[0]&&visibleImgs[0].src))){
    headStyle=' style="background-image:url(\''+esc(PG.coverImage||visibleImgs[0].src)+'\')"';
  }
  var headHtml='<div class="'+headCls+'"'+headStyle+'>';
  if(PG.showBadge!==false&&PG.badge) headHtml+='<div class="pg-badge">'+esc(PG.badge)+'</div>';
  if(PG.showEyebrow!==false&&eyebrow) headHtml+='<div class="pg-eyebrow">'+esc(eyebrow)+'</div>';
  if(PG.showTitle!==false) headHtml+='<h2 class="pg-title">'+esc(title)+'</h2>';
  if(PG.showIntro!==false&&intro) headHtml+='<p class="pg-intro">'+esc(intro)+'</p>';
  if(PG.showSupporting&&PG.supporting) headHtml+='<p class="pg-supporting">'+esc(PG.supporting)+'</p>';
  var metaBits=[];
  if(PG.showBreadcrumb!==false&&crumb.length) metaBits.push('<span class="pg-crumb">'+esc(crumb.join(' / '))+'</span>');
  if(PG.showBack!==false&&st.view!=='root') metaBits.push('<button type="button" class="pg-back" data-pg-back="1">← Back</button>');
  if(PG.showCount!==false){
    if(cards) metaBits.push('<span>'+cards.length+(mode==='categories-albums'&&st.view==='root'?' categories':(st.view==='category'?' projects':' items'))+'</span>');
    else metaBits.push('<span>'+visibleImgs.length+' photos</span>');
  }
  if(metaBits.length) headHtml+='<div class="pg-meta">'+metaBits.join('')+'</div>';
  if(PG.showCta&&PG.ctaText){
    var href=(PG.ctaAction==='call')?'#':'#quote';
    headHtml+='<a class="pg-cta" href="'+esc(href)+'" data-pg-cta="1">'+esc(PG.ctaText)+'</a>';
  }
  headHtml+='</div>';
  var filtersHtml='';
  var showFilters=(mode==='filtered'||(PG.filtersEnabled&&mode==='simple'&&PG.filterSource==='tags'))&&st.view==='root'&&!cards;
  if(showFilters){
    var tags={};
    imgs.forEach(function(im){
      (Array.isArray(im.tags)?im.tags:String(im.tags||'').split(',').map(function(x){return x.trim();}).filter(Boolean)).forEach(function(t){ if(t) tags[t]=(tags[t]||0)+1; });
    });
    if(PG.filterSource==='categories'){ cats.forEach(function(c){ tags[c.name]=imgs.filter(function(im){return im.categoryId===c.id;}).length; }); }
    var keys=Object.keys(tags);
    if(keys.length){
      var fStyle=String(PG.filterStyle||'pills');
      filtersHtml='<div class="pg-filters pg-f-'+esc(fStyle)+'" role="tablist">';
      if(PG.showAllTab!==false) filtersHtml+='<button type="button" class="pg-chip'+(st.filter==='all'?' is-on':'')+'" data-pg-filter="all">All'+(PG.showFilterCounts?' ('+imgs.length+')':'')+'</button>';
      keys.forEach(function(k){
        filtersHtml+='<button type="button" class="pg-chip'+(st.filter===k?' is-on':'')+'" data-pg-filter="'+esc(k)+'">'+esc(k)+(PG.showFilterCounts?' ('+tags[k]+')':'')+'</button>';
      });
      filtersHtml+='</div>';
    }
  }
  var bodyHtml='';
  if(cards&&cards.length){
    var cardLay=String(PG.cardLayout||'overlay');
    bodyHtml='<div class="pg-cards">';
    cards.forEach(function(c){
      var cls='pg-card'+(cardLay==='overlay'?' pg-overlay-card':'');
      bodyHtml+='<div class="'+cls+'" data-pg-open="'+esc(c.kind)+'" data-pg-id="'+esc(c.id)+'">'
        +'<div class="pg-card-shot">'+(c.cover?('<img src="'+esc(c.cover)+'" alt="'+esc(c.title)+'" loading="lazy">'):'<div class="pg-ph"></div>')+'</div>'
        +'<div class="pg-card-body"><h3>'+esc(c.title)+'</h3>'+(c.intro?'<p>'+esc(c.intro)+'</p>':'')+(c.meta?'<div class="pg-card-meta">'+esc(c.meta)+'</div>':'')+'</div></div>';
    });
    bodyHtml+='</div>';
  } else if(!visibleImgs.length){
    bodyHtml='<div class="pg-empty">No images match these filters.</div>';
  } else {
    var start=st._virtStart||0;
    var slice=visibleImgs.slice(start, st.shown||loadN);
    window.__PG_LB=visibleImgs.map(function(im){ return {src:im.src, title:im.title||im.alt||'', caption:im.caption||'', id:im.id||''}; });
    if(layout==='filmstrip'){
      bodyHtml='<div class="pg-film">'+slice.map(function(im,i){ return _pgTile(im,start+i,layout,PG,true,layoutMap); }).join('')+'</div>';
    } else if(layout==='slideshow'){
      var cur=slice[st.slide%slice.length]||slice[0];
      bodyHtml='<div class="pg-slide"><div class="pg-stage"><img src="'+esc(cur.src)+'" alt="'+esc(cur.alt||cur.title||'')+'"></div>'
        +'<div class="pg-slide-nav"><button type="button" data-pg-slide="-1">Prev</button><button type="button" data-pg-slide="1">Next</button></div></div>';
    } else if(layout==='stacked'){
      bodyHtml='<div class="pg-stacked">'+slice.map(function(im,i){ return _pgTile(im,start+i,layout,PG,false,layoutMap); }).join('')+'</div>';
    } else if(layout==='collage'){
      bodyHtml='<div class="pg-collage">'+slice.map(function(im,i){ return _pgTile(im,start+i,layout,PG,true,layoutMap); }).join('')+'</div>';
    } else if(layout==='feature-grid'){
      var feat=slice[0]; var rest=slice.slice(1,5);
      bodyHtml='<div class="pg-feature"><div class="pg-feat">'+_pgTile(feat,start,layout,PG,false,layoutMap)+'</div><div class="pg-side">'+rest.map(function(im,i){return _pgTile(im,start+i+1,layout,PG,false,layoutMap);}).join('')+'</div></div>';
      if(slice.length>5) bodyHtml+='<div class="pg-grid pg-mosaic" style="margin-top:var(--pg-gap)">'+slice.slice(5).map(function(im,i){return _pgTile(im,start+i+5,layout,PG,true,layoutMap);}).join('')+'</div>';
    } else if(layout==='masonry'){
      bodyHtml='<div class="pg-masonry">'+slice.map(function(im,i){ return _pgTile(im,start+i,layout,PG,false,layoutMap); }).join('')+'</div>';
    } else if(layout==='justified'){
      bodyHtml='<div class="pg-justified">'+slice.map(function(im,i){ return _pgTile(im,start+i,layout,PG,false,layoutMap); }).join('')+'</div>';
    } else {
      var ratio=String(PG.ratio||'original');
      var rCls={square:'pg-ratio-square','4:5':'pg-ratio-45','3:4':'pg-ratio-34','4:3':'pg-ratio-43','3:2':'pg-ratio-32','16:9':'pg-ratio-169','21:9':'pg-ratio-219'}[ratio]||'';
      var mosaic=(layout==='smart-mosaic'||layout==='editorial'||layout==='random-mosaic'||layout==='mosaic');
      bodyHtml='<div class="pg-grid'+(mosaic?' pg-mosaic':'')+(rCls?' '+rCls:'')+'">'+slice.map(function(im,i){ return _pgTile(im,start+i,layout,PG,mosaic,layoutMap); }).join('')+'</div>';
    }
    if(visibleImgs.length>(st.shown||loadN)){
      bodyHtml+='<div class="pg-more"><button type="button" data-pg-more="1">Load more</button><div class="pg-sentinel" data-pg-sentinel="1" aria-hidden="true"></div></div>';
    }
  }
  var wrapInner='<div class="wrap">'+headHtml+(hl==='titleFilters'?'':filtersHtml)+bodyHtml+'</div>';
  if(hl==='titleFilters'){
    wrapInner='<div class="wrap">'+headHtml.replace('</div>', filtersHtml+'</div>')+bodyHtml+'</div>';
  }
  host.innerHTML=wrapInner;
  if(!document.getElementById('pg-lightbox')){
    var lb=document.createElement('div'); lb.id='pg-lightbox';
    lb.innerHTML='<div class="pg-lb-inner"><button type="button" class="pg-lb-close" aria-label="Close">×</button>'
      +'<button type="button" class="pg-lb-prev" aria-label="Previous">‹</button>'
      +'<button type="button" class="pg-lb-next" aria-label="Next">›</button>'
      +'<img class="pg-lb-img" alt="">'
      +'<div class="pg-lb-cap"></div><div class="pg-lb-count"></div><div class="pg-lb-thumbs"></div></div>';
    document.body.appendChild(lb);
  }
  // Infinite scroll sentinel
  try{
    var sent=host.querySelector('[data-pg-sentinel]');
    if(sent&&'IntersectionObserver' in window){
      if(node.__pgIO) node.__pgIO.disconnect();
      node.__pgIO=new IntersectionObserver(function(entries){
        entries.forEach(function(en){
          if(!en.isIntersecting) return;
          if(visibleImgs.length<=(st.shown||0)) return;
          st.shown=(st.shown||loadN)+loadN;
          _pgTrack(PG,'gallery_load_more',{shown:st.shown});
          _pgRenderPremiumGallery(PG, node);
        });
      },{root:null, rootMargin:'400px', threshold:0});
      node.__pgIO.observe(sent);
    }
  }catch(_io){}
  if(!node.__pgBound){
    node.__pgBound=true;
    node.addEventListener('click',function(ev){
      var t=ev.target; if(!t||!t.closest) return;
      var back=t.closest('[data-pg-back]');
      if(back){
        if(st.view==='album'){ st.view='category'; st.albumId=null; }
        else { st.view='root'; st.categoryId=null; st.albumId=null; }
        st.shown=0; _pgTrack(PG,'gallery_nav',{action:'back', view:st.view}); _pgRenderPremiumGallery(PG, node); return;
      }
      var filt=t.closest('[data-pg-filter]');
      if(filt){ st.filter=filt.getAttribute('data-pg-filter')||'all'; st.shown=0; _pgTrack(PG,'gallery_filter',{filter:st.filter}); _pgRenderPremiumGallery(PG, node); return; }
      var open=t.closest('[data-pg-open]');
      if(open){
        var kind=open.getAttribute('data-pg-open'); var id=open.getAttribute('data-pg-id');
        if(kind==='category'){ st.view='category'; st.categoryId=id; st.albumId=null; st.shown=0; _pgTrack(PG,'gallery_category',{categoryId:id}); }
        else if(kind==='album'){ st.view='album'; st.albumId=id; st.shown=0; _pgTrack(PG,'gallery_album',{albumId:id}); }
        _pgRenderPremiumGallery(PG, node); return;
      }
      var more=t.closest('[data-pg-more]');
      if(more){ st.shown=(st.shown||loadN)+loadN; _pgTrack(PG,'gallery_load_more',{shown:st.shown}); _pgRenderPremiumGallery(PG, node); return; }
      var sbtn=t.closest('[data-pg-slide]');
      if(sbtn){ st.slide=(st.slide||0)+parseInt(sbtn.getAttribute('data-pg-slide'),10); if(st.slide<0) st.slide=0; _pgTrack(PG,'gallery_slideshow',{slide:st.slide}); _pgRenderPremiumGallery(PG, node); return; }
      var cta=t.closest('[data-pg-cta]');
      if(cta){ _pgTrack(PG,'cta_click',{action:'gallery_cta'}); }
      var tile=t.closest('[data-pg-idx]');
      if(tile && PG.lightboxOn!==false){
        var idx=parseInt(tile.getAttribute('data-pg-idx'),10)||0;
        _pgTrack(PG,'gallery_image_click',{idx:idx});
        _pgOpenLightbox(idx, PG);
      }
    });
  }
}
function _pgTile(im, i, layout, PG, mosaic, layoutMap){
  var sz=mosaic?_pgSizeClass(im, layout, PG.mosaicSeed, i, layoutMap):'';
  var badge=(im.badge?('<span class="pg-ibadge">'+esc(im.badge)+'</span>'):'');
  var cap=esc(im.title||im.caption||im.alt||'');
  var rot='';
  if(layout==='collage'){
    var deg=((i%5)-2)*(parseInt(PG.collageRotation,10)||4);
    rot=' style="--pg-rot:'+deg+'deg"';
  }
  return '<div class="pg-item'+(sz?' '+sz:'')+(layout==='collage'?' pg-collage-item':'')+'" data-pg-idx="'+i+'" role="button" tabindex="0"'+rot+'>'
    +badge+'<img src="'+esc(im.src)+'" alt="'+esc(im.alt||im.title||'')+'" loading="'+(i<6?'eager':'lazy')+'">'
    +'<div class="pg-cap">'+cap+'</div></div>';
}
function _pgOpenLightbox(idx, PG){
  var lb=document.getElementById('pg-lightbox'); if(!lb) return;
  var items=window.__PG_LB||[]; if(!items.length) return;
  lb.classList.toggle('pg-lb-light', PG.lightboxStyle==='light');
  var cur=idx||0;
  _pgTrack(PG,'gallery_lightbox',{idx:cur, imageId:(items[cur]&&items[cur].id)||''});
  function paint(){
    if(cur<0) cur=items.length-1; if(cur>=items.length) cur=0;
    var it=items[cur];
    var img=lb.querySelector('.pg-lb-img'); if(img){ img.src=it.src; img.alt=it.title||''; }
    var cap=lb.querySelector('.pg-lb-cap'); if(cap){ cap.textContent=(PG.lightboxCaptions===false)?'':(it.caption||it.title||''); }
    var ct=lb.querySelector('.pg-lb-count'); if(ct) ct.textContent=(cur+1)+' / '+items.length;
    var th=lb.querySelector('.pg-lb-thumbs');
    if(th){
      if(PG.lightboxThumbnails===false){ th.innerHTML=''; }
      else {
        th.innerHTML=items.map(function(x,i){ return '<button type="button" class="'+(i===cur?'is-on':'')+'" data-pg-lbi="'+i+'"><img src="'+esc(x.src)+'" alt=""></button>'; }).join('');
      }
    }
  }
  paint(); lb.classList.add('open');
  if(!lb.__bound){
    lb.__bound=true;
    lb.addEventListener('click',function(ev){
      var t=ev.target; if(!t||!t.closest) return;
      if(t.closest('.pg-lb-close')||t===lb){ lb.classList.remove('open'); return; }
      if(t.closest('.pg-lb-next')){ cur++; _pgTrack(PG,'gallery_nav',{action:'next'}); paint(); return; }
      if(t.closest('.pg-lb-prev')){ cur--; _pgTrack(PG,'gallery_nav',{action:'prev'}); paint(); return; }
      var b=t.closest('[data-pg-lbi]'); if(b){ cur=parseInt(b.getAttribute('data-pg-lbi'),10)||0; paint(); }
    });
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('open')) return;
      if(e.key==='Escape') lb.classList.remove('open');
      else if(e.key==='ArrowRight'){ cur++; paint(); }
      else if(e.key==='ArrowLeft'){ cur--; paint(); }
    });
  }
}


  // Order Storefront: style + boot. Style-only path used by Live Preview colour dragging
  // so the catalogue is not destroyed/reloaded on every picker input.
  function applyOrderStorefrontCfg(C, SEC){
    SEC=SEC||((C&&C.sections)||{});
    var OS=SEC.orderStorefront||{};
    var node=document.querySelector('[data-sec="orderStorefront"]');
    if(!node) return;
    function _osHex(v){ v=String(v||'').trim(); return /^#[0-9a-fA-F]{6}$/.test(v)?v:''; }
    function _osSet(name,val){ if(val) node.style.setProperty(name,val); else node.style.removeProperty(name); }
    if(OS.on!==true){ node.style.display='none'; return; }
    node.style.display='';
    var _eh=node.querySelector('.eyebrow,.ey'); if(_eh){ _eh.textContent=(OS.eyebrow||''); var _ec=_osHex(OS.eyebrowColor); if(_ec){ _eh.style.color=_ec; } else { _eh.style.removeProperty('color'); } }
    var _hh=node.querySelector('h2'); if(_hh){ _hh.textContent=(OS.heading||''); var _hc=_osHex(OS.headingColor); if(_hc){ _hh.style.color=_hc; } else { _hh.style.removeProperty('color'); } }
    var _pp=node.querySelector('.intro'); if(_pp){ var _pv=(OS.intro||''); _pp.textContent=_pv; _pp.style.display=_pv?'':'none'; var _ic=_osHex(OS.introColor); if(_ic){ _pp.style.color=_ic; } else { _pp.style.removeProperty('color'); } }
    var _bg=_osHex(OS.bg); if(_bg) node.style.background=_bg; else node.style.removeProperty('background');
    _osSet('--os-eyebrow', _osHex(OS.eyebrowColor));
    _osSet('--os-heading', _osHex(OS.headingColor));
    _osSet('--os-intro', _osHex(OS.introColor));
    _osSet('--lp-oe-accent', _osHex(OS.accent));
    _osSet('--lp-oe-card', _osHex(OS.cardBg));
    _osSet('--lp-oe-line', _osHex(OS.cardBorder));
    _osSet('--lp-oe-ink', _osHex(OS.text));
    _osSet('--lp-oe-muted', _osHex(OS.muted));
    _osSet('--lp-oe-btn-bg', _osHex(OS.btnBg));
    _osSet('--lp-oe-btn-text', _osHex(OS.btnText));
    _osSet('--lp-oe-input-bg', _osHex(OS.inputBg));
    _osSet('--lp-oe-input-border', _osHex(OS.inputBorder));
    _osSet('--lp-oe-page-bg', _bg);
    if(OS.maxWidth!=null && OS.maxWidth!=='' && isFinite(Number(OS.maxWidth))) _osSet('--lp-oe-maxw', Number(OS.maxWidth)+'px'); else node.style.removeProperty('--lp-oe-maxw');
    if(OS.padding!=null && OS.padding!=='' && isFinite(Number(OS.padding))) _osSet('--lp-oe-pad', Number(OS.padding)+'px'); else node.style.removeProperty('--lp-oe-pad');
    if(OS.radius!=null && OS.radius!=='' && isFinite(Number(OS.radius))) _osSet('--lp-oe-radius', Number(OS.radius)+'px'); else node.style.removeProperty('--lp-oe-radius');
    var _mount=node.querySelector('#lp-order-storefront,[data-lp-order-storefront]');
    if(!_mount) return;
    var _slug=(C&&C.slug||'').trim().toLowerCase();
    if(_slug) _mount.setAttribute('data-slug',_slug);
    var _showPortal=OS.showPortalLink!==false;
    _mount.setAttribute('data-show-portal',_showPortal?'1':'0');
    _mount.setAttribute('data-portal-label', OS.portalCtaLabel||'Sign in to your orders');
    // Push section colours onto the live catalogue so CSS override + editor colours win over API defaults.
    var _oe=_mount.querySelector('.lp-oe')||_mount;
    ['--lp-oe-accent','--lp-oe-card','--lp-oe-line','--lp-oe-ink','--lp-oe-muted','--lp-oe-btn-bg','--lp-oe-btn-text','--lp-oe-input-bg','--lp-oe-input-border','--lp-oe-page-bg','--lp-oe-maxw','--lp-oe-pad','--lp-oe-radius'].forEach(function(k){
      var v=node.style.getPropertyValue(k);
      if(v) _oe.style.setProperty(k, v.trim());
      else _oe.style.removeProperty(k);
    });
    // Mirror onto --oe-* / legacy --accent/--card so catalogue + cart CSS matches section CSS.
    var _alias={
      '--oe-accent':'--lp-oe-accent','--oe-card':'--lp-oe-card','--oe-line':'--lp-oe-line','--oe-ink':'--lp-oe-ink','--oe-muted':'--lp-oe-muted',
      '--oe-btn':'--lp-oe-btn-bg','--oe-btn-text':'--lp-oe-btn-text','--accent':'--lp-oe-accent','--card':'--lp-oe-card','--line':'--lp-oe-line','--ink':'--lp-oe-ink','--muted':'--lp-oe-muted'
    };
    Object.keys(_alias).forEach(function(k){
      var src=_alias[k];
      var v=node.style.getPropertyValue(src);
      if(v) _oe.style.setProperty(k, v.trim());
      else if(k==='--oe-btn'){ var a=node.style.getPropertyValue('--lp-oe-accent'); if(a) _oe.style.setProperty(k, a.trim()); else _oe.style.removeProperty(k); }
      else _oe.style.removeProperty(k);
    });
    // Already live: update CSS vars only — never tear down / re-fetch the catalogue.
    if(_mount.__lpOeBooted && _mount.__lpOeApp){
      try{
        if(typeof _mount.__lpOeApp.applyAppearance==='function') _mount.__lpOeApp.applyAppearance();
      }catch(_apErr){}
      return;
    }
    if(window.LPOrderStorefront && typeof window.LPOrderStorefront.scan==='function'){
      try{ window.LPOrderStorefront.scan(); }catch(_scanErr){}
    }
  }
  window.__lpApplyOrderStorefrontStyles=function(_c){
    var __cfg=_c||{};
    try{ if(typeof __lpApplyColorOverrides==='function') __cfg=__lpApplyColorOverrides(_c)||_c; }catch(_co){ __cfg=_c||{}; }
    applyOrderStorefrontCfg(__cfg, (__cfg&&__cfg.sections)||{});
  };
  function _lpDetachLiveOrderStorefront(){
    try{
      var el=document.querySelector('#lp-order-storefront,[data-lp-order-storefront]');
      if(el && el.__lpOeBooted && el.__lpOeApp) return el;
    }catch(_e){}
    return null;
  }
  function _lpReattachLiveOrderStorefront(kept){
    if(!kept) return;
    try{
      var slot=document.querySelector('#lp-order-storefront,[data-lp-order-storefront]');
      if(slot && slot!==kept && slot.parentNode) slot.parentNode.replaceChild(kept, slot);
    }catch(_e){}
  }

/*LPQX*//*LPQX-paths-v1*/
function _lpQxEsc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function _lpQxOpts(v){ return (Array.isArray(v)?v:String(v||'').split(/\n|,/)).map(function(s){ return String(s).trim(); }).filter(Boolean).slice(0,40); }
function _lpQxCss(){
  if(document.getElementById('lp-qx-css')) return;
  var st=document.createElement('style'); st.id='lp-qx-css';
  st.textContent='.lp-qx-group{border:0;margin:0 0 14px;padding:0;min-width:0}.lp-qx-group legend{padding:0;margin:0;width:100%}.lp-qx-group .lp-qx-legend{margin-bottom:8px}'+
  '.lp-qx-opts{display:flex;flex-wrap:wrap;gap:8px}.lp-qx-opt{position:relative;display:inline-flex;align-items:center;gap:8px;margin:0;padding:10px 14px;border:1.5px solid rgba(20,26,36,.16);border-radius:999px;background:#fff;color:#141a24;font-weight:600;font-size:14px;cursor:pointer;line-height:1.2;transition:border-color .15s,background .15s;text-transform:none;letter-spacing:normal}'+
  '.lp-qx-opt input{position:absolute;opacity:0;width:1px;height:1px}.lp-qx-opt span::before{content:"";display:inline-block;width:14px;height:14px;margin-right:8px;vertical-align:-2px;border:1.5px solid rgba(20,26,36,.35);border-radius:4px;background:#fff}'+
  '.lp-qx-opt input[type=radio]+span::before{border-radius:50%}.lp-qx-opt input:checked+span::before{background:var(--pipe,#1f7bb8) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27white%27 stroke-width=%274%27%3E%3Cpath d=%27M5 12l5 5L20 7%27/%3E%3C/svg%3E") center/11px no-repeat;border-color:var(--pipe,#1f7bb8)}'+
  '.lp-qx-opt:has(input:checked){border-color:var(--pipe,#1f7bb8);background:color-mix(in srgb,var(--pipe,#1f7bb8) 8%,#fff)}.lp-qx-opt:has(input:focus-visible){outline:2px solid var(--pipe,#1f7bb8);outline-offset:2px}'+
  '.lp-qx-req{color:#d92d20}'+
  '.lpq-paths{border:0;margin:0 0 16px;padding:0;min-width:0}.lpq-paths legend{padding:0;margin:0 0 8px;font-weight:700}'+
  '.lpq-seg{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}'+
  '.lpq-seg label{position:relative;display:flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:10px 14px;border:1.5px solid rgba(20,26,36,.2);border-radius:var(--lpq-radius,10px);background:#fff;color:#141a24;font-weight:700;cursor:pointer;text-transform:none;letter-spacing:normal;margin:0}'+
  '.lpq-seg input{position:absolute;opacity:0;width:1px;height:1px}.lpq-seg svg{width:18px;height:18px;flex:none}'+
  '.lpq-seg label:has(input:checked){background:var(--pipe,#1f7bb8);border-color:var(--pipe,#1f7bb8);color:#fff}.lpq-seg label:has(input:focus-visible){outline:2px solid var(--pipe,#1f7bb8);outline-offset:2px}'+
  '[data-qx-path][hidden]{display:none!important}'+
  '#quoteForm.lpq-pf{display:flex;flex-direction:column}#quoteForm.lpq-pf>*{order:6}#quoteForm.lpq-pf>h3{order:0}#quoteForm.lpq-pf>.lp-hp{order:0}#quoteForm.lpq-pf>.lpq-paths{order:1}'+
  '#quoteForm.lpq-pf>[data-qf=job],#quoteForm.lpq-pf>[data-qf=suburb]{order:2}#quoteForm.lpq-pf>#quoteExtraFields{order:3}#quoteForm.lpq-pf>[data-qf=detail]{order:4}'+
  '#quoteForm.lpq-pf>.form-row,#quoteForm.lpq-pf>[data-qf=email]{order:5}#quoteForm.lpq-pf>[data-lpf]{order:6}#quoteForm.lpq-pf>button{order:7}#quoteForm.lpq-pf>.q-fine{order:8}';
  document.head.appendChild(st);
}
var _LPQ_ICON={ home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>', building:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1"/><path d="M10 21v-3h4v3"/>' };
function _lpQxPaths(Q){
  return (Array.isArray(Q&&Q.paths)?Q.paths:[]).filter(function(p){ return p&&p.on!==false&&String(p.label||'').trim()&&String(p.key||'').trim(); }).slice(0,4);
}
/* The active enquiry path key ('' when the form has no paths). */
function _lpQxActive(Q){
  var ps=_lpQxPaths(Q); if(ps.length<2) return '';
  var cur=String(window._lpQxPath||'');
  return ps.some(function(p){ return String(p.key)===cur; })?cur:String(ps[0].key);
}
function _lpQxApplyPath(form,Q){
  var key=_lpQxActive(Q);
  if(form){ if(key) form.setAttribute('data-lpq-path',key); else form.removeAttribute('data-lpq-path'); }
  var scope=form||document;
  Array.prototype.forEach.call(scope.querySelectorAll('[data-qx-path]'),function(el){
    var p=el.getAttribute('data-qx-path'); var show=!p||!key||p===key;
    if(show) el.removeAttribute('hidden'); else el.setAttribute('hidden','');
  });
  try{ document.dispatchEvent(new CustomEvent('lpq:path',{detail:{key:key}})); }catch(_e){}
}
function _lpQxRender(host,Q){
  if(!host) return;
  _lpQxCss();
  var form=host.closest?(host.closest('#quoteForm')||host.parentNode):host.parentNode;
  var ps=_lpQxPaths(Q), key=_lpQxActive(Q);
  if(form){
    form.classList.toggle('lpq-pf',!!(Q&&Q.fieldOrder==='project-first'));
    var oldSeg=form.querySelector(':scope > .lpq-paths'); if(oldSeg) oldSeg.parentNode.removeChild(oldSeg);
    if(ps.length>=2){
      var leg=_lpQxEsc(String((Q&&Q.pathsLabel)||'Project type').trim()||'Project type');
      var seg='<fieldset class="lpq-paths" data-lpq-paths><legend>'+leg+'</legend><div class="lpq-seg">'+ps.map(function(p){
        var ic=_LPQ_ICON[String(p.icon||'')]; var svg=ic?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ic+'</svg>':'';
        return '<label><input type="radio" name="lpq-path" value="'+_lpQxEsc(p.key)+'" data-label="'+_lpQxEsc(String(p.label).trim())+'"'+(String(p.key)===key?' checked':'')+'>'+svg+'<span>'+_lpQxEsc(String(p.label).trim())+'</span></label>';
      }).join('')+'</div></fieldset>';
      var h3=form.querySelector(':scope > h3');
      if(h3) h3.insertAdjacentHTML('afterend',seg); else form.insertAdjacentHTML('afterbegin',seg);
      var segEl=form.querySelector(':scope > .lpq-paths');
      segEl.addEventListener('change',function(e){ if(e.target&&e.target.name==='lpq-path'){ window._lpQxPath=e.target.value; _lpQxApplyPath(form,Q); } });
    }
  }
  var list=(Array.isArray(Q&&Q.extraFields)?Q.extraFields:[]).map(function(x,i){ return {x:x,i:i}; }).filter(function(o){ return o.x&&o.x.on!==false&&String(o.x.label||'').trim(); });
  host.innerHTML=list.map(function(o){
    var x=o.x, i=o.i, id='q-extra-'+i, lab=_lpQxEsc(String(x.label).trim()), ph=_lpQxEsc(String(x.placeholder||'').trim());
    var t=String(x.type||'text'), req=(x.required===true||x.required==='true');
    var star=req?' <span class="lp-qx-req" aria-hidden="true">*</span>':'';
    var pth=(ps.length>=2&&String(x.path||'').trim())?String(x.path).trim():'';
    var at=' data-qf-extra="'+i+'" data-qx-type="'+_lpQxEsc(t)+'" data-qx-label="'+lab+'"'+(req?' data-qx-req="1"':'')+(pth?' data-qx-path="'+_lpQxEsc(pth)+'"':'');
    if(t==='checkboxes'||t==='radio'){
      var opts=_lpQxOpts(x.options);
      return '<fieldset class="ff lp-qx-group"'+at+'><legend><label class="lp-qx-legend">'+lab+star+'</label></legend><div class="lp-qx-opts">'+opts.map(function(op){ return '<label class="lp-qx-opt"><input type="'+(t==='radio'?'radio':'checkbox')+'" name="'+id+'" value="'+_lpQxEsc(op)+'"><span>'+_lpQxEsc(op)+'</span></label>'; }).join('')+'</div></fieldset>';
    }
    if(t==='select'){
      return '<div class="ff"'+at+'><label for="'+id+'">'+lab+star+'</label><select id="'+id+'"'+(req?' required':'')+'><option value="">'+(ph||'Choose…')+'</option>'+_lpQxOpts(x.options).map(function(op){ return '<option>'+_lpQxEsc(op)+'</option>'; }).join('')+'</select></div>';
    }
    if(t==='textarea') return '<div class="ff"'+at+'><label for="'+id+'">'+lab+star+'</label><textarea id="'+id+'" placeholder="'+ph+'"'+(req?' required':'')+'></textarea></div>';
    if(t==='date') return '<div class="ff"'+at+'><label for="'+id+'">'+lab+star+'</label><input id="'+id+'" type="date"'+(req?' required':'')+'></div>';
    if(t==='number') return '<div class="ff"'+at+'><label for="'+id+'">'+lab+star+'</label><input id="'+id+'" type="text" inputmode="decimal" placeholder="'+ph+'" autocomplete="off"'+(req?' required':'')+'></div>';
    return '<div class="ff"'+at+'><label for="'+id+'">'+lab+star+'</label><input id="'+id+'" type="text" placeholder="'+ph+'" autocomplete="off"'+(req?' required':'')+'></div>';
  }).join('');
  _lpQxApplyPath(form,Q);
}
/* Read every visible extra field: answers and missing required labels (the chosen path first). */
function _lpQxCollect(host){
  var res={ extras:[], missing:[] };
  if(!host) return res;
  var form=host.closest?(host.closest('#quoteForm')||host.parentNode):host.parentNode;
  var seg=form&&form.querySelector('[data-lpq-paths]');
  if(seg){
    var on=seg.querySelector('input:checked');
    var lg=seg.querySelector('legend');
    if(on) res.extras.push({ label:(lg&&lg.textContent.trim())||'Project type', value:on.getAttribute('data-label')||on.value });
  }
  Array.prototype.forEach.call(host.querySelectorAll('[data-qf-extra]'),function(el){
    if(el.hasAttribute('hidden')) return;
    if(el.offsetParent===null&&el.getClientRects().length===0) return;
    var t=el.getAttribute('data-qx-type')||'text', lab=el.getAttribute('data-qx-label')||'', req=el.hasAttribute('data-qx-req');
    var tmp=document.createElement('textarea'); tmp.innerHTML=lab; lab=tmp.value;
    var v='';
    if(t==='checkboxes'||t==='radio'){ v=Array.prototype.map.call(el.querySelectorAll('input:checked'),function(i){ return i.value; }).join(', '); }
    else { var f=el.querySelector('input,select,textarea'); v=f?String(f.value||'').trim():''; }
    if(v&&t==='date'){ var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v); if(m) v=m[3]+'/'+m[2]+'/'+m[1]; }
    if(v) res.extras.push({ label:lab, value:v });
    else if(req) res.missing.push(lab);
  });
  return res;
}
/* submitLead lives in a separate <script>; make the helpers reachable from it. */
try{ window._lpQxRender=_lpQxRender; window._lpQxCollect=_lpQxCollect; window._lpQxActive=_lpQxActive; }catch(_e){}
/*END-LPQX*/
/*LPSOC*/
function _lpSocialRender(C){
  try{
    var F=(C&&C.sections&&C.sections.footer)||{}, ft=document.querySelector('footer[data-sec="footer"]');
    var old=document.querySelectorAll('.lp-social'); Array.prototype.forEach.call(old,function(n){ n.remove(); });
    if(!ft) return;
    var NAMES={facebook:'Facebook',instagram:'Instagram',linkedin:'LinkedIn',youtube:'YouTube',tiktok:'TikTok',x:'X',google:'Google reviews',website:'Website',email:'Email'};
    var ICON={facebook:'facebook',instagram:'instagram',linkedin:'linkedin',youtube:'youtube',tiktok:'tiktok',x:'x',google:'star',website:'globe',email:'mail'};
    var items=(Array.isArray(F.social)?F.social:[]).filter(function(s){ return s&&s.on!==false&&String(s.url||'').trim(); }).slice(0,10);
    if(!items.length||F.showSocial===false) return;
    var I=window.LP_ICONS||{};
    function href(s){ var u=String(s.url).trim(); if(s.network==='email'&&!/^mailto:/i.test(u)) return 'mailto:'+u; if(!/^(https?:|mailto:)/i.test(u)) u='https://'+u.replace(/^\/+/,''); return u; }
    function e(t){ return String(t==null?'':t).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
    if(!document.getElementById('lp-social-css')){ var st=document.createElement('style'); st.id='lp-social-css'; st.textContent='.lp-social{margin-top:18px}.lp-social-t{display:block;margin:0 0 10px;font-size:12px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;opacity:.7}.lp-social-l{display:flex;flex-wrap:wrap;gap:10px;margin:0;padding:0;list-style:none}.lp-social a{display:grid;place-items:center;width:42px;height:42px;border-radius:50%;border:1.5px solid color-mix(in srgb,currentColor 30%,transparent);color:inherit;transition:background .2s,border-color .2s,transform .2s}.lp-social a:hover{border-color:var(--pipe,currentColor);background:var(--pipe,rgba(255,255,255,.12));color:#fff;transform:translateY(-2px)}.lp-social svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}'; document.head.appendChild(st); }
    var box=document.createElement('div'); box.className='lp-social';
    box.innerHTML=(F.socialTitle!==''?'<span class="lp-social-t">'+e(F.socialTitle||'Follow us')+'</span>':'')+'<ul class="lp-social-l">'+items.map(function(s){
      var n=String(s.network||'website'), nm=NAMES[n]||'Link', ic=I[ICON[n]||'globe']||I.globe||'';
      return '<li><a href="'+e(href(s))+'" target="_blank" rel="noopener" aria-label="'+e(nm)+'" title="'+e(nm)+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+ic+'</svg></a></li>';
    }).join('')+'</ul>';
    var host=ft.querySelector('.f-brand')||ft.querySelector('.footer-top')||ft.querySelector('.wrap-wide')||ft;
    host.appendChild(box);
  }catch(_e){}
}
/*END-LPSOC*/
function applyCfg(C){
    C=C||{}; var th=C.theme||{};
    try{ if(window.LP_registerIcons) window.LP_registerIcons(C.iconLib); }catch(_il){}
    var __lay=(C.layout&&typeof C.layout==='string')?C.layout:'classic'; if(__lay!=='classic'&&__lay!=='quote-first'&&__lay!=='photo-proof'&&__lay!=='emergency-response'&&__lay!=='authority-builder'&&__lay!=='service-area-dominator'&&__lay!=='reviews-first'&&__lay!=='premium-showcase'&&__lay!=='offer-funnel'&&__lay!=='ba-hero-slider'&&__lay!=='hero-image-slider'&&__lay!=='social-proof-feed') __lay='classic'; try{ var __de=document.documentElement; var __cl=(__de.className||'').split(' ').filter(function(x){return x && x.indexOf('layout-')!==0;}); __cl.push('layout-'+__lay); __de.className=__cl.join(' '); }catch(e){}
    try{ var __mn=document.querySelector('main#top'); if(__mn){ __mn.style.display='flex'; __mn.style.flexDirection='column';
      var __kids=[]; try{ __kids=[].slice.call(__mn.querySelectorAll(':scope > [data-sec]')); }catch(__e0){ __kids=[].filter.call(__mn.children||[],function(n){return n&&n.getAttribute&&n.getAttribute('data-sec');}); }
      __kids.forEach(function(__n){ __n.style.order=''; });
      var __seen={}, __ord=[];
      function __pushNode(__n){ if(!__n) return; var __id=__n.getAttribute('data-sec'); if(!__id||__seen[__id]) return; __seen[__id]=1; __ord.push(__n); }
      function __pushId(__id){ if(!__id||__seen[__id]) return; if(__id==='promotions'){ __pushNode(__mn.querySelector('[data-sec="promotions-hero"]')); __pushNode(__mn.querySelector('[data-sec="promotions-inline"]')); __seen[__id]=1; return; } __pushNode(__mn.querySelector('[data-sec="'+__id+'"]')); }
      if(Array.isArray(C.sectionOrder)) C.sectionOrder.forEach(__pushId);
      __kids.forEach(__pushNode);
      __ord.forEach(function(__n,__ix){ __n.style.order=String(__ix+1); });
    } }catch(e){} try{ _navMenuRender(C); }catch(e){}
    applyThemeVars(th);
    try{ applyButtonLook(C); }catch(_eBl){}
    try{ applySiteMaxWidth(C); }catch(_eSmw){}
    try{ applyBreakpoints(C); }catch(_eBp){}
    if(Array.isArray(C.services)){ var grid=document.querySelector('.svcs'); if(grid){
      function _svcHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
      function _svcRgba(hex,op){ hex=_svcHex(hex); if(!hex) return ''; var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16); return 'rgba('+r+','+g+','+b+','+op+')'; }
      function _svcMediaPx(s){ var S={compact:56,standard:80,large:120,hero:180}; var img=!!(s&&s.image&&String(s.image).trim()); var base=S[s&&s.mediaSize]||(img?80:48); var sc=parseInt(s&&s.mediaScale,10); if(isNaN(sc)) sc=100; return Math.round(base*Math.max(50,Math.min(250,sc))/100); }
      var SV0=(C.sections&&C.sections.services)||{};
      var split=(SV0.mode==='split'||SV0.mode==='columns');
      var cards=(SV0.mode==='cards'||SV0.mode==='homepage'||SV0.mode==='cap');
      var svSec=document.querySelector('[data-sec="services"]');
      if(svSec){
        svSec.classList.toggle('svcs-split', !!split);
        svSec.classList.toggle('svcs-cards', !!cards);
        if(cards){
          var secBg=_svcHex(SV0.sectionBg||SV0.bg); if(secBg) svSec.style.setProperty('--svc-sec-bg',secBg); else svSec.style.removeProperty('--svc-sec-bg');
          var icoSz=parseInt(SV0.iconCircleSize!=null?SV0.iconCircleSize:88,10); if(isNaN(icoSz)) icoSz=88; icoSz=Math.max(40,Math.min(140,icoSz));
          svSec.style.setProperty('--svc-ico-size',icoSz+'px');
          var ts=SV0.titleSize; if(ts!=null&&String(ts).trim()!=='') svSec.style.setProperty('--svc-title-size', (String(ts).match(/px|rem|em|%$/)?String(ts):(+ts+'px'))); else svSec.style.removeProperty('--svc-title-size');
          var bs=SV0.bodySize; if(bs!=null&&String(bs).trim()!=='') svSec.style.setProperty('--svc-body-size', (String(bs).match(/px|rem|em|%$/)?String(bs):(+bs+'px'))); else svSec.style.removeProperty('--svc-body-size');
          var icBg=_svcHex(SV0.iconCircleBg); if(icBg) svSec.style.setProperty('--svc-ico-bg',icBg); else svSec.style.removeProperty('--svc-ico-bg');
          var icFg=_svcHex(SV0.iconColor); if(icFg) svSec.style.setProperty('--svc-icon',icFg); else svSec.style.removeProperty('--svc-icon');
          var ctc=_svcHex(SV0.cardTitleColor); if(ctc) svSec.style.setProperty('--svc-title',ctc); else svSec.style.removeProperty('--svc-title');
          var cbc=_svcHex(SV0.cardBodyColor); if(cbc) svSec.style.setProperty('--svc-body',cbc); else svSec.style.removeProperty('--svc-body');
          var cbg=_svcHex(SV0.cardBg); if(cbg){ svSec.style.setProperty('--svc-bg',cbg); } else svSec.style.removeProperty('--svc-bg');
        }
        var head=svSec.querySelector('.section-head');
        if(head){
          var acc=head.querySelector('.svc-accent');
          if(split){
            if(!acc){ acc=document.createElement('span'); acc.className='svc-accent'; acc.setAttribute('aria-hidden','true'); var h2=head.querySelector('h2'); if(h2&&h2.nextSibling) head.insertBefore(acc,h2.nextSibling); else head.appendChild(acc); }
            acc.style.display=(SV0.accentOn===false)?'none':'';
            var ac=_svcHex(SV0.accentColor); if(ac) svSec.style.setProperty('--svc-accent',ac); else svSec.style.removeProperty('--svc-accent');
            svSec.style.setProperty('--svc-eyebrow-case', SV0.eyebrowCaps===false?'none':'uppercase');
            svSec.style.setProperty('--svc-heading-case', SV0.headingCaps===true?'uppercase':'none');
            svSec.style.setProperty('--lp-eyebrow-case', SV0.eyebrowCaps===false?'none':'uppercase');
            svSec.style.setProperty('--lp-heading-case', SV0.headingCaps===true?'uppercase':'none');
          } else if(acc){ acc.style.display='none'; }
        }
      }
      function _svcNormSec(v){ return String(v==null?'':v).replace(/^#/,'').replace(/[^\w-]/g,'')||'quote'; }
      function _svcIsSafeUrl(url){ if(url==null||url==='') return false; var s=String(url).trim(); if(!s) return false; if(/^javascript:/i.test(s)||/^data:/i.test(s)) return false; try{ var u=new URL(s,'https://example.invalid'); return u.protocol==='http:'||u.protocol==='https:'; }catch(_e){ return false; } }
      function _svcLinkHref(s){
        var cta=(s&&s.cta&&typeof s.cta==='object')?s.cta:s;
        var act=(cta&&cta.linkAction)||'none'; if(!act||act==='none') return '';
        if(act==='scroll') return '#'+_svcNormSec(cta.linkTarget||'quote');
        if(act==='page'){ var slug=String(cta.linkPage||'').trim().replace(/^\/+|\/+$/g,''); if(!slug) return ''; var base=typeof _siteBase==='function'?_siteBase():''; return (base+'/'+slug).replace(/\/+/g,'/'); }
        if(act==='url'){ var u=String(cta.linkUrl||'').trim(); return _svcIsSafeUrl(u)?u:''; }
        return '';
      }
      function _svcTick(){ return '<span class="svc-tick" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>'; }
      function _svcArrow(){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>'; }
      var __plumb=/plumb|drain|gas\s*fit/i.test(String(C.trade||C.tradeType||'')); var __starter={'blocked drains':1,'burst & leaking pipes':1,'hot water systems':1,'cctv drain camera':1,'leak detection':1,'general plumbing':1}; var on=C.services.filter(function(s){return s&&s.on!==false&&(__plumb||!__starter[String(s.title||'').trim().toLowerCase()])&&(s.title||s.body||s.subtitle||s.icon||s.image||(Array.isArray(s.bullets)&&s.bullets.length));});
      grid.innerHTML=on.map(function(s,si){
        var st=[], cls=['svc'], bg=_svcHex(s.bg);
        if(bg){ var op=s.bgOpacity!=null?+s.bgOpacity:100; if(isNaN(op))op=100; op=Math.max(0,Math.min(100,op))/100; st.push('--svc-bg:'+(op>=1?bg:_svcRgba(bg,op))); st.push('background:'+(op>=1?bg:_svcRgba(bg,op))); }
        var stroke=_svcHex(s.stroke); if(stroke){ st.push('--svc-stroke:'+stroke); st.push('border-color:'+stroke); }
        var tc=_svcHex(s.titleColor); if(tc) st.push('--svc-title:'+tc);
        var fc=_svcHex(s.color); if(fc){ st.push('--svc-body:'+fc); st.push('color:'+fc); st.push('--svc-icon:'+fc); }
        var px=_svcMediaPx(s); if(s.mediaSize||(s.mediaScale!=null&&+s.mediaScale!==100)||(s.image&&String(s.image).trim())||px!==48) st.push('--svc-ic-size:'+px+'px');
        var al=(s.mediaAlign==='center'||s.mediaAlign==='right')?s.mediaAlign:'left'; cls.push('align-'+al); st.push('--svc-align:'+al);
        var fitMap={contain:'contain',cover:'cover',fill:'fill',stretch:'fill'}; var fit=fitMap[s.imageFit]||'contain'; st.push('--svc-img-fit:'+fit);
        var img=(s.image&&String(s.image).trim())||'';
        var icCls='ic'+(img?' has-img':'');
        var media=img?('<div class="'+icCls+'"><img src="'+esc(img)+'" alt="" style="object-fit:'+fit+'"></div>'):('<div class="'+icCls+'">'+lpIcon(s.icon)+'</div>');
        if(cards){
          var imgUrl=(s.image&&String(s.image).trim())||'';
          var mediaHtml='<div class="svc-cap-media'+(imgUrl?'':' is-empty')+'">'+(imgUrl?('<img src="'+esc(imgUrl)+'" alt="" loading="lazy">'):'')+'</div>';
          var showIco=s.icon!=null&&String(s.icon).trim()!==''&&s.iconOn!==false;
          var icoHtml=showIco?('<span class="svc-cap-ico" aria-hidden="true">'+lpIcon(s.icon)+'</span>'):'';
          var cardBg=_svcHex(s.bg); if(cardBg){ st.push('--svc-bg:'+cardBg); st.push('background:'+cardBg); }
          var stroke2=_svcHex(s.stroke); if(stroke2){ st.push('--svc-stroke:'+stroke2); }
          var tc2=_svcHex(s.titleColor); if(tc2) st.push('--svc-title:'+tc2);
          var fc2=_svcHex(s.color); if(fc2) st.push('--svc-body:'+fc2);
          return '<div class="'+cls.join(' ')+'"'+(st.length?' style="'+st.join(';')+'"':'')+'>'+mediaHtml+icoHtml+'<div class="svc-cap-body"><h3>'+esc(s.title||'')+'</h3><p>'+esc(s.body||'')+'</p></div></div>';
        }
        if(!split){
          return '<div class="'+cls.join(' ')+'"'+(st.length?' style="'+st.join(';')+'"':'')+'>'+media+'<h3>'+esc(s.title||'')+'</h3><p>'+esc(s.body||'')+'</p></div>';
        }
        var sub=(s.subtitle!=null&&String(s.subtitle).trim())?String(s.subtitle).trim():'';
        var bullets=Array.isArray(s.bullets)?s.bullets:[];
        if(!bullets.length && s.body && String(s.body).indexOf('\n')>=0){
          bullets=String(s.body).split(/\n+/).map(function(t){ return {on:true,text:t.replace(/^[-*•]\s*/,'').trim()}; }).filter(function(b){ return b.text; });
        }
        var bullHtml='';
        var visible=bullets.filter(function(b){ return b&&b.on!==false&&(b.text||b.title); });
        if(visible.length){
          bullHtml='<ul class="svc-bullets">'+visible.map(function(b){
            return '<li>'+_svcTick()+'<span>'+esc(b.text||b.title||'')+'</span></li>';
          }).join('')+'</ul>';
        }
        var cta=(s.cta&&typeof s.cta==='object')?s.cta:{};
        var ctaOn=cta.on!==false;
        var ctaLabel=(cta.label!=null&&String(cta.label).trim())?String(cta.label).trim():'Learn more';
        var href=_svcLinkHref(s);
        var act=(cta.linkAction||s.linkAction||'none');
        var ctaHtml='';
        if(ctaOn && (href || act==='none')){
          if(href){
            var extra=(act==='url')?' target="_blank" rel="noopener noreferrer"':'';
            var scrollAttr=(act==='scroll')?(' data-svc-scroll="'+_svcNormSec(cta.linkTarget||s.linkTarget||'quote')+'"'):'';
            ctaHtml='<a class="svc-cta" href="'+esc(href)+'"'+extra+scrollAttr+' data-svc-i="'+si+'">'+esc(ctaLabel)+_svcArrow()+'</a>';
          } else {
            ctaHtml='<span class="svc-cta" aria-hidden="true">'+esc(ctaLabel)+_svcArrow()+'</span>';
          }
        }
        var side=(s.sideImage&&String(s.sideImage).trim())||'';
        if(side){ cls.push('has-side'); }
        var sideHtml=side?('<div class="svc-side" style="background-image:url('+JSON.stringify(String(side))+')" aria-hidden="true"></div>'):'';
        var intro=(s.intro!=null&&String(s.intro).trim())?String(s.intro).trim():'';
        var listTitle=(s.listTitle!=null&&String(s.listTitle).trim())?String(s.listTitle).trim():'';
        if(s.titleCaps===true) st.push('--svc-title-case:uppercase');
        else if(s.titleCaps===false) st.push('--svc-title-case:none');
        if(s.subtitleCaps===false) st.push('--svc-sub-case:none');
        else st.push('--svc-sub-case:uppercase');
        if(s.listTitleCaps===true) st.push('--svc-list-title-case:uppercase');
        var introHtml=intro?('<p class="svc-intro">'+esc(intro)+'</p>'):'';
        var listTitleHtml=listTitle?('<div class="svc-list-title">'+esc(listTitle)+'</div>'):'';
        var bodyHidden=sub?'':'<p style="display:none"></p>';
        return '<div class="'+cls.join(' ')+'"'+(st.length?' style="'+st.join(';')+'"':'')+'>'+media+'<h3>'+esc(s.title||'')+'</h3>'+(sub?'<span class="svc-sub">'+esc(sub)+'</span>':'')+bodyHidden+introHtml+listTitleHtml+bullHtml+ctaHtml+sideHtml+'</div>';
      }).join('');
      if(split){
        grid.querySelectorAll('[data-svc-scroll]').forEach(function(el){
          var nm=el.getAttribute('data-svc-scroll'); if(!nm) return;
          el.onclick=function(ev){ try{ev.preventDefault();}catch(_e){} var tg=document.querySelector('[data-sec="'+nm+'"]')||document.getElementById(nm); if(tg&&tg.scrollIntoView) tg.scrollIntoView({behavior:'smooth',block:'start'}); try{ trackEvent('cta_click',{location:'services',action:'scroll',target:nm}); }catch(_e2){} };
        });
      }
    } }
    (function(){
      var SV=(C.sections&&C.sections.services)||{};
      var svNode=document.querySelector('[data-sec="services"]'); if(!svNode) return;
      function _svHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
      function _svSet(name,val){ if(val) svNode.style.setProperty(name,val); else svNode.style.removeProperty(name); }
      _svSet('--svc-sec-eyebrow', _svHex(SV.eyebrowColor));
      _svSet('--svc-sec-title', _svHex(SV.titleColor));
      _svSet('--svc-sec-intro', _svHex(SV.introColor));
    })();
    (function(){
      var SEC2=C.sections||{};
      Object.keys(SEC2).forEach(function(id){
        var node=document.querySelector('[data-sec="'+id+'"]'); if(!node) return;
        var S=SEC2[id]||{};
        if(S.eyebrowCaps===false) node.style.setProperty('--lp-eyebrow-case','none');
        else node.style.setProperty('--lp-eyebrow-case','uppercase');
        if(S.headingCaps===true) node.style.setProperty('--lp-heading-case','uppercase');
        else node.style.setProperty('--lp-heading-case','none');
      });
    })();

    if(C.logo){ var L=C.logo, brands=document.querySelectorAll('a.brand'); var _lhd=Math.max(20,Math.min(320,(L.heightPx?L.heightPx:Math.round(40*(L.scale||1)))||44)); var _lhm=Math.max(16,Math.min(200,(L.heightPxM!=null&&L.heightPxM!==''?+L.heightPxM:Math.round(_lhd*0.72)))); if(!isFinite(_lhm)) _lhm=Math.round(_lhd*0.72); var _cropY=Math.max(0,Math.min(50,+(L.cropY!=null?L.cropY:0)||0)); var _cropFocus=(L.cropFocus==='top'||L.cropFocus==='bottom')?L.cropFocus:'center'; var _cropYM=(L.cropYM!=null&&L.cropYM!=='')?Math.max(0,Math.min(50,+L.cropYM||0)):_cropY; var _cropFocusM=(L.cropFocusM==='top'||L.cropFocusM==='bottom'||L.cropFocusM==='center')?L.cropFocusM:_cropFocus; var _cropScale=_cropY>0?(100/(100-_cropY)):1; var _cropScaleM=_cropYM>0?(100/(100-_cropYM)):1; var _imgHd=Math.round(_lhd*_cropScale); var _imgHm=Math.round(_lhm*_cropScaleM); var _cropAlign=_cropFocus==='top'?'flex-start':(_cropFocus==='bottom'?'flex-end':'center'); var _cropAlignM=_cropFocusM==='top'?'flex-start':(_cropFocusM==='bottom'?'flex-end':'center'); var _cropPos=_cropFocus==='top'?'center top':(_cropFocus==='bottom'?'center bottom':'center center'); var _cropPosM=_cropFocusM==='top'?'center top':(_cropFocusM==='bottom'?'center bottom':'center center'); var _lbg=(L.bg&&L.bg!=='transparent')?L.bg:'transparent'; var _lpad=(L.pad!=null?L.pad:(_lbg!=='transparent'?8:0)); var _lrad=(L.radius!=null?L.radius:(_lbg!=='transparent'?12:0)); var _lp=L.position||'left'; var _hs=L.headerStyle||(L.float?'float':'solid-sticky'); var _hbg=(L.headerBg&&L.headerBg!=='')?L.headerBg:''; var _hop=L.headerBgOpacity; var _hopa=1; if(_hop!=null&&_hop!==''){ var _hopn=parseFloat(_hop); if(!isNaN(_hopn)) _hopa=Math.max(0,Math.min(100,_hopn))/100; } function _lgHexRgba(hex,a){ var m=/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(String(hex||'').trim()); if(!m) return ''; var h=m[1]; if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; var n=parseInt(h,16); return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')'; } var _hbgBase=_hbg||'#0b1220'; var _hbgCss=_hopa<=0?'transparent':(_hopa<1?(_lgHexRgba(_hbgBase,_hopa)||_hbgBase):(_hbg||'')); var _barH=Math.max(40,Math.min(280,+(L.headerBarHeight!=null?L.headerBarHeight:0)||0)); var _hang=(L.headerHang==='below'||L.headerHang===true); var _barPad=Math.max(0,Math.min(48,+(L.headerBarPadding!=null?L.headerBarPadding:10)||0)); var _barPadM=(L.headerBarPaddingM!=null&&L.headerBarPaddingM!=='')?Math.max(0,Math.min(48,+L.headerBarPaddingM||0)):_barPad; var _offX=Math.max(-120,Math.min(120,+(L.offsetX!=null?L.offsetX:0)||0)); var _offY=Math.max(-120,Math.min(120,+(L.offsetY!=null?L.offsetY:0)||0)); var _offXM=(L.offsetXM!=null&&L.offsetXM!=='')?Math.max(-120,Math.min(120,+L.offsetXM||0)):0; var _offYM=(L.offsetYM!=null&&L.offsetYM!=='')?Math.max(-120,Math.min(120,+L.offsetYM||0)):0; var _lpM=(L.positionM==='center'||L.positionM==='right'||L.positionM==='left')?L.positionM:''; var _fitMin=Math.max(70,_lhd+_barPad*2); var _align=_hang?'flex-start':((L.headerLogoAlign==='end'||L.headerLogoAlign==='bottom')?'flex-end':((L.headerLogoAlign==='start'||L.headerLogoAlign==='top')?'flex-start':'center')); var _alignM=(L.headerLogoAlignM==='end'||L.headerLogoAlignM==='bottom')?'flex-end':((L.headerLogoAlignM==='start'||L.headerLogoAlignM==='top')?'flex-start':((L.headerLogoAlignM==='center')?'center':_align)); var _pos='sticky',_top=';top:var(--emerg-sticky-h,0px)',_bg=(_hbgCss?('background:'+_hbgCss):''); if(_hs==='solid-scroll'){ _pos='relative'; _top=''; } else if(_hs==='float'){ _pos='absolute'; _top=';top:0;left:0;right:0'; _bg='background:transparent'; } else if(_hs==='shrink'){ _pos='sticky'; _top=';top:var(--emerg-sticky-h,0px)'; _bg='background:transparent'; } var _stTopOn=L.headerStrokeTopOn===true; var _stBotOn=L.headerStrokeBottomOn===true; var _stTopW=Math.max(0,Math.min(16,+(L.headerStrokeTopWidth!=null?L.headerStrokeTopWidth:2)||0)); var _stBotW=Math.max(0,Math.min(16,+(L.headerStrokeBottomWidth!=null?L.headerStrokeBottomWidth:2)||0)); var _stTopC=(L.headerStrokeTopColor&&String(L.headerStrokeTopColor).trim())||'#ffffff'; var _stBotC=(L.headerStrokeBottomColor&&String(L.headerStrokeBottomColor).trim())||'#ffffff'; var _hdrBase='header.site{position:'+_pos+';'+_top+';z-index:60;overflow:visible;'+_bg+'}'; var _barCss='header.site .bar{height:'+(_barH?(_barH+'px'):'auto')+';min-height:'+(_barH?Math.max(_barH,_hang?_barH:_fitMin):_fitMin)+'px;padding-top:'+_barPad+'px;padding-bottom:'+_barPad+'px;align-items:'+_align+';overflow:visible}'; var _shrinkBg=_hbgCss||'rgba(10,12,18,.94)'; var _shrinkCss=(_hs==='shrink')?('header.site{transition:background .25s,box-shadow .25s}header.site img.lp-logo{transition:height .25s}'+'header.site.lp-shrunk{background:'+_shrinkBg+'!important;box-shadow:0 6px 24px rgba(0,0,0,.28)}'+'header.site.lp-shrunk .bar{min-height:0;height:auto;padding-top:6px;padding-bottom:6px}'+'header.site.lp-shrunk .lp-logo-wrap{height:'+Math.min(_lhd,52)+'px}'+'header.site.lp-shrunk img.lp-logo{height:'+Math.round(Math.min(_lhd,52)*_cropScale)+'px}'):''; var _logoPosCss='header.site .bar.lp-logo-left{justify-content:space-between}header.site .bar.lp-logo-left.lp-logo-solo{justify-content:flex-start}header.site .bar.lp-logo-center{justify-content:center}header.site .bar.lp-logo-right{justify-content:flex-end;gap:14px}header.site .bar.lp-logo-center .head-call{position:absolute;right:22px;top:50%;transform:translateY(-50%)}'; var _hdrCss=_hdrBase+_barCss+_shrinkCss+_logoPosCss; (function(){ var _h=document.querySelector('header.site'); if(!_h) return; if(_hs==='float'||_hs==='shrink'){ _h.style.setProperty('--hdr-bg','transparent'); } else if(_hbgCss){ _h.style.setProperty('--hdr-bg',_hbgCss); } else { _h.style.removeProperty('--hdr-bg'); } if(_barH){ _h.style.setProperty('--hdr-bar-h',_barH+'px'); } else { _h.style.removeProperty('--hdr-bar-h'); } _h.style.setProperty('--hdr-logo-align',_align); _h.classList.toggle('lp-hdr-float', _hs==='float'); _h.classList.toggle('lp-st-top', !!(!(_hs==='float')&&_stTopOn&&_stTopW>0)); _h.classList.toggle('lp-st-bot', !!(!(_hs==='float')&&_stBotOn&&_stBotW>0)); if(_stTopOn&&_stTopW>0){ _h.style.setProperty('--hdr-st-top-w',_stTopW+'px'); _h.style.setProperty('--hdr-st-top-c',_stTopC); } else { _h.style.removeProperty('--hdr-st-top-w'); _h.style.removeProperty('--hdr-st-top-c'); } if(_stBotOn&&_stBotW>0){ _h.style.setProperty('--hdr-st-bot-w',_stBotW+'px'); _h.style.setProperty('--hdr-st-bot-c',_stBotC); } else { _h.style.removeProperty('--hdr-st-bot-w'); _h.style.removeProperty('--hdr-st-bot-c'); } if(_hs==='shrink'){ if(!_h.__lpScroll){ _h.__lpScroll=function(){ if(window.scrollY>60) _h.classList.add('lp-shrunk'); else _h.classList.remove('lp-shrunk'); }; window.addEventListener('scroll',_h.__lpScroll,{passive:true}); } _h.__lpScroll(); } else { _h.classList.remove('lp-shrunk'); if(_h.__lpScroll){ window.removeEventListener('scroll',_h.__lpScroll); _h.__lpScroll=null; } } })(); var _st=document.getElementById('lp-logo-css'); if(!_st){ _st=document.createElement('style'); _st.id='lp-logo-css'; document.head.appendChild(_st); } try{ document.documentElement.style.setProperty('--hdr-logo-mh',_lhm+'px'); document.documentElement.style.setProperty('--hdr-logo-hd',_lhd+'px'); }catch(_eHm){} _st.textContent=':root{--hdr-logo-mh:'+_lhm+'px;--hdr-logo-hd:'+_lhd+'px}'+'header.site{overflow:visible;--hdr-logo-mh:'+_lhm+'px;--hdr-logo-hd:'+_lhd+'px}'+'header.site.lp-st-top::before,header.site.lp-st-bot::after{content:"";position:absolute;left:0;right:0;z-index:0;pointer-events:none}'+'header.site.lp-st-top::before{top:0;height:var(--hdr-st-top-w,0);background:var(--hdr-st-top-c,#fff)}'+'header.site.lp-st-bot::after{bottom:0;height:var(--hdr-st-bot-w,0);background:var(--hdr-st-bot-c,#fff)}'+'header.site .bar{position:relative;z-index:1;overflow:visible}'+'a.brand{max-width:100%;overflow:visible;position:relative;z-index:2}'+_hdrCss+'header.site a.brand .lp-logo-wrap{display:inline-flex;align-items:'+(_cropY?_cropAlign:'center')+';background:'+_lbg+';padding:'+_lpad+'px;border-radius:'+_lrad+'px;line-height:0;'+(_cropY?('height:'+_lhd+'px;overflow:hidden'):'overflow:visible')+'}'+'header.site a.brand img.lp-logo{height:'+(_cropY?_imgHd:_lhd)+'px;width:auto;max-width:min(62vw,440px);object-fit:'+(_cropY?'cover':'contain')+';'+(_cropY?('object-position:'+_cropPos+';'):'')+'display:block;image-rendering:-webkit-optimize-contrast}'+'@media(max-width:760px){header.site{--hdr-logo-mh:'+_lhm+'px;--hdr-bar-pad-m:'+_barPadM+'px;--hdr-logo-align-m:'+_alignM+'}header.site .bar{padding-top:var(--hdr-bar-pad-m,'+_barPadM+'px)!important;padding-bottom:var(--hdr-bar-pad-m,'+_barPadM+'px)!important;align-items:var(--hdr-logo-align-m,'+_alignM+')!important;min-height:0!important;height:auto!important}header.site a.brand{max-width:min(92vw,440px)}header.site a.brand .lp-logo-wrap{display:inline-flex!important;align-items:'+(_cropYM?_cropAlignM:'center')+'!important;'+(_cropYM?('height:'+_lhm+'px!important;overflow:hidden!important;'):'height:auto!important;max-height:none!important;overflow:visible!important;')+'}header.site a.brand img.lp-logo{height:'+(_cropYM?_imgHm:_lhm)+'px!important;max-height:'+(_cropYM?_imgHm:_lhm)+'px!important;width:auto!important;max-width:100%!important;object-fit:'+(_cropYM?'cover':'contain')+'!important;'+(_cropYM?('object-position:'+_cropPosM+';'):'')+'}header.site a.brand.lp-logo-text-scale{transform:scale(var(--hdr-logo-m-scale,1)) translate(var(--hdr-logo-ox-m-val,0px),var(--hdr-logo-oy-m-val,0px))!important;transform-origin:inherit}header.site a.brand.lp-logo-img-place{transform:translate(var(--hdr-logo-ox-m-val,0px),var(--hdr-logo-oy-m-val,0px))!important}header.site.lp-logo-m-left .bar:not(.hnav-left):not(.hnav-center):not(.hnav-right){justify-content:flex-start!important}header.site.lp-logo-m-center .bar:not(.hnav-left):not(.hnav-center):not(.hnav-right){justify-content:center!important}header.site.lp-logo-m-right .bar:not(.hnav-left):not(.hnav-center):not(.hnav-right){justify-content:flex-end!important;gap:14px}}'; function _lpLogoUrl(u,cssH,dpr){ u=String(u||''); if(!/^https?:\/\/res\.cloudinary\.com\//i.test(u)) return u; if(/\/image\/upload\/[^/]*\b(?:h_|w_)\d+/i.test(u)) return u; var h=Math.round((cssH||44)*(dpr||2)*1.5); h=Math.min(640,Math.max(64,h)); return u.replace('/image/upload/','/image/upload/h_'+h+',q_auto:best,f_auto,c_limit/'); } var _logoSrc=_lpLogoUrl(L.imageUrl,Math.max(_lhd,_lhm),1); var _logoSrc2=_lpLogoUrl(L.imageUrl,Math.max(_lhd,_lhm),2); var _inHN=(C.sections&&C.sections.navMenu&&C.sections.navMenu.on===true&&C.sections.navMenu.placement==='header'); var _barEl=document.querySelector('header.site .bar'); if(_barEl){ _barEl.classList.remove('lp-logo-left','lp-logo-center','lp-logo-right','lp-logo-solo'); if(!_inHN){ var _Hd=(C.sections&&C.sections.header)||{}; var _phoneOn=(_Hd.on!==false&&_Hd.showPhone!==false); var _ctaOn=(_Hd.on!==false); var _posEff=_phoneOn?'left':((_lp==='center'||_lp==='right')?_lp:'left'); _barEl.classList.add('lp-logo-'+_posEff); if(!_ctaOn) _barEl.classList.add('lp-logo-solo'); } } var _hdrEl=document.querySelector('header.site'); if(_hdrEl){ _hdrEl.classList.remove('lp-logo-m-left','lp-logo-m-center','lp-logo-m-right'); if(_lpM) _hdrEl.classList.add('lp-logo-m-'+_lpM); } for(var i=0;i<brands.length;i++){ var a=brands[i]; if(!a||a.classList.contains('foot-logo-link')||(a.closest&&a.closest('footer'))) continue; if(a.__orig==null) a.__orig=a.innerHTML; if(L.mode==='image'&&L.imageUrl){ a.innerHTML='<span class="lp-logo-wrap"><img class="lp-logo" src="'+esc(_logoSrc2)+'" srcset="'+esc(_logoSrc)+' 1x, '+esc(_logoSrc2)+' 2x" alt="'+esc(L.text||'')+'" decoding="async"></span>'; a.style.transform=''; } else { a.innerHTML=a.__orig; var mark=a.querySelector('.mark'), nm=a.querySelector('.nm'); if(L.mode==='text'&&mark) mark.style.display='none'; if(nm&&L.text){ var sm=nm.querySelector('small'); nm.textContent=L.text; if(sm) nm.appendChild(sm); } a.style.transformOrigin='left center'; var _ls=_lhd/40; a.style.transform=(_ls!==1?'scale('+_ls+')':''); } a.style.marginLeft=''; a.style.marginRight=''; if(a.closest&&a.closest('header.site')){ a.style.transformOrigin=(_lp==='center')?'center center':((_lp==='right')?'right center':'left center'); } var _isImg=!!(L.mode==='image'&&L.imageUrl); var _tx=[]; if(!_isImg){ var _ls2=_lhd/40; if(_ls2!==1) _tx.push('scale('+_ls2+')'); } if(_offX||_offY) _tx.push('translate('+_offX+'px,'+_offY+'px)'); a.classList.toggle('lp-logo-text-scale', !_isImg); a.classList.toggle('lp-logo-img-place', !!_isImg); a.style.setProperty('--hdr-logo-m-scale', String((_lhm/40)||1)); a.style.setProperty('--hdr-logo-ox', _offX+'px'); a.style.setProperty('--hdr-logo-oy', _offY+'px'); a.style.setProperty('--hdr-logo-ox-m-val', _offXM+'px'); a.style.setProperty('--hdr-logo-oy-m-val', _offYM+'px'); a.style.transform=_tx.join(' '); } }
    var SEC=C.sections||{};
    Object.keys(SEC).forEach(function(id){
      var node=document.querySelector('[data-sec="'+id+'"]'); if(!node) return;
      var s=SEC[id]||{};
      if(s.on===false){ node.setAttribute('hidden',''); node.style.setProperty('display','none','important'); return; } node.removeAttribute('hidden'); node.style.removeProperty('display');
      if(s.eyebrow!=null){ var e=node.querySelector('.eyebrow'); if(e) e.textContent=s.eyebrow; }
      if(id==='hero'){
        if(s.title!=null||s.titleHl!=null){ var h1=node.querySelector('h1'); if(h1) h1.innerHTML=esc(s.title!=null?s.title:'')+(s.titleHl?' <span class="hl">'+esc(s.titleHl)+'</span>':''); }
        if(s.sub!=null){ var hs=node.querySelector('.hero-sub'); if(hs) hs.textContent=s.sub; }
      } else {
        if(s.heading!=null){ var h2=node.querySelector('h2'); if(h2) h2.textContent=s.heading; }
        if(s.intro!=null){ var pp=node.querySelector('.section-head p'); if(pp) pp.textContent=s.intro; }
      }
    });
    try{ applyDeviceVisibility(C); }catch(_eDv){}
    /* hero CTA buttons (text / action / show-hide) + hero replacement hide */
    try{
      var __H=(C.sections&&C.sections.hero)||{};
      var __pt=C.phoneText||'', __ph=C.phone||'';
      var __subT=function(t){ return String(t==null?'':t).replace(/\{\{\s*phoneText\s*\}\}/g,__pt).replace(/\{\{\s*phone\s*\}\}/g,__ph); };
      var __hbIcon=function(v){ var p=(v&&window.LP_ICONS)?window.LP_ICONS[v]:null; return p?'<span class="hb-ic"><svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg></span>':''; };
      var __hbStyle=function(el,bg,bd,fg,glowOn,glowColor){ if(!el)return; el.style.background=(bg&&String(bg).trim())?bg:''; el.style.color=(fg&&String(fg).trim())?fg:''; if(bd&&String(bd).trim()){ el.style.border='2px solid '+bd; } else { el.style.border=''; } function _hx(v){ var m=/^#([0-9a-fA-F]{6})$/.exec(String(v||'').trim()); if(!m) return null; var n=parseInt(m[1],16); return [(n>>16)&255,(n>>8)&255,n&255]; } if(glowOn===true){ var _g=_hx(glowColor)||_hx((C.theme&&C.theme.hivis)||'')||[0,0,0]; el.style.setProperty('--btn-call-glow','rgba('+_g[0]+','+_g[1]+','+_g[2]+',.4)'); el.classList.add('has-glow'); el.style.boxShadow=''; } else { el.classList.remove('has-glow'); el.style.removeProperty('--btn-call-glow'); el.style.boxShadow='none'; } };
      var __hbContent=function(el,ic,only,txt,aria){ if(!el)return; var i=__hbIcon(ic); if(only){ el.innerHTML=i||esc(txt); if(i){ el.classList.add('btn-icononly'); if(aria)el.setAttribute('aria-label',aria); } else { el.classList.remove('btn-icononly'); el.removeAttribute('aria-label'); } } else { el.innerHTML=i+esc(txt); el.classList.remove('btn-icononly'); el.removeAttribute('aria-label'); } };
      function __lpNormSec(v){ return String(v==null?'':v).replace(/^#/,'').replace(/[^\w-]/g,'')||'quote'; }
      function __lpBindScrollCta(el,loc,target){ if(!el) return; var nm=__lpNormSec(target); el.setAttribute('href','#'+nm); el.setAttribute('data-lp-scroll',nm); el.classList.add('lp-cta-scroll'); el.onclick=function(ev){ try{ev.preventDefault();}catch(_e){} var tg=document.querySelector('[data-sec="'+nm+'"]')||document.getElementById(nm); if(tg&&tg.scrollIntoView) tg.scrollIntoView({behavior:'smooth',block:'start'}); try{ trackEvent('cta_click',{location:loc||'hero',action:'scroll',target:nm}); }catch(_e2){} }; }
      function __lpClearScrollCta(el){ if(!el) return; el.classList.remove('lp-cta-scroll'); el.removeAttribute('data-lp-scroll'); el.onclick=null; }
      var __call=document.getElementById('heroCall');
      if(__call){ if(__H.callOn===false){ __call.style.display='none'; } else { __call.style.display=''; var __ct=__subT((__H.callText!=null&&__H.callText!=='')?__H.callText:'📞 Call {{phoneText}}'); __hbContent(__call,__H.callIcon,__H.callIconOnly===true,__ct,__ct); __hbStyle(__call,__H.callBg,__H.callBorder,__H.callFg,__H.callGlow===true,__H.callGlowColor); __lpClearScrollCta(__call); if(__H.callAction==='link'&&__H.callHref){ __call.setAttribute('href',__H.callHref); } else if(__H.callAction==='scroll'){ __lpBindScrollCta(__call,'heroCall',__H.callTarget||'customHtml'); } else { __call.setAttribute('href','tel:'+__ph); } } }
      var __q=document.querySelector('.hero .btn-quote');
      if(__q){ if(__H.quoteOn===false){ __q.style.display='none'; } else { __q.style.display=''; var __qt=__subT((__H.quoteText!=null&&__H.quoteText!=='')?__H.quoteText:'Get a fast quote'); __hbContent(__q,__H.quoteIcon,__H.quoteIconOnly===true,__qt,__qt); __hbStyle(__q,__H.quoteBg,__H.quoteBorder,__H.quoteFg,__H.quoteGlow===true,__H.quoteGlowColor); __lpClearScrollCta(__q); if(__H.quoteAction==='call'){ __q.setAttribute('href','tel:'+__ph); } else if(__H.quoteAction==='link'&&__H.quoteHref){ __q.setAttribute('href',__H.quoteHref); } else if(__H.quoteAction==='scroll'){ __lpBindScrollCta(__q,'heroCta',__H.quoteTarget||'customHtml'); } else { __q.setAttribute('href','#quote'); } } }
      var __heroNode=document.querySelector('[data-sec="hero"]');
      if(__heroNode){ var __S=C.sections||{}; if((__S.heroSlider&&__S.heroSlider.on===true)||(__S.heroBeforeAfter&&__S.heroBeforeAfter.on===true)||(__S.splitHero&&__S.splitHero.on===true)) __heroNode.style.display='none'; }
    }catch(e){}
    /* Text Box content */
    try{ var __TB=(C.sections&&C.sections.textBox)||{}; var __tbn=document.querySelector('[data-sec="textBox"]');
      if(__tbn){
        var __tbBiz=(C.business||C.name||C.business_name||C.businessName||'');
        var __tbTok=function(s){ return String(s==null?'':s).replace(/\{\{\s*businessName\s*\}\}/g,__tbBiz); };
        var __teb=__tbn.querySelector('.tb-eyebrow, .eyebrow'); if(__teb){ var __tebV=__tbTok(__TB.eyebrow!=null?__TB.eyebrow:''); __teb.textContent=__tebV; __teb.style.display=__tebV?'':'none'; }
        var __th=__tbn.querySelector('.tb-h, h2'); if(__th) __th.textContent=__tbTok(__TB.heading!=null?__TB.heading:'');
        var __ti=__tbn.querySelector('.tb-intro'); if(__ti){ var __tiV=__tbTok(__TB.intro!=null?__TB.intro:''); __ti.textContent=__tiV; __ti.style.display=__tiV?'':'none'; }
        var __tc=__tbn.querySelector('.tb-content'); if(__tc){ __tc.textContent=__tbTok(__TB.content!=null?__TB.content:''); }
        var __tm=__tbn.querySelector('.tb-media'), __tg=__tbn.querySelector('.tb-img'); var __iu=(__TB.image!=null?String(__TB.image).trim():'');
        if(__tm){ if(__iu){ if(__tg){ __tg.setAttribute('src',__iu); __tg.style.display=''; } __tm.style.display=''; } else { __tm.style.display='none'; } }
        var __tr=__tbn.querySelector('.tb-row'); var __ttx=__tbn.querySelector('.tb-text'); if(__tr&&__ttx&&__tm){ var __wrap=(__TB.imageLayout==='wrap'); if(__wrap){ __tbn.classList.add('tbx-wrap'); } else { __tbn.classList.remove('tbx-wrap'); } if(__TB.imageSide==='left'){ __tbn.classList.add('tbx-left'); } else { __tbn.classList.remove('tbx-left'); } if(__wrap){ if(__tr.firstElementChild!==__tm){ __tr.insertBefore(__tm,__tr.firstChild); } __tr.style.flexDirection=''; __tr.style.textAlign=''; } else { if(__tm.previousElementSibling!==__ttx){ __tr.appendChild(__tm); } __tr.style.flexDirection=(__TB.imageSide==='left'?'row-reverse':'row'); __tr.style.textAlign=(__TB.textAlign==='center'?'center':''); } }
      }
    }catch(e){}
    try{ if(typeof lpApplyAboutUs==='function'){ var __AU=(C.sections&&C.sections.aboutUs)||{}; lpApplyAboutUs(__AU, document.querySelector('[data-sec="aboutUs"]'), {business:(C.business||C.name||C.business_name||C.businessName||''), theme:(C.theme||{})}); } }catch(e){}

    /* SEO Text — H1/H2/FAQ content block (clone of Text Box for SEO pages) */
    try{ var __ST=(C.sections&&C.sections.seoText)||{}; var __stn=document.querySelector('[data-sec="seoText"]');
      if(__stn){
        try{ function __stHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; } function __stSet(n,v){ var x=__stHex(v); if(x) __stn.style.setProperty(n,x); else __stn.style.removeProperty(n); } __stSet('--seotxt-eyebrow',__ST.eyebrowColor); __stSet('--seotxt-h1',__ST.h1Color); __stSet('--seotxt-h2',__ST.h2Color); __stSet('--seotxt-heading',__ST.headingColor); __stSet('--seotxt-text',__ST.textColor); }catch(_stc){}
        var __seb=__stn.querySelector('.seotxt-eyebrow'); if(__seb){ __seb.textContent=(__ST.eyebrow!=null?__ST.eyebrow:''); __seb.style.display=(__ST.eyebrow!=null&&String(__ST.eyebrow).trim()!=='')?'':'none'; }
        var __h1=__stn.querySelector('.seotxt-h1'); if(__h1) __h1.textContent=(__ST.h1!=null?__ST.h1:'');
        var __si=__stn.querySelector('.seotxt-intro'); if(__si){ __si.textContent=(__ST.intro!=null?__ST.intro:''); __si.style.display=(__ST.intro!=null&&String(__ST.intro).trim()!=='')?'':'none'; }
        var __h2=__stn.querySelector('.seotxt-h2'); if(__h2){ __h2.textContent=(__ST.h2!=null?__ST.h2:''); __h2.style.display=(__ST.h2!=null&&String(__ST.h2).trim()!=='')?'':'none'; }
        var __sc=__stn.querySelector('.seotxt-content'); if(__sc){
          var __raw=(__ST.content!=null?String(__ST.content):'');
          __sc.innerHTML=(typeof __lpFormatSeoText==='function'?__lpFormatSeoText(__raw):(function(raw){
            function _esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
            function _inline(e){return String(e||'').replace(/\*\*([^*]+)\*\*/g,'<strong class="seotxt-strong">$1</strong>');}
            function _looks(line){var t=String(line||'').trim().replace(/:$/,'');if(!t||t.length>72)return false;if(/[.!?]/.test(t))return false;if(/^[-*•]/.test(t))return false;if(/^https?:\/\//i.test(t))return false;var w=t.split(/\s+/).filter(Boolean);return w.length>=1&&w.length<=10;}
            var text=String(raw||'').replace(/\r\n/g,'\n').replace(/\r/g,'\n').trim();if(!text)return '';
            var blocks=text.split(/\n\s*\n/),out=[];
            blocks.forEach(function(block){var lines=String(block||'').split('\n').map(function(l){return l.replace(/\s+$/g,'');});
              while(lines.length&&!lines[0].trim())lines.shift();while(lines.length&&!lines[lines.length-1].trim())lines.pop();if(!lines.length)return;
              if(lines.length===1&&/^###?\s+/.test(lines[0].trim())){out.push('<h3 class="seotxt-subh">'+_inline(_esc(lines[0].trim().replace(/^###?\s+/,'')))+'</h3>');return;}
              if(lines.length===1&&_looks(lines[0])&&!/^##/.test(lines[0].trim())){out.push('<h3 class="seotxt-subh">'+_inline(_esc(lines[0].trim().replace(/:$/,'')))+'</h3>');return;}
              var paraBuf=[];function flush(){if(!paraBuf.length)return;out.push('<p class="seotxt-p">'+paraBuf.join('<br>\n')+'</p>');paraBuf=[];}
              lines.forEach(function(line,i){var t=line.trim();if(!t){flush();return;}
                if(/^###?\s+/.test(t)){flush();out.push('<h3 class="seotxt-subh">'+_inline(_esc(t.replace(/^###?\s+/,'')))+'</h3>');return;}
                var next=(lines[i+1]||'').trim();
                if(_looks(t)&&next&&next.length>Math.min(40,t.length)&&!/^##/.test(next)){flush();out.push('<h3 class="seotxt-subh">'+_inline(_esc(t.replace(/:$/,'')))+'</h3>');return;}
                paraBuf.push(_inline(_esc(t)));});flush();});
            return out.join('\n');
          })(__raw));
        }
        var __sf=__stn.querySelector('.seotxt-faq');
        if(__sf){
          var __faqs=(Array.isArray(__ST.faq)?__ST.faq:[]).filter(function(it){return it&&it.on!==false&&((it.q&&String(it.q).trim())||(it.a&&String(it.a).trim()));});
          __sf.innerHTML=__faqs.map(function(it){ return '<div class="seotxt-faq-item"><h3 class="seotxt-faq-q">'+esc(it.q||'')+'</h3><p class="seotxt-faq-a">'+esc(it.a||'')+'</p></div>'; }).join('');
          __sf.style.display=__faqs.length?'':'none';
        }
        var __stm=__stn.querySelector('.seotxt-media'), __stg=__stn.querySelector('.seotxt-img'); var __siu=(__ST.image!=null?String(__ST.image).trim():'');
        if(__stm){ if(__siu){ if(__stg) __stg.setAttribute('src',__siu); __stm.style.display=''; } else { __stm.style.display='none'; } }
        var __str=__stn.querySelector('.tb-row'); var __sttx=__stn.querySelector('.tb-text'); if(__str&&__sttx&&__stm){ var __swrap=(__ST.imageLayout==='wrap'); if(__swrap){ __stn.classList.add('tbx-wrap'); } else { __stn.classList.remove('tbx-wrap'); } if(__ST.imageSide==='left'){ __stn.classList.add('tbx-left'); } else { __stn.classList.remove('tbx-left'); } if(__swrap){ if(__str.firstElementChild!==__stm){ __str.insertBefore(__stm,__str.firstChild); } __str.style.flexDirection=''; __str.style.textAlign=''; } else { if(__stm.previousElementSibling!==__sttx){ __str.appendChild(__stm); } __str.style.flexDirection=(__ST.imageSide==='left'?'row-reverse':'row'); __str.style.textAlign=(__ST.textAlign==='center'?'center':''); } }
      }
    }catch(e){}
        try{ if(typeof window.lpPaintSearchCanvas==='function'){ window.lpPaintSearchCanvas((C.sections&&C.sections.searchCanvas)||{}, document.querySelector('[data-sec="searchCanvas"]')); } }catch(e){}
    try{ ['navMenu','beforeAfter','responseCards','projectStats','serviceAreas','reviewHighlights','featuredProjects','premiumGallery','featureStrip','specialOffer','heroBeforeAfter','heroSlider','splitHero','activityCounter','proofStream','projectFeed','jobsFeed','beforeAfterFeed','videoReels','activityTimeline','customerReactions','textBox','aboutUs','seoText','searchCanvas','onlineQuote','orderStorefront','bookingStorefront','customHtml','storyTimeline','storyRows','mapHours','ctaBanner'].forEach(function(__id){ var __n=document.querySelector('[data-sec="'+__id+'"]'); if(!__n) return; if(SEC[__id] && SEC[__id].on===true){ __n.style.display='block'; } else { __n.style.display='none'; } }); }catch(e){}
      (function(){ var SEC=C.sections||{}; function lpIcon(v){ if(v==null) return ''; v=String(v); if(/^[a-z0-9-]+$/.test(v)||(window.LP_EMOJI_ICONS&&window.LP_EMOJI_ICONS[v])){ var _i=(window.LP_ICONS&&window.LP_ICONS[v]); if(_i) return '<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_i+'</svg>'; } return esc(v); }
      function rlist(sel,items,fn){ var box=document.querySelector(sel); if(!box||!Array.isArray(items)) return; box.innerHTML=items.filter(function(it){return it&&it.on!==false;}).map(fn).join(''); }
      var nmEl=document.querySelector('a.brand .nm'); var _SCb=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG)||{}; var BIZ=(C.business||C.name||C.business_name||C.businessName||_SCb.business||_SCb.name||_SCb.business_name||_SCb.businessName||(nmEl&&nmEl.textContent.trim())||'');
      function tok(s){ return String(s==null?'':s).replace(/\{\{\s*businessName\s*\}\}/g,BIZ); }
      if(SEC.hero&&Array.isArray(SEC.hero.badges)) rlist('.badges',SEC.hero.badges,function(b){return '<div class="badge"><span class="b-ic">'+lpIcon(b.icon)+'</span>'+esc(b.text||'')+'</div>';});
      if(SEC.why&&Array.isArray(SEC.why.items)){
        var _whyAl=((SEC.why.iconAlign==='center'||SEC.why.iconAlign==='right')?SEC.why.iconAlign:'left');
        rlist('.why-grid',SEC.why.items,function(w){
          var _ic=(w.icon!=null?String(w.icon).trim():'');
          var _media=_ic?('<div class="wic">'+lpIcon(_ic)+'</div>'):('<div class="n">'+esc(w.n||'')+'</div>');
          return '<div class="why-item align-'+_whyAl+'">'+_media+'<h3>'+esc(w.title||'')+'</h3><p>'+esc(w.body||'')+'</p></div>';
        });
      }
      (function(){
        var WY=SEC.why||{}; var whyNode=document.querySelector('[data-sec="why"]'); if(!whyNode) return;
        function _whyHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        function _whySet(name,val){ if(val) whyNode.style.setProperty(name,val); else whyNode.style.removeProperty(name); }
        var bg=_whyHex(WY.bg); if(bg){ _whySet('--why-bg',bg); whyNode.style.background=bg; } else { whyNode.style.removeProperty('--why-bg'); whyNode.style.background=''; }
        _whySet('--why-eyebrow', _whyHex(WY.eyebrowColor));
        try{
          var _wyEb=whyNode.querySelector('.eyebrow');
          if(_wyEb){
            if(WY.eyebrow!=null) _wyEb.textContent=tok(WY.eyebrow);
            var _wyEc=_whyHex(WY.eyebrowColor); if(_wyEc){ _wyEb.style.color=_wyEc; } else { _wyEb.style.removeProperty('color'); }
          }
          var _wyH=whyNode.querySelector('h2'); if(_wyH&&WY.heading!=null) _wyH.textContent=tok(WY.heading);
        }catch(_e){}
        _whySet('--why-headline', _whyHex(WY.titleColor));
        _whySet('--why-heading', _whyHex(WY.headingColor));
        _whySet('--why-text', _whyHex(WY.textColor));
        _whySet('--why-icon', _whyHex(WY.iconColor));
        var itemStrokeOn=WY.strokeOn===true; var itemStroke=_whyHex(WY.stroke)||'#ffffff';
        if(itemStrokeOn){ _whySet('--why-item-stroke', itemStroke); whyNode.style.setProperty('--why-item-stroke-w','1px'); whyNode.style.setProperty('--why-item-pad','18px 16px'); }
        else { whyNode.style.removeProperty('--why-item-stroke'); whyNode.style.removeProperty('--why-item-stroke-w'); whyNode.style.removeProperty('--why-item-pad'); }
        var secStrokeOn=WY.sectionStrokeOn!==false; var secStroke=_whyHex(WY.sectionStroke);
        whyNode.classList.toggle('why-sec-stroke-off', !secStrokeOn);
        if(secStrokeOn&&secStroke) _whySet('--why-sec-stroke', secStroke); else whyNode.style.removeProperty('--why-sec-stroke');
        var _al=(WY.iconAlign==='center'||WY.iconAlign==='right')?WY.iconAlign:'left';
        whyNode.style.setProperty('--why-align', _al);
        var S={compact:32,standard:42,large:56,hero:72}; var base=S[WY.iconSize]||42; var sc=parseInt(WY.iconScale,10); if(isNaN(sc)) sc=100; var px=Math.round(base*Math.max(50,Math.min(250,sc))/100);
        whyNode.style.setProperty('--why-ic-size', px+'px');
      })();
      var _RVSRC={google:{m:'G',n:'Google',c:'#4285F4'},facebook:{m:'f',n:'Facebook',c:'#1877F2'},hipages:{m:'h',n:'hipages',c:'#fc6c2c'},productreview:{m:'P',n:'ProductReview',c:'#19a39b'},word:{m:'♡',n:'Word of mouth',c:'#7a7a7a'}};
      function _rvKey(s){ s=String(s||'').toLowerCase().replace(/[^a-z]/g,''); if(s.indexOf('google')>=0)return 'google'; if(s.indexOf('face')>=0)return 'facebook'; if(s.indexOf('hipage')>=0)return 'hipages'; if(s.indexOf('product')>=0)return 'productreview'; if(s.indexOf('word')>=0||s.indexOf('mouth')>=0)return 'word'; return ''; }
      function _rvBadge(s){ if(!s||!String(s).trim())return ''; var k=_rvKey(s); if(k){ var d=_RVSRC[k]; return '<span class="rv-src"><span class="rv-mono" style="background:'+d.c+'">'+d.m+'</span>'+d.n+'</span>'; } return '<span class="rv-src"><span class="rv-mono" style="background:#888">★</span>'+esc(String(s).trim())+'</span>'; }
      (function(){ var host=document.querySelector('[data-sec="reviews"] .rv-sources'); if(!host) return; var src=(SEC.reviews&&Array.isArray(SEC.reviews.sources))?SEC.reviews.sources.filter(function(x){return x&&x.on!==false&&x.platform&&String(x.platform).trim();}):[]; host.innerHTML=src.map(function(x){ var k=_rvKey(x.platform); var d=k?_RVSRC[k]:null; var logo=(x.logo&&String(x.logo).trim())?('<img class="rv-logo" src="'+esc(x.logo)+'" alt="'+esc(x.platform)+'" loading="lazy">'):('<span class="rv-mono" style="background:'+(d?d.c:'#888')+'">'+(d?d.m:esc(String(x.platform).trim().charAt(0).toUpperCase()))+'</span>'); var nm=d?d.n:esc(String(x.platform).trim()); var rt=(x.rating&&String(x.rating).trim())?('★ '+esc(x.rating)):''; var ct=(x.count&&String(x.count).trim())?(esc(x.count)+' reviews'):''; var meta=(rt||ct)?('<span class="rv-pf-r">'+rt+(rt&&ct?' · ':'')+ct+'</span>'):''; var inner=logo+'<span class="rv-pf"><span class="rv-pf-n">'+nm+'</span>'+meta+'</span>'; return (x.url&&String(x.url).trim())?('<a class="rv-source" href="'+esc(x.url)+'" target="_blank" rel="noopener">'+inner+'</a>'):('<span class="rv-source">'+inner+'</span>'); }).join(''); host.style.display=src.length?'':'none'; })();
      (function(){
        var RV0=SEC.reviews||{};
        var rvSec=document.querySelector('[data-sec="reviews"]');
        var proof=(RV0.mode==='proof'||RV0.mode==='homepage'||RV0.mode==='tcard');
        if(rvSec) rvSec.classList.toggle('rv-proof', !!proof);
        if(!Array.isArray(RV0.items)) return;
        if(!proof){
          rlist('.reviews',RV0.items,function(r){return '<div class="review"><div class="stars">'+esc(r.stars||'\u2605\u2605\u2605\u2605\u2605')+'</div><p>'+esc(tok(r.text||''))+'</p><div class="rv-foot"><div class="who">'+esc(r.who||'')+'</div>'+_rvBadge(r.source)+'</div></div>';});
          return;
        }
        var host=document.querySelector('.reviews'); if(!host) return;
        var items=RV0.items.filter(function(r){return r&&r.on!==false&&(r.text||r.who||r.image||r.photo||r.metric);});
        host.innerHTML=items.map(function(r){
          var img=String(r.image||r.photo||'').trim();
          var stars=esc(r.stars||'\u2605\u2605\u2605\u2605\u2605');
          var raw=String(tok(r.text||'')||'').trim();
          var quote=raw;
          if(quote && quote.charAt(0)!=='"' && quote.charAt(0)!=='\u201c') quote='\u201c'+quote.replace(/^["\u201c]|["\u201d]$/g,'')+'\u201d';
          var who=String(r.who||'').trim();
          if(who && who.charAt(0)!=='\u2014' && who.charAt(0)!=='-') who='\u2014 '+who;
          var note=String(r.note||r.badge||'').trim();
          var noteHtml=note?(' <span class="demo-note">'+esc(note)+'</span>'):'';
          var metric=String(r.metric||'').trim();
          var mLabel=String(r.metricLabel||r.metricText||'').trim();
          var metricHtml='';
          if(metric||mLabel){
            var mShow=metric;
            if(mShow && mShow.charAt(0)!=='\u2191' && mShow.indexOf('\u2191')!==0 && mShow.indexOf('↑')!==0 && /\d/.test(mShow)) mShow='\u2191 '+mShow;
            metricHtml='<div class="t-metric">'+esc(mShow)+(mLabel?(' <small>'+esc(mLabel)+'</small>'):'')+'</div>';
          }
          return '<div class="review rv-tcard"><div class="avatar-col">'+(img?('<img class="avatar" src="'+esc(img)+'" alt="" loading="lazy">'):'')+'</div><div class="tcontent"><div class="stars">'+stars+'</div><blockquote class="rv-quote">'+esc(quote)+'</blockquote><p class="tname who">'+esc(who)+noteHtml+'</p>'+metricHtml+'</div></div>';
        }).join('');
      })();
      (function(){
        var RV=SEC.reviews||{}; var rvNode=document.querySelector('[data-sec="reviews"]'); if(!rvNode) return;
        function _rvHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        function _rvSet(name,val){ if(val) rvNode.style.setProperty(name,val); else rvNode.style.removeProperty(name); }
        _rvSet('--rv-card-bg', _rvHex(RV.cardBg));
        _rvSet('--rv-stroke', _rvHex(RV.stroke));
        _rvSet('--rv-stars', _rvHex(RV.starColor));
        _rvSet('--rv-text', _rvHex(RV.textColor));
        _rvSet('--rv-who', _rvHex(RV.whoColor));
        _rvSet('--rv-eyebrow', _rvHex(RV.eyebrowColor));
        _rvSet('--rv-title', _rvHex(RV.titleColor));
        _rvSet('--rv-sec-bg', _rvHex(RV.sectionBg));
        _rvSet('--rv-content-bg', _rvHex(RV.contentBg));
        _rvSet('--rv-metric-bg', _rvHex(RV.metricBg));
        _rvSet('--rv-metric', _rvHex(RV.metricColor));
        _rvSet('--rv-metric-label', _rvHex(RV.metricLabelColor));
        _rvSet('--rv-note', _rvHex(RV.noteColor));
        if(RV.avatarWidth!=null&&String(RV.avatarWidth).trim()!==''){ var aw=parseInt(RV.avatarWidth,10); if(!isNaN(aw)) rvNode.style.setProperty('--rv-avatar-w',Math.max(80,Math.min(220,aw))+'px'); }
        else rvNode.style.removeProperty('--rv-avatar-w');
      })();
      if(SEC.faq){ var _fq=SEC.faq; var _fn=document.querySelector('[data-sec="faq"]'); if(_fn){ function _fqHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; } function _fqSet(n,v){ if(v) _fn.style.setProperty(n,v); else _fn.style.removeProperty(n); } var _feb=_fn.querySelector('.eyebrow'); if(_feb&&_fq.eyebrow!=null) _feb.textContent=_fq.eyebrow; var _fh=_fn.querySelector('.section-head h2')||_fn.querySelector('h2'); if(_fh&&_fq.heading!=null) _fh.textContent=_fq.heading; _fqSet('--faq-eyebrow',_fqHex(_fq.eyebrowColor)); _fqSet('--faq-title',_fqHex(_fq.titleColor||_fq.headingColor)); _fqSet('--faq-bg',_fqHex(_fq.bg)); _fqSet('--faq-card-bg',_fqHex(_fq.cardBg)); _fqSet('--faq-stroke',_fqHex(_fq.stroke)); _fqSet('--faq-summary',_fqHex(_fq.summaryColor)); _fqSet('--faq-answer',_fqHex(_fq.answerColor)); _fqSet('--faq-accent',_fqHex(_fq.accentColor)); } if(Array.isArray(SEC.faq.items)) rlist('.faq',SEC.faq.items,function(f){return '<details><summary>'+esc(f.q||'')+'</summary><p>'+esc(f.a||'')+'</p></details>';}); }
      if(SEC.area){ if(Array.isArray(SEC.area.suburbs)){ var sb=document.querySelector('.suburbs'); if(sb) sb.innerHTML=SEC.area.suburbs.filter(function(x){return x&&String(x).trim();}).map(function(x){return '<span>'+esc(String(x).trim())+'</span>';}).join(''); } if(SEC.area.intro!=null){ var an=document.querySelector('[data-sec="area"]'); if(an){ var ap=an.querySelector('p'); if(ap) ap.textContent=SEC.area.intro; } } var _aq=document.querySelector('[data-sec="area"] .qcard'); if(_aq){ var _A=SEC.area||{}; var _ah=_aq.querySelector('h3'); var _as=_aq.querySelector('p'); var _noun=''; try{ _noun=String((SEC.header&&SEC.header.cta)||'').replace(/^speak to an? /i,'').trim(); }catch(_e){} var _art=(/^[aeiou]/i.test(_noun)?'an':'a'); if(_A.ctaTitle!=null){ if(_ah)_ah.textContent=_A.ctaTitle; } else if(_noun&&_ah){ _ah.textContent='Need '+_art+' '+_noun+' now?'; } if(_A.ctaSub!=null){ if(_as)_as.textContent=_A.ctaSub; } else if(_noun&&_as){ _as.textContent='Talk to a real local '+_noun+' — not a call centre.'; }
          var _ac=document.getElementById('areaCall');
          var _showCta=_A.showCta!==false;
          _aq.style.display=_showCta?'':'none';
          if(_ac&&_showCta){
            var _act=(_A.ctaAction==='form')?'form':'call';
            var _phoneTxt=(C.phoneText||C.phone||((typeof SITE_CONFIG!=='undefined'&&(SITE_CONFIG.phoneText||SITE_CONFIG.phone))||'')||'');
            var _btnLabel=(_A.ctaText!=null&&String(_A.ctaText).trim())?String(_A.ctaText).trim():(_act==='form'?'Get a quote':('📞 '+_phoneTxt));
            // Replace node so we do not stack click listeners across paint/wirePhones.
            var _fresh=_ac.cloneNode(true);
            if(_ac.parentNode) _ac.parentNode.replaceChild(_fresh,_ac);
            _ac=_fresh;
            _ac.textContent=_btnLabel;
            if(_act==='form'){
              _ac.setAttribute('href','#quote');
            } else {
              _ac.setAttribute('href','tel:'+String(C.phone||((typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)||'')||'').replace(/\s+/g,''));
            }
            function _aHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
            var _bg=_aHex(_A.ctaBg), _fg=_aHex(_A.ctaFg), _bd=_aHex(_A.ctaBorder);
            if(_bg) _ac.style.background=_bg; else _ac.style.removeProperty('background');
            if(_fg){ _ac.style.color=_fg; } else { _ac.style.removeProperty('color'); }
            if(_bd) _ac.style.border='2px solid '+_bd; else if(_bg) _ac.style.border='2px solid '+_bg; else _ac.style.removeProperty('border');
            if(_A.ctaGlowOn===true){ var _gc=_aHex(_A.ctaGlowColor)||_bg||'rgba(255,106,31,.45)'; _ac.style.boxShadow='0 0 0 4px '+_gc+'55, 0 10px 28px '+_gc+'66'; } else { _ac.style.removeProperty('box-shadow'); }
            _ac.addEventListener('click',function(){
              try{
                if(typeof trackEvent==='function'){
                  if(_act==='form') trackEvent('cta_click',{location:'areaCall',action:'form'});
                  else trackEvent('call_click',{location:'areaCall'});
                }
              }catch(_te){}
            });
          }
        }
        (function(){
          var _A=SEC.area||{};
          var mapEl=document.getElementById('areaMap')||document.querySelector('[data-sec="area"] .area-map');
          if(!mapEl) return;
          var showMap=_A.mapOn===true;
          mapEl.hidden=!showMap;
          mapEl.style.display=showMap?'':'none';
          if(!showMap){ mapEl.innerHTML=''; return; }
          var q=String(_A.mapQuery||_A.mapAddress||'').trim();
          var lat=String(_A.mapLat||'').trim();
          var lng=String(_A.mapLng||'').trim();
          var zoom=parseInt(_A.mapZoom,10); if(isNaN(zoom)||zoom<3||zoom>18) zoom=11;
          var radius=parseFloat(_A.mapRadiusKm); if(isNaN(radius)||radius<=0) radius=0;
          var embedSrc='';
          if(lat&&lng&&/^-?\d+(\.\d+)?$/.test(lat)&&/^-?\d+(\.\d+)?$/.test(lng)){
            embedSrc='https://maps.google.com/maps?q='+encodeURIComponent(lat+','+lng)+'&z='+zoom+'&output=embed';
          } else if(q){
            embedSrc='https://maps.google.com/maps?q='+encodeURIComponent(q)+'&z='+zoom+'&output=embed';
          } else {
            embedSrc='https://maps.google.com/maps?q='+encodeURIComponent('Canberra ACT')+'&z='+zoom+'&output=embed';
          }
          var radiusNote=radius?('<p class="area-map-radius" style="margin:10px 0 0;font-weight:600;font-size:14px;color:var(--muted,#46535f)">Serving within '+esc(String(radius))+' km'+(q?(' of '+esc(q)):(lat&&lng?' of pin':''))+'</p>'):'';
          mapEl.innerHTML='<div class="area-map-frame" style="border-radius:14px;overflow:hidden;border:1px solid var(--line,#e7e7e7);aspect-ratio:4/3;background:#eef2f6"><iframe title="Service area map" src="'+esc(embedSrc)+'" style="width:100%;height:100%;border:0;display:block" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>'+radiusNote;
          mapEl.style.marginTop='16px';
        })();
      }
      var BA=SEC.beforeAfter||{}; var baNode=document.querySelector('[data-sec="beforeAfter"]');
      if(baNode){
        var _be=baNode.querySelector('.eyebrow'); if(_be) _be.textContent=(BA.eyebrow!=null?BA.eyebrow:'Before & After');
        var _bh=baNode.querySelector('h2'); if(_bh) _bh.textContent=(BA.heading!=null?BA.heading:'Real Results From Local Jobs');
        var _bi=baNode.querySelector('.section-head p'); if(_bi) _bi.textContent=(BA.intro!=null?BA.intro:'Show customers the standard of work before they call.');
        var _bd=[{title:'Front yard transformation',caption:'From tired and patchy to clean, functional and ready to enjoy.'},{title:'Problem fixed properly',caption:'Clear proof of the issue, the work completed, and the finished result.'}];
        var _bit=(Array.isArray(BA.items)&&BA.items.length)?BA.items:_bd;
        var _bg=baNode.querySelector('.ba-grid');
        if(_bg){ _bg.innerHTML=_bit.filter(function(it){return it&&it.on!==false;}).map(function(it){
          function _pan(u,tag,lbl){ u=(u!=null?String(u).trim():''); return u?('<div class="ba-shot" data-tag="'+tag+'"><img class="ba-img" src="'+esc(u)+'" alt="'+esc(lbl)+'" loading="lazy"></div>'):('<div class="ba-shot ba-ph">'+lbl+'</div>'); }
          return '<div class="ba-card"><div class="ba-pair">'+_pan(it.beforeImage,'Before','Before image')+_pan(it.afterImage,'After','After image')+'</div><div class="ba-cap"><h3>'+esc(it.title||'')+'</h3><p>'+esc(it.caption||'')+'</p></div></div>';
        }).join(''); }
        baNode.style.display=(BA.on===false)?'none':'';
      }
      var RC=SEC.responseCards||{}; var rcNode=document.querySelector('[data-sec="responseCards"]');
      if(rcNode){
        var _re=rcNode.querySelector('.eyebrow'); if(_re) _re.textContent=(RC.eyebrow!=null?RC.eyebrow:"When it can't wait");
        var _rh=rcNode.querySelector('h2'); if(_rh) _rh.textContent=(RC.heading!=null?RC.heading:'Call us now \u2014 we solve this today');
        var _ri=rcNode.querySelector('.section-head p'); if(_ri) _ri.textContent=(RC.intro!=null?RC.intro:"Real help, fast. Here's what you get the moment you call.");
        var _rd=[{icon:'clock',title:'24/7 Emergency',text:'Call any hour, day or night \u2014 someone answers.'},{icon:'zap',title:'Same Day Service',text:'Most jobs sorted the same day you call.'},{icon:'dollar-sign',title:'Upfront Pricing',text:'A fixed price agreed before any work starts.'},{icon:'shield-check',title:'Fully Licensed',text:'Licensed and insured \u2014 details on every invoice.'},{icon:'timer',title:'Rapid Response',text:'We dispatch fast and head straight to you.'},{icon:'headset',title:'No Call Centre',text:'Talk to a local tradie, never a script.'}];
        var _rit=(Array.isArray(RC.cards)&&RC.cards.length)?RC.cards:_rd;
        var _rg=rcNode.querySelector('.rcards');
        if(_rg){ _rg.innerHTML=_rit.filter(function(it){return it&&it.on!==false;}).map(function(it){ return '<div class="rcard"><div class="rc-ic">'+lpIcon(it.icon)+'</div><div class="rc-tx"><h3>'+esc(it.title||'')+'</h3>'+(it.text?'<p>'+esc(it.text)+'</p>':'')+'</div></div>'; }).join(''); }
        rcNode.style.display=(RC.on===false)?'none':'';
      }
      var PS=SEC.projectStats||{}; var psNode=document.querySelector('[data-sec="projectStats"]');
      if(psNode){
        var _pe=psNode.querySelector('.eyebrow'); if(_pe) _pe.textContent=(PS.eyebrow!=null?PS.eyebrow:'Established & accountable');
        var _ph=psNode.querySelector('h2'); if(_ph) _ph.textContent=(PS.heading!=null?PS.heading:'A track record you can check');
        var _pi=psNode.querySelector('.section-head p'); if(_pi){ var _piv=(PS.intro!=null?PS.intro:''); _pi.textContent=_piv; _pi.style.display=_piv?'':'none'; }
        var _pd=[{value:'17',label:'Years Operating'},{value:'1,842',label:'Projects Completed'},{value:'24',label:'Team Members'},{value:'4.9',label:'Google Rating'},{value:'100%',label:'Licensed & Insured'},{value:'ISO 9001',label:'Certified & Accredited'}];
        var _pit=(Array.isArray(PS.stats)&&PS.stats.length)?PS.stats:_pd;
        var _pg=psNode.querySelector('.pstats');
        if(_pg){ _pg.innerHTML=_pit.filter(function(it){return it&&it.on!==false&&((it.value!=null&&String(it.value).trim())||(it.label!=null&&String(it.label).trim()));}).map(function(it){ return '<div class="pstat"><div class="pv">'+esc(it.value||'')+'</div><div class="pl">'+esc(it.label||'')+'</div></div>'; }).join(''); }
        psNode.style.display=(PS.on===false)?'none':'';
      }
      var SA=SEC.serviceAreas||{}; var saNode=document.querySelector('[data-sec="serviceAreas"]');
      if(saNode){
        var _se=saNode.querySelector('.eyebrow'); if(_se) _se.textContent=(SA.eyebrow!=null?SA.eyebrow:'We service');
        var _sh=saNode.querySelector('h2'); if(_sh) _sh.textContent=(SA.heading!=null?SA.heading:'Suburbs we cover across Canberra & the ACT');
        var _si=saNode.querySelector('.section-head p'); if(_si){ var _siv=(SA.intro!=null?SA.intro:''); _si.textContent=_siv; _si.style.display=_siv?'':'none'; }
        var _sd=[{name:'Belconnen'},{name:'Gungahlin'},{name:'Woden'},{name:'Tuggeranong'},{name:'Queanbeyan'},{name:'Molonglo'}];
        var _sit=(Array.isArray(SA.areas)&&SA.areas.length)?SA.areas:_sd;
        var _sg=saNode.querySelector('.sa-grid');
        if(_sg){ _sg.innerHTML=_sit.filter(function(it){return it&&it.on!==false&&it.name&&String(it.name).trim();}).map(function(it){ return '<div class="sa-item"><span class="sa-ck">\u2713</span>'+esc(String(it.name).trim())+'</div>'; }).join(''); }
        saNode.style.display=(SA.on===false)?'none':'';
      }
      var RH=SEC.reviewHighlights||{}; var rhNode=document.querySelector('[data-sec="reviewHighlights"]');
      if(rhNode){
        var _he=rhNode.querySelector('.eyebrow'); if(_he) _he.textContent=(RH.eyebrow!=null?RH.eyebrow:"Don't take our word for it");
        var _hh=rhNode.querySelector('h2'); if(_hh) _hh.textContent=(RH.heading!=null?RH.heading:'What your neighbours say');
        var _hi=rhNode.querySelector('.section-head p'); if(_hi){ var _hiv=(RH.intro!=null?RH.intro:''); _hi.textContent=_hiv; _hi.style.display=_hiv?'':'none'; }
        var _hd=[{stars:'★★★★★',text:'Called at 8am. Drain fixed by 10am. Couldn\u2019t fault them.',who:'Sarah \u2014 Canberra'},{stars:'★★★★★',text:'Upfront price, turned up on time, cleaned up after. Rare these days.',who:'Mark \u2014 Belconnen'},{stars:'★★★★★',text:'Quoted three places \u2014 these guys were the clearest and fairest by far.',who:'Priya \u2014 Gungahlin'}];
        var _hit=(Array.isArray(RH.items)&&RH.items.length)?RH.items:_hd;
        var _hg=rhNode.querySelector('.rh-grid');
        if(_hg){ _hg.innerHTML=_hit.filter(function(it){return it&&it.on!==false&&((it.text&&String(it.text).trim())||(it.who&&String(it.who).trim()));}).map(function(it){ return '<div class="rh-card"><div class="rh-stars">'+esc(it.stars||'★★★★★')+'</div><p class="rh-quote">'+esc(it.text||'')+'</p><div class="rh-who">'+esc(it.who||'')+'</div></div>'; }).join(''); }
        rhNode.style.display=(RH.on===false)?'none':'';
      }
      var FP=SEC.featuredProjects||{}; var fpNode=document.querySelector('[data-sec="featuredProjects"]');
      if(fpNode) try {
        var _fe=fpNode.querySelector('.eyebrow'); if(_fe) _fe.textContent=(FP.eyebrow!=null?FP.eyebrow:'Recent work');
        var _fh=fpNode.querySelector('h2'); if(_fh) _fh.textContent=(FP.heading!=null?FP.heading:'A selection of recent projects');
        var _fi=fpNode.querySelector('.section-head p'); if(_fi){ var _fiv=(FP.intro!=null?FP.intro:''); _fi.textContent=_fiv; _fi.style.display=_fiv?'':'none'; } var _fpIcon=function(v){ v=(v||'').trim(); if(v&&/^[a-z0-9-]+$/.test(v)&&window.LP_ICONS&&window.LP_ICONS[v]){ return '<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">'+window.LP_ICONS[v]+'</svg>'; } return ''; }; var _fcbg=(FP.cardBg||'').trim(); if(_fcbg){ fpNode.style.setProperty('--fp-card-bg',_fcbg); } else { fpNode.style.removeProperty('--fp-card-bg'); } var _fctx=(FP.cardText||'').trim(); if(_fctx){ fpNode.style.setProperty('--fp-text',_fctx); } else { fpNode.style.removeProperty('--fp-text'); } var _feb=(FP.eyebrowColor||'').trim(); if(_feb){ fpNode.style.setProperty('--fp-eyebrow',_feb); } else { fpNode.style.removeProperty('--fp-eyebrow'); } var _fhd=(FP.titleColor||'').trim(); if(_fhd){ fpNode.style.setProperty('--fp-heading',_fhd); } else { fpNode.style.removeProperty('--fp-heading'); } var _fpt=(FP.projectTitleColor||'').trim(); if(_fpt){ fpNode.style.setProperty('--fp-title',_fpt); } else { fpNode.style.removeProperty('--fp-title'); } var _floc=(FP.locationColor||'').trim(); if(_floc){ fpNode.style.setProperty('--fp-loc',_floc); } else { fpNode.style.removeProperty('--fp-loc'); } var _ftag=(FP.tagColor||'').trim(); if(_ftag){ fpNode.style.setProperty('--fp-tag',_ftag); } else { fpNode.style.removeProperty('--fp-tag'); } var _hbw=fpNode.querySelector('.fp-headbadges'); if(_hbw){ var _hbs=(Array.isArray(FP.headBadges)?FP.headBadges:[]).filter(function(b){ return b&&b.on!==false&&((b.label&&String(b.label).trim())||(b.sub&&String(b.sub).trim())||(b.icon&&String(b.icon).trim())); }); if(_hbs.length){ _hbw.className='fp-headbadges'+((FP.headSep!=='space')?' fp-hb-piped':''); _hbw.innerHTML=_hbs.map(function(b){ var _ic=_fpIcon(b.icon); return '<div class="fp-hb">'+(_ic?'<div class="fp-hb-ic">'+_ic+'</div>':'')+((b.label&&String(b.label).trim())?'<div class="fp-hb-label">'+esc(b.label)+'</div>':'')+((b.sub&&String(b.sub).trim())?'<div class="fp-hb-sub">'+esc(b.sub)+'</div>':'')+'</div>'; }).join(''); _hbw.style.display=''; } else { _hbw.style.display='none'; _hbw.innerHTML=''; } }
        var _fd=[{title:'Coastal-style backyard',tag:'Landscaping',location:'O\u2019Connor, ACT',description:'Full transformation \u2014 new turf, hardwood deck, retaining walls and garden lighting.'},{title:'Spotted gum deck & pergola',tag:'Decking',location:'Ainslie, ACT',description:'Hardwood deck with integrated pergola, bench seating and recessed step lighting.'},{title:'Ensuite renovation',tag:'Bathroom',location:'Kingston, ACT',description:'Floor-to-ceiling tiling, frameless shower screen and a floating timber vanity.'}];
        var _real=(Array.isArray(FP.projects)?FP.projects:[]).filter(function(it){return it&&it.on!==false&&((it.title&&String(it.title).trim())||(it.image&&String(it.image).trim())||(it.images&&String(it.images).trim())||(it.description&&String(it.description).trim()));});
        var _isPrem=document.documentElement.classList.contains('layout-premium-showcase');
        var _fit=_real.length?_real:(_isPrem?_fd:[]);
        if(FP.on===false||!_fit.length){ fpNode.style.display='none'; }
        else {
          fpNode.style.display='';
          var _fpLayRaw=String(FP.layout||'grid').toLowerCase().replace(/[-_\s]/g,'');
          var _fpLay=(_fpLayRaw==='fullwidth'||_fpLayRaw==='full'||_fpLayRaw==='strip')?'fullWidth':'grid';
          var _fpCols=parseInt(FP.columns,10); if([2,3,4,5].indexOf(_fpCols)<0) _fpCols=4;
          fpNode.classList.toggle('fp-fullwidth',_fpLay==='fullWidth');
          fpNode.classList.remove('fp-cols-2'); fpNode.classList.remove('fp-cols-3'); fpNode.classList.remove('fp-cols-4'); fpNode.classList.remove('fp-cols-5');
          if(_fpLay==='grid') fpNode.classList.add('fp-cols-'+_fpCols);
          if(_fpLay==='fullWidth'){
            var _fpH=FP.imageHeight!=null?+FP.imageHeight:280; if(isNaN(_fpH)) _fpH=280;
            _fpH=Math.max(160,Math.min(560,_fpH));
            fpNode.style.setProperty('--fp-img-h',_fpH+'px');
            var _fpStrokeOn=FP.strokeOn!==false;
            var _fpStroke=(FP.strokeColour||FP.stroke||'#ffffff').trim()||'#ffffff';
            fpNode.style.setProperty('--fp-stroke',_fpStroke);
            fpNode.style.setProperty('--fp-stroke-w',_fpStrokeOn?'2px':'0px');
            var _fpCap=(FP.captionColor||FP.fg||'').trim();
            if(_fpCap) fpNode.style.setProperty('--fp-cap',_fpCap); else fpNode.style.removeProperty('--fp-cap');
          } else {
            fpNode.style.removeProperty('--fp-img-h');
            fpNode.style.removeProperty('--fp-stroke');
            fpNode.style.removeProperty('--fp-stroke-w');
            fpNode.style.removeProperty('--fp-cap');
          }
          window.__FP_GAL=[];
          var _fg=fpNode.querySelector('.fp-grid');
          if(_fg){ _fg.innerHTML=_fit.map(function(it){
            var _gal=[]; var _cov=(it.image!=null?String(it.image).trim():''); if(_cov)_gal.push(_cov);
            String(it.images||'').split(/\r?\n/).forEach(function(u){ u=u.trim(); if(u&&_gal.indexOf(u)<0)_gal.push(u); });
            var _gi=window.__FP_GAL.length; window.__FP_GAL.push(_gal);
            var _ofit=(it.imageFit&&['cover','contain','fill'].indexOf(it.imageFit)>=0)?it.imageFit:'cover'; var _opm={left:'left center',right:'right center',top:'center top',bottom:'center bottom',center:'center'}; var _opos=_opm[it.imagePos]||'center'; var _cover=_gal.length?('<img class="fp-img" src="'+esc(_gal[0])+'" alt="'+esc(it.title||'')+'" loading="lazy" style="object-fit:'+_ofit+';object-position:'+_opos+'">'):('<div class="fp-ph">Project image</div>');
            var _multi=_gal.length>1;
            var _open=_multi?('<button type="button" class="fp-open" data-fp-g="'+_gi+'" data-fp-i="0" aria-label="View gallery"></button><span class="fp-count">+'+(_gal.length-1)+' photos</span>'):'';
            var _tag=(it.tag&&String(it.tag).trim())?('<span class="fp-tag">'+esc(it.tag)+'</span>'):'';
            var _thumbs=(_fpLay!=='fullWidth'&&_multi)?('<div class="fp-thumbs">'+_gal.slice(0,4).map(function(u,k){return '<button type="button" class="fp-thumb" data-fp-g="'+_gi+'" data-fp-i="'+k+'" aria-label="Photo '+(k+1)+'"><img src="'+esc(u)+'" alt="" loading="lazy"></button>';}).join('')+'</div>'):'';
            var _svc='';
            if(_fpLay!=='fullWidth'&&it.services&&String(it.services).trim()){ var _ss=String(it.services).split(',').map(function(s){return s.trim();}).filter(Boolean); if(_ss.length) _svc='<div class="fp-services">'+_ss.map(function(s){return '<span class="fp-chip">'+esc(s)+'</span>';}).join('')+'</div>'; }
            var _desc=(_fpLay!=='fullWidth'&&it.description)?('<p class="fp-desc">'+esc(it.description)+'</p>'):'';
            return '<div class="fp-card"><div class="fp-shot">'+_cover+_tag+_open+'</div>'+_thumbs+'<div class="fp-body">'+(it.title?'<h3 class="fp-title">'+esc(it.title)+'</h3>':'')+(it.location?'<div class="fp-loc">'+esc(it.location)+'</div>':'')+_desc+_svc+'</div></div>';
          }).join(''); }
        }
      } catch(_fpErr){ try{ console.error('featuredProjects',_fpErr); }catch(_e){} }
      (function(){ var lb=document.getElementById('fp-lightbox'); if(!lb||window.__fpLbBound) return; window.__fpLbBound=true; var imgEl=lb.querySelector('.fp-lb-img'), cEl=lb.querySelector('.fp-lb-count'); var cur=[], idx=0; function show(){ if(!cur.length)return; if(idx<0)idx=cur.length-1; if(idx>=cur.length)idx=0; if(imgEl)imgEl.src=cur[idx]; if(cEl)cEl.textContent=(idx+1)+' / '+cur.length; } function open(g,i){ cur=(window.__FP_GAL&&window.__FP_GAL[g])||[]; idx=i||0; if(!cur.length)return; lb.classList.add('open'); show(); } document.addEventListener('click',function(ev){ var t=ev.target; if(!t||!t.closest)return; var o=t.closest('.fp-open,.fp-thumb'); if(o){ var g=parseInt(o.getAttribute('data-fp-g'),10),i=parseInt(o.getAttribute('data-fp-i'),10)||0; if(!isNaN(g))open(g,i); return; } if(t.closest('.fp-lb-next')){ idx++; show(); return; } if(t.closest('.fp-lb-prev')){ idx--; show(); return; } if(t.closest('.fp-lb-close')||(t.classList&&t.classList.contains('fp-lb-back'))){ lb.classList.remove('open'); } }); document.addEventListener('keydown',function(e){ if(!lb.classList.contains('open'))return; if(e.key==='Escape')lb.classList.remove('open'); else if(e.key==='ArrowRight'){idx++;show();} else if(e.key==='ArrowLeft'){idx--;show();} }); })();
      var PG=SEC.premiumGallery||{}; var pgNode=document.querySelector('[data-sec="premiumGallery"]');
      if(pgNode) try { _pgRenderPremiumGallery(PG, pgNode, C); } catch(_pgErr){ try{ console.error('premiumGallery',_pgErr); }catch(_e){} }
      var SO=SEC.specialOffer||{}; var soNode=document.querySelector('[data-sec="specialOffer"]');
      if(soNode){
        var _oe=soNode.querySelector('.so-eyebrow'); if(_oe) _oe.textContent=(SO.eyebrow!=null?SO.eyebrow:'Limited time offer');
        var _oh=soNode.querySelector('.so-headline'); if(_oh) _oh.textContent=(SO.heading!=null?SO.heading:'Free onsite quote');
        var _od=soNode.querySelector('.so-deadline'); if(_od){ var _odv=(SO.intro!=null?SO.intro:'Book before Friday'); _od.textContent=_odv; _od.style.display=_odv?'':'none'; }
        var _oc=soNode.querySelector('.so-cta'); if(_oc){ var _ocv=(SO.cta!=null?SO.cta:'Claim this offer'); _oc.textContent=_ocv; _oc.style.display=_ocv?'':'none'; }
        var _opd=[{text:'No callout fee'},{text:'Fixed pricing'},{text:'Same day response'}];
        var _opt=(Array.isArray(SO.points)&&SO.points.length)?SO.points:_opd;
        var _og=soNode.querySelector('.so-points');
        if(_og){ _og.innerHTML=_opt.filter(function(it){return it&&it.on!==false&&it.text&&String(it.text).trim();}).map(function(it){ return '<span class="so-pt">'+esc(String(it.text).trim())+'</span>'; }).join(''); }
        soNode.style.display=(SO.on===false)?'none':'';
      }
      var HB=SEC.heroBeforeAfter||{}; var hbNode=document.querySelector('[data-sec="heroBeforeAfter"]');
      if(hbNode){
        function _bahsHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        function _bahsSet(name,val,fallback){ var c=_bahsHex(val)||fallback||''; if(c) hbNode.style.setProperty(name,c); else hbNode.style.removeProperty(name); }
        var _sideOn=(HB.layout==='sidebar');
        var _side=(HB.sidebarSide==='right')?'right':'left';
        hbNode.classList.toggle('bahs-layout-sidebar',_sideOn);
        var _hbe=hbNode.querySelector('.eyebrow'); if(_hbe) _hbe.textContent=(HB.eyebrow!=null?HB.eyebrow:'See The Difference');
        var _hbh=hbNode.querySelector('h2'); if(_hbh) _hbh.textContent=(HB.heading!=null?HB.heading:'Drag To Reveal The Result');
        var _hbi=hbNode.querySelector('.section-head p'); if(_hbi){ var _hbiv=(HB.intro!=null?HB.intro:'Show customers the transformation in one simple swipe.'); _hbi.textContent=_hbiv; _hbi.style.display=_hbiv?'':'none'; }
        var _bl=(HB.beforeLabel!=null&&String(HB.beforeLabel).trim())?HB.beforeLabel:'Before';
        var _al=(HB.afterLabel!=null&&String(HB.afterLabel).trim())?HB.afterLabel:'After';
        var _bu=(HB.beforeImage!=null?String(HB.beforeImage).trim():''); var _au=(HB.afterImage!=null?String(HB.afterImage).trim():'');
        var _aft=hbNode.querySelector('.bahs-after'), _bef=hbNode.querySelector('.bahs-before');
        if(_aft) _aft.innerHTML=(_au?'<img class="bahs-img" src="'+esc(_au)+'" alt="'+esc(_al)+'" loading="lazy">':'<div class="bahs-ph">After image</div>')+'<span class="bahs-lab bahs-lab-a">'+esc(_al)+'</span>';
        if(_bef) _bef.innerHTML=(_bu?'<img class="bahs-img" src="'+esc(_bu)+'" alt="'+esc(_bl)+'" loading="lazy">':'<div class="bahs-ph">Before image</div>')+'<span class="bahs-lab bahs-lab-b">'+esc(_bl)+'</span>';
        var _ht=hbNode.querySelector('.bahs-title'); if(_ht){ var _htv=(HB.title!=null?HB.title:'Real local transformation'); _ht.textContent=_htv; _ht.style.display=_htv?'':'none'; }
        var _hc=hbNode.querySelector('.bahs-cap'); if(_hc){ var _hcv=(HB.caption!=null?HB.caption:'A clear look at the problem before and the finished result after the job was completed.'); _hc.textContent=_hcv; _hc.style.display=_hcv?'':'none'; }
        var _bahs=hbNode.querySelector('.bahs');
        if(_bahs){
          _bahs.classList.toggle('bahs-split',_sideOn);
          _bahs.classList.toggle('bahs-side-left',_sideOn&&_side==='left');
          _bahs.classList.toggle('bahs-side-right',_sideOn&&_side==='right');
          var _sideEl=_bahs.querySelector('.bahs-side');
          if(_sideOn){
            if(!_sideEl){ _sideEl=document.createElement('div'); _sideEl.className='bahs-side'; _bahs.insertBefore(_sideEl,_bahs.firstChild); }
            _bahsSet('--bahs-side-bg',HB.sidebarBg,'#f4f1ea');
            _bahsSet('--bahs-eyebrow',HB.eyebrowColor,'#1f5c3a');
            _bahsSet('--bahs-title',HB.titleColor,'#1a2230');
            _bahsSet('--bahs-text',HB.textColor,'#46535f');
            _bahsSet('--bahs-feat',HB.featureColor,(HB.textColor||'#33414f'));
            _bahsSet('--bahs-icon',HB.iconColor,(HB.eyebrowColor||'#1f5c3a'));
            _bahsSet('--bahs-cta-bg',HB.ctaBg,'#1f5c3a');
            _bahsSet('--bahs-cta-fg',HB.ctaFg,'#ffffff');
            _bahsSet('--bahs-cta-bd',HB.ctaBorder,(HB.ctaBg||'#1f5c3a'));
            var _seb=(HB.eyebrow!=null?String(HB.eyebrow):'Featured Project');
            var _stt=(HB.heading!=null?String(HB.heading):(HB.title!=null?String(HB.title):'From Unused Yard to Complete Outdoor Space'));
            var _stx=(HB.intro!=null?String(HB.intro):'');
            var _featDef=[{on:true,icon:'circle-check',label:'Retaining walls & excavation'},{on:true,icon:'circle-check',label:'Paving & steps'},{on:true,icon:'circle-check',label:'Turf & irrigation'},{on:true,icon:'circle-check',label:'Garden beds & planting'},{on:true,icon:'circle-check',label:'Outdoor entertaining area'}];
            var _featsSrc=Array.isArray(HB.features)?HB.features:_featDef;
            var _feats=_featsSrc.filter(function(f){ return f&&f.on!==false&&f.label&&String(f.label).trim(); });
            var _featHtml=_feats.map(function(f){ var ic=(f.icon&&window.LP_ICONS&&window.LP_ICONS[f.icon])?('<span class="bahs-feat-ic"><svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+window.LP_ICONS[f.icon]+'</svg></span>'):''; return '<li class="bahs-feat">'+ic+'<span>'+esc(String(f.label).trim())+'</span></li>'; }).join('');
            var _ctaT=(HB.ctaText!=null&&String(HB.ctaText).trim())?String(HB.ctaText).trim():'View more projects';
            var _ctaA=(HB.ctaAction||'quote'); var _ctaHref='#quote';
            if(_ctaA==='call'){ var _ph=(C&&C.phone)?C.phone:((typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:''); _ctaHref=_ph?('tel:'+String(_ph).replace(/\s+/g,'')):'#quote'; }
            else if(_ctaA==='link'&&HB.ctaHref){ _ctaHref=String(HB.ctaHref); }
            else if(_ctaA==='none'){ _ctaHref=''; }
            var _ctaHtml=_ctaHref?('<a class="bahs-side-cta" href="'+esc(_ctaHref)+'"'+(_ctaA==='link'?' target="_blank" rel="noopener"':'')+'>'+esc(_ctaT)+'</a>'):'';
            _sideEl.innerHTML=(_seb?'<span class="bahs-side-eyebrow">'+esc(_seb)+'</span>':'')+(_stt?'<h3 class="bahs-side-title">'+esc(_stt)+'</h3>':'')+(_stx?'<p class="bahs-side-text">'+esc(_stx)+'</p>':'')+(_featHtml?'<ul class="bahs-feats">'+_featHtml+'</ul>':'')+_ctaHtml;
            var _ctaBtn=_sideEl.querySelector('.bahs-side-cta');
            if(_ctaBtn&&_ctaA==='call'){ _ctaBtn.addEventListener('click',function(){ try{trackEvent('call_click',{location:'heroBeforeAfter'});}catch(_e){} }); }
          } else if(_sideEl){ _sideEl.innerHTML=''; }
        }
        var _stg=hbNode.querySelector('.bahs-stage');
        if(_stg){
          var _hd=hbNode.querySelector('.bahs-handle');
          var _setp=function(p){ p=Math.max(0,Math.min(100,p)); _stg.style.setProperty('--pos',p+'%'); _stg.setAttribute('data-pos',String(Math.round(p))); if(_hd) _hd.setAttribute('aria-valuenow',String(Math.round(p))); };
          if(!_stg.__bahs){ _stg.__bahs=true; var _drag=false;
            var _fromX=function(x){ var r=_stg.getBoundingClientRect(); if(!r.width) return; _setp(((x-r.left)/r.width)*100); };
            _stg.addEventListener('pointerdown',function(e){ _drag=true; try{ _stg.setPointerCapture(e.pointerId); }catch(_e){} _fromX(e.clientX); e.preventDefault(); });
            _stg.addEventListener('pointermove',function(e){ if(_drag) _fromX(e.clientX); });
            _stg.addEventListener('pointerup',function(e){ _drag=false; try{ _stg.releasePointerCapture(e.pointerId); }catch(_e){} });
            _stg.addEventListener('pointercancel',function(){ _drag=false; });
            if(_hd){ _hd.setAttribute('tabindex','0'); _hd.addEventListener('keydown',function(e){ var cur=parseFloat(_stg.getAttribute('data-pos'))||50; if(e.key==='ArrowLeft'){ _setp(cur-4); e.preventDefault(); } else if(e.key==='ArrowRight'){ _setp(cur+4); e.preventDefault(); } }); }
          }
          _setp(parseFloat(_stg.getAttribute('data-pos'))||50);
        }
        hbNode.style.display=(HB.on===false)?'none':'';
      }
      var HS=SEC.heroSlider||{}; var hsNode=document.querySelector('[data-sec="heroSlider"]');
      if(hsNode){ var _hsl=hsNode.querySelector('.hsl');
        if(HS.on===true||__lay==='hero-image-slider'){
          var _trk=hsNode.querySelector('.hsl-track'), _dots=hsNode.querySelector('.hsl-dots'), _prev=hsNode.querySelector('.hsl-prev'), _next=hsNode.querySelector('.hsl-next');
          var _sl=(Array.isArray(HS.slides)?HS.slides:[]).filter(function(s){return s&&s.on!==false;});
          if(!_sl.length){ var _H=SEC.hero||{}; _sl=[{imageUrl:'',eyebrow:(_H.eyebrow!=null?_H.eyebrow:''),heading:(_H.title!=null?_H.title:''),highlightText:(_H.titleHl!=null?_H.titleHl:''),subText:(_H.sub!=null?_H.sub:''),primaryCtaText:'Call Now',primaryCtaAction:'call',secondaryCtaText:'Get A Fast Quote',secondaryCtaAction:'quote'}]; }
          var _fx=(HS.transitionEffect||'fade'), _al=(HS.textAlign||'left');
          var _ovv=(HS.overlayStrength!=null?HS.overlayStrength:65)/100; var _mhd=(HS.minHeightDesktop!=null?HS.minHeightDesktop:680), _mhm=(HS.minHeightMobile!=null?HS.minHeightMobile:560);
          if(_hsl){ _hsl.setAttribute('data-fx',_fx); _hsl.setAttribute('data-align',_al); _hsl.style.setProperty('--hsl-ov',String(_ovv)); _hsl.style.setProperty('--hsl-mh-d',_mhd+'px'); _hsl.style.setProperty('--hsl-mh-m',_mhm+'px'); }
          var _tel='tel:'+((typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:'');
          function _hcta(s,k){ var t=s[k+'CtaText'], a=s[k+'CtaAction'], ic=s[k+'CtaIcon'], io=(s[k+'CtaIconOnly']===true); var ht=t&&String(t).trim(); if((!ht&&!(io&&ic))||a==='none') return ''; var _ip=(ic&&window.LP_ICONS&&window.LP_ICONS[ic])?window.LP_ICONS[ic]:''; var _ico=_ip?'<span class="hb-ic"><svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+_ip+'</svg></span>':''; var _only=(io&&_ico); var _inner=_only?_ico:(_ico+(ht?esc(t):'')); var _ec=_only?' btn-icononly':''; var _lbl=(_only&&ht)?(' aria-label="'+esc(t)+'"'):''; function _sc(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^[a-zA-Z]{2,20}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; } var _st='', _bg=_sc(s[k+'CtaBg']), _bd=_sc(s[k+'CtaBorder']), _fg=_sc(s[k+'CtaFg']); var _fill=s[k+'CtaFill']!==false; var _outline=s[k+'CtaOutline']===true; if(k==='secondary' && s.secondaryCtaOutline==null && s.secondaryCtaFill==null){ _fill=false; _outline=true; } var _sw=lpBtnStrokePx(s[k+'CtaStrokeWidth']||((C.buttonLook&&C.buttonLook.strokeWidth)||'medium')); function _hexRgba(hex,a){ var m=/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(String(hex||'').trim()); if(!m) return ''; var h=m[1]; if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; var n=parseInt(h,16); return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')'; } var _op=s[k+'CtaOpacity']; var _opa=1; if(_op!=null&&_op!==''){ var _opn=parseFloat(_op); if(!isNaN(_opn)) _opa=Math.max(0,Math.min(100,_opn))/100; } var _bgUse=_bg; if(!_bgUse && _opa<1){ _bgUse=_sc((k==='primary'?((C.theme&&C.theme.hivis)||'#ff6a1f'):'#ffffff'))|| (k==='primary'?'#ff6a1f':'#ffffff'); } if(_outline){ _st+='background:transparent;'; if(_fg)_st+='color:'+_fg+';'; var _oc=_bd||_fg||'#ffffff'; _st+='border:'+_sw+' solid '+_oc+';'; } else { if(_bgUse && _fill){ var _bgOut=(_opa<1?(_hexRgba(_bgUse,_opa)||_bgUse):_bgUse); _st+='background:'+_bgOut+';'; } else if(!_fill){ _st+='background:transparent;'; } if(_fg)_st+='color:'+_fg+';'; if(_bd)_st+='border:'+_sw+' solid '+_bd+';'; else if(!_bg&&k==='secondary') _st+='border:'+_sw+' solid rgba(0,0,0,.14);'; else if(!_bg&&k==='primary') _st+='border:'+_sw+' solid transparent;'; } if(_outline) _ec+=' lp-btn-outline'; else if(!_fill) _ec+=' lp-btn-nofill'; if(s[k+'CtaGlow']===true){ var _gc=_sc(s[k+'CtaGlowColor'])||_sc((C.theme&&C.theme.hivis)||'')||'#000000'; var _gm=/^#([0-9a-fA-F]{6})$/.exec(_gc); if(_gm){ var _gn=parseInt(_gm[1],16); _st+='--btn-call-glow:rgba('+((_gn>>16)&255)+','+((_gn>>8)&255)+','+(_gn&255)+',.4);'; _ec+=' has-glow'; } } else { _st+='box-shadow:none;'; } var _sa=_st?(' style="'+_st+'"'):''; var _clsP=(k==='primary'||a==='call')?'btn btn-call':'btn btn-quote'; if(a==='call') return '<a class="'+_clsP+' hsl-cta-call'+_ec+'" href="'+esc(_tel)+'"'+_lbl+_sa+'>'+_inner+'</a>'; if(a==='quote') return '<a class="btn btn-quote'+_ec+'" href="#quote"'+_lbl+_sa+'>'+_inner+'</a>'; if(a==='scroll'){ var _tg=String(s[k+'CtaTarget']||'customHtml').replace(/^#/,'').replace(/[^\w-]/g,'')||'customHtml'; return '<a class="btn btn-quote hsl-cta-scroll'+_ec+'" href="#'+esc(_tg)+'" data-lp-scroll="'+esc(_tg)+'" data-lp-cta-loc="heroSlider"'+_lbl+_sa+'>'+_inner+'</a>'; } if(a==='page'){ var _slug=String(s[k+'CtaPage']||'').replace(/^\/+/,'').trim(); var _ph=_slug?('/'+_slug):'#'; return '<a class="btn btn-quote'+_ec+'" href="'+esc(_ph)+'"'+_lbl+_sa+'>'+_inner+'</a>'; } if(a==='url'||a==='link'){ var _u=String(s[k+'CtaUrl']||s[k+'CtaHref']||'').trim(); if(_u && !/^https?:\/\//i.test(_u) && _u.charAt(0)!=='/' && _u.charAt(0)!=='#') _u='https://'+_u; var _blank=(s[k+'CtaBlank']!==false); return '<a class="btn btn-quote'+_ec+'" href="'+esc(_u||'#')+'"'+(_blank?' target="_blank" rel="noopener noreferrer"':'')+_lbl+_sa+'>'+_inner+'</a>'; } return ''; }
          if(_trk){ _trk.innerHTML=_sl.map(function(s){ var _u=(s.imageUrl!=null?String(s.imageUrl).trim():''); var _us=_u.replace(/[)\s"<>]/g,''); var _fit=(s.imageFit||'cover'); var _pm={left:'left center',right:'right center',top:'center top',bottom:'center bottom',center:'center'}; var _pos=_pm[s.imagePos||'center']||'center'; var _bgc=(s.bgColour&&String(s.bgColour).trim())?String(s.bgColour).trim():''; var _sz=(_fit==='contain'||_fit==='blend')?'contain':((_fit==='fill'||_fit==='stretch')?'100% 100%':'cover'); var _rep=(_fit==='contain'||_fit==='blend')?';background-repeat:no-repeat':''; var _bg=_us?('<div class="hsl-bg" style="background-image:url('+_us+');background-size:'+_sz+';background-position:'+_pos+_rep+'"></div>'):('<div class="hsl-bg hsl-bg-grad"></div>'); var _blend=(_fit==='blend'&&_bgc)?('<div class="hsl-blend" style="background:linear-gradient(90deg,'+_bgc+' 0%,rgba(0,0,0,0) 16%,rgba(0,0,0,0) 84%,'+_bgc+' 100%)"></div>'):''; var _al=(s.slideTextAlign&&String(s.slideTextAlign).trim())?(' hsl-al-'+String(s.slideTextAlign).trim()):''; var _slStyle=_bgc?(' style="background-color:'+_bgc+'"'):''; function _hslCol(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; } var _ftc=_hslCol(s.featureTextColor), _hlc=_hslCol(s.highlightColor), _ebc=_hslCol(s.eyebrowColor), _hdc=_hslCol(s.headingColor); var _innerSt=_ftc?(' style="color:'+_ftc+'"'):''; var _ebSt=_ebc?(' style="color:'+_ebc+'"'):''; var _hdSt=_hdc?(' style="color:'+_hdc+'"'):''; var _hlSpan=(s.highlightText&&String(s.highlightText).trim())?(' <span class="hl"'+(_hlc?(' style="color:'+_hlc+'"'):'')+'>'+esc(s.highlightText)+'</span>'):''; var _hd=esc(s.heading||'')+_hlSpan; return '<div class="hsl-slide'+_al+'"'+_slStyle+'><div class="hsl-bgwrap">'+_bg+'</div><div class="hsl-ov"></div>'+_blend+'<div class="hsl-inner"'+_innerSt+'><div class="wrap">'+(s.eyebrow&&String(s.eyebrow).trim()?'<span class="eyebrow hsl-eyebrow"'+_ebSt+'>'+esc(s.eyebrow)+'</span>':'')+(_hd.trim()?'<h2 class="hsl-h"'+_hdSt+'>'+_hd+'</h2>':'')+(s.subText&&String(s.subText).trim()?'<p class="hsl-sub">'+esc(s.subText)+'</p>':'')+'<div class="hsl-cta">'+_hcta(s,'primary')+_hcta(s,'secondary')+'</div></div></div></div>'; }).join('');
            var _cl=_trk.querySelectorAll('.hsl-cta-call'); for(var _ci=0;_ci<_cl.length;_ci++){ (function(b){ b.addEventListener('click',function(){ try{ trackEvent('call_click',{location:'heroSlider'}); }catch(_e){} }); })(_cl[_ci]); } var _slc=_trk.querySelectorAll('.hsl-cta-scroll'); for(var _si=0;_si<_slc.length;_si++){ (function(b){ b.addEventListener('click',function(ev){ try{ev.preventDefault();}catch(_e0){} var nm=b.getAttribute('data-lp-scroll')||''; var tg=nm?(document.querySelector('[data-sec="'+nm+'"]')||document.getElementById(nm)):null; if(tg&&tg.scrollIntoView) tg.scrollIntoView({behavior:'smooth',block:'start'}); try{ trackEvent('cta_click',{location:b.getAttribute('data-lp-cta-loc')||'heroSlider',action:'scroll',target:nm}); }catch(_e){} }); })(_slc[_si]); } }
          if(_dots){ if(_sl.length>1){ _dots.style.display=''; _dots.innerHTML=_sl.map(function(_,i){ return '<button type="button" class="hsl-dot" data-i="'+i+'" aria-label="Go to slide '+(i+1)+'"></button>'; }).join(''); } else { _dots.style.display='none'; _dots.innerHTML=''; } }
          var _showNav=(_sl.length>1)&&(HS.hideArrows!==true); if(_prev) _prev.style.display=_showNav?'':'none'; if(_next) _next.style.display=_showNav?'':'none';
          if(_hsl){ var st=_hsl.__hsl||(_hsl.__hsl={i:0}); st.n=_sl.length; if(st.i>=st.n) st.i=0; if(st.i<0) st.i=0; st.autoplay=(HS.autoplay!==false); st.sec=Math.max(1,(HS.autoplaySeconds!=null?HS.autoplaySeconds:5));
            var _sE=_trk?_trk.querySelectorAll('.hsl-slide'):[], _dE=_dots?_dots.querySelectorAll('.hsl-dot'):[];
            st.show=function(){ for(var k=0;k<_sE.length;k++) _sE[k].classList.toggle('is-active',k===st.i); for(var m2=0;m2<_dE.length;m2++) _dE[m2].classList.toggle('on',m2===st.i); };
            st.go=function(x){ if(st.n<1) return; st.i=((x%st.n)+st.n)%st.n; st.show(); };
            st.stop=function(){ if(_hsl.__t){ clearInterval(_hsl.__t); _hsl.__t=null; } };
            st.start=function(){ st.stop(); if(st.autoplay&&st.n>1&&!st.paused){ _hsl.__t=setInterval(function(){ st.go(st.i+1); }, st.sec*1000); } };
            st.show(); st.start();
            if(!_hsl.__bound){ _hsl.__bound=true;
              if(_prev) _prev.addEventListener('click',function(){ st.go(st.i-1); st.start(); });
              if(_next) _next.addEventListener('click',function(){ st.go(st.i+1); st.start(); });
              if(_dots) _dots.addEventListener('click',function(e){ var b=e.target.closest&&e.target.closest('.hsl-dot'); if(!b) return; st.go(parseInt(b.getAttribute('data-i'),10)||0); st.start(); });
              _hsl.addEventListener('keydown',function(e){ if(e.key==='ArrowLeft'){ st.go(st.i-1); st.start(); e.preventDefault(); } else if(e.key==='ArrowRight'){ st.go(st.i+1); st.start(); e.preventDefault(); } });
              _hsl.addEventListener('mouseenter',function(){ st.paused=true; st.stop(); }); _hsl.addEventListener('mouseleave',function(){ st.paused=false; st.start(); });
              _hsl.addEventListener('focusin',function(){ st.paused=true; st.stop(); }); _hsl.addEventListener('focusout',function(){ st.paused=false; st.start(); });
              var _sx=null; _hsl.addEventListener('pointerdown',function(e){ _sx=e.clientX; }); _hsl.addEventListener('pointerup',function(e){ if(_sx==null) return; var dx=e.clientX-_sx; _sx=null; if(Math.abs(dx)>40){ if(dx<0) st.go(st.i+1); else st.go(st.i-1); st.start(); } });
            }
          }
        } else { if(_hsl&&_hsl.__t){ clearInterval(_hsl.__t); _hsl.__t=null; } }
        hsNode.style.display=(HS.on===false)?'none':'';
      }
      var PF=SEC.proofStream||{}; var pfNode=document.querySelector('[data-sec="proofStream"]');
      if(pfNode){
        var _pe=pfNode.querySelector('.eyebrow'); if(_pe) _pe.textContent=(PF.eyebrow!=null?PF.eyebrow:'Proof Stream');
        var _ph2=pfNode.querySelector('h2'); if(_ph2) _ph2.textContent=(PF.heading!=null?PF.heading:"Proof we're working, every day");
        var _pi=pfNode.querySelector('.section-head p'); if(_pi){ var _piv=(PF.intro!=null?PF.intro:'Real jobs, real reviews, real results \u2014 straight from the team.'); _pi.textContent=_piv; _pi.style.display=_piv?'':'none'; }
        var _S='\u2605\u2605\u2605\u2605\u2605';
        var _pd=[{type:'job',title:'Blocked drain cleared',location:'Belconnen, ACT',time:'2 hours ago',text:'Cleared a full blockage and camera-checked the line before leaving.',ctaText:'Book the same fix',ctaAction:'quote'},{type:'review',rating:_S,text:'Fast, fair and tidy \u2014 sorted our burst pipe the same day we called.',who:'Sarah \u2014 Gungahlin',time:'Yesterday',ctaText:'Call the team',ctaAction:'call'},{type:'video',title:'Watch us clear a tree-root blockage',time:'2 days ago',ctaText:'Get a quote',ctaAction:'quote'},{type:'beforeafter',title:'Hot water system replaced',location:'Woden, ACT',time:'3 days ago',ctaText:'Get yours sorted',ctaAction:'quote'},{type:'job',title:'Roof leak found and sealed',location:'Queanbeyan',time:'Last week',text:'Tracked down the leak and sealed it \u2014 no more drips.',ctaText:'Call now',ctaAction:'call'},{type:'review',rating:_S,text:'On time, upfront price, great work. Would use again.',who:'Mark \u2014 Belconnen',time:'Last week',ctaText:'Get a quote',ctaAction:'quote'}];
        var _pit=(Array.isArray(PF.items)&&PF.items.length)?PF.items:_pd;
        var _tel='tel:'+((typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:'');
        function _pcta(t,a){ if(!t||!String(t).trim()||a==='none') return ''; if(a==='call') return '<span class="ps-cta"><a class="btn btn-call ps-cta-call" href="'+esc(_tel)+'">'+esc(t)+'</a></span>'; return '<span class="ps-cta"><a class="btn btn-quote" href="#quote">'+esc(t)+'</a></span>'; }
        function _pmeta(it){ var a=[]; if(it.location&&String(it.location).trim()) a.push(esc(it.location)); if(it.time&&String(it.time).trim()) a.push(esc(it.time)); return a.length?'<div class="ps-meta">'+a.join(' \u00b7 ')+'</div>':''; }
        function _pimg(u,lbl){ u=(u!=null?String(u).trim():''); return u?'<img class="ps-img" src="'+esc(u)+'" alt="'+esc(lbl||'')+'" loading="lazy">':'<div class="ps-ph">'+esc(lbl||'Photo')+'</div>'; }
        var _pg=pfNode.querySelector('.ps-feed');
        if(_pg){ _pg.innerHTML=_pit.filter(function(it){return it&&it.on!==false;}).map(function(it){
          var ty=it.type||'job'; var cta=_pcta(it.ctaText,it.ctaAction); var meta=_pmeta(it);
          if(ty==='review'){ return '<article class="ps-card ps-type-review"><div class="ps-body">'+(it.rating&&String(it.rating).trim()?'<div class="ps-stars">'+esc(it.rating)+'</div>':'')+(it.text?'<p class="ps-quote">\u201C'+esc(it.text)+'\u201D</p>':'')+(it.who?'<div class="ps-meta">'+esc(it.who)+(it.time?' \u00b7 '+esc(it.time):'')+'</div>':meta)+cta+'</div></article>'; }
          if(ty==='video'){ var _vu=(it.videoUrl!=null?String(it.videoUrl).trim():''); var thumb='<div class="ps-media ps-video">'+_pimg(it.image,'Video')+'<span class="ps-play">\u25B6</span></div>'; if(_vu) thumb='<a class="ps-media ps-video" href="'+esc(_vu)+'" target="_blank" rel="noopener">'+_pimg(it.image,'Video')+'<span class="ps-play">\u25B6</span></a>'; return '<article class="ps-card ps-type-video">'+thumb+'<div class="ps-body"><span class="ps-pill">\u25B6 Video</span>'+(it.title?'<h3 class="ps-title">'+esc(it.title)+'</h3>':'')+meta+cta+'</div></article>'; }
          if(ty==='beforeafter'){ return '<article class="ps-card ps-type-ba"><div class="ps-barow"><div class="ps-bahalf">'+_pimg(it.image,'Before')+'<span>Before</span></div><div class="ps-bahalf">'+_pimg(it.afterImage,'After')+'<span>After</span></div></div><div class="ps-body"><span class="ps-pill">Before / After</span>'+(it.title?'<h3 class="ps-title">'+esc(it.title)+'</h3>':'')+meta+(it.text?'<p class="ps-text">'+esc(it.text)+'</p>':'')+cta+'</div></article>'; }
          var _hasImg=(it.image&&String(it.image).trim()); var media=_hasImg?'<div class="ps-media">'+_pimg(it.image,it.title)+'</div>':''; return '<article class="ps-card ps-type-job">'+media+'<div class="ps-body"><span class="ps-pill">\u2713 '+(ty==='photo'?'Photo':'Completed job')+'</span>'+(it.title?'<h3 class="ps-title">'+esc(it.title)+'</h3>':'')+meta+(it.text?'<p class="ps-text">'+esc(it.text)+'</p>':'')+cta+'</div></article>';
        }).join('');
          var _pc=_pg.querySelectorAll('.ps-cta-call'); for(var _pci=0;_pci<_pc.length;_pci++){ (function(b){ b.addEventListener('click',function(){ try{ trackEvent('call_click',{location:'proofStream'}); }catch(_e){} }); })(_pc[_pci]); } }
        pfNode.style.display=(PF.on===false)?'none':'';
      }
      var SP=SEC.splitHero||{}; var spNode=document.querySelector('[data-sec="splitHero"]');
      if(spNode){
        var _spe=spNode.querySelector('.sph-eyebrow'); if(_spe) _spe.textContent=(SP.eyebrow!=null?SP.eyebrow:'Active across the ACT today');
        var _sph=spNode.querySelector('.sph-h'); if(_sph){ var _spheJoin=esc(SP.heading!=null?SP.heading:"Canberra's most active drain cleaning team"); var _sphl=(SP.highlightText!=null?String(SP.highlightText).trim():''); if(_sphl){ var _re=new RegExp('('+_sphl.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','i'); _spheJoin=_spheJoin.replace(_re,'<span class="hl">$1</span>'); } _sph.innerHTML=_spheJoin; }
        var _sps=spNode.querySelector('.sph-sub'); if(_sps){ var _spsv=(SP.subText!=null?SP.subText:'Real jobs, all day, every day.'); _sps.textContent=_spsv; _sps.style.display=_spsv?'':'none'; }
        var _stel='tel:'+((typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:'');
        function _spcta(t,a){ if(!t||!String(t).trim()||a==='none') return ''; if(a==='call') return '<a class="btn btn-call sph-cta-call" href="'+esc(_stel)+'">'+esc(t)+'</a>'; if(a==='quote') return '<a class="btn btn-quote" href="#quote">'+esc(t)+'</a>'; return ''; }
        var _spc=spNode.querySelector('.sph-cta'); if(_spc){ _spc.innerHTML=_spcta(SP.primaryCtaText!=null?SP.primaryCtaText:'Call Now',SP.primaryCtaAction||'call')+_spcta(SP.secondaryCtaText!=null?SP.secondaryCtaText:'Get A Fast Quote',SP.secondaryCtaAction||'quote'); var _spcl=_spc.querySelectorAll('.sph-cta-call'); for(var _x=0;_x<_spcl.length;_x++){ (function(b){ b.addEventListener('click',function(){ try{ trackEvent('call_click',{location:'splitHero'}); }catch(_e){} }); })(_spcl[_x]); } }
        var _spfd=[{text:'Drain cleared in Belconnen',time:'2 hours ago'},{text:'Burst pipe repaired in Gungahlin',time:'Yesterday'},{text:'New hot water system installed',time:'3 days ago'},{text:'Emergency callout in Woden',time:'Last week'}];
        var _spfit=(Array.isArray(SP.feed)&&SP.feed.length)?SP.feed:_spfd;
        var _spw=spNode.querySelector('.sph-wall'); if(_spw){ _spw.innerHTML=_spfit.filter(function(it){return it&&it.on!==false&&((it.text&&String(it.text).trim())||(it.time&&String(it.time).trim()));}).map(function(it,ix){ return '<div class="sph-note" style="animation-delay:'+(ix*0.12).toFixed(2)+'s"><span class="sph-tick">\u2713</span><div><div class="sph-note-t">'+esc(it.text||'')+'</div>'+(it.time?'<div class="sph-note-time">'+esc(it.time)+'</div>':'')+'</div></div>'; }).join(''); }
        spNode.style.display=(SP.on===false)?'none':'';
      }
      var AC=SEC.activityCounter||{}; var acNode=document.querySelector('[data-sec="activityCounter"]');
      if(acNode){
        var _ace=acNode.querySelector('.eyebrow'); if(_ace) _ace.textContent=(AC.eyebrow!=null?AC.eyebrow:"Today's activity");
        var _ach=acNode.querySelector('h2'); if(_ach) _ach.textContent=(AC.heading!=null?AC.heading:"We don't slow down");
        var _aci=acNode.querySelector('.section-head p'); if(_aci){ var _aciv=(AC.intro!=null?AC.intro:''); _aci.textContent=_aciv; _aci.style.display=_aciv?'':'none'; }
        var _acd=[{icon:'wrench',value:'7',label:'Jobs completed today'},{icon:'phone',value:'24',label:'Calls answered this week'},{icon:'smile',value:'387',label:'Happy customers this year'},{icon:'star',value:'4.9',label:'Google Rating'}];
        var _acit=(Array.isArray(AC.stats)&&AC.stats.length)?AC.stats:_acd;
        var _acg=acNode.querySelector('.ac-grid');
        if(_acg){ _acg.innerHTML=_acit.filter(function(it){return it&&it.on!==false&&((it.value!=null&&String(it.value).trim())||(it.label!=null&&String(it.label).trim()));}).map(function(it){ var _acic=(it.icon&&window.LP_ICONS&&window.LP_ICONS[it.icon])?('<span class="ac-ic" aria-hidden="true"><svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+window.LP_ICONS[it.icon]+'</svg></span>'):''; return '<div class="ac-stat"><div class="ac-value-row">'+_acic+'<div class="ac-value" data-raw="'+esc(String(it.value!=null?it.value:''))+'">'+esc(String(it.value!=null?it.value:''))+'</div></div><div class="ac-label">'+esc(it.label||'')+'</div></div>'; }).join('');
          if(acNode.__obs){ try{ acNode.__obs.disconnect(); }catch(_e){} acNode.__obs=null; }
          function _acrun(el){ var raw=el.getAttribute('data-raw')||''; var m=String(raw).match(/^(\D*)([0-9][0-9.,]*)(.*)$/); if(!m){ el.textContent=raw; return; } var pre=m[1],num=m[2],suf=m[3]; var hasC=num.indexOf(',')>=0; var dec=(num.split('.')[1]||'').length; var tgt=parseFloat(num.replace(/,/g,'')); if(isNaN(tgt)){ el.textContent=raw; return; } var fmt=function(n){ var s=hasC?n.toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec}):n.toFixed(dec); return pre+s+suf; }; var dur=1100, t0=null; function step(ts){ if(t0==null) t0=ts; var p=Math.min(1,(ts-t0)/dur); var e=1-Math.pow(1-p,3); el.textContent=fmt(tgt*e); if(p<1) requestAnimationFrame(step); else el.textContent=fmt(tgt); } el.textContent=fmt(0); requestAnimationFrame(step); }
          var _acv=_acg.querySelectorAll('.ac-value');
          if(__lay==='social-proof-feed' && 'IntersectionObserver' in window){ var _o=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ _acrun(en.target); _o.unobserve(en.target); } }); },{threshold:.4}); acNode.__obs=_o; for(var _ai=0;_ai<_acv.length;_ai++) _o.observe(_acv[_ai]); }
        }
        acNode.style.display=(AC.on===false)?'none':'';
      }
      var CW=SEC.crew||{}; var cwNode=document.querySelector('[data-sec="crew"]');
      if(cwNode){
        function _cwHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        function _cwRgba(hex,op){ hex=_cwHex(hex); if(!hex) return ''; var r=parseInt(hex.slice(1,3),16),g=parseInt(hex.slice(3,5),16),b=parseInt(hex.slice(5,7),16); return 'rgba('+r+','+g+','+b+','+op+')'; }
        function _cwSet(name,val){ if(val) cwNode.style.setProperty(name,val); else cwNode.style.removeProperty(name); }
        var _cwe=cwNode.querySelector('.eyebrow'); if(_cwe){ _cwe.textContent=(CW.eyebrow!=null?CW.eyebrow:'Our team'); }
        var _cwh=cwNode.querySelector('h2'); if(_cwh) _cwh.textContent=(CW.heading!=null?CW.heading:'Meet The Team');
        var _cwi=cwNode.querySelector('.section-head p'); if(_cwi){ var _cwiv=(CW.intro!=null?CW.intro:''); _cwi.textContent=_cwiv; _cwi.style.display=_cwiv?'':'none'; }
        var _bg=_cwHex(CW.cardBg); var _op=CW.bgOpacity!=null?+CW.bgOpacity:100; if(isNaN(_op))_op=100; _op=Math.max(0,Math.min(100,_op))/100;
        _cwSet('--crew-card-bg', _bg?(_op>=1?_bg:_cwRgba(_bg,_op)):'');
        _cwSet('--crew-stroke', _cwHex(CW.stroke));
        _cwSet('--crew-eyebrow', _cwHex(CW.eyebrowColor));
        _cwSet('--crew-title', _cwHex(CW.titleColor));
        _cwSet('--crew-font', _cwHex(CW.fontColor));
        _cwSet('--crew-name', _cwHex(CW.nameColor));
        _cwSet('--crew-role', _cwHex(CW.roleColor));
        var _psz=CW.photoSize!=null?+CW.photoSize:112; if(isNaN(_psz))_psz=112; _psz=Math.max(64,Math.min(220,_psz));
        var _pzm=CW.photoZoom!=null?+CW.photoZoom:100; if(isNaN(_pzm))_pzm=100; _pzm=Math.max(100,Math.min(200,_pzm))/100;
        var _pp={center:'center',top:'center top',bottom:'center bottom',left:'left center',right:'right center'};
        var _ppos=_pp[CW.photoPos]||'center';
        cwNode.style.setProperty('--crew-photo-size',_psz+'px');
        cwNode.style.setProperty('--crew-photo-zoom',String(_pzm));
        cwNode.style.setProperty('--crew-photo-pos',_ppos);
        var _cwd=[{name:'Steve',role:'Owner',detail:'17 years experience'},{name:'Tom',role:'Senior Technician',detail:'Blocked drain specialist'},{name:'Matt',role:'Technician',detail:'Hot water expert'}];
        var _cwit=(Array.isArray(CW.members)&&CW.members.length)?CW.members:_cwd;
        var _split=CW.layout==='split'; var _flip=CW.splitFlip===true;
        var _cwg=cwNode.querySelector('.crew-grid');
        if(_cwg){
          _cwg.classList.toggle('crew-layout-split',_split);
          _cwg.innerHTML=_cwit.filter(function(it){return it&&it.on!==false&&((it.name&&String(it.name).trim())||(it.role&&String(it.role).trim())||(it.detail&&String(it.detail).trim()));}).map(function(it){
            var _p=(it.photo!=null?String(it.photo).trim():''); var _nm=(it.name!=null?String(it.name).trim():'');
            var _media='<div class="crew-media">'+(_p?('<img class="crew-photo" src="'+esc(_p)+'" alt="'+esc(_nm)+'" loading="lazy">'):('<div class="crew-avatar">'+esc((_nm||'?').charAt(0).toUpperCase())+'</div>'))+'</div>';
            var _body=(_nm?'<h3 class="crew-name">'+esc(_nm)+'</h3>':'')+(it.role?'<p class="crew-role">'+esc(it.role)+'</p>':'')+(it.detail?'<p class="crew-detail">'+esc(it.detail)+'</p>':'');
            if(_split) return '<div class="crew-card crew-split'+(_flip?' flip':'')+'">'+_media+'<div class="crew-body">'+_body+'</div></div>';
            return '<div class="crew-card">'+_media+_body+'</div>';
          }).join('');
        }
        cwNode.style.display=(CW.on===false)?'none':'';
      }
      ;(function(){ var CR=SEC.certifications||{}; var node=document.querySelector('[data-sec="certifications"]'); if(node&&CR.on!==false){ var host=node.querySelector('.cert-grid'); if(host){ var its=(CR.items||[]).filter(function(x){return x&&x.on!==false;}); host.innerHTML=its.map(function(x){ var img=(x.image!=null?String(x.image).trim():''); var logo=''; if(img){ logo='<img class="cert-logo" src="'+esc(img)+'" alt="'+esc(x.name||'')+'" loading="lazy">'; } else { var nm=String(x.name||'C').trim(); var initials=nm.split(/\s+/).filter(Boolean).slice(0,2).map(function(w){return w.charAt(0).toUpperCase();}).join('')||'C'; logo='<div class="cert-ph" aria-hidden="true">'+esc(initials)+'</div>'; } var meta=''; if(x.number) meta+='<span>No. '+esc(x.number)+'</span>'; if(x.expiry) meta+='<span>Exp '+esc(x.expiry)+'</span>'; return '<div class="cert-card">'+logo+(x.name?'<div class="cert-name">'+esc(x.name)+'</div>':'')+(x.body?'<div class="cert-body">'+esc(x.body)+'</div>':'')+(meta?'<div class="cert-meta">'+meta+'</div>':'')+'</div>'; }).join(''); if(!its.length) node.style.display='none'; } } })();
      ;(function(){ var SM=SEC.serviceAreaMap||{}; var node=document.querySelector('[data-sec="serviceAreaMap"]'); if(!node) return;
        if(SM.on===false){ node.style.display='none'; return; }
        var areas=(SEC.serviceAreas&&Array.isArray(SEC.serviceAreas.areas))?SEC.serviceAreas.areas:[];
        areas=areas.filter(function(a){return a&&a.on!==false&&a.name&&String(a.name).trim();});
        var host=node.querySelector('.sam-wrap'); if(!host){ return; }
        if(!areas.length){ node.style.display='none'; return; }
        node.style.display='';
        var DIST={gungahlin:{x:215,y:72,label:'Gungahlin'},belconnen:{x:108,y:152,label:'Belconnen'},north:{x:212,y:168,label:'North Canberra'},molonglo:{x:132,y:238,label:'Molonglo'},weston:{x:104,y:288,label:'Weston Creek'},south:{x:238,y:232,label:'South Canberra'},woden:{x:172,y:300,label:'Woden'},queanbeyan:{x:324,y:244,label:'Queanbeyan'},tuggeranong:{x:158,y:392,label:'Tuggeranong'}};
        var ALIAS={'woden valley':'woden','molonglo valley':'molonglo','weston creek':'weston','north canberra':'north','south canberra':'south','inner north':'north','inner south':'south',city:'north',civic:'north',acton:'north',braddon:'north',turner:'north',reid:'north',campbell:'north',ainslie:'north',lyneham:'north',oconnor:'north',"o'connor":'north',dickson:'north',downer:'north',watson:'north',hackett:'north',kingston:'south',manuka:'south',barton:'south',forrest:'south',griffith:'south',narrabundah:'south',deakin:'south',yarralumla:'south',parkes:'south','red hill':'south',redhill:'south',bruce:'belconnen',kaleen:'belconnen',giralang:'belconnen',evatt:'belconnen',mckellar:'belconnen',florey:'belconnen',page:'belconnen',scullin:'belconnen',hawker:'belconnen',weetangera:'belconnen',macquarie:'belconnen',aranda:'belconnen',cook:'belconnen',charnwood:'belconnen',holt:'belconnen',latham:'belconnen',macgregor:'belconnen',dunlop:'belconnen',fraser:'belconnen',flynn:'belconnen',melba:'belconnen',spence:'belconnen',higgins:'belconnen',harrison:'gungahlin',franklin:'gungahlin',palmerston:'gungahlin',ngunnawal:'gungahlin',nicholls:'gungahlin',casey:'gungahlin',crace:'gungahlin',bonner:'gungahlin',forde:'gungahlin',amaroo:'gungahlin',moncrieff:'gungahlin',throsby:'gungahlin',taylor:'gungahlin',jacka:'gungahlin',mitchell:'gungahlin',hall:'gungahlin',phillip:'woden',curtin:'woden',lyons:'woden',mawson:'woden',pearce:'woden',torrens:'woden',chifley:'woden',garran:'woden',hughes:'woden',farrer:'woden',isaacs:'woden',weston:'weston',holder:'weston',duffy:'weston',chapman:'weston',fisher:'weston',waramanga:'weston',stirling:'weston',rivett:'weston',coombs:'molonglo',wright:'molonglo',whitlam:'molonglo','denman prospect':'molonglo',denman:'molonglo',kambah:'tuggeranong',wanniassa:'tuggeranong',greenway:'tuggeranong',calwell:'tuggeranong',conder:'tuggeranong',banks:'tuggeranong',gowrie:'tuggeranong',monash:'tuggeranong',oxley:'tuggeranong',gilmore:'tuggeranong',chisholm:'tuggeranong',richardson:'tuggeranong',theodore:'tuggeranong','isabella plains':'tuggeranong',bonython:'tuggeranong',gordon:'tuggeranong',macarthur:'tuggeranong',fadden:'tuggeranong',jerrabomberra:'queanbeyan',googong:'queanbeyan'};
        Object.keys(DIST).forEach(function(k){ ALIAS[DIST[k].label.toLowerCase()]=k; });
        function norm(s){return String(s||'').toLowerCase().replace(/\s+/g,' ').trim();}
        var covered={}, extras=[];
        areas.forEach(function(a){ var key=ALIAS[norm(a.name)]; if(key){ covered[key]=true; } else { extras.push(String(a.name).trim()); } });
        var W=380,H=462;
        var s='<svg class="sam-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Service area map of the ACT" xmlns="http://www.w3.org/2000/svg">';
        s+='<path class="sam-land" d="M158,48 L300,118 L252,432 L100,356 Z"/>';
        s+='<path class="sam-lake" d="M112,206 Q172,184 230,210 T326,202" fill="none"/>';
        s+='<text class="sam-nsw" x="344" y="296" text-anchor="middle">NSW</text>';
        Object.keys(DIST).forEach(function(k){ var dd=DIST[k]; if(covered[k]){
            s+='<g class="sam-pin on"><circle class="sam-halo" cx="'+dd.x+'" cy="'+dd.y+'" r="12"/><circle class="sam-dot-on" cx="'+dd.x+'" cy="'+dd.y+'" r="6.5"/><circle class="sam-dot-in" cx="'+dd.x+'" cy="'+dd.y+'" r="2.4"/><text class="sam-lbl on" x="'+dd.x+'" y="'+(dd.y+23)+'" text-anchor="middle">'+esc(dd.label)+'</text></g>';
          } else {
            s+='<g class="sam-pin"><circle class="sam-dot-off" cx="'+dd.x+'" cy="'+dd.y+'" r="3.2"/><text class="sam-lbl off" x="'+dd.x+'" y="'+(dd.y+15)+'" text-anchor="middle">'+esc(dd.label)+'</text></g>';
          } });
        s+='</svg>';
        var cov=Object.keys(covered).length;
        var legend='<div class="sam-legend"><span class="sam-key"><span class="sam-key-dot"></span>Areas we cover</span>'+(cov?('<span class="sam-count">'+cov+' '+(cov===1?'district':'districts')+'</span>'):'')+'</div>';
        var ex=extras.length?('<div class="sam-extra"><span class="sam-extra-lbl">Also servicing:</span> '+extras.map(function(x){return esc(x);}).join(', ')+'</div>'):'';
        host.innerHTML='<div class="sam-map">'+s+'</div>'+legend+ex;
      })();
      ;(function(){ var node=document.querySelector('[data-sec="emergencyAvailability"]'); if(!node) return;
        var EA=SEC.emergencyAvailability||{}; if(EA.on!==true){ node.style.display='none'; return; } node.style.display='';
        window.__EA=EA;
        var _DAY=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        function _pT(t){ if(!t)return null; var m=String(t).match(/^(\d{1,2}):(\d{2})/); if(!m)return null; return parseInt(m[1],10)*60+parseInt(m[2],10); }
        function _dH(E,d){ if(d===0)return {o:_pT(E.sunOpen),c:_pT(E.sunClose)}; if(d===6)return {o:_pT(E.satOpen),c:_pT(E.satClose)}; return {o:_pT(E.weekdayOpen),c:_pT(E.weekdayClose)}; }
        function _fT(mins){ var H=Math.floor(mins/60),M=mins%60; var ap=H>=12?'pm':'am'; var hh=H%12; if(hh===0)hh=12; return hh+(M?(':'+(M<10?'0':'')+M):'')+ap; }
        function _evalEA(E){ if((E.mode||'schedule')==='manual'){ return {avail:E.available!==false}; }
          var now=new Date(), d=now.getDay(), cur=now.getHours()*60+now.getMinutes(), t=_dH(E,d);
          if(t.o!=null&&t.c!=null&&cur>=t.o&&cur<t.c) return {avail:true};
          for(var i=0;i<8;i++){ var dd=(d+i)%7, hh=_dH(E,dd); if(hh.o!=null&&hh.c!=null){ if(i===0){ if(cur<hh.o) return {avail:false,next:'today '+_fT(hh.o)}; } else { return {avail:false,next:(i===1?'tomorrow':_DAY[dd])+' '+_fT(hh.o)}; } } }
          return {avail:false}; }
        window.__eaDraw=function(){ var E=window.__EA||{}; var host=node.querySelector('.ea-wrap'); if(!host) return; var st=_evalEA(E);
          var head=(E.heading?'<h3 class="ea-head">'+esc(E.heading)+'</h3>':'')+(E.intro?'<p class="ea-intro">'+esc(E.intro)+'</p>':'');
          var label=st.avail?(E.availableLabel||'Available now'):(E.afterHoursLabel||'After hours');
          var sub=st.avail?(E.responseText||''):(((E.afterHoursText||'')+(st.next?(' Opens '+st.next+'.'):'')).trim());
          var emerg=(!st.avail&&E.emergencyText)?('<p class="ea-emerg">'+esc(E.emergencyText)+'</p>'):'';
          var ca=(E.cta&&E.cta.action)||'call'; var ctx=(E.cta&&E.cta.text)?E.cta.text:(st.avail?'Call now':'Leave a message'); var cta='';
          if(ca!=='none'){ if(ca==='call'){ var ph=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:''; if(ph) cta='<a class="ea-cta ea-call" href="tel:'+esc(ph)+'">'+esc(ctx)+'</a>'; } else { cta='<a class="ea-cta" href="#quote">'+esc(ctx)+'</a>'; } }
          host.innerHTML=head+'<div class="ea-band '+(st.avail?'is-live':'is-off')+'"><span class="ea-dot '+(st.avail?'live':'off')+'"></span><div class="ea-text"><span class="ea-label">'+esc(label)+'</span>'+(sub?'<span class="ea-sub">'+esc(sub)+'</span>':'')+'</div>'+cta+'</div>'+emerg;
        };
        window.__eaDraw();
        if(!window.__eaTimer){ window.__eaTimer=true; setInterval(function(){ if(window.__eaDraw) window.__eaDraw(); },60000);
          document.addEventListener('click',function(ev){ var t=ev.target; if(t&&t.closest&&t.closest('.ea-call')){ try{trackEvent('call_click',{location:'availability'});}catch(_e){} } }); }
      })();
      ;(function(){ var FN=SEC.finance||{}; var node=document.querySelector('[data-sec="finance"]'); if(node&&FN.on!==true){ node.style.display='none'; return; } if(node){ node.style.display=''; var card=node.querySelector('.fin-card'); if(card){ var amt=(FN.amount!=null?String(FN.amount).trim():''); var per=(FN.period!=null&&String(FN.period).trim())?String(FN.period).trim():'week'; var big=amt?('<div class="fin-amount-row"><span class="fin-from">From</span><span class="fin-amount">'+esc(amt.charAt(0)==='$'?amt:('$'+amt))+'</span><span class="fin-per">per '+esc(per)+'</span></div>'):''; var desc=FN.description?'<p class="fin-desc">'+esc(FN.description)+'</p>':''; var disc=FN.disclaimer?'<p class="fin-disc">'+esc(FN.disclaimer)+'</p>':''; var ca=(FN.cta&&FN.cta.action)||'quote'; var ctx=(FN.cta&&FN.cta.text)?FN.cta.text:'Ask about finance'; var cta=''; if(ca!=='none'){ if(ca==='call'){ var ph=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:''; if(ph) cta='<a class="fin-cta fin-call" href="tel:'+esc(ph)+'">'+esc(ctx)+'</a>'; } else { cta='<a class="fin-cta" href="#quote">'+esc(ctx)+'</a>'; } } card.innerHTML=big+desc+disc+cta; } } if(!window.__finBound){ window.__finBound=true; document.addEventListener('click',function(ev){ var t=ev.target; if(t&&t.closest&&t.closest('.fin-call')){ try{trackEvent('call_click',{location:'finance'});}catch(_e){} } }); } })();
      ;(function(){ var EB=SEC.estimateBuilder||{}; var node=document.querySelector('[data-sec="estimateBuilder"]'); if(!node) return;
        if(EB.on!==true){ node.style.display='none'; return; } node.style.display='';
        var _eh=node.querySelector('.section-head .eyebrow'); if(_eh) _eh.textContent=(EB.eyebrow||'');
        var _hh=node.querySelector('.section-head h2'); if(_hh) _hh.textContent=(EB.heading||'');
        var _pp=node.querySelector('.section-head p'); if(_pp){ var _pv=(EB.intro||''); _pp.textContent=_pv; _pp.style.display=_pv?'':'none'; }
        var cur=(EB.currency&&String(EB.currency).trim())?String(EB.currency).trim():'$';
        var rows=(Array.isArray(EB.options)?EB.options:[]).filter(function(o){return o&&o.on!==false&&((o.step&&String(o.step).trim())||(o.label&&String(o.label).trim()));});
        var order=[], map={};
        rows.forEach(function(o){ var q=(o.step!=null?String(o.step).trim():'')||'Options'; if(!map[q]){ map[q]={q:q,opts:[]}; order.push(map[q]); } map[q].opts.push({label:(o.label!=null?String(o.label):''),min:(parseFloat(o.min)||0),max:(parseFloat(o.max)||0)}); });
        var steps=order.filter(function(s){return s.opts.length;});
        window.__EB={steps:steps,sel:[],i:0,cur:cur,disc:(EB.disclaimer||''),cta:(EB.ctaText||'Get my exact quote')};
        window.__ebFmt=function(n){ n=Math.round(n); return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,','); };
        window.__ebDraw=function(){ var E=window.__EB; var shell=node.querySelector('.eb-shell'); if(!E||!shell) return; var n=E.steps.length;
          if(!n){ shell.innerHTML='<p class="eb-empty">Add some questions and options to build your estimate.</p>'; return; }
          if(E.i>=n){ var lo=0,hi=0; for(var s=0;s<n;s++){ var oi=E.sel[s]; if(oi==null)continue; var o=E.steps[s].opts[oi]; lo+=o.min; hi+=o.max; } shell.innerHTML='<div class="eb-result"><div class="eb-range-cap">Your estimated range</div><div class="eb-range">'+E.cur+window.__ebFmt(lo)+(hi>lo?(' \u2013 '+E.cur+window.__ebFmt(hi)):'')+'</div>'+(E.disc?'<p class="eb-disc">'+esc(E.disc)+'</p>':'')+'<div class="eb-result-nav"><button type="button" class="eb-cta">'+esc(E.cta)+'</button><button type="button" class="eb-restart">Start over</button></div></div>'; return; }
          var st=E.steps[E.i]; var pct=Math.round((E.i/n)*100);
          var opts=st.opts.map(function(o,k){ var sel=(E.sel[E.i]===k)?' is-sel':''; var pr=(o.min||o.max)?('<span class="eb-opt-price">'+E.cur+window.__ebFmt(o.min)+(o.max>o.min?('\u2013'+E.cur+window.__ebFmt(o.max)):'')+'</span>'):''; return '<button type="button" class="eb-opt'+sel+'" data-step="'+E.i+'" data-opt="'+k+'"><span class="eb-opt-label">'+esc(o.label)+'</span>'+pr+'</button>'; }).join('');
          shell.innerHTML='<div class="eb-prog"><div class="eb-prog-track"><span style="width:'+pct+'%"></span></div><span class="eb-prog-txt">Step '+(E.i+1)+' of '+n+'</span></div><h3 class="eb-q">'+esc(st.q)+'</h3><div class="eb-opts">'+opts+'</div>'+((E.i>0)?'<div class="eb-nav"><button type="button" class="eb-back">\u2039 Back</button></div>':'');
        };
        window.__ebDraw();
        if(!window.__ebBound){ window.__ebBound=true; document.addEventListener('click',function(ev){ var t=ev.target; if(!t||!t.closest) return; var E=window.__EB; if(!E) return;
          var op=t.closest('.eb-opt'); if(op){ var s=parseInt(op.getAttribute('data-step'),10), k=parseInt(op.getAttribute('data-opt'),10); if(!isNaN(s)&&!isNaN(k)){ E.sel[s]=k; E.i=(s+1<E.steps.length)?(s+1):E.steps.length; window.__ebDraw(); } return; }
          if(t.closest('.eb-back')){ E.i=Math.max(0,E.i-1); window.__ebDraw(); return; }
          if(t.closest('.eb-restart')){ E.sel=[]; E.i=0; window.__ebDraw(); return; }
          if(t.closest('.eb-cta')){ var lo=0,hi=0,parts=[]; for(var s2=0;s2<E.steps.length;s2++){ var oi=E.sel[s2]; if(oi==null)continue; var o=E.steps[s2].opts[oi]; lo+=o.min;hi+=o.max; parts.push(E.steps[s2].q+': '+o.label); } var sum='Estimate request \u2014 '+parts.join('; ')+' \u2014 estimated '+E.cur+window.__ebFmt(lo)+(hi>lo?('\u2013'+E.cur+window.__ebFmt(hi)):''); var dEl=document.getElementById('detail'); if(dEl){ dEl.value=sum; } try{trackEvent('estimate_complete',{low:lo,high:hi});}catch(_e){} var qq=document.getElementById('quote'); if(qq&&qq.scrollIntoView){ qq.scrollIntoView({behavior:'smooth'}); } return; }
        }); }
      })();
      ;(function(){ var OQ=SEC.onlineQuote||{}; var node=document.querySelector('[data-sec="onlineQuote"]'); if(!node) return;
        if(OQ.on!==true){ node.style.display='none'; return; } node.style.display='';
        var _eh=node.querySelector('.ey'); if(_eh){ _eh.textContent=(OQ.eyebrow||''); if(OQ.eyebrowColor&&/^#[0-9a-fA-F]{6}$/.test(OQ.eyebrowColor)) _eh.style.color=OQ.eyebrowColor; else _eh.style.color=''; }
        var _hh=node.querySelector('h2'); if(_hh){ _hh.textContent=(OQ.heading||''); if(OQ.headingColor&&/^#[0-9a-fA-F]{6}$/.test(OQ.headingColor)) _hh.style.color=OQ.headingColor; else _hh.style.color=''; }
        var _pp=node.querySelector('.intro'); if(_pp){ var _pv=(OQ.intro||''); _pp.textContent=_pv; _pp.style.display=_pv?'':'none'; if(OQ.introColor&&/^#[0-9a-fA-F]{6}$/.test(OQ.introColor)) _pp.style.color=OQ.introColor; else _pp.style.color=''; }
        if(OQ.bg&&/^#[0-9a-fA-F]{6}$/.test(OQ.bg)) node.style.background=OQ.bg; else node.style.background='';
        var _oqEl=node.querySelector('#lp-online-quote');
        if(_oqEl){
          var _slug=(C.slug||'').trim().toLowerCase();
          if(_slug) _oqEl.setAttribute('data-slug',_slug);
          if(window.LPOnlineQuoteMount) window.LPOnlineQuoteMount(_oqEl);
        }
      })();
      ;(function(){ applyOrderStorefrontCfg(C, SEC); })();
      var JF=SEC.jobsFeed||{}; var jfNode=document.querySelector('[data-sec="jobsFeed"]');
      if(jfNode){
        var _jfe=jfNode.querySelector('.eyebrow'); if(_jfe) _jfe.textContent=(JF.eyebrow!=null?JF.eyebrow:'Latest jobs');
        var _jfh=jfNode.querySelector('h2'); if(_jfh) _jfh.textContent=(JF.heading!=null?JF.heading:'Fresh off the tools');
        var _jfi=jfNode.querySelector('.section-head p'); if(_jfi){ var _jfiv=(JF.intro!=null?JF.intro:''); _jfi.textContent=_jfiv; _jfi.style.display=_jfiv?'':'none'; }
        var _jfd=[{title:'Blocked Drain',location:'Mitchell, ACT',time:'4 hours ago',result:'Cleared and camera-checked the line.'},{title:'Hot Water System',location:'Woden, ACT',time:'Yesterday',result:'Old unit out, new one installed.'},{title:'Roof Leak Repair',location:'Queanbeyan',time:'2 days ago',result:'Tracked the leak and sealed it for good.'}];
        var _jfit=(Array.isArray(JF.items)&&JF.items.length)?JF.items:_jfd;
        function _jfmeta(it){ var a=[]; if(it.location&&String(it.location).trim()) a.push(esc(it.location)); if(it.time&&String(it.time).trim()) a.push(esc(it.time)); return a.length?'<div class="jf-meta">'+a.join(' \u00b7 ')+'</div>':''; }
        var _jfg=jfNode.querySelector('.jf-grid');
        if(_jfg){ _jfg.innerHTML=_jfit.filter(function(it){return it&&it.on!==false&&((it.title&&String(it.title).trim())||(it.image&&String(it.image).trim())||(it.result&&String(it.result).trim()));}).map(function(it){ var _u=(it.image!=null?String(it.image).trim():''); var _shot=_u?('<img class="jf-img" src="'+esc(_u)+'" alt="'+esc(it.title||'')+'" loading="lazy">'):('<div class="jf-ph">Job photo</div>'); return '<div class="jf-card"><div class="jf-shot">'+_shot+'</div><div class="jf-body">'+(it.title?'<h3 class="jf-title">'+esc(it.title)+'</h3>':'')+_jfmeta(it)+(it.result?'<p class="jf-result">'+esc(it.result)+'</p>':'')+'</div></div>'; }).join(''); }
        jfNode.style.display=(JF.on===false)?'none':'';
      }
      var BF=SEC.beforeAfterFeed||{}; var bfNode=document.querySelector('[data-sec="beforeAfterFeed"]');
      if(bfNode){
        var _bfe=bfNode.querySelector('.eyebrow'); if(_bfe) _bfe.textContent=(BF.eyebrow!=null?BF.eyebrow:'Before & after');
        var _bfh=bfNode.querySelector('h2'); if(_bfh) _bfh.textContent=(BF.heading!=null?BF.heading:'See the difference');
        var _bfi=bfNode.querySelector('.section-head p'); if(_bfi){ var _bfiv=(BF.intro!=null?BF.intro:''); _bfi.textContent=_bfiv; _bfi.style.display=_bfiv?'':'none'; }
        var _bfd=[{title:'Driveway pressure clean',location:'Belconnen, ACT',time:'Last week',caption:'Years of grime gone in an afternoon.'},{title:'Bathroom renovation',location:'Kingston, ACT',time:'2 weeks ago',caption:'Full strip-out to a clean, modern finish.'},{title:'Blocked gutter cleared',location:'Gungahlin, ACT',time:'3 weeks ago',caption:'From overflowing to free-flowing.'}];
        var _bfit=(Array.isArray(BF.items)&&BF.items.length)?BF.items:_bfd;
        function _bfmeta(it){ var a=[]; if(it.location&&String(it.location).trim()) a.push(esc(it.location)); if(it.time&&String(it.time).trim()) a.push(esc(it.time)); return a.length?'<div class="baf-meta">'+a.join(' \u00b7 ')+'</div>':''; }
        function _bfpan(u,lbl){ u=(u!=null?String(u).trim():''); return '<div class="baf-shot">'+(u?('<img class="baf-img" src="'+esc(u)+'" alt="'+esc(lbl)+'" loading="lazy">'):('<div class="baf-ph">'+lbl+' image</div>'))+'<span>'+lbl+'</span></div>'; }
        var _bfg=bfNode.querySelector('.baf-grid');
        if(_bfg){ _bfg.innerHTML=_bfit.filter(function(it){return it&&it.on!==false;}).map(function(it){ return '<div class="baf-card"><div class="baf-pair">'+_bfpan(it.beforeImage,'Before')+_bfpan(it.afterImage,'After')+'</div><div class="baf-body">'+(it.title?'<h3 class="baf-title">'+esc(it.title)+'</h3>':'')+_bfmeta(it)+(it.caption?'<p class="baf-cap">'+esc(it.caption)+'</p>':'')+'</div></div>'; }).join(''); }
        bfNode.style.display=(BF.on===false)?'none':'';
      }
      var VR=SEC.videoReels||{}; var vrNode=document.querySelector('[data-sec="videoReels"]');
      if(vrNode){
        var _vre=vrNode.querySelector('.eyebrow'); if(_vre) _vre.textContent=(VR.eyebrow!=null?VR.eyebrow:'Watch');
        var _vrh=vrNode.querySelector('h2'); if(_vrh) _vrh.textContent=(VR.heading!=null?VR.heading:'Reels from the job');
        var _vri=vrNode.querySelector('.section-head p'); if(_vri){ var _vriv=(VR.intro!=null?VR.intro:''); _vri.textContent=_vriv; _vri.style.display=_vriv?'':'none'; }
        var _vrd=[{title:'Inside a full bathroom reno',tag:'0:42',thumbnail:'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=900&h=1600&fit=crop&q=80'},{title:'How we clear a blocked drain',tag:'0:28',thumbnail:'https://images.unsplash.com/photo-1504328345606-18bbc8c9d7d1?w=900&h=1600&fit=crop&q=80'},{title:'Hot water swap in under an hour',tag:'0:35',thumbnail:'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=900&h=1600&fit=crop&q=80'}];
        var _vrit=(Array.isArray(VR.reels)&&VR.reels.length)?VR.reels:_vrd;
        var _vrg=vrNode.querySelector('.vr-row');
        if(_vrg){ _vrg.innerHTML=_vrit.filter(function(it){return it&&it.on!==false&&((it.title&&String(it.title).trim())||(it.thumbnail&&String(it.thumbnail).trim())||(it.videoUrl&&String(it.videoUrl).trim()));}).map(function(it){ var _t=(it.thumbnail!=null?String(it.thumbnail).trim():''); var _v=(it.videoUrl!=null?String(it.videoUrl).trim():''); var _media=_t?('<img class="vr-img" src="'+esc(_t)+'" alt="'+esc(it.title||'')+'" loading="lazy">'):('<div class="vr-ph">Video</div>'); var _inner=_media+'<div class="vr-ov"></div>'+(it.tag&&String(it.tag).trim()?'<span class="vr-tag">'+esc(it.tag)+'</span>':'')+'<div class="vr-play"></div>'+(it.title?'<div class="vr-cap">'+esc(it.title)+'</div>':''); return _v?('<a class="vr-card" href="'+esc(_v)+'" target="_blank" rel="noopener noreferrer">'+_inner+'</a>'):('<div class="vr-card">'+_inner+'</div>'); }).join(''); }
        vrNode.style.display=(VR.on===false)?'none':'';
      }
      var AT=SEC.activityTimeline||{}; var atNode=document.querySelector('[data-sec="activityTimeline"]');
      if(atNode){
        var _ate=atNode.querySelector('.eyebrow'); if(_ate) _ate.textContent=(AT.eyebrow!=null?AT.eyebrow:'Live');
        var _ath=atNode.querySelector('h2'); if(_ath) _ath.textContent=(AT.heading!=null?AT.heading:'What we\u2019re working on');
        var _ati=atNode.querySelector('.section-head p'); if(_ati){ var _ativ=(AT.intro!=null?AT.intro:''); _ati.textContent=_ativ; _ati.style.display=_ativ?'':'none'; }
        var _atSt={active:'On the job',completed:'Completed',enroute:'On the way',booked:'Booked'};
        var _atd=[{time:'7:40am',task:'Hot water system replacement',location:'Woden, ACT',status:'completed'},{time:'9:15am',task:'Blocked drain cleared',location:'Mitchell, ACT',status:'completed'},{time:'11:30am',task:'Burst pipe repair',location:'Belconnen, ACT',status:'active'},{time:'1:00pm',task:'Roof leak inspection',location:'Gungahlin, ACT',status:'booked'}];
        var _atit=(Array.isArray(AT.events)&&AT.events.length)?AT.events:_atd;
        var _atl=atNode.querySelector('.at-list');
        if(_atl){ _atl.innerHTML=_atit.filter(function(ev){return ev&&ev.on!==false&&((ev.task&&String(ev.task).trim())||(ev.time&&String(ev.time).trim()));}).map(function(ev){ var _st=(ev.status!=null?String(ev.status).trim():''); var _lbl=_atSt[_st]||''; var _row2=''; if(ev.location&&String(ev.location).trim()) _row2+='<span class="at-meta">'+esc(ev.location)+'</span>'; if(_lbl) _row2+='<span class="at-pill" data-status="'+esc(_st)+'">'+esc(_lbl)+'</span>'; return '<div class="at-row"><div class="at-time">'+esc(ev.time||'')+'</div><div class="at-rail"><span class="at-dot" data-status="'+esc(_st)+'"></span></div><div class="at-body"><div class="at-task">'+esc(ev.task||'')+'</div>'+(_row2?'<div class="at-row2">'+_row2+'</div>':'')+'</div></div>'; }).join(''); }
        atNode.style.display=(AT.on===false)?'none':'';
      }
      var CR=SEC.customerReactions||{}; var crNode=document.querySelector('[data-sec="customerReactions"]');
      if(crNode){
        var _cre=crNode.querySelector('.eyebrow'); if(_cre) _cre.textContent=(CR.eyebrow!=null?CR.eyebrow:'In their words');
        var _crh=crNode.querySelector('h2'); if(_crh) _crh.textContent=(CR.heading!=null?CR.heading:'What customers are saying');
        var _cri=crNode.querySelector('.section-head p'); if(_cri){ var _criv=(CR.intro!=null?CR.intro:''); _cri.textContent=_criv; _cri.style.display=_criv?'':'none'; }
        var _crBrand={google:'Google review',facebook:'Facebook',sms:'SMS',messenger:'Messenger',image:'Photo'};
        function _crStars(n){ n=parseInt(n,10); if(isNaN(n)||n<1)n=5; if(n>5)n=5; var s=''; for(var i=0;i<5;i++) s+=(i<n?'\u2605':'\u2606'); return s; }
        function _crAva(nm){ return '<div class="cr-ava">'+esc((String(nm||'?').trim()||'?').charAt(0).toUpperCase())+'</div>'; }
        function _crCard(it){ var sty=(it.style!=null?String(it.style).trim():'')||'google'; var nm=(it.name!=null?String(it.name).trim():'')||'Customer'; var msg=(it.message!=null?String(it.message):''); var tm=(it.time!=null?String(it.time).trim():''); var img=(it.image!=null?String(it.image).trim():''); var brand=_crBrand[sty]||''; var headSub=(sty==='google'||sty==='image')?tm:''; var head='<div class="cr-head">'+_crAva(nm)+'<div><div class="cr-name">'+esc(nm)+'</div>'+(headSub?'<div class="cr-sub">'+esc(headSub)+'</div>':'')+'</div>'+(brand?'<span class="cr-brand">'+esc(brand)+'</span>':'')+'</div>'; if(sty==='image'){ var im=img?('<img class="cr-img" src="'+esc(img)+'" alt="'+esc(nm)+'" loading="lazy">'):('<div class="cr-imgph">Screenshot</div>'); return '<div class="cr-card" data-style="image">'+head+im+'</div>'; } var body; if(sty==='google'){ body='<div class="cr-body"><div class="cr-stars">'+_crStars(it.rating)+'</div>'+(msg?'<div class="cr-msg">'+esc(msg)+'</div>':'')+'</div>'; } else if(sty==='facebook'){ body='<div class="cr-body">'+(msg?'<div class="cr-bubble">'+esc(msg)+'</div>':'')+'<div class="cr-actions">Like \u00b7 Reply'+(tm?' \u00b7 '+esc(tm):'')+'</div></div>'; } else { body='<div class="cr-body">'+(msg?'<div class="cr-bubble">'+esc(msg)+'</div>':'')+(tm?'<div class="cr-time">'+esc(tm)+'</div>':'')+'</div>'; } return '<div class="cr-card" data-style="'+esc(sty)+'">'+head+body+'</div>'; }
        var _crd=[{style:'google',name:'Sarah M.',message:'Turned up on time, fixed the problem fast and left everything spotless. Couldn\u2019t ask for more.',time:'2 days ago',rating:'5'},{style:'sms',name:'Dave',message:'Mate that\u2019s sorted now, water pressure\u2019s perfect. Thanks heaps \u2014 will be calling you again!',time:'9:42 am'},{style:'facebook',name:'Megan T.',message:'Highly recommend these guys to anyone in Canberra. Honest pricing and quality work.',time:'1 week ago'},{style:'google',name:'James K.',message:'Quick response on an emergency call-out late at night. Absolute lifesavers.',time:'3 weeks ago',rating:'5'}];
        var _crit=(Array.isArray(CR.items)&&CR.items.length)?CR.items:_crd;
        var _crg=crNode.querySelector('.cr-grid');
        if(_crg){ _crg.innerHTML=_crit.filter(function(it){return it&&it.on!==false&&((it.message&&String(it.message).trim())||(it.image&&String(it.image).trim())||(it.name&&String(it.name).trim()));}).map(_crCard).join(''); }
        crNode.style.display=(CR.on===false)?'none':'';
      }
      var PF=SEC.projectFeed||{}; var pfNode=document.querySelector('[data-sec="projectFeed"]');
      if(pfNode){
        var _pfe=pfNode.querySelector('.eyebrow'); if(_pfe) _pfe.textContent=(PF.eyebrow!=null?PF.eyebrow:'Latest work');
        var _pfh=pfNode.querySelector('h2'); if(_pfh) _pfh.textContent=(PF.heading!=null?PF.heading:'Latest Work');
        var _pfi=pfNode.querySelector('.section-head p'); if(_pfi){ var _pfiv=(PF.intro!=null?PF.intro:''); _pfi.textContent=_pfiv; _pfi.style.display=_pfiv?'':'none'; }
        var _pfd=[{title:'Merbau Deck',location:'Gungahlin, ACT',service:'Deck building',date:'2 days ago',caption:'Installed a new Merbau deck in Gungahlin \u2014 ready for summer.'},{title:'Composite Deck',location:'Belconnen, ACT',service:'Deck building',date:'4 days ago',caption:'Low-maintenance composite deck, built to last.'},{title:'Pergola Build',location:'Canberra, ACT',service:'Pergola',date:'1 week ago',caption:'Custom pergola built to match the home.'}];
        var _pfAll=(Array.isArray(PF.items)&&PF.items.length)?PF.items:_pfd;
        var _pfit=_pfAll.filter(function(it){return it&&it.on!==false&&((it.image&&String(it.image).trim())||(it.title&&String(it.title).trim())||(it.caption&&String(it.caption).trim()));});
        if((PF.sortOrder||'newest')==='oldest') _pfit=_pfit.slice().reverse();
        var _pfLim=parseInt(PF.postsToShow,10); if(!isNaN(_pfLim)&&_pfLim>0) _pfit=_pfit.slice(0,_pfLim);
        window.__PF_ITEMS=_pfit; window.__PF_OPTS={showCall:(PF.showCall!==false),showQuote:(PF.showQuote!==false),showLink:(PF.showLink!==false),callLabel:(PF.callLabel||'Call now'),quoteLabel:(PF.quoteLabel||'Get a quote'),linkLabel:(PF.linkLabel||'View original'),textColor:(PF.textColor||'#1a2230'),textBg:(PF.textBg||'#ffffff'),btnBg:(PF.btnBg||'#ff7a00'),btnText:(PF.btnText||'#ffffff')};
        var _pfg=pfNode.querySelector('.pf-grid');
        if(_pfg){ var _pfStyle=(PF.cardStyle==='below')?'below':'overlay';var _pfShowTag=(PF.showTag!==false),_pfShowTitle=(PF.showTitle!==false),_pfShowLoc=(PF.showLocation!==false),_pfShowDate=(PF.showDate===true),_pfShowDesc=(PF.showDesc===true);try{var _pfr=document.documentElement.style;_pfr.setProperty('--pf-tc',(PF.textColor||'#1a2230'));_pfr.setProperty('--pf-bg',(PF.textBg||'#ffffff'));_pfr.setProperty('--pf-btnbg',(PF.btnBg||'#ff7a00'));_pfr.setProperty('--pf-btntext',(PF.btnText||'#ffffff'));}catch(e){}_pfg.innerHTML=_pfit.map(function(it,idx){ var _u=(it.image!=null?String(it.image).trim():''); var _shot=_u?('<img class="pf-img" src="'+esc(_u)+'" alt="'+esc(it.title||'')+'" loading="lazy">'):('<div class="pf-ph">Project photo</div>'); var _tag=(_pfShowTag&&it.service&&String(it.service).trim())?('<span class="pf-tag">'+esc(it.service)+'</span>'):''; var _ttl=(_pfShowTitle&&it.title&&String(it.title).trim())?('<h3 class="pf-title">'+esc(it.title)+'</h3>'):''; var _m=[]; if(_pfShowLoc&&it.location&&String(it.location).trim())_m.push(esc(it.location)); if(_pfShowDate&&it.date&&String(it.date).trim())_m.push(esc(it.date)); var _meta=_m.length?('<div class="pf-meta">'+_m.join(' \u00b7 ')+'</div>'):''; var _desc=(_pfShowDesc&&it.caption&&String(it.caption).trim())?('<p class="pf-cardline">'+esc(String(it.caption).slice(0,120))+'</p>'):''; if(_pfStyle==='overlay'){ var _ov=(_ttl||_meta||_desc)?('<div class="pf-overlay">'+_ttl+_meta+_desc+'</div>'):''; return '<button type="button" class="pf-card pf-card--overlay" data-pf="'+idx+'"><div class="pf-shot">'+_shot+_tag+_ov+'<span class="pf-zoom">View</span></div></button>'; } return '<button type="button" class="pf-card" data-pf="'+idx+'"><div class="pf-shot">'+_shot+_tag+'<span class="pf-zoom">View</span></div><div class="pf-body">'+_ttl+_meta+_desc+'</div></button>'; }).join(''); }
        pfNode.style.display=(PF.on===false)?'none':'';
        if(!pfNode.__pfdeleg){ pfNode.__pfdeleg=true; pfNode.addEventListener('click',function(e){ var b=e.target.closest('.pf-card'); if(b){ var i=parseInt(b.getAttribute('data-pf'),10); if(!isNaN(i)&&window.__pfOpenLightbox) window.__pfOpenLightbox(i); } }); }
      }
      var _pflb=document.getElementById('pf-lightbox');
      if(_pflb && !_pflb.__pfbound){ _pflb.__pfbound=true;
        var _pfLbClose=function(){ _pflb.classList.remove('open'); _pflb.setAttribute('aria-hidden','true'); document.documentElement.style.overflow=''; };
        window.__pfOpenLightbox=function(idx){ var items=window.__PF_ITEMS||[]; var o=window.__PF_OPTS||{}; var it=items[idx]; if(!it) return; try{_pflb.style.setProperty('--pf-tc',o.textColor||'#1a2230');_pflb.style.setProperty('--pf-bg',o.textBg||'#ffffff');_pflb.style.setProperty('--pf-btnbg',o.btnBg||'#ff7a00');_pflb.style.setProperty('--pf-btntext',o.btnText||'#ffffff');}catch(_se){} var _img=(it.image!=null?String(it.image).trim():''); _pflb.querySelector('.pf-lb-media').innerHTML=_img?('<img class="pf-lb-img" src="'+esc(_img)+'" alt="'+esc(it.title||'')+'">'):('<div class="pf-lb-ph">No image yet</div>'); var _row=function(l,v){ return (v&&String(v).trim())?'<div class="pf-lb-row"><span>'+l+'</span><strong>'+esc(v)+'</strong></div>':''; }; var _spec=_row('Project',it.title)+_row('Location',it.location)+_row('Service',it.service)+_row('Completed',it.date); var _ml=[]; if(it.location&&String(it.location).trim())_ml.push(esc(it.location)); if(it.date&&String(it.date).trim())_ml.push(esc(it.date)); var _info=(it.title?'<h3 class="pf-lb-title">'+esc(it.title)+'</h3>':'')+(_ml.length?'<div class="pf-lb-meta">'+_ml.join(' \u00b7 ')+'</div>':'')+(_spec?'<div class="pf-lb-spec">'+_spec+'</div>':'')+(it.caption?'<p class="pf-lb-cap">'+esc(it.caption)+'</p>':''); _pflb.querySelector('.pf-lb-body').innerHTML=_info; var _pl=(it.permalink!=null?String(it.permalink).trim():''); var _phone=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:''; var _acts=''; if(o.showLink!==false&&_pl)_acts+='<a class="pf-lb-btn pf-lb-link" href="'+esc(_pl)+'" target="_blank" rel="noopener noreferrer">'+esc((o&&o.linkLabel)||'View original')+'</a>'; if(o.showCall!==false&&_phone)_acts+='<a class="pf-lb-btn pf-lb-call" href="tel:'+esc(_phone)+'">'+esc((o&&o.callLabel)||'Call now')+'</a>'; if(o.showQuote!==false)_acts+='<a class="pf-lb-btn pf-lb-quote" href="#quote">'+esc((o&&o.quoteLabel)||'Get a quote')+'</a>'; var _ab=_pflb.querySelector('.pf-lb-actions'); _ab.innerHTML=_acts; var _cb=_ab.querySelector('.pf-lb-call'); if(_cb)_cb.addEventListener('click',function(){ try{trackEvent('call_click',{location:'projectFeed'});}catch(e){} }); var _qb=_ab.querySelector('.pf-lb-quote'); if(_qb)_qb.addEventListener('click',function(){ _pfLbClose(); }); _pflb.classList.add('open'); _pflb.setAttribute('aria-hidden','false'); document.documentElement.style.overflow='hidden'; };
        _pflb.addEventListener('click',function(e){ if(e.target===_pflb||e.target.classList.contains('pf-lb-backdrop')||e.target.classList.contains('pf-lb-close')) _pfLbClose(); });
        document.addEventListener('keydown',function(e){ if(e.key==='Escape'&&_pflb.classList.contains('open')) _pfLbClose(); });
      }
      var TB=SEC.trustBar||{}; var tbNode=document.querySelector('[data-sec="trustBar"]');
      if(tbNode){
        function _tbNormSec(v){ return String(v==null?'':v).replace(/^#/,'').replace(/[^\w-]/g,'')||'quote'; }
        function _tbIsSafeUrl(url){
          if(url==null||url==='') return false;
          var s=String(url).trim(); if(!s) return false;
          if(/^javascript:/i.test(s)||/^data:/i.test(s)) return false;
          try{ var u=new URL(s,'https://example.invalid'); return u.protocol==='http:'||u.protocol==='https:'; }catch(_e){ return false; }
        }
        function _tbLinkHref(b){
          var act=(b&&b.linkAction)||'none'; if(!act||act==='none') return '';
          if(act==='scroll') return '#'+_tbNormSec(b.linkTarget||'quote');
          if(act==='page'){
            var slug=String(b.linkPage||'').trim().replace(/^\/+|\/+$/g,''); if(!slug) return '';
            var base=typeof _siteBase==='function'?_siteBase():''; return (base+'/'+slug).replace(/\/+/g,'/');
          }
          if(act==='url'){ var u=String(b.linkUrl||'').trim(); return _tbIsSafeUrl(u)?u:''; }
          return '';
        }
        function _tbWrapLink(b,inner,cls,idx){
          var act=(b&&b.linkAction)||'none';
          if(!act||act==='none') return '<span class="'+cls+'">'+inner+'</span>';
          var href=_tbLinkHref(b); if(!href) return '<span class="'+cls+'">'+inner+'</span>';
          var lab=(b.label!=null?String(b.label).trim():''); var aria=lab?(' aria-label="'+esc(lab.replace(/\s+/g,' '))+'"'):'';
          if(act==='scroll'){
            var tgt=_tbNormSec(b.linkTarget||'quote');
            return '<a class="'+cls+' tb-link" href="#'+tgt+'" data-tb-scroll="'+tgt+'" data-tb-i="'+idx+'"'+aria+'>'+inner+'</a>';
          }
          if(act==='url') return '<a class="'+cls+' tb-link" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" data-tb-i="'+idx+'"'+aria+'>'+inner+'</a>';
          return '<a class="'+cls+' tb-link" href="'+esc(href)+'" data-tb-i="'+idx+'"'+aria+'>'+inner+'</a>';
        }
        function _tbShellOpen(b,cls,idx){
          var act=(b&&b.linkAction)||'none'; var href=_tbLinkHref(b);
          var lab=(b.label!=null?String(b.label).trim():''); var aria=lab?(' aria-label="'+esc(lab.replace(/\s+/g,' '))+'"'):'';
          if(act&&act!=='none'&&href){
            if(act==='scroll'){ var tgt=_tbNormSec(b.linkTarget||'quote'); return '<a class="'+cls+' tb-link" href="#'+tgt+'" data-tb-scroll="'+tgt+'" data-tb-i="'+idx+'"'+aria+'>'; }
            if(act==='url') return '<a class="'+cls+' tb-link" href="'+esc(href)+'" target="_blank" rel="noopener noreferrer" data-tb-i="'+idx+'"'+aria+'>';
            return '<a class="'+cls+' tb-link" href="'+esc(href)+'" data-tb-i="'+idx+'"'+aria+'>';
          }
          return '<div class="'+cls+'">';
        }
        function _tbShellClose(b){ var act=(b&&b.linkAction)||'none'; return (act&&act!=='none'&&_tbLinkHref(b))?'</a>':'</div>'; }
        function _tbBindScrollLinks(root){
          if(!root) return;
          root.querySelectorAll('[data-tb-scroll]').forEach(function(el){
            var nm=el.getAttribute('data-tb-scroll'); if(!nm) return;
            el.onclick=function(ev){ try{ev.preventDefault();}catch(_e){} var tg=document.querySelector('[data-sec="'+nm+'"]')||document.getElementById(nm); if(tg&&tg.scrollIntoView) tg.scrollIntoView({behavior:'smooth',block:'start'}); try{ trackEvent('cta_click',{location:'trustBar',action:'scroll',target:nm}); }catch(_e2){} };
          });
        }
        var _tbd=[{label:'Licensed'},{label:'Insured'},{label:'Fixed Pricing'},{label:'Work Guaranteed'},{label:'5 Star Rated'},{label:'Local Business'}];
        var _tbit=(Array.isArray(TB.badges)&&TB.badges.length)?TB.badges:_tbd;
        var _tbMode=(TB.mode==='images')?'images':((TB.mode==='sideCards'||TB.mode==='sideImages')?'sideCards':'badges');
        var _tbr=tbNode.querySelector('.tb-row');
        function _tbHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        if(_tbMode==='images'){
          tbNode.classList.remove('tb-sideCards');
          tbNode.classList.add('tb-images');
          var _tbH=TB.imageHeight!=null?+TB.imageHeight:280; if(isNaN(_tbH)) _tbH=280; _tbH=Math.max(120,Math.min(640,_tbH));
          tbNode.style.setProperty('--tb-img-h',_tbH+'px');
          var _strokeOn=(TB.strokeOn!==false);
          var _stroke=_tbHex(TB.strokeColour||TB.stroke)||'#ffffff';
          if(_strokeOn){ tbNode.style.setProperty('--tb-stroke',_stroke); tbNode.style.setProperty('--tb-stroke-w','2px'); }
          else { tbNode.style.setProperty('--tb-stroke','transparent'); tbNode.style.setProperty('--tb-stroke-w','0px'); }
          var _edgeOn=(TB.edgeOn!==false);
          var _edge=_tbHex(TB.edgeColour||TB.edge)||'#ffffff';
          if(_edgeOn){ tbNode.style.setProperty('--tb-edge',_edge); tbNode.style.setProperty('--tb-edge-w','2px'); }
          else { tbNode.style.setProperty('--tb-edge','transparent'); tbNode.style.setProperty('--tb-edge-w','0px'); }
          var _tbfg=_tbHex(TB.fg)||'#ffffff'; tbNode.style.setProperty('--tb-fg',_tbfg); tbNode.style.setProperty('--tb-icon',_tbfg);
          var _tbck='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
          var _tbIc=function(v){ if(!v) return ''; v=String(v); var _i=(window.LP_ICONS&&window.LP_ICONS[v]); if(!_i) return ''; return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+_i+'</svg>'; };
          var _tiles=_tbit.filter(function(b){ return b&&b.on!==false&&((b.image&&String(b.image).trim())||(b.label&&String(b.label).trim())); });
          if(!_tiles.length) _tiles=_tbd;
                    if(_tbr){
            var _tbBgUrls=[];
            _tbr.innerHTML=_tiles.map(function(b,ti){
              var img=(b.image!=null?String(b.image).trim():'');
              var lab=(b.label!=null?String(b.label):'');
              var ic=_tbIc(b.icon);
              var _fit=(b.imageFit==='contain'||b.imageFit==='fill'||b.imageFit==='stretch'||b.imageFit==='cover')?b.imageFit:'cover'; if(_fit==='stretch') _fit='100% 100%'; else if(_fit==='fill') _fit='100% 100%'; var _pm={left:'left center',right:'right center',top:'center top',bottom:'center bottom',center:'center'}; var _pos=_pm[b.imagePos||'center']||'center';
              var bg;
              if(img){
                _tbBgUrls.push({i:ti,url:img,fit:_fit,pos:_pos});
                bg='<div class="tb-tile-bg" data-tb-bg="'+ti+'"></div>';
              } else {
                bg='<div class="tb-tile-bg tb-tile-ph"></div>';
              }
              var tileInner=bg+'<div class="tb-tile-grad" aria-hidden="true"></div><div class="tb-tile-cap">'+(ic?'<span class="tb-tile-ic">'+ic+'</span>':'')+(lab?'<span class="tb-tile-txt">'+esc(lab)+'</span>':'')+'</div>';
              return _tbShellOpen(b,'tb-tile',ti)+tileInner+_tbShellClose(b);
            }).join('');
            _tbBgUrls.forEach(function(t){
              var el=_tbr.querySelector('[data-tb-bg="'+t.i+'"]');
              if(!el) return;
              el.style.backgroundImage='url('+JSON.stringify(String(t.url))+')';
              el.style.backgroundSize=t.fit;
              el.style.backgroundPosition=t.pos;
              el.style.backgroundRepeat='no-repeat';
            });
            _tbBindScrollLinks(_tbr);
          }
          tbNode.classList.add('tb-noline');
          tbNode.style.removeProperty('--tb-bg');
          tbNode.style.removeProperty('--tb-line');

        } else if(_tbMode==='sideCards'){
          tbNode.classList.remove('tb-images');
          tbNode.classList.add('tb-sideCards');
          tbNode.classList.add('tb-noline');
          var _tbH=TB.cardHeight!=null?+TB.cardHeight:(TB.imageHeight!=null?+TB.imageHeight:140); if(isNaN(_tbH)) _tbH=140; _tbH=Math.max(96,Math.min(320,_tbH));
          tbNode.style.setProperty('--tb-card-h',_tbH+'px');
          var _gap=TB.cardGap!=null?+TB.cardGap:16; if(isNaN(_gap)) _gap=16; _gap=Math.max(0,Math.min(48,_gap));
          tbNode.style.setProperty('--tb-card-gap',_gap+'px');
          var _rad=TB.cardRadius!=null?+TB.cardRadius:10; if(isNaN(_rad)) _rad=10; _rad=Math.max(0,Math.min(28,_rad));
          tbNode.style.setProperty('--tb-card-radius',_rad+'px');
          var _media=TB.mediaWidth!=null?+TB.mediaWidth:42; if(isNaN(_media)) _media=42; _media=Math.max(28,Math.min(55,_media));
          tbNode.style.setProperty('--tb-scard-media',_media+'%');
          var _band=_tbHex(TB.bandBg)||'transparent'; tbNode.style.setProperty('--tb-band-bg',_band);
          var _cbg=_tbHex(TB.cardBg||TB.bg)||'#ffffff'; tbNode.style.setProperty('--tb-card-bg',_cbg);
          var _cfg=_tbHex(TB.fg)||'#1a2230'; tbNode.style.setProperty('--tb-fg',_cfg);
          var _ic=_tbHex(TB.iconColour||TB.icon)||''; if(_ic) tbNode.style.setProperty('--tb-icon',_ic); else tbNode.style.removeProperty('--tb-icon');
          var _showArrow=(TB.showArrow!==false);
          var _tbIc=function(v){ if(!v) return ''; v=String(v); var _i=(window.LP_ICONS&&window.LP_ICONS[v]); if(!_i) return ''; return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+_i+'</svg>'; };
          var _arrowSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
          var _cards=_tbit.filter(function(b){ return b&&b.on!==false&&((b.image&&String(b.image).trim())||(b.label&&String(b.label).trim())||(b.text&&String(b.text).trim())); });
          if(!_cards.length) _cards=[{label:'Live safely at home',text:'Thoughtful modifications, repairs and maintenance.',icon:'home'},{label:'Move with less stress',text:'Transport, donations, clearance and coordination.',icon:'truck'},{label:'Prepare for market',text:'Repairs, presentation and through-to-sale maintenance.',icon:'chart-column'}];
          if(_tbr){
            var _tbBgUrls=[];
            _tbr.innerHTML=_cards.map(function(b,ti){
              var img=(b.image!=null?String(b.image).trim():'');
              var title=(b.label!=null?String(b.label):'');
              var info=(b.text!=null?String(b.text):(b.info!=null?String(b.info):''));
              var ic=_tbIc(b.icon);
              var arrowOn=_showArrow && (b.showArrow!==false);
              var hasLink=((b.linkAction||'none')!=='none'&&_tbLinkHref(b));
              if(!arrowOn && hasLink) arrowOn=true;
              if(b.showArrow===false) arrowOn=false;
              var _fit=(b.imageFit==='contain'||b.imageFit==='fill'||b.imageFit==='stretch'||b.imageFit==='cover')?b.imageFit:'cover'; if(_fit==='stretch') _fit='100% 100%'; else if(_fit==='fill') _fit='100% 100%';
              var _pm={left:'left center',right:'right center',top:'center top',bottom:'center bottom',center:'center'}; var _pos=_pm[b.imagePos||'center']||'center';
              var bg;
              if(img){ _tbBgUrls.push({i:ti,url:img,fit:_fit,pos:_pos}); bg='<div class="tb-scard-bg" data-tb-bg="'+ti+'"></div>'; }
              else { bg='<div class="tb-scard-bg tb-scard-ph"></div>'; }
              var body='<div class="tb-scard-body">'+(ic?'<span class="tb-scard-ic">'+ic+'</span>':'')+(title?'<span class="tb-scard-title">'+esc(title)+'</span>':'')+(info?'<span class="tb-scard-info">'+esc(info)+'</span>':'')+(arrowOn?'<span class="tb-scard-arrow" aria-hidden="true">'+_arrowSvg+'</span>':'')+'</div>';
              var cls='tb-scard'+(arrowOn?' has-arrow':'');
              return _tbShellOpen(b,cls,ti)+'<div class="tb-scard-media">'+bg+'</div>'+body+_tbShellClose(b);
            }).join('');
            _tbBgUrls.forEach(function(t){
              var el=_tbr.querySelector('[data-tb-bg="'+t.i+'"]');
              if(!el) return;
              el.style.backgroundImage='url('+JSON.stringify(String(t.url))+')';
              el.style.backgroundSize=t.fit;
              el.style.backgroundPosition=t.pos;
              el.style.backgroundRepeat='no-repeat';
            });
            _tbBindScrollLinks(_tbr);
          }
          tbNode.style.removeProperty('--tb-img-h');
          tbNode.style.removeProperty('--tb-stroke');
          tbNode.style.removeProperty('--tb-stroke-w');
          tbNode.style.removeProperty('--tb-edge');
          tbNode.style.removeProperty('--tb-edge-w');
          tbNode.style.removeProperty('--tb-bg');
          tbNode.style.removeProperty('--tb-line');
        } else {
          tbNode.classList.remove('tb-images');
          tbNode.classList.remove('tb-sideCards');

          tbNode.style.removeProperty('--tb-img-h');
          tbNode.style.removeProperty('--tb-stroke');
          tbNode.style.removeProperty('--tb-stroke-w');
          tbNode.style.removeProperty('--tb-edge');
          tbNode.style.removeProperty('--tb-edge-w');
          var _tbck='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
          var _tbIc=function(v){ if(!v) return _tbck; v=String(v); var _i=(window.LP_ICONS&&window.LP_ICONS[v]); if(!_i) return _tbck; return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+_i+'</svg>'; };
          if(_tbr){
            var _tbp=_tbit.filter(function(b){return b&&b.on!==false&&b.label&&String(b.label).trim();}).map(function(b,bi){
              var lab=esc(String(b.label||'')).replace(/\n/g,'<br>');
              var inner=_tbIc(b.icon)+'<span class="tb-txt">'+lab+'</span>';
              return _tbWrapLink(b,inner,'tb-badge',bi);
            });
            var _tbpipe=(TB.sep==='pipe');
            var _tbsep=_tbpipe?'<span class="tb-pipe" aria-hidden="true">|</span>':'';
            _tbr.innerHTML=_tbsep?_tbp.join(_tbsep):_tbp.join('');
            _tbr.style.columnGap=_tbpipe?'16px':'';
            _tbBindScrollLinks(_tbr);
          }
          var _tbbg=(TB.bg||'').trim(); if(_tbbg){ tbNode.style.setProperty('--tb-bg',_tbbg); } else { tbNode.style.removeProperty('--tb-bg'); }
          var _tbfg=(TB.fg||'').trim(); if(_tbfg){ tbNode.style.setProperty('--tb-fg',_tbfg); tbNode.style.setProperty('--tb-icon',_tbfg); } else { tbNode.style.removeProperty('--tb-fg'); tbNode.style.removeProperty('--tb-icon'); }
          var _tbln=(TB.line||'').trim(); if(_tbln){ tbNode.style.setProperty('--tb-line',_tbln); } else { tbNode.style.removeProperty('--tb-line'); }
          if(TB.lineOn===false){ tbNode.classList.add('tb-noline'); } else { tbNode.classList.remove('tb-noline'); }
        }
        tbNode.style.display=(TB.on===false)?'none':'';
      }
      try{
        var __SSB=SEC.scrollingSponsorBanner||{};
        var __ssbNode=document.querySelector('[data-sec="scrollingSponsorBanner"]');
        if(__ssbNode){
          if(__SSB.on===true && window.LpScrollingSponsorBanner){
            window.LpScrollingSponsorBanner.mount(__ssbNode, __SSB, {preview:false});
          } else {
            if(window.LpScrollingSponsorBanner) window.LpScrollingSponsorBanner.destroy(__ssbNode);
            __ssbNode.style.display='none';
            __ssbNode.innerHTML='';
          }
        }
      }catch(__ssbErr){}
      var SP=SEC.serviceProcess||{}; var spNode=document.querySelector('[data-sec="serviceProcess"]');
      if(spNode){
        var _spe=spNode.querySelector('.eyebrow'); if(_spe) _spe.textContent=(SP.eyebrow!=null?SP.eyebrow:'How it works');
        var _sph=spNode.querySelector('h2'); if(_sph) _sph.textContent=(SP.heading!=null?SP.heading:'How It Works');
        var _spi=spNode.querySelector('.section-head p'); if(_spi){ var _spiv=(SP.intro!=null?SP.intro:''); _spi.textContent=_spiv; _spi.style.display=_spiv?'':'none'; }
        var _spd=[{title:'Call Us',text:'Tell us what\u2019s going on. We\u2019ll book a time that suits you.',icon:'phone-call'},{title:'We Inspect',text:'We assess the job on site and explain your options.',icon:'clipboard-list'},{title:'Fixed Price Quote',text:'A clear, upfront price before any work starts.',icon:'file-text'},{title:'Work Completed',text:'Tidy, professional work done right the first time.',icon:'check-circle'},{title:'Satisfaction Guaranteed',text:'We\u2019re not happy until you are.',icon:'shield'}];
        var _spit=(Array.isArray(SP.steps)&&SP.steps.length)?SP.steps:_spd;
        var _spg=spNode.querySelector('.sp-steps');
        var _spAlign=(SP.textAlign==='center'||SP.textAlign==='right')?SP.textAlign:'left';
        var _spArrowOn=SP.arrowsOn!==false;
        var _spArrowSvg='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>';
        if(_spg){
          var _spVis=_spit.filter(function(s){return s&&s.on!==false&&((s.title&&String(s.title).trim())||(s.text&&String(s.text).trim())||(s.icon&&String(s.icon).trim()));});
          var _spPad=(SP.numberFormat==='padded'||SP.numberFormat==='01');
          var _spNumLabel=function(i){ var n=i+1; return _spPad?(n<10?('0'+n):String(n)):String(n); };
          var _spParts=[];
          _spVis.forEach(function(s,i){
            var _ic=lpIcon(s.icon);
            _spParts.push('<div class="sp-step align-'+_spAlign+'"><div class="sp-media"><div class="sp-num">'+_spNumLabel(i)+'</div>'+(_ic?'<div class="sp-ic">'+_ic+'</div>':'')+'</div><div class="sp-body">'+(s.title?'<h3 class="sp-title">'+esc(s.title)+'</h3>':'')+(s.text?'<p class="sp-text">'+esc(s.text)+'</p>':'')+'</div></div>');
            if(_spArrowOn&&i<_spVis.length-1) _spParts.push('<div class="sp-arrow" aria-hidden="true">'+_spArrowSvg+'</div>');
          });
          _spg.innerHTML=_spParts.join('');
          _spg.classList.toggle('sp-no-arrows', !_spArrowOn);
          _spg.classList.toggle('sp-circle-shadow', SP.circleShadowOn===true);
        }
        function _spHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        function _spSet(name,val){ if(val) spNode.style.setProperty(name,val); else spNode.style.removeProperty(name); }
        _spSet('--sp-eyebrow', _spHex(SP.eyebrowColor));
        _spSet('--sp-heading', _spHex(SP.titleColor));
        _spSet('--sp-intro', _spHex(SP.introColor));
        _spSet('--sp-step-title', _spHex(SP.stepTitleColor));
        _spSet('--sp-detail', _spHex(SP.textColor));
        _spSet('--sp-num-bg', _spHex(SP.numBg));
        _spSet('--sp-num-fg', _spHex(SP.numFg));
        _spSet('--sp-icon', _spHex(SP.iconColor));
        var _spArrowCol=_spHex(SP.arrowColor)||_spHex(SP.iconColor)||'';
        if(_spArrowCol){ spNode.style.setProperty('--sp-arrow',_spArrowCol); }
        else { spNode.style.removeProperty('--sp-arrow'); }
        var _spStrokeOn=SP.circleStrokeOn===true; var _spStrokeCol=_spHex(SP.circleStrokeColor)||_spHex(SP.numBg)||'';
        var _spStrokeW=parseInt(SP.circleStrokeWidth,10); if(isNaN(_spStrokeW)||_spStrokeW<0) _spStrokeW=2;
        if(_spStrokeOn&&_spStrokeCol){ spNode.style.setProperty('--sp-num-stroke',_spStrokeCol); spNode.style.setProperty('--sp-num-stroke-w',_spStrokeW+'px'); }
        else { spNode.style.setProperty('--sp-num-stroke','transparent'); spNode.style.setProperty('--sp-num-stroke-w','0px'); }
        try{ spNode.querySelectorAll('.sp-arrow svg').forEach(function(sv){ if(_spArrowCol){ sv.setAttribute('stroke',_spArrowCol); sv.style.color=_spArrowCol; } }); }catch(_e){}
        spNode.style.setProperty('--sp-align', _spAlign);
        var _spSizes={compact:32,standard:42,large:56,hero:72}; var _spBase=_spSizes[SP.iconSize]||42; var _spSc=parseInt(SP.iconScale,10); if(isNaN(_spSc)) _spSc=100; var _spPx=Math.round(_spBase*Math.max(50,Math.min(250,_spSc))/100);
        spNode.style.setProperty('--sp-num-size', _spPx+'px');
        spNode.style.setProperty('--sp-ic-size', Math.round(_spPx*0.78)+'px');
        var _spSecStrokeOn=SP.sectionStrokeOn===true; var _spSecStroke=_spHex(SP.sectionStroke);
        spNode.classList.toggle('sp-sec-stroke-on', !!_spSecStrokeOn);
        if(_spSecStrokeOn&&_spSecStroke) spNode.style.setProperty('--sp-sec-stroke', _spSecStroke); else spNode.style.removeProperty('--sp-sec-stroke');
        spNode.style.display=(SP.on===false)?'none':'';
      }
      var FS=SEC.featureStrip||{}; var fsNode=document.querySelector('[data-sec="featureStrip"]');
      if(fsNode){
        var _fse=fsNode.querySelector('.eyebrow'); if(_fse) _fse.textContent=(FS.eyebrow!=null?FS.eyebrow:'Why choose us');
        var _fsh=fsNode.querySelector('h2'); if(_fsh) _fsh.textContent=(FS.heading!=null?FS.heading:'What sets us apart');
        var _fsi=fsNode.querySelector('.section-head p'); if(_fsi){ var _fsiv=(FS.intro!=null?FS.intro:''); _fsi.textContent=_fsiv; _fsi.style.display=_fsiv?'':'none'; }
        var _fsd=[{title:'Local Knowledge',text:'We understand the soil, weather and regional conditions so gardens thrive.',icon:'map-pin'},{title:'Complete Project Delivery',text:'One team for design, construction, planting and finishes — start to finish.',icon:'settings'},{title:'Practical Design',text:'Beautiful spaces that are functional, maintainable and suited to your lifestyle.',icon:'leaf'},{title:'Reliable Communication',text:'Clear quotes, realistic timeframes and regular updates every step of the way.',icon:'message-circle'}];
        var _fsit=(Array.isArray(FS.items)&&FS.items.length)?FS.items:_fsd;
        var _fsg=fsNode.querySelector('.fstr-grid');
        var _fsAlign=(FS.textAlign==='center'||FS.textAlign==='right')?FS.textAlign:'left';
        var _fsHeadAlign=(FS.headerAlign==='left'||FS.headerAlign==='right')?FS.headerAlign:'center';
        if(_fsg){
          _fsg.innerHTML=_fsit.filter(function(it){return it&&it.on!==false&&((it.title&&String(it.title).trim())||(it.text&&String(it.text).trim())||(it.icon&&String(it.icon).trim()));}).map(function(it){
            var _ic=lpIcon(it.icon);
            return '<div class="fstr-item align-'+_fsAlign+'">'+(_ic?'<div class="fstr-ic">'+_ic+'</div>':'')+'<div class="fstr-body">'+(it.title?'<h3 class="fstr-title">'+esc(it.title)+'</h3>':'')+(it.text?'<p class="fstr-text">'+esc(it.text)+'</p>':'')+'</div></div>';
          }).join('');
        }
        function _fsHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        function _fsSet(name,val){ if(val) fsNode.style.setProperty(name,val); else fsNode.style.removeProperty(name); }
        _fsSet('--fstr-eyebrow', _fsHex(FS.eyebrowColor));
        _fsSet('--fstr-heading', _fsHex(FS.titleColor));
        _fsSet('--fstr-intro', _fsHex(FS.introColor));
        _fsSet('--fstr-item', _fsHex(FS.itemTitleColor));
        _fsSet('--fstr-detail', _fsHex(FS.textColor));
        _fsSet('--fstr-icon', _fsHex(FS.iconColor));
        fsNode.style.setProperty('--fstr-align', _fsAlign);
        fsNode.style.setProperty('--fstr-head-align', _fsHeadAlign);
        var _fsSizes={compact:28,standard:40,large:52,hero:64}; var _fsBase=_fsSizes[FS.iconSize]||40; var _fsSc=parseInt(FS.iconScale,10); if(isNaN(_fsSc)) _fsSc=100; var _fsPx=Math.round(_fsBase*Math.max(50,Math.min(250,_fsSc))/100);
        fsNode.style.setProperty('--fstr-ic-size', _fsPx+'px');
        if(FS.on===true){ fsNode.style.setProperty('display','block','important'); }
        else { fsNode.style.setProperty('display','none','important'); }
      }



      var PR=SEC.promotions||{};
      var _prHero=document.querySelector('[data-sec="promotions-hero"]');
      var _prInlineSec=document.querySelector('[data-sec="promotions-inline"]');
      var _prFloat=document.getElementById('promo-float');
      var _prSticky=document.getElementById('promo-sticky');
      var _prPopup=document.getElementById('promo-popup');
      if(_prHero&&_prInlineSec){
        var _prList=Array.isArray(PR.items)?PR.items:[];
        var _DOW=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
        function _prFmtTime(hm){ if(!hm) return ''; var a=String(hm).split(':'); var H=parseInt(a[0],10); var Mn=a[1]||'00'; if(isNaN(H)) return hm; var ap=H>=12?'pm':'am'; var h12=H%12; if(h12===0)h12=12; return h12+(Mn!=='00'?(':'+Mn):'')+ap; }
        function _prActive(p){ var t=p.type;
          if(t==='deadline'){ var x=Date.parse(p.expiry); if(isNaN(x)) return true; return (x-Date.now())>0; }
          if(t==='seasonal'){ var now=Date.now(); var s=Date.parse(p.startDate); if(!isNaN(s)&&now<s) return false; if(p.endDate){ var e=new Date(p.endDate); if(!isNaN(e.getTime())){ e.setHours(23,59,59,999); if(now>e.getTime()) return false; } } return true; }
          if(t==='spots'){ var r=parseInt(p.spotsRemaining,10); if(!isNaN(r)&&r<=0) return false; return true; }
          return true; }
        function _prDefCols(style){
          var th=(C&&C.theme)||{};
          var hv=th.hivis||'#ff7a00';
          if(style==='card') return {bg:'#ffffff',heading:'#1a2230',text:'#5b6878',btnBg:hv,btnText:'#ffffff',timeText:'#1a2230',timeBg:'#f3f1ec'};
          return {bg:'#1a2230',heading:'#ffffff',text:'#ffffff',btnBg:hv,btnText:'#ffffff',timeText:'#ffffff',timeBg:'#2a3545'};
        }
        function _prCol(p,key,defs){ var v=p.colors&&p.colors[key]; return (v&&String(v).trim())?String(v).trim():defs[key]; }
        function _prInnerStyle(p){
          var defs=_prDefCols(p.style||'banner');
          if(p.colors&&p.colors.bg) return 'background:'+_prCol(p,'bg',defs)+';';
          if((p.style||'banner')==='card') return 'background:#fff;';
          return 'background:linear-gradient(135deg,var(--steel-900,#1a2230),var(--steel-950,#0e131c));';
        }
        function _prCd(p){ if(p.type!=='weekly'&&p.type!=='deadline') return ''; var defs=_prDefCols(p.style||'banner'); var seg=function(cl,lb){return '<span class="cd-seg" style="background:'+esc(_prCol(p,'timeBg',defs))+';"><b class="'+cl+'" style="color:'+esc(_prCol(p,'timeText',defs))+';">00</b><i style="color:'+esc(_prCol(p,'timeText',defs))+';">'+lb+'</i></span>';}; var attrs; if(p.type==='deadline'){ var t=Date.parse(p.expiry); if(isNaN(t)) return ''; attrs='data-mode="fixed" data-target="'+t+'"'; } else { var d=(p.weeklyDay!=null?p.weeklyDay:4); attrs='data-mode="weekly" data-day="'+esc(String(d))+'" data-cut="'+esc(p.weeklyCutoff||'16:00')+'"'; } return '<div class="promo-cd" '+attrs+'>'+seg('cd-d','days')+seg('cd-h','hrs')+seg('cd-m','min')+seg('cd-s','sec')+'</div>'; }
        function _prExtra(p){ var t=p.type;
          if(t==='spots'){ var tot=parseInt(p.spotsTotal,10); var rem=parseInt(p.spotsRemaining,10); if(isNaN(tot)||tot<=0)tot=10; if(isNaN(rem))rem=tot; if(rem<0)rem=0; if(rem>tot)rem=tot; var pct=Math.round(((tot-rem)/tot)*100); return '<div class="promo-spots"><div class="promo-spots-bar"><span style="width:'+pct+'%"></span></div><div class="promo-spots-lbl">Only '+rem+' of '+tot+' spots left</div></div>'; }
          if(t==='finance'){ var amt=(p.amount!=null&&String(p.amount).trim())?String(p.amount):'$0'; return '<div class="promo-fin"><span class="promo-fin-amt">'+esc(amt)+'</span><span class="promo-fin-per">per week</span></div>'+(p.disclaimer?'<p class="promo-fin-disc">'+esc(p.disclaimer)+'</p>':''); }
          if(t==='socialProof'){ var n=(p.number!=null?String(p.number).trim():''); return n?'<div class="promo-num"><span class="promo-num-n">'+esc(n)+'</span></div>':''; }
          if(t==='firstTime'){ return (p.discountText&&String(p.discountText).trim())?'<div class="promo-badge">'+esc(p.discountText)+'</div>':''; }
          if(t==='suburb'){ var s=(p.suburbs!=null?String(p.suburbs).trim():''); return s?'<p class="promo-suburb">For '+esc(s)+' customers</p>':''; }
          if(t==='mystery'){ return '<div class="promo-mystery"><button type="button" class="promo-reveal">Reveal offer</button><div class="promo-reveal-text" hidden>'+esc(p.revealText||'')+'</div></div>'; }
          return ''; }
        function _prCta(p){ var defs=_prDefCols(p.style||'banner'); var a=(p.cta&&p.cta.action)||'quote'; var txt=(p.cta&&p.cta.text)?p.cta.text:'Book now'; if(a==='none') return ''; var sty=' style="background:'+esc(_prCol(p,'btnBg',defs))+';color:'+esc(_prCol(p,'btnText',defs))+';"'; if(a==='call'){ var ph=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:''; if(!ph) return ''; return '<a class="promo-cta promo-call" href="tel:'+esc(ph)+'"'+sty+'>'+esc(txt)+'</a>'; } if(a==='url'){ var u=(p.cta&&p.cta.url)?String(p.cta.url).trim():''; if(!u) return ''; if(!/^https?:\/\//i.test(u)&&u.charAt(0)!=='/'&&u.charAt(0)!=='#') u='https://'+u; return '<a class="promo-cta promo-url" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer"'+sty+'>'+esc(txt)+'</a>'; } return '<a class="promo-cta" href="#quote"'+sty+'>'+esc(txt)+'</a>'; }
        function _prInner(p){ var defs=_prDefCols(p.style||'banner'); var before=''; if(p.type==='weekly'){ var d=(p.weeklyDay!=null?p.weeklyDay:4); before='<p class="promo-before" style="color:'+esc(_prCol(p,'text',defs))+';">Book before: '+esc(_DOW[d]||'')+' '+esc(_prFmtTime(p.weeklyCutoff||'16:00'))+'</p>'; } var txt='<div class="promo-text">'+(p.title?'<h3 class="promo-title" style="color:'+esc(_prCol(p,'heading',defs))+';">'+esc(p.title)+'</h3>':'')+(p.description?'<p class="promo-desc" style="color:'+esc(_prCol(p,'text',defs))+';">'+esc(p.description)+'</p>':'')+before+'</div>'; var act=_prCd(p)+_prCta(p); return txt+_prExtra(p)+(act?('<div class="promo-actions">'+act+'</div>'):''); }
        function _prCard(p,idx){ return '<div class="promo promo-'+((p.style==='card')?'card':'banner')+'" data-promo="'+idx+'"><div class="promo-inner" style="'+_prInnerStyle(p)+'">'+_prInner(p)+'</div></div>'; }
        function _prFirst(place){ for(var i=0;i<_prList.length;i++){ var p=_prList[i]; if(p&&p.on!==false&&_prActive(p)&&((p.placement||'belowHero')===place)) return p; } return null; }
        function _prMountFixed(el,p){ if(!el) return; if(p){ var b=el.querySelector('.promo-fixed-body'); if(b) b.innerHTML=_prInner(p); el.classList.add('shown'); } else { el.classList.remove('shown'); } }
        if(PR.on===false){ _prHero.style.display='none'; _prInlineSec.style.display='none'; if(_prFloat)_prFloat.classList.remove('shown'); if(_prSticky)_prSticky.classList.remove('shown'); if(_prPopup)_prPopup.classList.remove('open'); }
        else {
          var _hh='',_ih='';
          _prList.forEach(function(p,idx){ if(!p||p.on===false||!_prActive(p)) return; var pl=p.placement||'belowHero'; if(pl==='inline')_ih+=_prCard(p,idx); else if(pl==='belowHero')_hh+=_prCard(p,idx); });
          var _hHost=_prHero.querySelector('.promo-host'); var _iHost=_prInlineSec.querySelector('.promo-host');
          if(_hHost)_hHost.innerHTML=_hh; if(_iHost)_iHost.innerHTML=_ih;
          _prHero.style.display=_hh?'':'none'; _prInlineSec.style.display=_ih?'':'none';
          _prMountFixed(_prFloat,_prFirst('floatingBar'));
          _prMountFixed(_prSticky,_prFirst('stickyStrip'));
          var _pp=_prFirst('popup'); if(_prPopup){ if(_pp){ var pb=_prPopup.querySelector('.promo-pop-body'); if(pb) pb.innerHTML=_prInner(_pp); _prPopup.classList.add('open'); } else { _prPopup.classList.remove('open'); } }
        }
      }
      (function(){
        var _body=document.body, _hdr=document.querySelector('header.site');
        function _prNextWeekly(dayIdx,cut){ var a=String(cut||'16:00').split(':'); var H=parseInt(a[0],10)||0,Mn=parseInt(a[1],10)||0; var now=new Date(); var t=new Date(now); t.setHours(H,Mn,0,0); var delta=((dayIdx-now.getDay())+7)%7; t.setDate(now.getDate()+delta); if(t.getTime()<=now.getTime()) t.setDate(t.getDate()+7); return t.getTime(); }
        function _pad(n){ n=Math.floor(n); return (n<10?'0':'')+n; }
        function _prPad(){ var _pv=false; try{ _pv=/[?&]preview=/.test(location.search); }catch(_p){} var fl=document.getElementById('promo-float'); var st=document.getElementById('promo-sticky'); var fh=(fl&&fl.classList.contains('shown'))?fl.offsetHeight:0; var sh=(st&&st.classList.contains('shown'))?st.offsetHeight:0; var em=document.querySelector('.emerg.emerg-sticky'); var eh=(em&&em.style.display!=='none')?(em.offsetHeight||0):0; document.documentElement.style.setProperty('--promo-float-h',fh?(fh+'px'):'0px'); document.documentElement.style.setProperty('--emerg-sticky-h',eh?(eh+'px'):'0px'); if(_body){ if(_pv){ _body.style.paddingTop=''; _body.style.paddingBottom=''; } else { _body.style.paddingTop=fh?fh+'px':''; _body.style.paddingBottom=sh?sh+'px':''; } } if(_hdr){ var _top=fh+eh; _hdr.style.top=_top?(_top+'px'):''; } }
        function _prTick(){ var now=Date.now(); document.querySelectorAll('.promo-cd').forEach(function(cd){ var mode=cd.getAttribute('data-mode'); var target; if(mode==='weekly'){ target=_prNextWeekly(parseInt(cd.getAttribute('data-day'),10)||0, cd.getAttribute('data-cut')); } else { target=parseInt(cd.getAttribute('data-target'),10); } if(isNaN(target)) return; var rem=target-now; if(rem<=0){ if(mode!=='weekly'){ var host=cd.closest('.promo')||cd.closest('.promo-fixed')||cd.closest('#promo-popup'); if(host){ if(host.id==='promo-popup') host.classList.remove('open'); else if(host.classList.contains('promo-fixed')) host.classList.remove('shown'); else host.style.display='none'; } } rem=0; } var s=Math.floor(rem/1000); var d=Math.floor(s/86400),H=Math.floor((s%86400)/3600),Mn=Math.floor((s%3600)/60),S=s%60; var e; e=cd.querySelector('.cd-d'); if(e) e.textContent=String(d); e=cd.querySelector('.cd-h'); if(e) e.textContent=_pad(H); e=cd.querySelector('.cd-m'); if(e) e.textContent=_pad(Mn); e=cd.querySelector('.cd-s'); if(e) e.textContent=_pad(S); }); ['promotions-hero','promotions-inline'].forEach(function(sec){ var n=document.querySelector('[data-sec="'+sec+'"]'); if(!n||n.style.display==='none') return; var host=n.querySelector('.promo-host'); if(!host) return; var any=false; host.querySelectorAll('.promo').forEach(function(cc){ if(cc.style.display!=='none') any=true; }); if(!any) n.style.display='none'; }); _prPad(); }
        if(!window.__prTimer){ window.__prTimer=true; setInterval(_prTick,1000); window.addEventListener('resize',_prPad);
          document.addEventListener('click',function(ev){ var t=ev.target; if(!t||!t.closest) return;
            var cc=t.closest('.promo-call'); if(cc){ try{trackEvent('call_click',{location:'promo'});}catch(_e){} }
            var rv=t.closest('.promo-reveal'); if(rv){ var mw=rv.parentNode; var rt=mw&&mw.querySelector('.promo-reveal-text'); if(rt){ rt.hidden=false; } rv.style.display='none'; }
            var cl=t.closest('.promo-close'); if(cl){ var box=cl.closest('.promo-fixed')||cl.closest('#promo-popup'); if(box){ if(box.id==='promo-popup') box.classList.remove('open'); else box.classList.remove('shown'); _prPad(); } }
            if(t.classList&&t.classList.contains('promo-pop-backdrop')){ var pop=document.getElementById('promo-popup'); if(pop) pop.classList.remove('open'); }
            var ct=t.closest('.promo-cta'); if(ct){ var ip=ct.closest('#promo-popup'); if(ip) ip.classList.remove('open'); }
          });
          document.addEventListener('keydown',function(ev){ if(ev.key==='Escape'){ var pop=document.getElementById('promo-popup'); if(pop&&pop.classList.contains('open')) pop.classList.remove('open'); } });
        }
        _prTick();
      })();

    })();
    (function(){ var S=C.sections||{};
      var nmEl=document.querySelector('a.brand .nm'); var _SCb=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG)||{}; var BIZ=(_SCb.business||_SCb.name||_SCb.business_name||_SCb.businessName||(nmEl&&nmEl.textContent.trim())||'');
      function tok(s){ return String(s==null?'':s).replace(/\{\{\s*businessName\s*\}\}/g,BIZ); }
      var E=S.emerg||{}; var em=document.querySelector('.emerg');
      if(em){
        if(E.on===false){ em.style.display='none'; }
        else { em.style.display=''; }
        var ea=em.querySelector('a')||em.__lpEmergA||document.getElementById('emergCall');
        if(ea){
          em.__lpEmergA=ea;
          var _emPh=(C.phone||((typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)||'')||'');
          if(_emPh) ea.setAttribute('href','tel:'+String(_emPh).replace(/\s+/g,''));
        }
        var _emCallOn=(E.callOn!==false);
        if(E.text!=null){
          var _emMsg=String(E.text);
          em.textContent=_emCallOn?(_emMsg+(_emMsg?' ':'')):_emMsg;
          if(_emCallOn&&ea){ ea.style.display=''; em.appendChild(ea); }
        } else if(ea){
          if(_emCallOn){ ea.style.display=''; if(!em.contains(ea)) em.appendChild(ea); }
          else { ea.style.display='none'; }
        }
        function _emHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        var _emSticky=(E.sticky===true);
        var _emTrans=(E.bgTransparent===true||E.bg==='transparent');
        em.classList.toggle('emerg-sticky',_emSticky);
        em.classList.toggle('emerg-transparent',_emTrans);
        document.documentElement.classList.toggle('lp-emerg-sticky',_emSticky);
        if(_emTrans){
          em.style.setProperty('--emerg-bg','transparent');
          em.style.setProperty('background','transparent','important');
        } else {
          var _ebg=_emHex(E.bg);
          if(_ebg){ em.style.setProperty('--emerg-bg',_ebg); em.style.setProperty('background',_ebg,'important'); }
          else { em.style.removeProperty('--emerg-bg'); em.style.removeProperty('background'); }
        }
        var _efg=_emHex(E.fg); if(_efg) em.style.setProperty('--emerg-fg',_efg); else em.style.removeProperty('--emerg-fg');
        if(_emSticky){ em.style.setProperty('position','sticky','important'); em.style.top='var(--promo-float-h,0px)'; }
        else { em.style.removeProperty('position'); em.style.removeProperty('top'); }
        function _emSyncH(){ var _vis=false; try{ _vis=_emSticky&&em&&em.style.display!=='none'&&getComputedStyle(em).display!=='none'; }catch(_e){ _vis=_emSticky; } var _h=_vis?(em.offsetHeight||0):0; document.documentElement.style.setProperty('--emerg-sticky-h',_h?(_h+'px'):'0px'); }
        _emSyncH();
        if(!em.__lpEmResize){ em.__lpEmResize=function(){ _emSyncH(); }; window.addEventListener('resize',em.__lpEmResize,{passive:true}); }
      } else {
        document.documentElement.classList.remove('lp-emerg-sticky');
        document.documentElement.style.setProperty('--emerg-sticky-h','0px');
      }
      var Q=S.quote||{}; var qs=document.querySelector('[data-sec="quote"]'); if(qs){ var _qc=qs.querySelector('.qcard'); if(_qc){ if(Q.formStyle==='feature') _qc.classList.add('qcard-feature'); else _qc.classList.remove('qcard-feature'); }
        (function(){ function _qsc(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^[a-zA-Z]{2,20}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; } function _qhx(v){ var m=/^#([0-9a-fA-F]{6})$/.exec(String(v||'').trim()); if(!m) return null; var n=parseInt(m[1],16); return [(n>>16)&255,(n>>8)&255,n&255]; } function _qf(name,cls,val){ var c=_qsc(val); if(c){ qs.style.setProperty(name,c); qs.classList.add(cls); } else { qs.style.removeProperty(name); qs.classList.remove(cls); } return c; } _qf('--qf-bg','qf-bg',Q.bg); _qf('--qf-input-bg','qf-ibg',Q.inputBg); _qf('--qf-input-border','qf-ibd',Q.inputBorder); _qf('--qf-label','qf-lbl',Q.label); _qf('--qf-text','qf-txt',Q.text); _qf('--qf-success','qf-suc',Q.success); var _acc=_qf('--qf-accent','qf-acc',Q.accent); _qf('--qf-error','qf-err',Q.error); var _ico=_qf('--qf-icon','qf-icon',Q.iconColor); var _isc=parseInt(Q.iconScale,10); if(isNaN(_isc)) _isc=100; qs.style.setProperty('--qf-icon-size',Math.round(23*Math.max(50,Math.min(250,_isc))/100)+'px'); var _bgo=parseInt(Q.bgOpacity,10); if(isNaN(_bgo)) _bgo=100; qs.style.setProperty('--qf-bg-opacity',Math.max(0,Math.min(100,_bgo))+'%'); if(Q.formStrokeOn===true){ var _st=_qsc(Q.formStroke)||_qsc((C.theme&&C.theme.pipe)||'')||'#1f7bb8'; qs.style.setProperty('--qf-stroke',_st); qs.style.setProperty('--qf-stroke-w','2px'); qs.classList.add('qf-stroke'); } else { qs.style.removeProperty('--qf-stroke'); qs.style.removeProperty('--qf-stroke-w'); qs.classList.remove('qf-stroke'); } var _ag=_qhx(Q.accent); if(_ag) qs.style.setProperty('--qf-accent-glow','rgba('+_ag[0]+','+_ag[1]+','+_ag[2]+',.18)'); else qs.style.removeProperty('--qf-accent-glow'); var _eg=_qhx(Q.error); if(_eg) qs.style.setProperty('--qf-error-glow','rgba('+_eg[0]+','+_eg[1]+','+_eg[2]+',.16)'); else qs.style.removeProperty('--qf-error-glow'); var _bt=qs.querySelector('.btn-call'); if(_bt){ var _bbg=_qsc(Q.btnBg),_btx=_qsc(Q.btnText),_bhv=_qsc(Q.btnHover); _bt.style.background=''; _bt.style.color=''; if(_bbg){ qs.style.setProperty('--qf-btn-bg',_bbg); _bt.classList.add('qf-bbg'); } else { qs.style.removeProperty('--qf-btn-bg'); _bt.classList.remove('qf-bbg'); } if(_btx){ qs.style.setProperty('--qf-btn-text',_btx); _bt.classList.add('qf-btxt'); } else { qs.style.removeProperty('--qf-btn-text'); _bt.classList.remove('qf-btxt'); } if(Q.btnHoverOff===true){ var _ob=_bbg||(Q.formStyle==='feature'?'#ffffff':'var(--hivis)'); qs.style.setProperty('--qf-btn-hover',_ob); _bt.classList.add('qf-bhov'); } else if(_bhv){ qs.style.setProperty('--qf-btn-hover',_bhv); _bt.classList.add('qf-bhov'); } else { qs.style.removeProperty('--qf-btn-hover'); _bt.classList.remove('qf-bhov'); } if(Q.btnShadowOff===true||(Q.btnShadowOn!==true&&!_qhx(Q.btnShadow))){ _bt.classList.add('qf-noshadow'); _bt.classList.remove('qf-bsh','has-glow'); qs.style.removeProperty('--qf-btn-shadow'); _bt.style.removeProperty('--btn-call-glow'); } else { _bt.classList.remove('qf-noshadow'); var _bsh=_qhx(Q.btnShadow)||_qhx((C.theme&&C.theme.hivis)||''); if(_bsh){ qs.style.setProperty('--qf-btn-shadow','rgba('+_bsh[0]+','+_bsh[1]+','+_bsh[2]+',.4)'); _bt.style.setProperty('--btn-call-glow','rgba('+_bsh[0]+','+_bsh[1]+','+_bsh[2]+',.4)'); _bt.classList.add('qf-bsh','has-glow'); } else { qs.style.removeProperty('--qf-btn-shadow'); _bt.style.removeProperty('--btn-call-glow'); _bt.classList.remove('qf-bsh','has-glow'); } } } (function(){ function _qHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; } function _qSet(n,v){ if(v) qs.style.setProperty(n,v); else qs.style.removeProperty(n); } _qSet('--quote-eyebrow', _qHex(Q.eyebrowColor)||_acc||''); _qSet('--quote-heading', _qHex(Q.headingColor)); _qSet('--quote-intro', _qHex(Q.introColor)); var _eb=qs.querySelector('.eyebrow'); if(_eb){ var _ec=_qHex(Q.eyebrowColor)||_acc||''; if(_ec) _eb.style.color=_ec; else _eb.style.removeProperty('color'); } var _qh2=qs.querySelector('h2'); if(_qh2){ var _hc=_qHex(Q.headingColor); if(_hc) _qh2.style.color=_hc; else _qh2.style.removeProperty('color'); } var _ls=qs.querySelector('.lead-sub'); if(_ls){ var _ic=_qHex(Q.introColor); if(_ic) _ls.style.color=_ic; else _ls.style.removeProperty('color'); } })(); var _fc=qs.querySelector('#formCall'); if(_fc) _fc.style.color=_acc||'var(--pipe)'; })();
        if(Q.eyebrow!=null){ var _qeb=qs.querySelector('.eyebrow'); if(_qeb) _qeb.textContent=Q.eyebrow; }
        if(Q.heading!=null){ var _qh2t=qs.querySelector('h2'); if(_qh2t) _qh2t.textContent=Q.heading; }
        if(Q.sub!=null){ var ls=qs.querySelector('.lead-sub'); if(ls) ls.textContent=Q.sub; }
        if(Array.isArray(Q.points)){ var ul=qs.querySelector('.q-points'); if(ul) ul.innerHTML=Q.points.filter(function(x){return x&&x.text&&x.on!==false;}).map(function(x){return '<li><span class="t">'+(x.icon&&window.LP_ICONS&&window.LP_ICONS[x.icon]?'<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+window.LP_ICONS[x.icon]+'</svg>':'\u2713')+'</span>'+esc(x.text)+'</li>';}).join(''); }
        if(Q.button!=null){ var bt=qs.querySelector('.btn-call'); if(bt) bt.textContent=Q.button; } var _qLbl=function(forId,val){ if(val==null) return; var _l=qs.querySelector('label[for="'+forId+'"]'); if(_l) _l.textContent=val; }; if(Q.formTitle!=null){ var _qh=qs.querySelector('#quoteForm h3'); if(_qh) _qh.textContent=Q.formTitle; } _qLbl('name',Q.lblName); _qLbl('phone',Q.lblPhone); _qLbl('job',Q.lblJob); _qLbl('suburb',Q.lblSuburb); _qLbl('detail',Q.lblDetail); if(Q.suburbPh!=null){ var _qsb=qs.querySelector('#suburb'); if(_qsb) _qsb.setAttribute('placeholder',Q.suburbPh); } if(Q.detailPh!=null){ var _qdt=qs.querySelector('#detail'); if(_qdt) _qdt.setAttribute('placeholder',Q.detailPh); } if(Q.namePh!=null){ var _qnm=qs.querySelector('#name'); if(_qnm) _qnm.setAttribute('placeholder',Q.namePh); } if(Q.phonePh!=null){ var _qpn=qs.querySelector('#phone'); if(_qpn) _qpn.setAttribute('placeholder',Q.phonePh); } (function(){ function _shown(sk){ return Q[sk]!==false; } function _vis(id,sk){ var wrap=qs.querySelector('.ff[data-qf="'+id+'"]')||(qs.querySelector('#'+id)&&qs.querySelector('#'+id).closest('.ff')); if(!wrap) return; var on=_shown(sk); if(on){ wrap.classList.remove('qf-off'); wrap.removeAttribute('hidden'); } else { wrap.classList.add('qf-off'); wrap.setAttribute('hidden',''); } var el=qs.querySelector('#'+id); if(el&&!on){ el.removeAttribute('required'); el.value=''; } } _vis('name','showName'); _vis('phone','showPhone'); _vis('email','showEmail'); _vis('job','showJob'); _vis('suburb','showSuburb'); _vis('detail','showDetail'); function _rq(id,key,df,sk){ var el=qs.querySelector('#'+id); if(!el) return; if(!_shown(sk)){ el.removeAttribute('required'); return; } var on=(Q[key]===true)||(Q[key]==null&&df); if(on) el.setAttribute('required',''); else el.removeAttribute('required'); } _rq('name','reqName',true,'showName'); _rq('phone','reqPhone',true,'showPhone'); _rq('email','reqEmail',true,'showEmail'); _rq('job','reqJob',false,'showJob'); _rq('suburb','reqSuburb',false,'showSuburb'); _rq('detail','reqDetail',false,'showDetail'); var _xh=qs.querySelector('#quoteExtraFields'); if(_xh){ _lpQxRender(_xh, Q); } })(); if(Q.successTitle!=null){ var _qsc=qs.querySelector('#quoteSuccess .big'); if(_qsc) _qsc.textContent=Q.successTitle; } (function(){ var _fine=qs.querySelector('.q-fine'); if(!_fine) return; var _ph=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)?SITE_CONFIG.phone:''; var _lead=(Q.fineText!=null?Q.fineText:'Genuine emergency? Don’t wait —'); var _ct=(Q.callText!=null&&String(Q.callText).trim())?Q.callText:'call us now'; var _on=(Q.callOn!==false); if(!_on||!_ph){ _fine.textContent=_lead; return; } _fine.innerHTML=esc(_lead)+(_lead?' ':'')+'<a id="formCall" href="tel:'+esc(_ph)+'" style="color:var(--pipe);font-weight:700">'+esc(_ct)+'</a>.'; var _fc=_fine.querySelector('#formCall'); if(_fc) _fc.addEventListener('click',function(){ try{ trackEvent('call_click',{location:'quote_form'}); }catch(_e){} }); })();
      try{
        var MB=(C.sections&&C.sections.mobileBar)||null;
        var _bar=document.getElementById('mobileBar');
        if(_bar){
          var _SC=(typeof SITE_CONFIG!=='undefined')?SITE_CONFIG:{};
          var _rawPhone=_SC.phone||'';
          var _dig=function(s){return String(s||'').replace(/[^0-9+]/g,'');};
          var _wa=function(s){return String(s||'').replace(/[^0-9]/g,'');};
          var _track=function(ev,extra){ try{ trackEvent(ev,extra||{location:'mobile_bar'}); }catch(_e){} };
          var _lpmWasOpen=!!document.querySelector('.lpm-panel.lpm-open');
          Array.prototype.forEach.call(document.querySelectorAll('.lpm-backdrop,.lpm-panel'),function(_oe){ if(_oe.parentNode) _oe.parentNode.removeChild(_oe); });
          var _btns=[]; var _menuExtras=[];
          var _menuOn=!!(MB&&MB.on!==false&&MB.menu&&MB.menu.on);
          if(MB && MB.on!==false){
            var B=MB.buttons||{};
            var _c=B.call||{}; if(_c.on!==false){ var _cn=(_c.source==='custom'&&_dig(_c.number))?_dig(_c.number):_dig(_rawPhone); if(_cn) _btns.push({href:'tel:'+_cn,icon:_c.icon||'phone',label:_c.label||'Call',ev:'call_click'}); }
            var _d=B.directions||{}; var _mhAd=(_SC.sections&&_SC.sections.mapHours&&_SC.sections.mapHours.address)||''; var _addr=String(_d.address||'').trim()||String(_SC.address||'').trim()||String(_mhAd).trim()||String(_SC.businessName||_SC.name||'').trim(); if(_d.on&&_addr){ _btns.push({href:'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(_addr),target:'_blank',icon:_d.icon||'navigation',label:_d.label||'Directions',ev:'directions_click'}); }
            var _m=B.message||{}; if(_m.on){ var _mh=(_m.kind==='whatsapp')?('https://wa.me/'+_wa(_m.number||_rawPhone)):('sms:'+_dig(_m.number||_rawPhone)); _btns.push({href:_mh,target:(_m.kind==='whatsapp'?'_blank':''),icon:_m.icon||(_m.kind==='whatsapp'?'whatsapp':'message-circle'),label:_m.label||'Text',ev:'message_click'}); }
            var _ml=B.mail||{}; if(_ml.on){ _btns.push({scroll:1,icon:_ml.icon||'mail',label:_ml.label||'Enquire',ev:'mail_click'}); }
            (MB.extras||[]).forEach(function(x){ if(!x||x.on===false) return; var t=x.type||'link', v=String(x.value||'').trim(), href,target='',ev,dic; if(t==='social'){ if(!v) return; href=v; target='_blank'; ev='social_click'; dic='share-2'; } else if(t==='whatsapp'){ href='https://wa.me/'+_wa(v||_rawPhone); target='_blank'; ev='message_click'; dic='whatsapp'; } else if(t==='sms'){ href='sms:'+_dig(v||_rawPhone); ev='message_click'; dic='message-circle'; } else { if(!v) return; href=v; target=(x.opens==='_blank'?'_blank':'_self'); ev='custom_click'; dic='external-link'; } var _xb={href:href,target:target,icon:x.icon||dic,label:x.label||'',ev:ev}; if(x.inMenu&&_menuOn){ _menuExtras.push(_xb); } else { _btns.push(_xb); } });
            if(_menuOn){ var _MM=MB.menu; _btns.push({menu:1,icon:_MM.triggerIcon||'menu',label:_MM.triggerLabel||'Menu',image:(_MM.trigger==='image'?(_MM.triggerImage||''):'')}); }
          }
          if(_btns.length){
            _bar.className='mobile-call lab-'+((MB.labelMode==='beside'||MB.labelMode==='icon')?MB.labelMode:'under');
            _bar.style.display=''; try{document.documentElement.classList.add('lp-has-mobile-bar');}catch(_e){}
            _bar.innerHTML='<div class="mc-row">'+_btns.map(function(b){ if(b.menu){ var _mi=(b.image?'<img class="mc-img" src="'+esc(b.image)+'" alt="">':lpIcon(b.icon))+(b.label?'<span>'+esc(b.label)+'</span>':''); return '<button type="button" class="mc-btn" data-mc-menu="1">'+_mi+'</button>'; } var _in=lpIcon(b.icon)+(b.label?'<span>'+esc(b.label)+'</span>':''); if(b.scroll){ return '<button type="button" class="mc-btn" data-mc-scroll="1" data-mc-ev="'+b.ev+'">'+_in+'</button>'; } var _t=b.target?(' target="'+b.target+'" rel="noopener"'):''; return '<a class="mc-btn" href="'+esc(b.href)+'"'+_t+' data-mc-ev="'+b.ev+'">'+_in+'</a>'; }).join('')+'</div>';
            if(MB.bg){ _bar.style.background=MB.bg; }
            Array.prototype.forEach.call(_bar.querySelectorAll('[data-mc-ev]'),function(el){ el.addEventListener('click',function(ev){ if(el.getAttribute('data-mc-scroll')){ ev.preventDefault(); var t=document.querySelector('[data-sec="quote"]')||document.getElementById('quoteForm'); if(t&&t.scrollIntoView) t.scrollIntoView({behavior:'smooth',block:'start'}); } _track(el.getAttribute('data-mc-ev')); }); });
            if(_menuOn){ try{
              var M=MB.menu; var _items=(MB.menuItems||[]).filter(function(it){return it&&it.on!==false;});
              var _bd=document.createElement('div'); _bd.className='lpm-backdrop';
              var _pn=document.createElement('div');
              var _sty=(M.style==='mega')?'mega':'drawer';
              var _cls='lpm-panel lpm-'+_sty; if(_sty==='drawer') _cls+=' lpm-'+(M.side==='left'?'left':'right');
              if(M.bgType==='image'&&M.bgImage){ _cls+=' bg-img'; } else if(M.bgType==='transparent'){ _cls+=' bg-trans'; }
              _pn.className=_cls;
              if(M.bgType==='image'&&M.bgImage){ _pn.style.backgroundImage='url("'+String(M.bgImage).replace(/"/g,'')+'")'; } else if(M.bgType!=='transparent'){ var _bgc=String(M.bgColour||'').trim(); if(/^[0-9a-fA-F]{6}$/.test(_bgc)||/^[0-9a-fA-F]{3}$/.test(_bgc)) _bgc='#'+_bgc; _pn.style.background=_bgc||'#11161f'; }
              var _ih=_items.map(function(it){ var _ic=lpIcon(it.icon||'chevron-right'); var _lb='<span>'+esc(it.label||'')+'</span>'; var _ty=it.type||'link';
                if(_ty==='call'){ return '<a class="lpm-item" href="tel:'+_dig(_rawPhone)+'" data-lpm data-lpm-type="call" data-lpm-label="'+esc(it.label||'')+'">'+_ic+_lb+'</a>'; }
                if(_ty==='scroll'){ return '<button type="button" class="lpm-item" data-lpm data-lpm-type="scroll" data-lpm-target="'+esc(String(it.value||'').replace(/^#/,''))+'" data-lpm-label="'+esc(it.label||'')+'">'+_ic+_lb+'</button>'; }
                if(_ty==='quote'){ return '<button type="button" class="lpm-item" data-lpm data-lpm-type="quote" data-lpm-target="quote" data-lpm-label="'+esc(it.label||'')+'">'+_ic+_lb+'</button>'; }
                var _v=String(it.value||'').trim(); var _tg=(it.opens==='_blank'?' target="_blank" rel="noopener"':''); return '<a class="lpm-item" href="'+esc(_v)+'"'+_tg+' data-lpm data-lpm-type="link" data-lpm-label="'+esc(it.label||'')+'">'+_ic+_lb+'</a>';
              }).join('');
              if(_menuExtras.length){ _ih += _menuExtras.map(function(b){ var _ic2=lpIcon(b.icon||'chevron-right'); var _lb2='<span>'+esc(b.label||'')+'</span>'; var _tg2=(b.target==='_blank'?' target="_blank" rel="noopener"':''); return '<a class="lpm-item" href="'+esc(b.href)+'"'+_tg2+' data-lpm data-lpm-type="link" data-lpm-label="'+esc(b.label||'')+'">'+_ic2+_lb2+'</a>'; }).join(''); }
              _pn.innerHTML='<button type="button" class="lpm-close" aria-label="Close menu">'+lpIcon('x')+'</button>'+(_sty==='mega'?'<div class="lpm-grid">'+_ih+'</div>':_ih);
              document.body.appendChild(_bd); document.body.appendChild(_pn);
              var _open=function(){ _bd.classList.add('lpm-open'); _pn.classList.add('lpm-open'); _track('menu_open'); }; if(_lpmWasOpen){ setTimeout(function(){ _bd.classList.add('lpm-open'); _pn.classList.add('lpm-open'); },0); }
              var _close=function(){ _bd.classList.remove('lpm-open'); _pn.classList.remove('lpm-open'); };
              _bd.addEventListener('click',_close);
              var _cbtn=_pn.querySelector('.lpm-close'); if(_cbtn) _cbtn.addEventListener('click',_close);
              Array.prototype.forEach.call(_pn.querySelectorAll('[data-lpm]'),function(el){ el.addEventListener('click',function(ev){ var t=el.getAttribute('data-lpm-type'); if(t==='scroll'||t==='quote'){ ev.preventDefault(); var nm=el.getAttribute('data-lpm-target'); var tg=nm?document.querySelector('[data-sec="'+nm+'"]'):null; if(tg&&tg.scrollIntoView) tg.scrollIntoView({behavior:'smooth',block:'start'}); } _close(); _track('menu_click',{type:t,label:el.getAttribute('data-lpm-label')||''}); }); });
              var _mtrig=_bar.querySelector('[data-mc-menu]'); if(_mtrig) _mtrig.addEventListener('click',function(){ (_pn.classList.contains('lpm-open')?_close:_open)(); });
            }catch(_menErr){} }
          } else { _bar.style.display='none'; _bar.innerHTML=''; try{document.documentElement.classList.remove('lp-has-mobile-bar');}catch(_e){} }
        }
      }catch(_mbErr){}
      }
      var F=(S.footer)||{};
      var ft=document.querySelector('footer.site')||document.querySelector('footer[data-sec="footer"]'); if(ft){
        try{ if(!ft.classList.contains('site')) ft.classList.add('site'); }catch(_fc){}

        if(!ft.querySelector('.footer-top')){
          ft.innerHTML='<div class="wrap-wide"><div class="footer-top"><div class="f-brand"><a class="brand foot-logo-link" href="#top"><span class="foot-logo-wrap" hidden></span><span class="mark"></span><span class="nm" style="color:#fff"></span></a><p class="f-tagline-brand" hidden></p><p class="blurb foot-blurb"></p></div><nav class="f-nav" aria-label="Footer"></nav><div class="f-support"><div class="f-support-copy"><div class="f-support-lead"><h4>Australian support</h4><p class="help">We are here to help.</p></div><div class="f-support-contacts"></div></div><div class="f-support-map" aria-hidden="true"></div></div></div><div class="footer-bottom"><p class="f-tagline"><span class="f-tagline-lead"></span> <span class="f-tagline-accent"></span></p><div class="f-bottom-meta"><div class="f-legal foot-legal"></div><nav class="f-links" aria-label="Legal"></nav></div></div></div>';
        }

        function _fHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; }
        var bg=_fHex(F.bg); if(bg) ft.style.setProperty('--foot-bg',bg); else ft.style.removeProperty('--foot-bg');
        var acc=_fHex(F.accentColor||F.accent); if(acc) ft.style.setProperty('--foot-accent',acc); else ft.style.removeProperty('--foot-accent');
        var ink=_fHex(F.inkColor||F.ink); if(ink){ ft.style.setProperty('--mkt-foot-ink',ink); } else { ft.style.removeProperty('--mkt-foot-ink'); }
        var muted=_fHex(F.mutedColor||F.muted); if(muted){ ft.style.setProperty('--mkt-foot-muted',muted); ft.style.setProperty('--mkt-foot-soft',muted); ft.style.setProperty('--mkt-foot-faint',muted); } else { ft.style.removeProperty('--mkt-foot-muted'); ft.style.removeProperty('--mkt-foot-soft'); ft.style.removeProperty('--mkt-foot-faint'); }
        var mapC=_fHex(F.mapColor||F.map); if(mapC){ ft.style.setProperty('--mkt-foot-map',mapC); } else { ft.style.removeProperty('--mkt-foot-map'); }
        ft.style.setProperty('--foot-col-case', F.columnTitleCaps===true?'uppercase':'none');
        ft.style.setProperty('--foot-support-case', F.supportTitleCaps===true?'uppercase':'none');
        var showBrand=F.showBrand!==false, showNav=F.showNav!==false, showSupport=F.showSupport!==false;
        var showTagline=F.showTagline!==false, showLegal=F.showLegal!==false, showLinks=F.showLegalLinks!==false;
        var siteFooterOn=F.on!==false;
        var lpInFooter=siteFooterOn && (F.leadpagesLogoInFooter===true || F.lpLogoInFooter===true);
        ft.classList.toggle('foot-hide-brand', !showBrand);
        ft.classList.toggle('foot-hide-nav', !showNav);
        ft.classList.toggle('foot-hide-support', !showSupport);
        ft.classList.toggle('foot-hide-support-m', F.showSupportMobile===false);
        ft.classList.toggle('foot-hide-tagline', !showTagline);
        ft.classList.toggle('foot-hide-legal', !showLegal && !(lpInFooter && showLinks));
        ft.classList.toggle('foot-hide-links', !showLinks && !lpInFooter);
        ft.classList.toggle('foot-lp-logo-slot', lpInFooter);
        // Logo
        var brandA=ft.querySelector('.f-brand a.brand')||ft.querySelector('.f-brand .brand')||ft.querySelector('footer a.brand');
        if(brandA){ brandA.classList.add('foot-logo-link'); }
        var logoWrap=ft.querySelector('.foot-logo-wrap');
        if(brandA&&!logoWrap){
          brandA.innerHTML='<span class="foot-logo-wrap" hidden></span><span class="mark"></span><span class="nm" style="color:#fff"></span>';
          logoWrap=brandA.querySelector('.foot-logo-wrap');
        }
        var mark=brandA&&brandA.querySelector('.mark');
        var nm=brandA&&brandA.querySelector('.nm');
        var customLogo=(F.logoImage&&String(F.logoImage).trim())||'';
        var useCustom=(F.logoMode==='custom'&&customLogo);
        var siteLogoUrl=(C.logo&&(C.logo.imageUrl||C.logo.url))||'';
        var logoMode=(C.logo&&C.logo.mode)||'';
        var useSite=(F.logoMode!=='text'&&F.logoMode!=='custom'&&!!siteLogoUrl&&logoMode!=='mark'&&logoMode!=='text');
        var logoUrl=useCustom?customLogo:(useSite?siteLogoUrl:'');
        var logoH=parseInt(F.logoHeight!=null?F.logoHeight:72,10); if(isNaN(logoH)) logoH=72; logoH=Math.max(24,Math.min(160,logoH));
        var logoHM=parseInt(F.logoHeightM!=null?F.logoHeightM:Math.round(logoH*0.78),10); if(isNaN(logoHM)) logoHM=Math.round(logoH*0.78); logoHM=Math.max(20,Math.min(120,logoHM));
        var lx=parseInt(F.logoOffsetX!=null?F.logoOffsetX:0,10)||0;
        var ly=parseInt(F.logoOffsetY!=null?F.logoOffsetY:0,10)||0;
        var lxM=(F.logoOffsetXM!=null&&F.logoOffsetXM!=='')?(parseInt(F.logoOffsetXM,10)||0):lx;
        var lyM=(F.logoOffsetYM!=null&&F.logoOffsetYM!=='')?(parseInt(F.logoOffsetYM,10)||0):ly;
        ft.style.setProperty('--foot-logo-h', logoH+'px');
        ft.style.setProperty('--foot-logo-h-m', logoHM+'px');
        ft.style.setProperty('--foot-logo-x', lx+'px');
        ft.style.setProperty('--foot-logo-y', ly+'px');
        ft.style.setProperty('--foot-logo-x-m', lxM+'px');
        ft.style.setProperty('--foot-logo-y-m', lyM+'px');
        if(logoWrap){
          logoWrap.style.setProperty('--foot-logo-h', logoH+'px');
          logoWrap.style.setProperty('--foot-logo-h-m', logoHM+'px');
          logoWrap.style.setProperty('--foot-logo-x', lx+'px');
          logoWrap.style.setProperty('--foot-logo-y', ly+'px');
          logoWrap.style.setProperty('--foot-logo-x-m', lxM+'px');
          logoWrap.style.setProperty('--foot-logo-y-m', lyM+'px');
          logoWrap.style.removeProperty('transform');
          if(logoUrl){
            logoWrap.hidden=false; logoWrap.removeAttribute('hidden');
            logoWrap.innerHTML='<img class="foot-logo-img" src="'+esc(logoUrl)+'" alt="'+esc((C.businessName||C.logo&&C.logo.text)||'')+'">';
            if(mark) mark.style.display='none'; if(nm) nm.style.display='none';
          } else {
            logoWrap.hidden=true; logoWrap.setAttribute('hidden','');
            logoWrap.innerHTML='';
            if(mark) mark.style.display=''; if(nm){ nm.style.display=''; if(C.businessName||(C.logo&&C.logo.text)) nm.textContent=C.logo&&C.logo.text||C.businessName; }
          }
        }
        var brandTag=ft.querySelector('.f-tagline-brand');
        if(brandTag){
          var bt=(F.brandTagline!=null?String(F.brandTagline):'').trim();
          var bta=(F.brandTaglineAccent!=null?String(F.brandTaglineAccent):'').trim();
          if(bt||bta){ brandTag.hidden=false; brandTag.innerHTML=esc(bt)+(bta?(' <span class="acc">'+esc(bta)+'</span>'):''); }
          else { brandTag.hidden=true; brandTag.textContent=''; }
        }
        var blurbText=F.blurb!=null?String(tok(F.blurb)).trim():'';
        var fp=ft.querySelector('.foot-blurb')||ft.querySelector('.blurb');
        if(fp){ fp.textContent=blurbText; fp.hidden=!blurbText; }
        // Nav columns
        var nav=ft.querySelector('.f-nav');
        if(nav){
          var cols=Array.isArray(F.columns)?F.columns:[];
          if(!cols.length && Array.isArray(F.services)){
            cols=[{on:true,title:(F.servicesTitle||'Services'),links:F.services}];
          }
          function _ftResolveHref(l){
            if(!l) return null;
            var act=String(l.action||l.linkAction||'url').toLowerCase();
            if(act==='none'||act==='off') return null;
            if(act==='scroll'||act==='section'){
              var t=String(l.target||l.linkTarget||l.href||'quote').replace(/^#/,'').trim()||'quote';
              return '#'+t;
            }
            if(act==='page'){
              var slug=String(l.page||l.linkPage||'').replace(/^\/+/,'').trim();
              return slug?('/'+slug):null;
            }
            var u=String(l.href||l.url||l.linkUrl||'').trim();
            return u||null;
          }
          nav.innerHTML=cols.filter(function(col){return col&&col.on!==false;}).map(function(col){
            var mode=(col.mode==='card'||col.mode==='textbox')?'card':'links';
            var span=(+col.span===2||col.span==='2'||col.colSpan===2)?'2':'1';
            var spanCls=span==='2'?' f-col-span-2':'';
            var hideM=col.hideOnMobile===true?' lp-hide-mobile':'';
            if(mode==='card'){
              var txt=String(col.cardText!=null?col.cardText:(col.body||'')).trim();
              var strokeOn=col.cardStroke!==false;
              var bg=(col.cardBg&&String(col.cardBg).trim())||'';
              var sc=(col.cardStrokeColor&&String(col.cardStrokeColor).trim())||'';
              var linkOn=col.cardLinkOn===true;
              var href=linkOn?_ftResolveHref({action:col.cardLinkAction||'url',href:col.cardLinkUrl||col.cardLinkHref||'',page:col.cardLinkPage||'',target:col.cardLinkTarget||''}):null;
              var btnLab=String(col.cardLinkLabel||col.cardBtnLabel||'').trim();
              var btnBg=(col.cardBtnBg&&String(col.cardBtnBg).trim())||'';
              var btnFg=(col.cardBtnFg&&String(col.cardBtnFg).trim())||'';
              var btnFill=col.cardBtnFill!==false;
              var btnOutline=col.cardBtnOutline===true;
              var btnStroke=(col.cardBtnStrokeColor&&String(col.cardBtnStrokeColor).trim())||'';
              var btnSw=lpBtnStrokePx(col.cardBtnStrokeWidth||((C.buttonLook&&C.buttonLook.strokeWidth)||'medium'));
              var st=[];
              if(bg) st.push('--f-card-bg:'+bg); if(sc) st.push('--f-card-stroke:'+sc);
              if(!strokeOn) st.push('--f-card-stroke-w:0');
              if(btnFill&&btnBg) st.push('--f-card-btn-bg:'+btnBg);
              if(btnFg) st.push('--f-card-btn-fg:'+btnFg);
              if(btnOutline||btnStroke){
                st.push('--f-card-btn-stroke:'+(btnStroke||btnFg||'currentColor'));
                st.push('--f-card-btn-stroke-w:'+(btnOutline?btnSw:'1.5px'));
              }
              if(!btnFill) st.push('--f-card-btn-bg:transparent');
              var style=st.length?(' style="'+st.join(';')+'"'):'';
              var btnCls='f-col-card-btn'+(btnOutline?' f-col-card-btn-outline':'')+(!btnFill&&!btnOutline?' f-col-card-btn-nofill':'');
              var inner='<h4>'+esc(col.title||'')+'</h4>'+(txt?('<p class="f-col-card-text">'+esc(txt)+'</p>'):'')+(btnLab?('<span class="'+btnCls+'">'+esc(btnLab)+'</span>'):'');
              if(href){
                var _cAct=String(col.cardLinkAction||'url').toLowerCase();
                var _cBlank=col.cardLinkBlank!==false;
                var ext=(_cAct==='url'||_cAct==='link')&&_cBlank;
                return '<div class="f-col f-col-card'+spanCls+hideM+'"><a class="f-col-card-box" href="'+esc(href)+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+style+'>'+inner+'</a></div>';
              }
              return '<div class="f-col f-col-card'+spanCls+hideM+'"><div class="f-col-card-box"'+style+'>'+inner+'</div></div>';
            }
            var links=(Array.isArray(col.links)?col.links:[]).filter(function(l){return l&&l.on!==false&&l.label;});
            return '<div class="f-col'+spanCls+hideM+'"><h4>'+esc(col.title||'')+'</h4>'+links.map(function(l){
              var href=_ftResolveHref(l)||(l.href||'#');
              var _lAct=String(l.action||l.linkAction||'url').toLowerCase();
              var _lBlank=(l.blank!==false && l.linkBlank!==false);
              var ext=(_lAct==='url'||_lAct==='link')&&_lBlank;
              return '<a href="'+esc(href)+'"'+(ext?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(l.label)+'</a>';
            }).join('')+'</div>';
          }).join('');
          var hasSpan=!!nav.querySelector('.f-col-span-2');
          nav.classList.toggle('f-nav-has-span', hasSpan);
        }
        // Support
        var sup=ft.querySelector('.f-support');
        if(sup){
          var st=sup.querySelector('h4'); if(st&&F.supportTitle!=null) st.textContent=String(F.supportTitle).trim()||'Australian support';
          var help=sup.querySelector('.help'); if(help&&F.supportHelp!=null) help.textContent=String(F.supportHelp);
          var map=sup.querySelector('.f-support-map');
          if(map){
            if(!window.__lpFootAuMapHtml && map.querySelector('.f-ico-au')) window.__lpFootAuMapHtml=map.innerHTML;
            var vis=(F.supportVisual==='icon'||F.supportVisual==='image')?F.supportVisual:((F.showSupportMap===false)?'off':'map');
            if(vis==='off'){ map.style.display='none'; map.innerHTML=''; }
            else {
              map.style.display='';
              if(vis==='icon'){
                var ik=(F.supportIcon||'').trim();
                var ip=(ik&&window.LP_ICONS&&window.LP_ICONS[ik])?window.LP_ICONS[ik]:'';
                map.innerHTML=ip?('<div class="f-support-icon"><svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ip+'</svg></div>'):'';
                if(!ip) map.style.display='none';
              } else if(vis==='image'){
                var iu=String(F.supportImage||'').trim();
                map.innerHTML=iu?('<img class="f-support-img" src="'+esc(iu)+'" alt="">'):'';
                if(!iu) map.style.display='none';
              } else {
                map.innerHTML=window.__lpFootAuMapHtml||('<svg class="f-ico-au" viewBox="0 0 674.71 628.37" fill="none" aria-hidden="true"><g transform="translate(-36.443 -169.91)" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="m708.4 502.01c0 37.16-11.92 65.02-27.17 90.8-3.57 6.03-8.05 7.41-12.34 12.89-9.93 12.7-5.87 26.34-19.51 36.53-11.91 8.9-14.48 24.4-14.96 40.51-0.23 7.49-16.51-1.37-21.05 3.27-2.6 2.65-11.77-1.05-15.39 0.98-7.92 4.44-14.63 14.82-23.89 19.37-7.4 3.64-12.6-16.52-21.87-15.24-15.76 2.18-33.59-4.74-52.76-3.26-8.96 0.69-12.09-18.46-21.25-17.17-12.83 1.81 0.4-46.57-11.35-37.37-12.99 10.17-7.22-22.08-19.92-22.08-5.47 0 7.66-30.14 2.17-30.19-2.36-0.02-32.59 33.65-33.93 31.7-4.21-6.11-7.87-20.52-15.34-26.81-5.25-4.43-7.9-11.28-13.4-15.09-8.99-6.23-16.11-2.36-25.66-7.12-5.77-2.87-11.54-7.1-17.37-6.82-8.84 0.42-14.53 2.38-27.09 3.39-20.5 1.66-34.66 14.44-55.05 14.11-17.02-0.28-31.21 35.1-47.69 32.77-18.03-2.55-32.34 4.29-45.13 4.12-11.01-0.14-20.45 29.56-30.42 25.02-14.24-6.49-36.13 2.41-47.822-13.43-5.486-7.44 12.562-6.29 8.105-15.84-2.685-5.75 0.519-12.17 0.268-19.57-0.192-5.68-3.656-12.27-5.863-17.55-2.267-5.42-7.544-9.92-10.006-16.38-1.976-5.18-0.969-12.2-3.938-17.57-4.309-7.8-11.825-15.42-16.082-22.92-2.189-3.86-1.425-8.14-3.718-11.67-6.669-10.26-17.693-14.85-21.19-23.52-2.934-7.27 20.25 5.54 21.256 0.17 0.721-3.84-6.174-8.59-10.094-16.02-4.882-9.25-7.114-21.28-7.114-25.05 0-9.54-2.331-27.06 0.883-34.25 3.198-7.15 8.255-2.79 14.227-7.64 9.028-7.33 17.724-16.67 30.774-23.07 4.513-2.21 11.229-1.81 16.214-3.81 19.33-7.77 39.47-16.91 57.97-26.47 8.73-4.52 11.2-20.1 19.53-25.23 3.65-2.25-6.66-13.07-3.05-15.43 5.29-3.45 1.29-10.87 6.56-14.56 4.16-2.91 15.25 14.97 19.34 11.85 2.64-2.02-4.04-19.61-1.45-21.77 3.35-2.8 15.21 7.51 18.56 4.62 2.61-2.26-7.96-18.51-5.38-20.86 13.61-12.45 31.83-22.7 47.09-34.28 4.46-3.39 19.79 21.93 24.32 18.69 7.28-5.22 18.8 10.12 25.57 3.38 5.6-5.58-11.58-7.92-6.34-15.39 6.96-9.89 12.74-23.67 24.48-33.89 7.92-6.9 20.45 1.94 29.93-2.47 3.02-1.4 4.15-6.15-0.11-9.64-4.05-3.31-13.5-5.34-11.15-7.84 3.29-3.51 22.32 6.61 33.45 6 5.58-0.31 11.7 4.26 13.25 4.26 5.2 0 11.92 5.49 17.06 5.64 3.63 0.1 5.11-5.18 8.7-5.01 7.95 0.38 11.26 2.97 19.04 3.71 7.4 0.69 4.02 10.28-0.88 15.7-2.52 2.79-16.91 7.68-12.68 13.14 4.31 5.55-14.81 19.29-8.17 23.4 25.99 16.08 49.08 45.95 79.91 53.95 24.99 6.49 26.96-48.57 29.67-73.46 1.71-15.72 17.78-64.12 21.46-53.82 3.84 10.76 7.9 26.5 17.87 47.51 1.72 3.63-0.1 16.99 2.24 20.9 2.39 4 7.19 0.39 11.75 2.08 4.26 1.59 8.24 8.45 11.51 12.52 5.2 6.46-1.54 28.67 4.42 35.58 8.16 9.47 4.05 39.01 13.49 48.28 3.76 3.69 8.43-2.83 12.43 0.6 5.72 4.9 17.56 12.78 21.35 19.42 2.76 4.85-2.74 8.67 1.64 11.97 7.32 5.5 9.42 27.64 16.84 32.44 3.04 1.96 0.69-6.33 8.41-0.84 5.68 4.04 3.43 15.89 7.3 21.06 5.85 7.8 19.16 23.36 23.89 30.4 10.61 15.8 4.65 39.4 4.65 47.67z"/><path d="m597.5 759.96c0 10.34-6.37 16.98-11.64 23.98-4.59 6.1-7.42 13.26-16.28 13.26-6.47 0-6.18-5.39-8.77-8.21-5.04-5.47-8.75-11.87-8.75-24.65 0-11.93-15.51-28.87-4.46-29.61 6.86-0.47 21.8 11.54 29.1 11.54 7.43 0 15.52-5.24 18.61-5.14 4.82 0.16 2.19 7.04 2.19 18.83z"/></g></svg>');
              }
            }
          }
          var contacts=sup.querySelector('.f-support-contacts');
          if(contacts){
            var items=[];
            if(Array.isArray(F.callItems)&&F.callItems.length){
              items=F.callItems.filter(function(s){return s&&s.on!==false&&s.label;});
            } else {
              var ph=(F.supportPhone||C.phoneText||C.phone||'').toString().trim();
              var em=(F.supportEmail||C.email||'').toString().trim();
              if(ph) items.push({label:ph,href:'tel:'+ph.replace(/\s+/g,'')});
              if(em) items.push({label:em,href:'mailto:'+em});
            }
            var phoneSvg='<svg class="f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>';
            var mailSvg='<svg class="f-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>';
            contacts.innerHTML=items.map(function(s,idx){
              var href=s.href||'#'; var isMail=/^mailto:/i.test(href)||(s.label&&String(s.label).indexOf('@')>=0);
              var cls=isMail?'email':'fphone';
              return '<a class="'+cls+'" href="'+esc(href)+'">'+(isMail?mailSvg:phoneSvg)+'<span>'+esc(s.label)+'</span></a>';
            }).join('');
          }
        }
        // Bottom tagline
        var tg=ft.querySelector('.f-tagline');
        if(tg){
          var lead=(F.taglineLead!=null?String(F.taglineLead):'The One website.').trim();
          var accent=(F.taglineAccent!=null?String(F.taglineAccent):'Everything connected.').trim();
          tg.innerHTML='<span class="f-tagline-lead">'+esc(lead)+'</span> <span class="f-tagline-accent">'+esc(accent)+'</span>';
        }
        var legalText=F.legal!=null?String(tok(F.legal)).trim():'';
        var fl=ft.querySelector('.f-legal');
        var linksNav=ft.querySelector('.f-links');
        var ll=Array.isArray(F.legalLinks)?F.legalLinks.filter(function(l){return l&&l.on!==false&&l.label;}):[];
        if(!ll.length){ ll=[{label:'Privacy',href:'https://leadpages.com.au/privacy-policy.html',on:true},{label:'Terms',href:'https://leadpages.com.au/terms-of-use.html',on:true}]; }
        function _fLegalLinkHtml(l){
          return '<a href="'+esc(l.href||'#')+'"'+(String(l.href||'').indexOf('http')===0?' target="_blank" rel="noopener"':'')+'>'+esc(l.label)+'</a>';
        }
        if(fl){
          var parts=[];
          if(legalText) parts.push('<span class="f-copy">'+esc(legalText)+'</span>');
          if(lpInFooter && showLinks && ll.length){
            ll.forEach(function(l){ parts.push(_fLegalLinkHtml(l)); });
          }
          fl.innerHTML=parts.join('<span class="f-pipe" aria-hidden="true"> | </span>');
          fl.classList.toggle('f-legal-piped', lpInFooter && parts.length>1);
          fl.hidden=!parts.length;
        }
        if(linksNav){
          var bottomRow=ft.querySelector('.footer-bottom');
          var metaRow=ft.querySelector('.f-bottom-meta');
          if(lpInFooter){
            linksNav.classList.add('f-links-lp-logo');
            linksNav.setAttribute('aria-label','LeadPages');
            if(!linksNav.querySelector('.foot-lp-logo-host')){
              linksNav.innerHTML='<a class="foot-lp-logo-host" href="https://www.leadpages.com.au" target="_blank" rel="noopener noreferrer" aria-label="LeadPages"></a>';
            }
            /* Sit beside the tagline so tops align with “Safer Homes…” */
            if(bottomRow && linksNav.parentElement!==bottomRow){
              var afterTg=bottomRow.querySelector('.f-tagline');
              if(afterTg&&afterTg.nextSibling) bottomRow.insertBefore(linksNav, afterTg.nextSibling);
              else if(metaRow) bottomRow.insertBefore(linksNav, metaRow);
              else bottomRow.appendChild(linksNav);
            }
            try{ if(typeof _lpMountFooterLogoInto==='function') _lpMountFooterLogoInto(linksNav.querySelector('.foot-lp-logo-host'), C); }catch(_eLp){}
          } else {
            linksNav.classList.remove('f-links-lp-logo');
            linksNav.setAttribute('aria-label','Legal');
            linksNav.innerHTML=showLinks?ll.map(_fLegalLinkHtml).join(''):'';
            if(metaRow && linksNav.parentElement!==metaRow) metaRow.appendChild(linksNav);
          }
        }
        try{
          var _lpfNode=document.getElementById('lpFooter');
          if(_lpfNode){
            if(lpInFooter){ _lpfNode.style.setProperty('display','none','important'); _lpfNode.setAttribute('data-lp-moved','1'); }
            else { _lpfNode.style.removeProperty('display'); _lpfNode.removeAttribute('data-lp-moved'); }
          }
        }catch(_eHide){}
      }
    })();
    (function(){ var S=C.sections||{};
      var H=S.header||{};
      var hp=document.querySelector('.head-phone small'); if(hp&&H.cta!=null) hp.textContent=H.cta;
      var hc=document.getElementById('headCall'); if(hc&&H.button!=null) hc.textContent=H.button;
      var _hcw=document.querySelector('.head-call'); if(_hcw) _hcw.style.display=(H.on===false)?'none':'';
      var _hdrRoot=document.querySelector('header.site');
      if(_hdrRoot){ _hdrRoot.classList.toggle('lp-hdr-cta-hide-m', H.showOnMobile===false); }
      var _hph=document.querySelector('.head-phone');
      var _telRaw=(C.phone||C.phoneText||((typeof SITE_CONFIG!=='undefined'&&(SITE_CONFIG.phone||SITE_CONFIG.phoneText))||'')||'');
      var _telHref=_telRaw?('tel:'+String(_telRaw).replace(/[^\d+]/g,'')):'';
      if(_hph){
        _hph.style.display=(H.showPhone===false)?'none':'';
        var _phEl=_hph.querySelector('a.head-phone-num,a#navPhone,b#navPhone,b,.head-phone-num')||_hph.querySelector('b,a');
        if(_phEl){
          if(_phEl.tagName!=='A'){
            var _a=document.createElement('a');
            _a.className=(_phEl.className?_phEl.className+' ':'')+'head-phone-num';
            if(_phEl.id) _a.id=_phEl.id; else _a.id='navPhone';
            _a.textContent=_phEl.textContent;
            _phEl.parentNode.replaceChild(_a,_phEl); _phEl=_a;
          } else { _phEl.classList.add('head-phone-num'); if(!_phEl.id) _phEl.id='navPhone'; }
          if(_telHref){ _phEl.setAttribute('href',_telHref); } else { _phEl.removeAttribute('href'); }
        }
      }
      if(hc){
        var _act=String(H.action||'call').toLowerCase();
        var _href='#quote';
        if(_act==='form'||_act==='quote'){ _href='#quote'; }
        else if(_act==='scroll'||_act==='section'){
          var _tg=String(H.linkTarget||H.target||'quote').replace(/^#/,'').trim()||'quote';
          _href='#'+_tg;
        }
        else if(_act==='page'){
          var _slug=String(H.linkPage||H.page||'').replace(/^\/+/,'').trim();
          _href=_slug?('/'+_slug):'#';
        }
        else if(_act==='url'||_act==='link'){
          var _u=String(H.linkUrl||H.href||H.url||'').trim();
          if(_u && !/^https?:\/\//i.test(_u) && _u.charAt(0)!=='/' && _u.charAt(0)!=='#') _u='https://'+_u;
          _href=_u||'#';
        }
        else if(_telHref){ _href=_telHref; }
        else { _href='#quote'; }
        hc.setAttribute('href',_href);
        if((_act==='url'||_act==='link') && H.linkBlank!==false){ hc.setAttribute('target','_blank'); hc.setAttribute('rel','noopener noreferrer'); }
        else { hc.removeAttribute('target'); hc.removeAttribute('rel'); }
        (function(){ function _hx(v){ var m=/^#([0-9a-fA-F]{6})$/.exec(String(v||'').trim()); if(!m) return null; var n=parseInt(m[1],16); return [(n>>16)&255,(n>>8)&255,n&255]; }
          function _sc(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; }
          var _hdr=document.querySelector('header.site');
          function _setHdr(name,val){ if(!_hdr) return; if(val) _hdr.style.setProperty(name,val); else _hdr.style.removeProperty(name); }
          var _fill=H.btnFill!==false; var _outline=H.btnOutline===true;
          var _sw=lpBtnStrokePx(H.btnStrokeWidth||((C.buttonLook&&C.buttonLook.strokeWidth)||'medium'));
          _setHdr('--hdr-cta-bg', _fill?(_sc(H.btnBg)||''):'transparent');
          _setHdr('--hdr-cta-fg', _sc(H.btnFg));
          _setHdr('--hdr-cta-border', _sc(H.btnBorder||H.btnStrokeColor)||(_outline?(_sc(H.btnFg)||''):''));
          _setHdr('--hdr-cta-stroke-w', (_outline||_sc(H.btnBorder||H.btnStrokeColor))?_sw:(_fill?'0px':_sw));
          _setHdr('--hdr-phone-fg', _sc(H.phoneFg||H.textColor));
          hc.classList.toggle('lp-btn-outline', _outline);
          hc.classList.toggle('lp-btn-nofill', !_fill && !_outline);
          if(H.glowOn===true){ var _g=_hx(H.glowColor)||_hx(_sc(H.btnBg))||_hx((C.theme&&C.theme.hivis)||'')||[0,0,0]; hc.style.setProperty('--btn-call-glow','rgba('+_g[0]+','+_g[1]+','+_g[2]+',.4)'); hc.classList.add('has-glow'); hc.style.boxShadow=''; }
          else { hc.classList.remove('has-glow'); hc.style.removeProperty('--btn-call-glow'); hc.style.boxShadow='none'; }
        })();
      }
      var Q=S.quote||{}; var qs=document.querySelector('[data-sec="quote"]');
      if(qs){
        if(Q.formTitle!=null){ var qh=qs.querySelector('.qcard h3'); if(qh) qh.textContent=Q.formTitle; }
        var lmap={name:'lblName',phone:'lblPhone',job:'lblJob',suburb:'lblSuburb',detail:'lblDetail'};
        Object.keys(lmap).forEach(function(k){ var v=Q[lmap[k]]; if(v!=null){ var lb=qs.querySelector('label[for="'+k+'"]'); if(lb) lb.textContent=v; } });
        if(Array.isArray(Q.jobOptions)){ var sel=qs.querySelector('#job'); if(sel) sel.innerHTML=Q.jobOptions.filter(function(o){return o&&o.text&&o.on!==false;}).map(function(o){return '<option>'+esc(o.text)+'</option>';}).join(''); }
        if(Q.successTitle!=null){ var bg=qs.querySelector('.q-success .big'); if(bg) bg.textContent=Q.successTitle; } if(Q.successSub!=null||Q.successBody!=null){ var _bs=qs.querySelector('.q-success p'); if(_bs){ var _raw=Q.successSub!=null?Q.successSub:Q.successBody; var _biz=(C&&(C.business||C.businessName))||(typeof SITE_CONFIG!=='undefined'&&(SITE_CONFIG.business||SITE_CONFIG.businessName))||''; var _ph=(C&&(C.phoneText||C.phone))||(typeof SITE_CONFIG!=='undefined'&&(SITE_CONFIG.phoneText||SITE_CONFIG.phone))||''; _bs.textContent=String(_raw).replace(/\{\{businessName\}\}/g,_biz).replace(/\{\{phoneText\}\}/g,_ph).replace(/\{business\}/g,_biz); } }
      }
      ;(function(){ var SE=(C.sections&&C.sections.seoTokens)||{};
        var bn=document.querySelector('a.brand .nm'); var _SCn=(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG)||{}; var brand=(_SCn.business||_SCn.name||_SCn.business_name||_SCn.businessName||(bn&&bn.textContent.trim())||'');
        var phone=((typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG.phone)||(C&&(C.phoneText||C.phone))||'');
        var areas=(C.sections&&C.sections.serviceAreas&&Array.isArray(C.sections.serviceAreas.areas))?C.sections.serviceAreas.areas.filter(function(a){return a&&a.on!==false&&a.name;}).map(function(a){return String(a.name).trim();}):[];
        var suburb=(SE.suburb||SE.city||'');
        if(SE.enableUrlSuburb){ try{ var qp=new URLSearchParams(window.location.search); var rq=qp.get('suburb'); if(rq){ var mt=areas.filter(function(n){return n.toLowerCase()===String(rq).toLowerCase();})[0]; if(mt) suburb=mt; } }catch(_e){} }
        var tok={business:brand,trade:(SE.trade||''),city:(SE.city||''),region:(SE.region||''),suburb:suburb,suburbs:areas.join(', '),phone:phone,year:String(new Date().getFullYear())};
        function mg(str){ return String(str).replace(/\{(\w+)\}/g,function(m,k){ return (k in tok)?tok[k]:m; }); }
        var root=document.getElementById('top');
        if(root){ var wk=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null); var nn,ls=[]; while(nn=wk.nextNode()){ if(nn.nodeValue&&/\{\w+\}/.test(nn.nodeValue)) ls.push(nn); } ls.forEach(function(nd){ var v=nd.nodeValue,nv=mg(v); if(nv!==v) nd.nodeValue=nv; }); }
        if(SE.updateTitle){ var tt=mg(SE.titleTemplate||'{trade} in {suburb} | {business}').replace(/\s*\|\s*$/,'').replace(/^\s*\|\s*/,'').replace(/\s{2,}/g,' ').trim(); if(tt) document.title=tt; }
      })();
    })();
    try{ var __OPTV=['navMenu','beforeAfter','responseCards','projectStats','serviceAreas','reviewHighlights','featuredProjects','premiumGallery','featureStrip','specialOffer','heroBeforeAfter','heroSlider','splitHero','activityCounter','proofStream','projectFeed','jobsFeed','beforeAfterFeed','videoReels','activityTimeline','customerReactions','textBox','aboutUs','seoText','searchCanvas','customHtml','storyTimeline','storyRows','mapHours','ctaBanner']; var __OS=C.sections||{}; __OPTV.forEach(function(__id){ var __n=document.querySelector('[data-sec="'+__id+'"]'); if(!__n) return; var __s=__OS[__id]; if(__s&&__s.on===true){ __n.style.setProperty('display','block','important'); } else { __n.style.setProperty('display','none','important'); } }); }catch(e){}
    try{ if(typeof lpApplyCustomHtml==='function'){ lpApplyCustomHtml((C.sections&&C.sections.customHtml)||{}); } else if(window.lpRefreshCustomHtml){ window.lpRefreshCustomHtml(C); } }catch(e){}
    try{ applySectionAppearances(C); }catch(e){}
    try{ _lpSocialRender(C); }catch(e){}
    /* preview-only section name labels (backend preview iframe carries ?preview=; never the live site) */
    try{
      var __PV=false; try{ __PV=/[?&]preview=/.test(location.search); }catch(_p){}
      var __LB={emerg:'Top Bar',hero:'Hero',heroSlider:'Hero Slider',heroBeforeAfter:'Hero Before/After Slider',trustBar:'Trust Bar',scrollingSponsorBanner:'Scrolling Sponsor Banner',services:'Services',serviceProcess:'How It Works Steps',featureStrip:'Feature Strip',why:'Why Us',area:'Service Area',reviews:'Reviews',promotions:'Promotions',certifications:'Certifications',finance:'Finance Options',estimateBuilder:'Estimate Builder',onlineQuote:'Online Quote',orderStorefront:'Order Storefront',bookingStorefront:'Bookings',customHtml:'Custom HTML',searchCanvas:'SearchCanvas',serviceAreaMap:'Service Area Map',emergencyAvailability:'Emergency Availability',crew:'Team Members',quote:'Quote Form',faq:'FAQ',footer:'Footer',beforeAfter:'Before & After',responseCards:'Response Cards',projectStats:'Project Stats',serviceAreas:'Service Areas',reviewHighlights:'Review Highlights',featuredProjects:'Project Portfolio',premiumGallery:'Premium Gallery',specialOffer:'Special Offer',splitHero:'Split Hero',activityCounter:'Activity Counter',proofStream:'Proof Stream',projectFeed:'Project Feed',jobsFeed:'Jobs Feed',beforeAfterFeed:'Before/After Feed',videoReels:'Video Reels',activityTimeline:'Activity Timeline',customerReactions:'Customer Reactions',textBox:'Text Box',aboutUs:'About Us',navMenu:'Menu',seoText:'SEO Text',instaGallery:'Instagram Gallery',igProjectFeed:'Instagram Feed',bookingCta:'Booking CTA',brandStory:'Brand Story',clientLogos:'Client Logos',packageCompare:'Package Compare',productCollection:'Product Collection',mapHours:'Map & Hours',ctaBanner:'CTA Banner',storyTimeline:'Timeline',storyRows:'Story Rows'};
      if(!__PV){ document.querySelectorAll('.lp-seclabel').forEach(function(__x){ __x.remove(); }); document.documentElement.classList.remove('lp-preview-mode'); }
      else{
        document.documentElement.classList.add('lp-preview-mode');
        if(!document.getElementById('lp-preview-fit-css')){ var __pf=document.createElement('style'); __pf.id='lp-preview-fit-css'; __pf.textContent='html.lp-preview-mode,html.lp-preview-mode body{min-height:0!important;height:auto!important}html.lp-preview-mode body{padding-top:0!important;padding-bottom:0!important}html.lp-preview-mode .mobile-call,html.lp-preview-mode #pf-lightbox,html.lp-preview-mode .pf-lb,html.lp-preview-mode .promo-fixed,html.lp-preview-mode .promo-pop,html.lp-preview-mode #promo-popup{display:none!important}'; document.head.appendChild(__pf); }
        try{ var __pwin=window.parent; if(__pwin&&__pwin!==window&&typeof __pwin.lpPreviewFitFrameHeight==='function'){ setTimeout(__pwin.lpPreviewFitFrameHeight,0); setTimeout(__pwin.lpPreviewFitFrameHeight,400); } }catch(_pf){}
        if(!document.getElementById('lp-seclabel-css')){ var __st=document.createElement('style'); __st.id='lp-seclabel-css'; __st.textContent='.lp-seclabel{position:absolute;top:0;left:0;z-index:99999;background:#111;color:#fff;font:700 11px/1.2 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;letter-spacing:.04em;text-transform:uppercase;padding:4px 9px;border-radius:0 0 9px 0;pointer-events:none;opacity:.94;box-shadow:0 2px 8px rgba(0,0,0,.35);max-width:92%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'; document.head.appendChild(__st); }
        var __lbl=function(){
          document.querySelectorAll('[data-sec]').forEach(function(__sec){
            var __id=__sec.getAttribute('data-sec'); if(!__id) return;
            var __vis=true; try{ var __cs=getComputedStyle(__sec); if(__cs.display==='none'||__cs.visibility==='hidden') __vis=false; }catch(_v){}
            var __old=__sec.querySelector(':scope > .lp-seclabel');
            if(!__vis){ if(__old) __old.remove(); return; }
            if(getComputedStyle(__sec).position==='static') __sec.style.position='relative';
            if(!__old){ __old=document.createElement('div'); __old.className='lp-seclabel'; __sec.appendChild(__old); }
            var __t=(__LB[__id]||__id); if(__old.textContent!==__t) __old.textContent=__t;
          });
        };
        window.__lpSecLabels=__lbl; __lbl();
        /* apps that redraw their own section (hire bar, layouts) drop the tag; put it back */
        if(!window.__lpSecLabelObs&&window.MutationObserver){
          var __lt=null;
          window.__lpSecLabelObs=new MutationObserver(function(){ if(__lt) return; __lt=setTimeout(function(){ __lt=null; try{ __lbl(); }catch(_l){} },120); });
          try{ window.__lpSecLabelObs.observe(document.body,{childList:true,subtree:true}); }catch(_o){}
        }
      }
    }catch(e){}

    try{ _navMenuRender(C); }catch(_eNm2){}
  }
  function _lpMd(t){
    var s=esc(t);
    s=s.replace(/^### (.*)$/gm,'<h3>$1</h3>')
      .replace(/^## (.*)$/gm,'<h2>$1</h2>')
      .replace(/^# (.*)$/gm,'<h2>$1</h2>')
      .replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
      .replace(/^- (.*)$/gm,'<li>$1</li>')
      .replace(/(<li>[\s\S]*?<\/li>)/g,'<ul>$1</ul>');
    // Collapsible FAQs: lines starting with ??? Question
    s=s.replace(/(?:^|\n)\?\?\?\s+(.+)\n([\s\S]*?)(?=(?:\n\?\?\?\s+)|\n(?:<h[23]>)|$)/g,function(_m,q,a){
      var ans=String(a||'').trim().replace(/\n{2,}/g,'</p><p>').replace(/\n/g,' ');
      return '\n<details class="lp-faq"><summary>'+String(q||'').trim()+'</summary><div class="lp-faq-a"><p>'+ans+'</p></div></details>\n';
    });
    s=s.replace(/\n{2,}/g,'</p><p>').replace(/^(?!<[hud])(.+)$/gm,'$1');
    return s;
  }
  function _lpIsPreview(){ try{ return /[?&]preview=/.test(location.search); }catch(e){ return false; } }
  function _lpLiveCfg(){ return window.__lpLiveCfg||SITE_CONFIG; }
  function _lpActivePage(cfg){ try{ cfg=cfg||_lpLiveCfg(); var pages=(cfg&&cfg.pages)||[]; if(!pages.length) return null; var qp=''; try{ qp=new URLSearchParams(location.search).get('page')||''; }catch(e){} var seg=location.pathname.replace(/\/+$/,'').split('/').pop()||''; var slug=String(qp||seg||'').toLowerCase(); if(!slug) return null; var prev=_lpIsPreview(); for(var i=0;i<pages.length;i++){ var p=pages[i]; if(!p||String(p.slug||'').toLowerCase()!==slug) continue; if(p.status==='published'||prev) return p; } return null; }catch(e){ return null; } }
  function _lpPageHasApps(p){ return !!(p&&Array.isArray(p.pageApps)&&p.pageApps.length); }
  function _lpTopTemplate(){ if(!window.__lpTopTpl){ var m=document.getElementById('top'); if(m) window.__lpTopTpl=m.innerHTML; } return window.__lpTopTpl||''; }
  /** Strip Custom HTML runtime attrs/content from a cloned section so applyCfg can remount cleanly. */
  function _lpResetCustomHtmlClone(node){
    if(!node||!node.querySelectorAll) return node;
    var mounts=node.querySelectorAll('[data-lp-custom-html]');
    for(var i=0;i<mounts.length;i++){
      var m=mounts[i];
      m.removeAttribute('data-lp-ch-loaded');
      m.removeAttribute('data-lp-ch-has');
      m.innerHTML='';
    }
    return node;
  }
  function _lpPageStyleOnce(){ if(document.getElementById('lp-page-style')) return; var st=document.createElement('style'); st.id='lp-page-style'; st.textContent='.lp-page{padding:52px 0 72px;background:var(--light,#eef2f6)}.lp-wrap{max-width:var(--maxw,1440px);margin:0 auto;padding:0 22px;color:var(--ink,#141a24)}.lp-text{max-width:880px;margin:0 auto}.lp-img-wrap-left .lp-text,.lp-img-wrap-right .lp-text{max-width:none;margin:0;overflow:hidden}.lp-page h1{font-size:clamp(28px,5vw,44px);line-height:1.12;margin:0 0 20px;color:var(--lp-h1,var(--ink,#141a24))}.lp-body{font-size:17px;line-height:1.7;color:var(--lp-p,inherit)}.lp-body h2{font-size:25px;margin:30px 0 10px;color:var(--lp-h2,inherit)}.lp-body h3{font-size:19px;margin:22px 0 8px;color:var(--lp-h2,inherit)}.lp-body p,.lp-body li{color:var(--lp-p,inherit)}.lp-body ul{padding-left:20px;margin:12px 0}.lp-body li{margin:6px 0}.lp-body p{margin:14px 0}.lp-figure{margin:0 0 22px}.lp-figure img{max-width:100%;height:auto;display:block;border-radius:12px}.lp-img-center .lp-figure img{margin-left:auto;margin-right:auto}.lp-img-right .lp-figure img{margin-left:auto}.lp-img-wrap-left .lp-figure{float:left;max-width:46%}.lp-img-wrap-right .lp-figure{float:right;max-width:46%}.lp-cta{display:flex;gap:12px;flex-wrap:wrap;margin:34px 0 0;clear:both}.lp-btn{display:inline-block;padding:14px 24px;border-radius:11px;font-weight:800;text-decoration:none;font-size:16px}.lp-call{background:var(--hivis,#ff6a1f);color:#fff}.lp-quote{background:transparent;border:2px solid var(--brand,#1f7bb8);color:var(--brand,#1f7bb8)}.lp-clear{clear:both;height:0}.lp-body details.lp-faq{margin:12px 0;border:1px solid rgba(20,26,36,.12);border-radius:10px;padding:0 14px;background:#fff}.lp-body details.lp-faq>summary{cursor:pointer;font-weight:700;padding:12px 0;list-style:none}.lp-body details.lp-faq>summary::-webkit-details-marker{display:none}.lp-body details.lp-faq[open]>summary{border-bottom:1px solid rgba(20,26,36,.08)}.lp-body details.lp-faq .lp-faq-a{padding:0 0 12px}.lp-body details.lp-faq .lp-faq-a p{margin:10px 0 0}@media(max-width:760px){.lp-img-wrap-left .lp-figure,.lp-img-wrap-right .lp-figure{float:none;max-width:100%;margin:0 0 18px}.lp-text{max-width:none}}'; document.head.appendChild(st); }
  function _lpPageMeta(p){ if(p.title) document.title=p.title; if(p.meta){ var m=document.querySelector('meta[name=\"description\"]'); if(!m){ m=document.createElement('meta'); m.setAttribute('name','description'); document.head.appendChild(m); } m.setAttribute('content',p.meta); } }
  function _lpArticleBlock(p){ _lpPageStyleOnce(); var _im=(p.imgMode||'wrap-right'); var _ip=(p.imgPad!=null?p.imgPad:16); var _fm=(_im==='wrap-left')?('0 '+_ip+'px '+_ip+'px 0'):(_im==='wrap-right')?('0 0 '+_ip+'px '+_ip+'px'):('0 0 '+_ip+'px'); var _fig=p.img?('<figure class=\"lp-figure\" style=\"margin:'+_fm+'\"><img src=\"'+esc(p.img)+'\" alt=\"'+esc(p.h1||p.title||'')+'\"></figure>'):''; var _cls='lp-img-'+(p.img?_im:'none'); function _lpHex(v){ v=String(v||'').trim(); if(/^#?[0-9a-fA-F]{3}$/.test(v)){ v=v.charAt(0)==='#'?v:'#'+v; return '#'+v.charAt(1)+v.charAt(1)+v.charAt(2)+v.charAt(2)+v.charAt(3)+v.charAt(3); } if(/^#?[0-9a-fA-F]{6}$/.test(v)) return v.charAt(0)==='#'?v:'#'+v; return ''; } var _st=[]; var _h1=_lpHex(p.h1Color); if(_h1) _st.push('--lp-h1:'+_h1); var _h2=_lpHex(p.h2Color); if(_h2) _st.push('--lp-h2:'+_h2); var _pc=_lpHex(p.paragraphColor); if(_pc) _st.push('--lp-p:'+_pc); var _style=_st.length?(' style=\"'+_st.join(';')+'\"'):''; return '<section class=\"lp-page '+_cls+'\"'+_style+' data-sec=\"__lpArticle\"><div class=\"lp-wrap\"><div class=\"lp-text\">'+(p.h1?'<h1>'+esc(p.h1)+'</h1>':'')+_fig+'<div class=\"lp-body\"><p>'+_lpMd(p.body||'')+'</p></div></div>'+'<div class=\"lp-clear\"></div></div></section>'; }
  function _lpPageLayoutOrder(p){ var apps=(p.pageApps||[]).map(function(a){ return a.key||a.section_key; }).filter(Boolean); var ord=p.pageLayoutOrder; if(!Array.isArray(ord)||!ord.length){ ord=apps.slice(); if(p.h1||p.body) ord.push('__lpArticle'); return ord; } var valid={}; apps.forEach(function(k){ valid[k]=true; }); if(p.h1||p.body) valid['__lpArticle']=true; ord=ord.filter(function(id){ return valid[id]; }); apps.forEach(function(k){ if(ord.indexOf(k)<0) ord.push(k); }); if((p.h1||p.body)&&ord.indexOf('__lpArticle')<0) ord.push('__lpArticle'); return ord; }
  function _lpDeepMergeSec(home, page){
    if(!page||typeof page!=='object') return JSON.parse(JSON.stringify(home||{}));
    if(!home||typeof home!=='object') return JSON.parse(JSON.stringify(page||{}));
    var out=JSON.parse(JSON.stringify(home));
    Object.keys(page).forEach(function(k){
      var pv=page[k], hv=out[k];
      if(Array.isArray(pv)){
        if(pv.length) out[k]=JSON.parse(JSON.stringify(pv));
      } else if(pv&&typeof pv==='object'&&hv&&typeof hv==='object'&&!Array.isArray(hv)){
        out[k]=_lpDeepMergeSec(hv,pv);
      } else if(pv!==undefined&&pv!==null&&pv!=='') out[k]=pv;
    });
    return out;
  }
  function _lpMergedPageConfig(p){ var base=JSON.parse(JSON.stringify(_lpLiveCfg()||{})); if(!base.sections) base.sections={}; (p.pageApps||[]).forEach(function(a){ var k=a.key||a.section_key; if(!k) return; var home=(_lpLiveCfg()&&_lpLiveCfg().sections&&_lpLiveCfg().sections[k])||{}; if(a.mode==='unique'){ var page=(p.pageSections&&p.pageSections[k])||{}; if(Object.keys(page).length){ // Custom HTML must replace (not deep-merge) so a blank/unique pack cannot inherit homepage jsUrls/html
        base.sections[k]=(k==='customHtml')?JSON.parse(JSON.stringify(page)):_lpDeepMergeSec(home,page,a.homeCopied===true);
      } else { base.sections[k]=JSON.parse(JSON.stringify(home)); } } else if(Object.keys(home).length){ base.sections[k]=JSON.parse(JSON.stringify(home)); } if(!base.sections[k]) base.sections[k]={}; base.sections[k].on=true; }); base.sectionOrder=_lpPageLayoutOrder(p); return base; }
  function _lpRenderPageHybrid(p){ var main=document.getElementById('top')||document.querySelector('main'); if(!main) return; _lpPageMeta(p); var tpl=_lpTopTemplate(); if(!tpl){ main.innerHTML='<section data-sec=\"navMenu\"></section>'+_lpArticleBlock(p); try{_navMenuRender(_lpMergedPageConfig(p));}catch(e){} try{ window.scrollTo(0,0); }catch(e){} return; } var tmp=document.createElement('div'); tmp.innerHTML=tpl; var html=''; var nm=tmp.querySelector('[data-sec=\"navMenu\"]'); if(nm) html+=nm.outerHTML; _lpPageLayoutOrder(p).forEach(function(id){ if(id==='__lpArticle'){ if(p.h1||p.body) html+=_lpArticleBlock(p); } else { var node=tmp.querySelector('[data-sec=\"'+id+'\"]'); if(node){ node.removeAttribute('hidden'); node.style.removeProperty('display'); if(id==='customHtml') _lpResetCustomHtmlClone(node); html+=node.outerHTML; } } }); var _osKeep=_lpDetachLiveOrderStorefront(); main.innerHTML=html||tpl; _lpReattachLiveOrderStorefront(_osKeep); var C=_lpMergedPageConfig(p); window.__lpLiveCfg=C; applyCfg(C); try{_navMenuRender(C);}catch(e){} try{ applySectionAppearances(C); }catch(e){} try{ window.scrollTo(0,0); }catch(e){} }
  function _lpRenderPage(p){ var main=document.getElementById('top')||document.querySelector('main'); if(!main) return; _lpPageMeta(p); if(_lpPageHasApps(p)) return _lpRenderPageHybrid(p); main.innerHTML='<section data-sec=\"navMenu\"></section>'+_lpArticleBlock(p); try{ _navMenuRender(_lpLiveCfg()); }catch(e){} try{ window.scrollTo(0,0); }catch(e){} }
  function _lpMountFooterLogoInto(host, C){
    if(!host) return;
    var F=(C&&C.sections&&C.sections.lpFooter)||{};
    var accent='';
    if(/^#[0-9a-fA-F]{6}$/.test(F.accent||'')) accent=F.accent;
    else {
      accent=((C&&C.theme&&(C.theme.hivis||C.theme.pipe))||'')+'';
      if(!/^#[0-9a-fA-F]{6}$/.test(accent)) accent='';
    }
    if(!accent) accent='#ff6a1f';
    var bg=(/^#[0-9a-fA-F]{6}$/.test(F.bg||''))?F.bg:'#0e1217';
    var op=(F.bgOpacity!=null?+F.bgOpacity:100); if(isNaN(op))op=100; op=Math.max(0,Math.min(100,op))/100;
    function _lpfLightBg(hex,opacity){
      var h=(/^#[0-9a-fA-F]{6}$/.test(hex||''))?hex:'#0e1217';
      var r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);
      var bgL=(0.2126*r+0.7152*g+0.0722*b)/255;
      return (bgL*opacity+0.96*(1-opacity))>0.62;
    }
    var inkExplicit=(/^#[0-9a-fA-F]{6}$/.test(F.ink||''));
    // Inside site footer (usually dark), default to light ink unless set.
    var ink=inkExplicit?F.ink:(F.inkInSiteFooter||'#ffffff');
    if(!inkExplicit && !_lpfLightBg(bg,op) && !F.inkInSiteFooter) ink='#ffffff';
    var src='/assets/leadpages-logo.svg';
    var sz=(F.size!=null?+F.size:28); if(isNaN(sz))sz=28; sz=Math.max(10,Math.min(120,sz));
    var logo=host.querySelector('.lp-foot-logo, .lp-logo-wrap, img');
    if(!logo){
      var img=document.createElement('img');
      img.className='lp-foot-logo'; img.alt='LeadPages'; img.src=src;
      img.setAttribute('data-lp-logo','auto'); img.setAttribute('data-lp-logo-pulse','');
      host.appendChild(img); logo=img;
    }
    function _paint(el){
      if(!el) return;
      el.classList.add('lp-foot-logo');
      el.setAttribute('data-lp-logo-accent',accent);
      el.setAttribute('data-lp-logo-ink',inkExplicit?'custom':'light');
      el.style.setProperty('--lp-logo-accent',accent,'important');
      el.style.setProperty('--lp-logo-ink',ink,'important');
      el.style.height=sz+'px'; el.style.width='auto'; el.style.maxHeight=sz+'px';
    }
    _paint(logo);
    if(window.LPLogo&&window.LPLogo.mountLogo){
      try{ if(logo.tagName==='IMG') delete logo.dataset.lpLogoMounted; }catch(_e){}
      window.LPLogo.mountLogo(logo,{pulse:true,ink:ink,accent:accent}).then(function(wrap){
        _paint(wrap||host.querySelector('.lp-logo-wrap, .lp-foot-logo'));
      });
    }
  }
  function _lpFooterApply(C){
    var F=(C&&C.sections&&C.sections.lpFooter)||{};
    var fn=document.getElementById('lpFooter'); if(!fn) return;
    // LeadPages branded strip is always on — logo cannot be removed.
    if(C&&C.sections){ if(!C.sections.lpFooter) C.sections.lpFooter={}; C.sections.lpFooter.on=true; }
    var siteFoot=(C&&C.sections&&C.sections.footer)||{};
    var siteFooterOn=siteFoot.on!==false;
    var moved=siteFooterOn && (siteFoot.leadpagesLogoInFooter===true || siteFoot.lpLogoInFooter===true);
    if(moved){
      fn.style.setProperty('display','none','important');
      fn.setAttribute('data-lp-moved','1');
      return;
    }
    fn.style.removeProperty('display');
    fn.removeAttribute('data-lp-moved');
    fn.style.display='';
    var accent='';
    if(/^#[0-9a-fA-F]{6}$/.test(F.accent||'')) accent=F.accent;
    else {
      accent=((C&&C.theme&&(C.theme.hivis||C.theme.pipe))||'')+'';
      if(!/^#[0-9a-fA-F]{6}$/.test(accent)) accent='';
    }
    if(!accent) accent='#ff6a1f';
    var bg=(/^#[0-9a-fA-F]{6}$/.test(F.bg||''))?F.bg:'#0e1217';
    var op=(F.bgOpacity!=null?+F.bgOpacity:100); if(isNaN(op))op=100; op=Math.max(0,Math.min(100,op))/100;
    function _lpfLightBg(hex,opacity){
      var h=(/^#[0-9a-fA-F]{6}$/.test(hex||''))?hex:'#0e1217';
      var r=parseInt(h.slice(1,3),16),g=parseInt(h.slice(3,5),16),b=parseInt(h.slice(5,7),16);
      var bgL=(0.2126*r+0.7152*g+0.0722*b)/255;
      return (bgL*opacity+0.96*(1-opacity))>0.62;
    }
    var inkExplicit=(/^#[0-9a-fA-F]{6}$/.test(F.ink||''));
    var ink=inkExplicit?F.ink:(_lpfLightBg(bg,op)?'#13161b':'#ffffff');
    var src='/assets/leadpages-logo.svg';
    var host=fn.querySelector('a.lp-foot-link')||fn;
    function _sizeLogo(el){ var sz=(F.size!=null?+F.size:30); if(isNaN(sz))sz=30; sz=Math.max(10,Math.min(200,sz)); if(el){ el.style.height=sz+'px'; el.style.width='auto'; el.style.maxHeight=sz+'px'; } }
    function _paint(el){
      if(!el) return;
      el.classList.add('lp-foot-logo');
      el.setAttribute('data-lp-logo-accent',accent);
      el.setAttribute('data-lp-logo-ink',inkExplicit?'custom':(_lpfLightBg(bg,op)?'custom':'light'));
      el.style.setProperty('--lp-logo-accent',accent,'important');
      el.style.setProperty('--lp-logo-ink',ink,'important');
      _sizeLogo(el);
    }
    function _ensureMounted(done){
      var logo=fn.querySelector('.lp-foot-logo, a.lp-foot-link .lp-logo-wrap, a.lp-foot-link img');
      if(!logo){
        var img=document.createElement('img');
        img.className='lp-foot-logo'; img.alt='LeadPages'; img.src=src;
        img.setAttribute('data-lp-logo','auto'); img.setAttribute('data-lp-logo-pulse','');
        host.appendChild(img); logo=img;
      }
      _paint(logo);
      if(window.LPLogo&&window.LPLogo.mountLogo){
        // Remount if still an <img> so CSS variables actually drive fills.
        if(logo.tagName==='IMG'){
          try{ delete logo.dataset.lpLogoMounted; }catch(_e){}
          window.LPLogo.mountLogo(logo,{pulse:true,ink:ink,accent:accent}).then(function(wrap){
            _paint(wrap||fn.querySelector('.lp-logo-wrap, .lp-foot-logo'));
            if(typeof done==='function') done();
          });
          return;
        }
        _paint(logo);
        // Force tokens again in case a workspace refresh overwrote them.
        window.LPLogo.mountLogo(logo,{pulse:true,ink:ink,accent:accent}).then(function(wrap){ _paint(wrap||logo); if(typeof done==='function') done(); });
        return;
      }
      if(typeof done==='function') done();
    }
    _ensureMounted();
    var r=parseInt(bg.slice(1,3),16),g=parseInt(bg.slice(3,5),16),b=parseInt(bg.slice(5,7),16);
    fn.style.background='rgba('+r+','+g+','+b+','+op+')';
    fn.classList.remove('lpf-left','lpf-center','lpf-right'); fn.classList.add('lpf-'+(F.align==='left'?'left':F.align==='right'?'right':'center'));
    fn.style.setProperty('--lp-logo-accent',accent);
    fn.style.setProperty('--lp-logo-ink',ink);
    var txt=fn.querySelector('.lp-foot-txt'); if(txt){ if(F.text&&String(F.text).trim()){ txt.textContent=F.text; txt.style.display=''; txt.style.color=ink; } else { txt.textContent=''; txt.style.display='none'; } }
  }
  function _lpBoot(){ // Snapshot #top BEFORE homepage applyCfg so Custom HTML mounts are not cloned pre-filled/bound
    _lpTopTemplate(); applyCfg(SITE_CONFIG); window.__lpLiveCfg=SITE_CONFIG; try{_lpFooterApply(SITE_CONFIG);}catch(_e){} try{ var _p=_lpActivePage(); if(_p) _lpRenderPage(_p); }catch(e){}  try{_lpRichWalk(document.body);}catch(e){} }
  function _siteBase(){ try{ var path=location.pathname.replace(/\/+$/,''); var seg=path.split('/').pop()||''; var pgs=(SITE_CONFIG&&SITE_CONFIG.pages)||[]; var onPage=pgs.some(function(p){ return p&&p.status==='published'&&String(p.slug||'').toLowerCase()===seg.toLowerCase(); }); if(onPage){ return path.slice(0,path.length-seg.length).replace(/\/+$/,''); } return path; }catch(e){ return ''; } }
  function _navMenuRender(c){ var node=document.querySelector('[data-sec=\"navMenu\"]'); var nm=(c&&c.sections&&c.sections.navMenu)||{}; var _nmBar=document.querySelector('header.site .bar'); function _nmHeaderClear(){ if(!_nmBar) return; _nmBar.classList.remove('hnav-left','hnav-center','hnav-right','lp-logo-left','lp-logo-center','lp-logo-right','lp-logo-solo'); var _ex=_nmBar.querySelectorAll('.head-nav,.head-menu-btn'); for(var _k=_ex.length-1;_k>=0;_k--){ _ex[_k].parentNode.removeChild(_ex[_k]); } Array.prototype.forEach.call(document.querySelectorAll('.hnm-backdrop,.hnm-panel'),function(_oe){ if(_oe.parentNode) _oe.parentNode.removeChild(_oe); }); try{ document.documentElement.classList.remove('lp-compact-nav','hnm-btn-left','hnm-menu-open'); }catch(_e){} } try{ console.log('[navMenu JUN28-R] style:',nm.style,'icons:',nm.icons,'bg:',nm.bg); }catch(_e){} if(!node) return; if(nm.on!==true){ _nmHeaderClear(); node.style.setProperty('display','none','important'); node.innerHTML=''; return; } function _nmIc(v){ if(!v) return ''; v=String(v); var _i=(window.LP_ICONS&&window.LP_ICONS[v]); if(!_i) return ''; return '<svg class=\"lp-ic\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">'+_i+'</svg>'; } function _nmChev(){ var _c=(window.LP_ICONS&&(window.LP_ICONS['chevron-down']||window.LP_ICONS.chevronDown))||'<polyline points=\"6 9 12 15 18 9\"></polyline>'; return '<svg class=\"lp-ic hn-chev\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">'+_c+'</svg>'; } function _nmIsParent(it){ if(!it) return false; if(it.kind==='link') return false; if(it.kind==='parent') return true; return !!(Array.isArray(it.children)&&it.children.length); } function _nmKids(it){ return (it&&Array.isArray(it.children))?it.children.filter(function(ch){ return ch&&(ch.label||ch.icon); }):[]; } function _nmHref(it){ var href='#', blank=false; if(!it) return {href:href,blank:blank}; if(it.target==='external'){ href=it.url||'#'; blank=(it.opens!=='_self'); } else if(it.target&&String(it.target).indexOf('page:')===0){ href=(base+'/'+String(it.target).slice(5)).replace(/\/+/g,'/'); blank=(it.opens==='_blank'); } else if(it.target==='orderStorefront'){ href='#orderStorefront'; } else if(it.target==='orderShop'){ href=(base+'/order').replace(/\/+/g,'/')||'/order'; blank=(it.opens==='_blank'); } else if(it.target==='orderPortal'){ href=(base+'/orders').replace(/\/+/g,'/')||'/orders'; blank=(it.opens==='_blank'); } else { href=base||'/'; blank=(it.opens==='_blank'); } return {href:href,blank:blank}; } var items=(Array.isArray(nm.items)?nm.items:[]); var base=_siteBase(); var _imode=(nm.icons||'both'); var _nmHamOn=nm.mobileHamburger!==false; function _nmMobOk(it){ return !!(it&&it.mobile!==false); } function _nmMobKids(it){ return _nmKids(it).filter(_nmMobOk); } function _nmMobItems(arr){ return (arr||[]).filter(function(it){ return _nmMobOk(it)&&(it.label||it.icon||_nmIsParent(it)); }); } function _nmMountHam(mItems){ var _hnmWasOpen=false; try{ _hnmWasOpen=!!window.__hnmKeepOpen; }catch(_eWo){} try{ document.documentElement.classList.remove('lp-compact-nav','hnm-speed-fast','hnm-speed-normal','hnm-speed-slow','hnm-btn-left','hnm-menu-open'); }catch(_e0){} Array.prototype.forEach.call(document.querySelectorAll('.hnm-backdrop,.hnm-panel'),function(_oe){ if(_oe.parentNode) _oe.parentNode.removeChild(_oe); }); if(!_nmBar) return; var _btns=_nmBar.querySelectorAll('.head-menu-btn'); for(var _bi=_btns.length-1;_bi>=0;_bi--){ _btns[_bi].parentNode.removeChild(_btns[_bi]); } if(!_nmHamOn||!mItems||!mItems.length) return;
  function _scH(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; }
  function _setH(el,n,v){ if(!el) return; if(v) el.style.setProperty(n,v); else el.style.removeProperty(n); }
  function _hexRgb(hex){ hex=_scH(hex); if(!hex||hex.charAt(0)!=='#') return null; var h=hex.slice(1); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; if(h.length===8) h=h.slice(0,6); if(h.length!==6) return null; return {r:parseInt(h.slice(0,2),16),g:parseInt(h.slice(2,4),16),b:parseInt(h.slice(4,6),16)}; }
  function _rgba(hex,a){ var rgb=_hexRgb(hex); if(!rgb) return ''; return 'rgba('+rgb.r+','+rgb.g+','+rgb.b+','+a+')'; }
  var _hdr=document.querySelector('header.site');
  var _btnStyle=(nm.hamBtnStyle||'outline');
  if(['solid','ghost','outline','pill'].indexOf(_btnStyle)<0) _btnStyle='outline';
  var _btnSize=(nm.hamSize||'md'); if(['sm','md','lg'].indexOf(_btnSize)<0) _btnSize='md';
  var _btnPos=(nm.hamBtnPos==='left')?'left':'right';
  var _side;
  if(nm.hamSide==='left'||nm.hamSide==='right'){ _side=nm.hamSide; }
  else { _side=(_btnPos==='left')?'right':'left'; }
  var _fx=(nm.hamEffect||'slide'); if(['slide','fade','scale','slide-fade'].indexOf(_fx)<0) _fx='slide';
  var _spd=(nm.hamSpeed||'normal'); if(['fast','normal','slow'].indexOf(_spd)<0) _spd='normal';
  var _bd=(nm.hamBackdrop||'dim'); if(['dim','blur','solid'].indexOf(_bd)<0) _bd='dim';
  var _stagger=nm.hamStagger!==false;
  var _iconAnim=nm.hamIconAnim!==false;
  var _expandAll=nm.hamExpandAll===true;
  var _drawerBtn=(nm.hamDrawerBtnStyle||'links');
  if(['links','pills','solid','outline','ghost'].indexOf(_drawerBtn)<0) _drawerBtn='links';
  var _panelOp=nm.hamPanelOpacity; if(_panelOp==null||_panelOp==='') _panelOp=100; _panelOp=Math.max(0,Math.min(100,+_panelOp||100));
  var _panelBg=_scH(nm.hamPanelBg)||'';
  var _panelFg=_scH(nm.hamPanelFg)||'';
  try{ document.documentElement.classList.add('lp-compact-nav'); if(_btnPos==='left') document.documentElement.classList.add('hnm-btn-left'); document.documentElement.classList.add('hnm-speed-'+_spd); }catch(_eSp){}
  if(_hdr){
    _setH(_hdr,'--hn-ham-fg',_scH(nm.hamFg));
    _setH(_hdr,'--hn-ham-bg',_scH(nm.hamBg));
    _setH(_hdr,'--hn-ham-stroke',_scH(nm.hamStroke||nm.hamFg));
    if(nm.hamStrokeWidth!=null&&nm.hamStrokeWidth!=='') _setH(_hdr,'--hn-ham-stroke-w',parseFloat(nm.hamStrokeWidth)+'px'); else _hdr.style.removeProperty('--hn-ham-stroke-w');
    if(nm.hamRadius!=null&&nm.hamRadius!=='') _setH(_hdr,'--hn-ham-radius',(String(nm.hamRadius)==='999'?'999px':(parseFloat(nm.hamRadius)+'px'))); else _hdr.style.removeProperty('--hn-ham-radius');
    _setH(_hdr,'--hn-ham-panel-bg',_panelBg);
    if(_panelBg&&_panelOp<100){ var _pA=_rgba(_panelBg,_panelOp/100); if(_pA) _setH(_hdr,'--hn-ham-panel-bg-a',_pA); else _hdr.style.removeProperty('--hn-ham-panel-bg-a'); }
    else { _hdr.style.removeProperty('--hn-ham-panel-bg-a'); }
    _setH(_hdr,'--hn-ham-panel-fg',_panelFg);
    _setH(_hdr,'--hn-ham-hover-fg',_scH(nm.hamHoverFg));
    _setH(_hdr,'--hn-ham-hover-bg',_scH(nm.hamHoverBg));
    _setH(_hdr,'--hn-ham-sub-fg',_scH(nm.hamSubFg)||_panelFg);
    _setH(_hdr,'--hn-ham-sub-bg',_scH(nm.hamSubBg));
    _setH(_hdr,'--hn-ham-sub-hover-fg',_scH(nm.hamSubHoverFg));
    _setH(_hdr,'--hn-ham-sub-hover-bg',_scH(nm.hamSubHoverBg));
    _setH(_hdr,'--hn-ham-item-bg',_scH(nm.hamItemBg));
    _setH(_hdr,'--hn-ham-item-stroke',_scH(nm.hamItemStroke));
  }
  var _btn=document.createElement('button'); _btn.type='button';
  _btn.className='head-menu-btn ham-'+_btnStyle+(_btnSize!=='md'?' ham-size-'+_btnSize:'')+' ham-pos-'+_btnPos;
  if(_btnStyle==='pill'){ /* radius handled by class */ }
  _btn.setAttribute('aria-label','Menu'); _btn.setAttribute('aria-expanded','false');
  try{ var _bf=_hdr&&(_hdr.style.getPropertyValue('--hn-ham-fg')||_hdr.style.getPropertyValue('--hn-menu-btn-fg')||_hdr.style.getPropertyValue('--hn-fg')||_hdr.style.getPropertyValue('--hdr-phone-fg')||'').trim(); if(_bf) _btn.style.color=_bf; }catch(_eBf){}
  if(_iconAnim){ _btn.innerHTML='<span class="ham-bars" aria-hidden="true"><span></span><span></span><span></span></span>'; }
  else { var _mic=(window.LP_ICONS&&window.LP_ICONS.menu)||''; _btn.innerHTML=_mic?('<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_mic+'</svg>'):'<span aria-hidden="true">&#9776;</span>'; }
  var _hc=_nmBar.querySelector('.head-call'); if(_hc) _nmBar.insertBefore(_btn,_hc); else _nmBar.appendChild(_btn);
  var _bdEl=document.createElement('div'); _bdEl.className='hnm-backdrop hnm-bd-'+_bd;
  var _pn=document.createElement('div');
  _pn.className='hnm-panel hnm-side-'+_side+' hnm-fx-'+_fx+' hnm-btn-'+_drawerBtn+(_stagger?' hnm-stagger':'');
  if(_hdr){ ['--hn-ham-panel-bg','--hn-ham-panel-bg-a','--hn-ham-panel-fg','--hn-ham-fg','--hn-ham-bg','--hn-ham-hover-fg','--hn-ham-hover-bg','--hn-ham-sub-fg','--hn-ham-sub-bg','--hn-ham-sub-hover-fg','--hn-ham-sub-hover-bg','--hn-ham-item-bg','--hn-ham-item-stroke'].forEach(function(k){ var v=_hdr.style.getPropertyValue(k); if(v) _pn.style.setProperty(k,v); else _pn.style.removeProperty(k); }); }
  (function(){ var sf=_scH(nm.hamSubFg)||_panelFg; if(sf) _pn.style.setProperty('--hn-ham-sub-fg',sf); var sb=_scH(nm.hamSubBg); if(sb) _pn.style.setProperty('--hn-ham-sub-bg',sb); var shf=_scH(nm.hamSubHoverFg); if(shf) _pn.style.setProperty('--hn-ham-sub-hover-fg',shf); var shb=_scH(nm.hamSubHoverBg); if(shb) _pn.style.setProperty('--hn-ham-sub-hover-bg',shb); var hf=_scH(nm.hamHoverFg); if(hf) _pn.style.setProperty('--hn-ham-hover-fg',hf); var hb=_scH(nm.hamHoverBg); if(hb) _pn.style.setProperty('--hn-ham-hover-bg',hb); })();
  var _ih='';
  if(_side==='right'){
    if(_iconAnim){ _ih='<button type="button" class="hnm-close" aria-label="Close"><span class="ham-bars" aria-hidden="true"><span></span><span></span><span></span></span></button>'; }
    else { var _xic=(window.LP_ICONS&&window.LP_ICONS.x)||''; _ih='<button type="button" class="hnm-close" aria-label="Close">'+(_xic?('<svg class="lp-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+_xic+'</svg>'):'&times;')+'</button>'; }
  }
  _ih+=mItems.map(function(it){ if(!it) return ''; var label=esc(it.label||''); var ic=(_imode!=='text')?_nmIc(it.icon):''; if(!label&&!ic) return ''; if(_nmIsParent(it)){ var kids=_nmMobKids(it); var sub=kids.map(function(ch){ var cl=esc(ch.label||''); var cic=(_imode!=='text')?_nmIc(ch.icon):''; if(!cl&&!cic) return ''; var hr=_nmHref(ch); var ctxt=cl?('<span>'+cl+'</span>'):''; var _sf=_scH(nm.hamSubFg)||_panelFg; var _ssty=_sf?(' style="color:'+_sf+'"'):''; return '<a class="hnm-item hnm-child" href="'+esc(hr.href)+'"'+_ssty+(hr.blank?' target="_blank" rel="noopener"':'')+'>'+cic+ctxt+'</a>'; }).join(''); var ptxt=label?('<span>'+label+'</span>'):''; var _gOpen=_expandAll?' hnm-open':''; var _gExp=_expandAll?'true':'false'; return '<div class="hnm-group'+_gOpen+'"><button type="button" class="hnm-parent" aria-expanded="'+_gExp+'">'+ic+ptxt+_nmChev()+'</button><div class="hnm-children">'+sub+'</div></div>'; } var hr=_nmHref(it); var txt=label?('<span>'+label+'</span>'):''; return '<a class="hnm-item" href="'+esc(hr.href)+'"'+(hr.blank?' target="_blank" rel="noopener"':'')+'>'+ic+txt+'</a>'; }).join('');
  _pn.innerHTML=_ih; document.body.appendChild(_bdEl); document.body.appendChild(_pn);
  var _pinHam=function(){ try{ var r=_btn.getBoundingClientRect(); _btn.classList.add('hnm-pinned'); _btn.style.top=Math.round(r.top)+'px'; _btn.style.left=Math.round(r.left)+'px'; _btn.style.right='auto'; _btn.style.bottom='auto'; }catch(_eP){} };
  var _unpinHam=function(){ try{ _btn.classList.remove('hnm-pinned'); _btn.style.top=''; _btn.style.left=''; _btn.style.right=''; _btn.style.bottom=''; }catch(_eU){} };
  var _open=function(){ try{ window.__hnmKeepOpen=true; document.documentElement.classList.add('hnm-menu-open'); }catch(_eK){} _pinHam(); _bdEl.classList.add('hnm-open'); _pn.classList.add('hnm-open'); _btn.classList.add('is-open'); _btn.setAttribute('aria-expanded','true'); };
  var _close=function(){ try{ window.__hnmKeepOpen=false; document.documentElement.classList.remove('hnm-menu-open'); }catch(_eK2){} _bdEl.classList.remove('hnm-open'); _pn.classList.remove('hnm-open'); _btn.classList.remove('is-open'); _btn.setAttribute('aria-expanded','false'); _unpinHam(); };
  _btn.addEventListener('click',function(){ (_pn.classList.contains('hnm-open')?_close:_open)(); });
  _bdEl.addEventListener('click',_close);
  var _cl=_pn.querySelector('.hnm-close'); if(_cl) _cl.addEventListener('click',_close);
  Array.prototype.forEach.call(_pn.querySelectorAll('.hnm-parent'),function(pb){ pb.addEventListener('click',function(){ var g=pb.parentNode; if(!g) return; var on=g.classList.toggle('hnm-open'); pb.setAttribute('aria-expanded',on?'true':'false'); }); });
  Array.prototype.forEach.call(_pn.querySelectorAll('a.hnm-item'),function(a){ a.addEventListener('click',_close); });
  if(_hnmWasOpen){ try{ setTimeout(_open,0); }catch(_eRe){ _open(); } }
} if((nm.placement||'header')==='header'){ node.style.setProperty('display','none','important'); node.innerHTML=''; if(_nmBar){ _nmHeaderClear(); var _lpos=(c&&c.logo&&c.logo.position)||'left'; var _brand=_nmBar.querySelector('a.brand'); if(_brand){ _brand.style.marginLeft=''; _brand.style.marginRight=''; } var _hbld=function(arr){ return arr.map(function(it){ if(!it) return ''; var label=esc(it.label||''); var ic=(_imode!=='text')?_nmIc(it.icon):''; if(!label&&!ic) return ''; if(_nmIsParent(it)){ var kids=_nmKids(it); var sub=kids.map(function(ch){ var cl=esc(ch.label||''); var cic=(_imode!=='text')?_nmIc(ch.icon):''; if(!cl&&!cic) return ''; var hr=_nmHref(ch); var ctxt=((_imode==='icon'&&cic)?'':'<span class=\"hn-txt\">'+cl+'</span>'); return '<a class=\"hn-sub-link\" href=\"'+esc(hr.href)+'\"'+(hr.blank?' target=\"_blank\" rel=\"noopener\"':'')+'>'+cic+ctxt+'</a>'; }).join(''); var ptxt=((_imode==='icon'&&ic)?'':'<span class=\"hn-txt\">'+label+'</span>'); return '<div class=\"hn-drop\"><button type=\"button\" class=\"hn-link hn-parent\" aria-haspopup=\"true\" aria-expanded=\"false\">'+ic+ptxt+_nmChev()+'</button><div class=\"hn-sub\" role=\"menu\">'+sub+'</div></div>'; } var hr=_nmHref(it); var txt=((_imode==='icon'&&ic)?'':'<span class=\"hn-txt\">'+label+'</span>'); return '<a class=\"hn-link\" href=\"'+esc(hr.href)+'\"'+(hr.blank?' target=\"_blank\" rel=\"noopener\"':'')+'>'+ic+txt+'</a>'; }).join(''); }; var _hvis=items.filter(function(it){ return it && (it.label||it.icon||_nmIsParent(it)); }); var _ico=(_imode==='icon')?' nm-icononly':''; var _stCls=' nm-'+(nm.style||'pills'); _nmBar.classList.add('hnav-'+_lpos); if(_lpos==='center'){ var _mid=Math.ceil(_hvis.length/2); var _nl=document.createElement('nav'); _nl.className='head-nav head-nav-l'+_stCls+_ico; _nl.innerHTML=_hbld(_hvis.slice(0,_mid)); var _nr=document.createElement('nav'); _nr.className='head-nav head-nav-r'+_stCls+_ico; _nr.innerHTML=_hbld(_hvis.slice(_mid)); if(_brand){ _nmBar.insertBefore(_nl,_brand); if(_brand.nextSibling){ _nmBar.insertBefore(_nr,_brand.nextSibling); } else { _nmBar.appendChild(_nr); } } } else { var _nv=document.createElement('nav'); _nv.className='head-nav'+_stCls+_ico; _nv.innerHTML=_hbld(_hvis); if(_lpos==='right'){ _nmBar.insertBefore(_nv,_nmBar.firstChild); } else if(_brand){ if(_brand.nextSibling){ _nmBar.insertBefore(_nv,_brand.nextSibling); } else { _nmBar.appendChild(_nv); } } else { _nmBar.insertBefore(_nv,_nmBar.firstChild); } } }
          (function(){ var _hdr=document.querySelector('header.site'); if(!_hdr) return; function _sc(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; } function _set(n,v){ if(v) _hdr.style.setProperty(n,v); else _hdr.style.removeProperty(n); } function _lum(hex){ hex=_sc(hex); if(!hex||hex.charAt(0)!=='#') return null; var h=hex.slice(1); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; if(h.length!==6) return null; var r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); return (0.2126*r+0.7152*g+0.0722*b)/255; } function _autoFg(bg,fallback){ var L=_lum(bg); if(L==null) return _sc(fallback)||''; return L>0.62?'#1a2230':'#ffffff'; } function _px(v,defv){ if(v==null||v==='') return defv; var n=parseFloat(v); return isFinite(n)?(n+'px'):defv; } var _st=(nm.style||'pills'); var _navs=_nmBar.querySelectorAll('.head-nav'); for(var _ni=0;_ni<_navs.length;_ni++){   var _el=_navs[_ni];   _el.classList.remove('nm-pills','nm-solid','nm-outline','nm-shadow','nm-buttons','nm-tabs','nm-underline','nm-links','nm-ghost');   _el.classList.add('nm-'+_st); } _set('--hn-fg', _sc(nm.fg||nm.linkColor)); _set('--hn-hover-fg', _sc(nm.hoverFg)); _set('--hn-hover-bg', _sc(nm.hoverBg)); var _fill=_sc(nm.fill); var _stroke=_sc(nm.stroke); if(_fill) _set('--hn-fill', _fill); else _hdr.style.removeProperty('--hn-fill'); if(_stroke) _set('--hn-stroke', _stroke); else _hdr.style.removeProperty('--hn-stroke'); if(nm.strokeWidth!=null&&nm.strokeWidth!=='') _set('--hn-stroke-w', _px(nm.strokeWidth,'0px')); else _hdr.style.removeProperty('--hn-stroke-w'); _set('--hn-hover-stroke', _sc(nm.hoverStroke)); if(nm.hoverStrokeWidth!=null&&nm.hoverStrokeWidth!=='') _set('--hn-hover-stroke-w', _px(nm.hoverStrokeWidth,'')); else _hdr.style.removeProperty('--hn-hover-stroke-w'); var _subBg=_sc(nm.subBg); _set('--hn-sub-bg', _subBg); var _subFg=_sc(nm.subFg)||(_subBg?_autoFg(_subBg, nm.fg||'#ffffff'):''); _set('--hn-sub-fg', _subFg); _set('--hn-sub-hover-fg', _sc(nm.subHoverFg)); _set('--hn-sub-hover-bg', _sc(nm.subHoverBg)); _set('--hn-sub-stroke', _sc(nm.subStroke)); _set('--hn-sub-stroke-w', _px(nm.subStrokeWidth!=null&&nm.subStrokeWidth!==''?nm.subStrokeWidth:'1','1px')); _set('--hn-sub-hover-stroke', _sc(nm.subHoverStroke)); if(nm.subHoverStrokeWidth!=null&&nm.subHoverStrokeWidth!=='') _set('--hn-sub-hover-stroke-w', _px(nm.subHoverStrokeWidth,'0px')); else _hdr.style.removeProperty('--hn-sub-hover-stroke-w'); try{ var _pn=document.querySelector('.hnm-panel'); if(_pn){ ['--hn-fg','--hn-hover-fg','--hn-hover-bg','--hn-fill','--hn-stroke','--hn-stroke-w','--hn-hover-stroke','--hn-hover-stroke-w','--hn-sub-bg','--hn-sub-fg','--hn-sub-hover-fg','--hn-sub-hover-bg','--hn-sub-stroke','--hn-sub-stroke-w','--hn-sub-hover-stroke','--hn-sub-hover-stroke-w'].forEach(function(k){ var v=_hdr.style.getPropertyValue(k); if(v) _pn.style.setProperty(k,v); else _pn.style.removeProperty(k); }); } }catch(_eP){} })();
          try{ var _hdrM=document.querySelector('header.site'); if(_hdrM){ function _scM(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; } function _lumM(hex){ hex=_scM(hex); if(!hex||hex.charAt(0)!=='#') return null; var h=hex.slice(1); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; if(h.length!==6) return null; var r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); return (0.2126*r+0.7152*g+0.0722*b)/255; } var _bgM=_scM(_hdrM.style.getPropertyValue('--hdr-bg'))||_scM(nm.bg)||''; var _fgM=_scM(nm.hamFg)||_scM(nm.fg||nm.linkColor)||_scM(_hdrM.style.getPropertyValue('--hn-fg'))||_scM(_hdrM.style.getPropertyValue('--hdr-phone-fg')); if(!_fgM){ var L=_lumM(_bgM); _fgM=(L!=null&&L>0.62)?'#1a2230':'#ffffff'; } _hdrM.style.setProperty('--hn-menu-btn-fg', _fgM); } }catch(_eHm){} _nmMountHam(_nmMobItems(items));
 (function(){ function _nmWireDrops(root){ root=root||document; var drops=root.querySelectorAll('.hn-drop,.nm-drop'); for(var i=0;i<drops.length;i++){ (function(drop){ if(drop.__nmWired) return; drop.__nmWired=1; var btn=drop.querySelector('.hn-parent,.nm-parent'); if(!btn) return; btn.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); var open=!drop.classList.contains('hn-open'); Array.prototype.forEach.call(document.querySelectorAll('.hn-drop.hn-open,.nm-drop.hn-open'),function(d){ if(d!==drop){ d.classList.remove('hn-open'); var b=d.querySelector('.hn-parent,.nm-parent'); if(b) b.setAttribute('aria-expanded','false'); } }); drop.classList.toggle('hn-open',open); btn.setAttribute('aria-expanded',open?'true':'false'); }); })(drops[i]); } } if(!window.__nmDropDocClose){ window.__nmDropDocClose=1; document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('.hn-drop,.nm-drop')) return; Array.prototype.forEach.call(document.querySelectorAll('.hn-drop.hn-open,.nm-drop.hn-open'),function(d){ d.classList.remove('hn-open'); var b=d.querySelector('.hn-parent,.nm-parent'); if(b) b.setAttribute('aria-expanded','false'); }); }); document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; Array.prototype.forEach.call(document.querySelectorAll('.hn-drop.hn-open,.nm-drop.hn-open'),function(d){ d.classList.remove('hn-open'); var b=d.querySelector('.hn-parent,.nm-parent'); if(b) b.setAttribute('aria-expanded','false'); }); }); } _nmWireDrops(document); })();
          return; } _nmHeaderClear(); var html=items.map(function(it){ if(!it) return ''; var label=esc(it.label||''); var ic=(_imode!=='text')?_nmIc(it.icon):''; if(!label&&!ic) return ''; if(_nmIsParent(it)){ var kids=_nmKids(it); var sub=kids.map(function(ch){ var cl=esc(ch.label||''); var cic=(_imode!=='text')?_nmIc(ch.icon):''; if(!cl&&!cic) return ''; var hr=_nmHref(ch); var ctxt=((_imode==='icon'&&cic)?'':'<span class=\"nm-txt\">'+cl+'</span>'); return '<a class=\"nm-sub-link\" href=\"'+esc(hr.href)+'\"'+(hr.blank?' target=\"_blank\" rel=\"noopener\"':'')+'>'+cic+ctxt+'</a>'; }).join(''); var ptxt=((_imode==='icon'&&ic)?'':'<span class=\"nm-txt\">'+label+'</span>'); return '<div class=\"nm-drop\"><button type=\"button\" class=\"nm-link nm-parent\" aria-haspopup=\"true\">'+ic+ptxt+_nmChev()+'</button><div class=\"nm-sub\" role=\"menu\">'+sub+'</div></div>'; } var hr=_nmHref(it); var txt=((_imode==='icon'&&ic)?'':'<span class=\"nm-txt\">'+label+'</span>'); return '<a class=\"nm-link\" href=\"'+esc(hr.href)+'\"'+(hr.blank?' target=\"_blank\" rel=\"noopener\"':'')+'>'+ic+txt+'</a>'; }).join(''); var _io=(_imode==='icon'?' nm-icononly':''); node.className='nav-menu-sec nm-'+(nm.style||'pills')+' nm-al-'+(nm.align||'left')+_io; var _bg=(nm.bg||'').trim(); if(_bg){ node.style.setProperty('background',_bg,'important'); } else { node.style.removeProperty('background'); } var _lt=false; if(_bg){ var _hx=_bg.replace('#',''); if(_hx.length===3){ _hx=_hx.charAt(0)+_hx.charAt(0)+_hx.charAt(1)+_hx.charAt(1)+_hx.charAt(2)+_hx.charAt(2); } if(/^[0-9a-fA-F]{6}$/.test(_hx)){ var _r=parseInt(_hx.slice(0,2),16),_g=parseInt(_hx.slice(2,4),16),_b=parseInt(_hx.slice(4,6),16); _lt=(0.2126*_r+0.7152*_g+0.0722*_b)>165; } } node.style.setProperty('--nm-fg',_lt?'#1a2230':'#fff'); node.style.setProperty('--nm-fill',(nm.fill&&nm.fill.trim())?nm.fill.trim():(_lt?'rgba(0,0,0,.07)':'rgba(255,255,255,.13)')); var _stk=(nm.stroke||'').trim(); node.style.setProperty('--nm-stroke',_stk?_stk:(_lt?'rgba(0,0,0,.22)':'rgba(255,255,255,.4)')); var _fg=(nm.fg||nm.linkColor||'').trim(); if(_fg) node.style.setProperty('--nm-fg',_fg); else node.style.removeProperty('--nm-fg'); node.innerHTML='<nav class=\"nm-inner\">'+html+'</nav>'; node.style.setProperty('display','block','important'); try{ var _hdrM=document.querySelector('header.site'); if(_hdrM){ function _scM(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; } function _lumM(hex){ hex=_scM(hex); if(!hex||hex.charAt(0)!=='#') return null; var h=hex.slice(1); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; if(h.length!==6) return null; var r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); return (0.2126*r+0.7152*g+0.0722*b)/255; } var _bgM=_scM(_hdrM.style.getPropertyValue('--hdr-bg'))||_scM(nm.bg)||''; var _fgM=_scM(nm.hamFg)||_scM(nm.fg||nm.linkColor)||_scM(_hdrM.style.getPropertyValue('--hn-fg'))||_scM(_hdrM.style.getPropertyValue('--hdr-phone-fg')); if(!_fgM){ var L=_lumM(_bgM); _fgM=(L!=null&&L>0.62)?'#1a2230':'#ffffff'; } _hdrM.style.setProperty('--hn-menu-btn-fg', _fgM); } }catch(_eHm){} _nmMountHam(_nmMobItems(items)); (function(){ function _sc(v){ v=(v==null?'':String(v)).trim(); return (/^#[0-9a-fA-F]{3,8}$/.test(v)||/^rgba?\([0-9.,%\s]+\)$/.test(v))?v:''; } function _set(n,v){ if(v) node.style.setProperty(n,v); else node.style.removeProperty(n); } function _lum(hex){ hex=_sc(hex); if(!hex||hex.charAt(0)!=='#') return null; var h=hex.slice(1); if(h.length===3) h=h[0]+h[0]+h[1]+h[1]+h[2]+h[2]; if(h.length!==6) return null; var r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); return (0.2126*r+0.7152*g+0.0722*b)/255; } function _autoFg(bg,fallback){ var L=_lum(bg); if(L==null) return _sc(fallback)||''; return L>0.62?'#1a2230':'#ffffff'; } function _px(v,defv){ if(v==null||v==='') return defv; var n=parseFloat(v); return isFinite(n)?(n+'px'):defv; } var _subBg=_sc(nm.subBg); _set('--nm-sub-bg', _subBg); var _subFg=_sc(nm.subFg)||(_subBg?_autoFg(_subBg, nm.fg||'#ffffff'):''); _set('--nm-sub-fg', _subFg); _set('--nm-sub-hover-fg', _sc(nm.subHoverFg)); _set('--nm-sub-hover-bg', _sc(nm.subHoverBg)); _set('--nm-sub-stroke', _sc(nm.subStroke)); _set('--nm-sub-stroke-w', _px(nm.subStrokeWidth!=null&&nm.subStrokeWidth!==''?nm.subStrokeWidth:'1','1px')); _set('--nm-sub-hover-stroke', _sc(nm.subHoverStroke)); if(nm.subHoverStrokeWidth!=null&&nm.subHoverStrokeWidth!=='') _set('--nm-sub-hover-stroke-w', _px(nm.subHoverStrokeWidth,'0px')); else node.style.removeProperty('--nm-sub-hover-stroke-w'); })(); (function(){ function _nmWireDrops(root){ root=root||document; var drops=root.querySelectorAll('.hn-drop,.nm-drop'); for(var i=0;i<drops.length;i++){ (function(drop){ if(drop.__nmWired) return; drop.__nmWired=1; var btn=drop.querySelector('.hn-parent,.nm-parent'); if(!btn) return; btn.addEventListener('click',function(e){ e.preventDefault(); e.stopPropagation(); var open=!drop.classList.contains('hn-open'); Array.prototype.forEach.call(document.querySelectorAll('.hn-drop.hn-open,.nm-drop.hn-open'),function(d){ if(d!==drop){ d.classList.remove('hn-open'); var b=d.querySelector('.hn-parent,.nm-parent'); if(b) b.setAttribute('aria-expanded','false'); } }); drop.classList.toggle('hn-open',open); btn.setAttribute('aria-expanded',open?'true':'false'); }); })(drops[i]); } } if(!window.__nmDropDocClose){ window.__nmDropDocClose=1; document.addEventListener('click',function(e){ if(e.target.closest&&e.target.closest('.hn-drop,.nm-drop')) return; Array.prototype.forEach.call(document.querySelectorAll('.hn-drop.hn-open,.nm-drop.hn-open'),function(d){ d.classList.remove('hn-open'); var b=d.querySelector('.hn-parent,.nm-parent'); if(b) b.setAttribute('aria-expanded','false'); }); }); document.addEventListener('keydown',function(e){ if(e.key!=='Escape') return; Array.prototype.forEach.call(document.querySelectorAll('.hn-drop.hn-open,.nm-drop.hn-open'),function(d){ d.classList.remove('hn-open'); var b=d.querySelector('.hn-parent,.nm-parent'); if(b) b.setAttribute('aria-expanded','false'); }); }); } _nmWireDrops(document); })(); }
    function _lpRich(s){ s=(s==null?'':String(s)); var d=document.createElement('div'); d.textContent=s; return d.innerHTML.replace(/&lt;(\/?)(br|p|b|strong|i|em|u|small|sup|sub|mark)( ?\/?)&gt;/gi,function(m,a,b){ return '<'+a+b.toLowerCase()+'>'; }); }
    function _lpRichWalk(root){ try{ if(!root||!document.createTreeWalker) return; var re=/<\/?(br|p|b|strong|i|em|u|small|sup|sub|mark)\b/i; var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null); var hits=[],n; while((n=w.nextNode())){ var v=n.nodeValue; if(v&&v.indexOf('<')>=0&&re.test(v)){ var pn=n.parentNode, t=pn&&pn.nodeName; if(t&&t!=='SCRIPT'&&t!=='STYLE'&&t!=='TEXTAREA') hits.push(n); } } for(var i=0;i<hits.length;i++){ var tn=hits[i], sp=document.createElement('span'); sp.innerHTML=_lpRich(tn.nodeValue); var fr=document.createDocumentFragment(); while(sp.firstChild) fr.appendChild(sp.firstChild); if(tn.parentNode) tn.parentNode.replaceChild(fr,tn); } }catch(_e){} }
    function _lpSecAppearanceCss(){
      var st=document.getElementById('lp-sec-appearance-css');
      if(!st){ st=document.createElement('style'); st.id='lp-sec-appearance-css'; document.head.appendChild(st); }
      /* Edges are absolute overlays (52px). Angle/curve SVG paints the *adjacent*
         colour into the section (same idea as wave). CSS fallbacks use from=above /
         to=below — never the section’s own fill alone (that made diagonal/curve invisible). */
      st.textContent='[data-sec].lp-sec-has-edge{position:relative;overflow:visible}'
        +'[data-sec]>.lp-sec-edge{position:absolute;left:0;right:0;height:52px;pointer-events:none;z-index:3;line-height:0;overflow:hidden}'
        +'[data-sec]>.lp-sec-edge-top{top:0;margin-top:-1px}'
        +'[data-sec]>.lp-sec-edge-bottom{bottom:0;margin-bottom:-1px}'
        +'[data-sec]>.lp-sec-edge svg{width:100%;height:100%;display:block}'
        +'[data-sec]>.lp-sec-edge-fade.lp-sec-edge-top{background:linear-gradient(to bottom,var(--lp-edge-from),var(--lp-edge-to))}'
        +'[data-sec]>.lp-sec-edge-fade.lp-sec-edge-bottom{background:linear-gradient(to bottom,var(--lp-edge-from),var(--lp-edge-to))}'
        +'[data-sec]>.lp-sec-edge-angle.lp-sec-edge-top{background:var(--lp-edge-from);clip-path:polygon(0 0,100% 0,0 100%)}'
        +'[data-sec]>.lp-sec-edge-angle.lp-sec-edge-bottom{background:var(--lp-edge-to);clip-path:polygon(100% 0,100% 100%,0 100%)}'
        +'[data-sec]>.lp-sec-edge-curve.lp-sec-edge-top{background:var(--lp-edge-from);clip-path:ellipse(70% 100% at 50% 0)}'
        +'[data-sec]>.lp-sec-edge-curve.lp-sec-edge-bottom{background:var(--lp-edge-to);clip-path:ellipse(70% 100% at 50% 100%)}';
    }
    var LP_SEC_EDGE_H=52;
    function _secAppRememberPad(node){
      if(node.hasAttribute('data-lp-edge-pad0')) return;
      try{
        var cs=getComputedStyle(node);
        node.setAttribute('data-lp-edge-pad0', JSON.stringify({
          t: parseFloat(cs.paddingTop)||0,
          b: parseFloat(cs.paddingBottom)||0
        }));
      }catch(e){ node.setAttribute('data-lp-edge-pad0','{"t":0,"b":0}'); }
    }
    function _secAppApplyEdgePad(node, topOn, botOn){
      _secAppRememberPad(node);
      var base={t:0,b:0};
      try{ base=JSON.parse(node.getAttribute('data-lp-edge-pad0')||'{}')||base; }catch(e){}
      if(topOn) node.style.paddingTop=((+base.t||0)+LP_SEC_EDGE_H)+'px';
      else node.style.removeProperty('padding-top');
      if(botOn) node.style.paddingBottom=((+base.b||0)+LP_SEC_EDGE_H)+'px';
      else node.style.removeProperty('padding-bottom');
    }
    function _secAppHex(v){ v=String(v||'').trim(); if(!v) return ''; if(/^#[0-9a-fA-F]{3}$/.test(v)) return '#'+v[1]+v[1]+v[2]+v[2]+v[3]+v[3]; return /^#[0-9a-fA-F]{6}$/.test(v)?v:''; }
    function _secAppRgb(node){
      try{ var cs=getComputedStyle(node), bg=cs.backgroundColor; if(bg&&bg!=='rgba(0, 0, 0, 0)'&&bg!=='transparent') return bg; }catch(e){}
      return '#eef2f6';
    }
    function _secAppEdge(node,pos,type,fromCol,toCol){
      if(!type||type==='none') return;
      var el=document.createElement('div');
      el.className='lp-sec-edge lp-sec-edge-'+pos+' lp-sec-edge-'+type;
      el.setAttribute('aria-hidden','true');
      el.style.setProperty('--lp-edge-from',fromCol||'transparent');
      el.style.setProperty('--lp-edge-to',toCol||'transparent');
      var fc=fromCol||'#eef2f6', tc=toCol||'#eef2f6';
      /* SVG edges: paint adjacent colour into this section (wave / diagonal / soft curve) */
      if(type==='wave'){
        el.innerHTML=(pos==='top')
          ?'<svg viewBox="0 0 1200 52" preserveAspectRatio="none" aria-hidden="true"><path fill="'+fc+'" d="M0,0 H1200 V18 C900,52 700,0 500,26 C300,52 120,10 0,30 Z"/><path fill="'+tc+'" d="M0,30 C120,10 300,52 500,26 C700,0 900,52 1200,18 V52 H0 Z"/></svg>'
          :'<svg viewBox="0 0 1200 52" preserveAspectRatio="none" aria-hidden="true"><path fill="'+fc+'" d="M0,0 H1200 V34 C900,0 700,52 500,26 C300,0 120,42 0,22 Z"/><path fill="'+tc+'" d="M0,22 C120,42 300,0 500,26 C700,52 900,0 1200,34 V52 H0 Z"/></svg>';
      } else if(type==='angle'){
        /* Top: previous colour wedges down from the left; bottom: next colour wedges up from the right */
        el.innerHTML=(pos==='top')
          ?'<svg viewBox="0 0 1200 52" preserveAspectRatio="none" aria-hidden="true"><path fill="'+fc+'" d="M0,0 H1200 L0,52 Z"/></svg>'
          :'<svg viewBox="0 0 1200 52" preserveAspectRatio="none" aria-hidden="true"><path fill="'+tc+'" d="M1200,0 V52 H0 Z"/></svg>';
      } else if(type==='curve'){
        /* Soft arch of the adjacent colour into this section */
        el.innerHTML=(pos==='top')
          ?'<svg viewBox="0 0 1200 52" preserveAspectRatio="none" aria-hidden="true"><path fill="'+fc+'" d="M0,0 H1200 V6 Q600,56 0,6 Z"/></svg>'
          :'<svg viewBox="0 0 1200 52" preserveAspectRatio="none" aria-hidden="true"><path fill="'+tc+'" d="M0,52 H1200 V46 Q600,-4 0,46 Z"/></svg>';
      }
      if(pos==='top') node.insertBefore(el,node.firstChild); else node.appendChild(el);
      node.classList.add('lp-sec-has-edge');
    }
    function applySectionAppearances(C){
      _lpSecAppearanceCss();
      C=C||{}; var SEC=C.sections||{}, main=document.querySelector('main#top')||document.body;
      var ordered=[];
      if(main){ main.querySelectorAll(':scope > [data-sec]').forEach(function(n){ var id=n.getAttribute('data-sec'); if(id) ordered.push({node:n,id:id}); }); }
      if(!ordered.length) document.querySelectorAll('[data-sec]').forEach(function(n){ var id=n.getAttribute('data-sec'); if(id) ordered.push({node:n,id:id}); });
      var bgs={};
      ordered.forEach(function(it){ bgs[it.id]=_secAppRgb(it.node); });
      ordered.forEach(function(it,idx){
        var n=it.node, id=it.id, ap=(SEC[id]&&SEC[id].appearance)||{};
        _secAppRememberPad(n);
        n.classList.remove('lp-sec-has-edge');
        n.style.removeProperty('background');
        n.style.removeProperty('border');
        n.style.removeProperty('border-top');
        n.style.removeProperty('border-bottom');
        n.style.removeProperty('border-left');
        n.style.removeProperty('border-right');
        n.removeAttribute('data-lp-sec-bg');
        var edges=n.querySelectorAll(':scope > .lp-sec-edge');
        for(var ei=edges.length-1;ei>=0;ei--) edges[ei].remove();
        function _secAppPaintText(on){
          function setEl(el, hex){ if(!el) return; if(on&&hex) el.style.color=hex; else el.style.removeProperty('color'); }
          var eb=on?_secAppHex(ap.eyebrowColor):'';
          var ti=on?_secAppHex(ap.titleColor||ap.headingColor):'';
          var intro=on?_secAppHex(ap.introColor):'';
          setEl(n.querySelector('.eyebrow'), eb);
          setEl(n.querySelector('.ig-title')||n.querySelector('.section-head h2')||n.querySelector('h2'), ti);
          setEl(n.querySelector('.ig-sub')||n.querySelector('.section-head p'), intro);
        }
        if(!ap.custom){
          _secAppApplyEdgePad(n, false, false);
          _secAppPaintText(false);
          bgs[id]=_secAppRgb(n);
          return;
        }
        var bg=_secAppHex(ap.containerBg);
        if(bg){ n.style.setProperty('background',bg,'important'); n.setAttribute('data-lp-sec-bg',bg); bgs[id]=bg; }
        else bgs[id]=_secAppRgb(n);
        _secAppPaintText(true);
        var sc=_secAppHex(ap.strokeColor), sw=(ap.strokeWidth!=null?+ap.strokeWidth:0);
        if(isNaN(sw)) sw=0;
        var sides=ap.strokeSides||'both';
        if(sc&&sw>0){
          if(sides==='all') n.style.border=sw+'px solid '+sc;
          else {
            if(sides==='both'||sides==='top') n.style.borderTop=sw+'px solid '+sc;
            if(sides==='both'||sides==='bottom') n.style.borderBottom=sw+'px solid '+sc;
          }
        }
        var prevBg=idx>0?bgs[ordered[idx-1].id]:_secAppRgb(document.body);
        var nextBg=idx<ordered.length-1?bgs[ordered[idx+1].id]:_secAppRgb(document.body);
        var curBg=bgs[id];
        var tTop=ap.transitionTop||'none';
        var tBot=ap.transitionBottom||'none';
        _secAppEdge(n,'top',tTop,prevBg,curBg);
        _secAppEdge(n,'bottom',tBot,curBg,nextBg);
        _secAppApplyEdgePad(n, !!(tTop&&tTop!=='none'), !!(tBot&&tBot!=='none'));
      });
    }
    function applyVisitorAppearance(C){
    C=C||{}; var va=C.visitorAppearance||{}, de=document.documentElement;
    if(!va||typeof va!=='object') return;
    var st=va.siteTheme||'classic-light';
    if(!st||st==='classic-light'||st==='match-brand') de.removeAttribute('data-lp-site-theme');
    else de.setAttribute('data-lp-site-theme', st);
    var scheme=va.colorScheme||'brand';
    if(va.allowColorSchemes===false) scheme='brand';
    try{ var _scs=JSON.parse(localStorage.getItem('leadpages_visitor_colour_scheme')||'null'); if(_scs&&va.allowColorSchemes!==false) scheme=_scs; }catch(e){}
    if(scheme==='seasonal'){ var _sm=new Date().getMonth(); scheme=(_sm<=1)?'summer':(_sm<=4)?'autumn':(_sm<=7)?'winter':(_sm<=10)?'spring':'festive'; }
    if(!scheme||scheme==='brand'){ de.removeAttribute('data-lp-visitor-scheme'); de.removeAttribute('data-lp-visitor-scheme-choice'); }
    else { de.setAttribute('data-lp-visitor-scheme', scheme); de.setAttribute('data-lp-visitor-scheme-choice', scheme); }
    var stored=null;
    try{ stored=JSON.parse(localStorage.getItem('leadpages_visitor_accessibility')||'null'); }catch(e){}
    if(!stored){
      de.dataset.lpVisitorText=(va.defaultTextSize==='large')?'large':'standard';
      de.dataset.lpVisitorContrast=(va.defaultContrast==='high')?'high':'standard';
      if(va.reducedMotionSupport!==false) de.dataset.lpVisitorMotion='standard';
    }
  }
    window.__applyTradeConfig=function(_c){ var __cfg=_c; try{ __cfg=__lpApplyColorOverrides(_c)||_c; }catch(_co){ __cfg=_c; } window.__lpLiveCfg=__cfg; applyCfg(__cfg); try{applyVisitorAppearance(__cfg);}catch(_e){} try{if(window.LPVisitorAccessibility&&window.LPVisitorAccessibility.syncFromSiteConfig){window.LPVisitorAccessibility.syncFromSiteConfig(__cfg);}else if(window.LPVisitorAccessibility&&window.LPVisitorAccessibility.ensureAssets){window.LPVisitorAccessibility.ensureAssets(function(){if(window.LPVisitorAccessibility.syncFromSiteConfig)window.LPVisitorAccessibility.syncFromSiteConfig(__cfg);});}}catch(_e){} try{_lpFooterApply(__cfg);}catch(_e){} try{ var _p=_lpActivePage(__cfg); if(_p) _lpRenderPage(_p); else { var _m=document.getElementById('top'); var _osKeep=_lpDetachLiveOrderStorefront(); if(_m&&window.__lpTopTpl) _m.innerHTML=window.__lpTopTpl; _lpReattachLiveOrderStorefront(_osKeep); applyCfg(__cfg); } }catch(_e){} _lpRichWalk(document.body); try{ if(window.__lpPreviewChromeHide) window.__lpSetPreviewChrome({hideHeader:window.__lpPreviewChromeHide}); }catch(_e){} };
    window.__lpSetPreviewChrome=function(opts){
      opts=opts||{};
      var hide=!!opts.hideHeader;
      window.__lpPreviewChromeHide=hide;
      var h=document.querySelector('header.site')||document.querySelector('header.nav');
      if(h) h.style.display=hide?'none':'';
      var em=document.querySelector('.emerg');
      if(em) em.style.display=hide?'none':'';
      var st=document.getElementById('lp-prev-chrome-hide-css');
      if(!st&&document.head){ st=document.createElement('style'); st.id='lp-prev-chrome-hide-css'; document.head.appendChild(st); }
      if(st) st.textContent=hide?'header.site,header.nav,.site-header,.emerg{display:none!important}':'';
    };
  if(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG&&SITE_CONFIG.theme){ try{ applyThemeVars(SITE_CONFIG.theme); }catch(e){} }
  if(typeof SITE_CONFIG!=='undefined'&&SITE_CONFIG){ try{ applySiteMaxWidth(SITE_CONFIG); }catch(_eSmw0){} try{ applyBreakpoints(SITE_CONFIG); }catch(_eBp0){} }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',_lpBoot); else _lpBoot();
})();