#!/usr/bin/env node
/**
 * Quote form enquiry paths (e.g. Residential / Commercial) + date and number fields.
 * Replaces the shared /*LPQX*\/ … /*END-LPQX*\/ block in every copy of the quote code
 * (trade.template.json, landing-shell-neutral-v1.template.json, marketplace/demos/demo-shared.js).
 *
 * All additive — a site without the new keys renders exactly as before:
 *   sections.quote.paths = [{ key, label, icon?, uploadsLabel?, uploadsHelp? }]   two or more = a
 *       "Project type" switch at the top of the form (label: sections.quote.pathsLabel)
 *   sections.quote.extraFields[].path = '<key>'   field shows only on that path ('' = every path)
 *   sections.quote.extraFields[].type += 'date' | 'number'
 *   sections.quote.fieldOrder = 'project-first'   project questions first, name / phone / email after
 * The chosen path is sent as the first answer ("Project type: Commercial"), so it shows in the
 * lead email and the dashboard like any other answer. Hidden path fields are never sent.
 *
 *   node scripts/patch-quote-paths.js          # patch (idempotent)
 *   node scripts/patch-quote-paths.js --check
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const MARK = '/*LPQX*/';
const END = '/*END-LPQX*/';
const VERSION = '/*LPQX-paths-v1*/';

const LIB = MARK + VERSION + String.raw`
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
` + END;

function replaceBlock(src) {
  const i = src.indexOf(MARK), j = src.indexOf(END);
  if (i < 0 || j < 0) return { out: src, changed: false, missing: true };
  const cur = src.slice(i, j + END.length);
  if (cur === LIB) return { out: src, changed: false };
  return { out: src.slice(0, i) + LIB + src.slice(j + END.length), changed: true };
}

function main() {
const check = process.argv.includes('--check');
let bad = 0;
const targets = [
  { rel: 'trade.template.json', json: true },
  { rel: 'landing-shell-neutral-v1.template.json', json: true },
  { rel: 'marketplace/demos/demo-shared.js', json: false }
];
for (const t of targets) {
  const f = path.join(ROOT, t.rel);
  if (!fs.existsSync(f)) continue;
  const raw = fs.readFileSync(f, 'utf8');
  let src = raw, obj = null;
  if (t.json) { obj = JSON.parse(raw); src = obj.html; }
  const r = replaceBlock(src);
  if (r.missing) { console.log('no LPQX block  ' + t.rel); continue; }
  if (check) { if (src.indexOf(LIB) < 0) { bad++; console.log('UNPATCHED ' + t.rel); } else console.log('ok      ' + t.rel); continue; }
  if (!r.changed) { console.log('ok      ' + t.rel); continue; }
  if (t.json) {
    obj.html = r.out;
    // keep the file's own formatting: these templates are one-line JSON
    fs.writeFileSync(f, JSON.stringify(obj) + (raw.endsWith('\n') ? '\n' : ''));
  } else fs.writeFileSync(f, r.out);
  console.log('patched ' + t.rel);
}
if (check && bad) process.exit(1);
}
if (require.main === module) main();
module.exports = { LIB, MARK, END };
