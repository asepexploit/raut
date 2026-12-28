/* Raut · versi terbuka di panggung contoh.
   Overlay baru kelihatan setelah dipencet, jadi panggungnya bakal kosong. Di sebelah pemicunya ditaruh salinan diam
   dari versi terbukanya: inert, dilewati pembaca layar, dan tidak ikut tersalin ke kode.

   Pada contoh:  peek: { of: '#id' } atau larik. peekAs: 'dialog' (bawaan) | 'pop' | 'laci' | 'toast' | 'sekitar' | 'bebas'
     of     selektor overlay di markup contoh
     by     selektor pemicu, kalau bukan data-rt-open/hover="#id"
     html   markup sendiri, untuk overlay yang baru dibuat JavaScript waktu dipencet
     live   (contoh) => elemen, untuk overlay yang isinya dirakit komponen
     dekat  (contoh) => elemen tempat menempel dan yang disorot, kalau bukan pemicunya sendiri. lebar: selebar elemen itu
     klik   (contoh) => elemen yang dipencet waktu salinannya diklik
     siap   (salinan, contoh) => …, penyesuaian terakhir
     zoom, tilt, side, style */
(() => {
  'use strict';
  const { h } = Raut, D = window.DOCS;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const LEPAS = ['id', 'for', 'autofocus', 'popover', 'data-badge', 'data-hotkey', 'aria-controls', 'aria-labelledby', 'data-rt-open', 'data-rt-managed'];
  let nomor = 0;

  /** Salinan yang tidak bentrok dengan aslinya: tanpa id, nama radio diganti, dialog jadi div yang selalu terbuka. */
  function bekukan(asal) {
    let el = document.importNode(asal, true);
    if (el.localName === 'dialog') {
      const d = document.createElement('div');
      for (const a of el.attributes) d.setAttribute(a.name, a.value);
      d.append(...el.childNodes); d.setAttribute('open', ''); el = d;
    }
    nomor += 1;
    for (const x of [el, ...$$('*', el)]) {
      for (const a of LEPAS) x.removeAttribute(a);
      if (x.hasAttribute('name')) x.setAttribute('name', `salinan${nomor}-${x.getAttribute('name')}`);
      if (x.classList.contains('rt-pop')) x.classList.add('rt-pop--inline');
    }
    return el;
  }

  const urai = (html, sel) => { const t = document.createElement('template'); t.innerHTML = D.dedent(html); return sel ? t.content.querySelector(sel) : t.content.firstElementChild; };

  D.buka = (ex, wrap, into, html) => {
    const as = wrap.dataset.as, semua = as === 'sekitar' || as === 'bebas';
    const list = [ex.peek].flat().map((p) => {
      const asal = p.live ? p.live(into) : p.html ? urai(p.html) : urai(html, p.of);
      if (!asal) return null;
      const beku = bekukan(asal); p.siap?.(beku, into);
      const el = h('div.d-buka__isi', { style: { '--z': p.zoom ?? null, '--r': p.tilt ? `${p.tilt}deg` : null, ...p.style }, dataset: p.side ? { side: p.side } : {} }, beku);
      el.inert = true;
      return { ...p, el, asli: p.live ? asal : null, near: p.dekat?.(into), by: p.by || `[data-rt-open="${p.of}"], [data-rt-hover="${p.of}"]` };
    }).filter(Boolean);
    if (!list.length) return;
    const layar = h('div.d-buka__layar', { 'aria-hidden': 'true' }, list.map((p) => p.el));
    wrap.append(layar);

    /* Beberapa pemicu: yang disorot maju ke depan */
    const depan = (p) => list.forEach((x) => x.el.toggleAttribute('data-on', semua || x === p));
    depan(list[0]);
    if (list.length > 1 && !semua) for (const t of ['pointerover', 'focusin']) into.addEventListener(t, (e) => { const p = list.find((x) => (x.near ? x.near.contains(e.target) : e.target.closest?.(x.by))); if (p) depan(p); });
    if (!semua) layar.addEventListener('click', () => { const p = list.find((x) => x.el.hasAttribute('data-on')); (p.klik?.(into) || $(p.by, into))?.click(); });
    if (!list.some((p) => $(p.by, into))) layar.style.cursor = 'default';

    /* Aslinya terbuka: salinannya minggir, lalu balik lagi */
    const pergi = (e, ya) => { const p = list.find((x) => (x.asli ? e.target === x.asli : x.of && e.target.matches?.(x.of))); if (p) { depan(p); p.el.toggleAttribute('data-pergi', ya); } };
    into.addEventListener('rt:beforeopen', (e) => pergi(e, true));
    into.addEventListener('rt:close', (e) => pergi(e, false));
    into.addEventListener('beforetoggle', (e) => pergi(e, e.newState === 'open'), true);

    /* Letak menempel ke pemicunya */
    if (as !== 'pop' && as !== 'sekitar') return;
    const taruh = () => {
      const w = wrap.getBoundingClientRect(), dalam = into.getBoundingClientRect();
      if (!w.width) return;
      for (const p of list) {
        const t = (p.near || $(p.by, into))?.getBoundingClientRect(), el = p.el; if (p.lebar && t) el.style.inlineSize = `${t.width}px`;
        const b = el.offsetWidth, k = el.offsetHeight, jarak = p.gap ?? 8;
        if (!t) continue;
        if (as === 'pop') { el.style.marginInlineStart = `${Math.max(0, Math.min(t.left - dalam.left, w.width - b - 24))}px`; continue; }
        const [s, a] = (p.side || 'top').split('-'), tx = t.left - w.left, ty = t.top - w.top;
        const x = s === 'start' ? tx - b - jarak : s === 'end' ? tx + t.width + jarak : a === 'end' ? tx + t.width - b : a === 'start' ? tx : tx + (t.width - b) / 2;
        const y = s === 'top' ? ty - k - jarak : s === 'bottom' ? ty + t.height + jarak : ty + (t.height - k) / 2;
        const sempit = x < 6 || x + b > w.width - 6; el.toggleAttribute('data-sempit', sempit); // tidak muat: sembunyi, dan jangan melebarkan contohnya
        el.style.left = `${sempit ? 0 : Math.round(x)}px`; el.style.top = `${Math.round(y)}px`;
      }
    };
    taruh(); new ResizeObserver(taruh).observe(wrap); document.fonts.ready.then(taruh);
  };
})();
