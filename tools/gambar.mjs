// Raut · menggambar logo, potret, dan pemandangan contoh dari rig wajah yang sama dengan komponen face.
//   node tools/gambar.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHAPES, parts, pose } from '../src/js/core/moods.js';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../docs/assets');
/* OKLCH → hex, supaya gambarnya juga benar di aplikasi yang belum mengenal oklch() */
const hex = ([L, C, H]) => {
  const conv = (c) => { const a = c * Math.cos((H * Math.PI) / 180), b = c * Math.sin((H * Math.PI) / 180), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]; };
  let c = C, v = conv(c); while (v.some((x) => x < -0.002 || x > 1.002) && c > 0) { c -= 0.004; v = conv(c); }
  return '#' + v.map((x) => Math.round(255 * Math.min(1, Math.max(0, x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055))).toString(16).padStart(2, '0')).join('');
};
const R = { stroberi: [0.565, 0.235, 17], jeruk: [0.735, 0.185, 52], lemon: [0.875, 0.18, 94], apel: [0.81, 0.225, 136], soda: [0.775, 0.14, 222], blueberry: [0.51, 0.27, 268], anggur: [0.55, 0.26, 300], karet: [0.77, 0.17, 350], kola: [0.31, 0.1, 8], sawo: [0.42, 0.09, 40] };
const tint = ([l, c, h], dl, dc = 1, dh = 0) => hex([l + dl, c * dc, h + dh]);
let n = 0;
/** Isian jeli: gelap di atas, cahaya di dasar */
function jelly(j) { const id = `j${++n}`; return { id, defs: `<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${tint(j, -0.03, 1, -2)}"/><stop offset=".62" stop-color="${hex(j)}"/></linearGradient><radialGradient id="${id}b" cx=".5" cy="1.02" r=".64"><stop offset="0" stop-color="${tint(j, 0.13, 1.05, 12)}"/><stop offset="1" stop-color="${tint(j, 0.13, 1.05, 12)}" stop-opacity="0"/></radialGradient>`, paint: (d, more = '') => `<path d="${d}" fill="url(#${id}a)" ${more}/><path d="${d}" fill="url(#${id}b)" ${more}/><path d="${d}" fill="none" stroke="${tint(j, -0.15, 1, -6)}" stroke-opacity=".32" stroke-width="3" ${more}/>` }; }
const kilau = (d, w = 9) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity=".94"/>`;
/** Wajah saja, tanpa badan */
const muka = (mood, j, { cy = 0, look = [0, 0] } = {}) => { const ink = hex([0.2, 0.08, j[2]]), v = { ...pose(mood) }; v.lx += look[0]; v.ly += look[1]; return parts(v, cy).filter((p) => p[4] > 0.02).map(([, tag, a, b, o]) => `<${tag} ${Object.entries({ ...a, ...b, ...(o < 0.98 ? { opacity: +o.toFixed(2) } : {}) }).map(([k, x]) => `${k}="${String(x).replace('var(--j-ink)', ink).replace('var(--rt-ink)', '#fff').replace('var(--j-paw)', tint(j, 0.06, 1, 6)).replace('var(--j-edge)', tint(j, -0.17, 1, -6))}"`).join(' ')}/>`).join(''); };
/** Tokoh utuh */
function tokoh(shape, j, mood, at = '', o = {}) { const [d, shine, dot, cy] = SHAPES[shape], f = jelly(j); return { defs: f.defs, art: `<g${at ? ` transform="${at}"` : ''}>${f.paint(d)}${kilau(shine, 11)}<circle cx="${dot[0]}" cy="${dot[1]}" r="5.6" fill="#fff"/>${muka(mood, j, { cy, ...o })}</g>` }; }
const svg = (w, h, defs, art) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}"><defs>${defs}</defs>${art}</svg>\n`;
const save = (f, s) => fs.writeFileSync(path.join(out, f), s);

/* Logo ------------------------------------------------------------------------------ */
{ n = 0; const t = tokoh('bunga', R.karet, 'senang'); save('logo.svg', svg(200, 200, t.defs, t.art)); }

