/* LAX — brojanje kontakata sa sajta (Viber, WhatsApp, poziv, Instagram, mapa, recenzija, chat).
   Upisuje se samo vrsta klika, stranica, jezik i uređaj — bez ličnih podataka. */
(function () {
  'use strict';
  var C = window.LAX_CONFIG || {};
  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY || /OVDJE/.test(C.SUPABASE_ANON_KEY)) return;
  if (/^(localhost|127\.|192\.168\.)/.test(location.hostname)) return;
  // ne broji klikove osoblja (na uređaju gdje je neko prijavljen u admin)
  try { for (var i = 0; i < localStorage.length; i++) if (/^sb-.*-auth-token$/.test(localStorage.key(i))) return; } catch (e) {}

  function kindOf(h) {
    if (/^tel:/i.test(h)) return 'poziv';
    if (/^viber:/i.test(h)) return 'viber';
    if (/wa\.me\/|whatsapp\.com|^whatsapp:/i.test(h)) return 'whatsapp';
    if (/instagram\.com|ig\.me\//i.test(h)) return 'instagram';
    if (/writereview|g\.page\/r\//i.test(h)) return 'recenzija';
    if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps/i.test(h)) return 'mapa';
    return null;
  }
  var last = {};
  function send(kind, el) {
    var now = Date.now();
    if (last[kind] && now - last[kind] < 4000) return; // dupli klik
    last[kind] = now;
    var src = !el ? 'stranica' : el.closest('.lc, .lc-wrap, [class^="lc-"]') ? 'chat' : el.closest('.bk') ? 'zakazi' : el.closest('header, #nav, .hnav, .topbar, .strip') ? 'meni' : el.closest('footer') ? 'footer' : 'stranica';
    var body = JSON.stringify({p_kind: kind, p_page: (location.pathname.replace(/\.html$/, '') || '/').slice(0, 80), p_src: src, p_lang: window.LAX_LANG || 'sr', p_dev: matchMedia('(max-width:900px)').matches ? 'mobitel' : 'racunar'});
    try {
      fetch(C.SUPABASE_URL + '/rest/v1/rpc/lax_track', {method: 'POST', keepalive: true, headers: {'Content-Type': 'application/json', apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + C.SUPABASE_ANON_KEY}, body: body}).catch(function () {});
    } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest) return;
    var a = t.closest('a[href]');
    if (t.closest('[data-book]')) { send('zakazi', t); return; } // otvara prozor Zakažite (Pozovite / Viber / WhatsApp)
    if (a) { var k = kindOf(a.getAttribute('href') || ''); if (k) send(k, a); return; }
    if (t.closest('.lc-fab, [data-chat]') && !document.querySelector('.lc-on')) send('chat', t);
  }, true);
})();
