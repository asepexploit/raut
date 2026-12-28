// Raut · bentuk badan dan suasana hati. Tanpa DOM, dipakai juga oleh tools/build.mjs untuk wajah versi CSS.

/* Bentuk: kotak 200 x 200 ------------------------------------------------------------------- */
const f1 = (n) => +n.toFixed(1);
/** Gabungan lingkaran menjadi satu garis luar; pertemuannya dibulatkan sebesar `soft` */
function lobes(list, soft) {
  const n = list.length, cross = list.map(([a, b, r], i) => {
    const [c, d, s] = list[(i + 1) % n], dx = c - a, dy = d - b, D = Math.hypot(dx, dy), q = (r * r - s * s + D * D) / (2 * D), h = Math.sqrt(Math.max(0, r * r - q * q));
    return [a + (q * dx + h * dy) / D, b + (q * dy - h * dx) / D];
  });
  const on = ([x, y, r], a) => [f1(x + r * Math.cos(a)), f1(y + r * Math.sin(a))], ang = ([x, y], p) => Math.atan2(p[1] - y, p[0] - x);
  const arc = list.map((c, i) => { const e = soft / c[2], a = ang(c, cross[(i + n - 1) % n]) + e; let b = ang(c, cross[i]) - e; while (b < a) b += 2 * Math.PI; return [on(c, a), on(c, b), b - a > Math.PI ? 1 : 0, c[2]]; });
  return arc.map(([a, b, big, r], i) => `${i ? '' : `M${a}`}A${r},${r} 0 ${big} 1 ${b}Q${cross[i].map(f1)} ${arc[(i + 1) % n][0]}`).join('') + 'Z';
}
const ring = (n, R, r, off = 0) => Array.from({ length: n }, (_, i) => { const a = off + (i * 2 * Math.PI) / n; return [100 + Math.sin(a) * R, 100 - Math.cos(a) * R, r]; });
const oval = (r, k) => { let d = ''; for (let i = 0; i < 64; i++) { const a = (i / 64) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), p = 2 / k; d += `${i ? 'L' : 'M'}${f1(100 + Math.sign(c) * Math.abs(c) ** p * r)},${f1(100 + Math.sign(s) * Math.abs(s) ** p * r)}`; } return `${d}Z`; };
function star() {
  const p = Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5, r = i % 2 ? 57 : 97; return [100 + Math.sin(a) * r, 105 - Math.cos(a) * r]; });
  const mix = (a, b, t) => [f1(a[0] + (b[0] - a[0]) * t), f1(a[1] + (b[1] - a[1]) * t)];
  return p.map((a, i) => { const k = i % 2 ? 0.34 : 0.44; return `${i ? 'L' : 'M'}${mix(a, p[(i + 9) % 10], k)}Q${a.map(f1)} ${mix(a, p[(i + 1) % 10], k)}`; }).join('') + 'Z';
}
/** nama: [garis luar, kilau, titik kilau, geser wajah] */
export const SHAPES = {
  bulat: [oval(84, 2.12), 'M40,72C46,52 60,37 80,30', [97, 25.5], 0],
  kotak: [oval(80, 4.4), 'M34,66C35,46 45,35 62,33', [80, 32], 2],
  bunga: [lobes(ring(6, 52, 38, Math.PI / 6), 5), 'M58,46C61,33 70,24 84,22', [101, 24], 4],
  awan: [lobes([[54, 118, 38], [72, 76, 36], [118, 66, 42], [154, 110, 36], [120, 136, 36], [84, 138, 34]], 4), 'M49,72C53,57 61,49 74,46', [89, 48], 10],
  bintang: [star(), 'M80,50C84,37 89,27 97,21', [73, 65], 12],
  tetes: ['M100,12C113,12 121,26 134,46C156,80 182,98 182,130C182,165 146,186 100,186C54,186 18,165 18,130C18,98 44,80 66,46C79,26 87,12 100,12Z', 'M70,64C79,51 85,40 92,29', [61, 79], 24],
  hati: ['M100,180C64,158 14,124 14,78C14,46 38,26 64,26C82,26 94,34 100,46C106,34 118,26 136,26C162,26 186,46 186,78C186,124 136,158 100,180Z', 'M30,76C31,56 42,43 60,40', [77, 43], -6],
  permen: [lobes(ring(10, 66, 24), 4), 'M44,52C50,41 58,34 69,30', [87, 25], 2],
};