/* Potret ------------------------------------------------------------------------------ */
const BODY = 'M100 34C150 34 176 66 178 118C179 146 186 176 192 210H8C14 176 21 146 22 118C24 66 50 34 100 34Z';
const HOOD = 'M100 8C152 8 176 44 177 98C178 142 192 174 200 212H0C8 174 22 142 23 98C24 44 48 8 100 8Z', OPEN = 'M100 48C133 48 149 70 149 100C149 134 128 158 100 158C72 158 51 134 51 100C51 70 67 48 100 48Z';
const rambut = {
  cepak: 'M24 104C20 50 50 16 102 16C154 16 182 52 176 104C170 84 160 72 150 66C118 74 70 72 52 62C38 72 30 86 24 104Z',
  bob: 'M14 150C4 60 40 12 100 12C160 12 196 60 186 150C186 162 158 164 156 150C154 116 156 92 148 74C116 78 84 70 70 54C62 78 46 90 44 112C42 126 44 138 44 150C42 164 14 162 14 150Z',
  poni: 'M14 156C4 58 42 14 100 14C158 14 196 58 186 156C184 168 160 166 158 154C156 122 160 100 154 84C120 90 80 90 46 84C40 100 44 122 42 154C40 166 16 168 14 156Z',
  topi: 'M20 88C22 40 56 14 100 14C144 14 176 40 180 88C150 76 60 76 20 88Z',
};
const keriting = (() => { const c = []; for (let i = 0; i < 9; i++) { const a = Math.PI * (1.08 + (i * 0.84) / 8); c.push([100 + Math.cos(a) * 74, 92 + Math.sin(a) * 66, 25]); } return c; })();
const kaca = (cy = 0) => `<g fill="none" stroke="#1c1020" stroke-width="7"><circle cx="76" cy="${95 + cy}" r="20" fill="#fff" fill-opacity=".28"/><circle cx="124" cy="${95 + cy}" r="20" fill="#fff" fill-opacity=".28"/><path d="M96 ${93 + cy}q4 -4 8 0"/></g>`;
const potret = (nama, bg, badan, mood, hias = () => ['', '', ''], o = {}) => {
  n = 0; const f = jelly(badan), [d1, back, front] = hias(), bgId = `b${++n}`;
  const face = `${o.hood ? `<clipPath id="c${n}"><path d="${OPEN}"/></clipPath><g clip-path="url(#c${n})">` : '<g>'}<g transform="translate(0 ${o.y ?? 12})">${muka(mood, badan, o)}</g></g>`;
  save(`img/${nama}.svg`, svg(200, 200, `${f.defs}${d1}<radialGradient id="${bgId}" cx=".5" cy="1.1" r="1.05"><stop offset="0" stop-color="${tint(bg, 0.08, 0.9, 10)}"/><stop offset="1" stop-color="${hex(bg)}"/></radialGradient>`, `<rect width="200" height="200" fill="url(#${bgId})"/>${back}${o.hood ? '' : f.paint(o.body || BODY)}${o.hood ? o.hood(f) : ''}${o.shine === false ? '' : kilau(o.shine || 'M40 96C43 72 54 58 72 51', 10)}${face}${front}`));
};
const kerudung = (j) => ({ d: jelly(j) });
{ const k = kerudung(R.blueberry).d; potret('sekar', R.lemon, R.karet, 'senang', () => [k.defs, '', ''], { hood: (f) => k.paint(HOOD) + f.paint(OPEN), shine: 'M38 74C44 50 56 36 74 29', y: 6 }); }
{ const k = jelly(R.sawo); potret('bima', R.soda, R.jeruk, 'girang', () => [k.defs, '', k.paint(rambut.cepak) + kilau('M52 42C62 32 74 28 88 26', 7)], { shine: false, y: 16 }); }
{ const k = jelly(R.kola); potret('nadia', R.karet, R.lemon, 'senang', () => [k.defs, '', k.paint(rambut.bob) + kilau('M36 72C42 50 54 36 72 30', 8)], { shine: false, y: 18 }); }
{ const k = jelly(R.stroberi); potret('raka', R.apel, R.soda, 'keren', () => [k.defs, '', `${k.paint(rambut.topi)}${k.paint('M14 90C60 72 140 72 186 90C196 98 188 108 176 104C130 92 70 92 24 104C12 108 4 98 14 90Z')}${kilau('M48 50C58 38 70 32 84 30', 8)}`], { shine: false, y: 26 }); }
{ const k = kerudung(R.anggur).d; potret('tari', R.jeruk, R.lemon, 'girang', () => [k.defs, '', ''], { hood: (f) => k.paint(HOOD) + f.paint(OPEN), shine: 'M38 74C44 50 56 36 74 29', y: 6 }); }
{ const k = jelly(R.sawo); potret('yusuf', R.anggur, R.lemon, 'biasa', () => [k.defs, '', k.paint(rambut.cepak) + kilau('M52 42C62 32 74 28 88 26', 7) + `<g transform="translate(0 16)">${kaca()}</g>`], { shine: false, y: 16 }); }
{ const k = jelly(R.kola); potret('galih', R.lemon, R.stroberi, 'girang', () => [k.defs, '', keriting.map(([x, y, r], i) => k.paint(`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`) + (i % 3 === 1 ? kilau(`M${x - 12} ${y - 4}c2 -8 6 -11 12 -12`, 6) : '')).join('')], { shine: false, y: 22 }); }
{ const k = jelly(R.sawo), b = jelly(R.lemon); potret('intan', R.stroberi, R.karet, 'malu', () => [k.defs + b.defs, k.paint('M70 26a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z') + kilau('M80 20c3 -10 9 -14 17 -15', 7), k.paint(rambut.cepak) + kilau('M52 46C62 36 74 32 88 30', 7) + `<g transform="translate(150 52) scale(.2)">${b.paint(SHAPES.bunga[0], 'transform="translate(-100 -100)"')}</g>`], { shine: false, y: 18 }); }
{ const k = jelly(R.blueberry); potret('lestari', R.apel, R.jeruk, 'naksir', () => [k.defs, '', k.paint(rambut.poni) + kilau('M34 76C40 52 54 38 74 32', 8)], { shine: false, y: 26 }); }

