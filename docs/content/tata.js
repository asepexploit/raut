(() => {
const { i, av, img, wajah, muka } = DOCS;

/* ── Grid ──────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'grid', name: 'Grid', group: 'Tata letak', icon: 'squares-four', short: 'wadah, 12 kolom, grid otomatis', keywords: 'layout kolom responsive flex stack row container',
  lead: 'Kotak jeli yang ngatur dirinya sendiri. Yang dilihat lebar wadahnya, bukan lebar layar, jadi tetap rapi di halaman penuh maupun panel samping.',
  css: ['layout'],
  examples: [
    { id: 'otomatis', title: 'Grid otomatis', text: 'Nggak perlu breakpoint. Isi `--min` dengan lebar terkecil yang masih enak dibaca, jumlah kolomnya nyesuaiin sendiri.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 200px">
          ${[['package', 'Pesanan', '28 menunggu', 'jeruk'], ['fire', 'Dapur', 'Panci 214 berjalan', 'stroberi'], ['warehouse', 'Gudang', '955 gelas tersisa', 'lemon'], ['users', 'Pelanggan', '312 aktif', 'apel'], ['truck', 'Pengiriman', '14 di jalan', 'soda'], ['receipt', 'Faktur', '3 jatuh tempo', 'anggur']].map(([ic, t, d, r]) => `<div class="rt-card rt-card--pad"><span class="rt-chip-icon rt-chip-icon--lg" style="--j: var(--rt-${r})">${i(ic)}</span><div><h3 class="rt-h3">${t}</h3><p class="rt-small rt-muted">${d}</p></div></div>`).join('\n          ')}
        </div>` },
    { id: 'kolom', title: 'Dua belas kolom', text: '`rt-col-*` untuk wadah lebar, `rt-md-*` di bawah 900 px, `rt-sm-*` di bawah 560 px. Semuanya dihitung dari lebar `rt-cols-wrap`. Tarik gagang di kanan pratinjau buat lihat angkanya ganti.', align: 'fill', pad: 'none',
      css: `
        .petak { display: flex; align-items: flex-end; min-height: 128px; padding: 12px 20px 16px; font: 400 4.5rem/.9 var(--rt-font-display); letter-spacing: -.04em; }
        .petak :is(.md, .sm) { display: none; }
        @container (max-width: 900px) { .petak .lg { display: none; } .petak .md { display: inline; } }
        @container (max-width: 560px) { .petak:has(.sm) .md { display: none; } .petak .sm { display: inline; } }`,
      html: `
        <div class="rt-cols-wrap" style="margin: 8px">
          <div class="rt-cols" style="--gap: 8px">
            <div class="rt-col-8 rt-md-12"><div class="rt-card rt-card--jelly petak" style="--j: var(--rt-blueberry)"><span class="lg">8</span><span class="md">12</span></div></div>
            <div class="rt-col-4 rt-md-12"><div class="rt-card rt-card--jelly petak" style="--j: var(--rt-karet)"><span class="lg">4</span><span class="md">12</span></div></div>
            <div class="rt-col-3 rt-md-6 rt-sm-12"><div class="rt-card rt-card--jelly petak" style="--j: var(--rt-stroberi)"><span class="lg">3</span><span class="md">6</span><span class="sm">12</span></div></div>
            <div class="rt-col-3 rt-md-6 rt-sm-12"><div class="rt-card rt-card--jelly petak" style="--j: var(--rt-jeruk)"><span class="lg">3</span><span class="md">6</span><span class="sm">12</span></div></div>
            <div class="rt-col-3 rt-md-6 rt-sm-12"><div class="rt-card rt-card--jelly petak" style="--j: var(--rt-lemon)"><span class="lg">3</span><span class="md">6</span><span class="sm">12</span></div></div>
            <div class="rt-col-3 rt-md-6 rt-sm-12"><div class="rt-card rt-card--jelly petak" style="--j: var(--rt-apel)"><span class="lg">3</span><span class="md">6</span><span class="sm">12</span></div></div>
          </div>
        </div>` },
    { id: 'samping', title: 'Isi dan samping', text: 'Kolom samping turun ke bawah begitu isi utamanya kurang dari separuh lebar.', align: 'fill',
      html: `
        <div class="rt-with-side" style="--side: 230px; --gap: 16px">
          <article class="rt-card"><div class="rt-card__media" style="aspect-ratio: 16 / 7"><img src="${img('fajar')}" alt="Pagi berwarna pink di atas bukit jeli"></div><div class="rt-card__body"><h3 class="rt-h2">Es Doger, resep 2026</h3><p class="rt-muted">Santan, tape ketan, nangka, terus es serut sampai penuh. Warnanya pink karena memang harus pink.</p></div></article>
          <aside class="rt-card rt-card--jelly rt-card--pad" style="--j: var(--rt-lemon); justify-content: space-between"><h3 class="rt-h2">Aduk dulu, baru seruput</h3><i class="rt-face" data-rt="face" data-shape="bunga" data-mood="girang" data-rasa="jeruk" style="--rt-face: 92px; align-self: flex-end"></i></aside>
        </div>` },
    { id: 'tumpuk', title: 'Tumpuk dan jajar', text: 'Dua kelas yang bakal paling sering kamu pakai. Atur jaraknya lewat `--gap`.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad rt-stack" style="--gap: 14px; max-width: 520px; margin-inline: auto">
          <div class="rt-row rt-row--between">
            <div class="rt-row">${av('nadia', '')}<b>Nadia Prameswari</b></div>
            <span class="rt-badge rt-tone-success">Aktif</span>
          </div>
          <hr class="rt-divider">
          <div class="rt-row rt-row--between"><span class="rt-muted">Pesanan bulan ini</span><b class="rt-num">12</b></div>
          <div class="rt-row rt-row--end"><button class="rt-btn" type="button">Kirim pesan</button><button class="rt-btn rt-btn--solid" type="button">Buat pesanan</button></div>
        </div>` },
  ],
  classes: [['rt-container', 'Lebar maksimum 1200 px dan jarak tepi yang aman. `--sm` 720, `--md` 960, `--lg` 1360, `--fluid` tanpa batas.'], ['rt-auto', 'Grid yang menambah kolom sendiri.'], ['rt-cols-wrap > rt-cols', 'Grid 12 kolom. Anaknya memakai `rt-col-2` sampai `rt-col-10`, `rt-md-*`, `rt-sm-*`.'], ['rt-with-side', 'Isi utama dan kolom samping.'], ['rt-stack, rt-row', 'Susunan tegak dan mendatar. `--between --end --center --top --stretch --nowrap`.'], ['rt-grow, rt-push', 'Mengisi sisa ruang, atau terdorong ke ujung.']],
  vars: [['--gap', 'Jarak antar isi untuk semua kelas di atas.'], ['--min', 'Lebar minimum kolom `rt-auto`.'], ['--side', 'Lebar kolom samping `rt-with-side`.'], ['--rt-container', 'Lebar maksimum wadah.']],
});

/* ── Bento ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'bento', name: 'Bento', group: 'Tata letak', icon: 'layout', short: 'mozaik fitur', keywords: 'mosaic fitur kotak grid landing',
  shape: 'permen', mood: 'keren', lead: 'Kotak bekal buat pamer banyak hal sekaligus. Tiap petaknya komponen beneran yang bisa dipencet, bukan tangkapan layar.',
  css: ['layout', 'card'],
  examples: [
    { id: 'fitur', title: 'Fitur', text: 'Petak biasa sepertiga baris. `is-wide` dua pertiga, `is-half` setengah, `is-tall` setinggi dua baris.', align: 'fill',
      html: `
        <div class="rt-bento-wrap">
          <div class="rt-bento">
            <article class="rt-card is-wide rt-card--pad">
              <h3 class="rt-h3">Tiap panci terekam</h3>
              <p class="rt-card__sub">Bandingin sama panci terbaikmu selagi masih mendidih.</p>
              <figure class="rt-chart rt-grow" data-rt="chart" data-type="line" data-unit=" °C" data-min="20" data-table="false" aria-label="Suhu dua panci" style="--rt-chart-h: 170px">
                <table>
                  <thead><tr><th>Menit</th><th>Panci 214</th><th>Terbaik</th></tr></thead>
                  <tbody>${[[0, 28, 29], [2, 41, 46], [4, 55, 61], [6, 68, 74], [8, 79, 84], [10, 88, 92], [12, 94, 96], [14, 97, 98], [16, 98, 98], [18, 92, 90], [20, 81, 77]].map(([a, b, c]) => `<tr><th>${a}</th><td>${b}</td><td>${c}</td></tr>`).join('')}</tbody>
                </table>
              </figure>
            </article>

            <article class="rt-card is-tall rt-card--pad">
              <h3 class="rt-h3">Perjalanan segelas</h3>
              <p class="rt-card__sub">Pembeli bisa ngikutin dari ponselnya.</p>
              <ol class="rt-timeline" style="margin-top: 10px">
                <li class="rt-timeline__item" data-state="done"><span class="rt-timeline__node">${i('leaf')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Pandan diperas</p><p class="rt-timeline__time">05.10, dapur Dago</p></div></li>
                <li class="rt-timeline__item" data-state="done"><span class="rt-timeline__node">${i('cooking-pot')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Jeli dimasak</p><p class="rt-timeline__time">12 menit, 98 °C</p></div></li>
                <li class="rt-timeline__item" data-state="done"><span class="rt-timeline__node">${i('snowflake')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Masuk kulkas</p><p class="rt-timeline__time">Dua jam, biar kenyal</p></div></li>
                <li class="rt-timeline__item" data-state="now"><span class="rt-timeline__node">${i('ice-cream')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Lagi diracik</p><p class="rt-timeline__time">Sama Sekar, sekarang</p></div></li>
                <li class="rt-timeline__item" data-state="next"><span class="rt-timeline__node">${i('package')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Sampai di kamu</p><p class="rt-timeline__time">15 menit lagi</p></div></li>
              </ol>
            </article>

            <article class="rt-card rt-card--gradient rt-grad-gembira rt-card--pad">
              <h3 class="rt-h3">Yang tumpah</h3>
              <p class="rt-display" style="margin-top: auto; font-size: 3.5rem">1,8%</p>
              <p class="rt-card__sub">Turun 0,9 poin sejak sedotannya digedein.</p>
            </article>

            <article class="rt-card rt-card--pad">
              <h3 class="rt-h3">Satu geng</h3>
              <p class="rt-card__sub">Dapur, kasir, dan kurir lihat angka yang sama.</p>
              <div class="rt-avatars" style="margin-top: auto">${av('sekar', 'Sekar Ayunda')}${av('bima', 'Bima Santoso')}${av('tari', 'Tari Handayani')}${av('yusuf', 'Yusuf Maulana')}<span class="rt-avatar rt-avatars__more">+8</span></div>
            </article>

            <article class="rt-card is-md-full rt-card--pad">
              <h3 class="rt-h3">Isi kulkas</h3>
              <div class="rt-row rt-row--nowrap" style="--gap: 16px; margin-top: auto"><div class="rt-ring" data-rt="progress" data-value="72" aria-label="Isi kulkas"><span>72%</span></div><p class="rt-small rt-muted">955 dari 1.320 gelas. Cukup sampai besok sore.</p></div>
            </article>

            <article class="rt-card is-wide rt-card--pad">
              <h3 class="rt-h3">Jalan sendiri</h3>
              <div class="rt-settings" style="margin-top: 4px">
                <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Pesan ulang bahan<small>Saat stok di bawah 60 gelas</small></span><input class="rt-switch" type="checkbox" role="switch" checked></label>
                <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Kabarin lewat WhatsApp<small>Begitu kurirnya berangkat</small></span><input class="rt-switch" type="checkbox" role="switch" checked></label>
              </div>
            </article>
          </div>
        </div>` },
  ],
  classes: [['rt-bento-wrap > rt-bento', 'Tiga petak sebaris, dua di bawah 740 px, satu di bawah 520 px.'], ['is-wide is-half is-full', 'Dua pertiga, setengah, atau selebar baris.'], ['is-tall', 'Setinggi dua baris.'], ['is-md-full', 'Selebar baris saat mozaiknya dua petak, untuk menutup lubang.']],
  vars: [['--rt-bento-row', 'Tinggi minimum satu baris, bawaan `190px`.'], ['--gap', 'Jarak antar petak.']],
});

/* ── Section ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'section', name: 'Section', group: 'Tata letak', icon: 'frame-corners', short: 'hero, fitur, harga, ajakan, kaki', keywords: 'landing hero cta footer faq fitur pricing',
  shape: 'bunga', mood: 'girang', lead: 'Potongan halaman yang tinggal ditumpuk. Semuanya pakai `rt-section` dan `rt-container`, jadi jaraknya selalu sejalan.',
  css: ['layout'],
  examples: [
    { id: 'hero', title: 'Hero', text: 'Dinding penuh warna, judul raksasa, dan kolam yang isinya bisa dilempar-lempar.', align: 'fill', pad: 'none', plain: true,
      html: `
        <section class="rt-sky rt-grad-doger" style="position: relative; overflow: clip">
          <div class="rt-container" style="padding-block: 64px 0">
            <h2 class="rt-display rt-letters" data-rt="letters" style="max-width: 8em; font-size: clamp(3rem, 11cqi, 6.5rem); line-height: .94">Kenyalnya nggak main-main</h2>
            <p class="rt-lead" style="margin-top: 18px; max-width: 420px">Enam rasa, satu dapur di Bandung, dan sedotan yang sengaja digedein.</p>
            <div class="rt-row" style="margin-top: 26px"><button class="rt-btn rt-btn--solid rt-btn--xl" type="button" data-rt-burst>Pilih rasa</button><button class="rt-btn rt-btn--xl" type="button">Cari yang terdekat</button></div>
          </div>
          <div class="rt-pit" data-rt="pit" style="height: 260px">
            ${[['bunga', 'girang', 'karet', 128], ['kotak', 'keren', 'blueberry', 112], ['hati', 'naksir', 'stroberi', 118], ['bintang', 'kaget', 'lemon', 122], ['bulat', 'senang', 'soda', 104], ['awan', 'tidur', 'apel', 116]].map(([s, m, r, w]) => `<i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${m}" data-rasa="${r}" style="--rt-face: ${w}px"></i>`).join('\n            ')}
          </div>
        </section>` },
    { id: 'fitur', title: 'Fitur', align: 'fill', pad: 'none',
      html: `
        <section class="rt-section" style="--rt-section: 56px">
          <div class="rt-container">
            <header class="rt-section__head"><h2 class="rt-h1">Dari panci sampai sedotan</h2><p class="rt-lead">Tiga kerjaan yang biasanya nyebar di tiga aplikasi.</p></header>
            <div class="rt-auto" style="--min: 210px; --gap: 32px">
              <div class="rt-stack" style="--gap: 10px"><span class="rt-chip-icon rt-chip-icon--lg" data-rasa="stroberi">${i('warehouse')}</span><h3 class="rt-h3">Stok per dus</h3><p class="rt-muted">Kapan datang, siapa yang nerima, sisa berapa. Semua kecatat.</p></div>
              <div class="rt-stack" style="--gap: 10px"><span class="rt-chip-icon rt-chip-icon--lg" data-rasa="lemon">${i('cooking-pot')}</span><h3 class="rt-h3">Jadwal masak</h3><p class="rt-muted">Pesanan yang rasanya sama otomatis masuk satu panci.</p></div>
              <div class="rt-stack" style="--gap: 10px"><span class="rt-chip-icon rt-chip-icon--lg" data-rasa="soda">${i('receipt')}</span><h3 class="rt-h3">Faktur grosir</h3><p class="rt-muted">Termin 14 hari, nagihnya sopan, rekap pajaknya tiap bulan.</p></div>
            </div>
          </div>
        </section>` },
    { id: 'angka', title: 'Angka', text: 'Ngitung naik waktu pertama kali kelihatan. Mukanya cuma numpang.', align: 'fill', pad: 'none',
      html: `
        <section class="rt-section" style="--rt-section: 40px">
          <div class="rt-container">
            <dl class="rt-auto" style="--min: 150px; --gap: 14px">
              ${[['1284', '1.284', 'gelas hari ini', 'stroberi', 'girang', 'lemon', ''], ['6', '6', 'rasa, semua unggulan', 'lemon', 'naksir', 'karet', ''], ['0.984', '98,4%', 'sampai tepat waktu', 'apel', 'keren', 'jeruk', ' data-format="percent"'], ['312', '312', 'kedai langganan', 'anggur', 'kaget', 'soda', '']].map(([v, t, l, r, m, w, f]) => `<div class="rt-card rt-card--jelly" data-rasa="${r}" style="flex-direction: column-reverse; justify-content: flex-end; min-height: 188px; padding: 32px 20px 66px">
                <dt style="font-weight: 650; padding-inline-end: 44px">${l}<i class="rt-muka" data-mood="${m}" style="--j: var(--rt-${w}); --rt-face: 74px; position: absolute; right: 12px; bottom: -20px"></i></dt>
                <dd class="rt-display rt-num" style="font-size: clamp(2.5rem, 6.2cqi, 4.5rem)" data-rt="ticker" data-to="${v}"${f}>${t}</dd>
              </div>`).join('\n              ')}
            </dl>
          </div>
        </section>` },
    { id: 'ajakan', title: 'Ajakan', align: 'fill', pad: 'none',
      html: `
        <section class="rt-section" style="--rt-section: 40px">
          <div class="rt-container">
            <div class="rt-card rt-card--gradient rt-grad-gembira" style="padding: clamp(28px, 6cqi, 60px)">
              <div class="rt-row rt-row--between" style="--gap: 24px">
                <div style="max-width: 420px"><h2 class="rt-h1">Coba dua minggu, gratis</h2><p style="margin-top: 10px">Tanpa kartu kredit. Datamu bisa dibawa pulang kapan aja.</p></div>
                <button class="rt-btn rt-btn--xl rt-fx-arrow" type="button">Gas, coba <span class="rt-fx-arrow__clip">${i('arrow-right')}${i('arrow-right')}</span></button>
              </div>
            </div>
          </div>
        </section>` },
    { id: 'tanya', title: 'Tanya jawab', align: 'fill', pad: 'none',
      html: `
        <section class="rt-section" style="--rt-section: 52px">
          <div class="rt-container">
            <div class="rt-cols-wrap"><div class="rt-cols" style="--gap: 32px">
              <div class="rt-col-4 rt-md-12"><h2 class="rt-h1">Yang sering ditanyain</h2><p class="rt-muted" style="margin-top: 10px">Belum kejawab? <a class="rt-link" href="#/section/tanya">Tulis ke kami</a>, biasanya dibalas hari itu juga.</p></div>
              <div class="rt-col-8 rt-md-12">
                <div class="rt-accordion rt-accordion--plain">
                  <details class="rt-accordion__item" name="faq" open><summary>Datanya bisa diekspor?</summary><div class="rt-accordion__body">Bisa, kapan aja, dalam CSV. Termasuk riwayat masak dan foto.</div></details>
                  <details class="rt-accordion__item" name="faq"><summary>Harus punya panci khusus?</summary><div class="rt-accordion__body">Nggak. Panci apa pun jalan, asal kamu rajin ngaduk.</div></details>
                  <details class="rt-accordion__item" name="faq"><summary>Kalau internetnya mati?</summary><div class="rt-accordion__body">Tetap kecatat di perangkat, terus dikirim begitu nyambung lagi.</div></details>
                </div>
              </div>
            </div></div>
          </div>
        </section>` },
    { id: 'kaki', title: 'Kaki halaman', text: 'Penutup yang nggak malu-malu. Dekati huruf raksasanya, mereka minggir.', align: 'fill', pad: 'none', plain: true,
      html: `
        <footer class="rt-wall kaki">
          <div class="rt-container rt-with-side" style="--gap: 32px; --side: 320px">
            <div class="rt-auto" style="--min: 120px; --gap: 24px">
              ${[['Produk', ['Stok', 'Dapur', 'Faktur']], ['Bantuan', ['Panduan', 'Status layanan', 'Hubungi kami']], ['Perusahaan', ['Cerita', 'Karier', 'Privasi']]].map(([t, l]) => `<nav aria-label="${t}"><p class="rt-h4">${t}</p><ul class="rt-stack" style="--gap: 8px; margin-top: 10px">${l.map((x) => `<li><a class="rt-link rt-link--quiet" href="#/section/kaki" style="color: inherit">${x}</a></li>`).join('')}</ul></nav>`).join('\n              ')}
            </div>
            <form class="rt-card rt-card--pad rt-field" onsubmit="event.preventDefault(); Raut.burst(this); Raut.toast.success('Sip, sampai ketemu di kotak masuk')">
              <label class="rt-label" for="surat">Kabar rasa baru, sebulan sekali</label>
              <div class="rt-row rt-row--nowrap"><input class="rt-input" id="surat" type="email" placeholder="nama@contoh.id" required><button class="rt-btn rt-btn--solid" type="submit">Mau!</button></div>
            </form>
          </div>
          <p class="kaki__nama rt-letters" data-rt="letters">kenyal</p>
        </footer>`,
      css: `
        .kaki { container-type: inline-size; padding-top: 48px; overflow: clip; }
        .kaki__nama { margin: 14px 0 0; text-align: center; font: 400 29cqi / 1.1 var(--rt-font-display); letter-spacing: -.045em; color: var(--rt-accent); }` },
  ],
  classes: [['rt-section', 'Jarak atas dan bawah yang membesar bersama layar.'], ['rt-section__head, --center', 'Judul dan pengantar.'], ['rt-wall', 'Dinding sewarna halaman, versi pekatnya. Judul dan teks di atasnya ikut ganti tinta.'], ['rt-sky', 'Dinding segelas es: latar dan tintanya dari `rt-grad-*`.']],
  vars: [['--rt-section', 'Jarak atas dan bawah section.']],
});

/* ── App shell ─────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'shell', name: 'App shell', group: 'Tata letak', icon: 'app-window', short: 'sidebar, bilah, area kerja', keywords: 'kerangka dashboard dasbor admin app shell layout panel',
  shape: 'kotak', mood: 'mikir', lead: 'Sidebar di dasar, area kerjanya selembar mochi di atasnya. Di wadah sempit, sidebarnya ngumpet jadi laci.',
  css: ['layout', 'sidebar'], js: ['nav'],
  examples: [
    { id: 'lengkap', title: 'Lengkap', text: 'Coba lebar ponsel di bilah bawah: sidebarnya masuk laci, kartunya numpuk.', align: 'fill', pad: 'none', plain: true,
      html: `
        <div class="rt-app" data-rt="app" style="--rt-app-h: 640px">
          <div class="rt-app__in">
            <aside class="rt-sidebar" data-rt="sidebar">
              <div class="rt-sidebar__head"><span class="rt-avatar rt-avatar--square" data-rasa="karet" data-mood="girang"></span><span class="rt-sidebar__hide rt-grow"><b>Kenyal</b></span><button class="rt-btn rt-btn--ghost rt-btn--icon rt-btn--sm" type="button" data-rt-collapse aria-label="Ciutkan sidebar">${i('sidebar-simple')}</button></div>
              <nav class="rt-sidebar__nav" aria-label="Utama">
                <a class="rt-sidebar__item" href="#/shell" aria-current="page">${i('house-simple')}<span>Ringkasan</span></a>
                <a class="rt-sidebar__item" href="#/shell">${i('package')}<span>Pesanan</span><span class="rt-count rt-count--muted">28</span></a>
                <a class="rt-sidebar__item" href="#/shell">${i('fire')}<span>Dapur</span></a>
                <a class="rt-sidebar__item" href="#/shell">${i('warehouse')}<span>Gudang</span></a>
                <a class="rt-sidebar__item" href="#/shell">${i('users')}<span>Pelanggan</span></a>
              </nav>
            </aside>
            <div class="rt-app__main">
              <header class="rt-app__bar">
                <button class="rt-btn rt-btn--ghost rt-btn--icon rt-app__burger" type="button" aria-label="Buka menu">${i('list')}</button>
                <h2 class="rt-app__title rt-grow">Ringkasan</h2>
                <button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" aria-label="Notifikasi">${i('bell')}</button>
                <button class="rt-btn rt-btn--solid" type="button">${i('plus')}<span class="rt-btn__label">Pesanan</span></button>
              </header>
              <div class="rt-app__body rt-stack" tabindex="0" role="region" aria-label="Isi">
                <div class="rt-auto" style="--min: 170px; --gap: 12px">
                  <div class="rt-card rt-stat"><span class="rt-stat__label">Penjualan</span><span class="rt-stat__value"><small>Rp</small>48,2<small>jt</small></span><span class="rt-stat__note"><span class="rt-delta rt-delta--up">12,4%</span> dari November</span></div>
                  <div class="rt-card rt-stat"><span class="rt-stat__label">Pesanan</span><span class="rt-stat__value">268</span><span class="rt-stat__note"><span class="rt-delta rt-delta--up">8,1%</span> dari November</span></div>
                  <div class="rt-card rt-stat"><span class="rt-stat__label">Yang tumpah</span><span class="rt-stat__value">1,8%</span><span class="rt-stat__note"><span class="rt-delta rt-delta--down is-good">0,9</span> poin lebih hemat</span></div>
                </div>
                <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="area" data-format="idrc" style="--rt-chart-h: 210px">
                  <figcaption>Penjualan mingguan</figcaption>
                  <table>
                    <thead><tr><th>Minggu</th><th>Penjualan</th></tr></thead>
                    <tbody>${[['1 Nov', 8400000], ['8 Nov', 9100000], ['15 Nov', 8800000], ['22 Nov', 10200000], ['29 Nov', 9900000], ['6 Des', 11400000], ['13 Des', 12100000], ['20 Des', 13800000]].map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody>
                  </table>
                </figure>
              </div>
            </div>
          </div>
        </div>` },
  ],
  classes: [['rt-app > rt-app__in', 'Kerangka. Isinya `rt-sidebar` dan `rt-app__main`.'], ['rt-app__bar, __title', 'Bilah atas area kerja.'], ['rt-app__body', 'Area yang bergulir.'], ['rt-btn__label', 'Tulisan tombol di bilah atas. Di wadah sempit tinggal ikonnya, tapi pembaca layar tetap membacanya.'], ['rt-app__burger', 'Tombol menu, tampil sendiri di bawah 860 px.']],
  attrs: [['data-rt="app"', '–', 'Mengubah sidebar menjadi laci di wadah sempit, lengkap dengan kunci fokus.']],
  vars: [['--rt-app-h', 'Tinggi kerangka, bawaan `100dvh`.']],
  keys: [['Esc', 'Menutup laci.']],
});

/* ── Halaman contoh ────────────────────────────────────────────────────────────────── */
const PAGES = [
  ['beranda', 'Beranda merek', 'Racik es di gelas raksasa, lempar kartu kuis, sewa gerobak, terus bayar sambil digeser.', 'stroberi'],
  ['dasbor', 'Dasbor dapur', 'Tiketnya gelantungan, kokinya beneran masak, toplesnya bisa dituang. Ada grafik, data grid, dan kalender juga.', 'soda'],
  ['masuk', 'Masuk dan daftar', 'Satu tribun nonton kamu ngetik sandi, terus tutup mata. Ada OTP dan formulir bertahap.', 'anggur'],
  ['pengaturan', 'Pengaturan', 'Dandanin muka raksasa, racik temanya, ajak geng, sampai tombol hapus yang bikin deg-degan.', 'apel'],
];
DOCS.examples = PAGES;
/** Menghentikan dan menjalankan lagi waktu di halaman lain yang seasal: frame, animasi, dan pekerjaan yang bertanya document.hidden */
function saklarWaktu(win) {
  const minta = win.requestAnimationFrame.bind(win), batal = win.cancelAnimationFrame.bind(win), antre = new Map(); let henti = false, nomor = 0, jeda = [];
  win.requestAnimationFrame = (f) => { if (!henti) return minta(f); antre.set(--nomor, f); return nomor; };
  win.cancelAnimationFrame = (n) => { if (n < 0) antre.delete(n); else batal(n); };
  Object.defineProperty(win.document, 'hidden', { configurable: true, get: () => henti });
  // Selama berhenti, lapisan GPU-nya dilepas: satu halaman jadi satu gambar
  const rata = win.document.createElement('style'); rata.textContent = '*, ::before, ::after { will-change: auto !important; }'; rata.media = 'not all'; win.document.head.append(rata);
  return (v) => {
    if (v === henti) return; henti = v; rata.media = v ? 'all' : 'not all';
    if (v) { jeda = win.document.getAnimations().filter((a) => a.playState === 'running'); jeda.forEach((a) => a.pause()); return; }
    jeda.forEach((a) => a.play()); jeda = []; const f = [...antre.values()]; antre.clear(); f.forEach((x) => minta(x));
  };
}
DOCS.page({
  id: 'halaman', name: 'Halaman jadi', group: 'Tata letak', icon: 'files', shape: 'bunga', mood: 'girang', short: 'beranda, dasbor, masuk, pengaturan', keywords: 'template contoh halaman utuh demo dashboard landing login', wide: true,
  lead: `Empat halaman utuh dari komponen yang sama, beda rasa semua. ${matchMedia('(hover: hover)').matches ? 'Dekati yang lagi tidur, dia bakal bangun. ' : ''}Buka, mainin, terus ambil berkasnya di folder \`examples\`.`,
  outro() {
    const { h } = Raut;
    /* Yang tampil lebih dulu adalah potretnya, jadi galerinya langsung utuh tanpa membangun empat halaman sekaligus.
       Halaman aslinya baru dimuat di atas potret itu begitu kursor atau papan ketik mampir, dan tidur lagi begitu ditinggal. */
    // Di ponsel yang dipakai tampilan ponselnya, selain itu tampilan desktop. Skalanya dihitung di sini karena pembagian panjang di CSS belum didukung semua peramban
    const kecil = matchMedia('(max-width: 520px)'), fit = new ResizeObserver((all) => all.forEach(({ target, contentRect: { width, height } }) => { if (!width) return; const w = kecil.matches ? 390 : 1360, k = width / w; Object.assign(target.lastChild.style, { inlineSize: `${w}px`, blockSize: `${Math.ceil(height / k)}px`, scale: k }); }));
    const potret = (id, gelap = Raut.theme.get().dark) => `docs/assets/halaman/${id}-${kecil.matches ? 'ponsel' : 'desktop'}-${gelap ? 'gelap' : 'terang'}.webp`, lelap = matchMedia('(hover: hover)').matches ? 'tidur' : 'senang';
    const kartu = PAGES.map(([id, name, note, rasa]) => {
      const foto = h('img', { src: potret(id), alt: '', loading: 'lazy', decoding: 'async' }), frame = h('iframe', { title: name, tabindex: '-1', inert: true, 'aria-hidden': 'true' }), muka = h('i.rt-muka', { dataset: { rasa, mood: lelap }, 'aria-hidden': 'true' });
      foto.addEventListener('load', () => { new Image().src = potret(id, !Raut.theme.get().dark); }, { once: true }); // potret mode satunya disiapkan, supaya sapuan temanya tidak menunggu unduhan
      const view = h('a.d-pagecard__view', { href: `examples/${id}.html`, 'aria-label': `Buka ${name}`, dataset: { rasa } }, h('i.rt-muka', { dataset: { rasa, mood: 'tidur' }, 'aria-hidden': 'true' }), foto, frame);
      const el = h('article.d-pagecard', null, view, h('div.d-pagecard__info', null, h('div', null, h('h2', null, muka, name), h('p', null, note)), h('a.rt-btn', { href: `examples/${id}.html` }, 'Buka'))); fit.observe(view);
      return { id, el, view, foto, frame, muka, siap: false, saklar: null, tunda: 0 };
    });
    const grid = h('div.d-pages', null, kartu.map((k) => k.el)), tunggu = (ms) => new Promise((ok) => { setTimeout(ok, ms); });

    let bangun = null; const ganti = (k) => { if (k.saklar) k.frame.contentDocument.documentElement.dataset.theme = Raut.theme.get().dark ? 'dark' : 'light'; };
    const tidur = (k, v) => { k.muka.dataset.mood = v ? lelap : 'girang'; if (!v) { ganti(k); delete k.view.dataset.tutup; } if (k.saklar) k.saklar(v); else k.view.toggleAttribute('data-tutup', v); };
    const muat = async (k) => {
      if (k.frame.src) return;
      await Promise.race([new Promise((ok) => { k.frame.addEventListener('load', ok, { once: true }); k.frame.src = `examples/${k.id}.html?pratinjau`; }), tunggu(8000)]);
      try { k.saklar = saklarWaktu(k.frame.contentWindow); ganti(k); } catch { /* lewat file:// isinya tidak bisa disentuh: begitu ditinggal, potretnya yang tampil lagi */ }
      await tunggu(260); k.view.dataset.siap = ''; await tunggu(1800); k.siap = true; tidur(k, k !== bangun); // tidurnya menunggu semuanya selesai jatuh
    };
    const pilih = (k) => { clearTimeout(bangun?.tunda); if (k === bangun) return; if (bangun) { if (bangun.siap) tidur(bangun, true); else bangun.muka.dataset.mood = lelap; } bangun = k; if (!k) return; if (k.siap) tidur(k, false); else { k.muka.dataset.mood = 'mangap'; k.tunda = setTimeout(muat, 260, k); } };
    kartu.forEach((k) => {
      k.el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pilih(k); }); k.el.addEventListener('pointerleave', () => { if (bangun === k && !k.el.querySelector(':focus-visible')) pilih(null); });
      k.el.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) pilih(k); }); k.el.addEventListener('focusout', (e) => { if (bangun === k && !k.el.contains(e.relatedTarget) && !k.el.matches(':hover')) pilih(null); });
    });

    // Ikut gelap atau terang bersama dokumentasinya. Yang lagi tidur cukup ganti potret, halamannya menyusul waktu dibangunkan
    const akar = document.documentElement, ikut = () => { if (!grid.isConnected) { akar.removeEventListener('rt:theme', ikut); kecil.removeEventListener('change', ikut); return; } kartu.forEach((k) => { k.foto.decoding = 'sync'; k.foto.src = potret(k.id); if (k === bangun) ganti(k); else if (k.siap) k.view.dataset.tutup = ''; }); };
    akar.addEventListener('rt:theme', ikut); kecil.addEventListener('change', ikut);
    return grid;
  },
});
})();
