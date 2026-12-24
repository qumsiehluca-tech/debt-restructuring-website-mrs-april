/* DEMO ONLY: on/off buttons for proposed changes. Not for the live site.
   data-on="x"  is shown when x is on;  data-off="x" is shown when x is off.
   Does nothing on the firm's real domains, so every proposal stays hidden there.
   In the demo, forms never send anything. */
(function(){
  "use strict";
  if(/(^|\.)(aprilhstonepa|aprilstonelaw)\.com$/i.test(location.hostname)) return;

  var F = [
    ['tro','TRO service','Homepage'], ['refi','Refinancing service','Homepage'],
    ['reviews','Reviews','Homepage'], ['biz','Business types','Homepage'],
    ['call','Call button','Homepage'], ['text','Text button','Homepage'],
    ['callme','"Call me" form','Homepage'], ['sameday','Same-day callback','Homepage'],
    ['heard','How did you hear about us','Consultation page'],
    ['privacy','Privacy + terms','every page footer'], ['bar','Bar no. + address','every page footer']
  ];
  var KEYS = F.map(function(f){ return f[0]; });
  var APRIL = ['tro','refi','reviews','biz'];
  var KEY = 'april-demo';
  var state = { on: APRIL.slice(), min: false };
  try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch(e){}
  var q = new URLSearchParams(location.search);
  if(q.has('on')) state.on = q.get('on').split(',').filter(function(k){ return KEYS.indexOf(k) > -1; });
  if(q.has('bar')) state.min = q.get('bar') === '0';

  /* no real submissions from a demo */
  var realFetch = window.fetch;
  window.fetch = function(u){
    var url = String((u && u.url) || u);
    if(url.indexOf('/api/') === -1) return realFetch.apply(this, arguments);
    var ok = url.indexOf('/api/submit') > -1;
    if(ok) toast('Demo: this form works, but nothing was sent.');
    return Promise.resolve(new Response(JSON.stringify(ok ? {ok:true} : {error:'Uploads are off in the demo.'}),
      { status: ok ? 200 : 503, headers: {'Content-Type':'application/json'} }));
  };

  var css = document.createElement('style');
  css.textContent =
    '#demo{position:fixed;top:0;left:0;right:0;z-index:200;background:#0b0b0b;color:#eee;font:500 13px/1.3 Inter,Segoe UI,sans-serif;padding:8px 12px;display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-bottom:2px solid #c9a961}' +
    '#demo button{font:inherit;color:#ddd;background:#222;border:1px solid #555;border-radius:99px;padding:6px 11px;cursor:pointer;min-height:32px}' +
    '#demo button[aria-pressed="true"]{background:#1f6b3b;border-color:#3fa566;color:#fff}' +
    '#demo button[aria-pressed="true"]::before{content:"\\2713  "}' +
    '#demo .set{background:none;border-radius:4px;border-color:#c9a961;color:#e6cd95}' +
    '#demo b{color:#c9a961;letter-spacing:.08em}#demo i{flex-basis:100%;height:0}' +
    '#demo.min{left:auto;right:12px;top:auto;bottom:84px;border:1px solid #c9a961;border-radius:99px;padding:4px}' +
    '#demo.min>*:not(.toggle){display:none}' +
    '#demoToast{position:fixed;left:50%;bottom:90px;transform:translateX(-50%);z-index:201;background:#0b0b0b;color:#fff;border:1px solid #c9a961;border-radius:4px;padding:10px 16px;font:500 14px Inter,Segoe UI,sans-serif;max-width:90vw}' +
    '.demo-flash{outline:3px solid #c9a961!important;outline-offset:4px}' +
    '@media(max-width:700px){#demo:not(.min){max-height:45vh;overflow:auto}}';
  document.head.appendChild(css);

  var bar = document.createElement('div');
  bar.id = 'demo'; bar.setAttribute('role','region'); bar.setAttribute('aria-label','Demo options');
  function button(label, cls, fn){
    var b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.className = cls;
    b.addEventListener('click', fn); bar.appendChild(b); return b;
  }
  var tag = document.createElement('b'); tag.textContent = 'DEMO'; bar.appendChild(tag);
  button('Site as it is now','set',function(){ set([]); });
  button("April's requests",'set',function(){ set(APRIL.slice()); });
  button('Everything on','set',function(){ set(KEYS.slice()); });
  button('Copy link','set',function(){
    var link = location.origin + location.pathname + '?on=' + state.on.join(',');
    navigator.clipboard.writeText(link).then(function(){ toast('Link copied. It opens with these same choices.'); },
                                              function(){ window.prompt('Copy this link:', link); });
  });
  var toggle = button('Hide this bar','set toggle',function(){ state.min = !state.min; apply(); });
  bar.appendChild(document.createElement('i'));
  var pills = {};
  F.forEach(function(f){
    pills[f[0]] = button(f[1],'',function(){
      var i = state.on.indexOf(f[0]);
      if(i > -1){ state.on.splice(i,1); apply(); }
      else { state.on.push(f[0]); apply(); reveal(f); }
    });
  });
  document.body.appendChild(bar);

  function set(list){ state.on = list; apply(); }
  function each(sel, fn){ Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }

  function apply(){
    each('[data-on]', function(el){ el.hidden = state.on.indexOf(el.dataset.on) === -1; });
    each('[data-off]', function(el){ el.hidden = state.on.indexOf(el.dataset.off) > -1; });
    var n = 0;
    each('#services .svc:not([hidden]) .svc-no', function(el){ n++; el.firstChild.nodeValue = (n < 10 ? '0' : '') + n; });
    KEYS.forEach(function(k){ pills[k].setAttribute('aria-pressed', state.on.indexOf(k) > -1); });
    bar.classList.toggle('min', state.min);
    toggle.textContent = state.min ? 'Demo options' : 'Hide this bar';
    layout();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch(e){}
    if(q.has('on') || q.has('bar')){ history.replaceState(null,'',location.pathname + location.hash); q = new URLSearchParams(); }
  }
  function layout(){
    var h = state.min ? 0 : bar.offsetHeight;
    document.body.style.paddingTop = h + 'px';
    document.documentElement.style.scrollPaddingTop = (88 + h) + 'px';
    var nav = document.getElementById('nav'); if(nav) nav.style.top = h + 'px';
  }
  window.addEventListener('resize', layout);

  /* jump to what was just switched on, so the change is easy to see */
  function reveal(f){
    var hit = null;
    each('[data-on="' + f[0] + '"]', function(el){ if(!hit && el.offsetParent !== null) hit = el; });
    if(!hit){ toast('On. You can see it on: ' + f[2] + '.'); return; }
    var box = hit.offsetHeight > window.innerHeight * .6;
    hit.scrollIntoView({ block: box ? 'start' : 'center' });
    hit.classList.add('demo-flash');
    setTimeout(function(){ hit.classList.remove('demo-flash'); }, 1600);
  }
  var timer;
  function toast(msg){
    var t = document.getElementById('demoToast') || document.body.appendChild(Object.assign(document.createElement('div'),{id:'demoToast'}));
    t.setAttribute('role','status'); t.textContent = msg;
    clearTimeout(timer); timer = setTimeout(function(){ t.remove(); }, 3500);
  }
  apply();
})();
