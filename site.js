// LAX Studio — zajednička skripta za stranice usluga
(function () {
  // ---- Radno vrijeme (vrijeme u Banjoj Luci) ----
  var H = {1:[12,19],2:[12,19],3:[12,19],4:[9,16],5:[9,16],6:[9,15],0:null};
  var DAN = ['nedjelja','ponedjeljak','utorak','srijeda','četvrtak','petak','subota'];
  var DANOM = ['nedjeljom','ponedjeljkom','utorkom','srijedom','četvrtkom','petkom','subotom'];
  var U_DAN = ['u nedjelju','u ponedjeljak','u utorak','u srijedu','u četvrtak','u petak','u subotu'];
  function hh(n){ return String(n).padStart(2,'0') + ':00'; }
  function nowBL(){
    var p = {}; new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Sarajevo',weekday:'short',hour:'2-digit',minute:'2-digit',hour12:false})
      .formatToParts(new Date()).forEach(function(x){ p[x.type] = x.value; });
    return { d: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(p.weekday), m: (+p.hour % 24) * 60 + (+p.minute) };
  }
  function nextOpen(d){ for (var i = 1; i <= 7; i++){ var n = (d + i) % 7; if (H[n]) return {n:n, i:i}; } }
  var ENDAY = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function statusEN(){
    var t0 = nowBL(), d = t0.d, m = t0.m, t = H[d], nx = nextOpen(d), kad = nx.i === 1 ? 'tomorrow (' + ENDAY[nx.n] + ')' : 'on ' + ENDAY[nx.n];
    if (!t) return {cls:'closed', txt:'Today is ' + ENDAY[d] + ' — <b>we are closed on ' + ENDAY[d] + 's</b>. See you ' + kad + ' from ' + hh(H[nx.n][0]) + '.'};
    if (m < t[0]*60) return {cls:'soon', txt:'Today (' + ENDAY[d] + ') we work <b>' + hh(t[0]) + ' – ' + hh(t[1]) + '</b> · opening at ' + hh(t[0])};
    if (m < t[1]*60) return {cls:'open-now', txt:'<b>We are open now</b> · today (' + ENDAY[d] + ') until ' + hh(t[1])};
    return {cls:'closed', txt:'We are closed for today · opening ' + kad + ' at <b>' + hh(H[nx.n][0]) + '</b>'};
  }
  function status(){
    if (window.LAX_EN) return statusEN();
    var t0 = nowBL(), d = t0.d, m = t0.m, t = H[d], nx = nextOpen(d);
    var kad = nx.i === 1 ? 'sutra (' + DAN[nx.n] + ')' : U_DAN[nx.n];
    if (!t) return {cls:'closed', txt:'Danas je ' + DAN[d] + ' — <b>' + DANOM[d] + ' ne radimo</b>. Vidimo se ' + kad + ' od ' + hh(H[nx.n][0]) + '.'};
    if (m < t[0]*60) return {cls:'soon', txt:'Danas (' + DAN[d] + ') radimo <b>' + hh(t[0]) + ' – ' + hh(t[1]) + '</b> · otvaramo u ' + hh(t[0])};
    if (m < t[1]*60) return {cls:'open-now', txt:'<b>Sada smo otvoreni</b> · danas (' + DAN[d] + ') radimo do ' + hh(t[1])};
    return {cls:'closed', txt:'Za danas smo zatvorili · otvaramo ' + kad + ' u <b>' + hh(H[nx.n][0]) + '</b>'};
  }
  function render(){
    var s = status(), tb = document.getElementById('topbar');
    if (tb){ tb.className = 'topbar ' + s.cls; document.getElementById('tbText').innerHTML = s.txt + ' <a href="#lokacija">Radno vrijeme i lokacija</a>'; }
    var d = nowBL().d;
    document.querySelectorAll('[data-hours] tr').forEach(function(r){ r.classList.toggle('today', +r.dataset.d === d); });
  }
  render(); setInterval(render, 60000);

  // ---- Cjenovnik iz baze ----
  var box = document.getElementById('cjenovnik');
  if (!box) return;
  var cat = box.dataset.cat, C = window.LAX_CONFIG || {};
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function km(n){ return Number(n).toLocaleString('bs-BA',{maximumFractionDigits:2}) + ' KM'; }
  function empty(){ box.innerHTML = '<p class="muted">Za cijene i slobodne termine pozovite nas ili pišite na Viber / WhatsApp.</p>'; }

  // ---- Galerija radova (dodaje se u adminu → Galerija) ----
  var gs = document.querySelector('[data-gal]');
  if (gs && C.SUPABASE_URL && !/OVDJE|VAS-PROJEKAT/.test(C.SUPABASE_URL + C.SUPABASE_ANON_KEY)) fetch(C.SUPABASE_URL + '/rest/v1/lax_gallery?select=image_url,link_url,caption&active=eq.true&category=eq.' + encodeURIComponent(gs.dataset.gal) + '&order=sort.asc,created_at.desc',
    {headers: {apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + C.SUPABASE_ANON_KEY}}).then(function(r){ return r.ok ? r.json() : []; }).then(function(L){
    L = (L || []).filter(function(g){ return g.image_url; });
    if (!L.length) return;
    var N = 8, grid = gs.querySelector('.gal-g');
    grid.innerHTML = L.map(function(g, i){
      return '<button type="button" data-i="' + i + '"' + (i >= N ? ' class="more"' : '') + ' aria-label="Rad ' + (i + 1) + '"><img loading="lazy" src="' + esc(g.image_url) + '" alt="' + esc(g.caption || 'Rad iz LAX Studija') + '"></button>';
    }).join('');
    if (L.length > N){ var mb = document.createElement('button'); mb.type = 'button'; mb.className = 'gal-more'; mb.textContent = window.LAX_EN ? 'Show more' : 'Prikaži još (' + (L.length - N) + ')'; mb.onclick = function(){ gs.classList.add('all'); }; grid.after(mb); }
    gs.hidden = false;
    var lb = document.createElement('div'); lb.className = 'lb'; lb.innerHTML = '<button class="x" aria-label="Zatvori">×</button><button class="pv" aria-label="Prethodna">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="nx" aria-label="Sljedeća">›</button>';
    document.body.appendChild(lb);
    var cur = 0, im = lb.querySelector('img'), fc = lb.querySelector('figcaption');
    function show(i){ cur = (i + L.length) % L.length; var g = L[cur]; im.src = g.image_url; im.alt = g.caption || '';
      fc.innerHTML = esc(g.caption || '') + (g.link_url ? (g.caption ? ' · ' : '') + '<a href="' + esc(g.link_url) + '" target="_blank" rel="noopener">' + (window.LAX_EN ? 'View on Instagram' : 'Pogledaj na Instagramu') + '</a>' : '');
      lb.querySelector('.pv').style.display = lb.querySelector('.nx').style.display = L.length > 1 ? '' : 'none'; }
    function close(){ lb.classList.remove('on'); document.body.style.overflow = ''; }
    grid.addEventListener('click', function(e){ var b = e.target.closest('button[data-i]'); if (!b) return; show(+b.dataset.i); lb.classList.add('on'); document.body.style.overflow = 'hidden'; });
    lb.querySelector('.x').onclick = close; lb.querySelector('.pv').onclick = function(){ show(cur - 1); }; lb.querySelector('.nx').onclick = function(){ show(cur + 1); };
    lb.addEventListener('click', function(e){ if (e.target === lb) close(); });
    document.addEventListener('keydown', function(e){ if (!lb.classList.contains('on')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
    var sx = null; lb.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive: true});
    lb.addEventListener('touchend', function(e){ if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1)); sx = null; });
  }).catch(function(){});
  if (!window.laxData || !C.SUPABASE_URL || /OVDJE|VAS-PROJEKAT/.test(C.SUPABASE_URL + C.SUPABASE_ANON_KEY)) return empty();
  laxData().then(function(D){
    var list = (D.services || []).filter(function(x){ return x.category === cat; }), show = D.settings.services_show_prices !== false;
    if (!list.length) return empty();
    box.innerHTML = list.map(function(x){
      var showP = show && x.show_price && x.price != null;
      var meta = [x.description, x.duration_min ? x.duration_min + ' min' : ''].filter(Boolean).join(' · ');
      return '<div class="pl-i"><div><b>' + esc(x.name) + '</b>' + (meta ? '<small>' + esc(meta) + '</small>' : '') + '</div>' +
        (showP ? '<div class="pr">' + (x.price_from ? (window.LAX_EN ? 'from ' : 'od ') : '') + km(x.price) + '</div>' : '<div class="pr na">Cijena na upit</div>') + '</div>';
    }).join('');
  }).catch(empty);
})();
