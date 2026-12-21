// LAX Studio — "Pitajte nas": brzi odgovori (cijene uživo iz cjenovnika, radno vrijeme, lokacija,
// zakazivanje, bodovi, shop) + nastavak razgovora na Viber / WhatsApp / Instagram.
(function () {
  if (window.LAXChat) return;
  var PHONE = '+38766864406', PHONE_TXT = '066 864-406', WA = '38766864406';
  var IG = 'https://www.instagram.com/laxstudiobl/';
  var MAPS = 'https://www.google.com/maps/dir/?api=1&destination=LAX+Studio+Banja+Luka&destination_place_id=ChIJi50M1xEDXkcRCmPHzuFS_k8';
  var ADDR = 'Aleja Svetog Save 17, 78000 Banja Luka';
  // radno vrijeme: 1=pon … 6=sub, nedjelja zatvoreno
  var HOURS = {1: [12, 19], 2: [12, 19], 3: [12, 19], 4: [9, 16], 5: [9, 16], 6: [9, 15]};
  var EN = !!window.LAX_EN;
  var DAYS = EN ? ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] : ['Nedjelja', 'Ponedjeljak', 'Utorak', 'Srijeda', 'Četvrtak', 'Petak', 'Subota'];
  var CAT = {kosa: 'Kosa', nokti: 'Nokti', trepavice: 'Trepavice i obrve', trajna: 'Trajna šminka', lice: 'Tretmani lica', tijelo: 'Tijelo i depilacija', sminkanje: 'Šminkanje', edukacije: 'Edukacije'};

  var G = '#a8803f', G2 = '#c9a467', INK = '#2b2420', BG = '#f7f1ea', LINE = '#e8dccd', MUT = '#7a6c60';
  var css = '' +
    '.lc-fab{position:fixed;right:22px;bottom:22px;z-index:150;width:62px;height:62px;border-radius:50%;border:0;cursor:pointer;background:linear-gradient(145deg,' + G2 + ',' + G + ');color:#fff;box-shadow:0 14px 34px rgba(138,102,48,.38);display:flex;align-items:center;justify-content:center;transition:transform .2s}' +
    '.lc-fab:hover{transform:translateY(-3px) scale(1.03)}.lc-fab svg{width:28px;height:28px}' +
    '.lc-fab:after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1.5px solid ' + G2 + ';opacity:0;animation:lcPing 3.2s ease-out 2s infinite}' +
    '@keyframes lcPing{0%{opacity:.7;transform:scale(.9)}80%,100%{opacity:0;transform:scale(1.25)}}' +
    '.lc-on .lc-fab:after{display:none}' +
    '.lc-tip{position:fixed;right:96px;bottom:34px;z-index:150;background:#fff;color:' + INK + ';border:1px solid ' + LINE + ';border-radius:18px 18px 4px 18px;padding:11px 16px;font:15px/1.3 "Jost",system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.1);opacity:0;transform:translateY(8px);transition:all .35s;pointer-events:none;max-width:230px}' +
    '.lc-tip.on{opacity:1;transform:none;pointer-events:auto;cursor:pointer}.lc-tip b{font-weight:500}' +
    '.lc{position:fixed;right:22px;bottom:96px;z-index:160;width:min(390px,calc(100vw - 28px));height:min(600px,calc(100vh - 130px));background:' + BG + ';border-radius:26px;box-shadow:0 30px 80px rgba(43,36,32,.28);display:flex;flex-direction:column;overflow:hidden;font-family:"Jost",system-ui,sans-serif;color:' + INK + ';opacity:0;transform:translateY(16px) scale(.98);transform-origin:bottom right;pointer-events:none;transition:opacity .25s,transform .25s}' +
    '.lc-on .lc{opacity:1;transform:none;pointer-events:auto}' +
    '.lc-h{background:' + INK + ';color:#f7f1ea;padding:16px 18px;display:flex;align-items:center;gap:12px}' +
    '.lc-h img{width:44px;height:44px;border-radius:50%;background:#fff;box-shadow:0 0 0 2px ' + G2 + '}' +
    '.lc-h b{display:block;font:500 21px/1.1 "Cormorant Garamond",Georgia,serif;letter-spacing:.01em}' +
    '.lc-h small{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#cdbfae;margin-top:3px;white-space:nowrap}' +
    '.lc-h small i{width:8px;height:8px;flex:none;border-radius:50%;background:#7c7066}.lc-h small i.op{background:#5fbf7a;box-shadow:0 0 0 3px rgba(95,191,122,.25)}' +
    '.lc-x{margin-left:auto;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.1);color:#fff;font-size:22px;cursor:pointer;line-height:1}' +
    '.lc-b{flex:1;overflow-y:auto;padding:18px 16px 8px;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}' +
    '.lc-m{max-width:88%;padding:11px 15px;border-radius:18px;font-size:15px;line-height:1.45;animation:lcIn .25s ease}' +
    '@keyframes lcIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}' +
    '.lc-m.bot{background:#fff;border:1px solid ' + LINE + ';border-bottom-left-radius:5px;align-self:flex-start}' +
    '.lc-m.me{background:' + G + ';color:#fff;border-bottom-right-radius:5px;align-self:flex-end}' +
    '.lc-m a{color:' + G + ';text-decoration:underline}.lc-m.me a{color:#fff}' +
    '.lc-m small{color:' + MUT + '}' +
    '.lc-q{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;max-width:100%;animation:lcIn .25s ease}' +
    '.lc-q button{border:1px solid ' + G2 + ';background:#fff;color:#8a6630;border-radius:20px;padding:8px 13px;font:14px "Jost",system-ui,sans-serif;cursor:pointer;transition:background .15s}' +
    '.lc-q button:hover{background:#fbf3e6}' +
    '.lc-pr{display:flex;flex-direction:column;gap:2px;margin:4px 0 2px}' +
    '.lc-pr div{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-bottom:1px dashed ' + LINE + ';font-size:14.5px}.lc-pr div:last-child{border-bottom:0}' +
    '.lc-pr span small{display:block;font-size:12px;color:' + MUT + '}.lc-pr b{font-weight:500;white-space:nowrap;color:#8a6630}' +
    '.lc-hr{display:grid;grid-template-columns:1fr auto;gap:3px 16px;font-size:14.5px;margin-top:6px}.lc-hr .t{font-weight:500;color:#8a6630}' +
    '.lc-go{display:flex;flex-direction:column;gap:8px;margin-top:8px}' +
    '.lc-go a{display:flex;align-items:center;gap:10px;padding:11px 14px;border-radius:14px;color:#fff!important;text-decoration:none!important;font-size:14.5px}' +
    '.lc-go a svg{width:20px;height:20px;flex:none}' +
    '.lc-go .v{background:#7360f2}.lc-go .w{background:#25a35a}.lc-go .i{background:linear-gradient(90deg,#d62976,#962fbf)}.lc-go .p{background:' + INK + '}.lc-go .g{background:' + G + '}' +
    '.lc-f{display:flex;gap:8px;padding:12px 14px 14px;border-top:1px solid ' + LINE + ';background:#fbf7f2}' +
    '.lc-f input{flex:1;border:1px solid ' + LINE + ';border-radius:22px;padding:11px 16px;font:15px "Jost",system-ui,sans-serif;background:#fff;color:' + INK + ';outline:none}' +
    '.lc-f input:focus{border-color:' + G2 + '}' +
    '.lc-f button{width:44px;height:44px;border-radius:50%;border:0;background:' + G + ';color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}.lc-f button svg{width:20px;height:20px}' +
    '@media (max-width:560px){.lc{right:0;bottom:0;width:100vw;height:88vh;height:88dvh;border-radius:24px 24px 0 0;transform-origin:bottom center}.lc-fab{right:16px;bottom:16px;width:58px;height:58px}.lc-on .lc-fab{display:none}.lc-tip{right:84px;bottom:26px}}' +
    '@media (prefers-reduced-motion:reduce){.lc-fab:after{animation:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var I = {
    chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M12 10.3c-.8-1.2-3-.8-3 .7 0 1.3 3 3.2 3 3.2s3-1.9 3-3.2c0-1.5-2.2-1.9-3-.7z"/></svg>',
    send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    v: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C7 2 3.5 4.4 3.5 10.2c0 3.2 1 5.4 3 6.6V21l3-2.5c.8.1 1.6.2 2.5.2 5 0 8.5-2.4 8.5-8.5S17 2 12 2z"/></svg>',
    w: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 13.6c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.9s.7-2.1 1-2.4c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.4.6-.3.4c.1.2.6 1 1.3 1.6.9.8 1.7 1.1 1.9 1.2.2.1.4.1.5-.1l.8-.9c.2-.2.3-.2.5-.1l1.8.9c.2.1.4.2.4.3.1.1.1.7-.2 1.3z"/></svg>',
    i: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".9" fill="currentColor"/></svg>',
    p: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.8 2z"/></svg>',
    m: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 21s7-7.6 7-12.5A7 7 0 0 0 5 8.5C5 13.4 12 21 12 21z"/><circle cx="12" cy="8.5" r="2.5"/></svg>'
  };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]; }); };
  var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'dj'); };
  var km = function (v) { return (Math.round(v * 100) / 100).toString().replace('.', ',') + ' KM'; };

  var wrap = document.createElement('div');
  wrap.innerHTML = '<button class="lc-fab" type="button" aria-label="Pitajte nas">' + I.chat + '</button>' +
    '<div class="lc-tip" role="status"><b>Imate pitanje?</b> 💬 Cijene, termini, bodovi — pitajte nas.</div>' +
    '<div class="lc" role="dialog" aria-label="Pitajte LAX Studio"><div class="lc-h"><img src="/logo.png" alt=""><div><b>LAX Studio</b><small><i></i><span class="lc-st"></span></small></div><button class="lc-x" type="button" aria-label="Zatvori">×</button></div>' +
    '<div class="lc-b" aria-live="polite"></div>' +
    '<form class="lc-f"><input type="text" placeholder="Npr. koliko košta lash lift?" aria-label="Vaše pitanje" maxlength="200"><button type="submit" aria-label="Pošalji">' + I.send + '</button></form></div>';
  document.body.appendChild(wrap);
  var root = document.documentElement, body = wrap.querySelector('.lc-b'), inp = wrap.querySelector('.lc-f input'), tip = wrap.querySelector('.lc-tip');
  var started = false, lastQ = '';

  // ---------- status otvoreno / zatvoreno ----------
  // praznično radno vrijeme (isto kao u index.html)
  var HOL = {closed: [['2026-12-31', '2027-01-03'], ['2027-01-07', '2027-01-10']], shift: ['2027-01-06'], until: '2027-01-10',
    sr: 'Praznično radno vrijeme: ne radimo 31.12.–3.1. i 7.–10.1. · 6.1. radimo 1. smjenu', en: 'Holiday hours: closed 31 Dec – 3 Jan and 7–10 Jan · 6 Jan morning shift only'};
  function ymd(off) { var d = new Date(); d.setDate(d.getDate() + (off || 0)); return {s: d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2), w: d.getDay(), dm: d.getDate() + '.' + (d.getMonth() + 1) + '.'}; }
  function holClosed(s) { return HOL.closed.some(function (r) { return s >= r[0] && s <= r[1]; }); }
  function holNext() {
    for (var i = 1; i <= 21; i++) { var D = ymd(i); if (holClosed(D.s)) continue;
      if (HOL.shift.indexOf(D.s) >= 0) return EN ? 'on ' + D.dm + ' (morning shift)' : D.dm + ' (1. smjena)';
      if (HOURS[D.w]) return (i === 1 ? (EN ? 'tomorrow' : 'sutra') : (EN ? 'on ' + D.dm : D.dm)) + (EN ? ' at ' : ' u ') + HOURS[D.w][0] + (EN ? ':00' : 'h'); }
    return '';
  }
  function status() {
    var T = ymd(0);
    if (T.s <= HOL.until) {
      var n0 = new Date(), h0 = n0.getHours() + n0.getMinutes() / 60, X0 = HOURS[T.w];
      if (holClosed(T.s)) return {open: false, txt: (EN ? 'Closed for the holidays · opening ' : 'Praznici · otvaramo ') + holNext()};
      if (HOL.shift.indexOf(T.s) >= 0) return {open: false, txt: EN ? 'Today morning shift only' : 'Danas samo 1. smjena'};
      if (!X0 || h0 >= X0[1]) return {open: false, txt: (EN ? 'Closed · opening ' : 'Zatvoreno · otvaramo ') + holNext()};
    }
    return status0();
  }
  function status0() {
    var n = new Date(), d = n.getDay(), h = n.getHours() + n.getMinutes() / 60, H = HOURS[d];
    if (H && h >= H[0] && h < H[1]) return {open: true, txt: (EN ? 'Open until ' : 'Otvoreno do ') + H[1] + ':00'};
    for (var k = 0; k < 7; k++) {
      var dd = (d + k) % 7, X = HOURS[dd];
      if (!X) continue;
      if (k === 0 && h < X[0]) return {open: false, txt: EN ? 'Closed · opening today at ' + X[0] + ':00' : 'Zatvoreno · otvaramo danas u ' + X[0] + 'h'};
      if (k > 0 && EN) return {open: false, txt: 'Closed · opening ' + (k === 1 ? 'tomorrow' : 'on ' + DAYS[dd]) + ' at ' + X[0] + ':00'};
      if (k > 0) return {open: false, txt: 'Zatvoreno · otvaramo ' + (k === 1 ? 'sutra' : DAYS[dd].toLowerCase().replace('ponedjeljak', 'u ponedjeljak').replace(/^(utorak|četvrtak|petak)$/, 'u $1').replace('srijeda', 'u srijedu').replace('subota', 'u subotu')) + ' u ' + X[0] + 'h'};
    }
    return {open: false, txt: ''};
  }
  function drawStatus() { var s = status(); wrap.querySelector('.lc-h i').className = s.open ? 'op' : ''; wrap.querySelector('.lc-st').textContent = s.txt; }

  // ---------- podaci (objavljeni cjenovnik) ----------
  var DP = null;
  function data() {
    if (DP) return DP;
    DP = new Promise(function (ok) {
      function go() { if (window.laxData) window.laxData().then(ok, function () { ok(null); }); else ok(null); }
      if (window.laxData) return go();
      if (!window.supabase || !window.LAX_CONFIG) return ok(null);
      var s = document.createElement('script'); s.src = '/data.js'; s.onload = go; s.onerror = function () { ok(null); }; document.head.appendChild(s);
    });
    return DP;
  }

  // ---------- poruke ----------
  function add(html, who) { var m = document.createElement('div'); m.className = 'lc-m ' + (who || 'bot'); m.innerHTML = html; body.appendChild(m); body.scrollTop = body.scrollHeight; return m; }
  function chips(list) {
    var q = document.createElement('div'); q.className = 'lc-q';
    list.forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.onclick = function () { q.remove(); add(esc(c[0]), 'me'); setTimeout(c[1], 280); }; q.appendChild(b); });
    body.appendChild(q); body.scrollTop = body.scrollHeight;
  }
  function more() { chips([['💰 Cijene', prices], ['📅 Zakazivanje', book], ['🕐 Radno vrijeme', hours], ['📍 Lokacija', place], ['♥ Moji bodovi', points], ['🛍 Shop', shop], ['💬 Pišite nam', contact]]); }
  function go(kind, txt) {
    var t = encodeURIComponent(window.laxT ? window.laxT(txt || 'Pozdrav! 💛') : (txt || 'Pozdrav! 💛'));
    var L = {
      v: ['v', I.v, 'Viber', 'viber://chat?number=%2B' + PHONE.slice(1) + '&draft=' + t],
      w: ['w', I.w, 'WhatsApp', 'https://wa.me/' + WA + '?text=' + t],
      i: ['i', I.i, 'Instagram poruka', IG],
      p: ['p', I.p, 'Pozovite ' + PHONE_TXT, 'tel:' + PHONE]
    };
    return '<div class="lc-go">' + kind.split('').map(function (k) { var x = L[k]; return '<a class="' + x[0] + '" href="' + x[3] + '"' + (k === 'i' || k === 'w' ? ' target="_blank" rel="noopener"' : '') + '>' + x[1] + x[2] + '</a>'; }).join('') + '</div>';
  }

  // ---------- odgovori ----------
  function hello() {
    add('Ćao! 👋 Ja sam LAX pomoćnik. Šta vas zanima? Možete kliknuti ili napisati pitanje.');
    more();
  }
  function hours() {
    var d = new Date().getDay(), s = status();
    var rows = [1, 2, 3, 4, 5, 6, 0].map(function (k) { var H = HOURS[k]; return '<span' + (k === d ? ' class="t"' : '') + '>' + DAYS[k] + (k === d ? (EN ? ' (today)' : ' (danas)') : '') + '</span><span' + (k === d ? ' class="t"' : '') + '>' + (H ? H[0] + ':00 – ' + H[1] + ':00' : (EN ? 'closed' : 'zatvoreno')) + '</span>'; }).join('');
    add('🕐 <b>Radno vrijeme</b><div class="lc-hr">' + rows + '</div><small>' + esc(s.txt) + '</small>' + (ymd(0).s <= HOL.until ? '<br><small>🎄 ' + esc(EN ? HOL.en : HOL.sr) + '</small>' : ''));
    setTimeout(more, 300);
  }
  function place() {
    add('📍 <b>' + ADDR + '</b><br><small>Salon LAX Studio, u centru Banje Luke.</small><div class="lc-go"><a class="g" href="' + MAPS + '" target="_blank" rel="noopener">' + I.m + 'Upute do salona (Google mape)</a></div>');
    setTimeout(more, 300);
  }
  function book() {
    add('📅 Termin zakazujete porukom ili pozivom — odgovaramo u toku radnog vremena i predložimo vam prvi slobodan termin.' +
      go('vwp', 'Pozdrav! Želim zakazati termin' + (lastQ ? ' (' + lastQ + ')' : '') + '. 💛'));
    setTimeout(more, 300);
  }
  function points() {
    data().then(function (D) { if (D && D.settings && D.settings.loyalty_open !== true) { add('♥ <b>LAX program vjernosti kreće 1.1.2027.</b><br>Bodovi za svaki tretman, a 100 bodova = 5 KM popusta na vašoj kartici. Prijavite se već sada: <a href="/prijava">lax.ba/prijava</a>'); setTimeout(more, 300); } else pointsOpen(); });
  }
  function pointsOpen() {
    add('♥ <b>LAX program vjernosti</b><br>Za svaki tretman skupljate bodove: 1 KM = 1 bod, a svakih 100 bodova je 5 KM popusta na bilo koju uslugu. U mjesecu rođendana uz termin dobijate +200 bodova. Stanje kartice vidite preko ličnog linka koji vam pošaljemo.' +
      '<div class="lc-go"><a class="g" href="/bodovi">♥ Provjerite svoje bodove</a></div>');
    setTimeout(more, 300);
  }
  function shop() {
    data().then(function (D) {
      var open = D && D.settings && D.settings.shop_open === true;
      if (!open) add('🛍 <b>LAX shop otvaramo uskoro</b> — ruska kosa i preparati koje koristimo u salonu. Pišite nam i javićemo vam čim otvorimo.' + go('vw', 'Pozdrav! 💛 Javite mi kad otvorite LAX shop.'));
      else {
        var dl = (D.delivery || []).map(function (x) { return esc(x.name) + (x.price != null ? ' — ' + (+x.price ? km(+x.price) : 'besplatno') : ''); }).join('<br>');
        add('🛍 U shopu su ruska kosa i preparati za njegu. Plaćanje pouzećem.' + (dl ? '<br><small>' + dl + '</small>' : '') + '<div class="lc-go"><a class="g" href="/shop">Otvorite shop</a></div>');
      }
      setTimeout(more, 300);
    });
  }
  function contact() {
    add('💬 Napišite nam direktno — poruka ide u salon:' + go('vwip', lastQ ? 'Pozdrav! ' + lastQ : 'Pozdrav! 💛'));
    setTimeout(more, 300);
  }
  function prices() {
    data().then(function (D) {
      var S = D && D.services || [];
      if (!S.length) { add('💰 Sve cijene su u <a href="/#usluge">cjenovniku na početnoj</a>.'); return setTimeout(more, 300); }
      add('💰 Za koju vrstu usluge? Ili napišite naziv, npr. <i>lash lift</i>.');
      var cats = []; S.forEach(function (s) { if (s.category && cats.indexOf(s.category) < 0) cats.push(s.category); });
      chips(cats.map(function (c) { return [CAT[c] || c, function () { showList(S.filter(function (s) { return s.category === c; }), D, CAT[c] || c); }]; }));
    });
  }
  function priceTxt(s, show) {
    if (!show || s.price == null) return 'na upit';
    return (s.price_from ? (EN ? 'from ' : 'od ') : '') + km(+s.price);
  }
  function showList(L, D, title) {
    var show = !(D && D.settings && D.settings.services_show_prices === false);
    var rows = L.slice(0, 14).map(function (s) {
      return '<div><span>' + esc(s.name) + (s.duration_min ? '<small>' + (EN ? 'approx. ' : 'oko ') + s.duration_min + ' min' + (s.description ? ' · ' + esc(s.description) : '') + '</small>' : (s.description ? '<small>' + esc(s.description) + '</small>' : '')) + '</span><b>' + priceTxt(s, show) + '</b></div>';
    }).join('');
    add((title ? '<b>' + esc(title) + '</b>' : '') + '<div class="lc-pr">' + rows + '</div>' + (L.length > 14 ? '<small>… i još ' + (L.length - 14) + ' u <a href="/#usluge">cjenovniku</a>.</small>' : ''));
    setTimeout(function () { chips([['📅 Zakažite termin', book], ['💰 Druge cijene', prices], ['↩ Ostala pitanja', more]]); }, 300);
  }

  // ---------- slobodno pitanje ----------
  var KEYS = [
    [/radn\w* vrijem|kad\w* radite|otvoren|zatvoren|subot|nedjelj|nedelj|do kad|hours|open|closed|when/, hours],
    [/gdje|adres|lokacij|mapa|parking|kako doc|nalazite|where|address|locat|direction|map/, place],
    [/bod|vjernost|lojal|nagrad|kartic|point|loyal|reward|card/, points],
    [/shop|kupi|naruc|dostav|pouzec|preparat|buy|order|deliver|product/, shop],
    [/zakaz|termin|slobod|rezerv|book|appointment|reserv|availab/, book],
    [/broj|telefon|pozov|viber|whats|instagram|kontakt|phone|call|contact/, contact],
    [/cijen|cjen|kosta|kolik|ponud|usluga|usluge|price|cost|how much|service/, prices]
  ];
  function ask(q) {
    body.querySelectorAll('.lc-q').forEach(function (x) { x.remove(); });
    lastQ = q; add(esc(q), 'me');
    var n = norm(q), edu = /eduk|kurs|obuk|seminar|ucim|nauci/.test(n);
    data().then(function (D) {
      var S = D && D.services || [];
      // pronađi usluge po riječima iz pitanja
      var words = n.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 2 && ['koliko', 'kosta', 'cijena', 'cijene', 'imate', 'radite', 'treba', 'traje', 'jeste', 'molim', 'pozdrav', 'zanima', 'kod', 'vas', 'sta', 'koja', 'koje', 'koji', 'mogu', 'li', 'za', 'how', 'much', 'the', 'price', 'cost', 'does', 'you', 'have', 'what', 'for', 'and', 'can', 'get'].indexOf(w) < 0; });
      // ako pitanje spominje vrstu usluge, traži samo u njoj
      var CK = {nokti: /nokt|manikir|pedikir|gel|lak\b|french/, kosa: /\bkos[aeiu]\b|ruska kosa|kose\b/, trepavice: /trepav|obrv|lash|brow/,
        trajna: /trajn|microblad|puder|eyeliner|ruz/, lice: /\blic[ea]\b|hidro|piling|jelly/, tijelo: /depil|vosak|voskom|masaz|pazuh|nausnic/, sminkanje: /sminka|spray|tan\b/};
      var cats = Object.keys(CK).filter(function (c) { return CK[c].test(n); });
      var stem = function (w) { return w.length > 5 ? w.slice(0, w.length - 2) : w; };
      var hits = S.filter(function (s) { return (edu || s.category !== 'edukacije') && (!cats.length || cats.indexOf(s.category) >= 0); }).map(function (s) {
        var nm = norm(s.name), sc = 0;
        words.forEach(function (w) { if (nm.indexOf(w) >= 0) sc += 2; else if (nm.indexOf(stem(w)) >= 0) sc += 1; });
        return [sc, s];
      }).filter(function (x) { return x[0] > 0; }).sort(function (a, b) { return b[0] - a[0]; });
      if (hits.length) {
        var top = hits[0][0];
        return setTimeout(function () { showList(hits.filter(function (x) { return x[0] >= top - 1; }).map(function (x) { return x[1]; }), D, ''); }, 350);
      }
      if (cats.length && !/radn\w* vrijem|gdje|adres|bod|shop|dostav/.test(n)) {
        var c0 = cats[0], inCat = S.filter(function (s) { return s.category === c0; });
        return setTimeout(function () {
          add('To ne vidim tačno u cjenovniku 🤔 Pišite nam — pitanje je već upisano u poruku, a odgovaramo u toku radnog vremena.' + go('vw', 'Pozdrav! ' + q));
          chips((inCat.length ? [['💰 Cijene: ' + (CAT[c0] || c0), function () { showList(inCat, D, CAT[c0] || c0); }]] : []).concat([['↩ Ostala pitanja', more]]));
        }, 350);
      }
      for (var k = 0; k < KEYS.length; k++) if (KEYS[k][0].test(n)) return setTimeout(KEYS[k][1], 350);
      setTimeout(function () {
        add('Na to ću najbolje odgovoriti ako nam pišete direktno — vaše pitanje je već upisano u poruku. 💛' + go('vwp', 'Pozdrav! ' + q));
        setTimeout(more, 300);
      }, 350);
    });
  }

  // ---------- otvaranje / zatvaranje ----------
  function open() {
    root.classList.add('lc-on'); tip.classList.remove('on'); drawStatus();
    if (!started) { started = true; hello(); data(); }
    try { sessionStorage.setItem('lc_seen', '1'); } catch (e) {}
    if (window.innerWidth > 560) setTimeout(function () { inp.focus(); }, 250);
  }
  function close() { root.classList.remove('lc-on'); }
  wrap.querySelector('.lc-fab').onclick = function () { root.classList.contains('lc-on') ? close() : open(); };
  wrap.querySelector('.lc-x').onclick = close;
  tip.onclick = open;
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  wrap.querySelector('.lc-f').onsubmit = function (e) { e.preventDefault(); var q = inp.value.trim(); if (!q) return; inp.value = ''; if (!started) { started = true; } ask(q); };
  // poziv "Pišite nam" iz ostatka sajta: <a data-chat>
  document.addEventListener('click', function (e) { var a = e.target.closest('[data-chat]'); if (a) { e.preventDefault(); open(); } });
  // nenametljiv oblačić jednom po posjeti
  try { if (!sessionStorage.getItem('lc_seen')) setTimeout(function () { if (!root.classList.contains('lc-on')) { tip.classList.add('on'); setTimeout(function () { tip.classList.remove('on'); }, 7000); } try { sessionStorage.setItem('lc_seen', '1'); } catch (e) {} }, 6000); } catch (e) {}

  window.LAXChat = {open: open, close: close, ask: function (q) { open(); ask(q); }};
})();
