// Kenyal · menu dan gambar gelas, dipakai bersama oleh beranda.html dan dasbor.html
// Kenyal.gambarGelas(menu.gelas, 'senang') mengembalikan <span class="gl"> berisi SVG, plus muka kalau suasana hatinya disebut.
(() => {
  let nomor = 0;
  function gambarGelas({ kuah: [atas, bawah], puncak, butir = [], sedotan = 'var(--rt-stroberi)' }, wajah) {
    const id = `gl${++nomor}`, badan = 'M28 84H172L158 212Q155 240 127 240H73Q45 240 42 212Z', el = document.createElement('span'); el.className = 'gl'; el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `<svg viewBox="0 0 200 250" fill="none" stroke-linecap="round">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset=".08" stop-color="${atas}"/><stop offset=".92" stop-color="${bawah}"/></linearGradient><clipPath id="${id}c"><path d="${badan}"/></clipPath><radialGradient id="${id}t"><stop offset=".2" stop-color="var(--teduh, oklch(.3 .06 300 / .5))"/><stop offset="1" stop-color="var(--teduh, oklch(.3 .06 300 / .5))" stop-opacity="0"/></radialGradient></defs>
      <ellipse class="gl__teduh" cx="100" cy="239" rx="88" ry="19" fill="url(#${id}t)"/>
      <g class="gl__atas"><g transform="rotate(14 132 80)"><rect x="123" y="-14" width="19" height="120" rx="9.5" fill="#fff"/><path d="M123 14l19-13M123 42l19-13M123 70l19-13" stroke="${sedotan}" stroke-width="9" stroke-linecap="butt"/></g>
      <path d="M36 88C26 66 44 50 62 56C64 32 92 26 104 42C118 28 146 38 142 60C162 54 176 72 164 88Z" fill="${puncak}"/><path d="M60 72C62 64 68 60 76 60M88 59h.1" stroke="#fff" stroke-width="7"/></g>
      <path d="${badan}" fill="oklch(1 0 0 / .4)"/>
      <g clip-path="url(#${id}c)"><g class="gl__isi"><path d="M10 108Q34 96 58 108T106 108T154 108T202 108V250H10Z" fill="url(#${id})"/>${butir.map(([x, y, r, c], n) => `<g transform="translate(${x} ${y}) rotate(${n * 31})">${n % 3 === 1 ? `<circle r="${r}" fill="${c}"/>` : `<rect x="${-r}" y="${-r}" width="${r * 2}" height="${r * 2}" rx="${r * .5}" fill="${c}"/>`}<path d="M${-r * .5} ${-r * .3}q${r * .1} ${-r * .3} ${r * .5} ${-r * .3}" stroke="#fff" stroke-width="${r * .26}" opacity=".9"/></g>`).join('')}</g></g>
      <rect x="20" y="78" width="160" height="19" rx="9.5" fill="oklch(1 0 0 / .92)"/>
      <path d="M48 114C49 140 52 160 56 180M59.5 199h.1" stroke="#fff" stroke-width="9.5"/></svg>`;
    if (wajah) { const m = document.createElement('i'); m.className = 'rt-face'; m.dataset.rt = 'face'; m.dataset.mood = wajah; el.append(m); }
    return el;
  }
  const w = (n, geser = 0) => (geser ? `oklch(from var(--rt-${n}) calc(l + ${geser}) c h)` : `var(--rt-${n})`);
  const MENU = [
    { id: 'doger', nama: 'Es Doger', harga: 18000, rasa: 'karet', tag: 'susu kunyah', mood: 'naksir', teks: 'Pink, tape, ketan, dan sedikit drama.', gelas: { kuah: ['oklch(.9 .08 350)', w('karet')], puncak: 'oklch(.93 .06 350)', butir: [[66, 214, 13, w('stroberi')], [104, 222, 12, w('lemon')], [138, 210, 13, w('stroberi')]] } },
    { id: 'cincau', nama: 'Cincau Hitam', harga: 18000, rasa: 'jeruk', tag: 'susu', mood: 'keren', teks: 'Gelap, manis, irit bicara.', gelas: { kuah: ['oklch(.92 .06 78)', 'oklch(.7 .13 58)'], puncak: 'oklch(.96 .03 80)', butir: [[62, 212, 15, w('kola')], [98, 224, 14, w('kola')], [134, 212, 15, w('kola')]], sedotan: w('kola') } },
    { id: 'cendol', nama: 'Cendol Dawet', harga: 19000, rasa: 'apel', tag: 'susu kunyah', mood: 'intip', teks: 'Licin. Dipegang susah, ditelan gampang.', gelas: { kuah: ['oklch(.94 .07 120)', w('apel')], puncak: 'oklch(.95 .06 125)', butir: [[64, 216, 11, w('apel', -.16)], [96, 222, 12, w('apel', -.16)], [130, 214, 11, w('apel', -.16)]], sedotan: w('anggur') } },
    { id: 'blau', nama: 'Blau Soda', harga: 20000, rasa: 'soda', tag: 'seger', mood: 'kaget', teks: 'Birunya asli, bukan filter.', gelas: { kuah: [w('soda'), w('blueberry')], puncak: 'oklch(.95 .04 222)', butir: [[70, 208, 9, 'oklch(1 0 0 / .5)'], [112, 218, 12, 'oklch(1 0 0 / .5)'], [140, 190, 8, 'oklch(1 0 0 / .5)']], sedotan: w('lemon') } },
    { id: 'lemon', nama: 'Lemon Selasih', harga: 18000, rasa: 'lemon', tag: 'seger', mood: 'mikir', teks: 'Asem di depan, baik di belakang.', gelas: { kuah: ['oklch(.95 .12 100)', w('lemon')], puncak: 'oklch(.97 .05 98)', butir: [[64, 214, 7, w('kola')], [84, 224, 7, w('kola')], [106, 212, 7, w('kola')], [128, 222, 7, w('kola')], [146, 206, 7, w('kola')]], sedotan: w('apel') } },
    { id: 'mangga', nama: 'Mangga Ketan', harga: 22000, rasa: 'jeruk', tag: 'susu kunyah', mood: 'girang', teks: 'Dihitung minum, padahal makan.', gelas: { kuah: ['oklch(.9 .12 82)', w('jeruk')], puncak: '#fff', butir: [[64, 212, 14, w('lemon')], [100, 222, 13, '#fff'], [136, 210, 14, w('lemon')]], sedotan: w('soda') } },
    { id: 'leci', nama: 'Leci Mawar', harga: 21000, rasa: 'stroberi', tag: 'seger', mood: 'malu', teks: 'Wangi duluan, manis belakangan.', gelas: { kuah: ['oklch(.88 .09 10)', 'oklch(.68 .2 14)'], puncak: 'oklch(.95 .04 10)', butir: [[70, 212, 14, 'oklch(.96 .02 20)'], [112, 220, 15, 'oklch(.96 .02 20)']], sedotan: w('stroberi') } },
    { id: 'markisa', nama: 'Markisa Biji', harga: 20000, rasa: 'anggur', tag: 'seger kunyah', mood: 'mangap', teks: 'Bunyinya kriuk tiap seruputan.', gelas: { kuah: ['oklch(.82 .13 318)', w('anggur', .1)], puncak: 'oklch(.93 .06 310)', butir: [[62, 210, 9, w('lemon')], [88, 222, 10, w('lemon')], [116, 212, 9, w('lemon')], [142, 206, 9, w('lemon')]], sedotan: w('lemon') } },
  ];

  /* Aksesori buat rt-face: tempel ke face.rig supaya ikut goyang bareng badannya -------------------- */
  const GAYA = {
    topi: ['0 0 120 92', -36, 17, 66, '', '<path d="M25 56C2 54-1 24 22 19C27 1 51-4 63 9C78-4 101 3 100 21C122 25 119 54 97 56V82Q97 90 89 90H33Q25 90 25 82Z" fill="#fff"/><path d="M26 66C44 72 78 72 96 66V82Q96 89 89 89H33Q26 89 26 82Z" fill="oklch(.92 .035 230)"/><path d="M45 36V54M62 31V54M79 36V54" stroke="oklch(.87 .04 230)" stroke-width="5"/>'],
    helm: ['0 0 188 104', -11, 3, 94, '', '<path d="M8 92C2 34 44 4 94 4S186 34 180 92C150 78 38 78 8 92Z" fill="var(--rt-apel)"/><path d="M76 5C70 26 70 60 74 80H114C118 60 118 26 112 5C100 3 88 3 76 5Z" fill="#fff"/><path d="M26 54C32 36 42 26 56 19" stroke="#fff" stroke-width="9"/><path d="M6 92C38 76 150 76 182 92" stroke="oklch(.5 .15 142)" stroke-width="9"/>'],
    mahkota: ['0 0 100 70', -25, 26, 48, 'rotate(-8deg)', '<path d="M8 62L4 20L29 38L50 6L71 38L96 20L92 62Q50 72 8 62Z" fill="var(--rt-lemon)" stroke="oklch(.62 .15 72)" stroke-width="4" stroke-linejoin="round"/><path d="M24 54Q50 60 76 54" stroke="#fff" stroke-width="6"/>'],
    pita: ['0 0 120 80', -8, 50, 52, 'rotate(16deg)', '<path d="M58 40C40 10 12 2 6 16C0 32 2 52 8 66C16 78 42 66 58 40Z" fill="var(--rt-stroberi)"/><path d="M62 40C80 10 108 2 114 16C120 32 118 52 112 66C104 78 78 66 62 40Z" fill="var(--rt-stroberi)"/><path d="M16 26C22 20 32 24 40 31M80 31C88 24 96 21 102 25" stroke="#fff" stroke-width="6"/><rect x="46" y="26" width="28" height="30" rx="12" fill="oklch(from var(--rt-stroberi) calc(l - .1) c h)"/>'],
    tunas: ['0 0 100 80', -31, 27, 46, '', '<path d="M50 78V42" stroke="oklch(.55 .16 142)" stroke-width="9"/><path d="M50 44C44 14 18 4 4 10C6 34 24 50 50 44Z" fill="var(--rt-apel)"/><path d="M50 44C54 20 76 8 96 14C92 38 74 52 50 44Z" fill="oklch(from var(--rt-apel) calc(l - .09) c h)"/><path d="M16 17C24 18 32 23 37 30" stroke="#fff" stroke-width="5"/>'],
    headset: ['0 0 232 168', 1, -8, 116, '', '<path d="M24 104C20 6 212 6 208 104" stroke="oklch(.3 .09 280)" stroke-width="15"/><path d="M40 70C48 42 70 28 92 24" stroke="oklch(1 0 0 / .75)" stroke-width="5"/><rect x="2" y="84" width="38" height="70" rx="18" fill="var(--rt-anggur)"/><rect x="192" y="84" width="38" height="70" rx="18" fill="var(--rt-anggur)"/><path d="M13 102V118M203 102V118" stroke="#fff" stroke-width="6"/>'],
  }, TURUN = { hati: 12, awan: 9, bintang: 5, tetes: 3 };
  function aksesori(nama, bentuk) {
    if (!GAYA[nama]) return null; const [kotak, atas, kiri, lebar, putar, isi] = GAYA[nama], s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', kotak); s.setAttribute('class', `aksesori ${nama}`); s.setAttribute('fill', 'none'); s.setAttribute('stroke-linecap', 'round'); s.style.cssText = `inset:${atas + (TURUN[bentuk] || 0)}% auto auto ${kiri}%;inline-size:${lebar}%;block-size:auto;transform:${putar || 'none'}`; s.innerHTML = isi; return s;
  }
  /* Muka pemilik akun: dibuat di pengaturan.html, nongol juga di dasbor.html */
  const POLOS = { bentuk: 'bunga', rasa: 'karet', suasana: 'senang', topping: 'topi' };
  const mukaku = () => { try { return { ...POLOS, ...JSON.parse(localStorage.getItem('kenyal-muka')) }; } catch { return { ...POLOS }; } };
  const simpanMuka = (m) => { try { localStorage.setItem('kenyal-muka', JSON.stringify(m)); } catch { /* penyimpanan diblokir */ } };
  function dandani(face, { bentuk, rasa, suasana, topping }) {
    face.shape(bentuk); face.el.dataset.rasa = rasa; if (suasana) face.mood(suasana);
    const lama = face.rig.querySelector('.aksesori'); if (lama?.dataset.kunci === `${topping}-${bentuk}`) return face; lama?.remove();
    const baru = aksesori(topping, bentuk); if (baru) { baru.dataset.kunci = `${topping}-${bentuk}`; face.rig.append(baru); } return face;
  }

  window.Kenyal = { MENU, gambarGelas, aksesori, mukaku, simpanMuka, dandani };
})();
