// Raut · toast bertumpuk: Raut.toast({ title, text, tone, action: { text, run }, duration })
import { h, icon, raf, clamp, uid, announce } from '../core/core.js';
import { t } from '../core/i18n.js';
import { topDialog } from './overlay.js';
import { blip } from './juice.js';

const ICONS = { success: 'check-circle', danger: 'warning-circle', warning: 'warning', info: 'info', accent: 'bell' };
const MOOD = { success: 'girang', danger: 'sedih', warning: 'kaget', info: 'mikir', accent: 'senang', neutral: 'biasa' };
const config = { position: 'bottom-end', duration: 5000, visible: 3 };
let host;
const live = [];

function mount() {
  host ||= h('div.rt-toaster', { popover: 'manual', role: 'region', 'aria-label': t('notifications'), tabindex: '-1' });
  host.dataset.pos = config.position;
  const parent = topDialog() || document.body;
  if (host.parentElement !== parent) { parent.append(host); host.dataset.rtManaged = ''; topDialog()?.addEventListener('close', () => { if (live.length) mount(); }, { once: true }); }
  if (host.matches(':popover-open')) host.hidePopover();
  host.showPopover(); // tampil ulang supaya selalu di atas overlay lain
}

function layout() {
  const spread = host.matches(':hover, :focus-within') || host.dataset.paused !== undefined;
  live.forEach((x) => { x.el.style.blockSize = ''; });
  const heights = live.map((x) => x.el.offsetHeight);
  const front = heights[0] || 0;
  let y = 0;
  live.forEach((x, i) => {
    const s = x.el.style, depth = Math.min(i, config.visible);
    // Tumpuk: kartu di belakang disamakan tingginya, lalu mengintip 11px per lapis.
    s.setProperty('--i', i);
    s.setProperty('--s', spread ? 0 : depth);
    s.setProperty('--y', `${spread ? y : depth * (11 + front * 0.05)}px`);
    s.setProperty('--o', spread || i < config.visible ? 1 : 0);
    if (!spread && i) s.blockSize = `${front}px`;
    x.el.inert = !spread && i > 0;
    y += heights[i] + 10;
  });
  host.style.blockSize = `${spread ? y : front}px`;
}

function wire() {
  if (host.rtWired) return;
  host.rtWired = true;
  const pause = () => { live.forEach((x) => x.stop()); layout(); };
  const resume = () => raf(() => { if (!host.matches(':hover, :focus-within')) { live.forEach((x) => x.start()); layout(); } });
  host.addEventListener('pointerenter', pause); host.addEventListener('pointerleave', resume);
  host.addEventListener('focusin', pause); host.addEventListener('focusout', resume);
  document.addEventListener('visibilitychange', () => (document.hidden ? live.forEach((x) => x.stop()) : resume()));
}

