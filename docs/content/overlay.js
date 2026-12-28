(() => {
const { i, av, img, wajah, muka } = DOCS;
const X = `<button class="rt-dialog__close" type="button" data-rt-close aria-label="Tutup">${i('x')}</button>`;
/* Versi terbuka untuk overlay yang baru dirakit JavaScript waktu dipencet */
const yakin = ({ title, text, mood, shape = 'bunga', tone = 'accent', yes, match, ketik = '' }) => `
  <div class="rt-dialog rt-dialog--sm" open>
    <div class="rt-dialog__head"><i class="rt-face rt-face--flat rt-tone-${tone}" data-rt="face" data-mood="${mood}" data-shape="${shape}"></i><div><h2 class="rt-dialog__title">${title}</h2><p class="rt-dialog__desc">${text}</p></div></div>
    <div class="rt-dialog__body">${match ? `<div class="rt-field"><span class="rt-label">Ketik <code class="rt-inline">${match}</code> untuk melanjutkan</span><input class="rt-input" type="text" value="${ketik}"></div>` : ''}</div>
    <div class="rt-dialog__foot"><button class="rt-btn" type="button">Batal</button><button class="rt-btn rt-btn--solid rt-tone-${tone}" type="button">${yes}</button></div>
  </div>`;

/* ── Dialog ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'dialog', name: 'Dialog', group: 'Overlay', icon: 'app-window', short: 'modal, konfirmasi, layar penuh', keywords: 'modal popup konfirmasi alert confirm',
  lead: 'Loncat keluar dari tombol yang memanggilnya, terus balik ke situ lagi. Dalamnya `<dialog>` bawaan browser, jadi fokus dan Esc sudah beres.',
  css: ['overlay'], js: ['overlay'],
  examples: [
    { id: 'dasar', title: 'Dasar', text: 'Pemicunya cukup `data-rt-open="#id"`. Tombol mana yang dipencet bisa dibaca di event `rt:close`. Batal sengaja `type="button"`, biar Enter tetap berarti kirim.', peek: { of: '#undang', zoom: 0.86, tilt: -2.5 },
      html: `
        <button class="rt-btn rt-btn--solid" type="button" data-rt-open="#undang">${i('user-plus')} Ajak teman</button>

        <dialog class="rt-dialog" id="undang">
          <form method="dialog">
            <div class="rt-dialog__head">
              <div><h2 class="rt-dialog__title">Ajak temanmu</h2><p class="rt-dialog__desc">Mereka dapat tautan masuk lewat email.</p></div>
              ${X}
            </div>
            <div class="rt-dialog__body rt-stack">
              <div class="rt-field"><label class="rt-label" for="u-email">Email</label><input class="rt-input" id="u-email" type="email" placeholder="nama@contoh.id"></div>
              <div class="rt-field"><label class="rt-label" for="u-peran">Peran</label><select class="rt-input" id="u-peran"><option>Kasir</option><option>Juru masak</option><option>Admin</option></select></div>
            </div>
            <div class="rt-dialog__foot"><button class="rt-btn" type="button" value="batal" data-rt-close>Batal</button><button class="rt-btn rt-btn--solid" type="submit" value="kirim">Kirim undangan</button></div>
          </form>
        </dialog>`,
      js: `
        document.querySelector('#undang').addEventListener('rt:close', (e) => {
          if (e.detail.value === 'kirim') Raut.toast.success('Undangan dikirim');
        });` },
    { id: 'konfirmasi', title: 'Konfirmasi dari JavaScript', text: '`Raut.confirm()` balikin Promise. Mukanya ikut `tone`, atau pilih sendiri lewat `mood`. Buat yang nggak bisa dibatalkan, isi `match` supaya orangnya ngetik kata kunci: makin dekat ke kata kuncinya, makin panik mukanya.',
      peek: [
        { by: '#hapus-toko', tilt: 2, html: yakin({ title: 'Hapus Warung Kenyal?', text: 'Pesanan, faktur, dan stoknya ikut terhapus untuk selamanya.', mood: 'sedih', shape: 'tetes', tone: 'danger', yes: 'Hapus toko', match: 'warung-kenyal', ketik: 'warung-ke' }) },
        { by: '#arsip', tilt: -2, html: yakin({ title: 'Arsipkan 12 pesanan?', text: 'Tetap bisa dicari dan dibalikin kapan aja.', mood: 'mikir', yes: 'Arsipkan' }) },
      ],
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn" type="button" id="arsip">Arsipkan pesanan</button>
          <button class="rt-btn rt-btn--soft rt-tone-danger" type="button" id="hapus-toko">Hapus toko</button>
        </div>`,
      js: `
        document.querySelector('#arsip').addEventListener('click', async () => {
          const ya = await Raut.confirm({
            title: 'Arsipkan 12 pesanan?',
            text: 'Tetap bisa dicari dan dibalikin kapan aja.',
            mood: 'mikir',
            confirm: 'Arsipkan',
          });
          if (ya) Raut.toast('12 pesanan diarsipkan');
        });

        document.querySelector('#hapus-toko').addEventListener('click', async () => {
          const ya = await Raut.confirm({
            title: 'Hapus Warung Kenyal?',
            text: 'Pesanan, faktur, dan stoknya ikut terhapus untuk selamanya.',
            confirm: 'Hapus toko', tone: 'danger', mood: 'sedih', match: 'warung-kenyal',
          });
          if (ya) Raut.toast.danger('Toko dihapus');
        });` },
    { id: 'atribut', title: 'Konfirmasi tanpa JavaScript', text: 'Tempel `data-rt-confirm` di tombol atau tautan mana pun. Klik aslinya baru diteruskan setelah disetujui.',
      peek: { by: '[data-rt-confirm]', tilt: -2, html: yakin({ title: 'Keluar dari semua perangkat?', text: 'Kamu perlu masuk lagi di setiap perangkat.', mood: 'senang', yes: 'Keluar' }) },
      html: `
        <button class="rt-btn" type="button"
          data-rt-confirm="Keluar dari semua perangkat?|Kamu perlu masuk lagi di setiap perangkat."
          data-rt-confirm-yes="Keluar"
          data-rt-toast="Semua sesi diakhiri">
          Keluar dari semua perangkat
        </button>` },
    { id: 'panjang', title: 'Isi panjang', text: 'Kepala dan kakinya diam, cuma isinya yang bergulir.', peek: { of: '#catatan-rilis', zoom: 0.8, tilt: 1.5, style: { '--rt-dialog-h': '560px' } },
      html: `
        <button class="rt-btn" type="button" data-rt-open="#catatan-rilis">Yang baru di versi 2.4</button>

        <dialog class="rt-dialog" id="catatan-rilis">
          <div class="rt-dialog__head"><h2 class="rt-dialog__title">Yang baru di versi 2.4</h2>${X}</div>
          <div class="rt-dialog__body rt-stack">
            <img src="${img('siang')}" alt="" style="width: 100%; aspect-ratio: 2; object-fit: cover; border-radius: var(--rt-r-lg)">
            <div><h3 class="rt-h4">Suhu panci, langsung</h3><p class="rt-muted">Suhunya kebaca tiap detik dan bisa dibandingkan dengan panci terbaikmu. Melenceng lebih dari tiga derajat, mukanya langsung kaget.</p></div>
            <div><h3 class="rt-h4">Label siap cetak</h3><p class="rt-muted">Nama rasa, tanggal masak, dan kode QR kesusun sendiri, buat printer termal 58 mm maupun 80 mm.</p></div>
            <div><h3 class="rt-h4">Stok per dus</h3><p class="rt-muted">Tiap dus punya cerita: kapan datang, siapa yang nerima, dan sudah masuk ke panci mana aja.</p></div>
            <div><h3 class="rt-h4">Perbaikan kecil</h3><p class="rt-muted">Cari pelanggan nggak perlu kode negara lagi. Faktur grosir ingat termin terakhir. Ekspor CSV berhenti memotong nol di depan.</p></div>
          </div>
          <div class="rt-dialog__foot"><button class="rt-btn rt-btn--solid" type="button" data-rt-close>Oke, siap</button></div>
        </dialog>` },
    { id: 'ukuran', title: 'Ukuran', text: 'Sentuh tombolnya buat bandingin, pencet buat buka aslinya.', peek: [{ of: '#dlg-lg', zoom: 0.62 }, { of: '#dlg-sm', zoom: 0.62 }, { of: '#dlg-full', zoom: 0.62, style: { '--rt-dialog-w': 'none', '--rt-dialog-h': '500px' } }],
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn" type="button" data-rt-open="#dlg-sm">Kecil</button>
          <button class="rt-btn" type="button" data-rt-open="#dlg-lg">Besar</button>
          <button class="rt-btn" type="button" data-rt-open="#dlg-full">Layar penuh</button>
        </div>

        <dialog class="rt-dialog rt-dialog--sm" id="dlg-sm">
          <div class="rt-dialog__head"><h2 class="rt-dialog__title">390 px</h2>${X}</div>
          <div class="rt-dialog__body"><p class="rt-muted">Buat satu pertanyaan atau satu isian.</p></div>
          <div class="rt-dialog__foot"><button class="rt-btn" type="button" data-rt-close>Tutup</button></div>
        </dialog>
        <dialog class="rt-dialog rt-dialog--lg" id="dlg-lg">
          <div class="rt-dialog__head"><h2 class="rt-dialog__title">700 px</h2>${X}</div>
          <div class="rt-dialog__body"><p class="rt-muted">Buat formulir dua kolom atau pratinjau.</p></div>
          <div class="rt-dialog__foot"><button class="rt-btn" type="button" data-rt-close>Tutup</button></div>
        </dialog>
        <dialog class="rt-dialog rt-dialog--full" id="dlg-full">
          <div class="rt-dialog__head"><h2 class="rt-dialog__title">Layar penuh</h2>${X}</div>
          <div class="rt-dialog__body"><p class="rt-muted">Buat editor dan pratinjau cetak.</p></div>
        </dialog>` },
  ],
  classes: [['rt-dialog', 'Pada `<dialog>`. Isinya `__head`, `__body`, `__foot`.'], ['rt-dialog--sm --lg --xl --full', '390, 700, 980 px, atau layar penuh. Bawaan 480 px.'], ['rt-dialog__title __desc __close', 'Judul, keterangan, dan tombol silang.'], ['rt-dialog__foot--stack', 'Isi kaki disusun ke bawah selebar panel, misalnya total lalu tombol besar.']],
  attrs: [['data-rt-open="#id"', '–', 'Pada pemicu.'], ['data-rt-close', '–', 'Pada tombol di dalamnya, atau `data-rt-close="#id"` dari luar.'], ['data-static', '–', 'Klik di luar tidak menutup dialog.'], ['data-rt-confirm', '–', '`Judul|keterangan`. Teks tombol di `data-rt-confirm-yes`, nada di `data-rt-confirm-tone`.']],
  methods: [["Raut.open('#undang'), Raut.close('#undang')", 'Membuka dan menutup.'], ['Raut.confirm({ title, text, confirm, cancel, tone, mood, icon, match })', 'Promise berisi `true` atau `false`. `icon` mengganti mukanya dengan ikon.']],
  events: [['rt:beforeopen', 'Sebelum dibuka. Bisa dibatalkan.', 'trigger'], ['rt:open', 'Setelah dibuka.', 'trigger'], ['rt:close', 'Setelah ditutup.', 'value']],
  vars: [['--rt-dialog-w', 'Lebar maksimum.']],
  keys: [['Esc', 'Menutup.'], ['Tab', 'Berputar di dalam dialog.']],
});

/* ── Drawer ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'drawer', name: 'Drawer', group: 'Overlay', icon: 'sidebar-simple', short: 'laci samping, lembar bawah', keywords: 'laci sheet offcanvas bottom keranjang',
  lead: 'Gumpalan jeli yang nyembul dari tepi layar. Lembar bawahnya bisa ditarik turun buat ditutup.',
  css: ['overlay'], js: ['overlay'],
  examples: [
    { id: 'samping', title: 'Dari samping', peekAs: 'laci', peek: { of: '#keranjang', side: 'end' },
      html: `
        <button class="rt-btn rt-btn--solid" type="button" data-rt-open="#keranjang">${i('shopping-bag')} Keranjang <span class="rt-btn__count">3</span></button>

        <dialog class="rt-drawer" id="keranjang">
          <div class="rt-dialog__head"><h2 class="rt-dialog__title">Keranjang</h2>${X}</div>
          <div class="rt-dialog__body" style="padding-inline: 0">
            <ul class="rt-list">
              <li class="rt-list__item"><span class="rt-chip-icon" data-rasa="stroberi">${i('ice-cream')}</span><span class="rt-list__main"><b>Es Doger</b><small>2 gelas, ekstra tape</small></span><b class="rt-num">Rp 36.000</b></li>
              <li class="rt-list__item"><span class="rt-chip-icon" data-rasa="apel">${i('ice-cream')}</span><span class="rt-list__main"><b>Cendol Dawet</b><small>1 gelas, jeli kotak</small></span><b class="rt-num">Rp 18.000</b></li>
              <li class="rt-list__item"><span class="rt-chip-icon">${i('sticker')}</span><span class="rt-list__main"><b>Stiker Kenyal</b><small>Isi 6</small></span><b class="rt-num">Rp 12.000</b></li>
            </ul>
          </div>
          <div class="rt-dialog__foot">
            <div class="rt-row rt-row--between" style="padding-inline: 8px"><span class="rt-muted">Subtotal</span><b class="rt-num">Rp 66.000</b></div>
            <button class="rt-btn rt-btn--solid rt-btn--lg rt-btn--block" type="button" data-rt-close>Bayar</button>
          </div>
        </dialog>` },
    { id: 'arah', title: 'Dari kiri dan bawah', text: 'Tarik gagang lembar bawah buat nutup. Dilempar cepat juga ngerti.', peekAs: 'laci', peek: [{ of: '#lembar', side: 'bottom', style: { '--rt-drawer-w': '460px' } }, { of: '#laci-kiri', side: 'start', style: { '--rt-drawer-w': '250px' } }],
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn" type="button" data-rt-open="#laci-kiri">Dari kiri</button>
          <button class="rt-btn" type="button" data-rt-open="#lembar">Lembar bawah</button>
        </div>

        <dialog class="rt-drawer rt-drawer--start" id="laci-kiri">
          <div class="rt-dialog__head"><h2 class="rt-dialog__title">Menu</h2>${X}</div>
          <div class="rt-dialog__body">
            <a class="rt-sidebar__item" href="#/drawer/arah" data-rt-close>${i('house-simple')}<span>Ringkasan</span></a>
            <a class="rt-sidebar__item" href="#/drawer/arah" data-rt-close>${i('package')}<span>Pesanan</span></a>
            <a class="rt-sidebar__item" href="#/drawer/arah" data-rt-close>${i('warehouse')}<span>Gudang</span></a>
          </div>
        </dialog>

        <dialog class="rt-drawer rt-drawer--bottom" id="lembar">
          <button class="rt-drawer__grip" type="button" data-rt-close aria-label="Tarik ke bawah untuk menutup"></button>
          <div class="rt-dialog__head"><h2 class="rt-dialog__title">Saring pesanan</h2></div>
          <div class="rt-dialog__body rt-stack">
            <div class="rt-chips" role="group" aria-label="Status">
              <label class="rt-chip"><input type="checkbox" checked>Menunggu</label>
              <label class="rt-chip"><input type="checkbox" checked>Dimasak</label>
              <label class="rt-chip"><input type="checkbox">Dikirim</label>
              <label class="rt-chip"><input type="checkbox">Selesai</label>
            </div>
            <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Hanya pesanan grosir</span><input class="rt-switch" type="checkbox" role="switch"></label>
          </div>
          <div class="rt-dialog__foot"><button class="rt-btn rt-btn--solid rt-btn--lg rt-btn--block" type="button" data-rt-close>Tampilkan 18 pesanan</button></div>
        </dialog>` },
  ],
  classes: [['rt-drawer', 'Pada `<dialog>`. Dari sisi akhir, yaitu kanan untuk bahasa kiri ke kanan.'], ['rt-drawer--start --bottom', 'Dari sisi awal, atau dari bawah.'], ['rt-drawer__grip', 'Gagang untuk menarik lembar bawah.'], ['rt-dialog__foot--stack', 'Isi kaki disusun ke bawah selebar laci, misalnya total lalu tombol besar.']],
  vars: [['--rt-drawer-w', 'Lebar laci, bawaan `430px`. Lembar bawah `560px`.']],
  keys: [['Esc', 'Menutup.']],
});

/* ── Menu ──────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'menu', name: 'Menu', group: 'Overlay', icon: 'list', short: 'submenu, centang, klik kanan', keywords: 'dropdown context menu konteks submenu aksi',
  lead: 'Isinya masuk satu-satu, yang disorot langsung jadi jeli. Ada submenu, centang, klik kanan, dan balik arah sendiri kalau ruangnya habis.',
  css: ['overlay'], js: ['overlay'],
  examples: [
    { id: 'aksi', title: 'Aksi', text: 'Submenu ditulis tepat setelah butir pemicunya.', peekAs: 'pop', peek: { of: '#aksi-pesanan', siap: (el) => el.querySelector('[aria-haspopup]').setAttribute('aria-expanded', 'true') },
      html: `
        <button class="rt-btn" type="button" data-rt-open="#aksi-pesanan">Aksi ${i('caret-down')}</button>

        <div class="rt-pop rt-menu" id="aksi-pesanan" role="menu">
          <p class="rt-menu__label">KY-2081</p>
          <button class="rt-menu__item" type="button" role="menuitem">${i('pencil-simple')} Ubah <kbd class="rt-kbd">E</kbd></button>
          <button class="rt-menu__item" type="button" role="menuitem">${i('copy')} Gandakan <kbd class="rt-kbd">D</kbd></button>
          <button class="rt-menu__item" type="button" role="menuitem" aria-haspopup="menu">${i('share-network')} Bagikan</button>
          <div class="rt-pop rt-menu" role="menu">
            <button class="rt-menu__item" type="button" role="menuitem">${i('whatsapp-logo')} WhatsApp</button>
            <button class="rt-menu__item" type="button" role="menuitem">${i('envelope-simple')} Email</button>
            <button class="rt-menu__item" type="button" role="menuitem">${i('link-simple')} Salin tautan</button>
          </div>
          <hr class="rt-menu__sep">
          <button class="rt-menu__item rt-tone-danger" type="button" role="menuitem">${i('trash')} Batalkan pesanan</button>
        </div>`,
      js: `
        document.querySelector('#aksi-pesanan').addEventListener('rt:select', (e) => {
          Raut.toast(\`Dipilih: \${e.detail.value}\`);
        });` },
    { id: 'pilihan', title: 'Pilihan', text: 'Yang bercentang nggak nutup menu, jadi bisa atur beberapa hal sekaligus.', peekAs: 'pop', peek: { of: '#tampilan' },
      html: `
        <button class="rt-btn" type="button" data-rt-open="#tampilan">${i('sliders-horizontal')} Tampilan</button>

        <div class="rt-pop rt-menu" id="tampilan" role="menu">
          <p class="rt-menu__label">Kolom</p>
          <button class="rt-menu__item" type="button" role="menuitemcheckbox" aria-checked="true">Pelanggan</button>
          <button class="rt-menu__item" type="button" role="menuitemcheckbox" aria-checked="true">Total</button>
          <button class="rt-menu__item" type="button" role="menuitemcheckbox" aria-checked="false">Catatan</button>
          <hr class="rt-menu__sep">
          <div role="group" aria-label="Urutan">
            <p class="rt-menu__label">Urutkan</p>
            <button class="rt-menu__item" type="button" role="menuitemradio" aria-checked="true" data-keep>Terbaru</button>
            <button class="rt-menu__item" type="button" role="menuitemradio" aria-checked="false" data-keep>Total terbesar</button>
          </div>
        </div>` },
    { id: 'konteks', title: 'Klik kanan', text: '`data-rt-context` di area mana pun. Tombol menu di papan ketik juga bisa, dan di ponsel tinggal tekan lama.', align: 'fill',
      peekAs: 'bebas', peek: [{ of: '#konteks', style: { left: 'min(63%, 100% - 236px)', top: 'max(34%, min(64%, 34% + (560px - 100cqi)))' } }, { html: '<svg class="d-kursor" viewBox="0 0 32 32"><path d="M6 4.6c-.7-1.9.9-3.7 2.9-3.1l18.7 6.4c2.2.8 2.3 3.9.1 4.8l-7.4 2.9a2.6 2.6 0 0 0-1.5 1.5l-3 7.4c-.9 2.2-4 2.1-4.8-.1z" fill="#111" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/></svg>', style: { left: 'calc(min(63%, 100% - 236px) - 14px)', top: 'calc(max(34%, min(64%, 34% + (560px - 100cqi))) - 14px)', zIndex: 3 } }],
      html: `
        <div class="rt-empty rt-empty--drop" tabindex="0" data-rt-context="#konteks" style="user-select: none">
          <div class="rt-empty__art">${wajah('intip', 'bulat', 'anggur')}</div>
          <p class="rt-empty__title">Klik kanan di sini</p>
          <p class="rt-empty__text">Atau tekan lama di layar sentuh.</p>
        </div>

        <div class="rt-pop rt-menu" id="konteks" role="menu">
          <button class="rt-menu__item" type="button" role="menuitem">${i('arrow-square-out')} Buka di tab baru</button>
          <button class="rt-menu__item" type="button" role="menuitem">${i('push-pin')} Sematkan</button>
          <button class="rt-menu__item" type="button" role="menuitem">${i('download-simple')} Unduh</button>
          <hr class="rt-menu__sep">
          <button class="rt-menu__item" type="button" role="menuitem">${i('info')} Rincian</button>
        </div>` },
    { id: 'tanam', title: 'Ditanam di kartu', text: '`rt-pop--inline` selalu kelihatan dan nggak butuh pemicu. Disentuh kursor dia cuma menyala, jadi nggak merebut fokus dari yang lagi kamu ketik.',
      html: `
        <div class="rt-pop rt-menu rt-pop--inline" role="menu" aria-label="Akun" style="width: 268px">
          <div class="rt-menu__head">${muka('girang', 'jeruk')}<div><b>Sekar Ayunda</b><br><span class="rt-small rt-muted">Kepala dapur</span></div></div>
          <hr class="rt-menu__sep">
          <button class="rt-menu__item" type="button" role="menuitem">${i('user-circle')} Profil</button>
          <button class="rt-menu__item" type="button" role="menuitem">${i('receipt')} Tagihan <span class="rt-menu__end">2 baru</span></button>
          <button class="rt-menu__item" type="button" role="menuitem" aria-haspopup="menu">${i('storefront')} Ganti cabang</button>
          <div class="rt-pop rt-menu" role="menu">
            <button class="rt-menu__item" type="button" role="menuitemradio" aria-checked="true">Dago</button>
            <button class="rt-menu__item" type="button" role="menuitemradio" aria-checked="false">Braga</button>
            <button class="rt-menu__item" type="button" role="menuitemradio" aria-checked="false">Lembang</button>
          </div>
          <hr class="rt-menu__sep">
          <button class="rt-menu__item" type="button" role="menuitem">${i('sign-out')} Keluar</button>
        </div>` },
  ],
  classes: [['rt-pop rt-menu', 'Pada pembungkus menu.'], ['rt-pop--inline', 'Selalu terbuka dan ikut alur halaman, buat menu yang ditanam di kartu atau panel.'], ['rt-menu__item', 'Satu butir. Ikon di depan, `rt-kbd` atau `rt-menu__end` di belakang.'], ['rt-menu__label __sep __head', 'Judul kelompok, garis, dan kepala berisi avatar.']],
  attrs: [['data-placement', '`bottom-start`', '`top`, `bottom`, `start`, `end`, ditambah `-start` atau `-end`.'], ['data-offset', '`6`', 'Jarak dari pemicu dalam px.'], ['data-rt-context="#menu"', '–', 'Membuka menu dengan klik kanan, atau tekan lama di layar sentuh.'], ['data-value', 'teks butir', 'Nilai yang dikirim event.'], ['data-keep', '–', 'Menu tetap terbuka setelah butir ini dipilih.']],
  events: [['rt:select', 'Butir dipilih. `preventDefault()` membuat menu tetap terbuka.', 'item, value, checked, trigger'], ['rt:open, rt:close', 'Menu dibuka atau ditutup.', 'trigger']],
  keys: [['↑ ↓', 'Berpindah butir.'], ['→ ←', 'Membuka dan menutup submenu.'], ['A–Z', 'Melompat ke butir yang berawalan huruf itu.'], ['Enter', 'Memilih.'], ['Esc', 'Menutup.']],
});

/* ── Popover ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'popover', name: 'Popover', group: 'Overlay', icon: 'chat-circle-text', short: 'panel kecil, kartu hover', keywords: 'popover hover card panel tooltip isi',
  lead: 'Buat isi yang kebanyakan kalau di tooltip, kedikitan kalau di dialog. Nempel terus ke pemicunya.',
  css: ['overlay'], js: ['overlay'],
  examples: [
    { id: 'panel', title: 'Panel kecil', text: 'Halamannya tetap jalan. Klik di luar atau Esc buat nutup.', peekAs: 'pop', peek: { of: '#ukuran-panel' },
      html: `
        <button class="rt-btn" type="button" data-rt-open="#ukuran-panel">${i('ruler')} Ukuran gelas</button>

        <div class="rt-pop rt-popover" id="ukuran-panel" style="width: 268px">
          <p class="rt-popover__title">Ukuran gelas</p>
          <div class="rt-stack" style="--gap: 9px; margin-top: 12px">
            <div class="rt-row rt-row--between rt-row--nowrap"><label class="rt-small rt-muted" for="dim-l">Mulut</label><div class="rt-input rt-input--sm" style="width: 124px"><input id="dim-l" value="9,5"><span class="rt-input__affix">cm</span></div></div>
            <div class="rt-row rt-row--between rt-row--nowrap"><label class="rt-small rt-muted" for="dim-t">Tinggi</label><div class="rt-input rt-input--sm" style="width: 124px"><input id="dim-t" value="14"><span class="rt-input__affix">cm</span></div></div>
            <div class="rt-row rt-row--between rt-row--nowrap"><label class="rt-small rt-muted" for="dim-d">Dasar</label><div class="rt-input rt-input--sm" style="width: 124px"><input id="dim-d" value="6"><span class="rt-input__affix">cm</span></div></div>
          </div>
        </div>` },
    { id: 'kartu', title: 'Kartu waktu hover', text: 'Muncul setelah kursor diam sebentar, atau langsung waktu tautannya dapat fokus.', peekAs: 'pop', peek: { of: '#kartu-sekar' },
      html: `
        <p>Panci 214 dimasak <a class="rt-link" href="#/popover/kartu" data-rt-hover="#kartu-sekar">Sekar Ayunda</a> pagi ini.</p>

        <div class="rt-pop rt-popover" id="kartu-sekar" style="width: 280px">
          <div class="rt-row rt-row--between rt-row--top">${av('sekar', '', 'rt-avatar--lg')}<button class="rt-btn rt-btn--sm" type="button">Ikuti</button></div>
          <p class="rt-strong" style="margin-top: 10px">Sekar Ayunda</p>
          <p class="rt-small rt-muted">Kepala dapur. Percaya semua masalah bisa selesai pakai santan.</p>
          <p class="rt-row rt-small rt-muted" style="margin-top: 10px; --gap: 14px"><span><b class="rt-strong">1.284</b> panci</span><span><b class="rt-strong">9,8</b> skor kenyal</span></p>
        </div>` },
    { id: 'letak', title: 'Letak', text: 'Dua belas letak. Ruangnya nggak cukup? Dia pindah ke seberang dan geser sendiri biar tetap di layar.', pad: 'lg',
      peekAs: 'sekitar', peek: [{ of: '#ltk-a', side: 'top' }, { of: '#ltk-k', side: 'end' }, { of: '#ltk-b', side: 'bottom' }, { of: '#ltk-i', side: 'start' }],
      html: `
        <div class="rt-row rt-row--center rt-row--nowrap" style="--gap: 12px">
          <button class="rt-btn" type="button" data-rt-open="#ltk-i">Kiri</button>
          <div class="rt-stack" style="--gap: 12px; justify-items: center">
            <button class="rt-btn" type="button" data-rt-open="#ltk-a">Atas</button>
            <i class="rt-face" data-rt="face" data-shape="bulat" data-mood="intip" style="--rt-face: 84px"></i>
            <button class="rt-btn" type="button" data-rt-open="#ltk-b">Bawah</button>
          </div>
          <button class="rt-btn" type="button" data-rt-open="#ltk-k">Kanan</button>

          <div class="rt-pop rt-popover" id="ltk-a" data-placement="top" style="--rt-popover-w: max-content"><b>Dari atas</b></div>
          <div class="rt-pop rt-popover" id="ltk-k" data-placement="end" style="--rt-popover-w: max-content"><b>Dari kanan</b></div>
          <div class="rt-pop rt-popover" id="ltk-b" data-placement="bottom" style="--rt-popover-w: max-content"><b>Dari bawah</b></div>
          <div class="rt-pop rt-popover" id="ltk-i" data-placement="start" style="--rt-popover-w: max-content"><b>Dari kiri</b></div>
        </div>` },
  ],
  vars: [['--rt-popover-w', 'Lebar panel, bawaan `316px`. Boleh `max-content`.']],
  classes: [['rt-pop rt-popover', 'Pada pembungkus panel.'], ['rt-popover--flush', 'Tanpa jarak dalam.'], ['rt-popover__title', 'Judul.']],
  attrs: [['data-rt-open="#id"', '–', 'Dibuka dengan klik. `popovertarget="id"` bawaan browser juga dikenali.'], ['data-rt-hover="#id"', '–', 'Dibuka dengan hover atau fokus.'], ['data-placement', '`bottom-start`', 'Letak terhadap pemicu.'], ['data-offset', '`6`', 'Jarak dalam px.']],
  methods: [["Raut.open('#panel', { trigger, at: { x, y }, spec })", 'Membuka di samping elemen atau di koordinat tertentu.']],
  events: [['rt:open, rt:close', 'Dibuka atau ditutup.', 'trigger']],
});

/* ── Tooltip ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'tooltip', name: 'Tooltip', group: 'Overlay', icon: 'info', short: 'satu atribut, dengan pintasan', keywords: 'petunjuk keterangan hint',
  shape: 'awan', mood: 'intip', lead: 'Gelembung kola yang meletup dari satu atribut. Pindah ke tombol sebelahnya, yang berikutnya muncul tanpa jeda.',
  css: ['overlay'], js: ['overlay'],
  examples: [
    { id: 'dasar', title: 'Dasar', text: 'Tambah `data-rt-tip-keys` buat nunjukin pintasannya. `mod` jadi ⌘ di Mac dan Ctrl di tempat lain.', pad: 'lg', peekAs: 'sekitar', peek: { by: '[data-rt-tip="Miring"]', side: 'top', html: '<div class="rt-tip"><span>Miring</span><kbd>Ctrl</kbd><kbd>I</kbd></div>' },
      html: `
        <div class="rt-card" style="flex-direction: row; gap: 4px; padding: 9px 10px 13px; border-radius: 26px">
          <button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" aria-label="Tebal" data-rt-tip="Tebal" data-rt-tip-keys="mod B">${i('text-b')}</button>
          <button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" aria-label="Miring" data-rt-tip="Miring" data-rt-tip-keys="mod I">${i('text-italic')}</button>
          <button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" aria-label="Garis bawah" data-rt-tip="Garis bawah" data-rt-tip-keys="mod U">${i('text-underline')}</button>
          <button class="rt-btn rt-btn--ghost rt-btn--icon" type="button" aria-label="Tautan" data-rt-tip="Sisipkan tautan" data-rt-tip-keys="mod K">${i('link-simple')}</button>
        </div>` },
    { id: 'sisi', title: 'Sisi', text: 'Kalau mentok ke tepi layar, dia pindah ke seberangnya.', pad: 'lg',
      peekAs: 'sekitar', peek: [['Di atas', 'top'], ['Di kanan', 'end'], ['Di bawah', 'bottom'], ['Di kiri', 'start']].map(([teks, side]) => ({ by: `[data-rt-tip="${teks}"]`, side, html: `<div class="rt-tip"><span>${teks}</span></div>` })),
      html: `
        <div class="rt-row rt-row--center rt-row--nowrap" style="--gap: 12px">
          <button class="rt-btn" type="button" data-rt-tip="Di kiri" data-rt-tip-side="start">Kiri</button>
          <div class="rt-stack" style="--gap: 12px; justify-items: center">
            <button class="rt-btn" type="button" data-rt-tip="Di atas">Atas</button>
            <i class="rt-face" data-rt="face" data-shape="awan" data-mood="intip" style="--rt-face: 84px"></i>
            <button class="rt-btn" type="button" data-rt-tip="Di bawah" data-rt-tip-side="bottom">Bawah</button>
          </div>
          <button class="rt-btn" type="button" data-rt-tip="Di kanan" data-rt-tip-side="end">Kanan</button>
        </div>` },
  ],
  attrs: [['data-rt-tip', '–', 'Teks tooltip.'], ['data-rt-tip-keys', '–', 'Pintasan, dipisah spasi: `mod shift P`.'], ['data-rt-tip-side', '`top`', '`top`, `bottom`, `start`, `end`.']],
  keys: [['Tab', 'Tooltip muncul saat elemennya mendapat fokus.'], ['Esc', 'Menyembunyikan tooltip.']],
});

/* ── Command ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'command', name: 'Command', group: 'Overlay', icon: 'command', short: 'pencarian cepat, bertingkat', keywords: 'command palette palet perintah spotlight pencarian ctrl k',
  shape: 'bintang', mood: 'keren', lead: 'Semua halaman dan aksi di satu kotak pencarian. Situs ini juga pakai, coba tekan Ctrl K.',
  css: ['command'], js: ['command'],
  examples: [
    { id: 'palet', title: 'Palet bertingkat', text: 'Butir yang punya `items` membuka tingkat baru. Backspace di kotak kosong buat naik lagi.', peek: { of: '#palet', live: (el) => el.querySelector('#palet'), zoom: 0.78, tilt: -1.5 },
      html: `
        <button class="rt-btn" type="button" data-rt-open="#palet">${i('command')} Buka palet <span class="rt-keys"><kbd class="rt-kbd">Ctrl</kbd><kbd class="rt-kbd">J</kbd></span></button>
        <dialog id="palet" aria-label="Palet perintah"></dialog>`,
      js: `
        const kabar = (x) => Raut.toast(\`Menjalankan: \${x.text}\`);

        Raut.command('#palet', {
          hotkey: 'mod+j',
          placeholder: 'Ketik perintah atau cari',
          items: [
            { group: 'Buat', items: [
              { text: 'Pesanan baru', icon: 'plus', keys: 'N', run: kabar },
              { text: 'Jadwal masak', icon: 'fire', keys: 'S', run: kabar },
              { text: 'Undang rekan', icon: 'user-plus', keywords: 'anggota tim', run: kabar },
            ] },
            { group: 'Buka', items: [
              { text: 'Gudang Bandung', icon: 'warehouse', note: '1.240 gelas', run: kabar },
              { text: 'Laporan Desember', icon: 'chart-line-up', run: kabar },
            ] },
            { group: 'Pengaturan', items: [
              { text: 'Ubah status toko', icon: 'storefront', items: [
                { text: 'Buka', icon: 'check-circle', run: kabar },
                { text: 'Istirahat', icon: 'pause', run: kabar },
                { text: 'Tutup', icon: 'x-circle', run: kabar },
              ] },
              { text: 'Keluar', icon: 'sign-out', tone: 'danger', run: kabar },
            ] },
          ],
        });` },
    { id: 'server', title: 'Hasil dari server', text: '`source` dipanggil setelah orangnya berhenti ngetik. Jawaban telat dari ketikan lama diabaikan.',
      peek: { of: '#cari-pelanggan', zoom: 0.78, tilt: 1.5, live: (el) => {
        const c = Raut.get(el.querySelector('#cari-pelanggan'), 'command'), kata = 'an';
        c.input.value = kata; c.remote = ['Raka Pradipta', 'Bima Santoso', 'Galih Wicaksono', 'Tari Handayani', 'Intan Permatasari'].filter((n) => n.toLowerCase().includes(kata)).map((n) => ({ group: 'Pelanggan', text: n, icon: 'user' })); c.render();
        const salinan = c.el.cloneNode(true); salinan.querySelector('input').setAttribute('value', kata); c.reset(); return salinan;
      } },
      html: `
        <button class="rt-btn" type="button" data-rt-open="#cari-pelanggan">${i('users')} Cari pelanggan</button>
        <dialog id="cari-pelanggan" aria-label="Cari pelanggan"></dialog>`,
      js: `
        const orang = ['Raka Pradipta', 'Sekar Ayunda', 'Bima Santoso', 'Nadia Prameswari', 'Galih Wicaksono', 'Tari Handayani', 'Yusuf Maulana', 'Intan Permatasari'];

        Raut.command('#cari-pelanggan', {
          hotkey: false,
          placeholder: 'Nama pelanggan',
          source: async (kata) => {
            await new Promise((ok) => setTimeout(ok, 350)); // ganti dengan fetch
            return orang.filter((n) => n.toLowerCase().includes(kata.toLowerCase()))
              .map((n) => ({ group: 'Pelanggan', text: n, icon: 'user', run: () => Raut.toast(n) }));
          },
        });` },
  ],
  attrs: [['data-rt="command"', '–', 'Pada `<dialog>`. Butirnya bisa ditulis sebagai JSON di dalam `<script type="application/json">`.'], ['data-hotkey', '`mod+k`', 'Pintasan global, atau `false`.'], ['data-placeholder', '–', 'Teks kotak cari.'], ['data-limit', '`60`', 'Banyaknya hasil yang digambar.']],
  methods: [['Raut.command(el, { items })', 'Butir: `text`, `note`, `icon`, `keys`, `keywords`, `href`, `run`, `items`, `tone`, `hidden`, `keep`, `value`.'], ['Raut.command(el, { source })', '`async (kata) => butir[]`.']],
  events: [['rt:select', 'Butir dijalankan. Bisa dibatalkan.', 'item, value'], ['rt:highlight', 'Butir aktif berganti.', 'item']],
  keys: [['↑ ↓', 'Berpindah.'], ['Enter', 'Menjalankan. Dengan Ctrl, tautan dibuka di tab baru.'], ['Backspace', 'Naik satu tingkat.'], ['Esc', 'Mengosongkan, lalu menutup.']],
});
})();
