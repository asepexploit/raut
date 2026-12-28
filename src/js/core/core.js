// Raut · inti: registry, siklus hidup komponen, pembuat DOM, event.

const registry = new Map();
const instances = new WeakMap();
let seq = 0;

export const uid = (prefix = 'rt') => `${prefix}-${(++seq).toString(36)}`;
export const $ = (sel, root = document) => (typeof sel === 'string' ? root.querySelector(sel) : sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const isRTL = (el) => getComputedStyle(el || document.documentElement).direction === 'rtl';
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isMac = () => /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
export const raf = (fn) => requestAnimationFrame(fn);
export const debounce = (fn, ms = 120) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/** Membuat elemen tanpa innerHTML, sehingga teks dari pengguna tidak pernah menjadi markup. */
export function h(tag, props, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') el.className = `${el.className} ${v}`.trim();
    else if (k === 'style' && typeof v === 'object') for (const s in v) el.style.setProperty(s, v[s]);
    else if (k === 'dataset') Object.assign(el.dataset, v);
    else if (typeof v !== 'string' && typeof v !== 'number' && k in el) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(3).filter((x) => x != null && x !== false));
  return el;
}
export const icon = (name) => h(`i.rt-icon.rt-i-${name}`, { 'aria-hidden': 'true' });

let polite, urgent;
/** Dibacakan pembaca layar tanpa tampil. Wadahnya sudah ada sebelum teksnya datang, supaya tidak terlewat. */
export function announce(text, now = false) {
  if (!polite) document.body.append((polite = h('div.rt-sr', { 'aria-live': 'polite' })), (urgent = h('div.rt-sr', { 'aria-live': 'assertive' })));
  const box = now ? urgent : polite;
  if (!box.isConnected) document.body.append(box);
  box.textContent = ''; setTimeout(() => { box.textContent = text; }, 60);
}

export function emit(el, type, detail, cancelable = false) {
  const ev = new CustomEvent(`rt:${type}`, { bubbles: true, cancelable, detail });
  el.dispatchEvent(ev);
  return !ev.defaultPrevented;
}

const parse = (raw, def) => {
  if (raw === '' && typeof def !== 'string') return true;
  if (typeof def === 'number') return Number.isNaN(+raw) ? def : +raw;
  if (typeof def === 'boolean') return raw !== 'false';
  if ((def && typeof def === 'object') || (def === null && /^[[{]/.test(raw))) { try { return JSON.parse(raw); } catch { return def; } }
  return raw;
};

export class Component {
  static defaults = {};
  constructor(el, opts = {}) {
    this.el = el;
    const defs = this.constructor.defaults;
    const data = {};
    for (const k in defs) if (el.dataset[k] !== undefined) data[k] = parse(el.dataset[k], defs[k]);
    this.opts = { ...defs, ...data, ...opts };
    this._ac = new AbortController();
    this._clean = [];
  }
  /** Listener yang otomatis lepas saat komponen dihancurkan. */
  on(target, types, fn, options = {}) {
    for (const t of types.split(' ')) target.addEventListener(t, fn, { ...options, signal: this._ac.signal });
    return this;
  }
  own(fn) { this._clean.push(fn); return this; }
  emit(type, detail, cancelable) { return emit(this.el, type, detail, cancelable); }
  destroy() {
    this._ac.abort();
    for (const fn of this._clean.splice(0)) fn();
    const map = instances.get(this.el);
    if (map) for (const [k, v] of map) if (v === this) map.delete(k);
  }
}

export function register(name, Class) { registry.set(name, Class); return Class; }
export const names = () => [...registry.keys()];

export function create(name, target, opts) {
  const el = $(target);
  const Class = registry.get(name);
  if (!Class) throw new Error(`Raut: komponen "${name}" tidak dikenal`);
  if (!el) throw new Error(`Raut: elemen untuk "${name}" tidak ditemukan (${target})`);
  let map = instances.get(el);
  if (!map) instances.set(el, (map = new Map()));
  if (map.has(name)) { if (!opts) return map.get(name); map.get(name).destroy(); map = instances.get(el); }
  const inst = new Class(el, opts);
  map.set(name, inst);
  return inst;
}

/** Raut.get('#tabs') atau Raut.get(el, 'tabs') */
export function get(target, name) {
  const map = instances.get($(target));
  if (!map) return null;
  return name ? map.get(name) ?? null : map.values().next().value ?? null;
}

const upgraders = [];
/** Peningkat ringan untuk atribut yang bukan komponen penuh, misalnya data-rt-open. */
export const upgrade = (selector, fn) => upgraders.push([selector, fn]);

export function init(root = document) {
  const each = (sel, fn) => { if (root.matches?.(sel)) fn(root); root.querySelectorAll?.(sel).forEach(fn); };
  each('[data-rt]', (el) => {
    for (const name of el.dataset.rt.split(/\s+/)) {
      if (!name || !registry.has(name) || instances.get(el)?.has(name)) continue;
      try { create(name, el); } catch (err) { console.error(`Raut: gagal memuat "${name}"`, el, err); }
    }
  });
  for (const [sel, fn] of upgraders) each(sel, fn);
}

export function destroy(root) {
  const el = $(root);
  if (!el) return;
  for (const n of [el, ...el.querySelectorAll('*')]) { const map = instances.get(n); if (map) for (const i of [...map.values()]) i.destroy(); }
}

let observer;
/** Memantau DOM: markup yang datang belakangan (fetch, htmx, Livewire) ikut aktif. */
export function observe() {
  if (observer) return;
  observer = new MutationObserver((list) => {
    for (const m of list) {
      for (const n of m.addedNodes) if (n.nodeType === 1 && n.isConnected) init(n);
      for (const n of m.removedNodes) if (n.nodeType === 1) queueMicrotask(() => { if (!n.isConnected) destroy(n); });
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

/** Pintasan papan ketik. hotkey('mod+k', fn) → fungsi pelepas. mod = Cmd di Mac, Ctrl di lainnya. */
export function hotkey(spec, fn, { signal, target = document } = {}) {
  const parts = spec.toLowerCase().split('+').map((s) => s.trim()), key = parts.pop() || '+';
  const need = { mod: parts.includes('mod'), shift: parts.includes('shift'), alt: parts.includes('alt'), ctrl: parts.includes('ctrl') };
  const mac = isMac();
  const handler = (e) => {
    if (e.isComposing || e.defaultPrevented) return;
    const typing = e.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
    if (typing && !need.mod && !need.ctrl && !need.alt) return;
    const ctrl = need.ctrl || (need.mod && !mac), meta = need.mod && mac;
    if (e.ctrlKey !== ctrl || e.metaKey !== meta || e.altKey !== need.alt) return;
    if (e.key.toLowerCase() !== key && e.code.toLowerCase() !== `key${key}`) return;
    if (need.shift !== e.shiftKey && /^[a-z0-9]$/.test(key)) return;
    e.preventDefault(); fn(e);
  };
  target.addEventListener('keydown', handler, { signal });
  return () => target.removeEventListener('keydown', handler);
}
