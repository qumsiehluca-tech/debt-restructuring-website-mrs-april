/* Call-me form on the homepage. Posts to /api/submit as formType "callback". */
(function(){
  "use strict";
  var card = document.getElementById('callmeCard');
  if(!card) return;
  var name = card.querySelector('[name="name"]'), phone = card.querySelector('[name="phone"]');
  var err = card.querySelector('.x-err'), btn = card.querySelector('button');

  phone.addEventListener('input', function(){
    var d = phone.value.replace(/\D/g,'').slice(0,10);
    phone.value = d.length > 6 ? '(' + d.slice(0,3) + ') ' + d.slice(3,6) + '-' + d.slice(6)
                : d.length > 3 ? '(' + d.slice(0,3) + ') ' + d.slice(3) : d;
  });
  [name, phone].forEach(function(f){ f.addEventListener('input', function(){ f.classList.remove('bad'); err.textContent = ''; }); });

  btn.addEventListener('click', function(){
    var badName = name.value.trim().length < 2;
    var badPhone = phone.value.replace(/\D/g,'').length !== 10;
    name.classList.toggle('bad', badName);
    phone.classList.toggle('bad', badPhone);
    if(badName || badPhone){
      err.textContent = badName ? 'Please enter your name.' : 'Please enter a 10-digit phone number.';
      (badName ? name : phone).focus();
      return;
    }
    var data = { formType: 'callback' };
    card.querySelectorAll('[name]').forEach(function(f){
      if(f.name === 'website' || !f.closest('[hidden]')) data[f.name] = f.value.trim();
    });
    btn.disabled = true; btn.textContent = 'Sending…';
    fetch('/api/submit', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(data) })
      .then(function(r){ return r.json(); })
      .then(function(r){
        if(!r || !r.ok) throw new Error((r && r.error) || 'Unknown error');
        card.querySelector('.callme-form').hidden = true;
        card.querySelector('.callme-done').hidden = false;
      })
      .catch(function(){
        err.textContent = 'That did not send. Please call (760) 717-5184.';
        btn.disabled = false; btn.textContent = 'Call me back';
      });
  });
})();
