/* LAX admin — Galerija radova na stranicama usluga (samo admin; na sajtu se vidi odmah) */
(function () {
  'use strict';
  const CATS = [['nokti', 'Nokti', 'laxnails'], ['trepavice', 'Trepavice i obrve'], ['trajna', 'Trajna šminka'], ['kosa', 'Nadogradnja kose'],
                ['lice', 'Tretmani lica'], ['tijelo', 'Tretmani tijela'], ['sminkanje', 'Šminkanje'], ['edukacije', 'Edukacije']];
  const SLUG = {nokti: 'nokti', trepavice: 'trepavice-i-obrve', trajna: 'trajna-sminka', kosa: 'nadogradnja-kose', lice: 'tretmani-lica', tijelo: 'tretmani-tijela', sminkanje: 'sminkanje', edukacije: 'edukacije'};
  const sec = document.createElement('section');
  sec.id = 't-gal'; sec.className = 'hide';
  sec.innerHTML = `<style>
    .glbar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 14px}
    .glbar select{width:auto;min-width:200px}
    .glg{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
    .gli{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
    .gli.off{opacity:.5}
    .gli .im{position:relative;aspect-ratio:1;background:var(--bg2)}
    .gli .im img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
    .glbar a.btn{color:inherit;text-decoration:none}
    .gli .im .n{position:absolute;left:8px;top:8px;background:rgba(0,0,0,.55);color:#fff;font-size:12px;border-radius:20px;padding:2px 9px}
    .gli .f{padding:10px;display:flex;flex-direction:column;gap:7px}
    .gli .f input{font-size:13px;padding:8px 10px}
    .gli .a{display:flex;gap:6px;align-items:center}
    .gli .a button{padding:6px 10px;font-size:13px;min-width:0}
    .gldrop{border:2px dashed var(--line);border-radius:16px;padding:26px;text-align:center;color:var(--muted);cursor:pointer;margin-bottom:14px}
    .gldrop.on{border-color:var(--gold);background:rgba(201,164,103,.08)}
  </style>
  <div class="bar"><h2>Galerija radova</h2><button class="btn btn-gold" id="glAdd">+ Dodaj slike</button></div>
  <p class="hint">Slike se prikazuju na stranici usluge u dijelu „Naši radovi” (npr. <b>lax.ba/nokti</b>), pored dugmeta za Instagram profil.
    Na sajtu se vide <b>odmah</b>, bez „Objavi izmjene”. Možeš dodati više slika odjednom. Najbolje su originalne slike iz galerije telefona;
    link objave na Instagramu kopiraš preko <b>⋯ → Kopiraj link</b> i zalijepiš ispod slike (nije obavezno).</p>
  <div class="glbar"><label class="l" style="margin:0">Stranica</label><select id="glCat">${CATS.map(c => `<option value="${c[0]}">${c[1]}</option>`).join('')}</select>
    <a class="btn" id="glView" target="_blank" rel="noopener">Pogledaj na sajtu ↗</a><a class="btn" id="glIg" target="_blank" rel="noopener"></a><span class="hint" id="glCnt" style="margin:0"></span></div>
  <div class="gldrop" id="glDrop">Prevuci slike ovdje ili klikni da ih izabereš</div>
  <div class="glg" id="glList"></div>
  <input type="file" id="glFile" accept="image/*" multiple class="hide">`;
  const ref = document.getElementById('t-staff');
  ref.parentNode.insertBefore(sec, ref);

  let items = [], cat = 'nokti';
  const busy = {};
  async function load() {
    cat = $('#glCat').value;
    $('#glView').href = '/' + SLUG[cat] + '#radovi';
    const ig = (CATS.find(c => c[0] === cat) || [])[2] || 'laxstudiobl';
    $('#glIg').href = 'https://www.instagram.com/' + ig + '/'; $('#glIg').textContent = '@' + ig + ' ↗';
    const {data, error} = await sb.from('lax_gallery').select('*').eq('category', cat).order('sort').order('created_at', {ascending: false});
    if (error) { $('#glList').innerHTML = '<div class="card">Greška: ' + esc(error.message) + (/lax_gallery|relation|schema/i.test(error.message) ? ' — pokreni sql/galerija.sql' : '') + '</div>'; return; }
    items = data; draw();
  }
  function draw() {
    const on = items.filter(x => x.active !== false).length;
    $('#glCnt').textContent = items.length ? `${on} prikazano${items.length > on ? ' · ' + (items.length - on) + ' sakriveno' : ''}` : '';
    $('#glList').innerHTML = items.map((g, i) => `<div class="gli ${g.active === false ? 'off' : ''}">
      <div class="im"><img src="${esc(g.image_url)}" loading="lazy"><span class="n">${i + 1}</span></div>
      <div class="f">
        <input data-g="${i}" data-k="caption" value="${esc(g.caption || '')}" placeholder="Opis (npr. French gel lak)">
        <input data-g="${i}" data-k="link_url" value="${esc(g.link_url || '')}" placeholder="Link na Instagram objavu">
        <div class="a"><button class="btn" data-gm="${i}" data-d="-1" title="Pomjeri lijevo" ${i ? '' : 'disabled'}>←</button><button class="btn" data-gm="${i}" data-d="1" title="Pomjeri desno" ${i < items.length - 1 ? '' : 'disabled'}>→</button>
          <label class="ck" style="font-size:13px;margin-left:4px"><input type="checkbox" data-g="${i}" data-k="active" ${g.active !== false ? 'checked' : ''}> Prikaži</label>
          <span style="flex:1"></span><button class="btn btn-red" data-gx="${i}" title="Obriši">🗑</button></div>
      </div></div>`).join('') || '<div class="card" style="text-align:center;color:var(--muted);grid-column:1/-1">Još nema slika za ovu stranicu. Klikni „+ Dodaj slike”.</div>';
  }
  async function save(g, patch) {
    const {error} = await sb.from('lax_gallery').update(patch).eq('id', g.id);
    if (error) toast('Greška: ' + error.message); else { Object.assign(g, patch); toast('Sačuvano'); }
  }
  async function addFiles(files) {
    files = [...files].filter(f => /^image\//.test(f.type));
    if (!files.length) return;
    let sort = items.reduce((m, x) => Math.max(m, x.sort || 0), 0), ok = 0;
    for (const [k, f] of files.entries()) {
      toast(`Šaljem sliku ${k + 1} / ${files.length}…`);
      try {
        const url = await uploadImage(f);
        const {error} = await sb.from('lax_gallery').insert({category: cat, image_url: url, sort: ++sort, active: true});
        if (error) throw error; ok++;
      } catch (e) { toast('Greška: ' + e.message); }
    }
    if (ok) toast(ok === 1 ? 'Slika dodana' : ok + ' slika dodano');
    load();
  }
  $('#glCat').onchange = load;
  $('#glAdd').onclick = $('#glDrop').onclick = () => $('#glFile').click();
  $('#glFile').onchange = e => { addFiles(e.target.files); e.target.value = ''; };
  const dz = $('#glDrop');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('on'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('on'));
  dz.addEventListener('drop', e => { e.preventDefault(); dz.classList.remove('on'); addFiles(e.dataTransfer.files); });
  $('#glList').addEventListener('change', e => {
    const t = e.target, i = t.dataset.g; if (i == null) return;
    const g = items[+i], k = t.dataset.k, v = t.type === 'checkbox' ? t.checked : (t.value.trim() || null);
    if (k === 'link_url' && v && !/^https?:\/\//.test(v)) { toast('Link treba počinjati sa https://'); return; }
    save(g, {[k]: v}).then(() => { if (k === 'active') draw(); });
  });
  $('#glList').addEventListener('click', async e => {
    const m = e.target.closest('[data-gm]'), x = e.target.closest('[data-gx]');
    if (m) {
      const i = +m.dataset.gm, j = i + +m.dataset.d; if (j < 0 || j >= items.length || busy.m) return;
      busy.m = 1; [items[i], items[j]] = [items[j], items[i]];
      const ups = items.map((g, n) => ({g, n: n + 1})).filter(o => o.g.sort !== o.n);
      for (const o of ups) { const {error} = await sb.from('lax_gallery').update({sort: o.n}).eq('id', o.g.id); if (!error) o.g.sort = o.n; }
      busy.m = 0; draw();
    }
    if (x) {
      const g = items[+x.dataset.gx];
      if (!confirm('Obrisati ovu sliku iz galerije?')) return;
      const {error} = await sb.from('lax_gallery').delete().eq('id', g.id);
      if (error) { toast('Greška: ' + error.message); return; }
      items.splice(+x.dataset.gx, 1); draw(); toast('Slika obrisana');
    }
  });
  document.getElementById('tabs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.t === 'gal') load(); });
})();
