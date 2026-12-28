// Raut · tema: terang/gelap, rasa, kenyal, kilap, sudut, kerapatan. Tersimpan di localStorage.
import { $$, clamp, emit, reducedMotion, upgrade } from '../core/core.js';
import { springEase } from '../core/spring.js';

const web = typeof document !== 'undefined'; // aman diimpor di server (SSR)
const root = web ? document.documentElement : null;
// <html data-rt-store="toko"> memisahkan pilihan tema antarproyek di alamat yang sama (misalnya localhost)
const KEY = web && root.dataset.rtStore ? `raut-theme:${root.dataset.rtStore}` : 'raut-theme';
const dark = web ? matchMedia('(prefers-color-scheme: dark)') : { matches: false };
const VARS = { gloss: '--rt-gloss', tint: '--rt-tint', milk: '--rt-tint-h', radius: '--rt-radius', density: '--rt-density', speed: '--rt-speed', font: '--rt-font', display: '--rt-font-display' };
/* Rasa racikan: terang dan pekat yang pas untuk setiap hue, dibaca dari sembilan rasa bawaan */
const TASTE = [[-10, 0.77, 0.17], [17, 0.565, 0.235], [52, 0.735, 0.185], [94, 0.875, 0.18], [136, 0.81, 0.225], [180, 0.8, 0.145], [222, 0.775, 0.14], [268, 0.51, 0.27], [300, 0.55, 0.26], [326, 0.68, 0.24], [350, 0.77, 0.17], [377, 0.565, 0.235]];
export function mix(hue) {
  const h = ((hue % 360) + 360) % 360, i = TASTE.findIndex((t) => t[0] > h), a = TASTE[i - 1], b = TASTE[i], t = (h - a[0]) / (b[0] - a[0]), l = a[1] + (b[1] - a[1]) * t;
  return { l: +(l > 0.54 && l < 0.7 ? (l < 0.62 ? 0.54 : 0.7) : l).toFixed(3), c: +(a[2] + (b[2] - a[2]) * t).toFixed(3), h }; // 0.54 sampai 0.7 dihindari: di sana putih maupun hitam sama-sama susah dibaca
}
const read = (raw) => { try { return JSON.parse(raw || '{}') || {}; } catch { return {}; } };
let saved = {};
try { saved = read(localStorage.getItem(KEY)); } catch { /* penyimpanan diblokir */ }
// data-theme, data-rasa, data-kenyal, dan style yang ditulis di <html> adalah bawaan halaman, dipakai selama belum ada pilihan tersimpan
const base = { mode: 'system' };
if (web && !saved.mode && root.dataset.theme) base.mode = root.dataset.theme;
if (web && !saved.rasa && root.dataset.rasa) base.rasa = root.dataset.rasa;
if (web && saved.kenyal == null && root.dataset.kenyal) base.kenyal = root.dataset.kenyal;
const own = new Map(); // nilai style bawaan <html>, supaya bisa dikembalikan
let state = { ...base, ...saved };
let sweeps = 0;

const isDark = () => (state.mode === 'system' ? dark.matches : state.mode === 'dark');
function paint() {
  if (state.mode === 'system') delete root.dataset.theme; else root.dataset.theme = state.mode;
  if (state.rasa) root.dataset.rasa = state.rasa; else delete root.dataset.rasa;
  const put = (name, v) => {
    if (!own.has(name)) own.set(name, root.style.getPropertyValue(name));
    if (v == null || v === '') v = own.get(name);
    if (v === '') root.style.removeProperty(name); else root.style.setProperty(name, v);
  };
  const custom = state.hue == null || state.hue === '' ? null : mix(+state.hue), k = state.kenyal;
  put('--rt-accent-h', custom?.h); put('--rt-accent-l', custom && (state.light ?? custom.l)); put('--rt-accent-c', state.chroma ?? custom?.c);
  for (const n in VARS) put(VARS[n], state[n]);
  if (custom && state.milk == null) put('--rt-tint-h', custom.h);
  // kenyal: angka 0..1, atau 'kaku' dan 'banget'
  if (typeof k === 'string' && Number.isNaN(+k)) root.dataset.kenyal = k; else delete root.dataset.kenyal;
  const n = k == null || k === '' || Number.isNaN(+k) ? null : clamp(+k, 0, 1); put('--rt-spring', n === null ? null : springEase(n)); put('--rt-spring-soft', n === null ? null : springEase(n * 0.4));
  $$('[data-rt-theme]').forEach(sync);
  emit(root, 'theme', { ...state, dark: isDark() });
}
function sync(btn) {
  const v = btn.dataset.rtTheme;
  if (v === 'toggle') btn.setAttribute('aria-pressed', isDark());
  else if (btn.matches('input')) btn.checked = v === state.mode;
  else btn.setAttribute('aria-pressed', v === state.mode);
}

export const theme = {
  get: () => ({ ...state, dark: isDark() }),
  /** theme.set({ mode, rasa, hue, chroma, tint, milk, kenyal, gloss, radius, density, speed, font, display }) */
  set(patch, { save = true } = {}) {
    state = { ...state, ...patch };
    if (save) saved = { ...saved, ...patch }; // tanpa save: hanya berlaku sampai halaman ditutup
    for (const o of [state, saved]) for (const k in o) if (o[k] == null) delete o[k];
    state = { ...base, ...state };
    paint();
    if (save) { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* diabaikan */ } }
  },
  reset() { state = { ...base }; saved = {}; try { localStorage.removeItem(KEY); } catch { /* diabaikan */ } paint(); },
  /** Ganti mode dengan tetesan yang melebar dari titik klik (View Transitions, bila didukung). */
  toggle(origin) { theme.sweep(() => theme.set({ mode: isDark() ? 'light' : 'dark' }), origin); },
  sweep(change, origin) {
    if (!document.startViewTransition || reducedMotion()) { change(); return null; }
    const r = origin instanceof Element ? origin.getBoundingClientRect() : null;
    const x = r ? r.left + r.width / 2 : origin?.x ?? innerWidth / 2, y = r ? r.top + r.height / 2 : origin?.y ?? 0;
    const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const id = ++sweeps; root.dataset.rtSweep = '';
    const tr = document.startViewTransition(change);
    tr.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far * 0.16}px at ${x}px ${y}px)`, `circle(${far * 0.12}px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`], offset: [0, 0.3, 0.46, 1] }, { duration: 760, easing: 'cubic-bezier(.45,0,.3,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    tr.finished.finally(() => { if (id === sweeps) delete root.dataset.rtSweep; });
    return tr;
  },
};

if (web) dark.addEventListener('change', () => { if (state.mode === 'system') paint(); });
if (web) addEventListener('storage', (e) => { if (e.key === KEY) { saved = read(e.newValue); state = { ...base, ...saved }; paint(); } });
upgrade('[data-rt-theme]', sync);

export function mountTheme() {
  paint();
  document.addEventListener('click', (e) => { const b = e.target.closest?.('[data-rt-theme]:not(input)'); if (!b) return; const v = b.dataset.rtTheme; if (v === 'toggle') theme.toggle(b); else theme.sweep(() => theme.set({ mode: v }), b); });
  document.addEventListener('change', (e) => { const b = e.target; if (b.matches?.('input[data-rt-theme]') && b.checked) theme.sweep(() => theme.set({ mode: b.dataset.rtTheme }), b); });
}
