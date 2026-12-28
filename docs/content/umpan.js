(() => {
const { i, av, wajah, muka } = DOCS;
/* Toast diam untuk panggung contoh */
const toastDiam = ([tone, mood, title, text = '', tombol = '']) => `
    <div class="rt-toast rt-tone-${tone}">
      <span class="rt-toast__icon">${mood === '…' ? '<span class="rt-loader rt-loader--bounce"></span>' : mood.startsWith('i:') ? `<span class="rt-chip-icon">${i(mood.slice(2))}</span>` : muka(mood)}</span>
      <div class="rt-toast__title">${title}</div>${text ? `<div class="rt-toast__text">${text}</div>` : ''}${tombol ? `<div class="rt-toast__actions"><button class="rt-btn rt-btn--xs" type="button">${tombol}</button></div>` : ''}
      ${mood === '…' ? '' : `<button class="rt-toast__x" type="button">${i('x')}</button>`}
    </div>`;
const toasts = (...daftar) => `<div class="d-toasts">${daftar.map(toastDiam).join('')}</div>`;

/* ── Toast ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'toast', name: 'Toast', group: 'Umpan balik', icon: 'bell-ringing', short: 'bertumpuk, janji, bisa digeser', keywords: 'notifikasi snackbar pesan sementara',
  lead: 'Jatuh dari langit, penyet, terus membal. Mukanya ngikutin kabarnya. Sentuh tumpukannya buat ngembangin, geser buat nyingkirin.',
  css: ['feedback'], js: ['toast'],
  examples: [
    { id: 'nada', title: 'Nada', text: 'Pencet beberapa kali buat lihat tumpukannya. Hitungan waktunya berhenti selama kursor di atasnya.',
      peekAs: 'toast', peek: { by: '[data-nada="success"]', html: toasts(['success', 'girang', 'Uangnya masuk!', 'Rp 1.180.000 dari Es Pagi.'], ['warning', 'mikir', 'Stok Blau tinggal 14 gelas', 'Cukup untuk sekitar empat hari.'], ['danger', 'kaget', 'Printer tidak menjawab', 'Cek kabelnya, atau matiin terus nyalain lagi.']) },
      html: `
        <div class="rt-row rt-row--center" id="nada-toast">
          <button class="rt-btn" type="button" data-nada="toast">Biasa</button>
          <button class="rt-btn" type="button" data-nada="success">Berhasil</button>
          <button class="rt-btn" type="button" data-nada="warning">Peringatan</button>
          <button class="rt-btn" type="button" data-nada="danger">Gagal</button>
        </div>`,
      js: `
        const pesan = {
          toast: () => Raut.toast('Panci 214 mulai mendidih'),
          success: () => Raut.toast.success({ title: 'Uangnya masuk!', text: 'Rp 1.180.000 dari Es Pagi.' }),
          warning: () => Raut.toast.warning({ title: 'Stok Blau tinggal 14 gelas', text: 'Cukup untuk sekitar empat hari.' }),
          danger: () => Raut.toast.danger({ title: 'Printer tidak menjawab', text: 'Cek kabelnya, atau matiin terus nyalain lagi.' }),
        };
        document.querySelector('#nada-toast').addEventListener('click', (e) => pesan[e.target.dataset.nada]?.());` },
    { id: 'aksi', title: 'Dengan tombol', text: 'Pas buat urungkan, jadi nggak perlu nanya "yakin?" terus-terusan.',
      peekAs: 'toast', peek: { by: '#arsipkan', html: toasts(['accent', 'i:trash', 'Draf dibuang', '', 'Urungkan']) },
      html: `
        <button class="rt-btn" type="button" id="arsipkan">${i('trash')} Buang draf</button>`,
      js: `
        document.querySelector('#arsipkan').addEventListener('click', () => {
          Raut.toast({
            title: 'Draf dibuang', icon: 'trash', duration: 8000,
            action: { text: 'Urungkan', run: () => Raut.toast.success('Draf dikembalikan') },
          });
        });` },
    { id: 'janji', title: 'Ngikutin Promise', text: 'Satu toast yang berubah dari nunggu jadi berhasil, atau gagal.',
      peekAs: 'toast', peek: [
        { by: '#janji-ok', html: toasts(['accent', '…', 'Menyinkronkan stok…'], ['success', 'girang', 'Stok sudah sinkron', '42 barang diperbarui.']) },
        { by: '#janji-gagal', html: toasts(['accent', '…', 'Menyinkronkan stok…'], ['danger', 'sedih', 'Stok gagal disinkronkan', 'Waktu habis']) },
      ],
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn" type="button" id="janji-ok">Sinkronkan stok</button>
          <button class="rt-btn" type="button" id="janji-gagal">Sinkronkan, lalu gagal</button>
        </div>`,
      js: `
        const kerja = (berhasil) => new Promise((ok, gagal) => setTimeout(() => (berhasil ? ok({ jumlah: 42 }) : gagal(new Error('Waktu habis'))), 1800));
        const teks = {
          loading: 'Menyinkronkan stok…',
          success: (hasil) => ({ title: 'Stok sudah sinkron', text: \`\${hasil.jumlah} barang diperbarui.\` }),
          error: (galat) => ({ title: 'Stok gagal disinkronkan', text: galat.message }),
        };
        document.querySelector('#janji-ok').addEventListener('click', () => Raut.toast.promise(kerja(true), teks));
        document.querySelector('#janji-gagal').addEventListener('click', () => Raut.toast.promise(kerja(false), teks).catch(() => {}));` },
    { id: 'posisi', title: 'Posisi', text: 'Diatur sekali untuk seluruh halaman.',
      peekAs: 'toast', peek: { html: `<div class="d-layarmini" data-pos="bottom-end"><i></i><i></i><i></i>${toastDiam(['accent', 'senang', 'Di sini'])}</div>`, siap: (el, into) => into.addEventListener('change', (e) => { el.dataset.pos = e.target.value; }) },
      html: `
        <div class="rt-stack" role="radiogroup" id="posisi" aria-label="Posisi toast" style="--gap: 12px">
          <label class="rt-choice"><input class="rt-radio" type="radio" name="pos" value="top-center"> Atas tengah</label>
          <label class="rt-choice"><input class="rt-radio" type="radio" name="pos" value="bottom-center"> Bawah tengah</label>
          <label class="rt-choice"><input class="rt-radio" type="radio" name="pos" value="bottom-end" checked> Bawah kanan</label>
        </div>`,
      js: `
        document.querySelector('#posisi').addEventListener('change', (e) => {
          Raut.toast.clear();
          Raut.toast.config({ position: e.target.value });
          Raut.toast('Toast sekarang muncul di sini');
        });` },
  ],
  methods: [['Raut.toast(teks | opsi)', 'Opsi: `title`, `text`, `tone`, `mood`, `icon`, `face`, `action: { text, run }`, `duration`, `dismissible`. `face: false` memakai ikon, bukan muka. Mengembalikan `{ update, dismiss }`.'], ['Raut.toast.success(…)', 'Juga `danger`, `warning`, `info`.'], ['Raut.toast.promise(janji, { loading, success, error })', 'Teks boleh berupa fungsi yang menerima hasil atau galatnya.'], ['Raut.toast.config({ position, duration, visible })', '`top` atau `bottom`, ditambah `-start`, `-center`, atau `-end`. Tanpa tambahan berarti di tengah.'], ['Raut.toast.clear()', 'Menutup semuanya.']],
  attrs: [['data-rt-toast', '–', 'Pada tombol: teks, atau JSON berisi opsi.']],
  keys: [['Esc', 'Menutup toast yang sedang mendapat fokus.']],
});

/* ── Alert ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'alert', name: 'Alert', group: 'Umpan balik', icon: 'warning-circle', short: 'timbul, lembut, solid, spanduk', keywords: 'peringatan pesan banner info',
  shape: 'awan', mood: 'kaget', lead: 'Kabar yang nggak mau pergi sampai masalahnya beres atau orangnya nutup sendiri.',
  css: ['feedback'], js: ['misc'],
  examples: [
    { id: 'varian', title: 'Varian', text: 'Anak pertamanya boleh muka, boleh ikon.', align: 'fill',
      html: `
        <div class="rt-stack" style="--gap: 12px; max-width: 620px; margin-inline: auto">
          <div class="rt-alert rt-tone-success" role="status">
            ${muka('girang')}
            <p class="rt-alert__title">Pembayaran diterima</p>
            <p class="rt-alert__text">Faktur INV-2081 sudah dikirim ke raka@warung.id.</p>
            <button class="rt-alert__x" type="button" data-rt-dismiss aria-label="Tutup">${i('x')}</button>
          </div>
          <div class="rt-alert rt-alert--soft rt-tone-warning" role="status">
            ${muka('mikir')}
            <p class="rt-alert__title">Kartumu kedaluwarsa tiga hari lagi</p>
            <p class="rt-alert__text">Perbarui sebelum 30 Desember biar langganannya nggak putus.</p>
            <div class="rt-alert__actions"><button class="rt-btn rt-btn--sm" type="button">Perbarui kartu</button></div>
          </div>
          <div class="rt-alert rt-alert--solid rt-tone-danger" role="alert">
            ${muka('kaget')}
            <p class="rt-alert__title">Panci 214 kepanasan</p>
            <p class="rt-alert__text">Kompornya sudah dimatikan otomatis.</p>
          </div>
        </div>` },
    { id: 'spanduk', title: 'Spanduk', text: 'Selebar halaman, buat pengumuman penting.', pad: 'none', plain: true, align: 'fill',
      html: `
        <div class="rt-alert rt-alert--solid rt-alert--banner rt-tone-accent">
          ${i('megaphone')}
          <p class="rt-alert__title">Dapur libur 1 Januari. Pesanan jalan lagi tanggal 2.</p>
          <button class="rt-alert__x" type="button" data-rt-dismiss aria-label="Tutup">${i('x')}</button>
        </div>` },
    { id: 'baris', title: 'Sebaris', text: 'Tanpa kotak, buat di dalam kartu dan formulir.',
      html: `
        <div class="rt-alert rt-alert--line rt-tone-info">
          ${i('info')}
          <p class="rt-alert__text">Harga sudah termasuk pajak 11%. Ongkos kirim dihitung di langkah berikutnya.</p>
        </div>` },
  ],
  classes: [['rt-alert', 'Muka atau ikon, `__title`, `__text`, `__actions`, `__x`. Nada dari `rt-tone-*`.'], ['rt-alert--soft --solid --banner --line', 'Varian.']],
  attrs: [['data-rt-dismiss', '–', 'Pada tombol: menutup alert terdekat, atau elemen di `data-rt-dismiss="#id"`.'], ['role="alert"', '–', 'Dibacakan segera. Pakai hanya untuk yang mendesak, selain itu `role="status"`.']],
  events: [['rt:dismiss', 'Sebelum ditutup. Bisa dibatalkan.', '–']],
});

/* ── Notification ──────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'notification', name: 'Notification', group: 'Umpan balik', icon: 'bell', short: 'pusat notifikasi', keywords: 'notifikasi inbox lonceng belum dibaca',
  shape: 'bulat', mood: 'naksir', lead: 'Kotak masuk mungil: saringan belum dibaca, waktu relatif, dan hitungan yang ikut berubah di loncengnya.',
  css: ['feedback'], js: ['notif'],
  examples: [
    { id: 'pusat', title: 'Pusat notifikasi', text: 'Klik satu butir buat nandain sudah dibaca. Tombol di kanan pura-puranya ada pesanan masuk.', align: 'center', peekAs: 'pop', peek: { of: '#kotak' },
      html: `
        <div class="rt-row rt-row--center">
          <span class="rt-pin"><button class="rt-btn rt-btn--icon" type="button" aria-label="Notifikasi" data-rt-open="#kotak">${i('bell')}</button><span class="rt-count" id="lonceng"></span></span>
          <button class="rt-btn" type="button" id="pesanan-masuk">Kirim pesanan contoh</button>
        </div>

        <div class="rt-pop rt-popover rt-popover--flush" id="kotak" style="width: min(384px, calc(100vw - 24px))">
          <section class="rt-notif" data-rt="notif" data-badge="#lonceng" id="notif" aria-label="Notifikasi">
            <div class="rt-notif__head"><h3 class="rt-notif__title">Notifikasi</h3><button class="rt-btn rt-btn--ghost rt-btn--xs" type="button" data-notif="read-all">Tandai terbaca</button></div>
            <div class="rt-notif__tabs"><div class="rt-seg rt-seg--sm rt-seg--block" data-rt="segmented" aria-label="Saring"><label><input type="radio" name="saring" value="all" checked>Semua</label><label><input type="radio" name="saring" value="unread">Belum dibaca</label></div></div>
            <div class="rt-notif__list">
              <div class="rt-notif__item" data-unread>
                ${av('sekar', '')}
                <p class="rt-notif__text"><b>Sekar Ayunda</b> minta izin nambah tape di resep Es Doger.</p>
                <time class="rt-notif__time" data-rt="ago" datetime="-12m"></time>
                <div class="rt-notif__actions"><button class="rt-btn rt-btn--solid rt-btn--xs" type="button">Setujui</button><button class="rt-btn rt-btn--xs" type="button">Lihat dulu</button></div>
              </div>
              <div class="rt-notif__item" data-unread>
                <span class="rt-chip-icon rt-tone-warning">${i('warning')}</span>
                <p class="rt-notif__text"><b>Stok menipis.</b> Blau Soda tersisa 14 gelas.</p>
                <time class="rt-notif__time" data-rt="ago" datetime="-2h"></time>
              </div>
              <div class="rt-notif__item">
                <span class="rt-chip-icon rt-tone-success">${i('coins')}</span>
                <p class="rt-notif__text"><b>Rp 1.180.000</b> diterima dari Warung Kenyal.</p>
                <time class="rt-notif__time" data-rt="ago" datetime="-1d"></time>
              </div>
            </div>
            <div class="rt-notif__foot"><button class="rt-btn rt-btn--ghost rt-btn--sm rt-btn--block" type="button">Pengaturan notifikasi</button></div>
          </section>
        </div>`,
      js: `
        document.querySelector('#pesanan-masuk').addEventListener('click', () => {
          Raut.notif('#notif').add({ title: 'Pesanan baru.', text: 'Es Pagi memesan 4 gelas Cendol.', icon: 'package' });
        });` },
    { id: 'waktu', title: 'Waktu relatif', text: 'Diperbarui sendiri tiap setengah menit. Tanggal lengkapnya ada di `title`.', align: 'fill',
      html: `
        <ol class="rt-auto" style="--min: 150px; --gap: 14px; list-style: none">
          ${[['girang', 'stroberi', 'Pesanan masuk', '-20s'], ['senang', 'jeruk', 'Es Doger diantar', '-12m'], ['mikir', 'soda', 'Stok dihitung', '-5h'], ['tidur', 'anggur', 'Ruang Es bayar', '-3d']].map(([m, r, t, w]) => `<li class="rt-card rt-card--pad" style="gap: 1px; justify-items: center; align-items: center; text-align: center">
            <i class="rt-muka" data-mood="${m}" style="--j: var(--rt-${r}); --rt-face: 58px; margin-bottom: 8px"></i>
            <b>${t}</b>
            <time class="rt-small rt-muted" data-rt="ago" datetime="${w}"></time>
          </li>`).join('\n          ')}
        </ol>` },
  ],
  attrs: [['data-rt="notif"', '–', 'Pada pembungkus daftar.'], ['data-badge', '–', 'Selektor elemen hitungan di luar, misalnya di lonceng.'], ['data-unread', '–', 'Pada butir yang belum dibaca.'], ['data-notif="read-all"', '–', 'Tombol tandai semua terbaca.'], ['data-rt="ago"', '–', 'Pada `<time datetime="…">`. Menerima ISO, atau `-90m`, `-2h`, `-1d` untuk contoh.']],
  methods: [["Raut.notif('#notif').add({ title, text, icon, tone, time })", 'Menambah butir di paling atas.'], ['.readAll()', 'Menandai semuanya terbaca.']],
  events: [['rt:read', 'Butir ditandai terbaca.', 'item'], ['rt:count', 'Jumlah belum dibaca berubah.', 'unread'], ['rt:add', 'Butir baru masuk.', 'item']],
});

/* ── Progress ──────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'progress', name: 'Progress', group: 'Umpan balik', icon: 'gauge', short: 'batang, cincin, komposisi', keywords: 'kemajuan loading bar ring persen',
  shape: 'bunga', mood: 'girang', lead: 'Pasang `data-face`, dan ada penumpang di ujungnya yang makin girang tiap mendekati garis akhir.',
  css: ['progress'], js: ['progress'],
  examples: [
    { id: 'penumpang', title: 'Penumpang', text: 'Tidur di awal, bangun di tengah, girang waktu sampai. Coba dorong.', align: 'fill',
      html: `
        <div class="rt-stack" style="--gap: 26px; max-width: 460px; margin-inline: auto">
          <div class="rt-progress rt-progress--lg" data-rt="progress" data-value="34" data-face="true" id="naik" aria-label="Jelinya mengeras" style="margin-top: 14px"></div>
          <div class="rt-row rt-row--center"><button class="rt-btn" type="button" data-geser="-22">Mundur</button><button class="rt-btn rt-btn--solid" type="button" data-geser="22">Dorong</button></div>
        </div>`,
      js: `
        const batang = Raut.progress('#naik');
        document.querySelectorAll('[data-geser]').forEach((b) => b.addEventListener('click', () => {
          batang.value = Math.max(0, Math.min(100, batang.value + Number(b.dataset.geser)));
        }));
        batang.el.addEventListener('rt:complete', () => Raut.burst(batang.el));` },
    { id: 'batang', title: 'Batang', align: 'fill',
      html: `
        <div class="rt-stack" style="--gap: 24px; max-width: 460px; margin-inline: auto">
          <div>
            <div class="rt-progress__row"><span>Mengunggah katalog</span><b id="ket-unggah"></b></div>
            <div class="rt-progress" data-rt="progress" data-value="64" data-output="#ket-unggah" aria-label="Mengunggah katalog"></div>
          </div>
          <div>
            <div class="rt-progress__row"><span>Panci 214, sedang berjalan</span><b>8 menit lagi</b></div>
            <div class="rt-progress rt-progress--live rt-tone-danger" data-rt="progress" data-value="38" aria-label="Panci 214"></div>
          </div>
          <div>
            <div class="rt-progress__row"><span>Menghubungi server</span></div>
            <div class="rt-progress rt-progress--wait" role="progressbar" aria-label="Menghubungi server"></div>
          </div>
          <div>
            <div class="rt-progress__row"><span>Langkah 3 dari 5</span></div>
            <div class="rt-progress rt-progress--steps" data-rt="progress" data-value="3" data-max="5" aria-label="Langkah" style="--steps: 5"></div>
          </div>
        </div>` },
    { id: 'cincin', title: 'Cincin', text: 'Tengahnya bebas diisi: angka, ikon, atau muka yang ikut deg-degan.',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 34px">
          <div class="rt-ring rt-ring--xl" data-rt="progress" data-value="82" aria-label="Kebahagiaan pelanggan">${muka('girang', 'lemon')}</div>
          <div class="rt-ring rt-ring--lg" data-rasa="soda" data-rt="progress" data-value="72" aria-label="Kapasitas dapur"><span>72%<small>terpakai</small></span></div>
          <div class="rt-ring rt-ring--lg rt-tone-success" data-rt="progress" data-value="100" aria-label="Selesai"><span>${i('check')}</span></div>
          <div class="rt-ring rt-tone-warning" data-rt="progress" data-value="18" aria-label="Sisa stok"><span>14<small>gelas</small></span></div>
          <div class="rt-ring rt-ring--sm" data-rasa="anggur" data-rt="progress" data-value="45" aria-label="Kecil"></div>
        </div>` },
    { id: 'komposisi', title: 'Komposisi', text: 'Satu batang, beberapa rasa. Selalu kasih keterangan di bawahnya.', align: 'fill',
      html: `
        <div class="rt-stack" style="--gap: 11px; max-width: 460px; margin-inline: auto">
          <div class="rt-row rt-row--between"><b>Penyimpanan</b><span class="rt-muted rt-small">74 dari 100 GB</span></div>
          <div class="rt-split" role="img" aria-label="Foto 38 GB, dokumen 24 GB, cadangan 12 GB, kosong 26 GB">
            <i style="--v: 38; --c: var(--rt-s1)"></i><i style="--v: 24; --c: var(--rt-s2)"></i><i style="--v: 12; --c: var(--rt-s3)"></i><i style="--v: 26; --c: var(--rt-wash-2)"></i>
          </div>
          <p class="rt-row rt-small rt-muted" style="--gap: 6px 16px">
            <span class="rt-row" style="--gap: 6px"><i class="rt-dot" style="background: var(--rt-s1)"></i>Foto 38 GB</span>
            <span class="rt-row" style="--gap: 6px"><i class="rt-dot" style="background: var(--rt-s2)"></i>Dokumen 24 GB</span>
            <span class="rt-row" style="--gap: 6px"><i class="rt-dot" style="background: var(--rt-s3)"></i>Cadangan 12 GB</span>
          </p>
        </div>` },
    { id: 'halaman', title: 'Bilah halaman dan angka jalan', text: '`Raut.loading` nampilin pelangi tipis di puncak layar. `ticker` ngitung naik waktu angkanya kelihatan.',
      html: `
        <div class="rt-stack" style="align-items: center; --gap: 14px">
          <p class="rt-h2 rt-num" data-rt="ticker" data-to="48200000" data-format="idr" id="omzet">Rp 48.200.000</p>
          <button class="rt-btn" type="button" id="muat">Muat ulang laporan</button>
        </div>`,
      js: `
        document.querySelector('#muat').addEventListener('click', async () => {
          await Raut.loading.track(new Promise((ok) => setTimeout(ok, 1400)));
          Raut.ticker('#omzet').value = 40e6 + Math.round(Math.random() * 20) * 1e6;
        });` },
  ],
  classes: [['rt-progress', 'Batang. `--sm`, `--lg`, `--live` untuk permen loreng yang berjalan, `--wait` untuk durasi yang belum diketahui, `--steps`.'], ['rt-ring', 'Cincin: `--sm`, `--lg`, `--xl`. Isi tengahnya bebas.'], ['rt-split', 'Komposisi. Setiap `<i>` punya `--v` dan `--c`.']],
  attrs: [['data-value, data-max', '`0`, `100`', 'Nilai dan batasnya.'], ['data-face', '`false`', '`true` menaruh penumpang berwajah di ujung batang.'], ['data-output', '–', 'Selektor teks yang ikut diperbarui.'], ['data-rt="ticker"', '–', '`data-from`, `data-to`, `data-format`, `data-duration`.']],
  methods: [["Raut.progress('#unggah').value = 80", 'Mengubah nilai dengan animasi.'], ['Raut.loading.start(), .done(), .track(janji)', 'Bilah di atas layar.']],
  events: [['rt:complete', 'Nilai mencapai batas.', '–']],
  vars: [['--rt-ring', 'Ukuran cincin yang bebas, misalnya `style="--rt-ring: 100px"`. Tebalnya ikut.']],
});

/* ── Loader ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'loader', name: 'Loader', group: 'Umpan balik', icon: 'spinner-gap', shape: 'tetes', mood: 'tidur', short: 'sembilan loader, kerangka isi', keywords: 'loading spinner skeleton kerangka memuat shimmer',
  lead: 'Nunggu itu nyebelin, jadi kasih tontonan. Sembilan loader plus kerangka isi, semuanya CSS murni.',
  css: ['progress'],
  examples: [
    { id: 'kerangka', title: 'Kerangka', text: 'Buat isi yang bentuknya sudah ketahuan. Satu berkas cahaya menyapu seluruh halaman, bukan sendiri-sendiri per balok.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 250px" role="group" aria-busy="true" aria-label="Memuat">
          <div class="rt-card rt-card--pad" style="gap: 16px">
            <div class="rt-row rt-row--nowrap"><span class="rt-skeleton rt-skeleton--circle"></span><span class="rt-grow"><span class="rt-skeleton rt-skeleton--text" style="width: 60%"></span><span class="rt-skeleton rt-skeleton--text" style="width: 38%"></span></span></div>
            <span class="rt-skeleton rt-skeleton--block"></span>
            <span><span class="rt-skeleton rt-skeleton--text"></span><span class="rt-skeleton rt-skeleton--text"></span><span class="rt-skeleton rt-skeleton--text" style="width: 72%"></span></span>
          </div>
          <div class="rt-card rt-card--pad" style="gap: 18px">
            ${[70, 52, 64, 45].map((w) => `<div class="rt-row rt-row--nowrap"><span class="rt-skeleton" style="width: 36px; height: 36px; border-radius: 38%"></span><span class="rt-grow"><span class="rt-skeleton rt-skeleton--text" style="width: ${w}%"></span><span class="rt-skeleton rt-skeleton--text" style="width: ${w - 24}%"></span></span></div>`).join('\n            ')}
          </div>
        </div>` },
    { id: 'loader', title: 'Loader', text: 'Warnanya ikut rasa. Pasang `data-rasa` di satu loader atau di pembungkusnya.', pad: 'lg',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 34px">
          <span class="rt-loader rt-loader--lg rt-loader--bounce" data-rasa="stroberi" role="status" aria-label="Memuat"></span>
          <span class="rt-loader rt-loader--lg rt-loader--muka" data-rasa="lemon" role="status" aria-label="Memuat"></span>
          <span class="rt-loader rt-loader--lg rt-loader--blob" data-rasa="anggur" role="status" aria-label="Memuat"></span>
          <span class="rt-loader rt-loader--lg rt-loader--bunga" data-rasa="jeruk" role="status" aria-label="Memuat"></span>
          <span class="rt-loader rt-loader--lg rt-loader--blocks" data-rasa="apel" role="status" aria-label="Memuat"><i></i><i></i><i></i><i></i></span>
          <span class="rt-loader rt-loader--lg rt-loader--orbit" data-rasa="soda" role="status" aria-label="Memuat"></span>
          <span class="rt-loader rt-loader--lg rt-loader--ring" role="status" aria-label="Memuat"></span>
          <span class="rt-loader rt-loader--lg rt-loader--bars" role="status" aria-label="Memuat"></span>
          <span class="rt-loader rt-loader--lg rt-loader--dots" role="status" aria-label="Memuat"></span>
        </div>` },
    { id: 'teks', title: 'Teks berkilau', text: 'Buat status yang lagi dikerjain.',
      html: `
        <p class="rt-row"><span class="rt-loader rt-loader--sm rt-loader--ring" aria-hidden="true"></span><span class="rt-shimmer">Ngitung ulang stok gudang…</span></p>` },
  ],
  classes: [['rt-skeleton', '`--text`, `--circle`, `--block`, atau beri ukuran sendiri.'], ['rt-loader', '`--bounce`, `--muka`, `--blob`, `--bunga`, `--blocks`, `--orbit`, `--ring`, `--bars`, `--dots`. Ukuran `--sm`, `--lg`, `--xl`.'], ['rt-shimmer', 'Teks dengan kilau berjalan.']],
  vars: [['--rt-speed', 'Mengalikan durasi semua animasi. Nol mematikannya.']],
});
})();
