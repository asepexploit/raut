(() => {
const { i, wajah, muka } = DOCS;
const { h } = Raut;
const icon = (n) => h(`i.rt-icon.rt-i-${n}`, { 'aria-hidden': 'true' });
const table = (D, head, rows) => h('div.rt-table-wrap', { tabindex: '0', role: 'region', 'aria-label': head[0] }, h('table.rt-table', null, h('thead', null, h('tr', null, head.map((x) => h('th', { scope: 'col' }, x)))), h('tbody', null, rows.map((r) => h('tr', null, r.map((x) => h('td', null, x instanceof Node ? x : D.rich(x))))))));

/* ── Pemasangan ────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'mulai', name: 'Pasang', group: 'Mulai', icon: 'rocket-launch', short: 'dua berkas, tanpa build', keywords: 'install pemasangan mulai react vue npm bundler cdn jsdelivr github unduh',
  lead: 'Tempel tiga baris, beres. Nggak perlu Node, nggak perlu build, nggak perlu drama.',
  toc: [['cdn', 'Paling cepat'], ['pasang', 'Taruh di servermu'], ['awal', 'Halaman pertama'], ['atribut', 'Cara kerjanya'], ['bundler', 'Pakai bundler'], ['seperlunya', 'Ambil seperlunya'], ['bahasa', 'Bahasa'], ['browser', 'Dukungan browser'], ['berkas', 'Isi paket']],
  outro(D) {
    const p = (t) => h('p', null, D.rich(t)), h2 = (id, t) => h('h2', { id: `mulai-${id}` }, t), S = D.sizes, kb = (f) => [D.kb(S[f].raw), D.kb(S[f].gzip)];
    return h('div.d-prose', null,
      h2('cdn', 'Paling cepat'),
      p('Tempel di `<head>`, langsung jalan. Berkasnya dikirim jsDelivr, dan `@v1.0.0` bikin versinya nggak berubah sendiri.'),
      D.snip(`
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.css">
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut-icons.css">
        <script src="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.js" defer></script>`),

      h2('pasang', 'Taruh di servermu'),
      p('[Unduh zip-nya](https://github.com/asepexploit/raut/releases/latest/download/raut-dist.zip), taruh folder `dist` di proyekmu. Satu berkas buat gaya, satu buat perilaku. Berkas ikon dipisah karena nggak semua proyek butuh.'),
      D.snip(`
        <link rel="stylesheet" href="dist/raut.min.css">
        <link rel="stylesheet" href="dist/raut-icons.css">
        <script src="dist/raut.min.js" defer></script>`),
      table(D, ['Berkas', 'Asli', 'Terkompresi gzip'], [['`raut.min.css`', ...kb('raut.min.css')], ['`raut.min.js`', ...kb('raut.min.js')], ['`raut-icons.css`', ...kb('raut-icons.css')]]),
      p('Hurufnya, Bagel Fat One, Gabarito, dan Geist Mono, ikut di `dist/fonts` dan dimuat dari servermu sendiri. Nol permintaan ke pihak ketiga.'),

      h2('awal', 'Halaman pertama'),
      p('Kelas `rt` di `<body>` memasang huruf dan warna dasar. Habis itu, semua contoh di situs ini tinggal tempel.'),
      D.snip(`
        <!doctype html>
        <html lang="id">
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Warung Kenyal</title>
          <link rel="stylesheet" href="dist/raut.min.css">
          <link rel="stylesheet" href="dist/raut-icons.css">
          <script src="dist/raut.min.js" defer></script>
        </head>
        <body class="rt">
          <main class="rt-container rt-section">
            <i class="rt-face" data-rt="face" data-mood="girang"></i>
            <h1 class="rt-display">Halo, kamu!</h1>
            <button class="rt-btn rt-btn--solid rt-btn--lg" type="button" data-rt-burst>Pencet aku</button>
          </main>
        </body>
        </html>`),

      h2('atribut', 'Cara kerjanya'),
      p('Komponen yang butuh perilaku ditandai `data-rt`. Setelannya ditulis sebagai atribut, hasilnya disiarkan sebagai event berawalan `rt:`.'),
      D.snip(`
        <nav class="rt-pages" data-rt="pagination" data-pages="24" data-page="3" id="halaman"></nav>

        <script>
          const nav = document.querySelector('#halaman');
          nav.addEventListener('rt:change', (e) => muatHalaman(e.detail.page));

          // Mau dikendalikan dari kode? Ambil instansinya.
          Raut.pagination(nav).page = 7;
        </script>`),
      p('Halaman dipantau terus. Markup yang nyusul dari `fetch`, htmx, Livewire, atau Turbo ikut aktif sendiri, dan yang dihapus ikut dibersihkan.'),

      h2('bundler', 'Pakai bundler'),
      p('Pasang langsung dari GitHub. Aman diimpor di server: baru bekerja begitu ada halaman.'),
      D.snip(`npm install github:asepexploit/raut`, 'sh'),
      D.snip(`
        import 'raut-ui/css';
        import 'raut-ui/dist/raut-icons.css';
        import { toast, confirm, create } from 'raut-ui';

        toast.success('Tersimpan');`, 'js'),
      p('Di React, markup biasa sudah cukup buat sebagian besar komponen. Yang membangun isinya sendiri, seperti data grid, dipasang lewat `ref`.'),
      D.snip(`
        import { useEffect, useRef } from 'react';
        import { create } from 'raut-ui';

        export function Pesanan({ rows, columns }) {
          const el = useRef(null);
          useEffect(() => {
            const grid = create('datagrid', el.current, { rows, columns });
            return () => grid.destroy();
          }, [rows, columns]);
          return <div ref={el} aria-label="Pesanan" />;
        }`, 'js'),

      h2('seperlunya', 'Ambil seperlunya'),
      p('Cuma butuh satu komponen? Buka contohnya, pilih tab CSS, lalu `mandiri.css`. Isinya token, dasar, komponen itu, dan ikon yang dipakainya saja.'),
      p('Proyekmu sudah punya banyak CSS? Pakai `dist/raut.layer.css`. Isinya sama, tapi dibungkus `@layer raut`, jadi gaya milikmu selalu menang tanpa `!important`.'),
      p('Mau paket yang lebih kecil lagi? Hapus baris yang nggak kepakai di `src/css/raut.css` dan `src/js/index.js`, lalu jalankan `npm install` dan `npm run build`.'),

      h2('bahasa', 'Bahasa'),
      p('Teks bawaan mengikuti `<html lang>`. Indonesia dan Inggris sudah ada, lengkap dengan format angka dan tanggalnya. Bahasa lain cukup didaftarkan sekali.'),
      D.snip(`
        Raut.strings('ms', { search: 'Cari', cancel: 'Batal', none: 'Tiada hasil' });`, 'js'),

      h2('browser', 'Dukungan browser'),
      p('Raut bersandar pada fitur browser modern supaya berkasnya kecil. Angka ini diturunkan dari fitur yang wajib ada: `light-dark()`, `popover`, `:has()`, `@property`, warna relatif, dan `linear()`.'),
      table(D, ['Browser', 'Versi minimum', 'Rilis'], [['Chrome dan Edge', '123', 'Maret 2024'], ['Safari', '17.5', 'Mei 2024'], ['Firefox', '128', 'Juli 2024']]),
      p('Yang lebih baru dari itu sifatnya bonus. Sudut squircle, akordeon yang tingginya beranimasi, dan textarea yang melar sendiri dipakai kalau browsernya bisa. Kalau belum bisa, komponennya tetap jalan.'),

      h2('berkas', 'Isi paket'),
      D.snip(`
        dist/        Siap pakai: CSS, JS, ikon, huruf
        src/css/     Satu berkas per komponen, mulai dari tokens.css
        src/js/      Satu berkas per keluarga komponen, tanpa dependensi
        src/icons/   SVG asli untuk ikon
        examples/    Empat halaman utuh
        docs/        Situs yang lagi kamu baca
        tools/       Skrip build`, 'css'));
  },
});

/* ── Tema ──────────────────────────────────────────────────────────────────────────── */
const KENYAL = 0.52; // angka pegas bawaan di tokens.css
const sebut = (v) => (v < 0.12 ? 'kaku' : v < 0.4 ? 'agak kenyal' : v < 0.65 ? 'kenyal' : v < 0.88 ? 'kenyal banget' : 'kelewatan');

DOCS.studio = (D) => {
  const T = () => Raut.theme.get(), read = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const set = (patch) => { Raut.theme.set(patch); paint(); };
  const el = h('div.d-studio');
  el.innerHTML = `
    <div class="d-studio__view">
      <div class="d-studio__in"><div>
        <div class="d-studio__geng">${wajah('girang', 'bunga')}${wajah('senang', 'kotak', 'lemon')}${wajah('keren', 'hati', 'stroberi')}</div>
        <article class="rt-card rt-stat">
          <p class="rt-stat__label">Terjual minggu ini <span class="rt-badge rt-tone-success">Naik</span></p>
          <p class="rt-stat__value">Rp 48,2 jt</p>
          <p class="rt-stat__note"><span class="rt-delta rt-delta--up">12,4%</span> dari minggu lalu</p>
          <div class="rt-stat__chart"><div class="rt-chart" data-rt="chart" data-type="spark" aria-label="Penjualan tujuh hari" style="--rt-chart-h: 56px"><table><thead><tr><th>Hari</th><th>Juta</th></tr></thead><tbody>${[5.1, 6.2, 5.8, 6.9, 6.4, 8.3, 9.5].map((v, k) => `<tr><th>${['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'][k]}</th><td>${v}</td></tr>`).join('')}</tbody></table></div></div>
        </article>
        <article class="rt-card rt-card--pad rt-stack" style="--gap: 16px">
          <div><div class="rt-progress__row"><span>Panci 214</span><b>64%</b></div><div class="rt-progress" data-rt="progress" data-value="64" data-face aria-label="Panci 214"></div></div>
          <input class="rt-slider" type="range" data-rt="slider" value="42" aria-label="Tingkat manis">
          <div class="rt-row"><button class="rt-btn rt-btn--soft rt-btn--sm" type="button">Lembut</button><button class="rt-btn rt-btn--ink rt-btn--sm" type="button">Tinta</button><button class="rt-btn rt-btn--key rt-btn--sm" type="button">Tuts</button></div>
        </article>
        </div><div>
        <form class="rt-card rt-card--pad rt-stack" style="--gap: 15px" onsubmit="event.preventDefault()">
          <div class="rt-field"><label class="rt-label" for="st-nama">Nama warung</label><input class="rt-input" id="st-nama" value="Warung Kenyal"></div>
          <div class="rt-field"><span class="rt-label" id="st-paket">Ukuran gelas</span><div class="rt-seg rt-seg--block" data-rt="segmented" aria-labelledby="st-paket"><label><input type="radio" name="st-p">Kecil</label><label><input type="radio" name="st-p" checked>Gede</label></div></div>
          <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Ekstra tape</span><input class="rt-switch" type="checkbox" role="switch" checked></label>
          <label class="rt-choice"><input class="rt-check" type="checkbox" checked><span class="rt-choice__text">Pakai sedotan gede</span></label>
          <div class="rt-row"><button class="rt-btn rt-btn--solid" type="submit" data-rt-burst>Pesan</button><button class="rt-btn" type="button">Nanti aja</button></div>
        </form>
        <fieldset class="rt-react rt-react--sm" data-rt="react"><legend>Gimana rasanya?</legend>${[['marah', 'stroberi', 'Kecewa'], ['biasa', 'lemon', 'Biasa'], ['senang', 'apel', 'Enak'], ['naksir', 'karet', 'Nagih']].map(([m, r, t], k) => `<label><input type="radio" name="st-rasa" value="${t}"${k === 3 ? ' checked' : ''}><i class="rt-face" data-rt="face" data-mood="${m}" data-rasa="${r}"></i><span>${t}</span></label>`).join('')}</fieldset>
      </div></div>
    </div>`;
  const geng = () => el.querySelectorAll('.d-studio__geng .rt-face');
  let jumpAt = 0; const lompat = () => { const now = performance.now(); if (now - jumpAt < 420) return; jumpAt = now; geng().forEach((f, k) => setTimeout(() => Raut.get(f, 'face')?.hop(0.8), k * 70)); };

  const range = (label, id, min, max, step, value, out, on) => { const o = h('output', { for: id }, out(value)); const inp = h('input.rt-slider', { type: 'range', id, min, max, step, value, dataset: { rt: 'slider' }, onInput: (e) => { o.textContent = out(+e.target.value); on(+e.target.value); } }); return { el: h('div', null, h('label', { for: id }, h('span', null, label), o), inp), inp, put(v) { inp.value = v; o.textContent = out(v); inp.style.setProperty('--rt-v', `${(v - min) / (max - min) * 100}%`); } }; };
  const n1 = (v) => v.toLocaleString('id', { maximumFractionDigits: 2 }), pct = (v) => `${v}%`;
  const R = {
    hue: range('Racik sendiri', 'st-hue', 0, 360, 1, 268, (v) => `hue ${v}°`, (v) => set({ rasa: null, hue: v, chroma: null, light: null, milk: null })),
    kenyal: range('Kenyal', 'st-kenyal', 0, 100, 2, KENYAL * 100, (v) => sebut(v / 100), (v) => { set({ kenyal: v / 100 }); lompat(); }),
    gloss: range('Kilap', 'st-kilap', 0, 100, 5, 100, pct, (v) => set({ gloss: v / 100 })),
    tint: range('Susu', 'st-susu', 0, 150, 5, 100, pct, (v) => set({ tint: v / 100 })),
    radius: range('Sudut', 'st-radius', 0, 26, 1, 16, (v) => `${v} px`, (v) => set({ radius: `${v}px` })),
    density: range('Kerapatan', 'st-density', 0.84, 1.2, 0.04, 1, n1, (v) => set({ density: v })),
    speed: range('Durasi gerak', 'st-speed', 0, 2, 0.1, 1, (v) => (v ? `${n1(v)}×` : 'mati'), (v) => set({ speed: v || 0.001 })),
  };
  R.hue.inp.classList.add('d-hue');
  /* Kurva pegas: yang kamu geser, yang kamu lihat */
  const curve = h('div', { 'aria-hidden': 'true' }); curve.innerHTML = '<svg class="d-pegas" viewBox="0 0 300 92" preserveAspectRatio="none"><line x1="2" x2="298" y1="34" y2="34"/><path/></svg>';
  const drawCurve = () => { const v = (read('--rt-spring').match(/linear\(([^)]+)\)/)?.[1] || '0,1').split(',').map(parseFloat); curve.querySelector('path').setAttribute('d', v.map((y, k) => `${k ? 'L' : 'M'}${(2 + (k / (v.length - 1)) * 296).toFixed(1)},${(88 - y * 54).toFixed(1)}`).join('')); };
  const FONTS = [['', 'Bagel Fat One'], ['"Gabarito", ui-rounded, sans-serif', 'Gabarito'], ['ui-rounded, system-ui, sans-serif', 'Huruf sistem']];
  const font = h('select.rt-input.rt-input--sm', { id: 'st-font', onChange: (e) => set({ display: e.target.value || null }) }, FONTS.map(([v, t]) => h('option', { value: v }, t)));
  const code = h('pre'); const copy = h('button.rt-btn.rt-btn--solid.rt-btn--block', { type: 'button', dataset: { rtBurst: '' }, onClick: async () => { if (await Raut.copy(css())) Raut.toast.success({ title: 'Racikanmu tersalin', text: 'Tempel setelah raut.min.css dimuat.' }); } }, icon('copy'), 'Salin racikan');
  const reset = h('button.rt-btn', { type: 'button', onClick: () => { const { mode } = T(); Raut.theme.reset(); Raut.theme.set({ mode }); D.ikutBab(); paint(); Raut.toast('Balik ke rasa bawaan'); } }, 'Reset');

  const css = () => {
    const g = T(), v = (n) => `  ${n}: ${read(n)};`, own = g.kenyal != null;
    return [':root {', '  /* Rasa */', v('--rt-accent-l'), v('--rt-accent-c'), v('--rt-accent-h'), v('--rt-tint-h'), v('--rt-tint'), '', '  /* Jeli */', v('--rt-gloss'), own && v('--rt-spring'), own && v('--rt-spring-soft'), v('--rt-radius'), v('--rt-density'), v('--rt-speed'), g.display && `  --rt-font-display: ${g.display};`, '}'].filter((x) => x || x === '').join('\n');
  };
  function paint() {
    const g = T();
    R.hue.put(Math.round(parseFloat(read('--rt-accent-h'))) || 0); R.kenyal.put(Math.round((g.kenyal == null || Number.isNaN(+g.kenyal) ? { kaku: 0, banget: 0.92 }[g.kenyal] ?? KENYAL : +g.kenyal) * 100));
    R.gloss.put(Math.round(parseFloat(read('--rt-gloss')) * 100)); R.tint.put(Math.round(parseFloat(read('--rt-tint')) * 100));
    R.radius.put(parseFloat(read('--rt-radius'))); R.density.put(parseFloat(read('--rt-density'))); const sp = parseFloat(g.speed ?? 1); R.speed.put(sp < 0.01 ? 0 : sp);
    font.value = g.display || ''; drawCurve();
    code.replaceChildren(); D.paint(css(), 'css', code);
  }
  el.append(h('div.d-studio__panel', null,
    h('div', null, R.kenyal.el, curve),
    h('div', null, h('div.d-studio__label', null, 'Rasa'), D.bola()), R.hue.el, R.gloss.el, R.tint.el, R.radius.el, R.density.el, R.speed.el,
    h('div.d-studio__row', null, h('label', { for: 'st-font' }, 'Huruf judul'), font),
    h('div.d-studio__act', null, copy, reset)));
  const out = h('details.d-studio__code', null, h('summary', null, 'Intip CSS-nya', icon('caret-down')), code);
  const sync = () => { cancelAnimationFrame(sync.f); sync.f = requestAnimationFrame(() => { if (el.isConnected) paint(); else document.documentElement.removeEventListener('rt:theme', sync); }); };
  document.documentElement.addEventListener('rt:theme', sync);
  requestAnimationFrame(paint);
  return h('div', null, el, out);
};

DOCS.page({
  id: 'tema', name: 'Racik tema', group: 'Mulai', icon: 'palette', shape: 'tetes', mood: 'mikir', short: 'studio rasa, kenyal, kilap', keywords: 'theme token variabel css dark mode warna aksen rasa radius studio pegas spring', wide: true,
  lead: 'Geser apa aja di bawah. Seluruh situs ikut berubah, soalnya semua komponen membaca belasan angka yang sama.',
  intro: (D) => DOCS.studio(D),
  outro(D) {
    const p = (t) => h('p', null, D.rich(t)), S = (id, t, ...kids) => h('section.d-token', { id: `tema-${id}` }, h('div.d-token__head', null, h('h2', null, t), kids.shift()), h('div', null, ...kids));
    const chip = (v, label = v, bg = `var(${v})`) => h('button.d-chip', { type: 'button', dataset: { rtCopy: `var(${v})`, rtTip: `Salin var(${v})` } }, h('span', { style: { background: bg } }), h('code', null, label.replace('--rt-', '')));
    const bahan = h('div.rt-auto', { style: { '--min': '210px' } }); bahan.innerHTML = `
      <div class="d-bahan"><button class="rt-btn rt-btn--solid rt-btn--xl rt-btn--block" type="button">Jeli</button><b>Yang dipencet</b><span>Berwarna, mengilap, membal. Tombol, saklar, tab, jempol slider.</span></div>
      <div class="d-bahan"><div class="rt-card d-bahan__mochi">Mochi</div><b>Yang dibaca</b><span>Putih empuk dengan bibir di bawah. Kartu, menu, dialog.</span></div>
      <div class="d-bahan"><div class="d-bahan__mangkuk">Mangkuk</div><b>Yang diisi</b><span>Cekung dan sewarna susu. Isian, alur, baki, area kosong.</span></div>`;
    const rasas = h('div.d-rasas'); rasas.innerHTML = D.rasa.map(([id, n], k) => `<button type="button" data-rt-copy='data-rasa="${id}"' data-rt-tip='Salin data-rasa="${id}"'><i class="rt-face" data-rt="face" data-poke="false" data-shape="${Raut.shapes[k % 8]}" data-mood="${['senang', 'marah', 'girang', 'biasa', 'keren', 'kaget', 'intip', 'naksir', 'tidur'][k]}" style="--j: var(--rt-${id})"></i>${n}</button>`).join('');
    return h('div.d-tokens', null,
      S('bahan', 'Tiga bahan', p('Semua komponen dibuat dari tiga bahan ini. Sekali kenal, kamu langsung tahu mana yang bisa dipencet.'), bahan),
      S('rasa', 'Sembilan rasa', p('Tulis `data-rasa` di `<html>` buat seisi halaman, atau di satu komponen aja. Warna teks di atasnya dihitung sendiri. Klik buat menyalin.'), rasas),
      S('warna', 'Warna', p('Klik buat menyalin. Tiap nada status punya tiga peran: isi, tinta, dan latar lembut.'),
        h('div.d-chips', null, ['--rt-accent', '--rt-accent-lit', '--rt-accent-deep', '--rt-accent-ink', '--rt-accent-soft', '--rt-accent-soft-2', '--rt-accent-mark', '--rt-focus', '--rt-wall', '--rt-ink', '--rt-ink-2', '--rt-ink-3', '--rt-lip', '--rt-line', '--rt-line-2', '--rt-wash-2'].map((v) => chip(v))),
        h('div.d-chips', null, ['success', 'warning', 'danger', 'info'].flatMap((t) => [`--rt-${t}`, `--rt-${t}-ink`, `--rt-${t}-soft`]).map((v) => chip(v)))),
      S('gradasi', 'Segelas es', p('Enam campuran dari gerobak es. Cahayanya ngumpul di dasar gelas, dan tinta di atasnya sudah dipilihkan yang kebaca.'),
        h('div.d-grads', null, ['doger', 'gembira', 'cendol', 'blau', 'taro', 'cincau'].map((g) => h(`button.rt-card.rt-card--gradient.rt-grad-${g}`, { type: 'button', dataset: { rtCopy: `rt-grad-${g}` } }, h('b', null, g[0].toUpperCase() + g.slice(1)), h('code', null, `rt-grad-${g}`))))),
      S('grafik', 'Seri grafik', p('Delapan warna dengan urutan tetap. Pasangan yang bersebelahan sudah diuji buat tiga jenis buta warna, di kedua mode.'),
        h('div.d-chips.d-chips--8', null, [1, 2, 3, 4, 5, 6, 7, 8].map((n) => chip(`--rt-s${n}`)))),
      S('kedalaman', 'Ketinggian', p('Dari yang paling cekung sampai yang paling mengapung. Bayangannya sewarna susu, bukan abu-abu.'),
        h('div.d-levels', null, [['--rt-well', 'var(--rt-sink-2)', 'Cekung', 'baki, alur'], ['--rt-bg', 'none', 'Dasar', 'halaman'], ['--rt-surface', 'var(--rt-raise-2)', 'Empuk', 'kartu, kontrol'], ['--rt-float', 'var(--rt-raise-3)', 'Melayang', 'menu, popover'], ['--rt-float', 'var(--rt-raise-4)', 'Teratas', 'dialog, laci']].map(([bg, sh, t, d]) => h('div', { style: { background: `var(${bg})`, 'box-shadow': sh } }, h('b', null, t), h('span', null, d))))),
      S('sudut', 'Sudut', p('Semua diturunkan dari `--rt-radius`. Di browser yang bisa, sudutnya squircle, bukan lingkaran biasa.'),
        h('div.d-radii', null, ['xs', 'sm', 'md', 'lg', 'xl', '2xl', 'full'].map((r) => h('div', null, h('span', { style: { 'border-radius': `var(--rt-r-${r})`, ...(r === 'full' ? { 'corner-shape': 'round' } : {}) } }), h('code', null, `r-${r}`))))),
      S('huruf', 'Huruf', p('Bagel Fat One buat yang teriak, Gabarito buat yang ngobrol, Geist Mono buat kode.'),
        h('div.d-type', null, [['rt-display', 'Kenyal pol'], ['rt-h1', 'Es doger, bukan es dodger'], ['rt-h2', 'Sedotannya sengaja gede'], ['rt-h3', 'Cincau, cendol, tape, semua kebagian'], ['rt-lead', 'Setiap gelas punya moodnya sendiri.'], ['rt-text', 'Dimasak pagi, habis sebelum magrib.'], ['rt-small', 'Diperbarui dua menit lalu'], ['rt-mono', 'KY-2081 · 24 gelas']].map(([c, t]) => h('div', null, h('code', null, c), h('span', { class: c }, t))))),
      S('gerak', 'Gerak', p('Arahkan kursor ke baris buat memutarnya. `--rt-speed` mengalikan semua durasi, dan otomatis nyaris nol kalau perangkat minta gerak minimal.'),
        h('div.d-motion', null, [['--rt-t-1', '--rt-ease', '90 ms', 'hover, tekan'], ['--rt-t-2', '--rt-ease', '180 ms', 'warna, fokus'], ['--rt-t-3', '--rt-ease', '320 ms', 'pudar, geser'], ['--rt-t-4', '--rt-spring-soft', '720 ms', 'pindah tempat'], ['--rt-t-4', '--rt-spring', '720 ms', 'muncul, membal']].map(([t, e, ms, d]) => h('div', { tabindex: '0', style: { '--t': `var(${t})`, '--e': `var(${e})` } }, h('code', null, e === '--rt-ease' ? t : e.replace('--rt-', '')), h('span.d-motion__track', null, h('i')), h('span', null, `${ms}, ${d}`)))),
        D.snip(`
          <html data-kenyal="kaku">    <!-- tanpa pantulan -->
          <html data-kenyal="banget">  <!-- buat yang nggak sabaran -->

          <script>
            Raut.theme.set({ kenyal: 0.7 }); // 0 sampai 1
          </script>`)),
      S('kalem', 'Mode kalem', p('Layar kerja seharian nggak harus heboh. Dua baris ini mengurangi kilap dan pantulan, bentuk dan warnanya tetap.'),
        D.snip(`
          <html data-kenyal="kaku" style="--rt-gloss: .25; --rt-tint: .5">`)),
      S('sebagian', 'Beda rasa di satu bagian', p('Pasang `data-theme` atau `data-rasa` di elemen mana pun, tambah kelas `rt-theme` supaya tokennya dihitung ulang di sana.'),
        h('div.d-parts', null, [['light', 'apel'], ['dark', 'jeruk'], ['light', 'anggur'], ['dark', 'soda']].map(([m, a]) => { const x = h('div.rt-theme', { dataset: { theme: m, rasa: a } }); x.innerHTML = `<div class="rt-card rt-card--pad" style="gap: 14px"><div class="rt-row rt-row--between"><b>${a[0].toUpperCase() + a.slice(1)}</b><input class="rt-switch" type="checkbox" role="switch" aria-label="Contoh saklar ${a}" checked></div><div class="rt-progress" data-rt="progress" data-value="58" aria-label="Contoh ${a}"></div><div class="rt-row"><button class="rt-btn rt-btn--solid rt-btn--sm" type="button">Simpan</button><button class="rt-btn rt-btn--soft rt-btn--sm" type="button">Bagikan</button></div></div>`; return x; })),
        D.snip(`
          <section class="rt-theme" data-theme="dark" data-rasa="jeruk">
            …
          </section>

          <!-- Satu elemen aja? Cukup warnanya -->
          <button class="rt-btn rt-btn--solid" data-rasa="lemon" type="button">Asem dikit</button>`)),
      S('mode', 'Terang dan gelap', p('Mode mengikuti perangkat sampai orangnya memilih. Pilihannya diingat di perangkat itu.'),
        D.snip(`
          <button class="rt-btn" type="button" data-rt-theme="toggle">Ganti mode</button>

          <script>
            Raut.theme.set({ mode: 'dark' });              // 'light', 'dark', atau 'system'
            Raut.theme.set({ rasa: 'soda', radius: '10px' });
            Raut.theme.set({ hue: 190, tint: 0.6 });       // rasa racikan sendiri
            Raut.theme.reset();
          </script>`),
        p('`data-theme` dan `data-rasa` yang kamu tulis di `<html>` jadi bawaan halaman, dipakai selama orangnya belum memilih. Beberapa proyek numpang di satu alamat, misalnya `localhost`? Kasih nama lewat `data-rt-store` supaya pilihannya nggak ketuker.'),
        D.snip(`
          <html lang="id" data-rasa="apel" data-rt-store="toko-es">
          <head>
            <script>
              /* Pasang mode tersimpan sebelum halaman digambar, supaya nggak berkedip */
              try {
                const t = JSON.parse(localStorage.getItem('raut-theme:toko-es') || '{}');
                if (t.mode && t.mode !== 'system') document.documentElement.dataset.theme = t.mode;
              } catch {}
            </script>`)));
  },
});

/* ── Ikon ──────────────────────────────────────────────────────────────────────────── */
const SINONIM = { 'house-simple': 'rumah beranda home', trash: 'hapus buang sampah delete', 'magnifying-glass': 'cari search kaca pembesar', 'gear-six': 'pengaturan setelan settings', user: 'pengguna orang akun profil', users: 'tim anggota orang', 'users-three': 'kelompok grup', 'user-plus': 'undang tambah anggota', bell: 'lonceng notifikasi', 'envelope-simple': 'surat email pesan', 'envelope-open': 'surat terbuka', 'calendar-blank': 'tanggal kalender', 'calendar-dots': 'tanggal kalender jadwal', 'calendar-check': 'jadwal selesai', 'calendar-plus': 'tambah acara', clock: 'jam waktu', timer: 'pewaktu', 'lock-simple': 'kunci gembok aman', key: 'kunci sandi', password: 'sandi kata kunci', eye: 'lihat tampilkan mata', 'eye-slash': 'sembunyikan', 'pencil-simple': 'ubah edit pensil tulis', 'note-pencil': 'catat tulis ubah', copy: 'salin gandakan', 'download-simple': 'unduh simpan', 'upload-simple': 'unggah', 'cloud-arrow-up': 'unggah awan', 'share-network': 'bagikan', export: 'ekspor keluar', 'link-simple': 'tautan rantai', 'arrow-square-out': 'buka tab baru', 'shopping-cart-simple': 'keranjang belanja troli', 'shopping-bag': 'tas belanja keranjang', storefront: 'toko warung kedai', package: 'paket kotak pesanan barang', truck: 'kirim truk kurir', warehouse: 'gudang', receipt: 'struk nota kuitansi', invoice: 'faktur tagihan', 'credit-card': 'kartu bayar pembayaran', wallet: 'dompet', money: 'uang tunai', coins: 'koin uang', bank: 'rekening', tag: 'label harga', ticket: 'tiket kupon', gift: 'hadiah kado', heart: 'suka cinta', star: 'bintang nilai', fire: 'api panas', sun: 'matahari terang siang', moon: 'bulan gelap malam', leaf: 'daun', plant: 'tanaman', tree: 'pohon', mountains: 'gunung', drop: 'air tetes', wind: 'angin', coffee: 'es gelas', 'coffee-bean': 'rasa', 'chart-line-up': 'grafik naik', 'chart-bar': 'grafik batang', 'chart-donut': 'grafik donat', table: 'tabel', kanban: 'papan', 'funnel-simple': 'saring filter', 'sliders-horizontal': 'atur filter', 'sort-ascending': 'urut naik', 'sort-descending': 'urut turun', check: 'centang selesai', x: 'tutup silang batal', plus: 'tambah', minus: 'kurang', list: 'menu daftar', 'dots-three': 'lainnya menu', info: 'keterangan', warning: 'peringatan awas', 'warning-circle': 'galat bahaya', 'check-circle': 'berhasil sukses', 'x-circle': 'gagal', question: 'tanya bantuan', lifebuoy: 'bantuan pelampung', headset: 'dukungan bantuan', phone: 'telepon', 'chat-circle': 'obrolan percakapan', 'chats-circle': 'obrolan percakapan', 'paper-plane-tilt': 'kirim pesan', camera: 'foto kamera', image: 'gambar foto', images: 'galeri foto', file: 'berkas dokumen', files: 'berkas dokumen', 'folder-simple': 'map', 'folder-open': 'map terbuka', paperclip: 'lampiran klip', printer: 'cetak', 'sign-in': 'masuk login', 'sign-out': 'keluar logout', globe: 'dunia bahasa web', translate: 'bahasa terjemah', 'map-pin': 'lokasi peta alamat', flag: 'bendera', 'bookmark-simple': 'penanda simpan', 'push-pin': 'sematkan', play: 'putar mulai', pause: 'jeda', microphone: 'mikrofon suara', 'speaker-high': 'suara volume', 'wifi-high': 'internet', 'wifi-slash': 'tanpa internet', power: 'daya mati', robot: 'otomatis', lightning: 'kilat cepat petir', lightbulb: 'lampu ide', sparkle: 'kilau baru', 'rocket-launch': 'roket mulai', trophy: 'piala juara', medal: 'medali', 'shield-check': 'perisai aman', briefcase: 'tas kerja', buildings: 'kantor gedung perusahaan', handshake: 'kerja sama mitra', code: 'kode', command: 'perintah pintasan', palette: 'warna palet', 'paint-brush': 'kuas', 'thermometer-simple': 'suhu', gauge: 'pengukur kecepatan', flask: 'uji lab', 'qr-code': 'kode qr', barcode: 'kode batang', 'arrow-clockwise': 'muat ulang segarkan', 'arrows-clockwise': 'sinkron', 'arrow-u-up-left': 'urungkan kembali', 'floppy-disk': 'simpan disket', 'spinner-gap': 'memuat', prohibit: 'larang blokir', 'thumbs-up': 'suka jempol', 'cube': 'kubus', book: 'buku', 'book-open': 'buku panduan', notebook: 'buku catatan', crosshair: 'bidik', compass: 'kompas arah', path: 'jalur', target: 'sasaran' };

DOCS.page({
  id: 'ikon', name: 'Ikon', group: 'Mulai', icon: 'shapes', short: 'cari, salin, pilih seperlunya', keywords: 'icon simbol phosphor svg', wide: true,
  shape: 'bintang', mood: 'girang', lead: 'Phosphor versi tebal, biar badannya imbang sama hurufnya. Ukuran dan warna ngikut teks di sekitarnya.',
  outro(D) {
    const S = window.RAUT_SOURCES, picked = new Set(); let duo = false, q = '';
    const url = (n) => { const x = h(`i.rt-i-${n}`); document.body.append(x); const v = getComputedStyle(x).getPropertyValue('--rt-i').trim(); x.remove(); return v; };
    const search = h('input', { type: 'search', placeholder: 'Cari ikon, misalnya kirim atau truck', 'aria-label': 'Cari ikon', autocomplete: 'off', onInput: (e) => { q = e.target.value.trim().toLowerCase(); draw(); } });
    const count = h('span.rt-small.rt-muted', { role: 'status' });
    const grid = h('div.d-icons', { role: 'listbox', 'aria-multiselectable': 'true', 'aria-label': 'Ikon. Enter menyalin, Spasi memilih.' });
    const bar = h('div.d-pick', { hidden: true });
    const list = () => (duo ? S.duo.map((n) => [n, `${n}-duo`]) : S.icons.map((n) => [n, n])).filter(([n]) => !q || q.split(/\s+/).every((w) => n.includes(w) || (SINONIM[n] || '').includes(w)));
    const tagOf = (c) => `<i class="rt-icon rt-i-${c}"></i>`;
    function draw() {
      const items = list(); count.textContent = `${items.length} ikon`;
      grid.replaceChildren(...items.map(([n, c], k) => h('div', { role: 'option', tabindex: k ? '-1' : '0', 'aria-selected': String(picked.has(c)), 'aria-label': n, dataset: { c } }, icon(c), h('span', null, n), h('span.d-icons__pick', { 'aria-hidden': 'true' }, icon('check')))));
      if (!items.length) { const none = h('div'); none.innerHTML = `<div class="rt-empty"><div class="rt-empty__art">${wajah('mikir', 'awan')}</div><p class="rt-empty__title">Ikonnya belum ada</p><p class="rt-empty__text">Coba kata lain, atau tambah SVG-mu sendiri pakai cara di bawah.</p></div>`; none.style.gridColumn = '1 / -1'; grid.append(none); }
    }
    const toggle = (o) => { const { c } = o.dataset; if (picked.has(c)) picked.delete(c); else picked.add(c); o.setAttribute('aria-selected', String(picked.has(c))); paint(); };
    const copyTag = async (o) => { if (await Raut.copy(tagOf(o.dataset.c))) Raut.toast({ title: 'Tag ikon tersalin', text: `rt-i-${o.dataset.c}`, icon: o.dataset.c, duration: 1800 }); };
    grid.addEventListener('click', (e) => { const o = e.target.closest('[role=option]'); if (!o) return; if (e.target.closest('.d-icons__pick') || e.shiftKey || e.ctrlKey || e.metaKey) toggle(o); else copyTag(o); });
    grid.addEventListener('keydown', (e) => {
      const o = e.target.closest('[role=option]'); if (!o) return; const all = [...grid.children], k = all.indexOf(o), cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length;
      const to = { ArrowRight: k + 1, ArrowLeft: k - 1, ArrowDown: k + cols, ArrowUp: k - cols, Home: 0, End: all.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); const n = all[Math.max(0, Math.min(all.length - 1, to))]; o.tabIndex = -1; n.tabIndex = 0; n.focus(); } else if (e.key === 'Enter') { e.preventDefault(); copyTag(o); } else if (e.key === ' ') { e.preventDefault(); toggle(o); }
    });
    const cssOf = () => [...picked].map((c) => `.rt-i-${c} { --rt-i: ${url(c)}; }`).join('\n');
    function paint() {
      bar.hidden = !picked.size; if (!picked.size) return;
      const bytes = new Blob([cssOf()]).size;
      bar.replaceChildren(h('b', null, `${picked.size} ikon dipilih`), h('span.rt-muted', null, D.kb(bytes)), h('span.rt-grow'), h('button.rt-btn.rt-btn--sm', { type: 'button', onClick: async () => { if (await Raut.copy([...picked].map(tagOf).join('\n'))) Raut.toast.success('Tag HTML tersalin'); } }, 'Salin HTML'), h('button.rt-btn.rt-btn--sm.rt-btn--solid', { type: 'button', onClick: async () => { if (await Raut.copy(cssOf())) Raut.toast.success({ title: 'CSS ikon tersalin', text: 'Pakai sebagai pengganti raut-icons.css.' }); } }, 'Salin CSS'), h('button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm', { type: 'button', 'aria-label': 'Kosongkan pilihan', onClick: () => { picked.clear(); draw(); paint(); } }, icon('x')));
    }
    const kind = h('div.rt-seg', { dataset: { rt: 'segmented' }, 'aria-label': 'Gaya ikon' }, [['', `Garis, ${S.icons.length}`], ['1', `Dua nada, ${S.duo.length}`]].map(([v, t]) => h('label', null, h('input', { type: 'radio', name: 'gaya-ikon', value: v, checked: !v, onChange: () => { duo = !!v; draw(); } }), t)));
    draw();
    const p = (t) => h('p', null, D.rich(t));
    return h('div', null, h('div.d-icons__bar', null, h('div.rt-input', null, icon('magnifying-glass'), search), kind, count), p('Klik buat menyalin tag. Centang beberapa buat ambil CSS-nya aja, jadi halamanmu nggak perlu memuat satu set penuh.'), grid, bar,
      h('div.d-prose', { style: { 'margin-block-start': '64px' } },
        h('h2', null, 'Pemakaian'), p('Ikon hiasan cukup begini. Kalau ikonnya sendirian di tombol, kasih `aria-label` ke tombolnya.'),
        D.snip(`
          <button class="rt-btn rt-btn--solid" type="button"><i class="rt-icon rt-i-plus"></i> Pesanan baru</button>
          <button class="rt-btn rt-btn--icon" type="button" aria-label="Hapus"><i class="rt-icon rt-i-trash"></i></button>`),
        h('h2', null, 'Ikon milikmu'), p('Satu baris CSS per ikon. SVG-nya dibaca sebagai topeng, jadi warna di dalamnya nggak ngaruh.'),
        D.snip(`
          .rt-i-logo-toko { --rt-i: url("gambar/logo.svg"); }`, 'css')));
  },
});

