// Raut · build
//   npm run build            semua keluaran
//   npm run build -- --watch bangun ulang saat src/ berubah
//
// Keluaran di dist/:
//   raut.css  raut.min.css  raut.layer.css   gaya (layer = dibungkus @layer raut)
//   raut-icons.css                           ikon tambahan sebagai topeng CSS
//   raut.js   raut.min.js   raut.esm.js      perilaku
//   fonts/                                   huruf + lisensi
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import fs from 'node:fs';
import path from 'node:path';
import { MOODS, glyph, ALIAS } from '../src/js/core/moods.js';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const p = (...s) => path.join(root, ...s);
const read = (f) => fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n');
const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const pkg = JSON.parse(read(p('package.json')));
const banner = `/*! Raut v${pkg.version} | MIT | ikon: Phosphor (MIT), huruf: Bagel Fat One, Gabarito, Geist Mono (OFL) */\n`;

let esbuild;
try { esbuild = require('esbuild'); }
catch { console.error('esbuild belum terpasang. Jalankan: npm install'); process.exit(1); }

/* Ikon ----------------------------------------------------------------------- */
// Ikon inti ikut raut.css karena dipakai di dalam komponen.
const CORE = ['caret-down', 'caret-up', 'caret-left', 'caret-right', 'caret-up-down', 'caret-double-left', 'caret-double-right',
  'check', 'x', 'plus', 'minus', 'magnifying-glass', 'calendar-blank', 'eye', 'eye-slash', 'info', 'check-circle', 'warning',
  'warning-circle', 'dots-three', 'arrow-up', 'arrow-down', 'arrows-down-up', 'arrow-right', 'arrow-clockwise', 'file', 'image',
  'trash', 'copy', 'list', 'star', 'funnel-simple', 'columns', 'download-simple', 'cloud-arrow-up', 'clock', 'table', 'bell', 'sun', 'moon', 'pause', 'play'];
const BOLD = new Set(['caret-down', 'caret-up', 'caret-left', 'caret-right', 'caret-up-down', 'caret-double-left', 'caret-double-right', 'check', 'checks', 'x', 'plus', 'minus', 'arrow-up', 'arrow-down', 'arrow-right', 'arrow-left', 'arrow-up-right', 'arrow-down-right', 'arrow-down-left']);

const encode = (svg) => 'url("data:image/svg+xml,' + svg.replace(/"/g, "'").replace(/%/g, '%25').replace(/#/g, '%23').replace(/</g, '%3C').replace(/>/g, '%3E') + '")';
function iconUrl(file, stroke) {
  // Phosphor Bold ditambah garis tepi tipis bersudut bulat, supaya setebal dan selembut hurufnya.
  const inner = read(file).replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '').trim();
  return encode(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256" stroke="#000" stroke-width="${stroke}" stroke-linejoin="round">${inner}</svg>`);
}
function icons() {
  const dir = p('src/icons');
  const all = fs.readdirSync(dir).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort();
  const duo = fs.readdirSync(path.join(dir, 'duo')).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)).sort();
  const rule = (n) => `.rt-i-${n}{--rt-i:${iconUrl(path.join(dir, n + '.svg'), BOLD.has(n) ? 14 : 7)}}`;
  const ruleDuo = (n) => `.rt-i-${n}-duo{--rt-i:${iconUrl(path.join(dir, 'duo', n + '.svg'), 8)}}`;
  const missing = CORE.filter((n) => !all.includes(n));
  if (missing.length) throw new Error('Ikon inti hilang: ' + missing.join(', '));
  const vars = CORE.map((n) => `  --rt-i-${n}: ${iconUrl(path.join(dir, n + '.svg'), BOLD.has(n) ? 14 : 7)};`).join('\n');
  write(p('src/css/icons-core.css'), `/* Dibuat otomatis oleh tools/build.mjs dari src/icons. Jangan diedit manual. */\n:root {\n${vars}\n}\n${CORE.map((n) => `.rt-i-${n}{--rt-i:var(--rt-i-${n})}`).join('\n')}\n`);
  write(p('dist/raut-icons.css'), banner + [...all.filter((n) => !CORE.includes(n)).map(rule), ...duo.map(ruleDuo)].join('\n') + '\n');
  return { all, duo };
}

/* Wajah versi CSS: dibuat dari rig yang sama dengan komponen face ------------- */
function faces() {
  const names = Object.keys(MOODS), tidy = (s) => encode(s.replace(/(\d\.\d)0+\b/g, '$1'));
  write(p('src/css/faces.css'), `/* Dibuat otomatis oleh tools/build.mjs dari src/js/core/moods.js. Jangan diedit manual. */\n:root {\n${names.map((n) => `  --rt-muka-${n}: ${tidy(glyph(n))};`).join('\n')}\n}\n${names.map((n) => `${[n, ...Object.keys(ALIAS).filter((x) => ALIAS[x] === n)].map((x) => `[data-mood="${x}"]`).join(', ')} { --rt-muka: var(--rt-muka-${n}); }`).join('\n')}\n`);
}

