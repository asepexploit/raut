(() => {
const { i, av, img, wajah, muka } = DOCS;

/* ── Button ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'button', name: 'Button', group: 'Dasar', icon: 'cursor-click', short: 'jeli, gelas, tuts, efek', keywords: 'tombol cta loading',
  lead: 'Jeli yang bisa dipencet. Penyoknya ngikutin titik jarimu, terus membal balik. Coba tahan agak lama.',
  css: ['button'], js: ['effects'],
  examples: [
    { id: 'rakit', title: 'Rakit tombolmu', text: 'Atur sampai pas, terus salin HTML di bawahnya.', open: true, pad: 'lg',
      knobs: {
        varian: { label: 'Varian', options: [['--solid', 'Solid'], ['', 'Susu'], ['--ink', 'Tinta'], ['--soft', 'Lembut'], ['--outline', 'Garis'], ['--ghost', 'Hantu'], ['--key', 'Tuts'], ['--gradient', 'Segelas es']] },
        rasa: { label: 'Rasa', options: [['', 'Ikut halaman'], ...DOCS.rasa] },
        ukuran: { label: 'Ukuran', options: [['--xs', 'XS'], ['--sm', 'S'], ['', 'M'], ['--lg', 'L'], ['--xl', 'XL']], value: '' },
        teks: { label: 'Teks', value: 'Simpan perubahan' },
        ikon: { label: 'Ikon', value: true }, pil: { label: 'Pil', value: false }, sibuk: { label: 'Sibuk', value: false }, mati: { label: 'Nonaktif', value: false },
      },
      render: (k) => `<button class="rt-btn${k.varian && ` rt-btn${k.varian}`}${k.varian === '--gradient' ? ' rt-grad-gembira' : ''}${k.ukuran && ` rt-btn${k.ukuran}`}${k.pil ? ' rt-btn--pill' : ''}" type="button"${k.rasa && ` data-rasa="${k.rasa}"`}${k.sibuk ? ' aria-busy="true"' : ''}${k.mati ? ' disabled' : ''}>${k.ikon ? `\n  ${i('floppy-disk')}` : ''}\n  ${k.teks.replace(/</g, '&lt;')}\n</button>` },
    { id: 'varian', title: 'Varian', text: 'Satu tombol solid per area. Sisanya pakai yang lebih kalem, biar yang utama nggak rebutan panggung.',
      html: `
        <div class="rt-row">
          <button class="rt-btn rt-btn--solid" type="button">Terbitkan</button>
          <button class="rt-btn" type="button">Simpan draf</button>
          <button class="rt-btn rt-btn--ink" type="button">Pratinjau</button>
          <button class="rt-btn rt-btn--soft" type="button">Bagikan</button>
          <button class="rt-btn rt-btn--outline" type="button">Gandakan</button>
          <button class="rt-btn rt-btn--ghost" type="button">Lewati</button>
          <button class="rt-btn rt-btn--link" type="button">Pelajari</button>
        </div>` },
    { id: 'gradasi', title: 'Segelas es', text: 'Enam gelas dari gerobak es. Cahayanya ngumpul di dasar, dan warna teksnya sudah dipilihkan yang kebaca.', pad: 'lg',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 14px">
          <button class="rt-btn rt-btn--gradient rt-btn--lg rt-grad-doger" type="button">Doger</button>
          <button class="rt-btn rt-btn--gradient rt-btn--lg rt-grad-blau" type="button">Blau</button>
          <button class="rt-btn rt-btn--gradient rt-btn--lg rt-grad-gembira" type="button">Gembira</button>
          <button class="rt-btn rt-btn--gradient rt-btn--lg rt-grad-cincau" type="button">Cincau</button>
          <button class="rt-btn rt-btn--gradient rt-btn--lg rt-grad-cendol" type="button">Cendol</button>
          <button class="rt-btn rt-btn--gradient rt-btn--lg rt-grad-taro" type="button">Taro</button>
        </div>` },
    { id: 'nada', title: 'Rasa dan nada', text: '`data-rasa` buat gaya, `rt-tone-*` buat arti. Teks, bayangan, dan cincin fokusnya ikut ganti sendiri.',
      html: `
        <div class="rt-stack" style="--gap: 16px; align-items: center">
          <div class="rt-row rt-row--center">
            <button class="rt-btn rt-btn--solid" data-rasa="stroberi" type="button">Stroberi</button>
            <button class="rt-btn rt-btn--solid" data-rasa="jeruk" type="button">Jeruk</button>
            <button class="rt-btn rt-btn--solid" data-rasa="lemon" type="button">Lemon</button>
            <button class="rt-btn rt-btn--solid" data-rasa="apel" type="button">Apel</button>
            <button class="rt-btn rt-btn--solid" data-rasa="soda" type="button">Soda</button>
            <button class="rt-btn rt-btn--solid" data-rasa="anggur" type="button">Anggur</button>
          </div>
          <div class="rt-row rt-row--center">
            <button class="rt-btn rt-btn--solid rt-tone-success" type="button">${i('check')} Terima</button>
            <button class="rt-btn rt-btn--solid rt-tone-danger" type="button">${i('trash')} Hapus</button>
            <button class="rt-btn rt-btn--solid rt-tone-warning" type="button">${i('pause')} Tunda</button>
            <button class="rt-btn rt-btn--solid rt-tone-info" type="button">${i('info')} Detail</button>
          </div>
          <div class="rt-row rt-row--center">
            <button class="rt-btn rt-btn--soft rt-tone-success" type="button">Terima</button>
            <button class="rt-btn rt-btn--soft rt-tone-danger" type="button">Hapus</button>
            <button class="rt-btn rt-btn--outline rt-tone-warning" type="button">Tunda</button>
            <button class="rt-btn rt-btn--ghost rt-tone-info" type="button">Detail</button>
          </div>
        </div>` },
    { id: 'ukuran', title: 'Ukuran', text: 'Lima tinggi, dari 28 sampai 66 px. Semuanya ikut membesar atau merapat bareng `--rt-density`.',
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn rt-btn--solid rt-btn--xs" type="button">Ekstra kecil</button>
          <button class="rt-btn rt-btn--solid rt-btn--sm" type="button">Kecil</button>
          <button class="rt-btn rt-btn--solid" type="button">Sedang</button>
          <button class="rt-btn rt-btn--solid rt-btn--lg" type="button">Besar</button>
          <button class="rt-btn rt-btn--solid rt-btn--xl" type="button">Ekstra besar</button>
        </div>` },
    { id: 'ikon', title: 'Ikon, hitungan, dan pintasan', text: 'Tombol yang isinya cuma ikon wajib punya `aria-label`. Tooltip-nya cukup satu atribut.',
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn rt-btn--solid" type="button">${i('plus')} Pesanan baru</button>
          <button class="rt-btn" type="button">Berikutnya ${i('arrow-right')}</button>
          <button class="rt-btn" type="button">${i('funnel-simple')} Saring <span class="rt-btn__count">3</span></button>
          <button class="rt-btn" type="button">Cari <span class="rt-keys"><kbd class="rt-kbd">Ctrl</kbd><kbd class="rt-kbd">K</kbd></span></button>
          <button class="rt-btn rt-btn--icon" type="button" aria-label="Unduh" data-rt-tip="Unduh">${i('download-simple')}</button>
          <button class="rt-btn rt-btn--icon rt-btn--ghost" type="button" aria-label="Lainnya" data-rt-tip="Lainnya">${i('dots-three')}</button>
          <button class="rt-btn rt-btn--icon rt-btn--ink rt-btn--pill" type="button" aria-label="Putar" data-rt-tip="Putar">${i('play')}</button>
        </div>` },
    { id: 'tuts', title: 'Tuts', text: 'Badannya tebal dan beneran turun waktu dipencet. Pas buat kuis, gim, dan mesin kasir.', pad: 'lg',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 14px">
          <button class="rt-btn rt-btn--key rt-btn--solid rt-btn--lg" type="button">Mulai</button>
          <button class="rt-btn rt-btn--key rt-btn--lg" type="button">Ulangi</button>
          <button class="rt-btn rt-btn--key rt-btn--solid rt-btn--lg rt-tone-success" type="button">Benar</button>
          <button class="rt-btn rt-btn--key rt-btn--solid rt-btn--lg rt-tone-danger" type="button">Salah</button>
          <button class="rt-btn rt-btn--key rt-btn--icon rt-btn--lg" type="button" aria-label="Naik">${i('arrow-up')}</button>
        </div>` },
    { id: 'kaca', title: 'Es batu', text: 'Buat di atas gambar atau gradasi. Latarnya diburamkan, warnanya dikuatkan sedikit.', pad: 'none', plain: true,
      html: `
        <div style="display: grid; place-items: center; min-height: 260px; background: url(${img('senja')}) center / cover">
          <div class="rt-row rt-row--center">
            <button class="rt-btn rt-btn--glass rt-btn--lg" type="button">${i('play')} Tonton dapurnya</button>
            <button class="rt-btn rt-btn--glass rt-btn--lg rt-btn--icon" type="button" aria-label="Simpan">${i('bookmark-simple')}</button>
          </div>
        </div>` },
    { id: 'efek', title: 'Efek hover', text: 'Enam gerakan yang bisa ditempel ke varian mana pun. Fokus dari papan ketik memicu efek yang sama.', pad: 'lg',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 14px">
          <button class="rt-btn rt-btn--solid rt-btn--lg rt-fx-sheen" type="button">Kilat</button>
          <button class="rt-btn rt-btn--lg rt-fx-lift" type="button">Lompat</button>
          <button class="rt-btn rt-btn--ink rt-btn--lg rt-fx-arrow" type="button">
            Panah
            <span class="rt-fx-arrow__clip">${i('arrow-right')}${i('arrow-right')}</span>
          </button>
          <button class="rt-btn rt-btn--soft rt-btn--lg rt-fx-roll" type="button"><span data-text="Bergulir">Bergulir</span></button>
          <button class="rt-btn rt-btn--lg rt-fx-fill" type="button" data-rt="pointer">Tumpah</button>
          <button class="rt-btn rt-btn--ink rt-btn--lg rt-fx-trace" type="button">Lampu keliling</button>
        </div>` },
    { id: 'status', title: 'Sibuk, lalu selesai', text: 'Kasih `Raut.busy()` sebuah Promise. Pemutarnya muncul tanpa bikin tombol melar, terus ganti jadi centang.',
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn rt-btn--solid" type="button" id="simpan">Simpan perubahan</button>
          <button class="rt-btn" type="button" aria-busy="true">Memuat</button>
          <button class="rt-btn rt-btn--icon" type="button" aria-pressed="false" aria-label="Sukai" id="suka">${i('heart')}</button>
          <button class="rt-btn" type="button" disabled>Nonaktif</button>
        </div>`,
      js: `
        const tunggu = (ms) => new Promise((ok) => setTimeout(ok, ms));

        document.querySelector('#simpan').addEventListener('click', (e) => {
          Raut.busy(e.currentTarget, tunggu(1400)); // ganti dengan fetch(...)
        });

        document.querySelector('#suka').addEventListener('click', (e) => {
          const b = e.currentTarget;
          b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true');
        });` },
    { id: 'tahan', title: 'Tahan buat konfirmasi', text: 'Cairannya naik, tombolnya makin gemeter. Pembaca layar yang nggak bisa menahan tombol dapat dialog konfirmasi biasa.',
      html: `
        <button class="rt-btn rt-btn--soft rt-btn--lg rt-tone-danger rt-hold" type="button" id="hapus" data-rt="hold" data-hold="1100">
          ${i('trash')}
          Tahan buat hapus
        </button>`,
      js: `
        document.querySelector('#hapus').addEventListener('rt:hold', () => {
          Raut.toast.success({ title: 'Panci 214 dihapus', action: { text: 'Urungkan' } });
        });` },
    { id: 'grup', title: 'Grup dan tombol belah', text: 'Satu potong jeli yang diiris. Bagian kanan tombol belah membuka menu.',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 18px">
          <div class="rt-group" role="group" aria-label="Perataan">
            <button class="rt-btn rt-btn--icon" type="button" aria-label="Rata kiri" aria-pressed="true">${i('text-align-left')}</button>
            <button class="rt-btn rt-btn--icon" type="button" aria-label="Rata tengah" aria-pressed="false">${i('text-align-center')}</button>
            <button class="rt-btn rt-btn--icon" type="button" aria-label="Rata kanan" aria-pressed="false">${i('text-align-right')}</button>
          </div>
          <div class="rt-group">
            <button class="rt-btn rt-btn--solid" type="button">Kirim faktur</button>
            <button class="rt-btn rt-btn--solid rt-btn--icon" type="button" aria-label="Pilihan kirim" data-rt-open="#menu-kirim">${i('caret-down')}</button>
          </div>
          <div class="rt-pop rt-menu" id="menu-kirim" role="menu" data-placement="bottom-end">
            <button class="rt-menu__item" type="button" role="menuitem">${i('clock')} Jadwalkan</button>
            <button class="rt-menu__item" type="button" role="menuitem">${i('link-simple')} Salin tautan bayar</button>
            <button class="rt-menu__item" type="button" role="menuitem">${i('printer')} Cetak</button>
          </div>
        </div>`,
      js: `
        const grup = document.querySelector('[aria-label="Perataan"]');
        grup.addEventListener('click', (e) => {
          const pilih = e.target.closest('button');
          if (pilih) for (const b of grup.children) b.setAttribute('aria-pressed', b === pilih);
        });` },
    { id: 'cipratan', title: 'Cipratan', text: 'Tambah `data-rt-burst` dan jelinya muncrat tiap dipencet. Simpan buat momen yang memang layak dirayakan.', pad: 'lg',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 14px">
          <button class="rt-btn rt-btn--solid rt-btn--xl rt-btn--pill" type="button" data-rt-burst>${i('confetti')} Rayakan</button>
          <button class="rt-btn rt-btn--solid rt-btn--xl rt-btn--pill" data-rasa="lemon" type="button" id="hujan">Hujan lemon</button>
        </div>`,
      js: `
        document.querySelector('#hujan').addEventListener('click', (e) => {
          Raut.burst(e.currentTarget, { count: 48, power: 1.4, colors: ['lemon'] });
        });` },
    { id: 'magnet', title: 'Magnet', text: 'Tombolnya ketarik ke kursor yang mendekat. Cukup satu per halaman, biar nggak rame.', pad: 'lg',
      html: `
        <a class="rt-btn rt-btn--gradient rt-btn--xl rt-btn--pill rt-grad-cincau rt-fx-sheen" href="#/button/magnet" data-rt="magnet" data-pull="0.3">
          Gas, pesan sekarang
          ${i('arrow-up-right')}
        </a>` },
  ],
  classes: [['rt-btn', 'Dasar. Tanpa varian, jelinya sewarna susu.'], ['rt-btn--solid --ink --soft --outline --ghost --link --glass --gradient --key', 'Varian tampilan.'], ['rt-btn--xs --sm --lg --xl', 'Ukuran. Tanpa kelas berarti sedang.'], ['rt-btn--icon --pill --block', 'Persegi untuk ikon, ujung bulat penuh, atau selebar wadah.'], ['rt-tone-*', 'Nada yang punya arti: `accent`, `success`, `danger`, `warning`, `info`, `neutral`.'], ['rt-grad-*', 'Isi gelas untuk `rt-btn--gradient`: `doger`, `gembira`, `cendol`, `blau`, `taro`, `cincau`.'], ['rt-fx-*', 'Efek hover: `sheen`, `lift`, `arrow`, `roll`, `fill`, `trace`.'], ['rt-group', 'Menyatukan beberapa tombol jadi satu potong jeli.']],
  attrs: [['data-rasa', '–', '`stroberi`, `jeruk`, `lemon`, `apel`, `soda`, `blueberry`, `anggur`, `karet`, `kola`.'], ['data-rt-burst', '–', 'Jeli muncrat setiap ditekan.'], ['aria-busy="true"', '–', 'Menampilkan pemutar dan mematikan klik.'], ['data-state="done"', '–', 'Menampilkan centang.'], ['aria-pressed', '–', 'Keadaan tombol alih, misalnya suka atau tebal.'], ['data-rt="hold"', '–', 'Tombol harus ditahan. `data-hold` mengatur lamanya, bawaan `900` ms.'], ['data-rt="magnet"', '–', '`data-pull` kekuatan tarikan (`0.22`), `data-reach` jarak dalam px (`28`).']],
  methods: [['Raut.busy(tombol, janji)', 'Menunggu Promise sambil menampilkan pemutar, lalu centang. Mengembalikan hasil Promise.'], ['Raut.burst(tombol, { count, power, colors })', 'Cipratan jeli. `colors` berisi nama rasa atau warna CSS.']],
  events: [['rt:hold', 'Tombol sudah ditahan penuh.', '–'], ['rt:holdcancel', 'Tombol dilepas sebelum penuh.', 'held']],
  vars: [['--rt-btn-radius', 'Radius sudut tombol ini saja.'], ['--rt-btn-grad', 'Gradasi apa pun untuk `rt-btn--gradient`.'], ['--rt-density', 'Mengalikan tinggi dan jarak dalam.']],
  keys: [['Enter', 'Menekan tombol.'], ['Space', 'Menekan tombol. Tahan untuk `data-rt="hold"`.']],
});

/* ── Card ───────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'card', name: 'Card', group: 'Dasar', icon: 'cube', short: 'dasbor, harga, profil, kaca', keywords: 'kartu pricing profile stat glass gradient',
  shape: 'kotak', mood: 'keren', lead: 'Mochi putih yang empuk: bibir tebal di bawah, bayangan sewarna halaman. Tempat naruh apa pun yang mau dibaca.',
  css: ['card'], js: ['effects'],
  examples: [
    { id: 'statistik', title: 'Statistik', text: 'Angka, perubahan, dan bentuk trennya. Arahkan kursor ke grafik buat baca nilai per hari.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 230px">
          <article class="rt-card rt-stat">
            <p class="rt-stat__label">${i('coins')} Penjualan <span class="rt-badge rt-badge--sm rt-tone-success"><span class="rt-dot rt-dot--pulse"></span>Langsung</span></p>
            <p class="rt-stat__value">Rp 48,2 <small>jt</small></p>
            <p class="rt-stat__note"><span class="rt-delta rt-delta--up">12,4%</span> dibanding minggu lalu</p>
            <figure class="rt-stat__chart rt-chart rt-chart--spark" data-rt="chart" data-type="spark" data-format="idrc" aria-label="Penjualan tujuh hari">
              <table>
                <thead><tr><th>Hari</th><th>Penjualan</th></tr></thead>
                <tbody>
                  <tr><th>Sen</th><td>5200000</td></tr>
                  <tr><th>Sel</th><td>6100000</td></tr>
                  <tr><th>Rab</th><td>5800000</td></tr>
                  <tr><th>Kam</th><td>6900000</td></tr>
                  <tr><th>Jum</th><td>7400000</td></tr>
                  <tr><th>Sab</th><td>9100000</td></tr>
                  <tr><th>Min</th><td>7700000</td></tr>
                </tbody>
              </table>
            </figure>
          </article>
          <article class="rt-card rt-stat">
            <p class="rt-stat__label">${i('package')} Pesanan aktif</p>
            <p class="rt-stat__value">128</p>
            <p class="rt-stat__note"><span class="rt-delta rt-delta--down">3,1%</span> 14 menunggu dikirim</p>
            <div class="rt-stack" style="--gap: 9px; margin-top: 18px">
              <div class="rt-split" role="img" aria-label="Dikemas 62, dikirim 52, tertahan 14">
                <i style="--v: 62; --c: var(--rt-s1)"></i>
                <i style="--v: 52; --c: var(--rt-s3)"></i>
                <i style="--v: 14; --c: var(--rt-s2)"></i>
              </div>
              <p class="rt-row rt-tiny rt-muted" style="--gap: 4px 12px">
                <span class="rt-row" style="--gap: 5px"><i class="rt-dot" style="background: var(--rt-s1)"></i>Dikemas 62</span>
                <span class="rt-row" style="--gap: 5px"><i class="rt-dot" style="background: var(--rt-s3)"></i>Dikirim 52</span>
                <span class="rt-row" style="--gap: 5px"><i class="rt-dot" style="background: var(--rt-s2)"></i>Tertahan 14</span>
              </p>
            </div>
          </article>
          <article class="rt-card rt-stat">
            <p class="rt-stat__label">${i('fire')} Kapasitas dapur</p>
            <div class="rt-row rt-row--between rt-row--nowrap" style="margin-top: 6px">
              <div>
                <p class="rt-stat__value">36</p>
                <p class="rt-stat__note">dari 50 gelas,<br>kelar 16.40</p>
              </div>
              <div class="rt-ring rt-ring--lg" style="--rt-ring: 100px" data-rt="progress" data-value="72" aria-label="Kapasitas terpakai"><span>72%</span></div>
            </div>
          </article>
        </div>` },
    { id: 'dasbor', title: 'Dasbor', text: 'Mangkuk nampung mochi. Judul dan tombolnya di mangkuk, isinya di kartu.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 300px">
          <section class="rt-tray">
            <div class="rt-tray__bar">
              <h3>Antrean dapur</h3>
              <button class="rt-btn rt-btn--ghost rt-btn--xs" type="button">Semua ${i('arrow-right')}</button>
            </div>
            <div class="rt-card">
              <ul class="rt-list rt-list--hover">
                <li class="rt-list__item">
                  <span class="rt-chip-icon rt-chip-icon--sm rt-tone-danger">${i('fire')}</span>
                  <span class="rt-list__main"><b>Es Doger</b><small>12 gelas, kenyal sedang</small></span>
                  <span class="rt-badge rt-tone-danger">Dimasak</span>
                </li>
                <li class="rt-list__item">
                  <span class="rt-chip-icon rt-chip-icon--sm rt-tone-warning">${i('clock-countdown')}</span>
                  <span class="rt-list__main"><b>Cincau Hitam</b><small>8 gelas, mulai 14.20</small></span>
                  <span class="rt-badge">Antre</span>
                </li>
                <li class="rt-list__item">
                  <span class="rt-chip-icon rt-chip-icon--sm rt-tone-success">${i('check')}</span>
                  <span class="rt-list__main"><b>Cendol</b><small>16 gelas, didinginkan</small></span>
                  <span class="rt-badge rt-tone-success">Selesai</span>
                </li>
              </ul>
            </div>
          </section>
          <section class="rt-tray">
            <div class="rt-tray__bar">
              <h3>Tim hari ini</h3>
              <button class="rt-btn rt-btn--ghost rt-btn--xs rt-btn--icon" type="button" aria-label="Atur tim">${i('dots-three')}</button>
            </div>
            <div class="rt-card rt-card--pad" style="gap: 14px">
              <div class="rt-row rt-row--between">
                <div class="rt-person">${av('sekar', 'Sekar Ayunda')}<span><span class="rt-person__name">Sekar Ayunda</span><span class="rt-person__meta">Kepala dapur</span></span></div>
                <span class="rt-badge rt-tone-success"><span class="rt-dot"></span>Bertugas</span>
              </div>
              <div class="rt-row rt-row--between">
                <div class="rt-person">${av('bima', 'Bima Santoso')}<span><span class="rt-person__name">Bima Santoso</span><span class="rt-person__meta">Pengemasan</span></span></div>
                <span class="rt-badge rt-tone-warning"><span class="rt-dot"></span>Istirahat</span>
              </div>
              <div class="rt-row rt-row--between">
                <div class="rt-person">${av('nadia', 'Nadia Prameswari')}<span><span class="rt-person__name">Nadia Prameswari</span><span class="rt-person__meta">Kendali mutu</span></span></div>
                <span class="rt-badge rt-tone-success"><span class="rt-dot"></span>Bertugas</span>
              </div>
            </div>
          </section>
        </div>` },
    { id: 'harga', title: 'Harga', text: 'Paket unggulan langsung jadi segelas es. Nggak perlu pita miring buat narik perhatian.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 230px">
          <article class="rt-card rt-plan">
            <div><h3 class="rt-plan__name">Rintisan</h3><p class="rt-plan__desc">Buat yang baru buka gerobak.</p></div>
            <p class="rt-plan__price"><small>Rp</small>149<small>rb/bulan</small></p>
            <button class="rt-btn rt-btn--block" type="button">Coba 14 hari</button>
            <ul class="rt-checklist"><li>1 lokasi</li><li>300 pesanan per bulan</li><li>Laporan mingguan</li><li class="is-off">Integrasi gudang</li></ul>
          </article>
          <article class="rt-card rt-plan rt-plan--featured rt-grad-cincau">
            <div><h3 class="rt-plan__name">Bertumbuh <span class="rt-badge rt-badge--glass">Favorit</span></h3><p class="rt-plan__desc">Buat yang antreannya mulai panjang.</p></div>
            <p class="rt-plan__price"><small>Rp</small>449<small>rb/bulan</small></p>
            <button class="rt-btn rt-btn--block rt-fx-sheen" type="button" data-theme="light">Pilih Bertumbuh</button>
            <ul class="rt-checklist"><li>5 lokasi</li><li>Pesanan tanpa batas</li><li>Laporan langsung</li><li>Integrasi gudang</li></ul>
          </article>
          <article class="rt-card rt-plan">
            <div><h3 class="rt-plan__name">Pabrik</h3><p class="rt-plan__desc">Buat yang sudah punya cabang di mana-mana.</p></div>
            <p class="rt-plan__price">Khusus</p>
            <button class="rt-btn rt-btn--block" type="button">Hubungi kami</button>
            <ul class="rt-checklist"><li>Lokasi tanpa batas</li><li>Lacak asal per dus</li><li>Pendamping khusus</li><li>SLA 99,9%</li></ul>
          </article>
        </div>` },
    { id: 'profil', title: 'Profil dan cerita', text: 'Fotonya dilapisi jeli bening, jadi satu keluarga sama tombol di sekitarnya.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 250px">
          <article class="rt-card rt-profile rt-grad-doger">
            <div class="rt-profile__cover"></div>
            ${av('sekar', 'Sekar Ayunda', 'rt-avatar--xl')}
            <h3 class="rt-profile__name">Sekar Ayunda</h3>
            <p class="rt-card__sub">Kepala dapur, Bandung</p>
            <dl class="rt-profile__facts">
              <div><dt>Panci</dt><dd>1.284</dd></div>
              <div><dt>Skor kenyal</dt><dd>9,8</dd></div>
              <div><dt>Murid</dt><dd>36</dd></div>
            </dl>
            <div class="rt-card__body rt-row rt-row--nowrap"><button class="rt-btn rt-btn--solid rt-grow" type="button">Ikuti</button><button class="rt-btn rt-btn--icon" type="button" aria-label="Kirim pesan">${i('chat-circle')}</button></div>
          </article>
          <article class="rt-card">
            <div class="rt-card__media" style="aspect-ratio: 16 / 10"><img src="${img('fajar')}" alt="Dago saat fajar"></div>
            <div class="rt-card__body rt-stack" style="--gap: 10px">
              <div><h3 class="rt-card__title">Panci pertama di Dago</h3><p class="rt-card__sub">Jam lima masih berkabut, jelinya sudah mendidih.</p></div>
              <div class="rt-person">${av('raka', 'Raka Pradipta', 'rt-avatar--sm')}<span><span class="rt-person__name rt-small">Raka Pradipta</span><span class="rt-person__meta">6 menit baca</span></span></div>
            </div>
          </article>
        </div>` },
    { id: 'gradasi', title: 'Gelas dan es batu', text: '`--gradient` diisi salah satu `rt-grad-*`. `--glass` membekukan apa pun di belakangnya.', pad: 'none', plain: true, align: 'fill',
      html: `
        <div style="padding: 32px 28px; background: url(${img('malam')}) center / cover">
          <div class="rt-auto" style="--min: 220px">
            <article class="rt-card rt-card--glass rt-card--pad" style="gap: 26px">
              <div class="rt-row rt-row--between"><b>Kartu Kenyal</b>${i('wifi-high')}</div>
              <div><p class="rt-card__sub">Saldo</p><p style="font-size: 1.75rem; font-weight: 600; letter-spacing: -.03em; line-height: 1.2">Rp 2.480.000</p></div>
              <div class="rt-row rt-row--between rt-small"><span>•••• 2081</span><span>09/29</span></div>
            </article>
            <article class="rt-card rt-card--gradient rt-card--pad rt-grad-gembira" style="justify-content: space-between; min-height: 190px">
              <i class="rt-icon rt-i-sun-duo" style="font-size: 26px"></i>
              <div><h3 class="rt-card__title">Kenyal maksimal</h3><p class="rt-card__sub">Dikunyah lawan, digigit balik.</p></div>
            </article>
            <article class="rt-card rt-card--gradient rt-card--pad rt-grad-cendol" style="justify-content: space-between; min-height: 190px">
              <i class="rt-icon rt-i-leaf-duo" style="font-size: 26px"></i>
              <div><h3 class="rt-card__title">Pandan beneran</h3><p class="rt-card__sub">Daunnya diperas pagi ini, bukan dari botol.</p></div>
            </article>
          </div>
        </div>` },
    { id: 'sorot', title: 'Sorot kursor', text: 'Kartunya nyala dari dalam di bawah kursor. Pasang `data-rt="pointer"` di pembungkus, cahayanya merembet ke tetangga.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 210px" data-rt="pointer">
          <a class="rt-card rt-card--spot rt-card--pad" href="#/card/sorot" style="gap: 14px">
            <span class="rt-chip-icon">${i('thermometer-simple')}</span>
            <span><b class="rt-card__title">Kurva suhu</b><br><span class="rt-card__sub">Rekam setiap detik, bandingkan antar panci.</span></span>
          </a>
          <a class="rt-card rt-card--spot rt-card--pad" href="#/card/sorot" style="gap: 14px">
            <span class="rt-chip-icon">${i('map-pin')}</span>
            <span><b class="rt-card__title">Lacak pesanan</b><br><span class="rt-card__sub">Dari panci sampai sedotan pertama.</span></span>
          </a>
          <a class="rt-card rt-card--spot rt-card--pad" href="#/card/sorot" style="gap: 14px">
            <span class="rt-chip-icon">${i('receipt')}</span>
            <span><b class="rt-card__title">Faktur otomatis</b><br><span class="rt-card__sub">Terkirim begitu paket dipindai kurir.</span></span>
          </a>
        </div>` },
    { id: 'miring', title: 'Miring', text: 'Kartunya nengok ke kursor dan kilaunya geser. Otomatis diam kalau perangkat minta gerak minimal.', pad: 'lg',
      html: `
        <article class="rt-card rt-card--gradient rt-card--tilt rt-grad-blau" data-rt="pointer" style="width: min(340px, 100%); padding: 22px; gap: 54px">
          <div class="rt-row rt-row--between"><b style="font-size: 1.0625rem">Kenyal Pass</b>${i('ice-cream')}</div>
          <div class="rt-row rt-row--between" style="align-items: flex-end">
            <div><p class="rt-card__sub">Langganan sejak 2021</p><p style="font-weight: 750">Yusuf Maulana</p></div>
            <span class="rt-badge rt-badge--glass">Emas</span>
          </div>
        </article>` },
    { id: 'pilih', title: 'Pilih', text: 'Kartu yang isinya radio asli. Panah papan ketik pindah pilihan, nilainya ikut terkirim bareng formulir.', align: 'fill',
      html: `
        <fieldset class="rt-auto" style="--min: 190px; --gap: 12px">
          <legend class="rt-label" style="margin-bottom: 10px">Cara kirim</legend>
          <label class="rt-card rt-card--pick rt-card--pad" style="gap: 12px">
            <span class="rt-row rt-row--between"><span class="rt-chip-icon">${i('storefront')}</span><input class="rt-radio" type="radio" name="kirim" value="ambil"></span>
            <span><b>Ambil di kedai</b><br><span class="rt-card__sub">Siap dalam 20 menit</span></span>
          </label>
          <label class="rt-card rt-card--pick rt-card--pad" style="gap: 12px">
            <span class="rt-row rt-row--between"><span class="rt-chip-icon">${i('truck')}</span><input class="rt-radio" type="radio" name="kirim" value="reguler" checked></span>
            <span><b>Reguler</b><br><span class="rt-card__sub">2–4 hari, Rp 18.000</span></span>
          </label>
          <label class="rt-card rt-card--pick rt-card--pad" style="gap: 12px">
            <span class="rt-row rt-row--between"><span class="rt-chip-icon">${i('lightning')}</span><input class="rt-radio" type="radio" name="kirim" value="kilat"></span>
            <span><b>Kilat</b><br><span class="rt-card__sub">Hari ini, Rp 42.000</span></span>
          </label>
        </fieldset>` },
    { id: 'singkap', title: 'Singkap', text: 'Tombolnya nongol waktu kursor atau fokus masuk. Di layar sentuh, isinya selalu kelihatan.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 240px">
          <article class="rt-card rt-card--reveal rt-card--link">
            <div class="rt-card__media" style="aspect-ratio: 16 / 10"><img src="${img('siang')}" alt="Dago Atas siang hari"></div>
            <div class="rt-card__body">
              <h3 class="rt-card__title">Cendol Dawet</h3>
              <p class="rt-card__sub">Pandan, gula aren, santan</p>
              <div class="rt-card__reveal"><div><div class="rt-row rt-row--between" style="padding-top: 14px"><b>Rp 18.000</b><button class="rt-btn rt-btn--solid rt-btn--sm" type="button">${i('shopping-bag')} Tambah</button></div></div></div>
            </div>
          </article>
          <article class="rt-card rt-card--reveal rt-card--link">
            <div class="rt-card__media" style="aspect-ratio: 16 / 10"><img src="${img('senja')}" alt="Lembang saat senja"></div>
            <div class="rt-card__body">
              <h3 class="rt-card__title">Blau Soda</h3>
              <p class="rt-card__sub">Soda biru, kelapa muda, biang lala</p>
              <div class="rt-card__reveal"><div><div class="rt-row rt-row--between" style="padding-top: 14px"><b>Rp 22.000</b><button class="rt-btn rt-btn--solid rt-btn--sm" type="button">${i('shopping-bag')} Tambah</button></div></div></div>
            </div>
          </article>
        </div>` },
  ],
  classes: [['rt-card', 'Mochi dasar. Isinya bebas, atau pakai `__head`, `__body`, `__foot`, `__media`.'], ['rt-card--jelly', 'Seluruh kartu jadi jeli, warnanya ikut rasa.'], ['rt-card--pad', 'Jarak dalam di seluruh sisi.'], ['rt-card--flat --sunken', 'Rata dengan garis tepi, atau cekung seperti mangkuk.'], ['rt-card--glass --gradient', 'Di atas gambar, atau dengan salah satu `rt-grad-*`.'], ['rt-card--link', 'Terangkat saat hover. Tautan `rt-card__hit` di dalamnya menutupi seluruh kartu.'], ['rt-card--spot --tilt', 'Sorot kursor dan kemiringan. Butuh `data-rt="pointer"`.'], ['rt-card--pick', 'Label berisi radio atau checkbox.'], ['rt-card--reveal', 'Menyembunyikan `rt-card__reveal` sampai hover atau fokus.'], ['rt-tray', 'Mangkuk untuk menampung kartu.'], ['rt-stat', 'Kartu angka: `__label`, `__value`, `__note`, dan `__chart` untuk grafik mini sampai ke tepi.'], ['rt-delta--up --down', 'Panah naik atau turun. Tambahkan `is-good` atau `is-bad` kalau arahnya berlawanan dengan artinya, misalnya susut yang turun.'], ['rt-plan --featured', 'Kartu harga: `__name`, `__desc`, `__price`, dengan `rt-checklist` untuk isinya.'], ['rt-profile', 'Kartu profil: `__cover`, `__name`, `__facts`.']],
  vars: [['--rt-card-pad', 'Jarak dalam, bawaan `20px`.'], ['--rt-card-radius', 'Radius sudut.'], ['--rt-card-grad', 'Gradasi khusus untuk `rt-card--gradient`.']],
});

/* ── Badge ──────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'badge', name: 'Badge', group: 'Dasar', icon: 'tag', short: 'status, hitungan, tag, kbd', keywords: 'lencana label chip count dot',
  lead: 'Permen kecil buat status, jumlah, dan kategori. Warnanya selalu ditemani kata atau ikon, jadi tetap nyambung buat yang buta warna.',
  css: ['badge'],
  examples: [
    { id: 'nada', title: 'Status', text: 'Yang lembut buat daftar dan tabel, yang solid kalau cuma ada satu yang perlu dilihat.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 230px; --gap: 14px">
          <div class="rt-card rt-card--pad" style="gap: 16px">
            <h3 class="rt-h3">Lembut</h3>
            <div class="rt-row">
              <span class="rt-badge">Draf</span>
              <span class="rt-badge rt-tone-accent">Baru</span>
              <span class="rt-badge rt-tone-success"><span class="rt-dot"></span>Lunas</span>
              <span class="rt-badge rt-tone-warning"><span class="rt-dot"></span>Menunggu</span>
              <span class="rt-badge rt-tone-danger"><span class="rt-dot"></span>Gagal</span>
              <span class="rt-badge rt-tone-info">${i('truck')} Dikirim</span>
            </div>
          </div>
          <div class="rt-card rt-card--pad" style="gap: 16px">
            <h3 class="rt-h3">Solid</h3>
            <div class="rt-row">
              <span class="rt-badge rt-badge--solid rt-tone-accent">Beta</span>
              <span class="rt-badge rt-badge--solid rt-tone-success">Stabil</span>
              <span class="rt-badge rt-badge--solid rt-tone-warning">Usang</span>
              <span class="rt-badge rt-badge--solid rt-tone-danger">Mendesak</span>
              <span class="rt-badge rt-badge--solid" data-rasa="anggur">Edisi anggur</span>
            </div>
          </div>
          <div class="rt-card rt-card--pad" style="gap: 16px">
            <h3 class="rt-h3">Garis dan kotak</h3>
            <div class="rt-row">
              <span class="rt-badge rt-badge--outline">v1.0.0</span>
              <span class="rt-badge rt-badge--outline rt-tone-accent">Pro</span>
              <span class="rt-badge rt-badge--square rt-tone-success">INV-2081</span>
              <span class="rt-badge rt-badge--square rt-badge--outline">${i('git-branch')} utama</span>
            </div>
          </div>
        </div>` },
    { id: 'ukuran', title: 'Ukuran', text: 'Tiga ukuran, buat nemenin tiga tingkat judul.',
      html: `
        <div class="rt-stack" style="--gap: 16px">
          <h3 class="rt-h1">Es Doger <span class="rt-badge rt-badge--lg rt-badge--solid rt-tone-accent">Baru</span></h3>
          <h3 class="rt-h2">Cendol Dawet <span class="rt-badge rt-tone-success">Stok aman</span></h3>
          <h3 class="rt-h3">Blau Soda <span class="rt-badge rt-badge--sm rt-tone-warning">Sisa 4</span></h3>
        </div>` },
    { id: 'hitungan', title: 'Hitungan dan titik', text: '`rt-pin` nempelin hitungan di sudut elemen apa pun. Titik berdenyut artinya ada yang lagi jalan.',
      html: `
        <div class="rt-stack" style="--gap: 26px; align-items: center">
          <div class="rt-row rt-row--center" style="--gap: 24px">
            ${[['package', 'jeruk', 'Pesanan', '4 belum dibaca', '<span class="rt-count rt-tone-danger">4</span>'], ['chat-circle', 'apel', 'Obrolan', 'ada yang baru', '<span class="rt-dot rt-tone-danger"></span>'], ['shopping-bag', 'karet', 'Keranjang', '12 barang', '<span class="rt-count rt-tone-accent">12</span>'], ['calendar-blank', 'soda', 'Jadwal', '99 lebih acara', '<span class="rt-count rt-tone-danger">99+</span>']].map(([ic, r, n, t, c]) => `<div class="rt-stack" style="--gap: 10px; align-items: center">
              <span class="rt-pin"><button class="rt-btn rt-btn--solid rt-btn--xl rt-btn--icon" data-rasa="${r}" type="button" aria-label="${n}, ${t}">${i(ic)}</button>${c}</span>
              <span class="rt-small rt-strong">${n}</span>
            </div>`).join('\n            ')}
          </div>
          <div class="rt-row rt-row--center" style="--gap: 30px">
            <span class="rt-row" style="--gap: 10px"><span class="rt-dot rt-dot--pulse rt-tone-success"></span> Panci 2 nyala</span>
            <span class="rt-row" style="--gap: 10px">Belum dibaca <span class="rt-count rt-count--muted">28</span></span>
          </div>
        </div>` },
    { id: 'tag', title: 'Tag yang bisa dihapus', text: 'Tombol silangnya pakai `data-rt-dismiss`, tanpa skrip tambahan.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 460px; margin-inline: auto; gap: 16px">
          <h3 class="rt-h3">Isi gelas Raka</h3>
          <div class="rt-row">
            ${[['Tape', 'lemon', 'mikir'], ['Nangka', 'jeruk', 'girang'], ['Selasih', 'kola', 'kaget'], ['Kolang-kaling', 'karet', 'senang'], ['Cincau', 'apel', 'tidur']].map(([n, r, m]) => `<span class="rt-tag">${muka(m, r, '--rt-face: 24px; margin-inline-start: -5px')}${n} <button class="rt-tag__x" type="button" aria-label="Hapus ${n}" data-rt-dismiss>${i('x')}</button></span>`).join('\n            ')}
          </div>
        </div>` },
    { id: 'kbd', title: 'Tombol papan ketik', align: 'fill',
      html: `
        <div class="rt-card" style="max-width: 460px; margin-inline: auto">
          <ul class="rt-list">
            ${[['Cari apa aja', ['Ctrl', 'K']], ['Cetak label', ['Ctrl', 'Shift', 'P']], ['Batalin yang barusan', ['Ctrl', 'Z']], ['Kabur dari sini', ['Esc']]].map(([t, k]) => `<li class="rt-list__item"><span class="rt-list__main"><b>${t}</b></span><span class="rt-keys">${k.map((x) => `<kbd class="rt-kbd">${x}</kbd>`).join('')}</span></li>`).join('\n            ')}
          </ul>
        </div>` },
  ],
  classes: [['rt-badge', 'Dasar. Gabungkan dengan `rt-tone-*`.'], ['rt-badge--solid --outline --glass', 'Varian.'], ['rt-badge--sm --lg --square', 'Ukuran dan bentuk.'], ['rt-dot, rt-dot--pulse', 'Titik status, diam atau berdenyut.'], ['rt-count, rt-pin', 'Hitungan, dan pembungkus agar menempel di sudut.'], ['rt-tag, rt-tag__x', 'Kata kunci yang bisa dihapus.'], ['rt-kbd, rt-keys', 'Satu tombol, atau rangkaian tombol.']],
});

/* ── Avatar ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'avatar', name: 'Avatar', group: 'Dasar', icon: 'user-circle', short: 'foto, inisial, mood', keywords: 'orang foto profil inisial wajah',
  lead: 'Foto, inisial, atau muka beneran. Belum upload foto? Kasih mood aja, daripada kotak abu-abu.',
  css: ['avatar'],
  examples: [
    { id: 'ukuran', title: 'Ukuran',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 16px">
          ${av('galih', 'Galih Wicaksono', 'rt-avatar--xs')}
          ${av('tari', 'Tari Handayani', 'rt-avatar--sm')}
          ${av('raka', 'Raka Pradipta')}
          ${av('intan', 'Intan Permatasari', 'rt-avatar--lg')}
          ${av('yusuf', 'Yusuf Maulana', 'rt-avatar--xl')}
          ${av('nadia', 'Nadia Prameswari', 'rt-avatar--2xl')}
        </div>` },
    { id: 'mood', title: 'Mood', text: 'Avatar tanpa foto dan tanpa gambar tambahan. Rasanya dari `data-rasa`, mukanya dari `data-mood`.',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 14px">
          <span class="rt-avatar rt-avatar--xl" data-rasa="jeruk" data-mood="girang" role="img" aria-label="Raka lagi girang"></span>
          <span class="rt-avatar rt-avatar--xl" data-rasa="soda" data-mood="keren" role="img" aria-label="Sekar lagi keren"></span>
          <span class="rt-avatar rt-avatar--xl" data-rasa="apel" data-mood="mikir" role="img" aria-label="Bima lagi mikir"></span>
          <span class="rt-avatar rt-avatar--xl" data-rasa="stroberi" data-mood="marah" role="img" aria-label="Galih lagi kesal"></span>
          <span class="rt-avatar rt-avatar--xl" data-rasa="karet" data-mood="naksir" role="img" aria-label="Intan lagi naksir"></span>
          <span class="rt-avatar rt-avatar--xl" data-rasa="anggur" data-mood="tidur" role="img" aria-label="Yusuf lagi tidur"></span>
        </div>` },
    { id: 'inisial', title: 'Inisial', text: 'Atur `--h` dari 0 sampai 360. Hitung dari nama orangnya supaya warnanya sama terus di setiap halaman.',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 14px">
          <span class="rt-avatar rt-avatar--lg" style="--h: 264">RP</span>
          <span class="rt-avatar rt-avatar--lg" style="--h: 20">SA</span>
          <span class="rt-avatar rt-avatar--lg" style="--h: 75">BS</span>
          <span class="rt-avatar rt-avatar--lg" style="--h: 155">NP</span>
          <span class="rt-avatar rt-avatar--lg" style="--h: 205">GW</span>
          <span class="rt-avatar rt-avatar--lg rt-avatar--square" style="--h: 320">KG</span>
          <span class="rt-avatar rt-avatar--lg rt-avatar--square">${i('storefront')}</span>
        </div>` },
    { id: 'status', title: 'Status dan cincin cerita', text: '`rt-avatar--ring` berputar pelan, tandanya ada cerita baru.',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 20px; --rt-avatar-ring: var(--rt-bg)">
          <span class="rt-avatar rt-avatar--lg"><img src="${img('sekar')}" alt="Sekar Ayunda"><span class="rt-avatar__status" title="Tersedia"></span></span>
          <span class="rt-avatar rt-avatar--lg"><img src="${img('bima')}" alt="Bima Santoso"><span class="rt-avatar__status" data-status="away" title="Sedang pergi"></span></span>
          <span class="rt-avatar rt-avatar--lg"><img src="${img('lestari')}" alt="Lestari Widodo"><span class="rt-avatar__status" data-status="busy" title="Jangan ganggu"></span></span>
          <span class="rt-avatar rt-avatar--lg"><img src="${img('galih')}" alt="Galih Wicaksono"><span class="rt-avatar__status" data-status="off" title="Tidak aktif"></span></span>
          <span class="rt-avatar rt-avatar--lg rt-avatar--ring"><img src="${img('intan')}" alt="Intan Permatasari"></span>
        </div>` },
    { id: 'tumpukan', title: 'Tumpukan', text: 'Merenggang waktu kursor masuk, jadi tiap muka kebagian.',
      html: `
        <div class="rt-stack" style="--gap: 16px; align-items: center">
          <div class="rt-avatars" style="--rt-avatar: clamp(48px, 15cqi, 76px); --rt-avatar-ring: var(--rt-bg)">
            ${[['raka', 'Raka Pradipta'], ['sekar', 'Sekar Ayunda'], ['yusuf', 'Yusuf Maulana'], ['intan', 'Intan Permatasari'], ['tari', 'Tari Handayani']].map(([f, n]) => av(f, n)).join('\n            ')}
            <span class="rt-avatar rt-avatars__more">+9</span>
          </div>
          <p class="rt-muted">14 orang lagi ngantre es doger</p>
        </div>` },
    { id: 'orang', title: 'Orang', text: 'Avatar plus nama dan keterangan. Dipakai di tabel, menu, dan daftar.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 240px; --gap: 14px">
          ${[['nadia', 'Nadia Prameswari', 'Kendali mutu', 'away'], ['yusuf', 'Yusuf Maulana', 'Manajer gudang', ''], ['tari', 'Tari Handayani', 'Pelanggan tetap', 'busy']].map(([f, n, m, s]) => `<div class="rt-card rt-row rt-row--between rt-row--nowrap" style="flex-direction: row; padding: 16px 14px 20px 18px; --rt-avatar-ring: var(--rt-surface)">
            <div class="rt-person"><span class="rt-avatar"><img src="${img(f)}" alt=""><span class="rt-avatar__status"${s ? ` data-status="${s}"` : ''}></span></span><span><span class="rt-person__name">${n}</span><span class="rt-person__meta">${m}</span></span></div>
            <button class="rt-btn rt-btn--icon rt-btn--sm" type="button" aria-label="Chat ${n.split(' ')[0]}">${i('chat-circle')}</button>
          </div>`).join('\n          ')}
        </div>` },
  ],
  classes: [['rt-avatar', 'Berisi `<img>`, inisial, atau ikon.'], ['rt-avatar--xs --sm --lg --xl --2xl', '24, 32, 56, 76, dan 100 px. Bawaan 40 px.'], ['rt-avatar--square --ring', 'Sudut membulat, atau cincin cerita.'], ['rt-avatar__status', '`data-status`: `away`, `busy`, `off`. Tanpa atribut berarti tersedia.'], ['rt-avatars', 'Tumpukan. Sisa jumlah memakai `rt-avatars__more`.'], ['rt-person', 'Avatar dengan `__name` dan `__meta`.']],
  attrs: [['data-mood', '–', 'Muka pengganti foto. Semua suasana hati di halaman Face bisa dipakai.'], ['data-rasa', '–', 'Warna jelinya.']],
  vars: [['--rt-avatar', 'Ukuran bebas, misalnya `clamp(48px, 15cqi, 76px)`. Tulis di avatarnya atau di induknya.'], ['--h', 'Hue latar inisial, 0–360.'], ['--rt-avatar-ring', 'Warna celah di sekitar status dan tumpukan. Samakan dengan latarnya.']],
});
})();