/* Suasana hati ------------------------------------------------------------------------------- */
// ew lebar mata, et/eb kelopak atas/bawah · mw lebar mulut, mt/mb bibir atas/bawah, my turun, sk miring · ch pipi
// br alis, ba miring alis, by naik alis · lx/ly lirikan bawaan · sisanya aksesori 0..1
const ZERO = { ew: 7.5, et: -11, eb: 11, mw: 10, mt: 5, mb: 5, my: 0, sk: 0, ch: 0, br: 0, ba: 0, by: 0, lx: 0, ly: 0, tear: 0, zz: 0, handL: 0, handR: 0, heart: 0, cross: 0, shade: 0 };
export const MOODS = {
  biasa: {},
  senang: { ew: 10, et: -10, eb: -3, mw: 16, mt: 1, mb: 16, ch: 1 },
  girang: { ew: 12, et: -13, eb: -5, mw: 20, mt: -1, mb: 24, ch: 1, my: -1 },
  kaget: { ew: 9.5, et: -14, eb: 14, mw: 6.5, mt: -8, mb: 10, br: 1, by: -11, my: 3 },
  sedih: { ew: 7.5, et: -10, eb: 10, mw: 11, mt: -7, mb: -7, my: 5, br: 1, ba: -15, by: -2, tear: 1 },
  marah: { ew: 7.5, et: -6, eb: 10, mw: 12, mt: -6, mb: -5, my: 4, br: 1, ba: 18, by: 2 },
  tidur: { ew: 10, et: 4, eb: 8, mw: 4.5, mt: -3, mb: 5, zz: 1, ly: 0.25 },
  mikir: { ew: 7.5, et: -10, eb: 10, mw: 9, mt: 0, mb: 0, sk: 6, br: 1, ba: -7, by: -6, lx: 0.75, ly: -0.85 },
  malu: { ew: 10, et: 3, eb: 7, mw: 6, mt: 4, mb: 4, ch: 1.4, handL: 1, handR: 1 },
  intip: { ew: 7.5, et: -10, eb: 10, mw: 8, mt: 3, mb: 6, ch: 1.2, handL: 1, handR: 0.5 },
  naksir: { ew: 0, et: 0, eb: 0, mw: 15, mt: 1, mb: 16, ch: 1, heart: 1 },
  pusing: { ew: 0, et: 0, eb: 0, mw: 11, mt: 0, mb: 0, sk: 7, cross: 1 },
  mangap: { ew: 8.5, et: -13, eb: 13, mw: 27, mt: -9, mb: 41, my: -2, ch: 0.8, by: -8 },
  keren: { ew: 7.5, et: -10, eb: 10, mw: 12, mt: 2, mb: 6, sk: -3, shade: 1 },
};
/** Nama lain yang mungkin diketik orang */
export const ALIAS = { normal: 'biasa', happy: 'senang', joy: 'girang', shock: 'kaget', wow: 'kaget', sad: 'sedih', angry: 'marah', sleep: 'tidur', think: 'mikir', shy: 'malu', peek: 'intip', love: 'naksir', dizzy: 'pusing', cool: 'keren', hungry: 'mangap', success: 'senang', danger: 'sedih', warning: 'kaget', info: 'mikir' };
export const moodOf = (name) => (MOODS[name] ? name : ALIAS[name] || 'biasa');
const SHAPE_ALIAS = { round: 'bulat', circle: 'bulat', square: 'kotak', flower: 'bunga', cloud: 'awan', star: 'bintang', drop: 'tetes', heart: 'hati', candy: 'permen' };
export const shapeOf = (name) => (SHAPES[name] ? name : SHAPE_ALIAS[name] || '');
export const pose = (name) => ({ ...ZERO, ...MOODS[moodOf(name)] });

