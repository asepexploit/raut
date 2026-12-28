(() => {
const { i, av, img, wajah, muka } = DOCS;

/* Versi terbuka: daftar select dan kalender dirakit komponennya sendiri, jadi salinannya diambil dari sana */
const daftar = (id) => ({ by: id, live: (into) => { const s = Raut.get(into.querySelector(id), 'select'); s.render(); return s.pop; }, dekat: (into) => Raut.get(into.querySelector(id), 'select').btn, klik: (into) => Raut.get(into.querySelector(id), 'select').btn, lebar: true });
const tanggal = (id) => ({ by: id, live: (into) => Raut.get(into.querySelector(id), 'datepicker').pop, dekat: (into) => into.querySelector(id).closest('.rt-field') });

/* ── Input ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'input', name: 'Input', group: 'Formulir', icon: 'textbox', short: 'teks, imbuhan, pencarian, angka', keywords: 'form field text search number textarea',
  lead: 'Mangkuk buat diisi huruf. Diklik, isinya langsung terang dan cincinnya membal keluar.',
  css: ['field'], js: ['fields'],
  examples: [
    { id: 'dasar', title: 'Dasar', text: 'Label selalu di atas. Petunjuk minggir waktu pesan galat muncul, jadi tinggi formulirnya nggak lompat-lompat.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 240px; --gap: 20px">
          <div class="rt-field">
            <label class="rt-label" for="nama">Nama kedai</label>
            <input class="rt-input" id="nama" placeholder="Warung Kenyal">
            <p class="rt-hint">Muncul di struk dan faktur.</p>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="surel" data-required>Email penagihan</label>
            <div class="rt-input">
              ${i('envelope-simple')}
              <input id="surel" type="email" value="raka@sudut" aria-invalid="true" aria-describedby="surel-galat">
            </div>
            <p class="rt-error" id="surel-galat">Tulis alamat lengkap, misalnya nama@contoh.id</p>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="kode">Kode pelanggan</label>
            <input class="rt-input" id="kode" value="KS-0148" readonly>
            <p class="rt-hint">Dibuatin otomatis, nggak bisa diubah.</p>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="cabang">Cabang</label>
            <input class="rt-input" id="cabang" value="Dago Atas" disabled>
          </div>
        </div>` },
    { id: 'imbuhan', title: 'Imbuhan', text: 'Satuan, mata uang, alamat, dan tombol numpang di dalam bingkai. Klik di mana pun, fokusnya tetap ke isian.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 240px; --gap: 20px">
          <div class="rt-field">
            <label class="rt-label" for="harga">Harga jual</label>
            <div class="rt-input"><span class="rt-input__affix">Rp</span><input id="harga" inputmode="numeric" value="18.000"><span class="rt-input__affix">/ gelas</span></div>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="toko">Alamat toko</label>
            <div class="rt-input"><span class="rt-input__affix rt-input__affix--box">kenyal.id/</span><input id="toko" value="warung-kenyal"></div>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="tautan">Tautan undangan</label>
            <div class="rt-input">${i('link-simple')}<input id="tautan" value="kenyal.id/u/8fk2" readonly><button class="rt-input__btn" type="button" aria-label="Salin tautan" data-rt-copy="#tautan">${i('copy')}</button></div>
          </div>
        </div>` },
    { id: 'cari', title: 'Cari sambil ngetik', text: '`data-clear` nambah tombol hapus begitu ada isinya. Daftarnya disaring tiap huruf.', align: 'center',
      html: `
        <div class="rt-card" style="width: min(420px, 100%)">
          <div style="padding: 14px">
            <div class="rt-input" data-rt="input" data-clear="true">
              ${i('magnifying-glass')}
              <input type="search" id="cari-rasa" placeholder="Cari rasa" aria-label="Cari rasa" aria-controls="hasil">
            </div>
          </div>
          <ul class="rt-list rt-list--hover" id="hasil" aria-live="polite"></ul>
        </div>`,
      js: `
        const menu = [
          ['Es Doger', 'Santan, tape, nangka'], ['Cincau Hitam', 'Daun cincau, jahe'],
          ['Cendol Dawet', 'Pandan, gula aren'], ['Blau Soda', 'Soda, kelapa biru'], ['Lemon Selasih', 'Lemon, selasih'],
        ];
        const isian = document.querySelector('#cari-rasa');
        const hasil = document.querySelector('#hasil');

        function tampilkan() {
          const kata = isian.value.trim().toLowerCase();
          const cocok = menu.filter((b) => b.join(' ').toLowerCase().includes(kata)).slice(0, 4);
          hasil.replaceChildren(...cocok.map(([nama, rasa]) =>
            Raut.h('li.rt-list__item', null, Raut.h('span.rt-list__main', null, Raut.h('b', null, nama), Raut.h('small', null, rasa)))));
          if (!cocok.length) hasil.append(Raut.h('li.rt-list__item.rt-muted', null, 'Nggak ketemu. Coba nama es atau topping.'));
        }
        isian.addEventListener('input', tampilkan);
        tampilkan();` },
    { id: 'textarea', title: 'Textarea', text: 'Melar ngikutin isi. Tambah `data-counter` buat ngitung karakter, atau `rt-input--area` buat naruh tombol di dalam bingkai.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 280px; --gap: 20px">
          <div class="rt-field">
            <div class="rt-field__row"><label class="rt-label" for="catatan">Catatan dapur</label><span class="rt-hint" id="hitung"></span></div>
            <textarea class="rt-input" id="catatan" rows="3" maxlength="180" data-rt="input" data-counter="#hitung">Santan masuk belakangan. Api kecil, aduk terus, jangan ditinggal main HP.</textarea>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="balas">Balas ulasan</label>
            <div class="rt-input rt-input--area">
              <textarea id="balas" rows="2" placeholder="Bales Tari yang ngasih bintang 5"></textarea>
              <div class="rt-input__bar">
                <button class="rt-btn rt-btn--ghost rt-btn--icon rt-btn--sm" type="button" aria-label="Lampirkan berkas">${i('paperclip')}</button>
                <button class="rt-btn rt-btn--ghost rt-btn--icon rt-btn--sm" type="button" aria-label="Sebut rekan">${i('at')}</button>
                <button class="rt-btn rt-btn--solid rt-btn--sm rt-push" type="button">Kirim</button>
              </div>
            </div>
          </div>
        </div>` },
    { id: 'angka', title: 'Angka', text: 'Tahan tombolnya biar jalan terus. Panah atas bawah satu langkah, Page Up dan Page Down sepuluh. Kebanyakan gula? Jelinya pusing.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 600px; margin-inline: auto; gap: 20px">
          <div class="rt-row" style="--gap: 24px">
            <div class="rt-field" style="width: 160px">
              <label class="rt-label" for="dus">Gelas</label>
              <div class="rt-input rt-number" data-rt="number">
                <button type="button" aria-label="Kurangi">${i('minus')}</button>
                <input id="dus" type="number" value="13" min="0" max="36">
                <button type="button" aria-label="Tambah">${i('plus')}</button>
              </div>
            </div>
            <div class="rt-field" style="width: 160px">
              <label class="rt-label" for="gula">Gula (sendok)</label>
              <div class="rt-input rt-number" data-rt="number">
                <button type="button" aria-label="Kurangi">${i('minus')}</button>
                <input id="gula" type="number" value="1.5" min="0" max="5" step="0.5">
                <button type="button" aria-label="Tambah">${i('plus')}</button>
              </div>
            </div>
          </div>
          <div class="rak" id="rak" aria-hidden="true"></div>
        </div>`,
      css: `
        .rak { display: flex; flex-wrap: wrap; align-content: flex-start; gap: 6px; min-height: 92px; --rt-face: 40px; }
        .rak > * { animation: rt-pop var(--rt-t-4) var(--rt-spring); }`,
      js: `
        const dus = document.querySelector('#dus'), gula = document.querySelector('#gula'), rak = document.querySelector('#rak');
        const rasa = ['karet', 'jeruk', 'lemon', 'apel', 'soda', 'anggur'];
        const mood = ['sedih', 'biasa', 'senang', 'girang', 'mangap', 'pusing'];
        function susun() {
          while (rak.children.length > Number(dus.value)) rak.lastChild.remove();
          while (rak.children.length < Number(dus.value)) rak.append(Raut.h('i.rt-muka', { dataset: { rasa: rasa[rak.children.length % 6] } }));
          for (const g of rak.children) g.dataset.mood = mood[Math.round(gula.value)];
        }
        for (const isian of [dus, gula]) isian.addEventListener('input', susun);
        susun();` },
    { id: 'mengambang', title: 'Label mengapung', text: 'Buat formulir pendek yang padat. `placeholder=" "` wajib ada supaya CSS tahu isiannya masih kosong.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 220px">
          <div class="rt-field rt-field--float"><input class="rt-input" id="fl-nama" placeholder=" " autocomplete="name"><label class="rt-label" for="fl-nama">Nama lengkap</label></div>
          <div class="rt-field rt-field--float"><input class="rt-input" id="fl-kota" placeholder=" " value="Bandung"><label class="rt-label" for="fl-kota">Kota</label></div>
          <div class="rt-field rt-field--float"><input class="rt-input" id="fl-telp" type="tel" placeholder=" "><label class="rt-label" for="fl-telp">Nomor telepon</label></div>
        </div>` },
    { id: 'ukuran', title: 'Ukuran', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 180px; align-items: end">
          <input class="rt-input rt-input--sm" placeholder="Kecil, 36 px" aria-label="Kecil">
          <input class="rt-input" placeholder="Sedang, 44 px" aria-label="Sedang">
          <input class="rt-input rt-input--lg" placeholder="Besar, 54 px" aria-label="Besar">
        </div>` },
  ],
  classes: [['rt-field', 'Pembungkus label, isian, petunjuk, dan galat.'], ['rt-label', 'Label. Tambahkan `data-required` untuk penanda wajib.'], ['rt-hint, rt-error', 'Petunjuk dan pesan galat.'], ['rt-input', 'Langsung pada `<input>`, `<textarea>`, `<select>`, atau sebagai bingkai di sekelilingnya.'], ['rt-input--sm --lg --area', 'Ukuran, atau bingkai bertingkat dengan `rt-input__bar`.'], ['rt-input__affix, --box', 'Satuan di dalam bingkai, polos atau berkotak.'], ['rt-field--float', 'Label mengapung. Labelnya ditulis setelah isian.'], ['rt-number', 'Bingkai angka dengan dua tombol.']],
  attrs: [['data-rt="input"', '–', 'Mengaktifkan opsi di bawah.'], ['data-clear', '`false`', 'Tombol hapus di dalam bingkai.'], ['data-counter', '–', 'Selektor elemen penghitung karakter.'], ['data-rt="number"', '–', 'Membaca `min`, `max`, dan `step` dari isiannya.'], ['aria-invalid="true"', '–', 'Menampilkan keadaan galat.']],
  events: [['rt:clear', 'Tombol hapus ditekan.', '–']],
  keys: [['↑ ↓', 'Angka naik atau turun satu langkah.'], ['PgUp PgDn', 'Sepuluh langkah.']],
});

/* ── Select ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'select', name: 'Select', group: 'Formulir', icon: 'list-checks', short: 'cari, grup, banyak pilihan', keywords: 'combobox dropdown multiple multi-select tags autocomplete',
  shape: 'awan', lead: 'Dibangun di atas `<select>` asli. JavaScript-nya gagal dimuat? Formulirnya tetap bisa diisi dan dikirim.',
  css: ['select', 'field'], js: ['select'],
  examples: [
    { id: 'tunggal', title: 'Satu pilihan', text: 'Ikon dan keterangan diambil dari `data-icon` dan `data-note` di tiap `<option>`.', peekAs: 'pop', peek: [daftar('#proses'), daftar('#gudang')],
      html: `
        <div class="rt-auto" style="--min: 240px; --gap: 20px; width: 600px; max-width: 100%">
          <div class="rt-field">
            <label class="rt-label" for="proses">Topping</label>
            <select id="proses" data-rt="select" data-placeholder="Pilih topping">
              <option value=""></option>
              <option value="tape" data-icon="flask" data-note="Asem, agak nendang">Tape ketan</option>
              <option value="nangka" data-icon="sun" data-note="Wangi sampai ke parkiran">Nangka</option>
              <option value="selasih" data-icon="drop" data-note="Kecil tapi ribut">Selasih</option>
              <option value="cincau" data-icon="leaf" data-note="Adem, nggak neko-neko">Cincau hitam</option>
            </select>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="gudang">Gudang</label>
            <select id="gudang" data-rt="select" data-clearable="true">
              <option value="">Semua gudang</option>
              <option value="bdg" selected>Bandung</option>
              <option value="jkt">Jakarta</option>
              <option value="dps" disabled>Denpasar (tutup)</option>
            </select>
            <p class="rt-hint">Silangnya buat ngosongin.</p>
          </div>
        </div>` },
    { id: 'cari', title: 'Pencarian dan grup', text: 'Kolom cari nongol sendiri kalau pilihannya lebih dari sembilan. Ngetik loncat-loncat juga ketemu: coba `dgt` buat Doger Tape.', peekAs: 'pop', peek: daftar('#menu'),
      html: `
        <div class="rt-field" style="width: 340px; max-width: 100%">
          <label class="rt-label" for="menu">Rasa</label>
          <select id="menu" data-rt="select" data-placeholder="Cari dari 12 rasa">
            <option value=""></option>
            <optgroup label="Klasik"><option>Es Doger</option><option>Doger Tape</option><option>Es Teler</option><option>Leci Mawar</option><option>Es Campur</option></optgroup>
            <optgroup label="Buah"><option>Lemon Selasih</option><option>Mangga Ketan</option><option>Cendol Dawet</option></optgroup>
            <optgroup label="Bikin kaget"><option>Cincau Hitam</option><option>Blau Soda</option><option>Kelapa Muda</option><option>Alpukat Kerok</option></optgroup>
          </select>
        </div>` },
    { id: 'banyak', title: 'Banyak pilihan', text: 'Cukup tambah `multiple`. Backspace pertama menandai kepingan terakhir, Backspace kedua ngehapus.', peekAs: 'pop', peek: [daftar('#penerima'), daftar('#rasa')],
      html: `
        <div class="rt-auto" style="--min: 270px; --gap: 20px; width: 660px; max-width: 100%">
          <div class="rt-field">
            <label class="rt-label" for="rasa">Isi gelas</label>
            <select id="rasa" name="rasa" multiple data-rt="select" data-creatable="true" data-placeholder="Pilih atau tulis sendiri">
              <option selected>Cendol</option><option selected>Tape</option><option>Nangka</option><option>Alpukat</option><option>Kolang-kaling</option><option>Kacang merah</option><option>Gula aren</option>
            </select>
            <p class="rt-hint">Isinya belum ada? Ketik aja, nanti kebikin.</p>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="penerima">Terima laporan</label>
            <select id="penerima" multiple data-rt="select" data-max="3" data-select-all="true" data-placeholder="Maksimal 3 orang">
              <option selected data-note="Pemilik">Raka Pradipta</option><option selected data-note="Kepala dapur">Sekar Ayunda</option><option data-note="Gudang">Yusuf Maulana</option><option data-note="Kendali mutu">Nadia Prameswari</option><option data-note="Keuangan">Intan Permatasari</option>
            </select>
            <p class="rt-hint">Dibatasi dengan <code class="rt-inline">data-max="3"</code>.</p>
          </div>
        </div>` },
    { id: 'polos', title: 'Tanpa JavaScript', text: 'Kelas `rt-input` di `<select>` biasa. Pilihan paling aman buat ponsel dan formulir panjang.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 200px">
          <div class="rt-field"><label class="rt-label" for="zona">Zona waktu</label><select class="rt-input" id="zona"><option>WIB, Jakarta</option><option>WITA, Makassar</option><option>WIT, Jayapura</option></select></div>
          <div class="rt-field"><label class="rt-label" for="satuan">Ukuran gelas</label><select class="rt-input" id="satuan"><option>Kecil, 300 ml</option><option>Gede, 500 ml</option></select></div>
        </div>` },
  ],
  attrs: [['data-rt="select"', '–', 'Pasang pada `<select>`, tunggal maupun `multiple`.'], ['data-placeholder', 'opsi kosong pertama', 'Teks saat belum ada pilihan.'], ['data-search', 'otomatis', '`true` atau `false` untuk memaksa kolom cari.'], ['data-clearable', '`false`', 'Tombol silang pada pilihan tunggal.'], ['data-creatable', '`false`', 'Mengizinkan pilihan baru.'], ['data-max', '`0`', 'Batas jumlah pilihan. Nol berarti bebas.'], ['data-select-all', '`false`', 'Tombol pilih semua di kaki daftar.'], ['data-size', '–', '`sm` atau `lg`.'], ['data-icon, data-note', '–', 'Pada `<option>`: ikon dan keterangan kecil.']],
  methods: [["Raut.select('#proses').value", 'Membaca atau mengisi nilai. Pada `multiple`, nilainya berupa larik.'], ['.open() .close()', 'Membuka dan menutup daftar.']],
  events: [['change', 'Nilai berubah. Ini event asli `<select>`.', '–'], ['rt:open, rt:close', 'Daftar dibuka atau ditutup.', '–'], ['rt:create', 'Pilihan baru dibuat. Bisa dibatalkan dengan `preventDefault()`.', 'option, value']],
  keys: [['↓ ↑', 'Membuka daftar, lalu berpindah pilihan.'], ['Enter', 'Memilih.'], ['Esc', 'Menutup tanpa mengubah.'], ['Home End', 'Pilihan pertama atau terakhir.'], ['A–Z', 'Melompat ke pilihan yang berawalan huruf itu.'], ['Backspace', 'Menghapus kepingan terakhir, atau mengosongkan bila `clearable`.']],
});

/* ── Choice ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'choice', name: 'Pilihan', group: 'Formulir', icon: 'toggle-right', short: 'checkbox, radio, switch, chip', keywords: 'toggle centang pilihan segmented chip checkbox radio switch saklar',
  shape: 'bulat', mood: 'tidur', lead: 'Checkbox, radio, dan switch yang punya perasaan. Dalamnya tetap `<input>` asli, jadi formulir dan pembaca layar jalan seperti biasa.',
  css: ['choice'], js: ['fields', 'nav'],
  examples: [
    { id: 'checkbox', title: 'Checkbox', text: 'Induknya ngikut anak-anaknya, termasuk waktu baru sebagian yang dicentang. Tukang lapornya juga ngikut.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 580px; margin-inline: auto">
          <div class="rt-row rt-row--between rt-row--nowrap" style="--gap: 24px">
            <fieldset class="rt-choices" id="ringkasan">
              <legend class="rt-h3" style="margin-bottom: 16px">Kirim ringkasan</legend>
              <label class="rt-choice"><input class="rt-check" type="checkbox" data-rt="checkall" data-items=".ringkas"><span class="rt-choice__text">Semua laporan</span></label>
              <div class="rt-choices" style="margin-inline-start: 27px">
                <label class="rt-choice"><input class="rt-check ringkas" type="checkbox" checked><span class="rt-choice__text">Penjualan harian<small>Setiap pukul 21.00</small></span></label>
                <label class="rt-choice"><input class="rt-check ringkas" type="checkbox" checked><span class="rt-choice__text">Stok menipis<small>Kalau sisanya kurang dari 20 gelas</small></span></label>
                <label class="rt-choice"><input class="rt-check ringkas" type="checkbox"><span class="rt-choice__text">Ulasan pelanggan<small>Setiap Senin pagi</small></span></label>
              </div>
            </fieldset>
            <i class="rt-face" id="pelapor" data-rt="face" data-shape="bunga" data-mood="senang" data-rasa="lemon" style="--rt-face: clamp(84px, 27cqi, 164px)"></i>
          </div>
        </div>`,
      js: `
        const pelapor = Raut.get('#pelapor');
        document.querySelector('#ringkasan').addEventListener('change', () => {
          const n = document.querySelectorAll('.ringkas:checked').length;
          pelapor.mood(['sedih', 'biasa', 'senang', 'girang'][n]).hop(n / 3);
        });` },
    { id: 'radio', title: 'Radio', text: 'Bolanya jatuh ke mangkuk yang kamu pilih. Yang di sebelahnya bergetar sesuai pilihanmu, pakai `Raut.springEase()`.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 580px; margin-inline: auto">
          <div class="rt-row rt-row--between rt-row--nowrap" style="--gap: 24px">
            <fieldset class="rt-choices" id="tingkat">
              <legend class="rt-h3" style="margin-bottom: 16px">Mau sekenyal apa?</legend>
              <label class="rt-choice"><input class="rt-radio" type="radio" name="tingkat" value="0.05"><span class="rt-choice__text">Lembek<small>Tinggal seruput, nggak perlu usaha</small></span></label>
              <label class="rt-choice"><input class="rt-radio" type="radio" name="tingkat" value="0.55" checked><span class="rt-choice__text">Kenyal<small>Dikunyah tiga kali, pas</small></span></label>
              <label class="rt-choice"><input class="rt-radio" type="radio" name="tingkat" value="1"><span class="rt-choice__text">Kenyal pol<small>Rahang ikut olahraga</small></span></label>
              <label class="rt-choice"><input class="rt-radio" type="radio" name="tingkat" value="2" disabled><span class="rt-choice__text">Bola bekel<small>Cuma ada di paket Pabrik</small></span></label>
            </fieldset>
            <i class="rt-face" id="agar" data-rt="face" data-shape="kotak" data-mood="senang" data-rasa="stroberi" style="--rt-face: clamp(84px, 27cqi, 164px); transform-origin: 50% 92%"></i>
          </div>
        </div>`,
      js: `
        const agar = document.querySelector('#agar');
        document.querySelector('#tingkat').addEventListener('change', (e) => {
          const kenyal = Number(e.target.value);
          agar.animate({ transform: ['scale(1.42, .54)', 'none'] }, { duration: 1100, easing: Raut.springEase(kenyal) });
          Raut.get(agar).mood(kenyal > 0.9 ? 'pusing' : 'kaget', 900);
        });` },
    { id: 'switch', title: 'Switch', text: 'Dimatikan dia tidur, dinyalakan dia bangun. Buat setelan yang langsung berlaku. Kalau masih nunggu tombol Simpan, pakai checkbox.', align: 'fill',
      html: `
        <div class="rt-card" style="max-width: 460px; margin-inline: auto">
          <div class="rt-settings">
            <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Terima pesanan daring<small>Warung tampil sebagai buka</small></span><input class="rt-switch" type="checkbox" role="switch" checked></label>
            <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Cetak struk otomatis<small>Setiap kali pembayaran diterima</small></span><input class="rt-switch" type="checkbox" role="switch" checked></label>
            <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Mode liburan<small>Pesanan baru ditahan sampai kamu balik</small></span><input class="rt-switch" type="checkbox" role="switch"></label>
          </div>
        </div>` },
    { id: 'chip', title: 'Chip', text: 'Checkbox yang nyamar jadi kata. Pas buat saringan. Yang nggak kepilih ketiduran.', align: 'fill',
      html: `
        <div class="rt-stack" id="saring" style="--gap: 26px; align-items: center">
          <div class="rt-chips" role="group" aria-label="Saring isi gelas" style="justify-content: center">
            ${['Santan', 'Gula aren', 'Soda', 'Buah', 'Tape'].map((x) => `<label class="rt-chip"><input type="checkbox" value="${x}">${x}</label>`).join('\n            ')}
          </div>
          <div class="rt-row rt-row--center" style="--gap: 18px; --rt-face: clamp(64px, 14cqi, 92px)">
            ${[['Doger', 'bunga', 'karet', 'Santan, Tape, Buah'], ['Cendol', 'tetes', 'apel', 'Santan, Gula aren'], ['Blau', 'bulat', 'soda', 'Soda, Buah'], ['Lemon', 'bintang', 'lemon', 'Soda, Buah'], ['Cincau', 'awan', 'kola', 'Gula aren'], ['Alpukat', 'kotak', 'jeruk', 'Santan, Gula aren, Buah']].map(([n, s, r, isi]) => `<div class="rt-stack" style="--gap: 8px; align-items: center"><i class="rt-face" data-rt="face" data-shape="${s}" data-mood="senang" data-rasa="${r}" data-isi="${isi}"></i><b>${n}</b></div>`).join('\n            ')}
          </div>
          <p class="rt-muted" id="cocok" aria-live="polite">6 menu siap diseruput</p>
        </div>`,
      js: `
        const saring = document.querySelector('#saring');
        saring.addEventListener('change', () => {
          const pilih = [...saring.querySelectorAll('input:checked')].map((c) => c.value);
          let cocok = 0;
          for (const m of saring.querySelectorAll('[data-isi]')) {
            const ya = pilih.every((p) => m.dataset.isi.includes(p));
            m.dataset.mood = ya ? (pilih.length ? 'girang' : 'senang') : 'tidur';
            cocok += ya;
          }
          document.querySelector('#cocok').textContent = cocok ? \`\${cocok} menu siap diseruput\` : 'Belum ada yang isinya begitu';
        });` },
    { id: 'segmented', title: 'Segmented', text: 'Dua sampai lima pilihan yang gantian. Jelinya meluncur dan melar di jalan.', align: 'fill',
      html: `
        <figure class="rt-card langit" id="langit" data-waktu="siang" style="max-width: 660px; margin-inline: auto">
          ${['fajar', 'siang', 'senja', 'malam'].map((w) => `<img src="${img(w)}" alt="" data-w="${w}">`).join('\n          ')}
          <figcaption>
            <div class="rt-seg" data-rt="segmented" aria-label="Waktu">
              ${[['fajar', 'Fajar'], ['siang', 'Siang'], ['senja', 'Senja'], ['malam', 'Malam']].map(([v, t]) => `<label><input type="radio" name="waktu" value="${v}"${v === 'siang' ? ' checked' : ''}>${t}</label>`).join('\n              ')}
            </div>
          </figcaption>
        </figure>`,
      css: `
        .langit { display: grid; overflow: clip; }
        .langit > * { grid-area: 1 / 1; }
        .langit > img { width: 100%; aspect-ratio: 16 / 8.4; object-fit: cover; opacity: 0; scale: 1.12; transition: opacity .5s, scale 1.1s var(--rt-spring-soft); }
        .langit[data-waktu="fajar"] > [data-w="fajar"], .langit[data-waktu="siang"] > [data-w="siang"],
        .langit[data-waktu="senja"] > [data-w="senja"], .langit[data-waktu="malam"] > [data-w="malam"] { opacity: 1; scale: 1; }
        .langit > figcaption { place-self: end center; margin-bottom: 18px; border-radius: 99px; background: var(--rt-surface); }`,
      js: `
        document.querySelector('#langit').addEventListener('rt:change', (e) => {
          e.currentTarget.dataset.waktu = e.detail.value;
        });` },
    { id: 'ukuran', title: 'Ukuran, rasa, dan versi polos', text: '`rt-switch--plain` buat yang nggak mau ditatap balik.',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 22px">
          <input class="rt-check rt-check--sm" type="checkbox" checked aria-label="Checkbox kecil">
          <input class="rt-check" type="checkbox" checked aria-label="Checkbox sedang">
          <input class="rt-check rt-check--lg rt-tone-success" type="checkbox" checked aria-label="Checkbox besar">
          <input class="rt-radio rt-tone-danger" type="radio" checked aria-label="Radio merah">
          <input class="rt-switch rt-switch--sm" type="checkbox" role="switch" checked aria-label="Switch kecil">
          <input class="rt-switch rt-tone-success" type="checkbox" role="switch" checked aria-label="Switch hijau">
          <input class="rt-switch rt-switch--lg" data-rasa="lemon" type="checkbox" role="switch" checked aria-label="Switch besar">
          <input class="rt-switch rt-switch--plain" type="checkbox" role="switch" checked aria-label="Switch polos">
        </div>` },
  ],
  classes: [['rt-check, rt-radio, rt-switch', 'Pada `<input>`. Ukuran `--sm` dan `--lg`.'], ['rt-switch--plain', 'Saklar tanpa wajah.'], ['rt-choice', 'Label berisi kontrol dan `rt-choice__text`. `--end` menaruh kontrol di kanan.'], ['rt-choices, rt-settings', 'Kumpulan pilihan, atau daftar pengaturan bergaris.'], ['rt-chips, rt-chip', 'Pilihan sebagai kata.'], ['rt-seg', 'Segmented. Varian `--sm` dan `--block`.']],
  attrs: [['data-rt="checkall"', '–', 'Checkbox induk. `data-items` berisi selektor anaknya.'], ['data-rt="segmented"', '–', 'Jempol yang meluncur.']],
  events: [['change', 'Event asli dari `<input>`.', '–'], ['rt:change', 'Pilihan segmented berganti.', 'value']],
  keys: [['Space', 'Mencentang atau menyalakan.'], ['← →', 'Berpindah di antara radio dan segmented.']],
});

/* ── Slider ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'slider', name: 'Slider', group: 'Formulir', icon: 'sliders-horizontal', short: 'nilai tunggal dan rentang', keywords: 'range geser penggeser harga',
  shape: 'bulat', mood: 'senang', lead: 'Didorong ke kanan makin senang, ke kiri makin manyun. Dalamnya tetap `<input type="range">`, jadi papan ketik dan layar sentuh sudah beres.',
  css: ['slider'], js: ['fields'],
  examples: [
    { id: 'tunggal', title: 'Satu nilai', text: 'Geser ke dua ujungnya, terus lihat yang di dalam kulkas.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 560px; margin-inline: auto; gap: 14px">
          <div class="rt-row rt-row--between rt-row--nowrap">
            <div>
              <label class="rt-label" for="suhu">Suhu kulkas</label>
              <output class="rt-display rt-num" id="suhu-nilai" style="display: block; font-size: 4.75rem"></output>
              <p class="rt-muted" id="suhu-kata"></p>
            </div>
            <i class="rt-face" id="isi-kulkas" data-rt="face" data-shape="kotak" style="--rt-face: clamp(110px, 30cqi, 168px)"></i>
          </div>
          <input class="rt-slider" id="suhu" type="range" min="0" max="12" value="4" data-rt="slider" data-output="#suhu-nilai" data-unit="°">
        </div>`,
      js: `
        const suhu = document.querySelector('#suhu'), jeli = document.querySelector('#isi-kulkas');
        function rasakan() {
          const t = Number(suhu.value);
          const [mood, kata] = t < 2 ? ['pusing', 'Beku. Giginya gemeretak.'] : t < 7 ? ['senang', 'Pas. Jelinya anteng.'] : ['mangap', 'Kepanasan. Mulai lumer.'];
          jeli.dataset.mood = mood;
          jeli.style.setProperty('--j', \`color-mix(in oklch, var(--rt-soda), var(--rt-stroberi) \${Math.round(t / 12 * 100)}%)\`);
          document.querySelector('#suhu-kata').textContent = kata;
        }
        suhu.addEventListener('input', rasakan);
        rasakan();` },
    { id: 'skala', title: 'Dengan skala', text: 'Skalanya bebas diisi apa aja, termasuk muka.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 560px; margin-inline: auto; gap: 16px">
          <label class="rt-h3" for="laper">Laper level berapa?</label>
          <input class="rt-slider rt-slider--plain" id="laper" type="range" min="1" max="5" value="3" data-rt="slider">
          <div class="rt-slider-ticks laper" id="laper-skala" aria-hidden="true">
            ${[['tidur', 'soda', 'Kenyang'], ['biasa', 'apel', 'Lumayan'], ['mikir', 'lemon', 'Laper'], ['mangap', 'jeruk', 'Banget'], ['marah', 'stroberi', 'Awas']].map(([m, r, t]) => `<span>${muka(m, r)}${t}</span>`).join('\n            ')}
          </div>
        </div>`,
      css: `
        .laper { --rt-face: 40px; }
        .laper > span { display: grid; justify-items: center; gap: 8px; opacity: .55; transition: opacity .2s, scale .6s var(--rt-spring); }
        .laper > span[data-on] { opacity: 1; scale: 1.24; }`,
      js: `
        const laper = document.querySelector('#laper'), skala = document.querySelector('#laper-skala').children;
        const tandai = () => [...skala].forEach((s, n) => s.toggleAttribute('data-on', n === laper.value - 1));
        laper.addEventListener('input', tandai);
        tandai();` },
    { id: 'rentang', title: 'Rentang', text: 'Dua jempol yang nggak bisa saling nyalip. `data-gap` ngatur jarak minimumnya, `rt:input` cukup buat nyalain sebarannya.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 560px; margin-inline: auto; gap: 6px">
          <div class="rt-row rt-row--between"><span class="rt-h3" id="lbl-harga">Harga per gelas</span><output class="rt-num rt-strong" id="harga-nilai"></output></div>
          <div class="sebaran" id="sebaran" aria-hidden="true">${[1, 1, 2, 3, 5, 8, 11, 14, 17, 19, 16, 13, 11, 9, 8, 6, 5, 4, 3, 2, 2, 1, 1, 1, 1].map((n) => `<i style="--v: ${n}"></i>`).join('')}</div>
          <div class="rt-range" id="harga" role="group" aria-labelledby="lbl-harga" data-rt="range" data-output="#harga-nilai" data-format="idr" data-gap="4000">
            <input type="range" min="0" max="50000" step="1000" value="12000" aria-label="Harga terendah">
            <input type="range" min="0" max="50000" step="1000" value="34000" aria-label="Harga tertinggi">
          </div>
          <p class="rt-muted" style="margin-top: 6px"><b class="rt-num" id="harga-cocok"></b> menu masuk rentang ini</p>
        </div>`,
      css: `
        .sebaran { display: flex; align-items: flex-end; gap: 3px; height: 104px; padding-inline: 12px; }
        .sebaran > i { flex: 1; height: calc(var(--v) * 5%); border-radius: 8px 8px 3px 3px; background: var(--rt-wash-2); transform-origin: bottom; transition: background-color .15s, scale .6s var(--rt-spring); }
        .sebaran > [data-on] { background: var(--rt-accent); scale: 1 1.05; }`,
      js: `
        const harga = Raut.range('#harga'), batang = [...document.querySelector('#sebaran').children];
        function hitung() {
          const [a, b] = harga.value;
          let menu = 0;
          batang.forEach((el, n) => {
            const di = n * 2000 + 1000, masuk = di >= a && di <= b; // tiap batang mewakili Rp 2.000
            el.toggleAttribute('data-on', masuk);
            if (masuk) menu += Number(el.style.getPropertyValue('--v'));
          });
          document.querySelector('#harga-cocok').textContent = menu;
        }
        harga.el.addEventListener('rt:input', hitung);
        hitung();` },
    { id: 'jumbo', title: 'Jumbo', text: 'Kalau satu halaman isinya cuma satu pertanyaan, biar mukanya kelihatan jelas.', align: 'fill',
      html: `
        <div class="rt-stack" style="max-width: 560px; margin-inline: auto; --gap: 4px">
          <div class="rt-row rt-row--between"><label class="rt-h3" for="puas">Es kemarin gimana?</label><output class="rt-h3" id="puas-nilai"></output></div>
          <input class="rt-slider rt-slider--lg" data-rasa="jeruk" id="puas" type="range" value="82" data-rt="slider" data-output="#puas-nilai" data-unit=" dari 100">
        </div>` },
    { id: 'nada', title: 'Rasa, polos, dan nonaktif', text: '`rt-slider--plain` jempolnya jeli biasa, tanpa muka.', align: 'fill',
      html: `
        <div class="rt-stack" style="max-width: 420px; margin-inline: auto; --gap: 20px">
          <input class="rt-slider" data-rasa="apel" type="range" value="68" data-rt="slider" aria-label="Rasa apel">
          <input class="rt-slider" data-rasa="stroberi" type="range" value="42" data-rt="slider" aria-label="Rasa stroberi">
          <input class="rt-slider rt-slider--plain" type="range" value="54" data-rt="slider" aria-label="Polos">
          <input class="rt-slider" type="range" value="30" data-rt="slider" aria-label="Nonaktif" disabled>
        </div>` },
  ],
  classes: [['rt-slider', 'Pada `<input type="range">`.'], ['rt-slider--plain', 'Jempol tanpa wajah.'], ['rt-slider--lg', 'Alur gemuk dengan muka besar.'], ['rt-range', 'Pembungkus dua `<input>` untuk rentang.'], ['rt-slider-ticks', 'Tulisan skala di bawah alurnya.']],
  attrs: [['data-rt="slider"', '–', 'Pada `<input type="range">`.'], ['data-rt="range"', '–', 'Pada pembungkus berisi dua `<input type="range">`.'], ['data-output', '–', 'Selektor elemen yang menampilkan nilainya.'], ['data-format', '`number`', '`number`, `compact`, `percent`, `idr`, `idrc`, `usd`.'], ['data-unit', '–', 'Teks di belakang nilai.'], ['data-gap', '`0`', 'Jarak minimum dua jempol.']],
  methods: [["Raut.range('#harga').value", 'Larik `[awal, akhir]`. Bisa dibaca dan diisi.']],
  events: [['input, change', 'Event asli dari `<input>`.', '–'], ['rt:input', 'Rentang berubah.', 'value']],
  keys: [['← →', 'Satu langkah.'], ['PgUp PgDn', 'Langkah besar.'], ['Home End', 'Nilai terkecil atau terbesar.']],
});

/* ── Datepicker ────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'datepicker', name: 'Date picker', group: 'Formulir', icon: 'calendar-blank', short: 'tanggal, rentang, batas', keywords: 'kalender tanggal date range picker',
  shape: 'permen', mood: 'girang', lead: 'Diketik bisa, dipilih bisa. Yang terkirim bareng formulir selalu format ISO, apa pun bahasa tampilannya.',
  css: ['datepicker', 'field'], js: ['datepicker'],
  examples: [
    { id: 'tanggal', title: 'Satu tanggal', peekAs: 'pop', peek: tanggal('#kirim'),
      html: `
        <div class="rt-field" style="width: 320px; max-width: 100%">
          <label class="rt-label" for="kirim">Tanggal kirim</label>
          <input class="rt-input" id="kirim" name="kirim" data-rt="datepicker" data-value="2026-12-29">
          <p class="rt-hint">Ketik <code class="rt-inline">29/12/2026</code> juga bisa.</p>
        </div>` },
    { id: 'rentang', title: 'Rentang dan pilihan cepat', text: 'Dua bulan bersebelahan kalau ruangnya cukup. Arahkan kursor buat ngintip rentangnya sebelum memilih.', peekAs: 'pop', peek: tanggal('#periode'),
      html: `
        <div class="rt-field" style="width: 330px; max-width: 100%">
          <label class="rt-label" for="periode">Periode laporan</label>
          <input class="rt-input" id="periode" data-rt="datepicker" data-range="true" data-presets="true" data-value="2026-12-08/2026-12-24">
        </div>` },
    { id: 'batas', title: 'Batas dan hari libur', text: 'Batas relatif seperti `today` dan `today+30` dihitung ulang tiap halaman dibuka.', peekAs: 'pop', peek: tanggal('#kunjung'),
      html: `
        <div class="rt-field" style="width: 330px; max-width: 100%">
          <label class="rt-label" for="kunjung">Mau mampir kapan?</label>
          <input class="rt-input" id="kunjung" data-rt="datepicker" data-min="today" data-max="today+30" data-disabled="weekend">
          <p class="rt-hint">Senin sampai Jumat, paling lama 30 hari ke depan.</p>
        </div>` },
    { id: 'terbuka', title: 'Kalender terbuka', text: 'Kalender yang sama, tanpa kolom isian.',
      html: `
        <div class="rt-card" style="padding: 14px">
          <div data-rt="minical" data-value="2026-12-16" id="mini" aria-label="Pilih tanggal antar"></div>
        </div>`,
      js: `
        document.querySelector('#mini').addEventListener('rt:change', (e) => {
          Raut.toast({ title: 'Tanggal dipilih', text: e.detail.iso });
        });` },
  ],
  attrs: [['data-rt="datepicker"', '–', 'Pada `<input>`. Atribut `name` dipindah ke isian tersembunyi berformat ISO.'], ['data-rt="minical"', '–', 'Kalender terbuka pada elemen kosong.'], ['data-value', '–', '`2026-12-29`, atau `2026-12-08/2026-12-24` untuk rentang.'], ['data-range', '`false`', 'Memilih tanggal awal dan akhir.'], ['data-months', '`0`', 'Jumlah bulan yang ditampilkan. Nol berarti otomatis: dua untuk rentang, satu untuk tunggal.'], ['data-min, data-max', '–', 'Tanggal ISO, `today`, `today+7`, atau `today-30`.'], ['data-disabled', '–', '`weekend`. Lewat JavaScript bisa berupa fungsi `(tanggal) => boolean`.'], ['data-presets', '`false`', 'Pilihan cepat untuk rentang.']],
  methods: [["Raut.datepicker('#kirim').value", 'Membaca atau mengisi dengan teks ISO.']],
  events: [['rt:change', 'Tanggal dipilih atau diketik.', 'value, iso, complete']],
  keys: [['↓', 'Membuka kalender dari isian.'], ['← → ↑ ↓', 'Berpindah hari atau minggu.'], ['PgUp PgDn', 'Bulan sebelumnya atau berikutnya.'], ['Home End', 'Awal atau akhir minggu.'], ['Enter', 'Memilih.'], ['Esc', 'Menutup.']],
});

/* ── Uploader ──────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'uploader', name: 'Uploader', group: 'Formulir', icon: 'upload-simple', short: 'seret, tempel, kemajuan', keywords: 'unggah berkas file drop drag upload gambar',
  shape: 'kotak', mood: 'mangap', lead: 'Lempar berkasnya ke mulut dia. Bisa diseret, ditempel dari papan klip, atau dipilih dari perangkat.',
  css: ['uploader', 'progress'], js: ['uploader'],
  examples: [
    { id: 'unggah', title: 'Kasih makan', text: 'Tiap berkas punya kemajuan, tombol batal, dan tombol coba lagi sendiri. Di contoh ini berkas ketiga sengaja gagal. Di proyekmu cukup isi `data-url`.', align: 'fill',
      html: `
        <div class="rt-upload" id="unggah" data-accept="image/*,.pdf" data-max-size="5MB" data-max-files="6" data-hint="PNG, JPG, atau PDF sampai 5 MB" style="max-width: 520px; margin-inline: auto">
          <input type="file" name="lampiran" multiple aria-label="Lampiran">
        </div>`,
      js: `
        let urutan = 0;
        Raut.uploader('#unggah', {
          // Ganti dengan data-url="/unggah" untuk mengirim sungguhan
          upload: (berkas, { progress, signal }) => new Promise((selesai, gagal) => {
            const nomor = ++urutan;
            let p = 0;
            const jalan = setInterval(() => {
              p += 0.04 + Math.random() * 0.08;
              if (nomor === 3 && p > 0.6) { clearInterval(jalan); return gagal(new Error('Koneksi terputus')); }
              progress(Math.min(1, p));
              if (p >= 1) { clearInterval(jalan); selesai(); }
            }, 90);
            signal.addEventListener('abort', () => clearInterval(jalan));
          }),
        });` },
    { id: 'galeri', title: 'Galeri gambar', text: 'Pratinjaunya langsung dari perangkat, sebelum ada yang dikirim. Empat yang pertama sudah saya isikan buat contoh.', align: 'fill',
      isi: async (into) => {
        const foto = await Promise.all(['fajar', 'siang', 'senja', 'malam'].map(async (n) => new File([await (await fetch(img(n))).blob()], `${n}.svg`, { type: 'image/svg+xml' })));
        Raut.get(into.querySelector('.rt-upload'), 'uploader')?.add(foto);
      },
      html: `
        <div class="rt-upload rt-upload--grid" data-rt="uploader" data-accept="image/*" data-max-files="8" data-hint="Foto kemasan, maksimal 8" style="max-width: 560px; margin-inline: auto">
          <input type="file" name="foto" multiple aria-label="Foto kemasan">
        </div>` },
    { id: 'formulir', title: 'Ikut terkirim bareng formulir', text: 'Tanpa `data-url`, berkasnya tetap tinggal di `<input type="file">` dan dikirim dengan cara biasa.', align: 'fill',
      html: `
        <form class="rt-stack" id="form-berkas" style="max-width: 460px; margin-inline: auto">
          <div class="rt-field">
            <span class="rt-label" id="lbl-sertifikat">Resep rahasia</span>
            <div class="rt-upload" data-rt="uploader" data-accept=".pdf" data-max-files="1" data-hint="Satu berkas PDF">
              <input type="file" name="resep" aria-labelledby="lbl-sertifikat">
            </div>
          </div>
          <button class="rt-btn rt-btn--solid" type="submit" style="align-self: flex-start">Kirim resep</button>
        </form>`,
      js: `
        document.querySelector('#form-berkas').addEventListener('submit', (e) => {
          e.preventDefault();
          const berkas = new FormData(e.target).get('resep');
          Raut.toast(berkas?.name ? \`Terkirim: \${berkas.name}\` : 'Belum ada berkas yang dipilih');
        });` },
  ],
  attrs: [['data-url', '–', 'Alamat POST. Tanpa ini berkas tetap di formulir.'], ['data-name', '`file`', 'Nama kolom berkas saat dikirim.'], ['data-accept', '–', 'Jenis berkas, sama seperti atribut `accept`.'], ['data-max-size', '–', '`5MB`, `800KB`.'], ['data-max-files', '`0`', 'Batas jumlah berkas.'], ['data-parallel', '`3`', 'Berapa berkas diunggah bersamaan.'], ['data-hint', '–', 'Keterangan di bawah mulutnya.']],
  methods: [["Raut.uploader(el, { upload, headers })", '`upload(berkas, { progress, signal })` mengembalikan Promise. `headers` ditambahkan ke permintaan.']],
  events: [['rt:add', 'Berkas masuk daftar.', 'file'], ['rt:progress', 'Kemajuan berubah.', 'file, progress'], ['rt:done, rt:error', 'Satu berkas selesai atau gagal.', 'file'], ['rt:complete', 'Seluruh antrean selesai.', 'results'], ['rt:remove', 'Berkas dihapus dari daftar.', 'file']],
});

/* ── Form ──────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'form', name: 'Form', group: 'Formulir', icon: 'clipboard-text', short: 'validasi, sandi, OTP, nilai', keywords: 'validation validasi password otp pin rating warna formulir daftar masuk',
  shape: 'tetes', mood: 'intip', lead: 'Aturannya ditulis pakai atribut HTML biasa. Pesannya muncul di bawah isian, dalam bahasa halaman, tanpa bikin orang ngerasa bodoh.',
  css: ['field'], js: ['fields'],
  examples: [
    { id: 'daftar', title: 'Validasi, plus penonton', text: 'Coba kirim waktu masih kosong. `data-watch` bikin mukanya nonton formulir: ngintip waktu ngetik sandi, ngambek waktu ada yang salah.', align: 'fill',
      html: `
        <form class="rt-card rt-card--pad rt-form" id="daftar" data-rt="form" style="max-width: 460px; margin-inline: auto">
          <div class="rt-row rt-row--nowrap" style="--gap: 14px">
            <i class="rt-face" data-rt="face" data-shape="bunga" data-watch="#daftar" style="--rt-face: 84px"></i>
            <div><h3 class="rt-h3">Bikin akun kedai</h3><p class="rt-muted rt-small">Gratis 14 hari, tanpa kartu.</p></div>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="d-nama">Nama</label>
            <input class="rt-input" id="d-nama" name="nama" required minlength="3" autocomplete="name">
          </div>
          <div class="rt-field">
            <label class="rt-label" for="d-email">Email</label>
            <div class="rt-input">${i('envelope-simple')}<input id="d-email" name="email" type="email" required autocomplete="email"></div>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="d-sandi">Sandi</label>
            <div class="rt-input" data-rt="password" data-meter="#d-kuat" data-label="#d-ket"><input id="d-sandi" name="sandi" type="password" required minlength="8" autocomplete="new-password"></div>
            <div class="rt-strength" id="d-kuat"></div>
            <p class="rt-hint" id="d-ket"></p>
          </div>
          <div class="rt-field">
            <label class="rt-label" for="d-ulang">Ulangi sandi</label>
            <input class="rt-input" id="d-ulang" type="password" required data-match="#d-sandi" autocomplete="new-password">
          </div>
          <label class="rt-choice"><input class="rt-check" type="checkbox" required data-required="Setujui dulu ketentuannya"><span class="rt-choice__text">Saya setuju dengan ketentuan layanan</span></label>
          <button class="rt-btn rt-btn--solid rt-btn--lg rt-btn--block" type="submit">Buat akun</button>
        </form>`,
      js: `
        const daftar = document.querySelector('#daftar');

        daftar.addEventListener('rt:submit', (e) => {
          // waitUntil menahan tombol dalam keadaan sibuk sampai janji selesai
          e.detail.waitUntil(new Promise((ok) => setTimeout(ok, 1200)).then(() => {
            if (e.detail.data.email === 'raka@contoh.id') Raut.form(daftar).errors({ email: 'Email ini sudah terdaftar' });
            else Raut.toast.success({ title: 'Akun dibuat', text: 'Tautan masuk dikirim ke ' + e.detail.data.email });
          }));
        });` },
    { id: 'otp', title: 'Kode sekali pakai', text: 'Tempel enam angka sekaligus, semua kotak keisi. Kode yang benar di contoh ini `208100`, sisanya bikin dia geleng-geleng.',
      html: `
        <div class="rt-stack" style="align-items: center; text-align: center; --gap: 14px">
          <div><b id="lbl-otp">Masukkan kode</b><p class="rt-small rt-muted">Dikirim ke •••• 4821</p></div>
          <div class="rt-otp" id="otp" data-rt="otp" data-length="6" data-split="3" data-name="kode" aria-labelledby="lbl-otp"></div>
          <p class="rt-small rt-muted" id="otp-ket" aria-live="polite">Enam angka</p>
        </div>`,
      js: `
        const otp = document.querySelector('#otp');
        const ket = document.querySelector('#otp-ket');
        otp.addEventListener('rt:complete', (e) => {
          const benar = e.detail.value === '208100';
          Raut.otp(otp).state(benar ? 'ok' : 'error');
          ket.textContent = benar ? 'Cocok! Bentar ya…' : 'Bukan itu. Coba lagi';
        });` },
    { id: 'nilai', title: 'Nilai dan warna', text: 'Bintang, muka, dan butiran warna. Semuanya radio biasa.',
      html: `
        <div class="rt-row rt-row--center rt-row--top" style="--gap: 30px 44px">
          <fieldset class="rt-field">
            <legend class="rt-label" style="margin-bottom: 8px">Nilai es ini</legend>
            <div class="rt-rating">
              ${[5, 4, 3, 2, 1].map((n) => `<input type="radio" name="nilai" id="n${n}" value="${n}" aria-label="${n} bintang"${n === 4 ? ' checked' : ''}><label for="n${n}"></label>`).join('\n              ')}
            </div>
          </fieldset>
          <fieldset class="rt-field">
            <legend class="rt-label" style="margin-bottom: 8px">Pelayanannya gimana?</legend>
            <div class="rt-rating rt-rating--muka">
              ${[[1, 'marah', 'Kesal', 'stroberi'], [2, 'sedih', 'Kurang', 'jeruk'], [3, 'biasa', 'Biasa', 'lemon'], [4, 'senang', 'Senang', 'apel'], [5, 'naksir', 'Cinta', 'karet']].map(([n, m, t, r]) => `<input type="radio" name="layanan" id="m${n}" value="${n}" aria-label="${t}"${n === 5 ? ' checked' : ''}><label for="m${n}"><i class="rt-muka" data-mood="${m}" style="--j: var(--rt-${r})"></i></label>`).join('\n              ')}
            </div>
          </fieldset>
          <fieldset class="rt-field">
            <legend class="rt-label" style="margin-bottom: 8px">Warna kemasan</legend>
            <div class="rt-swatches">
              ${['Stroberi', 'Jeruk', 'Lemon', 'Apel', 'Soda', 'Anggur'].map((n, k) => `<label class="rt-swatch" style="--c: var(--rt-${n.toLowerCase()})"><input type="radio" name="warna" value="${n.toLowerCase()}"${k ? '' : ' checked'} aria-label="${n}"></label>`).join('\n              ')}
            </div>
          </fieldset>
        </div>` },
    { id: 'pengaturan', title: 'Formulir pengaturan', text: '`rt-form__grid` jadi dua kolom selama wadahnya cukup lebar.', align: 'fill',
      html: `
        <form class="rt-card" data-rt="form">
          <div class="rt-card__head"><div><h3 class="rt-card__title">Profil toko</h3><p class="rt-card__sub">Tampil di faktur dan halaman pesanan.</p></div></div>
          <div class="rt-card__body rt-form__grid">
            <div class="rt-field"><label class="rt-label" for="p-nama">Nama toko</label><input class="rt-input" id="p-nama" value="Warung Kenyal" required></div>
            <div class="rt-field"><label class="rt-label" for="p-telp">Telepon</label><div class="rt-input"><span class="rt-input__affix">+62</span><input id="p-telp" type="tel" value="812 4400 2081" pattern="[0-9 ]{8,}" title="Hanya angka dan spasi"></div></div>
            <div class="rt-field is-wide"><label class="rt-label" for="p-alamat">Alamat</label><textarea class="rt-input" id="p-alamat" rows="2">Jl. Ir. H. Juanda 214, Bandung</textarea></div>
            <div class="rt-field"><label class="rt-label" for="p-uang">Mata uang</label><select class="rt-input" id="p-uang"><option>Rupiah (IDR)</option><option>Dolar AS (USD)</option></select></div>
            <div class="rt-field"><label class="rt-label" for="p-pajak">Pajak</label><div class="rt-input"><input id="p-pajak" type="number" min="0" max="100" value="11"><span class="rt-input__affix">%</span></div></div>
          </div>
          <div class="rt-card__foot rt-form__actions"><button class="rt-btn" type="reset">Batalkan</button><button class="rt-btn rt-btn--solid" type="submit">Simpan</button></div>
        </form>` },
  ],
  attrs: [['data-rt="form"', '–', 'Membaca `required`, `type`, `minlength`, `pattern`, `min`, `max`, `step`.'], ['data-watch', '–', 'Pada `rt-face`: selektor formulir yang ditonton.'], ['data-match', '–', 'Selektor isian yang harus sama, misalnya ulangi sandi.'], ['data-error', '–', 'Pesan pengganti untuk isian ini.'], ['data-required', '–', 'Pesan pengganti saat kosong.'], ['data-rt="password"', '–', '`data-meter` untuk pengukur, `data-label` untuk keterangannya.'], ['data-rt="otp"', '–', '`data-length`, `data-split`, `data-name`, `data-letters`.']],
  methods: [["Raut.form('#daftar').errors({ email: '…' })", 'Menampilkan galat dari server di isian yang tepat.'], ["Raut.otp('#otp').state('error')", '`error` mengosongkan dan mengguncang, `ok` mengunci dengan warna hijau.']],
  events: [['rt:submit', 'Semua isian sah. `waitUntil(janji)` membuat tombol sibuk dan menahan pengiriman. Tanpa itu atau `preventDefault()`, formulir terkirim seperti biasa.', 'data, waitUntil'], ['rt:invalid', 'Ada isian yang belum sah.', 'fields'], ['rt:complete', 'Semua kotak OTP terisi.', 'value'], ['rt:peek', 'Tombol mata di isian sandi dipencet.', 'shown'], ['rt:strength', 'Kekuatan sandi berubah, 0 sampai 4.', 'score']],
});
})();