/* CSS ------------------------------------------------------------------------ */
function cssFiles() {
  return [...read(p('src/css/raut.css')).matchAll(/@import\s+"([^"]+)"/g)].map((m) => m[1].replace(/^\.\//, ''));
}
function css() {
  const files = cssFiles();
  const parts = files.map((f) => [f, read(p('src/css', f)).trim()]);
  const full = banner + parts.map(([, s]) => s).join('\n\n') + '\n';
  const out = full.replaceAll('../fonts/', 'fonts/');
  const min = banner + esbuild.transformSync(out, { loader: 'css', minify: true, legalComments: 'none' }).code;
  write(p('dist/raut.css'), out);
  write(p('dist/raut.min.css'), min);
  write(p('dist/raut.layer.css'), banner + `@layer raut{${min.slice(banner.length).trim()}}\n`);
  fs.mkdirSync(p('dist/fonts'), { recursive: true });
  for (const f of fs.readdirSync(p('src/fonts'))) fs.copyFileSync(p('src/fonts', f), p('dist/fonts', f));
  // Yang disalin orang biasanya hanya dist/, jadi lisensinya ikut di sana
  fs.copyFileSync(p('src/icons/LICENSE-phosphor.txt'), p('dist/LICENSE-phosphor.txt')); for (const f of ['LICENSE', 'THIRD-PARTY.md']) fs.copyFileSync(p(f), p('dist', f));
  return Object.fromEntries(parts);
}

/* JS ------------------------------------------------------------------------- */
function js() {
  const base = { entryPoints: [p('src/js/index.js')], bundle: true, banner: { js: banner.trim() }, target: 'es2022', legalComments: 'none', charset: 'utf8', logLevel: 'warning' };
  esbuild.buildSync({ ...base, format: 'iife', outfile: p('dist/raut.js') });
  esbuild.buildSync({ ...base, format: 'iife', minify: true, outfile: p('dist/raut.min.js') });
  esbuild.buildSync({ ...base, format: 'esm', outfile: p('dist/raut.esm.js') });
  const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  return Object.fromEntries(walk(p('src/js')).filter((f) => f.endsWith('.js')).map((f) => [path.relative(p('src/js'), f).replace(/\\/g, '/'), read(f)]));
}

/* Data untuk halaman dokumentasi: sumber per berkas + ukuran sebenarnya ------- */
function docs(cssSrc, jsSrc, iconList) {
  const size = (f) => { const b = fs.readFileSync(p('dist', f)); return { raw: b.length, gzip: gzipSync(b, { level: 9 }).length }; };
  const sizes = Object.fromEntries(['raut.css', 'raut.min.css', 'raut.layer.css', 'raut-icons.css', 'raut.js', 'raut.min.js', 'raut.esm.js'].filter((f) => fs.existsSync(p('dist', f))).map((f) => [f, size(f)]));
  // Pemilik sebuah kelas: berkas yang paling banyak menulis aturan untuk kelas itu sendiri (".rt-x"),
  // bukan yang sekadar menyebutnya di dalam komponen lain (".rt-card .rt-x").
  const score = {}, owner = {};
  for (const [file, src] of Object.entries(cssSrc)) {
    if (!file.startsWith('components/') && file !== 'layout.css') continue;
    for (const [, sel] of src.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{/g)) {
      if (sel.trim().startsWith('@')) continue;
      for (const part of sel.replace(/\([^()]*(?:\([^()]*\)[^()]*)*\)/g, '').split(',')) {
        const names = [...part.matchAll(/\.(rt-[a-z0-9]+(?:-[a-z0-9]+)*)/g)].map((m) => m[1]), alone = /^[^\s>~+]+$/.test(part.trim());
        names.forEach((n, i) => { const x = ((score[n] ||= {})[file] ||= 0); score[n][file] = x + (alone && !i ? 10 : i ? 0.01 : 1); });
      }
    }
  }
  for (const n in score) owner[n] = Object.entries(score[n]).sort((x, y) => y[1] - x[1])[0][0];
  const data = { version: pkg.version, sizes, owner, icons: iconList.all, duo: iconList.duo, css: cssSrc, js: jsSrc };
  write(p('docs/assets/sources.js'), `/* Dibuat otomatis oleh tools/build.mjs */\nwindow.RAUT_SOURCES = ${JSON.stringify(data).replace(/<\/script/gi, '<\\/script')};\n`);
  return sizes;
}

function build() {
  const t = performance.now();
  const iconList = icons();
  faces();
  const cssSrc = css();
  const jsSrc = fs.existsSync(p('src/js/index.js')) ? js() : {};
  const sizes = docs(cssSrc, jsSrc, iconList);
  const kb = (n) => (n / 1024).toFixed(1).padStart(6) + ' KB';
  for (const [f, s] of Object.entries(sizes)) console.log(f.padEnd(16), kb(s.raw), ' gzip', kb(s.gzip));
  console.log(`selesai ${(performance.now() - t).toFixed(0)} ms · ${iconList.all.length} ikon + ${iconList.duo.length} duotone`);
}

build();
if (process.argv.includes('--watch')) {
  let timer;
  fs.watch(p('src'), { recursive: true }, (_, f) => {
    if (!f || /icons-core\.css$/.test(f)) return;
    clearTimeout(timer);
    timer = setTimeout(() => { try { build(); } catch (e) { console.error(e.message); } }, 80);
  });
  console.log('memantau src/ …');
}