export function toast(input, more) {
  const o = { tone: 'accent', duration: config.duration, dismissible: true, ...(typeof input === 'string' ? { title: input, ...more } : input) };
  mount(); wire();
  const ring = h('button.rt-toast__x', { type: 'button', 'aria-label': t('close') }, icon('x'));
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'circle')));
  for (const [k, v] of [['cx', 12], ['cy', 12], ['r', 10]]) svg.firstChild.setAttribute(k, v);
  ring.append(svg);
  const el = h(`div.rt-toast`, { tabindex: '0', role: 'group', 'data-state': 'enter' }), id = uid('toast');
  const x = { el, left: 0, timer: 0, at: 0 };
  x.start = () => { if (!x.left || x.timer) return; x.at = Date.now(); x.timer = setTimeout(() => dismiss(x), x.left); };
  x.stop = () => { if (!x.timer) return; clearTimeout(x.timer); x.timer = 0; x.left = Math.max(400, x.left - (Date.now() - x.at)); };
  x.render = (p) => {
    Object.assign(o, p);
    el.className = `rt-toast rt-tone-${o.tone}`;
    const acts = [].concat(o.action || []);
    el.setAttribute('aria-labelledby', id);
    announce([o.title, o.text].filter(Boolean).join('. '), o.tone === 'danger');
    el.replaceChildren(...[
      h('span.rt-toast__icon', null, o.loading ? h('span.rt-loader.rt-loader--bounce', { 'aria-hidden': 'true' }) : o.icon || o.face === false ? h('span.rt-chip-icon', null, icon(o.icon || ICONS[o.tone] || 'info')) : h('i.rt-muka', { 'data-mood': o.mood || MOOD[o.tone] || 'biasa', 'aria-hidden': 'true' })),
      h('div.rt-toast__title', { id }, o.title), o.text && h('div.rt-toast__text', null, o.text),
      acts.length && h('div.rt-toast__actions', null, acts.map((a, i) => h(`button.rt-btn.rt-btn--xs${i ? '.rt-btn--ghost' : ''}`, { type: 'button', onClick: (e) => { if ((a.run || a.onClick)?.(e) !== false) dismiss(x); } }, a.text ?? a.label))),
      o.dismissible && !o.loading && ring].filter(Boolean));
    x.stop(); x.left = o.loading ? 0 : o.duration;
    el.toggleAttribute('data-timer', false);
    if (x.left) { el.style.setProperty('--d', `${x.left}ms`); raf(() => el.toggleAttribute('data-timer', true)); if (!host.matches(':hover')) x.start(); }
    raf(layout);
  };
  ring.onclick = () => dismiss(x);
  el.addEventListener('keydown', (e) => { if (e.key === 'Escape') dismiss(x); });
  swipe(x);
  live.unshift(x); blip(o.tone === 'danger' ? 'yah' : o.tone === 'success' ? 'hore' : 'cipak');
  host.prepend(el);
  x.render({});
  layout();
  raf(() => raf(() => { delete el.dataset.state; layout(); }));
  return { el, update: (p) => { x.render(p); }, dismiss: () => dismiss(x) };
}

function dismiss(x, how = 'exit') {
  const i = live.indexOf(x);
  if (i < 0) return;
  x.stop(); live.splice(i, 1);
  x.el.dataset.state = how;
  layout();
  setTimeout(() => { x.el.remove(); if (!live.length && host.matches(':popover-open')) host.hidePopover(); }, 460);
}

function swipe(x) {
  x.el.addEventListener('pointerdown', (e) => {
    if (e.button || e.target.closest('button')) return;
    const x0 = e.clientX; let dx = 0;
    const move = (ev) => { dx = ev.clientX - x0; if (Math.abs(dx) > 4) { x.el.setPointerCapture(e.pointerId); x.el.dataset.dragging = ''; x.el.style.setProperty('--rt-swipe', `${dx}px`); x.el.style.setProperty('--o', clamp(1 - Math.abs(dx) / 420, 0.2, 1)); } };
    const up = () => {
      x.el.removeEventListener('pointermove', move); delete x.el.dataset.dragging;
      if (Math.abs(dx) > 90) { x.el.style.setProperty('--rt-swipe-dir', Math.sign(dx)); dismiss(x, 'swipe'); } else { x.el.style.removeProperty('--rt-swipe'); layout(); }
    };
    x.el.addEventListener('pointermove', move);
    x.el.addEventListener('pointerup', up, { once: true }); x.el.addEventListener('pointercancel', up, { once: true });
  });
}

for (const tone of ['success', 'danger', 'warning', 'info']) toast[tone] = (input, more) => toast({ ...(typeof input === 'string' ? { title: input, ...more } : input), tone });
/** Raut.toast.promise(janji, { loading, success, error }) — teks boleh berupa fungsi */
toast.promise = async (work, msg) => {
  const val = (m, v) => { const r = typeof m === 'function' ? m(v) : m; return typeof r === 'string' ? { title: r } : r; };
  const x = toast({ ...val(msg.loading), loading: true });
  try { const v = await (typeof work === 'function' ? work() : work); x.update({ text: undefined, loading: false, tone: 'success', duration: config.duration, ...val(msg.success, v) }); return v; }
  catch (err) { x.update({ text: undefined, loading: false, tone: 'danger', duration: config.duration + 2000, ...val(msg.error, err) }); throw err; }
};
toast.clear = () => [...live].forEach((x) => dismiss(x));
toast.config = (o) => { Object.assign(config, o); if (host) { host.dataset.pos = config.position; } };
