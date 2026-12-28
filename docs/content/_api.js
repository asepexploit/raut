/* Pendaftaran halaman dokumentasi + bantuan menulis markup contoh. */
window.DOCS = {
  groups: ['Mulai', 'Dasar', 'Formulir', 'Navigasi', 'Overlay', 'Umpan balik', 'Data', 'Seru', 'Tata letak'],
  /* Setiap bab punya rasa dan maskot sendiri: [rasa, bentuk, suasana hati] */
  bab: {
    Mulai: ['karet', 'bunga', 'senang'], Dasar: ['stroberi', 'kotak', 'girang'], Formulir: ['lemon', 'bulat', 'mikir'], Navigasi: ['soda', 'awan', 'senang'], Overlay: ['anggur', 'tetes', 'kaget'],
    'Umpan balik': ['apel', 'permen', 'girang'], Data: ['jeruk', 'bintang', 'keren'], Seru: ['blueberry', 'hati', 'naksir'], 'Tata letak': ['kola', 'kotak', 'biasa'],
  },
  rasa: [['karet', 'Karet'], ['stroberi', 'Stroberi'], ['jeruk', 'Jeruk'], ['lemon', 'Lemon'], ['apel', 'Apel'], ['soda', 'Soda'], ['blueberry', 'Blueberry'], ['anggur', 'Anggur'], ['kola', 'Kola']],
  pages: [],
  page(p) { this.pages.push(p); },
  i: (n) => `<i class="rt-icon rt-i-${n}"></i>`,
  av: (n, name, cls = '') => `<span class="rt-avatar${cls ? ` ${cls}` : ''}"><img src="docs/assets/img/${n}.webp" alt="${name || ''}"></span>`,
  img: (n) => `docs/assets/img/${n}.${['fajar', 'siang', 'senja', 'malam'].includes(n) ? 'svg' : 'webp'}`, // pemandangannya SVG, tokohnya gambar jadi
  /** Wajah hidup dan wajah CSS */
  muka: (mood, rasa = '', more = '') => `<i class="rt-muka" data-mood="${mood}"${rasa ? ` style="--j: var(--rt-${rasa})${more ? `; ${more}` : ''}"` : ''}></i>`,
  wajah: (mood, shape = 'bulat', rasa = '', more = '') => `<i class="rt-face" data-rt="face" data-shape="${shape}" data-mood="${mood}"${rasa || more ? ` style="${rasa ? `--j: var(--rt-${rasa})` : ''}${more ? `${rasa ? '; ' : ''}${more}` : ''}"` : ''}></i>`,
  dedent(s) {
    const lines = s.replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
    const pad = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length));
    return lines.map((l) => l.slice(pad)).join('\n');
  },
};