/* ── Aksesibilitas ─────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'aksesibilitas', name: 'Aksesibilitas', group: 'Mulai', icon: 'user-circle', short: 'papan ketik, pembaca layar, kontras', keywords: 'accessibility a11y keyboard aria kontras screen reader',
  shape: 'hati', mood: 'senang', lead: 'Lucu boleh, nyusahin jangan. Semua komponen bisa dipakai dari papan ketik, dan memakai elemen HTML asli selama elemennya ada.',
  toc: [['bawaan', 'Yang sudah ditangani'], ['tombol', 'Papan ketik'], ['kontras', 'Kontras'], ['preferensi', 'Preferensi pengguna'], ['tugas', 'Yang tetap tugasmu']],
  outro(D) {
    const p = (t) => h('p', null, D.rich(t)), h2 = (id, t) => h('h2', { id: `aksesibilitas-${id}` }, t), ul = (...x) => h('ul', null, x.map((t) => h('li', null, D.rich(t))));
    const keys = (...rows) => h('div.d-api', null, h('div.rt-table-wrap', { tabindex: '0', role: 'region', 'aria-label': 'Pintasan papan ketik' }, h('table.rt-table', null, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Komponen'), h('th', { scope: 'col' }, 'Tombol'), h('th', { scope: 'col' }, 'Hasil'))), h('tbody', null, rows.map(([c, k, r]) => h('tr', null, h('td', null, c), h('td', null, h('span.rt-keys', null, k.split(' ').map((x) => h('kbd.rt-kbd', null, x)))), h('td', null, r)))))));
    return h('div.d-prose', null,
      h2('bawaan', 'Yang sudah ditangani'),
      ul('Dialog dan laci memakai `<dialog>`: fokus terkurung di dalam, halaman di belakangnya nonaktif, dan fokus kembali ke pemicunya setelah ditutup.',
        'Select, combobox, menu, tab, dan kalender mengikuti pola ARIA Authoring Practices, termasuk pengumuman jumlah hasil dan pilihan.',
        'Pesan galat formulir terhubung ke isiannya lewat `aria-describedby`, dan fokus berpindah ke isian pertama yang salah.',
        'Grafik selalu punya tabel data di baliknya. Titiknya bisa dibaca satu per satu dengan panah.',
        'Toast diumumkan tanpa mencuri fokus. Hitungan waktunya berhenti selama disentuh kursor atau mendapat fokus.',
        'Wajah adalah hiasan dan disembunyikan dari pembaca layar, kecuali kamu memberinya `aria-label`.',
        'Setiap aksi seret, geser, dan gosok punya jalan lain dari papan ketik.',
        'Cincin fokusnya 3 px, dan warnanya ikut alas: di kartu ia seaksen, di atas gradasi ia berganti ke tinta gradasi itu.'),
      h2('tombol', 'Papan ketik'),
      keys(['Semua overlay', 'Esc', 'Menutup yang teratas'], ['Menu, select', '↑ ↓', 'Berpindah butir'], ['Menu, select', 'A–Z', 'Melompat ke butir yang diketik'], ['Tab', '← →', 'Berpindah tab'], ['Slider', 'PgUp PgDn', 'Melompat lebih jauh'], ['Tanggal', 'PgUp PgDn', 'Berpindah bulan'], ['Data grid', 'Enter', 'Mengubah sel'], ['Data grid', 'Ctrl Z', 'Mengurungkan'], ['Grafik', '← →', 'Membaca titik'], ['Tombol tahan', 'Space', 'Ditahan, sama seperti kursor'], ['Geser', '← → End', 'Mendorong bola, End langsung sampai'], ['Tumpukan kartu', '← →', 'Skip atau mau, Backspace mengurungkan'], ['Stiker', '↑ ↓ ← →', 'Memindahkan, Shift lebih jauh']),
      h2('kontras', 'Kontras'),
      p('Tinta di atas jeli dipilih otomatis: putih buat jeli gelap, gelap sewarna buat jeli terang. Angka di bawah dihitung langsung dari rasa yang lagi kamu pakai.'),
      h('div', { dataset: { kontras: '' } }),
      p('Taruh komponen apa pun di atas `rt-wall`, `rt-grad-*`, kartu jeli, atau `--glass`: tulisan, garis, dan cincin fokusnya ikut menyesuaikan. Punya bidang berwarna sendiri? Isi `--rt-on`, `--rt-on-2`, dan `--rt-on-3` dengan warna tulisannya, lalu `--rt-on-focus` buat cincinnya.'),
      h2('preferensi', 'Preferensi pengguna'),
      ul('`prefers-reduced-motion` mematikan pantulan, cipratan, kolam fisika, marquee, dan sapuan tema. Suasana hati wajah tetap berganti, tanpa gerakan.', '`prefers-contrast: more` mempertebal garis dan menggelapkan tinta sekunder.', '`prefers-reduced-transparency` memadatkan semua yang `--glass`.', '`forced-colors`, alias tema kontras Windows: bayangan dan gradasi diganti garis tepi, yang terpilih memakai warna sorot sistem, dan ikon ikut warna teksnya.', '`dir="rtl"` di `<html>` membalik seluruh tata letak: laci, sidebar, slider, kalender, grafik, dan arah tombol panahnya.', 'Ukuran huruf memakai `rem`, jadi mengikuti ukuran huruf browser.'),
      h2('tugas', 'Yang tetap tugasmu'),
      ul('Beri `aria-label` pada tombol yang isinya hanya ikon.', 'Tulis `alt` untuk foto yang bermakna, dan kosongkan untuk hiasan.', 'Jaga urutan judul: satu `<h1>` per halaman, lalu turun satu tingkat demi satu tingkat.', 'Pakai `role="alert"` hanya untuk hal yang mendesak.', 'Bunyi kenyal mati sejak awal. Biarkan orangnya sendiri yang menyalakan.', 'Uji pakai papan ketik dan satu pembaca layar sebelum rilis.'));
  },
  mount(el, D) {
    const box = el.querySelector('[data-kontras]'); if (!box) return;
    const cv = document.createElement('canvas'); cv.width = cv.height = 1; const cx = cv.getContext('2d', { willReadFrequently: true });
    const rgb = (c, under) => { cx.clearRect(0, 0, 1, 1); if (under) { cx.fillStyle = under; cx.fillRect(0, 0, 1, 1); } cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const lum = (c) => c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }).reduce((a, v, k) => a + v * [0.2126, 0.7152, 0.0722][k], 0);
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
    const PAIRS = [['Teks utama di kartu', '--rt-ink', '--rt-surface'], ['Teks sekunder di kartu', '--rt-ink-2', '--rt-surface'], ['Teks redup di dasar', '--rt-ink-3', '--rt-bg'], ['Tautan di kartu', '--rt-accent-ink', '--rt-surface'], ['Tombol solid', '--rt-on-accent', '--rt-accent'], ['Tombol lembut', '--rt-accent-ink', '--rt-accent-soft'], ['Lencana berhasil', '--rt-success-ink', '--rt-success-soft'], ['Lencana peringatan', '--rt-warning-ink', '--rt-warning-soft'], ['Lencana bahaya', '--rt-danger-ink', '--rt-danger-soft']];
    const probe = h('span', { hidden: true }); box.before(probe);
    const val = (v) => { probe.style.color = `var(${v})`; return getComputedStyle(probe).color; };
    const draw = () => {
      if (!box.isConnected) return document.documentElement.removeEventListener('rt:theme', later);
      const surface = val('--rt-surface');
      box.replaceChildren(h('div.d-kontras', null, PAIRS.map(([t, fg, bg]) => { const b = rgb(val(bg), surface), r = ratio(rgb(val(fg), `rgb(${b})`), b); return h('div', null, h('span', { style: { background: `rgb(${b})`, color: `var(${fg})` } }, 'Aa'), h('b.rt-num', null, `${r.toLocaleString('id', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} : 1`), h(`span.rt-badge.rt-badge--sm.rt-tone-${r >= 4.5 ? 'success' : r >= 3 ? 'warning' : 'danger'}`, null, r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : r >= 3 ? 'AA besar' : 'kurang'), h('small', null, t)); })));
    };
    let f; const later = () => { cancelAnimationFrame(f); f = requestAnimationFrame(draw); };
    document.documentElement.addEventListener('rt:theme', later); draw();
  },
});
})();
