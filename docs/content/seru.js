(() => {
const { i, av, img, wajah, muka } = DOCS;
const MOODS = [['biasa', 'Biasa'], ['senang', 'Senang'], ['girang', 'Girang'], ['kaget', 'Kaget'], ['sedih', 'Sedih'], ['marah', 'Marah'], ['tidur', 'Tidur'], ['mikir', 'Mikir'], ['malu', 'Malu'], ['intip', 'Ngintip'], ['naksir', 'Naksir'], ['pusing', 'Pusing'], ['mangap', 'Mangap'], ['keren', 'Keren']];
const SHAPES = [['bulat', 'Bulat'], ['kotak', 'Kotak'], ['bunga', 'Bunga'], ['awan', 'Awan'], ['bintang', 'Bintang'], ['tetes', 'Tetes'], ['hati', 'Hati'], ['permen', 'Permen']];
const RASA = ['karet', 'jeruk', 'lemon', 'apel', 'soda', 'blueberry', 'anggur', 'stroberi'];

/* ── Face ──────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'face', name: 'Face', group: 'Seru', icon: 'smiley', shape: 'bunga', mood: 'girang', short: 'delapan badan, empat belas mood', keywords: 'wajah maskot karakter ekspresi mood emoji mata avatar',
  lead: 'Bintang utamanya. Matanya ngikutin kursor, bisa dicolek, dan ngambek kalau kebanyakan. Semua digambar dari kode, nggak ada berkas gambar.',
  css: ['face'], js: ['face'],
  examples: [
    { id: 'racik', title: 'Bikin temanmu', text: 'Pilih badan, mood, dan rasanya. Coba colek enam kali berturut-turut.', open: true, minH: 300,
      knobs: {
        badan: { label: 'Badan', options: SHAPES, value: 'bunga' },
        mood: { label: 'Mood', options: MOODS, value: 'senang' },
        rasa: { label: 'Rasa', options: [['', 'Ikut halaman'], ...DOCS.rasa], value: 'karet' },
        ukuran: { label: 'Ukuran', options: [['56', '56'], ['96', '96'], ['160', '160'], ['220', '220']], value: '220' },
        lirik: { label: 'Ngelirik kursor', value: true }, colek: { label: 'Bisa dicolek', value: true },
      },
      render: (k) => `<i class="rt-face" data-rt="face" data-shape="${k.badan}" data-mood="${k.mood}"${k.rasa && ` data-rasa="${k.rasa}"`}${k.lirik ? '' : ' data-look="false"'}${k.colek ? '' : ' data-poke="false"'} style="--rt-face: ${k.ukuran}px"></i>` },
    { id: 'mood', title: 'Empat belas mood', text: 'Pindah mood itu gerakan, bukan ganti gambar: alis, mata, dan mulutnya jalan sendiri-sendiri. Klik salah satu.', align: 'fill',
      css: `
        .mood { display: grid; grid-template-columns: repeat(auto-fill, minmax(104px, 1fr)); gap: 22px 8px; }
        .mood button { display: grid; justify-items: center; gap: 6px; padding: 8px 0; border: 0; border-radius: 22px; background: none; color: inherit; font: 700 .9375rem var(--rt-font); cursor: pointer; }`,
      html: `
        <div class="mood" id="mood">
          ${MOODS.map(([m, n], x) => `<button type="button" value="${m}"><i class="rt-face" data-rt="face" data-poke="false" data-shape="${SHAPES[x % 8][0]}" data-mood="${m}" style="--j: var(--rt-${RASA[x % 8]}); --rt-face: 78px"></i>${n}</button>`).join('\n          ')}
        </div>`,
      js: `
        document.querySelector('#mood').addEventListener('click', (e) => {
          const pilih = e.target.closest('button');
          if (!pilih) return;
          document.querySelectorAll('#mood .rt-face').forEach((f, i) => setTimeout(() => {
            Raut.face(f).mood(pilih.value, 1800).hop(0.8); // balik ke asalnya setelah 1,8 detik
          }, i * 45));
        });` },
    { id: 'badan', title: 'Delapan badan', text: 'Kilaunya ngikutin bentuk masing-masing. Warnanya dari `--j` atau `data-rasa`.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 72px; --gap: 22px 12px; --rt-face: min(88px, 100%); justify-items: center">
          ${SHAPES.map(([s], x) => `<i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${['senang', 'keren', 'girang', 'tidur', 'kaget', 'mikir', 'naksir', 'intip'][x]}" data-rasa="${RASA[x]}"></i>`).join('\n          ')}
        </div>` },
    { id: 'nonton', title: 'Nonton isian', text: '`data-watch` berisi selektor formulir. Dia ngikutin ketikanmu, tutup mata di kolom sandi, dan ngintip kalau sandinya ditampilkan.', align: 'fill',
      html: `
        <form class="rt-card rt-card--pad rt-stack" id="intip" style="--gap: 14px; max-width: 360px; margin-inline: auto" onsubmit="event.preventDefault()">
          <div class="rt-row rt-row--center" style="--gap: 0; --rt-face: 96px; margin-bottom: 4px">
            <i class="rt-face" data-rt="face" data-watch="#intip" data-shape="kotak" data-rasa="soda"></i>
            <i class="rt-face" data-rt="face" data-watch="#intip" data-shape="bulat" data-rasa="karet"></i>
          </div>
          <div class="rt-field"><label class="rt-label" for="in-email">Email</label><input class="rt-input" id="in-email" type="email" placeholder="nama@contoh.id" autocomplete="off"></div>
          <div class="rt-field"><label class="rt-label" for="in-sandi">Kata sandi</label><div class="rt-input" data-rt="password"><input id="in-sandi" type="password" value="es-doger-2026" autocomplete="off"></div></div>
        </form>` },
    { id: 'kode', title: 'Dari JavaScript', text: 'Semua geraknya bisa dipanggil dan bisa disambung-sambung.',
      html: `
        <div class="rt-stack" style="--gap: 20px; align-items: center">
          <i class="rt-face" data-rt="face" data-shape="permen" data-rasa="jeruk" id="aktor" style="--rt-face: 150px"></i>
          <div class="rt-row rt-row--center">
            <button class="rt-btn" type="button" data-gerak="hop">Lompat</button>
            <button class="rt-btn" type="button" data-gerak="nod">Angguk</button>
            <button class="rt-btn" type="button" data-gerak="shake">Geleng</button>
            <button class="rt-btn" type="button" data-gerak="squish">Penyet</button>
            <button class="rt-btn rt-btn--soft" type="button" id="kagetin">Kagetin</button>
          </div>
        </div>`,
      js: `
        const aktor = Raut.face('#aktor');
        document.querySelectorAll('[data-gerak]').forEach((b) => b.addEventListener('click', () => aktor[b.dataset.gerak]()));
        document.querySelector('#kagetin').addEventListener('click', () => aktor.mood('kaget', 1200).hop());` },
    { id: 'diam', title: 'Versi CSS', text: '`rt-muka` cuma satu elemen dan nol JavaScript. Pakai ini kalau butuh banyak sekaligus, misalnya di daftar dan tabel.',
      html: `
        <div class="rt-row rt-row--center" style="--gap: 12px">
          <i class="rt-muka rt-muka--sm" data-mood="senang"></i>
          <i class="rt-muka" data-mood="girang" data-rasa="lemon"></i>
          <i class="rt-muka" data-mood="mikir" data-rasa="apel"></i>
          <i class="rt-muka rt-muka--lg" data-mood="naksir" data-rasa="karet"></i>
          <i class="rt-muka" data-mood="tidur" data-rasa="soda"></i>
          <i class="rt-muka" data-mood="marah" data-rasa="stroberi"></i>
          <i class="rt-muka rt-muka--sm" data-mood="keren" data-rasa="anggur"></i>
        </div>` },
  ],
  classes: [['rt-face', 'Wajah hidup. Butuh `data-rt="face"`.'], ['rt-face--flat', 'Tanpa bayangan di lantai.'], ['rt-muka, --sm --lg', 'Versi satu elemen dari CSS murni. Moodnya sama.']],
  attrs: [['data-mood', '`biasa`', MOODS.map(([m]) => `\`${m}\``).join(' ') + '. Nama Inggrisnya juga jalan, misalnya `love` atau `shock`.'], ['data-shape', '`bulat`', SHAPES.map(([s]) => `\`${s}\``).join(' ') + '. Atau `circle` `square` `flower` `cloud` `star` `drop` `heart` `candy`.'], ['data-look', '`true`', 'Mata mengikuti pointer dan kolom yang sedang diisi.'], ['data-poke', '`true`', 'Bisa dicolek. Enam colekan cepat membuatnya marah.'], ['data-watch', '–', 'Selektor formulir yang ditonton.'], ['data-idle', '`0`', 'Setelah sekian detik tanpa gerakan pointer, dia ketiduran.']],
  vars: [['--rt-face', 'Ukuran.'], ['--j', 'Warna badan. Garis, bayangan, dan pipinya ikut.']],
  methods: [['.mood(nama, ms?)', 'Ganti mood. Dengan `ms`, balik lagi setelah waktunya habis.'], ['.shape(nama)', 'Ganti badan. Dia penyok dulu, lalu jadi bentuk baru.'], ['.hop(k) .nod() .shake() .squish(k)', 'Gerak badan. `k` mengatur kuatnya.'], ['.look(x, y)', 'Arah lirikan, masing-masing dari -1 sampai 1.'], ['.poke()', 'Mencolek dari kode.'], ['Raut.moods, Raut.shapes', 'Daftar nama yang tersedia.']],
  events: [['rt:mood', '`{ mood }`'], ['rt:poke', '`{ count }`']],
});

/* ── Reaksi ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'reaksi', name: 'Reaction', group: 'Seru', icon: 'thumbs-up', shape: 'hati', mood: 'naksir', short: 'bilah reaksi berwajah', keywords: 'reaksi emoji like suka feedback rating reaction',
  lead: 'Yang didekati kursor membesar duluan, yang dipilih lompat dan muncrat. Dalamnya radio biasa, jadi ikut terkirim bareng formulir.',
  css: ['react'], js: ['fun'],
  examples: [
    { id: 'dasar', title: 'Enam perasaan', pad: 'lg', minH: 210,
      html: `
        <fieldset class="rt-react" data-rt="react">
          <legend>Gimana rasanya?</legend>
          ${[['suka', 'Suka', 'senang', 'soda'], ['naksir', 'Naksir', 'naksir', 'karet'], ['ngakak', 'Ngakak', 'girang', 'lemon'], ['kaget', 'Hah?', 'kaget', 'jeruk'], ['sedih', 'Sedih', 'sedih', 'blueberry'], ['kesel', 'Kesel', 'marah', 'stroberi']].map(([v, n, m, r]) => `<label><input type="radio" name="rasa" value="${v}"><i class="rt-face" data-rt="face" data-mood="${m}" data-rasa="${r}" data-poke="false"></i><span>${n}</span></label>`).join('\n          ')}
        </fieldset>` },
    { id: 'komentar', title: 'Di bawah kiriman', text: 'Versi kecil di dalam popover. Hitungannya diperbarui dari event `rt:react`.', align: 'fill',
      html: `
        <article class="rt-card rt-card--pad rt-stack" style="--gap: 14px; max-width: 440px; margin-inline: auto">
          <div class="rt-person">${av('sekar', '')}<span><b>Sekar Ayunda</b><small>Kepala dapur, 12 menit lalu</small></span></div>
          <p>Resep baru: es doger pakai dua lapis tape. Siapa mau jadi kelinci percobaan?</p>
          <div class="rt-row">
            <button class="rt-btn" type="button" data-rt-open="#reaksi-pop"><i class="rt-muka rt-muka--sm" data-mood="senang" data-rasa="soda" id="mukaku"></i> <span id="kataku">Suka</span></button>
            <span class="rt-muted"><b class="rt-num" id="jumlah">24</b> orang</span>
          </div>
        </article>
        <div class="rt-pop" id="reaksi-pop" data-placement="top-start" style="padding: 0; background: none; box-shadow: none">
          <fieldset class="rt-react rt-react--sm" data-rt="react" id="reaksiku">
            <legend>Pilih reaksi</legend>
            ${[['suka', 'Suka', 'senang', 'soda'], ['naksir', 'Naksir', 'naksir', 'karet'], ['ngakak', 'Ngakak', 'girang', 'lemon'], ['kaget', 'Hah?', 'kaget', 'jeruk'], ['sedih', 'Sedih', 'sedih', 'blueberry']].map(([v, n, m, r]) => `<label><input type="radio" name="kiriman" value="${v}"><i class="rt-face" data-rt="face" data-mood="${m}" data-rasa="${r}" data-poke="false"></i><span>${n}</span></label>`).join('\n            ')}
          </fieldset>
        </div>`,
      js: `
        const jumlah = document.querySelector('#jumlah');
        const muka = document.querySelector('#mukaku');
        let sudah = false;
        document.querySelector('#reaksiku').addEventListener('rt:react', (e) => {
          const pilih = e.target.querySelector('input:checked').parentElement;
          const wajah = pilih.querySelector('.rt-face');
          muka.dataset.mood = wajah.dataset.mood;
          muka.dataset.rasa = wajah.dataset.rasa;
          document.querySelector('#kataku').textContent = pilih.textContent.trim();
          if (!sudah) { sudah = true; jumlah.textContent = Number(jumlah.textContent) + 1; }
          setTimeout(() => Raut.close('#reaksi-pop'), 700);
        });` },
  ],
  classes: [['rt-react', 'Pada `<fieldset>`. Isinya `<label>` berisi radio, wajah, dan `<span>` nama.'], ['rt-react--sm', 'Ukuran kecil.']],
  events: [['rt:react', '`{ value }`']],
  methods: [['.value', 'Nilai radio yang terpilih.']],
  keys: [['Panah', 'Pindah reaksi.'], ['Tab', 'Masuk ke bilah, lalu keluar lagi.']],
});

/* ── Dok ───────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'dok', name: 'Dock', group: 'Seru', icon: 'dots-nine', shape: 'kotak', mood: 'keren', short: 'membesar saat didekati', keywords: 'dok bar bawah navigasi ponsel macos magnify tabbar',
  lead: 'Satu barisan jeli yang merapat ke kursormu. Di ponsel, dia jadi bilah bawah yang siap jempol.',
  css: ['dock'], js: ['fun'],
  examples: [
    { id: 'dasar', title: 'Mengambang', text: 'Lewatkan kursormu pelan-pelan di atasnya.', pad: 'none', align: 'fill', plain: true,
      html: `
        <div style="display: grid; place-content: end center; min-height: 380px; padding: 90px 16px 26px; background: url(${img('malam')}) 50% 70% / cover">
        <nav class="rt-dock" data-rt="dock" aria-label="Pintasan">
          <a class="rt-dock__item" href="#/dok" aria-current="page" style="--j: var(--rt-karet)">${i('house-simple')}<span>Beranda</span></a>
          <a class="rt-dock__item" href="#/dok" style="--j: var(--rt-jeruk)">${i('ice-cream')}<span>Menu</span></a>
          <a class="rt-dock__item" href="#/dok" style="--j: var(--rt-apel)">${i('map-pin')}<span>Cabang</span></a>
          <a class="rt-dock__item" href="#/dok" style="--j: var(--rt-soda)">${i('chat-circle-text')}<span>Obrolan</span><span class="rt-count">3</span></a>
          <i class="rt-dock__sep"></i>
          <button class="rt-dock__item" type="button" style="--j: var(--rt-lemon)"><i class="rt-muka" data-mood="girang" style="--j: var(--rt-lemon)"></i><span>Aku</span></button>
        </nav>
        </div>` },
    { id: 'bilah', title: 'Bilah bawah ponsel', text: 'Tambah `rt-dock--bar`. Jarak amannya buat garis geser di iPhone sudah dihitung.', align: 'fill', pad: 'none', plain: true,
      css: `
        .hape { display: flex; flex-direction: column; justify-content: space-between; max-width: 390px; height: 420px; margin: 24px auto 0; border-radius: 44px 44px 0 0; background: var(--rt-bg); box-shadow: var(--rt-raise-3); overflow: clip; }`,
      html: `
        <div class="hape">
          <div class="rt-stack" style="--gap: 6px; padding: 34px 28px">
            <p class="rt-muted">Selamat sore, Nadia</p>
            <p class="rt-h1">Mau yang dingin?</p>
            <p id="halaman" class="rt-muted">Kamu lagi di Beranda.</p>
          </div>
          <nav class="rt-dock rt-dock--bar" data-rt="dock" aria-label="Utama" id="bawah">
            <button class="rt-dock__item" type="button" aria-current="true" style="--j: var(--rt-karet)">${i('house-simple')}<span>Beranda</span></button>
            <button class="rt-dock__item" type="button" style="--j: var(--rt-jeruk)">${i('ice-cream')}<span>Menu</span></button>
            <button class="rt-dock__item" type="button" style="--j: var(--rt-anggur)">${i('ticket')}<span>Voucher</span></button>
            <button class="rt-dock__item" type="button" style="--j: var(--rt-soda)">${i('user')}<span>Akun</span></button>
          </nav>
        </div>`,
      js: `
        document.querySelector('#bawah').addEventListener('rt:change', (e) => {
          document.querySelector('#halaman').textContent = \`Kamu lagi di \${e.detail.value}.\`;
        });` },
  ],
  classes: [['rt-dock', 'Pembungkus.'], ['rt-dock__item', 'Pada `<a>` atau `<button>`. Warnanya dari `--j`.'], ['rt-dock__sep', 'Garis pemisah.'], ['rt-dock--bar', 'Bilah selebar layar di tepi bawah.']],
  events: [['rt:change', '`{ item, value }`, untuk butir berupa tombol. Tautan berpindah halaman seperti biasa.']],
});

/* ── Tumpukan kartu ────────────────────────────────────────────────────────────────── */
const DECK = [['doger', 'Es Doger', 'Santan, tape, nangka, dan warna pink yang nggak minta maaf.', 'hati', 'naksir', 'stroberi'], ['cincau', 'Cincau Hitam', 'Diam-diam menghanyutkan. Paling enak waktu hujan.', 'awan', 'keren', 'anggur'], ['blau', 'Blau Soda', 'Biru, dingin, dan sedikit sombong.', 'tetes', 'kaget', 'lemon'], ['gembira', 'Lemon Selasih', 'Asem di depan, manis di belakang.', 'bintang', 'girang', 'jeruk'], ['cendol', 'Cendol Dawet', 'Hijau, licin, nggak bisa dipegang.', 'permen', 'intip', 'apel']];
DOCS.page({
  id: 'tumpukan', name: 'Deck', group: 'Seru', icon: 'cards', shape: 'permen', mood: 'kaget', short: 'lempar kiri atau kanan', keywords: 'swipe kartu tinder tumpukan geser suka lewati onboarding',
  lead: 'Lempar ke kanan kalau mau, ke kiri kalau nggak. Berubah pikiran? Tarik lagi. Semuanya juga bisa pakai tombol panah.',
  css: ['deck'], js: ['fun'],
  examples: [
    { id: 'rasa', title: 'Cari rasa', text: 'Lemparan pelan harus lewat 110 px, lemparan cepat cukup dijentik.', minH: 560,
      html: `
        <div class="rt-deck" data-rt="deck" data-left="Skip" data-right="Mau!" id="rasa">
          <div class="rt-deck__pile" aria-label="Pilihan rasa">
            ${DECK.map(([g, n, d, s, m, r]) => `<article class="rt-deck__card rt-grad-${g}" data-value="${n}" style="padding: 22px 24px 46px; align-items: center; justify-content: space-between; text-align: center">
              <i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${m}" data-rasa="${r}" style="--rt-face: 144px; margin-top: 14px"></i>
              <div><h3 class="rt-h1" style="font-size: 3.1rem">${n}</h3><p>${d}</p></div>
            </article>`).join('\n            ')}
            <div class="rt-deck__end">${muka('tidur', 'kola', '--rt-face: 72px')}<p class="rt-h3">Habis!</p><p class="rt-muted" id="hasil">Besok ada rasa baru.</p></div>
          </div>
          <div class="rt-deck__acts">
            <button class="rt-btn rt-btn--icon rt-btn--pill rt-btn--xl" type="button" data-swipe="left" aria-label="Skip">${i('x')}</button>
            <button class="rt-btn rt-btn--icon rt-btn--pill" type="button" data-swipe="undo" aria-label="Tarik lagi">${i('arrow-counter-clockwise')}</button>
            <button class="rt-btn rt-btn--solid rt-btn--icon rt-btn--pill rt-btn--xl" type="button" data-swipe="right" aria-label="Mau">${i('heart')}</button>
          </div>
        </div>`,
      js: `
        const mau = new Set();
        const tumpukan = document.querySelector('#rasa');
        tumpukan.addEventListener('rt:swipe', (e) => e.detail.dir === 'right' && mau.add(e.detail.value));
        tumpukan.addEventListener('rt:undo', (e) => mau.delete(e.detail.value));
        tumpukan.addEventListener('rt:empty', () => {
          document.querySelector('#hasil').textContent = mau.size ? \`Kamu mau \${mau.size} rasa: \${[...mau].join(', ')}.\` : 'Nggak ada yang cocok? Pemilih banget.';
          if (mau.size) Raut.burst(tumpukan);
        });` },
  ],
  classes: [['rt-deck > rt-deck__pile > rt-deck__card', 'Kartu pertama ada di atas. Tambahkan `rt-grad-*` untuk kartu berwarna.'], ['rt-deck__end', 'Tampil setelah kartunya habis.'], ['rt-deck__acts', 'Barisan tombol. Isi `data-swipe` dengan `left`, `undo`, atau `right`.']],
  attrs: [['data-left, data-right', '–', 'Tulisan cap yang muncul saat kartu ditarik.'], ['data-value', '–', 'Pada kartu. Dibawa di setiap event.']],
  methods: [['.swipe(\'left\' | \'right\')', 'Melempar kartu teratas.'], ['.undo()', 'Mengambil lemparan terakhir.'], ['.cards', 'Kartu yang tersisa.']],
  events: [['rt:swipe', '`{ dir, value, card, left }`. `preventDefault()` menahan kartunya.'], ['rt:undo', '`{ value, card }`'], ['rt:empty', 'Kartunya habis.']],
  vars: [['--rt-deck-w', 'Lebar kartu, bawaan `300px`.'], ['--rt-deck-ratio', 'Perbandingan sisi, bawaan `3 / 3.9`.']],
  keys: [['← →', 'Melempar kartu saat tumpukannya mendapat fokus.'], ['Backspace, Ctrl Z', 'Mengambil lemparan terakhir.']],
});

/* ── Gosok ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'gosok', name: 'Scratch card', group: 'Seru', icon: 'eraser', shape: 'bulat', mood: 'mangap', short: 'kartu gosok berhadiah', keywords: 'gosok scratch voucher hadiah kupon promo reveal',
  lead: 'Gosok sampai kebuka. Yang nggak bisa atau males menggosok tinggal pencet tombol di pojoknya.',
  css: ['scratch'], js: ['fun'],
  examples: [
    { id: 'voucher', title: 'Voucher', align: 'fill',
      html: `
        <div class="rt-stack" style="--gap: 18px; max-width: 420px; margin-inline: auto; align-items: center">
          <div class="rt-scratch" data-rt="scratch" data-label="Gosok aku" id="voucher" style="width: 100%; min-height: 220px">
            <div>
              <p class="rt-muted">Kamu dapat</p>
              <p class="rt-display" style="font-size: 3.25rem">Gratis tape</p>
              <p>Tunjukin kode <b class="rt-mono">TAPE-4JP</b> ke kasir.</p>
            </div>
          </div>
          <button class="rt-btn" type="button" id="lagi">${i('arrow-counter-clockwise')} Tutup lagi</button>
        </div>`,
      js: `
        document.querySelector('#lagi').addEventListener('click', () => Raut.scratch('#voucher').reset());
        document.querySelector('#voucher').addEventListener('rt:reveal', () => Raut.toast.success('Cie, menang'));` },
    { id: 'tiga', title: 'Tiga pintu', text: 'Lapisannya ikut `data-rasa`. `data-at` mengatur seberapa banyak yang harus tergosok sebelum terbuka sendiri.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 170px; --gap: 14px">
          ${[['stroberi', 'sedih', 'Zonk'], ['lemon', 'girang', 'Diskon 50%'], ['soda', 'pusing', 'Zonk juga']].map(([r, m, t], x) => `<div class="rt-scratch" data-rt="scratch" data-rasa="${r}" data-label="Pintu ${x + 1}" data-at="0.35"><div>${muka(m, r, '--rt-face: 64px')}<b>${t}</b></div></div>`).join('\n          ')}
        </div>` },
  ],
  attrs: [['data-label', '–', 'Tulisan di atas lapisan.'], ['data-at', '`0.5`', 'Bagian yang harus tergosok, 0 sampai 1.'], ['data-brush', '`26`', 'Jari-jari usapan dalam piksel.']],
  methods: [['.reveal()', 'Membuka langsung.'], ['.reset()', 'Menutup kembali.']],
  events: [['rt:reveal', 'Lapisannya terbuka.']],
  keys: [['Tab, Enter', 'Tombol di pojok kartu membuka tanpa menggosok.']],
});

/* ── Geser ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'geser', name: 'Slide to confirm', group: 'Seru', icon: 'hand-swipe-right', shape: 'bulat', mood: 'senang', short: 'tarik bolanya sampai ujung', keywords: 'geser bayar konfirmasi swipe slide unlock',
  lead: 'Buat aksi yang nggak boleh kepencet: bayar, kirim, terbitkan. Bolanya makin girang menjelang ujung, dan sedih kalau kamu lepas di tengah.',
  css: ['slide'], js: ['fun'],
  examples: [
    { id: 'bayar', title: 'Bayar', text: 'Kasih `rt:slide` sebuah Promise lewat `detail.wait()`. Bolanya mikir dulu sampai servermu selesai.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad rt-stack" style="--gap: 18px; max-width: 400px; margin-inline: auto">
          <div class="rt-row rt-row--between"><span class="rt-muted">Total</span><b class="rt-h2 rt-num">Rp 66.000</b></div>
          <div class="rt-slide" data-rt="slide" data-busy="Bentar, nagih dulu" data-done="Lunas!" id="bayar">Geser buat bayar</div>
          <button class="rt-btn rt-btn--ghost rt-btn--sm" type="button" id="ulang" style="align-self: center">Ulangi</button>
        </div>`,
      js: `
        const bayar = document.querySelector('#bayar');
        bayar.addEventListener('rt:slide', (e) => {
          e.detail.wait(new Promise((selesai) => setTimeout(selesai, 1600))); // ganti dengan fetch() ke servermu
        });
        document.querySelector('#ulang').addEventListener('click', () => Raut.slide(bayar).reset());` },
    { id: 'gagal', title: 'Kalau gagal', text: 'Promise yang ditolak bikin bolanya geleng-geleng dan balik ke awal.', align: 'fill',
      html: `
        <div class="rt-stack" style="--gap: 14px; max-width: 380px; margin-inline: auto">
          <div class="rt-slide" data-rt="slide" data-rasa="stroberi" data-shape="hati" id="gagal">Coba kirim</div>
        </div>`,
      js: `
        document.querySelector('#gagal').addEventListener('rt:slide', (e) => {
          e.detail.wait(new Promise((_, tolak) => setTimeout(() => {
            Raut.toast.danger({ title: 'Sinyalnya kabur', text: 'Coba geser sekali lagi.' });
            tolak();
          }, 1000)));
        });` },
  ],
  attrs: [['data-done', '`Oke`', 'Tulisan setelah selesai.'], ['data-busy', '`Memproses`', 'Tulisan selama Promise berjalan.'], ['data-shape', '`bulat`', 'Badan bolanya.']],
  methods: [['.reset()', 'Kembali ke awal.']],
  events: [['rt:slide', '`{ wait(promise) }`, saat bolanya sampai ujung.'], ['rt:done', 'Setelah semua Promise selesai.']],
  keys: [['← →', 'Menggeser sedikit demi sedikit.'], ['End', 'Langsung setuju.'], ['Home, Esc', 'Balik ke awal.'], ['Ketuk dua kali', 'Setuju tanpa menyeret.']],
});

/* ── Stiker ────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'stiker', name: 'Sticker', group: 'Seru', icon: 'sticker', shape: 'bintang', mood: 'naksir', short: 'copot, tempel, miringin', keywords: 'stiker sticker drag tempel label hologram papan',
  lead: 'Apa pun bisa jadi stiker: tulisan, wajah, foto. Tepi putihnya ngikutin bentuk isinya, dan letaknya bisa diingat.',
  css: ['sticker'], js: ['fun'],
  examples: [
    { id: 'papan', title: 'Papan tempel', text: 'Seret ke mana aja di dalam papannya. Dari papan ketik: panah buat geser, Shift buat langkah besar.', align: 'fill', pad: 'none',
      html: `
        <div class="rt-board" style="min-height: 400px; border-radius: 0">
          <div class="rt-sticker rt-sticker--word" data-rt="sticker" data-key="kata" style="--tilt: -8deg; --rt-sticker: clamp(2.6rem, 11cqi, 4rem); --j: var(--rt-stroberi); left: 6%; top: 12%">kenyal<br>banget</div>
          <div class="rt-sticker" data-rt="sticker" data-key="bunga" style="--tilt: 10deg; right: 12%; top: 10%"><i class="rt-face rt-face--flat" data-rt="face" data-shape="bunga" data-mood="girang" data-rasa="lemon" style="--rt-face: 132px"></i></div>
          <div class="rt-sticker rt-sticker--holo" data-rt="sticker" data-key="holo" style="--tilt: 5deg; left: 40%; top: 47%">edisi hujan-hujanan</div>
          <div class="rt-sticker" data-rt="sticker" data-key="hati" style="--tilt: -14deg; left: 14%; bottom: 8%"><i class="rt-face rt-face--flat" data-rt="face" data-shape="hati" data-mood="malu" data-rasa="karet" style="--rt-face: 112px"></i></div>
          <div class="rt-sticker rt-sticker--label" data-rt="sticker" data-key="harga" data-rasa="blueberry" style="--tilt: -4deg; right: 9%; bottom: 15%; font-size: clamp(1.05rem, 4cqi, 1.375rem)">Rp 18.000 aja</div>
        </div>` },
    { id: 'diam', title: 'Yang nggak bisa dicopot', text: 'Tanpa `data-rt`, stikernya cuma hiasan. Pas buat ditempel di kartu harga atau foto.',
      html: `
        <div class="rt-card rt-card--pad" style="position: relative; width: 280px">
          <span class="rt-sticker rt-sticker--label" data-rasa="lemon" style="--tilt: 9deg; position: absolute; right: -18px; top: -16px">Baru!</span>
          <h3 class="rt-h2">Leci Mawar</h3>
          <p class="rt-muted">Wangi, agak dramatis.</p>
        </div>` },
  ],
  classes: [['rt-sticker', 'Pembungkus. Isinya bebas.'], ['rt-sticker--word --label --holo', 'Kata raksasa, label berwarna, dan label hologram.'], ['rt-board', 'Papan yang membatasi geraknya.']],
  attrs: [['data-rt="sticker"', '–', 'Membuatnya bisa dipindah.'], ['data-key', '–', 'Nama kunci untuk mengingat letaknya di perangkat ini.']],
  vars: [['--tilt', 'Kemiringan, misalnya `-8deg`.'], ['--rt-sticker', 'Ukuran huruf `--word`.'], ['--rt-sticker-edge', 'Warna tepi potongan.']],
  methods: [['.reset()', 'Balik ke letak semula.']],
  events: [['rt:move', '`{ x, y }`']],
  keys: [['Panah', 'Geser 12 px.'], ['Shift panah', 'Geser 48 px.']],
});

/* ── Marquee ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'marquee', name: 'Marquee', group: 'Seru', icon: 'swap', shape: 'awan', mood: 'pusing', short: 'pita yang ikut ngebut', keywords: 'marquee ticker berjalan pita logo teks jalan',
  lead: 'Pita berjalan yang ikut ngebut dan miring waktu halamannya digulir. Berhenti kalau disentuh, dan selalu ada tombol jeda.',
  css: ['marquee'], js: ['fun'],
  examples: [
    { id: 'pita', title: 'Pita', text: 'Coba gulir halamannya cepat-cepat sambil lihat pitanya.', align: 'fill', pad: 'none', plain: true,
      html: `
        <div style="padding-block: 44px; overflow: clip">
          <div class="rt-marquee rt-marquee--band" data-rt="marquee" data-speed="90" style="rotate: -2deg; margin-inline: -20px">
            <div class="rt-marquee__row">
              <span>dingin</span>${muka('girang', 'lemon')}<span>kenyal</span>${muka('naksir', 'karet')}<span>nggak bikin baper</span>${muka('kaget', 'soda')}<span>eh, bikin deng</span>${muka('malu', 'apel')}
            </div>
          </div>
          <div class="rt-marquee rt-marquee--band" data-rt="marquee" data-speed="-70" data-rasa="lemon" style="rotate: 1.5deg; margin: -6px -20px 0">
            <div class="rt-marquee__row">
              <span>doger</span>${muka('senang', 'stroberi')}<span>cincau</span>${muka('keren', 'anggur')}<span>cendol</span>${muka('intip', 'apel')}<span>markisa</span>${muka('mangap', 'jeruk')}
            </div>
          </div>
        </div>` },
    { id: 'kata', title: 'Kata orang', text: 'Isinya boleh apa aja, termasuk kartu. `--fade` memudarkan kedua ujungnya.', align: 'fill', pad: 'none',
      html: `
        <div class="rt-marquee rt-marquee--fade" data-rt="marquee" data-speed="40" style="--rt-marquee-gap: 14px; padding-block: 26px">
          <div class="rt-marquee__row">
            ${[['nadia', 'Nadia', 'Jelinya mantul sampai ke lantai. Serius.'], ['bima', 'Bima', 'Sedotannya gede, hidup jadi mudah.'], ['tari', 'Tari', 'Pesan satu, pulang bawa empat.'], ['yusuf', 'Yusuf', 'Yang hitam jangan diremehin.']].map(([f, n, t]) => `<article class="rt-card rt-card--pad" style="width: 270px"><p>${t}</p><div class="rt-person" style="margin-top: 14px">${av(f, '')}<span><b>${n}</b></span></div></article>`).join('\n            ')}
          </div>
        </div>` },
  ],
  classes: [['rt-marquee > rt-marquee__row', 'Isinya digandakan sendiri sampai penuh. Salinannya disembunyikan dari pembaca layar.'], ['rt-marquee--band', 'Pita berwarna dengan huruf judul.'], ['rt-marquee--fade', 'Kedua ujungnya memudar.']],
  attrs: [['data-speed', '`60`', 'Piksel per detik. Negatif berarti ke kanan.'], ['data-skew', '`true`', 'Ikut miring saat halaman digulir.']],
  vars: [['--rt-marquee-gap', 'Jarak antar butir, bawaan `28px`.']],
  methods: [['.pause(true | false)', 'Menjeda atau menjalankan lagi.']],
});

/* ── Huruf ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'huruf', name: 'Jelly letters', group: 'Seru', icon: 'text-aa', shape: 'tetes', mood: 'kaget', short: 'judul yang menghindar', keywords: 'huruf judul teks animasi kinetic typography split text letters',
  lead: 'Hurufnya jatuh satu-satu, terus minggir waktu kursormu lewat. Klik satu huruf, dia lompat. Pembaca layar tetap dapat satu kalimat utuh.',
  css: ['letters'], js: ['fun'],
  examples: [
    { id: 'judul', title: 'Judul', align: 'fill', pad: 'lg', minH: 280,
      html: `
        <h2 class="rt-display rt-letters" data-rt="letters" style="font-size: clamp(3rem, 13cqi, 7rem); line-height: .95; text-align: center; text-wrap: balance">Colek aku dong</h2>` },
    { id: 'ganti', title: 'Ganti kata', text: '`.set()` melempar huruf lama ke atas dan menjatuhkan yang baru.', align: 'fill', pad: 'lg',
      html: `
        <div class="rt-stack" style="--gap: 26px; align-items: center">
          <h2 class="rt-display rt-letters rt-letters--rasa" data-rt="letters" id="kata" style="font-size: clamp(3rem, 12cqi, 6rem); line-height: 1">Laper</h2>
          <button class="rt-btn rt-btn--solid rt-btn--lg" type="button" id="ganti">Ganti mood</button>
        </div>`,
      js: `
        const kata = ['Laper', 'Ngantuk', 'Kangen', 'Gabut', 'Kenyang'];
        let ke = 0;
        document.querySelector('#ganti').addEventListener('click', () => {
          ke = (ke + 1) % kata.length;
          Raut.letters('#kata').set(kata[ke]);
        });` },
  ],
  classes: [['rt-letters', 'Pada judul mana pun.'], ['rt-letters--rasa', 'Tiap huruf beda warna.']],
  attrs: [['data-reach', '`150`', 'Jarak kursor yang mulai mendorong huruf, dalam piksel.'], ['data-push', '`1`', 'Kuatnya dorongan.'], ['data-drop', '`true`', 'Hurufnya jatuh satu per satu saat pertama tampil.']],
  methods: [['.set(teks)', 'Mengganti kata dengan animasi.']],
});

/* ── Obrolan ───────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'obrolan', name: 'Chat', group: 'Seru', icon: 'chats-circle', shape: 'kotak', mood: 'mikir', short: 'balon, sedang mengetik, reaksi', keywords: 'obrolan chat pesan balon bubble messenger typing bot',
  lead: 'Balon yang membal satu-satu, titik-titik yang nggak sabaran, dan lawan bicara yang mukanya ketahuan.',
  css: ['chat'], js: ['fun'],
  examples: [
    { id: 'pesan', title: 'Obrolan', text: 'Ketik sesuatu, nanti dibalas. Coba sebut “doger”.', align: 'fill',
      html: `
        <section class="rt-card rt-chat" data-rt="chat" id="ngobrol" style="max-width: 420px; height: 470px; margin-inline: auto" aria-label="Obrolan dengan Doger">
          <header class="rt-row" style="--gap: 12px; padding: 16px 20px 12px; border-bottom: 1px solid var(--rt-line)">
            <i class="rt-face rt-face--flat" data-rt="face" data-shape="bulat" data-mood="senang" data-rasa="karet" id="doger" style="--rt-face: 48px"></i>
            <div class="rt-grow"><b>Doger</b><p class="rt-small rt-muted">Biasanya bales cepet</p></div>
          </header>
          <div class="rt-chat__log">
            <span class="rt-chat__day">Hari ini</span>
            <div class="rt-bubble"><i class="rt-muka" data-mood="senang" data-rasa="karet"></i><p>Halo! Mau yang manis apa yang asem?</p></div>
            <div class="rt-bubble rt-bubble--me"><p>Yang dingin</p><span class="rt-bubble__time">14.02</span></div>
            <div class="rt-bubble"><i class="rt-muka" data-mood="girang" data-rasa="karet"></i><p>Semuanya dingin, kak. Kita jualan es.</p></div>
          </div>
          <form class="rt-chat__form">
            <input class="rt-input" type="text" aria-label="Tulis pesan" placeholder="Tulis pesan" autocomplete="off">
            <button class="rt-btn rt-btn--solid rt-btn--icon rt-btn--pill" type="submit" aria-label="Kirim">${i('paper-plane-tilt')}</button>
          </form>
        </section>`,
      js: `
        const obrolan = Raut.chat('#ngobrol');
        const doger = Raut.face('#doger');
        const jawab = [
          [/doger/i, 'Kamu manggil aku?', 'naksir'],
          [/makasih|terima kasih/i, 'Sama-sama. Aku jadi malu.', 'malu'],
          [/mahal|harga/i, 'Rp 18.000 aja, kak. Kenyalnya gratis.', 'keren'],
        ];
        const lain = [['Hmm, bentar, aku mikir dulu.', 'mikir'], ['Boleh! Mau dibungkus?', 'girang'], ['Wah, aku baru tahu.', 'kaget']];
        let ke = 0;
        obrolan.el.addEventListener('rt:send', (e) => {
          const [, balas, mood] = jawab.find(([pola]) => pola.test(e.detail.text)) || [0, ...lain[ke++ % lain.length]];
          doger.mood('mikir');
          setTimeout(() => obrolan.typing(true, 'mikir'), 350);
          setTimeout(() => {
            obrolan.say(balas, { mood, rasa: 'karet' });
            doger.mood(mood, 2400).hop(0.6);
          }, 1700);
        });` },
    { id: 'balon', title: 'Balon', text: 'Tanpa JavaScript juga jalan. Nama, waktu, dan reaksinya boleh dipasang sesukamu.', align: 'fill',
      html: `
        <div class="rt-chat" style="max-width: 420px; margin-inline: auto">
          <div class="rt-chat__log" role="log" aria-label="Grup dapur" tabindex="0">
            <div class="rt-bubble"><i class="rt-muka" data-mood="keren" data-rasa="soda"></i><b>Bima</b><p>Panci 214 aman. Kenyalnya 9,8.</p><span class="rt-bubble__react"><i class="rt-muka" data-mood="girang" data-rasa="lemon"></i> 4</span></div>
            <div class="rt-bubble rt-bubble--me" style="margin-top: 18px"><p>Yang 0,2 ke mana?</p></div>
            <div class="rt-bubble rt-bubble--me"><p>Jangan bilang kamu makan</p><span class="rt-bubble__time">Dibaca 14.11</span></div>
            <div class="rt-bubble rt-bubble--typing" role="img" aria-label="Bima sedang mengetik"><i class="rt-muka" data-mood="malu" data-rasa="soda"></i><span><i></i><i></i><i></i></span></div>
          </div>
        </div>` },
  ],
  classes: [['rt-chat > rt-chat__log', 'Area pesan. Gulirannya selalu mengejar pesan terbaru.'], ['rt-bubble, --me, --typing', 'Balon lawan, balonmu, dan titik-titik.'], ['rt-bubble__time, __react', 'Waktu dan reaksi.'], ['rt-chat__form', 'Formulir kirim.'], ['rt-chat__day', 'Pemisah hari.']],
  methods: [['.say(teks, { me, name, mood, rasa })', 'Menambah balon.'], ['.typing(true, mood?)', 'Menampilkan titik-titik. Hilang sendiri begitu ada pesan baru.']],
  events: [['rt:send', '`{ text }`, setelah pengguna mengirim.']],
});

/* ── Kolam ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'kolam', name: 'Physics pit', group: 'Seru', icon: 'waves', shape: 'bulat', mood: 'pusing', short: 'jatuh, numpuk, bisa dilempar', keywords: 'fisika physics gravity gravitasi bola jatuh pantul lempar matter pit',
  lead: 'Taruh elemen apa pun di dalamnya, dan dia jadi benda: jatuh, mantul, numpuk, bisa diambil dan dilempar. Mesinnya ditulis sendiri, tanpa pustaka fisika.',
  css: ['pit'], js: ['pit'],
  examples: [
    { id: 'geng', title: 'Satu geng', text: 'Ambil satu, lempar. Isinya tidur sendiri kalau sudah diam, jadi nggak makan baterai.', align: 'fill', pad: 'none', plain: true,
      html: `
        <div class="rt-sky rt-grad-gembira">
          <div class="rt-pit" data-rt="pit" id="kolam" style="height: 420px">
            ${[['bunga', 'girang', 'karet', 120], ['kotak', 'keren', 'blueberry', 104], ['hati', 'naksir', 'stroberi', 112], ['bintang', 'kaget', 'apel', 116], ['bulat', 'senang', 'soda', 100], ['awan', 'tidur', 'anggur', 112], ['permen', 'mangap', 'jeruk', 108]].map(([s, m, r, w]) => `<i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${m}" data-rasa="${r}" style="--rt-face: ${w}px"></i>`).join('\n            ')}
            <span class="rt-btn rt-btn--ink rt-btn--pill rt-btn--lg">gula aren</span>
            <span class="rt-btn rt-btn--pill rt-btn--lg">santan</span>
          </div>
        </div>
        <div class="rt-row rt-row--center" style="padding: 18px">
          <button class="rt-btn" type="button" id="guncang">${i('waves')} Guncang</button>
          <button class="rt-btn rt-btn--solid" type="button" id="tambah">${i('plus')} Tambah satu</button>
        </div>`,
      js: `
        const kolam = Raut.pit('#kolam');
        document.querySelector('#guncang').addEventListener('click', () => kolam.shake());
        document.querySelector('#tambah').addEventListener('click', () => {
          const acak = (dari) => dari[Math.floor(Math.random() * dari.length)];
          const teman = Raut.h('i.rt-face', { style: { '--rt-face': '96px' }, dataset: {
            rt: 'face', shape: acak(Raut.shapes), mood: acak(Raut.moods), rasa: acak(['karet', 'lemon', 'apel', 'soda', 'jeruk', 'anggur']),
          } });
          kolam.el.append(teman); // anak baru otomatis ikut jatuh
        });` },
    { id: 'minat', title: 'Pilih minat', text: 'Isinya boleh kontrol sungguhan. Chip ini tetap checkbox biasa yang bisa difokus dan dikirim.', align: 'fill', pad: 'none',
      html: `
        <div class="rt-pit" data-rt="pit" data-upright="0.9" style="height: 300px">
          ${['Doger', 'Cincau', 'Cendol', 'Blau', 'Lemon', 'Markisa', 'Alpukat', 'Leci', 'Kelapa', 'Mangga'].map((t, x) => `<label class="rt-chip" style="--j: var(--rt-${RASA[x % 8]}); font-size: 1.125rem"><input type="checkbox" name="minat" value="${t.toLowerCase()}"${x % 4 ? '' : ' checked'}>${t}</label>`).join('\n          ')}
        </div>` },
  ],
  attrs: [['data-gravity', '`2300`', 'Tarikan ke bawah.'], ['data-bounce', '`0.36`', 'Pantulan, 0 sampai 1.'], ['data-upright', '`0.5`', 'Keinginan untuk kembali tegak, 0 sampai 1.'], ['data-grab', '`true`', 'Bisa diambil dan dilempar.'], ['data-scroll', '`true`', 'Ikut melompat saat halaman digulir.'], ['data-delay', '`70`', 'Jeda jatuh antar benda, dalam milidetik.']],
  methods: [['.add(el) .remove(el)', 'Menambah atau mengambil benda.'], ['.shake(kuat, { from, to })', 'Mengguncang semuanya, atau hanya yang berada di rentang `from` sampai `to` piksel.'], ['.pause() .play()', 'Menghentikan dan melanjutkan.'], ['.settle()', 'Langsung ke posisi diam.']],
  events: [['rt:throw', '`{ item }`, setelah benda dilempar.'], ['rt:land', '`{ item, x, power }`, tiap kali ada yang mendarat di dasar. `power` 0 sampai 1.']],
});

/* ── Cipratan dan bunyi ────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'cipratan', name: 'Splash dan bunyi', group: 'Seru', icon: 'confetti', shape: 'permen', mood: 'girang', short: 'muncrat, bunyi, pegas', keywords: 'confetti cipratan burst bunyi suara sound haptic getar spring pegas squish',
  lead: 'Bumbu penyedap. Muncratin jeli dari tombol mana pun, nyalain bunyi kenyal, atau pinjam pegasnya buat animasimu sendiri.',
  css: ['face'], js: ['juice'],
  examples: [
    { id: 'muncrat', title: 'Cipratan', text: 'Paling gampang: tempel `data-rt-burst`. Mau atur jumlah dan rasanya, panggil `Raut.burst()`.',
      html: `
        <div class="rt-row rt-row--center">
          <button class="rt-btn rt-btn--solid rt-btn--lg" type="button" data-rt-burst>${i('confetti')} Rayain</button>
          <button class="rt-btn rt-btn--lg" type="button" id="hujan">Hujan lemon</button>
        </div>`,
      js: `
        document.querySelector('#hujan').addEventListener('click', (e) => {
          Raut.burst(e.currentTarget, { count: 60, power: 1.4, colors: ['lemon', 'jeruk'] });
        });` },
    { id: 'bunyi', title: 'Bunyi', text: 'Dibuat langsung oleh browser, jadi nggak ada berkas suara. Bawaannya mati, dan pilihannya diingat per perangkat.',
      html: `
        <div class="rt-stack" style="--gap: 20px; align-items: center">
          <label class="rt-choice"><input class="rt-switch rt-switch--lg" type="checkbox" role="switch" id="suara"> Nyalakan bunyi kenyal</label>
          <div class="rt-row rt-row--center" id="piano">
            ${['tekan', 'lepas', 'colek', 'nyala', 'mati', 'hore', 'yah', 'cipak'].map((n, x) => `<button class="rt-btn rt-btn--key" type="button" value="${n}" style="--j: var(--rt-${RASA[x]})">${n}</button>`).join('\n            ')}
          </div>
        </div>`,
      js: `
        const saklar = document.querySelector('#suara');
        saklar.checked = Raut.sound();
        saklar.addEventListener('change', () => Raut.sound(saklar.checked));
        document.querySelector('#piano').addEventListener('click', (e) => {
          if (!e.target.value) return;
          if (!Raut.sound()) { saklar.checked = true; Raut.sound(true); }
          Raut.blip(e.target.value);
        });` },
    { id: 'pegas', title: 'Pinjam pegasnya', text: '`Raut.spring()` mengejar angka tujuan dengan rasa kenyal yang sama. Gerakkan kursor di dalam kotaknya.', align: 'fill', pad: 'none',
      html: `
        <div id="arena" style="position: relative; height: 260px; overflow: clip; touch-action: none">
          <i class="rt-muka" data-mood="mangap" data-rasa="jeruk" id="kejar" style="--rt-face: 74px; position: absolute; left: 0; top: 0"></i>
        </div>`,
      js: `
        const arena = document.querySelector('#arena');
        const bola = document.querySelector('#kejar');
        const pegas = Raut.spring({ x: arena.clientWidth / 2, y: 130 }, (v) => {
          bola.style.transform = \`translate(\${v.x - 37}px, \${v.y - 37}px)\`;
        }, { stiff: 140, damp: 9 });
        pegas.set({ x: arena.clientWidth / 2, y: 130 });
        arena.addEventListener('pointermove', (e) => {
          const kotak = arena.getBoundingClientRect();
          pegas.to({ x: e.clientX - kotak.left, y: e.clientY - kotak.top });
        });` },
    { id: 'pencet', title: 'Kenyal di mana aja', text: 'Kelas `rt-press` bikin elemen apa pun ikut penyok waktu dipencet.',
      html: `
        <a class="rt-press rt-card rt-card--pad" href="#/cipratan/pencet" style="display: block; width: 260px"><b>Pencet kartu ini</b><p class="rt-muted">Cuma nambah satu kelas.</p></a>` },
  ],
  attrs: [['data-rt-burst', '–', 'Cipratan setiap kali elemennya diklik.']],
  classes: [['rt-press', 'Penyok saat ditekan.']],
  methods: [['Raut.burst(target, { count, power, colors })', '`target` berupa elemen, selektor, atau `{ x, y }`. Diam saja bila pengguna meminta gerak dikurangi.'], ['Raut.sound(true | false)', 'Menyalakan atau mematikan bunyi. Tanpa isi, membaca keadaannya.'], ['Raut.blip(nama)', '`tekan` `lepas` `colek` `nyala` `mati` `hore` `yah` `cipak`'], ['Raut.spring(awal, gambar, { stiff, damp })', 'Punya `.to()`, `.set()`, `.kick()`, dan `.stop()`.'], ['Raut.springEase(0..1)', 'Pegas yang sama sebagai `linear(…)` untuk CSS.'], ['Raut.tick(fn)', 'Panggil `fn(detik, waktu)` tiap frame sampai `fn` mengembalikan `false`. Semua gerak berbagi satu putaran, jadi tetap enteng.']],
});
})();
