(() => {
const { i, av, img, wajah, muka } = DOCS;

/* ── Navbar ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'navbar', name: 'Navbar', group: 'Navigasi', icon: 'app-window', short: 'mengapung, kaca, menu besar', keywords: 'header menu topbar navigasi atas mega',
  lead: 'Satu jeli yang meluncur ngikutin tautanmu. Menyusutnya menurut lebar wadah, bukan lebar layar, jadi aman ditaruh di mana aja.',
  css: ['navbar'], js: ['nav', 'overlay'],
  examples: [
    { id: 'situs', title: 'Buat situs', text: 'Menu Produk buka panel besar. Tarik gagang di sisi kanan pratinjau buat lihat menunya melipat.', pad: 'none', align: 'fill', plain: true,
      html: `
        <header class="rt-navbar" data-rt="navbar">
          <div class="rt-navbar__in">
            <a class="rt-navbar__brand" href="#/navbar">${muka('senang', 'karet', '--rt-face: 38px')} Kenyal</a>
            <nav class="rt-navbar__links" aria-label="Utama">
              <button class="rt-navbar__link" type="button" data-rt-open="#produk">Produk ${i('caret-down')}</button>
              <a class="rt-navbar__link" href="#/navbar" aria-current="page">Harga</a>
              <a class="rt-navbar__link" href="#/navbar">Cerita</a>
              <a class="rt-navbar__link rt-navbar__narrow" href="#/navbar">Masuk</a>
            </nav>
            <div class="rt-navbar__actions">
              <a class="rt-btn rt-btn--ghost rt-navbar__wide" href="#/navbar">Masuk</a>
              <a class="rt-btn rt-btn--solid" href="#/navbar">Coba gratis</a>
              <button class="rt-navbar__toggle" type="button" aria-label="Menu"></button>
            </div>
          </div>
        </header>
        <div class="rt-pop rt-popover rt-popover--flush" id="produk" data-offset="10">
          <div class="rt-mega" style="padding: 6px">
            <a class="rt-mega__item" href="#/navbar"><span class="rt-chip-icon">${i('fire')}</span><span><b>Papan dapur</b><small>Kurva suhu dan antrean panci</small></span></a>
            <a class="rt-mega__item" href="#/navbar"><span class="rt-chip-icon">${i('warehouse')}</span><span><b>Gudang</b><small>Stok per dus, per lokasi</small></span></a>
            <a class="rt-mega__item" href="#/navbar"><span class="rt-chip-icon">${i('invoice')}</span><span><b>Faktur</b><small>Tagihan grosir dan jatuh tempo</small></span></a>
            <a class="rt-mega__item" href="#/navbar"><span class="rt-chip-icon">${i('plugs-connected')}</span><span><b>Integrasi</b><small>Kurir, kasir, dan pembukuan</small></span></a>
          </div>
        </div>

        <main class="rt-wall" style="display: grid; justify-items: center; gap: 12px; padding: 52px 20px 0; text-align: center; overflow: clip">
          <h2 class="rt-display" style="font-size: clamp(2.5rem, 9cqi, 5rem); max-width: 8em">Warung rame, dapur tetap santai</h2>
          <p class="rt-lead" style="max-width: 24em">Pesanan, stok, dan faktur di satu tempat.</p>
          <div class="rt-row rt-row--nowrap" style="--gap: 0; --rt-face: clamp(72px, 14cqi, 124px); margin: 18px 0 -34px">
            ${[['bunga', 'girang', 'karet'], ['kotak', 'senang', 'lemon'], ['bulat', 'keren', 'stroberi'], ['awan', 'naksir', 'apel'], ['tetes', 'kaget', 'anggur']].map(([s, m, r]) => `<i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${m}" data-rasa="${r}"></i>`).join('\n            ')}
          </div>
        </main>` },
    { id: 'mengapung', title: 'Mengapung dan beku', text: '`rt-navbar--float` jadi pulau di atas isi. `rt-navbar--glass` buat duduk di atas gambar: esnya seputih susu, jadi hurufnya tetap kebaca di atas warna apa pun.', pad: 'none', plain: true,
      html: `
        <div style="min-height: 320px; background: url(${img('senja')}) center / cover">
          <header class="rt-navbar rt-navbar--float rt-navbar--glass" data-rt="navbar">
            <div class="rt-navbar__in">
              <a class="rt-navbar__brand" href="#/navbar">${muka('keren', 'lemon', '--rt-face: 38px')} Es Senja</a>
              <nav class="rt-navbar__links" aria-label="Es Senja">
                <a class="rt-navbar__link" href="#/navbar" aria-current="page">Menu</a>
                <a class="rt-navbar__link" href="#/navbar">Cabang</a>
                <a class="rt-navbar__link" href="#/navbar">Kenalan</a>
              </nav>
              <div class="rt-navbar__actions">
                <a class="rt-btn rt-btn--pill" href="#/navbar" data-theme="light">Pesan</a>
                <button class="rt-navbar__toggle" type="button" aria-label="Menu"></button>
              </div>
            </div>
          </header>
        </div>` },
    { id: 'aplikasi', title: 'Buat aplikasi', text: 'Pencarian, notifikasi, dan menu akun di satu bilah.', pad: 'none', align: 'fill',
      html: `
        <header class="rt-navbar" data-rt="navbar">
          <div class="rt-navbar__in">
            <a class="rt-navbar__brand" href="#/navbar" aria-label="Beranda">${muka('senang', 'karet', '--rt-face: 38px')}</a>
            <div class="rt-input rt-navbar__wide" style="max-width: 300px">${i('magnifying-glass')}<input type="search" placeholder="Cari pesanan atau pelanggan" aria-label="Cari"></div>
            <div class="rt-navbar__actions">
              <span class="rt-pin"><button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" aria-label="Notifikasi, 3 baru">${i('bell')}</button><span class="rt-count">3</span></span>
              <button class="rt-btn rt-btn--ghost" type="button" data-rt-open="#akun" style="padding-inline: 5px 10px">${av('raka', '', 'rt-avatar--sm')}<span class="rt-navbar__wide">Raka</span> ${i('caret-down')}</button>
            </div>
          </div>
        </header>
        <div class="rt-pop rt-menu" id="akun" role="menu" data-placement="bottom-end">
          <div class="rt-menu__head">${av('raka', '')}<span><b>Raka Pradipta</b><small>raka@kenyal.id</small></span></div>
          <a class="rt-menu__item" role="menuitem" href="#/navbar">${i('user-circle')} Profil</a>
          <a class="rt-menu__item" role="menuitem" href="#/navbar">${i('gear-six')} Pengaturan</a>
          <hr class="rt-menu__sep">
          <button class="rt-menu__item" role="menuitem" type="button">${i('sign-out')} Keluar</button>
        </div>

        <main class="rt-stack" style="--gap: 18px; padding: 26px 20px 30px">
          <h2 class="rt-h2">Siang, Raka. Lagi rame nih</h2>
          <div class="rt-auto" style="--min: 170px; --gap: 12px">
            <div class="rt-card rt-card--jelly rt-stat"><span class="rt-stat__label">Terjual hari ini</span><span class="rt-stat__value">268</span><span class="rt-stat__note">gelas, 41 lebih banyak dari kemarin</span></div>
            <div class="rt-card rt-stat"><span class="rt-stat__label">${i('coins')} Uang masuk</span><span class="rt-stat__value"><small>Rp</small>4,8<small>jt</small></span><span class="rt-stat__note"><span class="rt-delta rt-delta--up">12,4%</span> minggu ini</span></div>
            <div class="rt-card rt-stat"><span class="rt-stat__label">${i('clock-countdown')} Paling lama nunggu</span><span class="rt-stat__value">13<small>menit</small></span><span class="rt-stat__note">Nadia, Lemon Selasih</span></div>
          </div>
        </main>` },
  ],
  classes: [['rt-navbar', 'Pembungkus. Isinya di `rt-navbar__in`.'], ['rt-navbar--sticky --float --glass', 'Menempel di atas, melayang, atau tembus pandang.'], ['rt-navbar__brand __links __link __actions', 'Nama, tautan, dan tindakan.'], ['rt-navbar__toggle', 'Tombol menu, muncul di bawah 780 px.'], ['rt-navbar__wide, rt-navbar__narrow', 'Hanya tampil saat lebar, atau hanya saat sempit.'], ['rt-mega, rt-mega__item', 'Panel menu besar.']],
  attrs: [['data-rt="navbar"', '–', 'Mengaktifkan tombol menu.'], ['aria-current="page"', '–', 'Menandai halaman yang sedang dibuka.']],
  events: [['rt:open, rt:close', 'Menu sempit dibuka atau ditutup.', '–']],
  vars: [['--rt-navbar-max', 'Lebar maksimum isi, bawaan `1240px`.']],
});

/* ── Sidebar ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'sidebar', name: 'Sidebar', group: 'Navigasi', icon: 'sidebar-simple', short: 'grup, rel ikon, daftar isi', keywords: 'menu samping navigasi rail daftar isi toc scrollspy',
  lead: 'Halaman yang aktif jadi sepotong jeli. Disusutkan, dia tinggal rel ikon dan labelnya pindah ke tooltip.',
  css: ['sidebar'], js: ['nav'],
  examples: [
    { id: 'lengkap', title: 'Lengkap', text: 'Tombol di pojok atas menyusutkan sidebar. `data-below` bikin dia nyusut sendiri di wadah sempit, `data-store` mengingat pilihannya.', pad: 'none', align: 'fill',
      html: `
        <div style="display: flex; height: 560px">
          <aside class="rt-sidebar" data-rt="sidebar" data-below="600" id="sisi" aria-label="Menu">
            <div class="rt-sidebar__head">
              <button class="rt-sidebar__who rt-sidebar__hide" type="button" data-rt-open="#pindah-toko"><span class="rt-avatar rt-avatar--square" data-rasa="karet" data-mood="girang"></span><span><span class="rt-person__name">Warung Kenyal</span><span class="rt-person__meta">3 lokasi</span></span>${i('caret-up-down')}</button>
              <button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" data-rt-collapse aria-label="Susutkan menu">${i('sidebar-simple')}</button>
            </div>
            <nav class="rt-sidebar__nav rt-scroll" aria-label="Utama">
              <a class="rt-sidebar__item" href="#/sidebar" aria-current="page">${i('house-simple')}<span>Ringkasan</span></a>
              <a class="rt-sidebar__item" href="#/sidebar">${i('package')}<span>Pesanan</span><span class="rt-count rt-count--muted">28</span></a>
              <a class="rt-sidebar__item" href="#/sidebar">${i('users')}<span>Pelanggan</span></a>
              <p class="rt-sidebar__group">Dapur</p>
              <details class="rt-sidebar__fold" open>
                <summary class="rt-sidebar__item">${i('fire')}<span>Dapur</span>${i('caret-right')}</summary>
                <div class="rt-sidebar__sub">
                  <a class="rt-sidebar__item" href="#/sidebar">Antrean</a>
                  <a class="rt-sidebar__item" href="#/sidebar">Kurva suhu</a>
                  <a class="rt-sidebar__item" href="#/sidebar">Icip rasa</a>
                </div>
              </details>
              <a class="rt-sidebar__item" href="#/sidebar">${i('warehouse')}<span>Gudang</span></a>
              <a class="rt-sidebar__item" href="#/sidebar">${i('leaf')}<span>Kedai</span></a>
            </nav>
            <div class="rt-sidebar__foot">
              <button class="rt-sidebar__who" type="button">${av('sekar', '', 'rt-avatar--sm')}<span class="rt-person__name rt-small">Sekar Ayunda</span>${i('gear-six')}</button>
            </div>
          </aside>
          <div class="rt-card rt-card--pad rt-grow rt-scroll" style="margin: 10px 10px 14px 0; gap: 18px">
            <div class="rt-row rt-row--between rt-row--nowrap">
              <div><h3 class="rt-h2">Pagi, Sekar</h3><p class="rt-muted">12 gelas lagi sebelum jam ramai.</p></div>
              <i class="rt-face" data-rt="face" data-shape="bunga" data-mood="girang" data-rasa="karet" style="--rt-face: 84px"></i>
            </div>
            <div class="rt-auto" style="--min: 130px; --gap: 10px">
              <div class="rt-card rt-card--sunken rt-stat"><span class="rt-stat__label">Diantre</span><span class="rt-stat__value">28</span></div>
              <div class="rt-card rt-card--sunken rt-stat"><span class="rt-stat__label">Dimasak</span><span class="rt-stat__value">9</span></div>
              <div class="rt-card rt-card--sunken rt-stat"><span class="rt-stat__label">Diantar</span><span class="rt-stat__value">14</span></div>
            </div>
            <figure class="rt-chart" data-rt="chart" data-type="bar" style="--rt-chart-h: 190px">
              <figcaption>Gelas per jam</figcaption>
              <table>
                <thead><tr><th>Jam</th><th>Gelas</th></tr></thead>
                <tbody>${[['09', 12], ['10', 18], ['11', 31], ['12', 46], ['13', 42], ['14', 27], ['15', 33]].map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody>
              </table>
            </figure>
          </div>
        </div>
        <div class="rt-pop rt-menu" id="pindah-toko" role="menu">
          <p class="rt-menu__label">Pindah toko</p>
          <button class="rt-menu__item" type="button" role="menuitemradio" aria-checked="true">Warung Kenyal</button>
          <button class="rt-menu__item" type="button" role="menuitemradio" aria-checked="false">Es Pagi</button>
          <hr class="rt-menu__sep">
          <button class="rt-menu__item" type="button" role="menuitem">${i('plus')} Toko baru</button>
        </div>` },
    { id: 'rel', title: 'Rel ikon', text: 'Mulai dari keadaan menyusut pakai `data-collapsed`. Arahkan kursor atau fokus buat lihat labelnya.', pad: 'none', align: 'fill',
      html: `
        <div style="display: flex; height: 340px">
          <aside class="rt-sidebar" data-rt="sidebar" data-collapsed aria-label="Menu ringkas">
            <div class="rt-sidebar__head"><button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" data-rt-collapse aria-label="Lebarkan menu">${i('sidebar-simple')}</button></div>
            <nav class="rt-sidebar__nav" aria-label="Pintasan">
              <a class="rt-sidebar__item" href="#/sidebar">${i('house-simple')}<span>Ringkasan</span></a>
              <a class="rt-sidebar__item" href="#/sidebar" aria-current="page">${i('kanban')}<span>Papan kerja</span></a>
              <a class="rt-sidebar__item" href="#/sidebar">${i('chart-line-up')}<span>Laporan</span></a>
              <a class="rt-sidebar__item" href="#/sidebar">${i('folder-simple')}<span>Berkas</span></a>
            </nav>
          </aside>
          <div class="rt-card rt-card--pad rt-grow rt-scroll" tabindex="0" role="region" aria-label="Isi halaman" style="margin: 10px 10px 14px 0; gap: 14px">
            <h3 class="rt-h2">Papan kerja</h3>
            <div class="rt-auto" style="--min: 150px; --gap: 10px">
              ${[['Antre', 'lemon', [['Es Doger', '4 gelas, Bima', 'mikir'], ['Blau Soda', '2 gelas, Nadia', 'tidur']]], ['Dimasak', 'jeruk', [['Cendol Dawet', '7 gelas, Tari', 'kaget']]], ['Siap diantar', 'apel', [['Leci Mawar', '3 gelas, Yusuf', 'girang'], ['Cincau Hitam', '1 gelas, Intan', 'senang']]]].map(([t, r, isi]) => `<section class="rt-tray rt-theme" data-rasa="${r}">
                <div class="rt-tray__bar"><h4>${t}</h4><span class="rt-count rt-count--muted">${isi.length}</span></div>
                ${isi.map(([a, b, m]) => `<div class="rt-card" style="flex: none; flex-direction: row; align-items: center; gap: 10px; padding: 9px 12px 12px 10px">${muka(m, r, '--rt-face: 34px')}<span class="rt-person__text"><b>${a}</b><br><small class="rt-muted">${b}</small></span></div>`).join('\n                ')}
              </section>`).join('\n              ')}
            </div>
          </div>
        </div>` },
    { id: 'daftar-isi', title: 'Daftar isi', text: 'Mukanya loncat ke bagian yang lagi kebaca, dan girang begitu sampai ujung. Gulir teksnya, atau klik judulnya. `data-root` cuma perlu kalau yang bergulir bukan halamannya.', align: 'fill',
      html: `
        <article class="rt-card rt-card--pad">
          <div class="rt-row rt-row--top" style="--gap: 26px">
            <nav class="rt-toc" data-rt="scrollspy" data-root="#resep" aria-label="Isi resep" style="flex: 1 1 172px">
              <a href="#r-bahan">Bahan</a>
              <a href="#r-gula">Gula cair</a>
              <a href="#r-santan">Santan</a>
              <a href="#r-cendol">Cetak cendol</a>
              <a href="#r-sajikan">Sajikan</a>
            </nav>
            <div class="rt-scroll rt-stack" id="resep" tabindex="0" role="region" aria-label="Resep cendol dawet" style="flex: 999 1 280px; height: 330px; --gap: 26px; padding-right: 14px">
              <section id="r-bahan"><h3 class="rt-h3">Bahan</h3><p class="rt-text" style="margin-top: 8px">Tepung beras 100 gram, tepung hunkwe 50 gram, air daun suji setengah liter, gula aren 250 gram, santan dari satu butir kelapa, dan sejumput garam. Cukup buat delapan gelas.</p></section>
              <section id="r-gula"><h3 class="rt-h3">Gula cair</h3><p class="rt-text" style="margin-top: 8px">Sisir gula arennya, rebus bareng 150 ml air dan dua lembar pandan sampai kental. Saring, soalnya gula aren sering bawa ampas.</p></section>
              <section id="r-santan"><h3 class="rt-h3">Santan</h3><p class="rt-text" style="margin-top: 8px">Panaskan pelan sambil diaduk terus. Begitu pinggirnya mulai bergerak, matikan apinya. Kalau sampai mendidih, santannya pecah dan rasanya berminyak.</p></section>
              <section id="r-cendol"><h3 class="rt-h3">Cetak cendol</h3><p class="rt-text" style="margin-top: 8px">Campur tepung dan air suji, masak sampai meletup dan mengilap. Selagi panas, tekan lewat cetakan ke baskom isi air es. Butirannya langsung padat dan nggak saling nempel.</p></section>
              <section id="r-sajikan"><h3 class="rt-h3">Sajikan</h3><p class="rt-text" style="margin-top: 8px">Gula dulu, terus cendol, es serut, dan santan paling akhir. Aduknya di meja aja, biar lapisannya sempat difoto.</p></section>
            </div>
          </div>
        </article>` },
  ],
  classes: [['rt-sidebar', '`__head`, `__nav`, `__foot` dari atas ke bawah.'], ['rt-sidebar__item', 'Tautan atau tombol. Ikon, `<span>` label, lalu hitungan.'], ['rt-sidebar__group', 'Judul kelompok.'], ['rt-sidebar__fold, __sub', '`<details>` berisi tingkat kedua.'], ['rt-sidebar__who', 'Tombol akun atau pemilih toko.'], ['rt-sidebar__hide', 'Disembunyikan saat menyusut.'], ['rt-toc', 'Daftar isi, dipasang bareng `data-rt="scrollspy"`. Isinya langsung `<a href="#id">`. `data-level="2"` buat judul tingkat dua.']],
  attrs: [['data-rt="sidebar"', '–', 'Mengaktifkan penyusutan dan tooltip.'], ['data-collapsed', '–', 'Mulai sebagai rel ikon.'], ['data-below', '`0`', 'Lebar wadah dalam px. Di bawah itu sidebar menyusut sendiri, lalu melebar lagi begitu ruangnya cukup.'], ['data-store', '–', 'Nama kunci untuk mengingat keadaan di perangkat.'], ['data-rt-collapse', '–', 'Pada tombol penyusut.'], ['data-rt="scrollspy"', '–', 'Memberi `aria-current` ke tautan yang bagiannya sedang kebaca. Bisa juga dipakai di navbar.'], ['data-root', '–', 'Selektor area gulir, kalau bukan halamannya sendiri.'], ['data-offset', '`96`', 'Jarak dari atas, dalam px, tempat sebuah bagian mulai dianggap kebaca.']],
  methods: [["Raut.sidebar('#sisi').collapse(true)", 'Menyusutkan atau melebarkan.']],
  events: [['rt:collapse, rt:expand', 'Keadaan berubah.', '–'], ['rt:change', 'Bagian yang kebaca berganti: `{ link, section }`.', '–']],
});

/* ── Tabs ──────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'tabs', name: 'Tabs', group: 'Navigasi', icon: 'tabs', short: 'garis, pil, map, tegak', keywords: 'tab panel segmented',
  lead: 'Jelinya melompat dari tab ke tab, isinya ikut geser searah. Peran ARIA dan hubungan antar elemennya dipasang otomatis.',
  css: ['tabs'], js: ['nav'],
  examples: [
    { id: 'garis', title: 'Garis', text: 'Garisnya melar dulu baru sampai. Klik tab yang jauh biar kelihatan.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad rt-tabs" data-rt="tabs" id="pesanan" style="max-width: 640px; margin-inline: auto">
          <div class="rt-tabs__list" aria-label="Pesanan">
            <button class="rt-tabs__tab" type="button">${i('note-pencil')} Ringkasan</button>
            <button class="rt-tabs__tab" type="button">Barang <span class="rt-count rt-count--muted">3</span></button>
            <button class="rt-tabs__tab" type="button">Pengiriman</button>
            <button class="rt-tabs__tab" type="button" disabled>Retur</button>
          </div>
          <div class="rt-tabs__panel">
            <div class="rt-row rt-row--between rt-row--nowrap">
              <div><p class="rt-h2">Rp 58.000</p><p class="rt-muted">Dipesan Warung Kenyal, 24 Desember. Sudah lunas.</p></div>
              <i class="rt-face" data-rt="face" data-shape="kotak" data-mood="girang" data-rasa="lemon" style="--rt-face: 92px"></i>
            </div>
          </div>
          <div class="rt-tabs__panel">
            <ul class="rt-list">
              ${[['Es Doger', '2 gelas, ekstra tape', 'Rp 36.000', 'stroberi'], ['Cendol Dawet', '1 gelas, jeli kotak', 'Rp 18.000', 'apel'], ['Sedotan gede', '2 batang', 'Rp 4.000', 'soda']].map(([a, b, c, r]) => `<li class="rt-list__item"><span class="rt-chip-icon rt-chip-icon--sm" data-rasa="${r}">${i('ice-cream')}</span><span class="rt-list__main"><b>${a}</b><small>${b}</small></span><b class="rt-num">${c}</b></li>`).join('\n              ')}
            </ul>
          </div>
          <div class="rt-tabs__panel">
            <div class="rt-stack" style="--gap: 14px">
              <p><b>Lagi di jalan, sekitar 12 menit lagi</b><br><span class="rt-muted">Dibawa Galih naik motor, es batunya dobel.</span></p>
              <div class="rt-progress rt-progress--lg" data-rt="progress" data-value="68" data-face="true" aria-label="Perjalanan"></div>
            </div>
          </div>
          <div class="rt-tabs__panel"></div>
        </div>` },
    { id: 'pil', title: 'Pil', text: 'Jeli meluncur di dalam mangkuk. Pas buat ganti tampilan satu area yang sama.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad rt-tabs rt-tabs--pill" data-rt="tabs" style="max-width: 520px; margin-inline: auto">
          <div class="rt-tabs__list" aria-label="Rentang" style="margin-inline: auto">
            <button class="rt-tabs__tab" type="button">Hari</button>
            <button class="rt-tabs__tab" type="button" aria-selected="true">Minggu</button>
            <button class="rt-tabs__tab" type="button">Bulan</button>
          </div>
          ${[['7,7', '41 pesanan hari ini', [['09', 4], ['10', 5], ['11', 7], ['12', 11], ['13', 9], ['14', 5]]], ['48,2', '268 pesanan sejak Senin', [['Sen', 32], ['Sel', 35], ['Rab', 31], ['Kam', 40], ['Jum', 44], ['Sab', 52], ['Min', 34]]], ['191', '1.040 pesanan di Desember', [['1–7', 210], ['8–14', 264], ['15–21', 298], ['22–28', 268]]]].map(([v, t, d]) => `<div class="rt-tabs__panel">
            <p class="rt-display" style="font-size: 4rem; text-align: center"><small style="font-size: .42em">Rp</small> ${v} <small style="font-size: .42em">jt</small></p>
            <figure class="rt-chart" data-rt="chart" data-type="bar" data-legend="false" data-table="false" style="--rt-chart-h: 130px" aria-label="${t}">
              <table><thead><tr><th>Waktu</th><th>Pesanan</th></tr></thead><tbody>${d.map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
            </figure>
            <p class="rt-muted" style="text-align: center">${t}</p>
          </div>`).join('\n          ')}
        </div>` },
    { id: 'map', title: 'Map', text: 'Tab yang aktif nyatu sama panelnya, kayak map di lemari arsip. Yang di belakang cuma ikut baca.', pad: 'none', align: 'fill', plain: true,
      html: `
        <div class="rt-wall" style="padding: 26px 20px 44px"><div style="position: relative; max-width: 640px; margin-inline: auto; padding-top: 62px">
          <i class="rt-face" data-rt="face" data-shape="awan" data-mood="intip" data-rasa="karet" style="--rt-face: clamp(84px, 22cqi, 138px); position: absolute; top: min(0px, (100cqi - 560px) * .1); right: 34px"></i>
          <div class="rt-tabs rt-tabs--folder" data-rt="tabs" style="position: relative">
            <div class="rt-tabs__list" aria-label="Berkas">
              <button class="rt-tabs__tab" type="button">Kontrak</button>
              <button class="rt-tabs__tab" type="button">Hasil icip</button>
              <button class="rt-tabs__tab" type="button">Foto dapur</button>
            </div>
            <div class="rt-tabs__panel">
              <h3 class="rt-h2">Kontrak pasok 2027</h3><p class="rt-muted">1.200 gelas bahan, harga dikunci sampai April.</p>
              <div class="rt-row" style="margin-top: 16px"><button class="rt-btn rt-btn--solid" type="button">${i('signature')} Tanda tangan</button><button class="rt-btn" type="button">${i('download-simple')} PDF</button></div>
            </div>
            <div class="rt-tabs__panel">
              <h3 class="rt-h2">Skor kenyal 9,8</h3><p class="rt-muted">Icip rasa 18 Desember. Yang ngicip minta tambah.</p>
              <div class="rt-avatars" style="margin-top: 16px">${['sekar', 'bima', 'tari', 'yusuf'].map((n) => av(n)).join('')}</div>
            </div>
            <div class="rt-tabs__panel">
              <h3 class="rt-h2">24 foto</h3><p class="rt-muted">Diambil waktu kunjungan November.</p>
              <div class="rt-auto" style="--min: 96px; --gap: 8px; margin-top: 16px">${['fajar', 'siang', 'senja', 'malam'].map((n) => `<img src="${img(n)}" alt="" style="width: 100%; aspect-ratio: 1.2; object-fit: cover; border-radius: 18px">`).join('')}</div>
            </div>
          </div>
        </div></div>` },
    { id: 'tegak', title: 'Tegak', text: 'Panah atas bawah gantiin kiri kanan.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad rt-tabs rt-tabs--vertical" data-rt="tabs" style="max-width: 680px; margin-inline: auto">
          <div class="rt-tabs__list" aria-label="Pengaturan">
            <button class="rt-tabs__tab" type="button">${i('user-circle')} Profil</button>
            <button class="rt-tabs__tab" type="button">${i('shield-check')} Keamanan</button>
            <button class="rt-tabs__tab" type="button">${i('credit-card')} Tagihan</button>
          </div>
          <div class="rt-tabs__panel rt-stack">
            <div class="rt-field"><label class="rt-label" for="tb-nama">Nama warung</label><input class="rt-input" id="tb-nama" value="Warung Kenyal"></div>
            <div class="rt-field"><label class="rt-label" for="tb-kota">Kota</label><input class="rt-input" id="tb-kota" value="Bandung"></div>
          </div>
          <div class="rt-tabs__panel">
            <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Verifikasi dua langkah<small>Lewat aplikasi autentikator</small></span><input class="rt-switch" type="checkbox" role="switch" checked></label>
            <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Kabarin login baru<small>Dikirim ke WhatsApp</small></span><input class="rt-switch" type="checkbox" role="switch"></label>
          </div>
          <div class="rt-tabs__panel">
            <div class="rt-row rt-row--between rt-row--nowrap"><div><p class="rt-h2">Bertumbuh</p><p class="rt-muted">Rp 449.000, ditagih lagi 12 Januari.</p></div>${muka('naksir', 'karet', '--rt-face: 64px')}</div>
          </div>
        </div>` },
  ],
  classes: [['rt-tabs', '`rt-tabs__list` berisi `rt-tabs__tab`, lalu `rt-tabs__panel` dengan urutan yang sama.'], ['rt-tabs--pill --folder --vertical', 'Varian. Yang tegak kembali mendatar sendiri di wadah yang lebih sempit dari 560 px.']],
  attrs: [['data-rt="tabs"', '–', 'Wajib ada.'], ['data-activation', '`auto`', '`manual` menunggu Enter sebelum panel berganti.'], ['data-hash', '`false`', 'Menyimpan tab aktif di alamat halaman. Tautan ke id panel juga membuka tabnya.'], ['aria-selected="true"', '–', 'Tab yang terbuka pertama kali.']],
  methods: [["Raut.tabs('#pesanan').select(1)", 'Berpindah lewat nomor urut atau id panel.']],
  events: [['rt:beforechange', 'Sebelum berpindah. `preventDefault()` membatalkan.', 'tab, index'], ['rt:change', 'Setelah berpindah.', 'tab, panel, index']],
  keys: [['← →', 'Tab sebelumnya atau berikutnya. Pada varian tegak: ↑ ↓.'], ['Home End', 'Tab pertama atau terakhir.'], ['Tab', 'Masuk ke isi panel.']],
});

/* ── Breadcrumb ────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'breadcrumb', name: 'Breadcrumb', group: 'Navigasi', icon: 'caret-double-right', short: 'jejak lokasi', keywords: 'remah roti jejak path lokasi',
  shape: 'tetes', lead: 'Remah jeli biar orang tahu jalan pulang.',
  css: ['breadcrumb'],
  examples: [
    { id: 'dasar', title: 'Dasar', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 600px; margin-inline: auto; gap: 14px">
          <nav class="rt-crumbs" aria-label="Lokasi">
            <ol>
              <li><a href="#/breadcrumb">${i('house-simple')} Beranda</a></li>
              <li><a href="#/breadcrumb">Gudang</a></li>
              <li><a href="#/breadcrumb">Bahan</a></li>
              <li aria-current="page">Doger Tape</li>
            </ol>
          </nav>
          <div class="rt-row rt-row--between rt-row--nowrap">
            <div><h3 class="rt-h1" style="font-size: 2.75rem">Doger Tape</h3><p class="rt-muted">14 kg di rak B-07, cukup sampai besok sore.</p></div>
            <i class="rt-face" data-rt="face" data-shape="awan" data-mood="mikir" data-rasa="lemon" style="--rt-face: 104px"></i>
          </div>
        </div>` },
    { id: 'panjang', title: 'Jalur panjang', text: 'Yang di tengah dilipat ke dalam menu, jadi awal dan akhirnya tetap kebaca.',
      peekAs: 'pop', peek: { of: '#lipatan' },
      html: `
        <nav class="rt-crumbs" aria-label="Lokasi berkas">
          <ol>
            <li><a href="#/breadcrumb">Arsip</a></li>
            <li><button type="button" aria-label="Tampilkan tingkat yang dilipat" data-rt-open="#lipatan">${i('dots-three')}</button></li>
            <li><a href="#/breadcrumb">Desember</a></li>
            <li aria-current="page">Faktur INV-2081</li>
          </ol>
        </nav>
        <div class="rt-pop rt-menu" id="lipatan" role="menu">
          <a class="rt-menu__item" role="menuitem" href="#/breadcrumb">${i('folder-simple')} Keuangan</a>
          <a class="rt-menu__item" role="menuitem" href="#/breadcrumb">${i('folder-simple')} Faktur grosir</a>
          <a class="rt-menu__item" role="menuitem" href="#/breadcrumb">${i('folder-simple')} 2026</a>
        </div>` },
    { id: 'jejak', title: 'Untaian', text: 'Tiap tingkat jadi manik yang saling tindih. Pas buat alur berurutan seperti pemesanan.',
      html: `
        <nav class="rt-crumbs rt-crumbs--track" aria-label="Alur pesanan">
          <ol>
            <li><a href="#/breadcrumb">Keranjang</a></li>
            <li><a href="#/breadcrumb">Alamat</a></li>
            <li aria-current="page">Pembayaran</li>
          </ol>
        </nav>` },
  ],
  classes: [['rt-crumbs', 'Pada `<nav>` yang berisi `<ol>`.'], ['rt-crumbs--track', 'Manik jeli yang bertumpuk.']],
});

/* ── Pagination ────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'pagination', name: 'Pagination', group: 'Navigasi', icon: 'dots-three', short: 'nomor, ringkas, tautan', keywords: 'halaman nomor paging',
  lead: 'Lebarnya tetap waktu pindah halaman, jadi tombol berikutnya nggak kabur dari kursor.',
  css: ['pagination'], js: ['nav'],
  examples: [
    { id: 'nomor', title: 'Dengan nomor', text: 'Bolanya loncat ke nomor yang kamu pilih, angkanya jatuh dari atas.', align: 'fill',
      html: `
        <div class="rt-stack" style="align-items: center; --gap: 10px">
          <p class="rt-display" style="font-size: 8rem"><span class="rt-letters" id="hal-ket" data-rt="letters">6</span></p>
          <nav class="rt-pages rt-pages--center" id="hal" data-rt="pagination" aria-label="Halaman pesanan" data-pages="24" data-page="6"></nav>
        </div>`,
      js: `
        document.querySelector('#hal').addEventListener('rt:change', (e) => {
          Raut.letters('#hal-ket').set(String(e.detail.page));
        });` },
    { id: 'ringkas', title: 'Ringkas', text: 'Tanpa teks di tombol sebelum dan sesudah.', align: 'fill',
      html: `
        <div class="rt-row rt-row--between">
          <p class="rt-small rt-muted">41–60 dari 268 pesanan</p>
          <nav class="rt-pages rt-pages--end" data-rt="pagination" aria-label="Halaman faktur" data-pages="14" data-page="3" data-labels="false" style="flex: 1 1 260px"></nav>
        </div>` },
    { id: 'tautan', title: 'Sebagai tautan', text: 'Pakai `data-href`, tiap nomor jadi `<a>` sungguhan yang bisa dibuka di tab baru dan dibaca mesin pencari.', align: 'fill',
      html: `
        <nav class="rt-pages rt-pages--center" data-rt="pagination" aria-label="Halaman artikel" data-pages="9" data-page="2" data-href="#/pagination?hal={page}"></nav>` },
    { id: 'titik', title: 'Titik', text: 'Buat perkenalan singkat dan galeri. Butuh kartu yang bisa ditarik juga? Pakai [Carousel](#/carousel), titiknya sudah termasuk.',
      html: `
        <div class="rt-stack" style="--gap: 24px; align-items: center">
          <i class="rt-face" id="badan" data-rt="face" data-shape="bulat" data-mood="senang" style="--rt-face: 176px"></i>
          <div class="rt-dots" role="group" aria-label="Ganti badan">
            ${[['bulat', 'senang'], ['bunga', 'girang'], ['bintang', 'keren'], ['awan', 'tidur'], ['hati', 'naksir']].map(([s, m], n) => `<button type="button" aria-label="${s[0].toUpperCase() + s.slice(1)}" data-badan="${s}" data-hati="${m}"${n ? '' : ' aria-current="true"'}></button>`).join('\n            ')}
          </div>
        </div>`,
      js: `
        const titik = document.querySelector('.rt-dots'), badan = Raut.get('#badan');
        titik.addEventListener('click', (e) => {
          const pilih = e.target.closest('button');
          if (!pilih) return;
          for (const t of titik.children) t.setAttribute('aria-current', String(t === pilih));
          badan.shape(pilih.dataset.badan).mood(pilih.dataset.hati).hop();
        });` },
  ],
  attrs: [['data-pages, data-page', '`1`', 'Jumlah halaman dan halaman sekarang.'], ['data-siblings', '`1`', 'Jumlah nomor di kiri dan kanan halaman aktif.'], ['data-labels', '`true`', 'Teks Sebelumnya dan Berikutnya.'], ['data-href', '–', 'Pola alamat, `{page}` diganti nomor.']],
  methods: [["Raut.pagination('#hal').page = 4", 'Berpindah tanpa memicu event.'], ['.update({ pages: 30 })', 'Mengubah opsi lalu menggambar ulang.']],
  events: [['rt:change', 'Halaman berganti oleh pengguna.', 'page, from']],
});

/* ── Stepper ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'stepper', name: 'Stepper', group: 'Navigasi', icon: 'steps', short: 'langkah dengan validasi', keywords: 'wizard langkah onboarding checkout',
  shape: 'bintang', mood: 'girang', lead: 'Formulir panjang dipotong kecil-kecil biar nggak eneg. Isian di tiap langkah dicek dulu sebelum boleh lanjut.',
  css: ['stepper'], js: ['stepper'],
  examples: [
    { id: 'formulir', title: 'Formulir bertahap', text: 'Isi nama warungnya dulu baru bisa lanjut. Langkah yang sudah lewat bisa diklik buat balik.', align: 'fill',
      html: `
        <form class="rt-card rt-card--pad" data-rt="form" onsubmit="return false" style="max-width: 560px; margin-inline: auto">
          <div class="rt-steps" data-rt="stepper" id="langkah">
            <ol class="rt-steps__list">
              <li class="rt-steps__item"><button class="rt-steps__node" type="button" aria-label="Toko"></button><span class="rt-steps__label">Toko</span></li>
              <li class="rt-steps__item"><button class="rt-steps__node" type="button" aria-label="Pengiriman"></button><span class="rt-steps__label">Pengiriman</span></li>
              <li class="rt-steps__item"><button class="rt-steps__node" type="button" aria-label="Selesai"></button><span class="rt-steps__label">Periksa</span></li>
            </ol>
            <section class="rt-steps__panel">
              <div class="rt-field"><label class="rt-label" for="s-toko">Nama warung</label><input class="rt-input" id="s-toko" required placeholder="Warung Kenyal"></div>
            </section>
            <section class="rt-steps__panel">
              <fieldset class="rt-choices">
                <legend class="rt-label" style="margin-bottom: 8px">Kurir</legend>
                <label class="rt-choice"><input class="rt-radio" type="radio" name="kurir" value="reguler" checked><span class="rt-choice__text">Reguler<small>2–4 hari</small></span></label>
                <label class="rt-choice"><input class="rt-radio" type="radio" name="kurir" value="kilat"><span class="rt-choice__text">Kilat<small>Hari yang sama</small></span></label>
              </fieldset>
            </section>
            <section class="rt-steps__panel"><p class="rt-h3">Semua siap!</p><p class="rt-muted">Tinggal buka, terus tunggu yang antre.</p></section>
            <div class="rt-steps__foot">
              <button class="rt-btn" type="button" data-step="back">Kembali</button>
              <button class="rt-btn rt-btn--solid" type="button" data-step="next" data-done="Buka warung">Lanjut</button>
            </div>
          </div>
        </form>`,
      js: `
        document.querySelector('#langkah').addEventListener('rt:finish', (e) => {
          e.detail.waitUntil(new Promise((ok) => setTimeout(ok, 900)));
          Raut.burst('#langkah');
          Raut.toast.success('Warung resmi buka');
        });` },
    { id: 'tegak', title: 'Tegak, tanpa JavaScript', text: 'Cuma mau nunjukin posisi? Tulis `data-state` sendiri: `done`, `now`, `wait`, atau `error`.', align: 'fill',
      html: `
        <div class="rt-steps rt-steps--vertical" style="max-width: 360px; margin-inline: auto">
          <ol class="rt-steps__list">
            <li class="rt-steps__item" data-state="done"><span class="rt-steps__node"></span><span class="rt-steps__label">Pesanan diterima<small>24 Des, 09.12</small></span></li>
            <li class="rt-steps__item" data-state="done"><span class="rt-steps__node"></span><span class="rt-steps__label">Lagi dimasak<small>24 Des, 13.40</small></span></li>
            <li class="rt-steps__item" data-state="now" aria-current="step"><span class="rt-steps__node"></span><span class="rt-steps__label">Jeli didinginkan<small>Sampai besok pagi</small></span></li>
            <li class="rt-steps__item" data-state="wait"><span class="rt-steps__node"></span><span class="rt-steps__label">Dikirim</span></li>
          </ol>
        </div>` },
  ],
  attrs: [['data-step', '`1`', 'Langkah yang terbuka pertama kali.'], ['data-linear', '`true`', '`false` membolehkan melompat ke langkah mana pun.'], ['data-focus', '`true`', 'Memindahkan fokus ke panel yang baru dibuka.'], ['data-step="back|next"', '–', 'Pada tombol.'], ['data-done', '–', 'Teks tombol lanjut di langkah terakhir.'], ['data-step="count"', '–', 'Elemen yang diisi `Langkah 2 dari 3`.']],
  methods: [["Raut.stepper('#langkah').step = 2", 'Berpindah langkah.'], ['.reset()', 'Kembali ke awal.']],
  events: [['rt:beforechange', 'Sebelum maju. Bisa dibatalkan, atau ditunda dengan `waitUntil(janji)`.', 'from, to, waitUntil'], ['rt:change', 'Setelah pindah.', 'step, from'], ['rt:finish', 'Tombol di langkah terakhir ditekan.', 'waitUntil'], ['rt:done', 'Janji dari `rt:finish` selesai.', '–']],
});
})();