const HEART = 'M0,9C-6,5 -11,0 -11,-5C-11,-10 -7,-12 -4,-12C-2,-12 0,-10 0,-8C0,-10 2,-12 4,-12C7,-12 11,-10 11,-5C11,0 6,5 0,9Z';
/* Tangan: tiga jari dan telapak, sela jarinya digambar terpisah */
const PAW = lobes([[-12, -7, 8.5], [1, -12, 9], [13.5, -5, 8], [9, 11, 11], [-7, 11, 12]], 2.4), SELA = 'M-5.5,-9L-4,0M7.5,-8.5L6,0.5';
const lid = (w, t, b) => `M${f1(-w)},0C${f1(-w)},${f1(t * 1.33)} ${f1(w)},${f1(t * 1.33)} ${f1(w)},0C${f1(w)},${f1(b * 1.33)} ${f1(-w)},${f1(b * 1.33)} ${f1(-w)},0Z`;
const tr = (x, y, more = '') => `translate(${f1(x)} ${f1(y)})${more}`;
const sc = (n) => ` scale(${+Math.max(0.001, n).toFixed(3)})`;

/** Bagian wajah untuk satu pose: [nama, tag, atribut tetap, atribut yang berubah, tampil 0..1] */
export function parts(v, cy = 0, blink = 0) {
  const Y = 95 + cy, ox = v.lx * 14, oy = v.ly * 10, k = 1 - blink * 0.94, open = Math.max(0, Math.min(1, (v.eb - v.et - 13) / 5)) * (1 - blink), eye = v.ew > 1 ? 1 : 0;
  const L = [100 - 23 + ox, Y + oy], R = [100 + 23 + ox, Y + oy], wl = v.ew * (1 + v.lx * 0.12), wr = v.ew * (1 - v.lx * 0.12);
  const mx = 100 + ox * 1.1, my = Y + 26 + v.my + oy * 1.15, m = `M${f1(-v.mw)},0C${f1(-v.mw * 0.45)},${f1(v.mt * 1.33 - v.sk)} ${f1(v.mw * 0.45)},${f1(v.mt * 1.33 + v.sk)} ${f1(v.mw)},0C${f1(v.mw * 0.55)},${f1(v.mb * 1.33 + v.sk)} ${f1(-v.mw * 0.55)},${f1(v.mb * 1.33 - v.sk)} ${f1(-v.mw)},0Z`;
  const ink = 'var(--j-ink)', line = { fill: 'none', stroke: ink, 'stroke-width': 5.5, 'stroke-linecap': 'round' }, solid = { fill: ink, stroke: ink, 'stroke-width': 5, 'stroke-linejoin': 'round' };
  const cheek = { rx: 11, ry: 7, fill: '#ff4d6d' }, glint = { rx: 3, ry: 4, fill: '#fff' }, paw = { d: PAW, fill: 'var(--j-paw)', stroke: 'var(--j-edge)', 'stroke-width': 3, 'stroke-linejoin': 'round' }, sela = { d: SELA, fill: 'none', stroke: 'var(--j-edge)', 'stroke-width': 3, 'stroke-linecap': 'round' };
  const hand = (side, h) => tr(100 + side * (24 + (1 - h) * 30) + ox * 0.8, Y + oy * 0.6 + 2 + (1 - h) * 46, ` rotate(${side * (-10 + (1 - h) * 34)}) scale(${side * -1.12} 1.12)`);
  return [
    ['pipiL', 'ellipse', cheek, { transform: tr(100 - 45 + ox * 0.9, Y + 17 + oy) }, 0.5 * v.ch], ['pipiR', 'ellipse', cheek, { transform: tr(100 + 45 + ox * 0.9, Y + 17 + oy) }, 0.5 * v.ch],
    ['mulut', 'path', { ...solid, 'stroke-linecap': 'round' }, { d: m, transform: tr(mx, my) }, 1],
    ['lidah', 'ellipse', { rx: 9, ry: 7, fill: '#ff7d97' }, { transform: tr(mx, my + v.mb * 0.86, sc(Math.min(1, Math.max(0, (v.mb - v.mt - 9) / 9)))) }, v.mb - v.mt > 9 ? 1 : 0],
    ['mataL', 'path', solid, { d: lid(wl, v.et * k, v.eb * k), transform: tr(...L) }, eye], ['mataR', 'path', solid, { d: lid(wr, v.et * k, v.eb * k), transform: tr(...R) }, eye],
    ['kilapL', 'ellipse', glint, { transform: tr(L[0] - wl * 0.34 + v.lx * 2, L[1] + v.et * 0.42, sc(open)) }, open * eye], ['kilapR', 'ellipse', glint, { transform: tr(R[0] - wr * 0.34 + v.lx * 2, R[1] + v.et * 0.42, sc(open)) }, open * eye],
    ['hatiL', 'path', { d: HEART, fill: '#ff1f55' }, { transform: tr(...L, sc(v.heart * 1.35)) }, v.heart], ['hatiR', 'path', { d: HEART, fill: '#ff1f55' }, { transform: tr(...R, sc(v.heart * 1.35)) }, v.heart],
    ['silangL', 'path', { ...line, d: 'M-7,-7L7,7M7,-7L-7,7' }, { transform: tr(...L, sc(v.cross)) }, v.cross], ['silangR', 'path', { ...line, d: 'M-7,-7L7,7M7,-7L-7,7' }, { transform: tr(...R, sc(v.cross)) }, v.cross],
    ['alisL', 'path', { ...line, d: 'M-9,0Q0,-3 9,0' }, { transform: tr(L[0], L[1] - 23 + v.by, ` rotate(${f1(v.ba)})`) }, v.br], ['alisR', 'path', { ...line, d: 'M-9,0Q0,-3 9,0' }, { transform: tr(R[0], R[1] - 23 + v.by, ` rotate(${f1(-v.ba)})`) }, v.br],
    ['air', 'path', { d: 'M0,-10C4,-3 7,0 7,5A7,7 0 0 1 -7,5C-7,0 -4,-3 0,-10Z', fill: '#8fdcff', stroke: '#fff', 'stroke-width': 1.5 }, { transform: tr(R[0] + 8, R[1] + 20, sc(v.tear)) }, v.tear],
    ['kaca', 'path', { d: 'M-40,-12H40L37,6C36,14 29,17 21,17H17C10,17 5,12 4,4L3,-1H-3L-4,4C-5,12 -10,17 -17,17H-21C-29,17 -36,14 -37,6ZM-29,-6L-20,-6L-27,8ZM12,-6L21,-6L14,8Z', fill: '#17101f', 'fill-rule': 'evenodd' }, { transform: tr(100 + ox, Y + oy - 1 - (1 - v.shade) * 40) }, v.shade],
    ['zzz', 'path', { fill: 'none', stroke: 'var(--rt-ink)', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', d: 'M0,0h9l-9,9h9M17,-17h12l-12,12h12M38,-38h15l-15,15h15' }, { transform: tr(146, 40, sc(v.zz)) }, v.zz],
    ['tanganL', 'path', paw, { transform: hand(-1, v.handL) }, Math.min(1, v.handL * 3)], ['selaL', 'path', sela, { transform: hand(-1, v.handL) }, Math.min(1, v.handL * 3)],
    ['tanganR', 'path', paw, { transform: hand(1, v.handR) }, Math.min(1, v.handR * 3)], ['selaR', 'path', sela, { transform: hand(1, v.handR) }, Math.min(1, v.handR * 3)],
  ];
}

/** Wajah tanpa badan sebagai SVG utuh, untuk latar CSS */
export function glyph(name, ink = '#2a0a18') {
  const body = parts(pose(name)).filter((p) => p[4] > 0.02 && !/zzz|tangan|sela/.test(p[0])).map(([, tag, a, b, o]) => {
    const all = { ...a, ...b, ...(o < 0.98 ? { opacity: +o.toFixed(2) } : {}) };
    return `<${tag} ${Object.entries(all).map(([k, x]) => `${k}="${String(x).replace('var(--j-ink)', ink)}"`).join(' ')}/>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="24 26 152 152">${body}</svg>`;
}
