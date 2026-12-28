(() => {
const { i, av, muka, wajah } = DOCS;
const { h } = Raut;

/* ── Suasana hati di hero: kata raksasa, rasa dinding, warna huruf [terang, gelap], dan muka gengnya ───── */
const MOOD = [
  { kata: 'BAPER', rasa: 'karet', huruf: ['oklch(.51 .27 268)', 'oklch(.77 .17 350)'], muka: ['naksir', 'senang', 'malu', 'naksir', 'sedih'], bilah: ['naksir', 'karet'] },
  { kata: 'NGAMBEK', rasa: 'jeruk', huruf: ['oklch(.52 .21 20)', 'oklch(.66 .22 28)'], muka: ['marah', 'marah', 'sedih', 'marah', 'mikir'], bilah: ['marah', 'stroberi'] },
  { kata: 'NGAKAK', rasa: 'lemon', huruf: ['oklch(.55 .25 352)', 'oklch(.875 .18 94)'], muka: ['girang', 'mangap', 'girang', 'senang', 'mangap'], bilah: ['girang', 'lemon'] },
  { kata: 'SALTING', rasa: 'anggur', huruf: ['oklch(.5 .26 300)', 'oklch(.76 .17 318)'], muka: ['malu', 'intip', 'malu', 'naksir', 'intip'], bilah: ['malu', 'jeruk'] },
  { kata: 'NGANTUK', rasa: 'blueberry', huruf: ['oklch(.41 .2 272)', 'oklch(.775 .14 222)'], muka: ['tidur', 'tidur', 'pusing', 'tidur', 'biasa'], bilah: ['tidur', 'blueberry'] },
  { kata: 'KAGET', rasa: 'apel', huruf: ['oklch(.52 .25 296)', 'oklch(.81 .225 136)'], muka: ['kaget', 'mangap', 'kaget', 'pusing', 'kaget'], bilah: ['kaget', 'soda'] },
];
const GENG = [['bunga', 'stroberi', 142], ['kotak', 'blueberry', 118], ['bintang', 'lemon', 140], ['hati', 'karet', 128], ['bulat', 'soda', 112], ['awan', 'apel', 134], ['permen', 'jeruk', 122], ['tetes', 'anggur', 124]];
/* Letak kilau per huruf dalam em: [kiri, atas, lebar] */
const KILAU = { A: [.245, .262, .19], G: [.15, .262, .3], S: [.14, .258, .3], T: [.075, .252, .3], B: [.075, .252, .28], E: [.075, .252, .28], P: [.075, .252, .28], R: [.075, .252, .28] };

/* ── Miniatur katalog. Tidak interaktif, seluruh petak adalah tautan ───────────────────────────────────── */
const field = (ic, t) => `<span class="rt-input">${ic ? i(ic) : ''}<input value="${t}"></span>`, face = (m, s, r, w) => `<i class="rt-muka" data-mood="${m}" style="--j:var(--rt-${r});--rt-face:${w}px"></i>`;
const MINI = {
  button: `<span class="rt-row rt-row--center" style="--gap:9px"><button class="rt-btn rt-btn--solid rt-btn--lg">Pencet</button><button class="rt-btn rt-btn--icon rt-btn--lg">${i('heart')}</button></span>`,
  card: `<span class="rt-card rt-stat" style="width:190px"><span class="rt-stat__label">Pesanan</span><span class="rt-stat__value">268</span><span class="rt-stat__note"><span class="rt-delta rt-delta--up">8,1%</span> minggu ini</span></span>`,
  badge: `<span class="rt-row rt-row--center" style="--gap:9px;max-width:200px"><span class="rt-badge rt-badge--solid rt-tone-success">Aktif</span><span class="rt-badge rt-tone-warning">Nunggu</span><span class="rt-badge rt-badge--solid" data-rasa="karet">Baru</span><span class="rt-tag">Grosir</span></span>`,
  avatar: `<span class="rt-avatars">${av('sekar', '', 'rt-avatar--lg')}${av('bima', '', 'rt-avatar--lg')}${av('tari', '', 'rt-avatar--lg')}<span class="rt-avatar rt-avatar--lg rt-avatars__more">+5</span></span>`,
  input: `<span style="display:grid;gap:9px;width:200px">${field('envelope-simple', 'raka@kenyal.id')}<span class="rt-input"><input value="es-doger" type="password">${i('eye')}</span></span>`,
  select: `<span class="rt-card h-tumpuk" style="width:184px">${[['Es Doger', 1], ['Cincau Hitam', 0], ['Cendol Dawet', 0]].map(([t, on]) => `<span class="rt-menu__item"${on ? ' data-on' : ''}>${t}${on ? `<span class="rt-menu__end">${i('check')}</span>` : ''}</span>`).join('')}</span>`,
  choice: `<span class="rt-row rt-row--center" style="--gap:16px"><input class="rt-switch rt-switch--lg" type="checkbox" checked><input class="rt-check rt-check--lg" type="checkbox" checked><input class="rt-radio rt-radio--lg" type="radio" checked></span>`,
  slider: `<span style="display:grid;gap:8px;width:196px"><input class="rt-slider" type="range" value="78" style="--rt-v:76%" data-level="high"><input class="rt-slider" type="range" value="20" style="--rt-v:24%" data-level="low" data-rasa="lemon"></span>`,
  datepicker: `<span class="rt-card h-tanggal"><b>Desember</b>${'S S R K J S M'.split(' ').map((d) => `<i>${d}</i>`).join('')}${Array.from({ length: 14 }, (_, k) => `<span${k > 2 && k < 9 ? ` data-in${k === 3 || k === 8 ? '="ujung"' : ''}` : ''}>${k + 14}</span>`).join('')}</span>`,
  uploader: `<span class="rt-card" style="width:min(300px,100%);padding:14px 18px 18px"><span class="rt-row rt-row--nowrap">${i('file-image')}<b class="rt-grow rt-truncate">es-doger.jpg</b><span class="rt-small rt-num">64%</span></span><span class="rt-progress" style="--rt-value:64;margin-top:11px"></span></span>`,
  form: `<span style="display:grid;gap:6px;width:200px"><b class="rt-small">Email</b><span class="rt-input" style="--_ring:var(--rt-danger)"><input value="raka@"></span><span class="rt-error">Belum lengkap tuh</span></span>`,
  navbar: `<span class="rt-card" style="flex-direction:row;align-items:center;gap:14px;padding:9px 11px 11px 13px;width:min(330px,100%);border-radius:99px">${face('senang', 0, 'karet', 32)}<span class="rt-small"><b>Menu</b></span><span class="rt-small h-lebar">Cabang</span><button class="rt-btn rt-btn--solid rt-btn--sm" style="margin-left:auto">Pesan</button></span>`,
  sidebar: `<span style="display:grid;gap:3px;width:180px"><span class="rt-sidebar__item" aria-current="page">${i('house-simple')}<span>Ringkasan</span></span><span class="rt-sidebar__item">${i('package')}<span>Pesanan</span><span class="rt-count rt-count--muted">28</span></span><span class="rt-sidebar__item">${i('users')}<span>Pelanggan</span></span></span>`,
  tabs: `<span class="h-pil"><span>Hari</span><span data-on>Minggu</span><span>Bulan</span></span>`,
  breadcrumb: `<span class="rt-row rt-row--center" style="--gap:8px;font-weight:650"><span class="rt-muted">Dapur</span>${i('caret-right')}<span class="rt-muted">Bahan</span>${i('caret-right')}<b>Tape</b></span>`,
  pagination: `<span class="rt-row rt-row--center h-hal" style="--gap:4px"><span class="rt-pages__item">1</span><span class="rt-pages__item" aria-current="page">2</span><span class="rt-pages__item">3</span><span class="rt-pages__item">${i('caret-right')}</span></span>`,
  stepper: `<span class="rt-steps" style="width:min(300px,100%)"><span class="rt-steps__list" style="display:flex"><span class="rt-steps__item" data-state="done"><span class="rt-steps__node"></span><span class="rt-steps__label">Rasa</span></span><span class="rt-steps__item" data-state="now"><span class="rt-steps__node"></span><span class="rt-steps__label">Alamat</span></span><span class="rt-steps__item" data-state="wait"><span class="rt-steps__node"></span><span class="rt-steps__label">Bayar</span></span></span></span>`,
  dialog: `<span class="rt-card" style="width:min(290px,100%);padding:18px 20px 20px;gap:4px;box-shadow:var(--rt-raise-3)"><span class="rt-row rt-row--nowrap" style="--gap:12px">${face('kaget', 0, 'stroberi', 46)}<span><b>Yakin dihapus?</b><br><span class="rt-small rt-muted">Nggak bisa balik lho.</span></span></span><span class="rt-row rt-row--end" style="margin-top:9px;--gap:8px"><button class="rt-btn rt-btn--sm">Batal</button><button class="rt-btn rt-btn--solid rt-btn--sm rt-tone-danger">Hapus</button></span></span>`,
  drawer: `<span class="h-laci"><span class="rt-card"><b>Keranjang</b><i></i><i></i><i style="width:60%"></i><button class="rt-btn rt-btn--solid rt-btn--xs rt-btn--block">Bayar</button></span></span>`,
  menu: `<span class="rt-card h-tumpuk" style="width:190px"><span class="rt-menu__item" data-on>${i('pencil-simple')} Ubah <kbd class="rt-kbd">E</kbd></span><span class="rt-menu__item">${i('copy')} Gandakan <kbd class="rt-kbd">D</kbd></span><span class="rt-menu__item rt-tone-danger">${i('trash')} Hapus</span></span>`,
  popover: `<span class="rt-card" style="padding:13px 17px 16px;width:206px;box-shadow:var(--rt-raise-3)"><span class="rt-person">${av('sekar', '')}<span><b>Sekar Ayunda</b><small>Kepala dapur</small></span></span></span>`,
  tooltip: `<span style="display:grid;gap:11px;justify-items:center"><span class="h-tip">Tebal <kbd>Ctrl B</kbd></span><button class="rt-btn rt-btn--icon">${i('text-b')}</button></span>`,
  command: `<span class="rt-card h-tumpuk" style="width:min(300px,100%)"><span class="rt-row rt-row--nowrap" style="padding:8px 12px 11px;font-weight:600">${i('magnifying-glass')} pesanan<i class="h-caret"></i></span><span class="rt-menu__item" data-on>${i('plus')} Pesanan baru <kbd class="rt-kbd">N</kbd></span><span class="rt-menu__item">${i('package')} Lihat semua pesanan</span></span>`,
  toast: `<span class="h-toast"><span></span><span></span><span class="rt-card">${face('girang', 0, 'apel', 42)}<span><b>Uangnya masuk!</b><br><span class="rt-small rt-muted">Rp 1.180.000 dari Es Pagi</span></span></span></span>`,
  alert: `<span class="rt-alert rt-tone-warning" style="width:min(310px,100%)">${muka('mikir')}<span class="rt-alert__title">Tapenya tinggal 14</span><span class="rt-alert__text">Cukup sampai besok sore.</span></span>`,
  notification: `<span class="rt-card" style="width:min(310px,100%);padding:7px 0 11px">${[['sekar', '<b>Sekar</b> ganti resep lagi', '12 mnt', 1], ['yusuf', '<b>Yusuf</b> kirim tiga dus', '1 jam', 0]].map(([f, t, w, u]) => `<span class="rt-row rt-row--nowrap" style="padding:7px 17px">${av(f, '', 'rt-avatar--sm')}<span class="rt-small rt-grow rt-truncate">${t}</span><span class="rt-tiny rt-faint">${w}</span>${u ? '<span class="rt-dot rt-tone-accent"></span>' : ''}</span>`).join('')}</span>`,
  progress: `<span class="rt-row rt-row--nowrap" style="--gap:20px"><span class="rt-ring" style="--rt-value:72"><span>72%</span></span><span style="display:grid;gap:12px;width:104px"><span class="rt-progress" style="--rt-value:64"></span><span class="rt-progress" data-rasa="lemon" style="--rt-value:88"></span></span></span>`,
  loader: `<span class="rt-row rt-row--center" style="--gap:26px"><span class="rt-loader rt-loader--lg rt-loader--bounce" data-rasa="stroberi"></span><span class="rt-loader rt-loader--xl rt-loader--muka" data-rasa="lemon"></span><span class="rt-loader rt-loader--lg rt-loader--bunga" data-rasa="anggur"></span></span>`,
  table: `<span class="rt-card h-baris" style="width:214px">${[['Raka', '1.180.000', 'success'], ['Tari', '472.000', 'warning'], ['Yusuf', '2.360.000', 'success']].map(([n, v, t]) => `<span><span class="rt-dot rt-tone-${t}"></span>${n}<b class="rt-num">${v}</b></span>`).join('')}</span>`,
  datagrid: `<span class="rt-card h-grid" style="width:min(320px,100%)">${[['', 'Pesanan', 'Rasa', 'Gelas'], ['x', 'KY-2081', 'Doger', '12'], ['', 'KY-2080', 'Cincau', '9'], ['x', 'KY-2079', 'Cendol', '16']].map(([c, ...t], k) => `<span${k ? (c ? ' data-on' : '') : ' data-head'}><input class="rt-check rt-check--sm" type="checkbox"${c ? ' checked' : ''}>${t.map((x) => `<span>${x}</span>`).join('')}</span>`).join('')}</span>`,
  chart: `<span class="h-batang">${[38, 54, 46, 68, 60, 96, 74].map((v, k) => `<i style="height:${v}%"${k === 5 ? ' data-on' : ''}></i>`).join('')}</span>`,
  calendar: `<span class="rt-card h-kal">${Array.from({ length: 14 }, (_, k) => `<span>${k + 21 > 31 ? k - 10 : k + 21}${{ 1: '<i style="--c:var(--rt-s1)"></i>', 4: '<i style="--c:var(--rt-s2)"></i>', 6: '<i style="--c:var(--rt-s3)"></i><i style="--c:var(--rt-s1)"></i>', 9: '<i style="--c:var(--rt-s5)"></i>' }[k] || ''}</span>`).join('')}</span>`,
  timeline: `<ol class="rt-timeline h-waktu" style="width:170px">${[['done', 'check', 'Dimasak'], ['now', 'moped', 'Di jalan'], ['next', 'house-simple', 'Sampai']].map(([s, ic, t]) => `<li class="rt-timeline__item" data-state="${s}" style="padding-bottom:10px"><span class="rt-timeline__node">${i(ic)}</span><span class="rt-timeline__body"><span class="rt-timeline__title">${t}</span></span></li>`).join('')}</ol>`,
  carousel: `<span class="h-korsel"><b class="rt-grad-blau">${face('keren', 0, 'soda', 44)}</b><b class="rt-grad-cendol">${face('senang', 0, 'apel', 44)}</b><b class="rt-grad-doger">${face('girang', 0, 'stroberi', 62)}</b><i></i></span>`,
  accordion: `<span class="rt-card" style="width:214px;padding:4px 18px 12px"><span class="h-acc"><b>Tahan berapa lama?</b>${i('minus')}</span><span class="rt-small rt-muted">Dua hari di kulkas.</span><span class="h-acc"><b>Bisa grosir?</b>${i('plus')}</span></span>`,
  empty: `<span class="h-kosong"><i class="rt-muka" data-mood="tidur" style="--j:var(--rt-soda);--rt-face:74px"></i></span>`,
  face: `<span class="rt-row rt-row--center" style="--gap:6px">${face('girang', 0, 'karet', 66)}${face('keren', 0, 'jeruk', 66)}${face('intip', 0, 'apel', 66)}</span>`,
  reaksi: `<span class="rt-card h-reaksi">${face('senang', 0, 'soda', 40)}${face('naksir', 0, 'karet', 56)}${face('girang', 0, 'lemon', 40)}${face('kaget', 0, 'jeruk', 40)}</span>`,
  dok: `<span class="rt-card h-reaksi" style="gap:7px">${[['house-simple', 'karet', 42], ['ice-cream', 'jeruk', 58], ['map-pin', 'apel', 42], ['user', 'soda', 42]].map(([n, r, w]) => `<b style="--j:var(--rt-${r});width:${w}px;height:${w}px;font-size:${w * .44}px">${i(n)}</b>`).join('')}</span>`,
  tumpukan: `<span class="h-kartu"><b class="rt-grad-cendol"></b><b class="rt-grad-blau"></b><b class="rt-grad-doger">${face('naksir', 0, 'stroberi', 54)}</b></span>`,
  gosok: `<span class="h-gosok"><b>Gratis tape</b><i></i></span>`,
  geser: `<span class="h-geser">${face('girang', 0, 'karet', 46)}<b>Geser buat bayar</b></span>`,
  stiker: `<span style="display:block;position:relative;width:210px;height:104px"><span class="rt-sticker rt-sticker--word" style="--tilt:-8deg;--rt-sticker:2.5rem;--j:var(--rt-stroberi);position:absolute;left:0;top:8px">kenyal</span><span class="rt-sticker rt-sticker--holo" style="--tilt:5deg;position:absolute;right:0;bottom:0;font-size:.875rem">edisi hujan</span></span>`,
  marquee: `<span class="h-pita"><span>dingin ${face('girang', 0, 'lemon', 30)} kenyal ${face('naksir', 0, 'karet', 30)} dingin</span></span>`,
  huruf: `<span class="h-huruf"><b>w</b><b>o</b><b>w</b></span>`,
  obrolan: `<span style="display:grid;gap:7px;width:200px"><span class="rt-bubble" style="justify-self:start">Mau yang mana?</span><span class="rt-bubble rt-bubble--me" style="justify-self:end">Yang dingin</span></span>`,
  kolam: `<span class="h-kolam">${face('senang', 0, 'jeruk', 56)}${face('pusing', 0, 'apel', 64)}${face('keren', 0, 'anggur', 50)}${face('mangap', 0, 'lemon', 58)}</span>`,
  cipratan: `<span class="h-ciprat">${['stroberi', 'lemon', 'soda', 'apel', 'jeruk', 'anggur', 'karet', 'lemon', 'soda'].map((r, k) => `<i style="--j:var(--rt-${r});--a:${k * 40}deg;--r:${k % 2 ? 52 : 38}px"></i>`).join('')}<button class="rt-btn rt-btn--solid rt-btn--icon">${i('confetti')}</button></span>`,
  grid: `<span class="h-lay" style="grid-template-columns:repeat(3,1fr)"><i></i><i></i><i></i><i></i><i></i><i></i></span>`,
  bento: `<span class="h-lay" style="grid-template-columns:repeat(3,1fr)"><i style="grid-column:span 2" data-on></i><i style="grid-row:span 2"></i><i></i><i></i></span>`,
  section: `<span class="h-lay" style="grid-template-rows:2fr 1fr .5fr"><i data-on></i><i></i><i></i></span>`,
  shell: `<span class="h-lay" style="grid-template-columns:1fr 3.200fr;grid-template-rows:1fr 2.500fr"><i style="grid-row:span 2" data-on></i><i></i><i></i></span>`,
  halaman: `<span class="h-lay" style="grid-template-columns:repeat(4,1fr)"><i data-rasa="karet" data-on></i><i data-rasa="soda" data-on></i><i data-rasa="anggur" data-on></i><i data-rasa="apel" data-on></i></span>`,
};

/* ── Meja mainan ─────────────────────────────────────────────────────────────────────────────────────── */
const KARTU = [['doger', 'Es Doger', 'Pink dan nggak minta maaf.', 'hati', 'naksir', 'stroberi'], ['blau', 'Blau Soda', 'Biru, dingin, agak sombong.', 'tetes', 'keren', 'lemon'], ['cendol', 'Cendol', 'Licin, nggak bisa dipegang.', 'permen', 'intip', 'apel'], ['taro', 'Taro Susu', 'Kalem di luar, rame di dalam.', 'awan', 'malu', 'soda']];
const MEJA = [`
  <article class="rt-card h-main rt-theme" data-rasa="lemon" style="--miring: -1.4deg">
    <h3 class="rt-h2">Mau yang mana?</h3>
    <div class="rt-deck" data-rt="deck" data-left="Skip" data-right="Mau!" id="h-rasa" style="--rt-deck-w: 248px">
      <div class="rt-deck__pile" aria-label="Pilihan rasa">
        ${KARTU.map(([g, n, d, s, m, r]) => `<div class="rt-deck__card rt-grad-${g}" data-value="${n}" style="padding: 20px 18px 24px; align-items: center; justify-content: space-between; text-align: center"><i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${m}" data-rasa="${r}" style="--rt-face: 138px; margin-top: 24px"></i><div><b class="rt-h2">${n}</b><p>${d}</p></div></div>`).join('')}
        <div class="rt-deck__end">${muka('tidur', 'kola', '--rt-face: 64px')}<p class="rt-h3">Habis!</p><p class="rt-small rt-muted">Pencet tombol tengah buat narik lagi.</p></div>
      </div>
      <div class="rt-deck__acts"><button class="rt-btn rt-btn--icon rt-btn--pill rt-btn--lg" type="button" data-swipe="left" aria-label="Skip">${i('x')}</button><button class="rt-btn rt-btn--icon rt-btn--pill" type="button" data-swipe="undo" aria-label="Tarik lagi">${i('arrow-counter-clockwise')}</button><button class="rt-btn rt-btn--solid rt-btn--icon rt-btn--pill rt-btn--lg" type="button" data-swipe="right" aria-label="Mau" data-rasa="stroberi">${i('heart')}</button></div>
    </div>
  </article>`, `
  <article class="rt-card h-main rt-theme" data-rasa="soda" style="--miring: 1.2deg">
    <h3 class="rt-h3">Seberapa laper?</h3>
    <div class="rt-progress rt-progress--lg" data-rt="progress" data-value="38" data-face="true" id="h-laper" aria-label="Laper" style="margin: 26px 0 8px"></div>
    <input class="rt-slider" type="range" data-rt="slider" value="38" aria-label="Atur laparnya" id="h-atur">
  </article>`, `
  <article class="h-main rt-theme" data-rasa="karet" style="--miring: -.8deg; padding: 0">
    <div class="rt-scratch" data-rt="scratch" data-label="Gosok aku" data-rasa="anggur" style="min-height: 196px"><div><p class="rt-muted">Selamat, kamu dapat</p><p class="rt-display" style="font-size: 2.75rem">Gratis tape</p></div></div>
  </article>`,
], MEJA2 = [`
  <article class="rt-card h-main rt-theme" data-rasa="anggur" style="--miring: .9deg">
    <div class="h-penonton" aria-hidden="true">${[['kotak', 'soda'], ['bunga', 'karet'], ['tetes', 'jeruk']].map(([s, r]) => `<i class="rt-face" data-rt="face" data-watch="#h-masuk" data-shape="${s}" data-rasa="${r}"></i>`).join('')}</div>
    <form class="rt-stack" id="h-masuk" style="--gap: 13px" novalidate>
      <div class="rt-field"><label class="rt-label" for="h-email">Email</label><input class="rt-input" id="h-email" type="email" placeholder="nama@contoh.id" autocomplete="off"></div>
      <div class="rt-field"><label class="rt-label" for="h-sandi">Kata sandi</label><div class="rt-input" data-rt="password"><input id="h-sandi" type="password" placeholder="Mereka nggak ngintip" autocomplete="off"></div></div>
      <button class="rt-btn rt-btn--solid rt-btn--lg rt-btn--block" type="submit">Masuk</button>
    </form>
  </article>`, `
  <article class="rt-card h-main rt-theme" data-rasa="apel" style="--miring: -1.3deg">
    <h3 class="rt-h3">Kasih kabar</h3>
    <div class="h-kabar">${[['success', 'girang', 'Kabar baik'], ['info', 'mikir', 'Sekadar info'], ['warning', 'kaget', 'Waduh'], ['danger', 'sedih', 'Kabar buruk']].map(([t, m, n]) => `<button class="rt-press rt-tone-${t}" type="button" value="${t}" aria-label="${n}" data-rt-tip="${n}"><i class="rt-muka" data-mood="${m}"></i></button>`).join('')}</div>
  </article>`, `
  <article class="rt-card rt-card--gradient rt-grad-gembira h-main" style="--miring: 1deg">
    <div class="rt-row rt-row--between"><h3 class="rt-h3">Totalnya</h3><b class="rt-h2 rt-num">Rp 66.000</b></div>
    <div class="rt-slide" data-rt="slide" data-busy="Bentar ya" data-done="Lunas!" id="h-bayar" data-rasa="lemon">Geser buat bayar</div>
  </article>`,
], MEJA3 = [`
  <section class="rt-card rt-chat h-main rt-theme" data-rt="chat" id="h-obrol" aria-label="Obrolan dengan Doger" data-rasa="stroberi" style="--miring: -1deg; height: 408px; padding: 0">
    <header class="rt-row" style="--gap: 11px; padding: 16px 20px 11px"><i class="rt-face rt-face--flat" data-rt="face" data-shape="hati" data-mood="senang" data-rasa="karet" id="h-doger" style="--rt-face: 50px"></i><div><b>Doger</b><p class="rt-small rt-muted">Online terus, nggak tidur</p></div></header>
    <div class="rt-chat__log"><div class="rt-bubble"><p>Halo! Mau yang manis apa yang asem?</p></div><div class="rt-bubble rt-bubble--me"><p>Yang dingin</p></div><div class="rt-bubble"><p>Semuanya dingin, kak.</p></div></div>
    <form class="rt-chat__form"><input class="rt-input" type="text" aria-label="Tulis pesan" placeholder="Bales dong" autocomplete="off"><button class="rt-btn rt-btn--solid rt-btn--icon rt-btn--pill" type="submit" aria-label="Kirim">${i('paper-plane-tilt')}</button></form>
  </section>`, `
  <article class="rt-card h-main rt-theme" data-rasa="blueberry" style="--miring: 1.3deg">
    <div class="rt-row rt-row--between"><h3 class="rt-h3">Gelas terjual</h3><div class="rt-seg rt-seg--sm" data-rt="segmented" aria-label="Rentang" id="h-rentang"><label><input type="radio" name="h-r" value="0" checked>Minggu</label><label><input type="radio" name="h-r" value="1">Bulan</label></div></div>
    <div id="h-grafik" style="--rt-chart-h: 150px; margin-top: 8px"></div>
  </article>`, `
  <article class="rt-card h-main rt-theme" data-rasa="jeruk" style="--miring: -.7deg">
    <div class="rt-settings">
      <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Lampu<small>Coba matiin</small></span><input class="rt-switch rt-switch--lg" type="checkbox" role="switch" id="h-lampu"></label>
      <label class="rt-choice rt-choice--end"><span class="rt-choice__text">Bunyi kenyal<small>Dari browser, bukan berkas</small></span><input class="rt-switch rt-switch--lg" type="checkbox" role="switch" id="h-bunyi" data-rasa="apel"></label>
    </div>
  </article>`,
];

const DATA = [{ labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'], data: [82, 96, 74, 110, 138, 204, 188] }, { labels: ['Agu', 'Sep', 'Okt', 'Nov', 'Des'], data: [1900, 2240, 2110, 2680, 3420] }];
const BALAS = [[/doger/i, 'Kamu manggil aku?', 'naksir'], [/makasih|terima kasih/i, 'Sama-sama. Jadi malu.', 'malu'], [/harga|berapa|mahal/i, 'Rp 18.000 aja, kenyalnya gratis.', 'keren']];
const BALAS2 = [['Boleh! Dibungkus apa minum sini?', 'girang'], ['Bentar, aku tanya dapur dulu.', 'mikir'], ['Hah, serius?', 'kaget']];

DOCS.page({
  id: 'home', name: 'Beranda',
  view(D) {
    const listed = D.pages.filter((p) => p.group && p.group !== 'Mulai' && p.id !== 'halaman'), n = listed.length;
    const kb = (f) => D.kb(D.sizes[f]?.gzip ?? D.sizes[f] ?? 0);
    const el = h('div.h');
    el.innerHTML = `
      <section class="h-hero" data-hero>
        <div class="h-dinding rt-theme"></div>
        <div class="h-atas rt-theme">
          <h1 class="rt-letters" data-rt="letters" aria-label="UI yang bisa baper">UI yang bisa</h1>
          <div class="h-ajak">
            <p>Pustaka komponen rasa jeli. Kenyal waktu dipencet, melirik waktu didekati, dan ngambek kalau kebanyakan dicolek. Isinya HTML, CSS, dan JavaScript biasa.</p>
            <div class="rt-row"><a class="rt-btn rt-btn--solid rt-btn--xl" href="#/mulai">Pasang</a><a class="rt-btn rt-btn--xl" href="#/button">Lihat ${n} komponen</a></div>
            <div class="h-suasana">
              <fieldset class="rt-react rt-react--sm" data-rt="react"><legend>Ganti suasana hatinya</legend>${MOOD.map((m, k) => `<label><input type="radio" name="h-mood" value="${k}"${k ? '' : ' checked'}><i class="rt-face rt-face--flat" data-rt="face" data-poke="false" data-mood="${m.bilah[0]}" data-rasa="${m.bilah[1]}"></i><span>${m.kata.toLowerCase()}</span></label>`).join('')}</fieldset>
              <button class="rt-btn rt-btn--icon rt-btn--pill" type="button" id="h-jeda" aria-label="Berhenti ganti sendiri" data-rt-tip="Berhenti ganti sendiri">${i('pause')}</button>
            </div>
          </div>
        </div>
        <div class="rt-pit h-kolamgeng" data-rt="pit" data-upright="0.72" data-delay="90">
          ${GENG.map(([s, r, w], k) => `<i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${MOOD[0].muka[k % 5]}" data-rasa="${r}" style="--w: ${w}"></i>`).join('')}
          <button class="rt-btn rt-btn--ink rt-btn--pill rt-btn--lg" type="button" id="h-jangan">jangan dipencet</button>
          <label class="h-saklar"><input class="rt-switch rt-switch--lg" type="checkbox" role="switch" aria-label="Mode gelap" id="h-gelap" data-rasa="lemon"></label>
          <span class="rt-badge rt-badge--solid h-lencana" data-rasa="apel">kenyal 100%</span>
        </div>
        <div class="h-kata" aria-hidden="true"></div>
      </section>

      <div class="rt-marquee rt-marquee--band h-pitabesar" data-rt="marquee" data-speed="80"><div class="rt-marquee__row"><span>${n} komponen</span>${muka('girang', 'lemon')}<span>nol dependensi</span>${muka('keren', 'jeruk')}<span>${kb('raut.min.js')} JS</span>${muka('naksir', 'karet')}<span>terang dan gelap</span>${muka('tidur', 'soda')}<span>bisa dari papan ketik</span>${muka('senang', 'apel')}</div></div>

      <section class="h-sek" id="home-meja">
        <header><h2 class="rt-letters" data-rt="letters">Pencet semuanya</h2><p>Nggak ada gambar di sini. Semua yang kamu lihat komponen sungguhan, sama persis dengan yang nanti kamu salin.</p></header>
        <div class="h-meja"><div>${MEJA.join('')}</div><div>${MEJA2.join('')}</div><div>${MEJA3.join('')}</div></div>
      </section>

      <section class="h-kenyal rt-sky rt-grad-blau" id="home-kenyal">
        <div class="h-dalam">
          <header><h2 class="rt-letters" data-rt="letters">Satu kenop buat semua gerak</h2><p>Geser, dan seluruh situs ini ikut jadi kaku atau kebablasan. Rumus pegasnya satu, dipakai bareng oleh CSS dan JavaScript.</p></header>
          <div class="h-pegas">
            <div class="h-baris-lompat" aria-hidden="true">${[['bulat', 'soda'], ['kotak', 'karet'], ['bunga', 'lemon'], ['permen', 'jeruk'], ['hati', 'stroberi']].map(([s, r]) => `<span><i class="rt-face rt-face--flat" data-rt="face" data-shape="${s}" data-rasa="${r}" data-mood="senang"></i></span>`).join('')}</div>
            <svg class="h-kurva" viewBox="0 0 600 200" preserveAspectRatio="none" aria-hidden="true"><line x1="0" x2="600" y1="60" y2="60"/><path/></svg>
            <div><input class="rt-slider rt-slider--lg" type="range" data-rt="slider" min="0" max="100" value="52" aria-label="Kenyal" id="h-kenop" data-rasa="lemon"><div class="h-skala"><span>kaku</span><b id="h-katakenyal">pas</b><span>kebablasan</span></div></div>
          </div>
        </div>
      </section>

      <section class="h-sek" id="home-rasa">
        <header><h2 class="rt-letters" data-rt="letters">Sembilan rasa</h2><p>Colek satu, seluruh halaman ganti rasa. Teks, bayangan, grafik, sampai cincin fokusnya dihitung ulang dari satu warna.</p></header>
        <div class="h-rasa" role="group" aria-label="Rasa">${D.rasa.map(([id, nama], k) => `<button type="button" data-pilih-rasa="${id}" aria-pressed="false"><i class="rt-face" data-rt="face" data-poke="false" data-shape="${Raut.shapes[(k * 3 + 2) % 8]}" data-mood="${['naksir', 'girang', 'keren', 'kaget', 'intip', 'senang', 'biasa', 'malu', 'tidur'][k]}" style="--j: var(--rt-${id})"></i><span>${nama}</span></button>`).join('')}</div>
        <p class="h-rasa__kaki"><a class="rt-btn rt-btn--lg" href="#/tema">${i('flask')} Racik rasa sendiri</a></p>
      </section>

      <section class="h-sek h-katalog" id="home-katalog">
        <header><h2 class="rt-letters" data-rt="letters">Isi toplesnya</h2><p>${n} komponen di ${D.groups.length - 1} bab. Tiap halamannya punya contoh yang jalan, kode yang bisa diubah langsung, dan tombol salin HTML, CSS, JS.</p></header>
      </section>

      <section class="h-sek h-pasang" id="home-pasang">
        <header><h2 class="rt-letters" data-rt="letters">Dua baris, beres</h2><p>Taruh di <code>&lt;head&gt;</code>, terus tulis HTML seperti biasa. Nggak ada langkah build, nggak ada framework yang harus dipelajari.</p>
          <dl>${[[kb('raut.min.css'), 'CSS, setelah gzip'], [kb('raut.min.js'), 'JavaScript, setelah gzip'], ['0', 'dependensi']].map(([a, b]) => `<div><dt>${b}</dt><dd>${a}</dd></div>`).join('')}</dl>
        </header>
        <div class="h-kode"></div>
      </section>

      <section class="h-sek" id="home-halaman">
        <header><h2 class="rt-letters" data-rt="letters">Halaman jadi</h2><p>Empat halaman utuh, beda rasa semua. Buka, mainin, ambil berkasnya.</p></header>
        <div class="h-jadi"></div>
      </section>

      <section class="h-tutup rt-sky rt-grad-doger">
        <div class="h-dalam"><div class="h-tidur" aria-hidden="true">${[['awan', 'soda'], ['bulat', 'lemon'], ['bunga', 'stroberi'], ['tetes', 'blueberry'], ['kotak', 'apel']].map(([s, r]) => `<i class="rt-face" data-rt="face" data-shape="${s}" data-rasa="${r}" data-mood="tidur"></i>`).join('')}</div>
        <h2 class="rt-letters" data-rt="letters">Udah, pakai aja</h2><p>Lisensinya MIT. Boleh buat tugas kuliah, boleh buat jualan.</p><div class="rt-row rt-row--center"><a class="rt-btn rt-btn--solid rt-btn--xl" href="#/mulai">Pasang</a><a class="rt-btn rt-btn--xl" href="#/tema">Racik tema</a></div></div>
      </section>`;

    /* Katalog per bab */
    const kat = el.querySelector('.h-katalog');
    D.groups.filter((g) => g !== 'Mulai').forEach((g) => {
      const [rasa, bentuk, mood] = D.bab[g], items = listed.filter((p) => p.group === g);
      const box = h('div.h-bab.rt-theme', { dataset: { rasa } }); box.innerHTML = `<div class="h-bab__kepala"><i class="rt-face rt-face--flat" data-rt="face" data-shape="${bentuk}" data-mood="${mood}"></i><h3>${g}</h3><span>${items.length} komponen</span></div>`;
      box.append(h('div.h-bab__isi', { style: { '--kolom': { 5: 3, 6: 3 }[items.length] || 4, '--kolom-s': items.length === 4 ? 2 : 3 } }, items.map((p) => { const a = h('a.h-ubin', { href: `#/${p.id}` }, h('span.h-mini', { inert: true, 'aria-hidden': 'true' }), h('b', null, p.name), h('small', null, p.short)); a.firstChild.innerHTML = MINI[p.id] || `<i class="rt-icon rt-i-${p.icon}" style="font-size:44px"></i>`; return a; })));
      kat.append(box);
    });
    el.querySelector('.h-kode').append(D.snip(`
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.css">
      <script src="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.js" defer></script>

      <button class="rt-btn rt-btn--solid" data-rt-burst>Pencet</button>`, 'html', 'index.html'), D.snip(`
      const setuju = await Raut.confirm({
        title: 'Habisin sekalian?',
        mood: 'mangap',
      });
      if (setuju) Raut.toast.success('Kenyang');`, 'js', 'JavaScript'));
    el.querySelector('.h-jadi').append(D.pages.find((p) => p.id === 'halaman').outro(D));
    return el;
  },

  mount(el, D) {
    const $ = (s) => el.querySelector(s), $$ = (s) => [...el.querySelectorAll(s)], diam = matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ── Hero: kata raksasa sebagai panggung ───────────────────────────────────────────────── */
    const hero = $('.h-hero'), atas = $('.h-atas'), kata = $('.h-kata'), kolam = $('.h-kolamgeng'), jeda = $('#h-jeda'); let huruf = [], kini = -1, otomatis = !diam, jam = 0, luas = hero.clientWidth;
    const lebar = {}, pena = document.createElement('canvas').getContext('2d'), berwarna = [kata, $('.h-ajak .rt-btn--solid')]; // lebar tiap kata per 1 px ukuran huruf
    function pasang(k, ganti) {
      const { kata: teks } = MOOD[k];
      const isi = [...teks].map((c, n) => { const [x, y, w] = KILAU[c] || [.052, .252, .175]; return h('span', { dataset: { c }, style: { '--gx': `${x}em`, '--gy': `${y}em`, '--gw': `${w}em`, '--n': n } }, c); });
      kata.replaceChildren(...isi); berwarna.forEach((e) => { e.style.setProperty('--h-terang', MOOD[k].huruf[0]); e.style.setProperty('--h-gelap', MOOD[k].huruf[1]); });
      huruf.forEach((l) => l.s.stop()); huruf = isi.map((e) => ({ el: e, s: Raut.spring({ q: 0 }, (v) => { e.style.transform = `scale(${(1 + v.q * 0.0042).toFixed(4)}, ${(1 - v.q * 0.0062).toFixed(4)})`; }, { stiff: 420, damp: 13 }) }));
      ukur(teks, ganti);
      // Munculnya satu per satu, jadi menggambarnya juga satu per satu, tidak menumpuk di satu bingkai
      if (ganti && !diam) isi.forEach((e, n) => { e.style.visibility = 'hidden'; setTimeout(() => { e.style.visibility = ''; e.animate([{ scale: '1.25 0' }, { scale: '.86 1.2', offset: .36 }, { scale: '1.08 .93', offset: .58 }, { scale: '.98 1.03', offset: .78 }, { scale: '1 1' }], { duration: 760, easing: 'cubic-bezier(.3,.6,.4,1)' }); }, n * 42); });
    }
    // Lebarnya diukur di kanvas, dan letaknya baru dibaca di bingkai berikutnya: seluruh hero tidak perlu dihitung ulang tiap ganti suasana
    function ukur(teks = MOOD[Math.max(0, kini)].kata, nanti = false) {
      if (!luas) return; const tepi = luas < 640 ? 10 : 24;
      if (!lebar[teks]) { pena.font = `100px ${getComputedStyle(kata).fontFamily}`; lebar[teks] = [...teks].reduce((a, c) => a + pena.measureText(c).width, 0) / 100; }
      const ukuran = Math.min((luas - tepi * 2) / lebar[teks], 640); kata.style.fontSize = `${ukuran}px`;
      const lantai = () => { kolam.style.height = `${Math.round(kata.offsetTop + kata.offsetHeight - ukuran * .828)}px`; }; // atap huruf menjadi lantai kolam
      if (nanti) requestAnimationFrame(lantai); else lantai();
    }
    function ganti(k, dari) {
      if (k === kini) return; const m = MOOD[k], awal = kini < 0; kini = k; const pit = Raut.get(kolam, 'pit');
      atas.dataset.rasa = m.rasa; // cukup teksnya: kolam di bawah tidak perlu dihitung ulang
      const lama = $$('.h-dinding'), baru = awal ? lama[0] : h('div.h-dinding.rt-theme'); baru.dataset.rasa = m.rasa;
      if (!awal && !diam) { lama.at(-1).after(baru); baru.animate([{ transform: 'translateY(-108%)' }, { transform: 'translateY(0)' }], { duration: 1050, easing: 'cubic-bezier(.55,.02,.2,1)' }).finished.then(() => lama.forEach((x) => x.remove()), () => {}); } else if (!awal) { lama[0].dataset.rasa = m.rasa; }
      const isi = () => { pasang(k, !awal); $$('.h-kolamgeng .rt-face').forEach((f, n) => setTimeout(() => Raut.get(f, 'face')?.mood(m.muka[n % 5]), awal || diam ? 0 : n * 40)); if (!awal && !diam) pit?.shake(.95); };
      if (awal || diam) isi(); else { huruf.forEach((l, n) => l.el.animate([{ scale: '1 1' }, { scale: '1.2 0' }], { duration: 200, delay: n * 16, easing: 'ease-in', fill: 'forwards' })); setTimeout(isi, 260); }
      const r = $(`[name="h-mood"][value="${k}"]`); if (r && !dari) r.checked = true;
    }
    const paintJeda = () => { const t = otomatis ? 'Berhenti ganti sendiri' : 'Ganti sendiri'; jeda.setAttribute('aria-label', t); jeda.dataset.rtTip = t; jeda.firstElementChild.className = `rt-icon rt-i-${otomatis ? 'pause' : 'play'}`; };
    let tampak = true; new IntersectionObserver(([e]) => { tampak = e.isIntersecting; }, { threshold: .25 }).observe(hero);
    const jalan = () => { clearTimeout(jam); jam = setTimeout(() => { if (!el.isConnected) return; if (otomatis && tampak && !document.hidden && !hero.matches(':has([data-held])')) ganti((kini + 1) % MOOD.length); jalan(); }, 5600); };
    jeda.addEventListener('click', () => { otomatis = !otomatis; paintJeda(); if (otomatis) ganti((kini + 1) % MOOD.length); jalan(); });
    $('.h-suasana').addEventListener('change', (e) => { otomatis = false; paintJeda(); ganti(Number(e.target.value), true); });
    // Yang mendarat bikin hurufnya penyet; huruf yang dipencet melontarkan yang di atasnya
    kolam.addEventListener('rt:land', (e) => { const x = e.detail.x + kolam.getBoundingClientRect().left; for (const l of huruf) { const r = l.el.getBoundingClientRect(); if (x > r.left && x < r.right) { l.s.kick({ q: 330 * e.detail.power }); break; } } });
    kata.addEventListener('pointerdown', (e) => {
      const l = huruf.find((x) => x.el === e.target); if (!l) return; const r = l.el.getBoundingClientRect(), x = r.left - kolam.getBoundingClientRect().left; l.s.kick({ q: 620 }); Raut.blip('colek');
      setTimeout(() => Raut.get(kolam, 'pit')?.shake(1.5, { from: x - 20, to: x + r.width + 20 }), 90);
    });
    new ResizeObserver(() => { luas = hero.clientWidth; ukur(); }).observe(hero);
    ganti(0); paintJeda(); jalan(); document.fonts.ready.then(() => { for (const k in lebar) delete lebar[k]; ukur(); });
    $('#h-jangan').addEventListener('click', (e) => { Raut.burst(e.currentTarget, { count: 40, power: 1.3 }); Raut.blip('hore'); $$('.h-kolamgeng .rt-face').forEach((f) => Raut.get(f, 'face')?.mood('kaget', 1500)); Raut.get(kolam, 'pit')?.shake(1.3); e.currentTarget.textContent = ['dibilang jangan', 'heh', 'nakal', 'udah dong', 'jangan dipencet'][(+e.currentTarget.dataset.n || 0) % 5]; e.currentTarget.dataset.n = (+e.currentTarget.dataset.n || 0) + 1; });

    /* ── Saklar gelap, di hero dan di meja ─────────────────────────────────────────────────── */
    const gelap = () => document.documentElement.dataset.theme === 'dark' || (document.documentElement.dataset.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches), saklar = [$('#h-gelap'), $('#h-lampu')];
    const paintGelap = () => { saklar[0].checked = gelap(); saklar[1].checked = !gelap(); }; paintGelap();
    saklar.forEach((s) => s.addEventListener('change', () => D.toggleTheme({ currentTarget: s }))); document.documentElement.addEventListener('rt:theme', () => el.isConnected && paintGelap());
    $('#h-bunyi').checked = Raut.sound(); $('#h-bunyi').addEventListener('change', (e) => { if (Raut.sound() !== e.target.checked) document.querySelector('[data-toggle-sound]')?.click(); });

    /* ── Meja mainan ───────────────────────────────────────────────────────────────────────── */
    $('#h-atur').addEventListener('input', (e) => { Raut.progress('#h-laper').value = Number(e.target.value); });
    $('#h-masuk').addEventListener('submit', (e) => {
      e.preventDefault(); const kosong = [$('#h-email'), $('#h-sandi')].find((x) => !x.value.trim()), geng = $$('.h-penonton .rt-face').map((f) => Raut.get(f, 'face'));
      if (kosong) { geng.forEach((f) => { f?.mood('sedih', 1800); f?.shake(); }); kosong.focus(); Raut.toast.danger({ title: 'Diisi dulu dong', text: 'Mereka jadi sedih, kan.' }); } else { geng.forEach((f, n) => setTimeout(() => f?.mood('girang', 2600).hop(1.2), n * 90)); Raut.burst(e.submitter || e.target); }
    });
    const KABAR = { success: ['Es dogernya sampai', 'Masih dingin, masih kenyal.'], info: ['Besok ada rasa baru', 'Rahasia. Warnanya biru.'], warning: ['Tapenya tinggal sedikit', 'Buruan sebelum dihabisin Bima.'], danger: ['Jelinya jatuh', 'Tenang, belum lima detik.'] };
    $('.h-kabar').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) Raut.toast[b.value]({ title: KABAR[b.value][0], text: KABAR[b.value][1] }); });
    $('#h-bayar').addEventListener('rt:slide', (e) => { e.detail.wait(new Promise((ok) => setTimeout(ok, 1300))); }); $('#h-bayar').addEventListener('rt:done', () => setTimeout(() => el.isConnected && Raut.slide('#h-bayar').reset(), 3200));
    const obrol = $('#h-obrol'); let ke = 0;
    obrol.addEventListener('rt:send', (e) => {
      const c = Raut.get(obrol, 'chat'), f = Raut.get($('#h-doger'), 'face'), [, teks, mood] = BALAS.find(([p]) => p.test(e.detail.text)) || [0, ...BALAS2[ke++ % BALAS2.length]];
      f?.mood('mikir'); setTimeout(() => c.typing(true), 300); setTimeout(() => { c.say(teks); f?.mood(mood, 2400).hop(.6); }, 1500);
    });
    const seri = (n) => ({ labels: DATA[n].labels, series: [{ name: 'Gelas', data: DATA[n].data }] }), grafik = Raut.chart('#h-grafik', { type: 'bar', table: false, ...seri(0) });
    $('#h-rentang').addEventListener('change', (e) => grafik.update(seri(Number(e.target.value))));

    /* ── Kenop kenyal ──────────────────────────────────────────────────────────────────────── */
    const kenop = $('#h-kenop'), garis = $('.h-kurva path'), lompat = $$('.h-baris-lompat > span'), sebut = $('#h-katakenyal'); let gerak = [], terlihat = false;
    const gambar = (simpan) => {
      const k = kenop.value / 100, ease = Raut.springEase(k), titik = ease.match(/linear\((.*)\)/)[1].split(',').map(Number);
      garis.setAttribute('d', titik.map((v, n) => `${n ? 'L' : 'M'}${((n / (titik.length - 1)) * 600).toFixed(1)},${(188 - v * 128).toFixed(1)}`).join(''));
      sebut.textContent = k < .06 ? 'kayak robot' : k < .3 ? 'sopan' : k < .62 ? 'pas' : k < .86 ? 'kenyal banget' : 'tolong berhenti';
      if (simpan) Raut.theme.set({ kenyal: k });
      gerak.forEach((a) => a.cancel()); gerak = diam ? [] : lompat.map((e, n) => e.animate([{ transform: 'translateY(0)', easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-96px)', offset: .2, easing: ease }, { transform: 'translateY(0)', offset: .82 }, { transform: 'translateY(0)' }], { duration: 1900, delay: n * 130, iterations: Infinity })); if (!terlihat) gerak.forEach((a) => a.pause());
    };
    const simpan = Raut.theme.get?.().kenyal; if (simpan != null) { kenop.value = Math.round(simpan * 100); kenop.dispatchEvent(new Event('input')); } gambar(false);
    kenop.addEventListener('input', () => gambar(true)); new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; gerak.forEach((a) => (terlihat ? a.play() : a.pause())); }).observe($('.h-pegas'));

    /* ── Rasa ──────────────────────────────────────────────────────────────────────────────── */
    $$('.h-rasa > button').forEach((b) => b.addEventListener('click', () => { D.pilihRasa(b.dataset.pilihRasa, b); Raut.get(b.firstElementChild, 'face')?.hop(1.1); Raut.blip('hore'); }));

    /* ── Yang tidur di bawah bangun saat didekati ──────────────────────────────────────────── */
    const ranjang = $('.h-tidur'); $('.h-tutup').addEventListener('pointerenter', () => [...ranjang.children].forEach((f, n) => setTimeout(() => Raut.get(f, 'face')?.mood(['girang', 'kaget', 'senang', 'naksir', 'mangap'][n]).hop(1.1), n * 80))); $('.h-tutup').addEventListener('pointerleave', () => [...ranjang.children].forEach((f, n) => setTimeout(() => Raut.get(f, 'face')?.mood('tidur'), 900 + n * 160)));
  },
});
})();