/* Pemandangan 960 x 600: bukit jeli, awan, dan matahari yang punya perasaan ---------------- */
const gunduk = (x, y, w, h) => `M${x - w} ${y}C${x - w} ${y - h * 0.9} ${x - w * 0.62} ${y - h} ${x} ${y - h}C${x + w * 0.62} ${y - h} ${x + w} ${y - h * 0.9} ${x + w} ${y}V660H${x - w}Z`;
function alam(nama, sky, sun, rows, awan, more = '') {
  n = 0; const s = tokoh(...sun); let defs = `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map((c, i) => `<stop offset="${(i / (sky.length - 1)).toFixed(2)}" stop-color="${hex(c)}"/>`).join('')}</linearGradient>${s.defs}`, art = `<rect width="960" height="600" fill="url(#sky)"/>${more}${s.art}`;
  for (const a of awan) { const c = tokoh(...a); defs += c.defs; art += c.art; }
  for (const [j, list] of rows) { const f = jelly(j); defs += f.defs; for (const [x, y, w, h] of list) art += f.paint(gunduk(x, y, w, h)) + kilau(`M${(x - w * 0.72).toFixed(0)} ${(y - h * 0.58).toFixed(0)}C${(x - w * 0.62).toFixed(0)} ${(y - h * 0.8).toFixed(0)} ${(x - w * 0.46).toFixed(0)} ${(y - h * 0.89).toFixed(0)} ${(x - w * 0.24).toFixed(0)} ${(y - h * 0.91).toFixed(0)}M${(x - w * 0.12).toFixed(0)} ${(y - h * 0.925).toFixed(0)}h.01`, Math.max(7, w * 0.05)); }
  save(`img/${nama}.svg`, svg(960, 600, defs, art));
}
const A = [[180, 470, 230, 170], [560, 480, 270, 210], [900, 470, 210, 150]], B = [[40, 540, 220, 150], [390, 545, 250, 170], [760, 550, 260, 180]], C = [[210, 610, 280, 130], [640, 620, 330, 130], [980, 610, 200, 120]];
alam('fajar', [[0.86, 0.11, 350], [0.9, 0.1, 30], [0.95, 0.09, 80]], ['bulat', R.lemon, 'biasa', 'translate(190 96) scale(1.35)'], [[[0.82, 0.13, 350], A], [[0.78, 0.15, 10], B], [[0.8, 0.14, 44], C]], [['awan', [0.97, 0.03, 350], 'tidur', 'translate(640 60) scale(1.1)']]);
alam('siang', [[0.76, 0.13, 236], [0.86, 0.1, 215], [0.95, 0.05, 200]], ['bunga', R.lemon, 'girang', 'translate(640 30) scale(1.4)'], [[[0.8, 0.15, 205], A], [[0.82, 0.19, 146], B], [[0.86, 0.2, 126], C]], [['awan', [0.98, 0.015, 230], 'senang', 'translate(120 70) scale(1.25)'], ['awan', [0.98, 0.015, 230], 'biasa', 'translate(430 150) scale(.7)']]);
alam('senja', [[0.5, 0.2, 320], [0.64, 0.22, 10], [0.84, 0.16, 62]], ['bulat', R.jeruk, 'malu', 'translate(380 96) scale(1.6)'], [[[0.6, 0.22, 350], A], [[0.52, 0.23, 330], B], [[0.42, 0.19, 310], C]], []);
const bintang = [[90, 70], [210, 150], [330, 60], [470, 130], [560, 50], [860, 210], [900, 60], [60, 230], [420, 240], [700, 300]].map(([x, y], i) => `<path d="M0 -9C1.500 -2 2 -1.500 9 0C2 1.500 1.500 2 0 9C-1.500 2 -2 1.500 -9 0C-2 -1.500 -1.500 -2 0 -9Z" transform="translate(${x} ${y}) scale(${1 + (i % 3) * 0.45})" fill="#fff" opacity=".9"/>`).join('');
alam('malam', [[0.2, 0.09, 290], [0.27, 0.13, 300], [0.38, 0.17, 320]], ['bulat', [0.93, 0.05, 95], 'tidur', 'translate(640 60) scale(1.25)'], [[[0.4, 0.19, 292], A], [[0.34, 0.17, 280], B], [[0.27, 0.13, 270], C]], [], bintang);
console.log('gambar selesai');
