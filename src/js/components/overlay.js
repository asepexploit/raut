// Raut · overlay: dialog, drawer, popover, menu, hover card, tooltip, confirm()
// Memakai <dialog> dan Popover API, jadi top layer, Esc, dan inert berasal dari browser.
import { $, $$, get, h, icon, emit, uid, upgrade, clamp, isMac, isRTL, raf } from '../core/core.js';
import { track, place } from '../core/position.js';
import { step, typeahead } from '../core/list.js';
import { t } from '../core/i18n.js';

const anchors = new WeakMap();   // target → pemicu terakhir
const tracking = new WeakMap();  // popover → fungsi berhenti
const stack = [];                // dialog yang sedang terbuka, teratas di akhir
let keyboard = false;            // cara masukan terakhir
let tap = null;                  // titik tekan terakhir, tempat dialog melompat keluar

export const topDialog = () => stack.findLast((d) => d.open) || null; // yang sedang menutup tidak dihitung: toast setelah confirm() tidak boleh menumpang di situ
const isPopover = (el) => el?.hasAttribute?.('popover');
const isOpen = (el) => (isPopover(el) ? el.matches(':popover-open') : !!el?.open);
const planted = (el) => el.classList.contains('rt-pop--inline'); // menu yang ditanam di halaman, tidak pernah tertutup
const menuItems = (menu) => $$('.rt-menu__item', menu).filter((i) => i.closest('.rt-menu') === menu);

/* API umum ------------------------------------------------------------------- */
export function open(target, { trigger, at, spec } = {}) {
  const el = $(target);
  if (!el) throw new Error(`Raut.open: "${target}" tidak ditemukan`);
  if (el instanceof HTMLDialogElement) return openDialog(el, trigger);
  if (isPopover(el)) {
    anchors.set(el, at || trigger || anchors.get(el));
    if (spec) el.dataset.placement = spec;
    if (!isOpen(el)) el.showPopover();
  }
  return el;
}
export function close(target, value) {
  const el = $(target);
  if (el instanceof HTMLDialogElement) { if (el.open) el.close(value); } else if (isPopover(el) && isOpen(el)) el.hidePopover();
}
export const toggle = (target, opts) => (isOpen($(target)) ? close(target) : open(target, opts));

/* Dialog dan drawer ------------------------------------------------------------ */
const FIELD = '[autofocus], .rt-dialog__body :is(input:not([type="hidden"]), select, textarea, button, a[href]):not([disabled]), .rt-dialog__foot button:not([disabled])';
function openDialog(el, trigger) {
  if (el.open) return el;
  if (!emit(el, 'beforeopen', { trigger }, true)) return el;
  if (!stack.length) document.documentElement.style.setProperty('--rt-sbw', `${innerWidth - document.documentElement.clientWidth}px`);
  const box = trigger instanceof Element ? trigger.getBoundingClientRect() : null, from = box?.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : tap && performance.now() - tap.t < 1500 ? tap : null;
  el.style.setProperty('--rt-from-x', from ? `${Math.round(from.x - innerWidth / 2)}px` : '0px'); el.style.setProperty('--rt-from-y', from ? `${Math.round(from.y - innerHeight / 2)}px` : '60px');
  el.returnValue = ''; // browser menyimpan nilai lama, padahal Esc tidak memilih apa pun
  el.showModal();
  stack.push(el);
  const first = $('[autofocus]', el) || (keyboard ? $(FIELD, el) : null);
  if (first) first.focus();
  else { if (!el.hasAttribute('tabindex')) el.tabIndex = -1; el.style.outline = 'none'; el.focus({ preventScroll: true }); }
  emit(el, 'open', { trigger });
  return el;
}

const onBackdrop = (el, e) => { const r = el.getBoundingClientRect(); return e.target === el && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom); };

function dragDrawer(e) {
  const grip = e.target.closest?.('.rt-drawer__grip');
  const el = grip?.closest('.rt-drawer');
  if (!el || e.button) return;
  const y0 = e.clientY;
  let y = 0, vy = 0, last = y0, at = e.timeStamp;
  grip.setPointerCapture(e.pointerId);
  el.dataset.dragging = '';
  const move = (ev) => {
    y = ev.clientY - y0;
    vy = (ev.clientY - last) / Math.max(1, ev.timeStamp - at); last = ev.clientY; at = ev.timeStamp;
    el.style.setProperty('--rt-drag', `${y > 0 ? y : y / 6}px`);
  };
  const up = () => {
    grip.removeEventListener('pointermove', move);
    delete el.dataset.dragging;
    if (y > Math.min(140, el.offsetHeight / 3) || vy > 0.6) el.close();
    raf(() => el.style.removeProperty('--rt-drag'));
  };
  grip.addEventListener('pointermove', move);
  grip.addEventListener('pointerup', up, { once: true });
  grip.addEventListener('pointercancel', up, { once: true });
}

/** const ya = await Raut.confirm({ title, text, confirm, cancel, tone, icon, match }) */
export function confirm({ title, text, confirm: yes = t('confirm'), cancel = t('cancel'), tone = 'accent', icon: ic, mood, match } = {}) {
  return new Promise((resolve) => {
    const id = uid('confirm');
    const ok = h(`button.rt-btn.rt-btn--solid.rt-tone-${tone}`, { type: 'submit', value: 'ok', disabled: !!match }, yes);
    const input = match && h('input.rt-input', { type: 'text', autocomplete: 'off', spellcheck: 'false', id: `${id}-m`, autofocus: true, onInput: (e) => { const v = e.target.value.trim(); ok.disabled = v !== match; panic(v); } });
    const calm = mood || (tone === 'danger' ? 'kaget' : tone === 'warning' ? 'mikir' : 'senang');
    // Makin dekat ke kata kuncinya, makin panik mukanya
    const panic = (v) => { const f = !ic && tone === 'danger' && get($('.rt-face', el), 'face'); if (!f) return; const near = match.startsWith(v) ? v.length / match.length : 0, m = near === 1 ? 'pusing' : near >= 0.5 ? 'sedih' : calm; if (f.now !== m) { f.mood(m); if (near >= 0.5) f.shake(); } };
    const [a, b] = t('typeToConfirm', '\u0000').split('\u0000');
    const el = h('dialog.rt-dialog.rt-dialog--sm', { role: 'alertdialog', 'aria-labelledby': `${id}-t`, 'aria-describedby': `${id}-d`, 'data-static': '' },
      h('form', { method: 'dialog' },
        h('div.rt-dialog__head', null, ic ? h(`span.rt-chip-icon.rt-tone-${tone}`, null, icon(ic)) : h(`i.rt-face.rt-face--flat.rt-tone-${tone}`, { 'data-rt': 'face', 'data-mood': calm, 'data-shape': tone === 'danger' ? 'tetes' : 'bunga' }), h('div', null, h('h2.rt-dialog__title', { id: `${id}-t` }, title), text && h('p.rt-dialog__desc', { id: `${id}-d` }, text))),
        h('div.rt-dialog__body', null, match && h('div.rt-field', null, h('label.rt-label', { for: `${id}-m` }, a, h('code.rt-inline', null, match), b), input)),
        h('div.rt-dialog__foot', null, h('button.rt-btn', { type: 'button', autofocus: !match, onClick: () => el.close('') }, cancel), ok) /* bukan submit: Enter di isian harus berarti ya */));
    document.body.append(el);
    el.addEventListener('close', () => { resolve(el.returnValue === 'ok'); setTimeout(() => el.remove(), 600); }, { once: true });
    openDialog(el);
  });
}

/* Popover dan menu ---------------------------------------------------------------- */
function onPopover(e) {
  const el = e.target;
  if (!(el instanceof HTMLElement) || !el.classList.contains('rt-pop') || el.dataset.rtManaged !== undefined) return;
  const opening = e.newState === 'open';
  const anchor = anchors.get(el);
  if (anchor instanceof Element) anchor.setAttribute('aria-expanded', opening);
  if (!opening) { tracking.get(el)?.(); tracking.delete(el); closeSubs(el); emit(el, 'close', { trigger: anchor }); return; }
  const sub = el.parentElement?.closest('.rt-menu') && el.classList.contains('rt-menu');
  let done = false;
  const settle = () => {
    if (done || !isOpen(el)) return;
    done = true;
    tracking.get(el)?.();
    tracking.set(el, track(anchor || document.body, el, { spec: el.dataset.placement || (sub ? 'end-start' : 'bottom-start'), offset: sub ? 3 : +(el.dataset.offset ?? 6) }));
    if (el.classList.contains('rt-menu') && !el.contains(document.activeElement)) {
      el.tabIndex = -1; el.style.outline = 'none';
      if (keyboard) step(menuItems(el), null, 1)?.focus({ preventScroll: true }); else if (!sub) el.focus({ preventScroll: true });
    }
    emit(el, 'open', { trigger: anchor });
  };
  // Dibuka lewat skrip: popovernya sudah tampil begitu pemanggilnya selesai, jadi posisi dan fokusnya beres saat itu juga. Ketikan cepat tidak tercecer walau halamannya lagi tersendat.
  // Dibuka lewat popovertarget bawaan: tampilnya baru sesudah peristiwa ini, jadi menyusul di toggle atau bingkai berikutnya, mana yang duluan.
  queueMicrotask(() => { settle(); if (!done) { el.addEventListener('toggle', settle, { once: true }); raf(settle); } });
}

const subOf = (item) => (item?.dataset.rtSub ? $(item.dataset.rtSub) : item?.nextElementSibling?.matches('.rt-menu') ? item.nextElementSibling : null);
const closeSubs = (menu, except) => menuItems(menu).forEach((i) => { const s = subOf(i); if (s && s !== except && isOpen(s)) s.hidePopover(); });
function openSub(item, focusFirst) {
  const sub = subOf(item);
  if (!sub) return;
  clearTimeout(subTimer); // sisa sentuhan kursor di butir lain tidak boleh menutupnya lagi
  closeSubs(item.closest('.rt-menu'), sub);
  anchors.set(sub, item);
  if (!isOpen(sub)) sub.showPopover();
  if (focusFirst) step(menuItems(sub), null, 1)?.focus({ preventScroll: true });
}
const shut = (menu) => (planted(menu) ? closeSubs(menu) : close(menu));
function rootMenu(menu) { let m = menu; while (m.parentElement?.closest('.rt-menu')) m = m.parentElement.closest('.rt-menu'); return m; }

function pick(item) {
  const menu = item.closest('.rt-menu');
  if (subOf(item)) return openSub(item, keyboard);
  const role = item.getAttribute('role');
  if (role === 'menuitemcheckbox') item.setAttribute('aria-checked', item.getAttribute('aria-checked') !== 'true');
  if (role === 'menuitemradio') { const g = item.closest('[role="group"]') || menu; $$('[role="menuitemradio"]', g).forEach((i) => i.setAttribute('aria-checked', i === item)); }
  const root = rootMenu(menu);
  const keep = emit(menu, 'select', { item, value: item.dataset.value ?? item.textContent.trim(), checked: item.getAttribute('aria-checked') === 'true', trigger: anchors.get(root) }, true) === false;
  if (!keep && role !== 'menuitemcheckbox' && item.dataset.keep === undefined) shut(root);
}

const seek = typeahead();
function menuKeys(e) {
  const menu = e.target.closest?.('.rt-menu');
  if (!menu) return;
  const items = menuItems(menu), cur = document.activeElement;
  const fwd = isRTL(menu) ? 'ArrowLeft' : 'ArrowRight', back = isRTL(menu) ? 'ArrowRight' : 'ArrowLeft';
  const go = (el) => { if (el) { e.preventDefault(); el.focus(); } };
  if (e.key === 'ArrowDown') go(step(items, cur, 1));
  else if (e.key === 'ArrowUp') go(step(items, cur, -1));
  else if (e.key === 'Home') go(step(items, null, 1));
  else if (e.key === 'End') go(step(items, null, -1));
  else if (e.key === fwd && subOf(cur)) { e.preventDefault(); openSub(cur, true); }
  else if (e.key === back && menu.parentElement?.closest('.rt-menu')) { e.preventDefault(); const a = anchors.get(menu); menu.hidePopover(); a?.focus(); }
  else if (e.key === 'Tab') shut(rootMenu(menu));
  else if (!e.ctrlKey && !e.metaKey && !e.altKey) { const hit = seek(e.key, items, cur); if (hit) { if (e.key === ' ') e.preventDefault(); hit.focus(); } }
}

let subTimer, lit;
function menuHover(e) {
  if (e.pointerType !== 'mouse') return;
  const item = e.target.closest?.('.rt-menu__item');
  if (lit && lit !== item) { delete lit.dataset.active; lit = null; }
  if (!item) return;
  const menu = item.closest('.rt-menu');
  if (planted(menu) && !menu.contains(document.activeElement)) { lit = item; item.dataset.active = ''; } // jangan rebut fokus dari isian di sebelahnya
  else if (document.activeElement !== item && !item.disabled) item.focus({ preventScroll: true });
  clearTimeout(subTimer);
  subTimer = setTimeout(() => { if (item.isConnected && (isOpen(menu) || planted(menu))) (subOf(item) ? openSub(item) : closeSubs(menu)); }, 130);
}

/* Menu konteks: data-rt-context="#menu" di area ------------------------------------ */
const HOLD = 540; // ms
let finger; // jari yang sedang menekan area menu konteks
/** Tekan lama. Android mengirim contextmenu sendiri, Safari di iPhone dan iPad tidak pernah, jadi dihitung di sini.
    Patokannya jam sentuhannya, bukan jam penghitungnya: di halaman yang lagi macet, ketukan biasa tidak boleh berubah jadi tekan lama, dan sebaliknya. */
function onPress(e) {
  if (e.pointerType !== 'touch' || !e.isPrimary || !e.target.closest?.('[data-rt-context]')) return;
  const { clientX, clientY, target, timeStamp } = e, ac = new AbortController(), { signal } = ac, me = (finger = {}), late = () => performance.now() - timeStamp - HOLD;
  const fire = () => { if (!me.done) target.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX, clientY })); };
  me.timer = setTimeout(() => { if (late() > 80) me.timer = setTimeout(fire, 40); else fire(); }, Math.max(0, -late())); // telat berarti habis macet: kabar jarinya diangkat atau digeser didahulukan
  const end = (up) => { clearTimeout(me.timer); ac.abort(); if (up.type === 'pointerup' && up.timeStamp - timeStamp >= HOLD) { me.lifted = true; fire(); } finger = null; };
  addEventListener('pointermove', (m) => { if (Math.hypot(m.clientX - clientX, m.clientY - clientY) > 12) me.done = true; }, { signal });
  addEventListener('pointerup', end, { signal }); addEventListener('pointercancel', end, { signal });
}
function onContext(e) {
  const area = e.target.closest?.('[data-rt-context]');
  const menu = area && $(area.dataset.rtContext);
  if (!menu) return;
  e.preventDefault();
  const r = area.getBoundingClientRect();
  const at = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : { x: r.left + 24, y: r.top + 24 };
  const show = () => { if (isOpen(menu)) menu.hidePopover(); menu.rtContext = e.target; open(menu, { at }); };
  // macOS, Linux, dan jari memicunya saat masih ditekan; tunggu dilepas agar tidak langsung tertutup.
  if (!e.buttons && !finger) return setTimeout(show);
  const ac = new AbortController(), touch = !!finger;
  const up = () => {
    ac.abort(); if (!touch) return setTimeout(show);
    const stop = (c) => { c.preventDefault(); c.stopPropagation(); }; // ketukan tiruan yang menyusul tidak boleh memencet yang di bawah jari, atau menutup menunya
    addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => { removeEventListener('click', stop, true); show(); }, 50);
  };
  if (touch) { finger.done = true; navigator.vibrate?.(8); if (finger.lifted) return up(); }
  addEventListener('pointerup', up, { signal: ac.signal }); addEventListener('pointercancel', up, { signal: ac.signal });
}

/* Hover card: data-rt-hover="#kartu" -------------------------------------------------- */
let cardTimer, card;
function hoverCard(e) {
  const trig = e.target.closest?.('[data-rt-hover]');
  const inside = card && (card.contains(e.target) || trig === anchors.get(card));
  clearTimeout(cardTimer);
  if (trig && !inside) { const el = $(trig.dataset.rtHover); cardTimer = setTimeout(() => { if (card && card !== el) close(card); card = el; open(el, { trigger: trig }); }, e.type === 'focusin' ? 0 : 320); } else if (card && !inside) cardTimer = setTimeout(() => { close(card); card = null; }, 200);
}

/* Tooltip: data-rt-tip="Teks" [data-rt-tip-keys="mod K"] [data-rt-tip-side="right"] ---- */
let tip, tipFor, tipTimer, tipStop, tipLast = 0;
export const keyLabel = (k) => ({ mod: isMac() ? '⌘' : 'Ctrl', shift: isMac() ? '⇧' : 'Shift', alt: isMac() ? '⌥' : 'Alt', enter: '↵', up: '↑', down: '↓', left: '←', right: '→', esc: 'Esc' })[k.toLowerCase()] || (k.length === 1 ? k.toUpperCase() : k);
function showTip(el) {
  const text = el.dataset.rtTip;
  if (!text || !el.isConnected) return;
  tip ||= h('div.rt-tip', { popover: 'manual', role: 'tooltip', id: uid('tip') });
  hideTip(true);
  const host = el.closest('dialog[open]') || document.body;
  if (tip.parentElement !== host) host.append(tip);
  tip.replaceChildren(h('span', null, text), ...(el.dataset.rtTipKeys || '').split(/\s+/).filter(Boolean).map((k) => h('kbd', null, keyLabel(k))));
  tip.showPopover();
  tipStop = track(el, tip, { spec: el.dataset.rtTipSide || 'top', offset: 8, arrow: true });
  tip.dataset.show = '';
  tipFor = el;
  if (!el.getAttribute('aria-describedby')) el.setAttribute('aria-describedby', tip.id);
}
function hideTip(now) {
  clearTimeout(tipTimer);
  if (!tipFor) return;
  if (tipFor.getAttribute('aria-describedby') === tip.id) tipFor.removeAttribute('aria-describedby');
  tipFor = null; tipLast = Date.now(); tipStop?.(); tipStop = null;
  delete tip.dataset.show;
  if (now === true) tip.hidePopover(); else setTimeout(() => { if (!tipFor && tip.matches(':popover-open')) tip.hidePopover(); }, 120);
}

/* Pemasangan --------------------------------------------------------------------------- */
upgrade('[data-rt-open]', (btn) => {
  const el = $(btn.dataset.rtOpen);
  if (!el) return;
  if (!el.id) el.id = uid('overlay');
  btn.setAttribute('aria-controls', el.id);
  btn.setAttribute('aria-haspopup', el.classList.contains('rt-menu') ? 'menu' : 'dialog');
  if (isPopover(el)) { btn.setAttribute('aria-expanded', 'false'); if ('popoverTargetElement' in btn) btn.popoverTargetElement = el; }
});
upgrade('.rt-dialog, .rt-drawer, .rt-command', (el) => {
  if (el.rtReady || !(el instanceof HTMLDialogElement)) return;
  el.rtReady = true;
  let down = false;
  if (!el.hasAttribute('aria-labelledby') && !el.hasAttribute('aria-label')) { const title = $('.rt-dialog__title', el); if (title) { title.id ||= uid('title'); el.setAttribute('aria-labelledby', title.id); } }
  el.addEventListener('pointerdown', (e) => { down = onBackdrop(el, e); });
  el.addEventListener('click', (e) => { if (down && onBackdrop(el, e) && el.dataset.static === undefined) el.close(); });
  el.addEventListener('close', () => { const i = stack.indexOf(el); if (i >= 0) stack.splice(i, 1); emit(el, 'close', { value: el.returnValue }); });
});
upgrade('.rt-pop:not([popover], .rt-pop--inline)', (el) => el.setAttribute('popover', 'auto'));

export function mountOverlay() {
  const d = document;
  d.addEventListener('keydown', () => { keyboard = true; }, true);
  d.addEventListener('pointerdown', (e) => {
    keyboard = false; hideTip(true); tap = { x: e.clientX, y: e.clientY, t: performance.now() };
    const btn = e.target.closest?.('[data-rt-open]');
    if (btn) btn.rtWasOpen = isOpen($(btn.dataset.rtOpen));
    dragDrawer(e);
  }, true);
  d.addEventListener('click', (e) => {
    const native = e.target.closest?.('[popovertarget]'), btn = e.target.closest?.('[data-rt-open]');
    if (native?.popoverTargetElement) anchors.set(native.popoverTargetElement, native);
    if (btn) {
      const el = $(btn.dataset.rtOpen);
      if (!el) return console.warn(`Raut: target ${btn.dataset.rtOpen} tidak ditemukan`, btn);
      if (el instanceof HTMLDialogElement) openDialog(el, btn);
      else { anchors.set(el, btn); if (btn.popoverTargetElement !== el && !btn.rtWasOpen) toggle(el, { trigger: btn }); }
    }
    const shut = e.target.closest?.('[data-rt-close]');
    if (shut) { const el = shut.dataset.rtClose ? $(shut.dataset.rtClose) : shut.closest('dialog, [popover]'); close(el, shut.value || undefined); }
    const item = e.target.closest?.('.rt-menu__item');
    if (item && item.closest('.rt-menu')) { if (item.getAttribute('aria-disabled') === 'true') e.preventDefault(); else pick(item); }
  }, true);
  d.addEventListener('beforetoggle', onPopover, true);
  d.addEventListener('keydown', (e) => { menuKeys(e); if (e.key === 'Escape') hideTip(true); });
  d.addEventListener('pointerover', (e) => {
    menuHover(e);
    if (e.pointerType !== 'mouse') return;
    hoverCard(e);
    const el = e.target.closest?.('[data-rt-tip]');
    if (el === tipFor) return;
    if (tipFor) hideTip();
    clearTimeout(tipTimer);
    if (el) tipTimer = setTimeout(() => showTip(el), Date.now() - tipLast < 350 ? 40 : 420);
  });
  d.addEventListener('focusin', (e) => { if (!keyboard) return; hoverCard(e); const el = e.target.closest?.('[data-rt-tip]'); if (el) showTip(el); else hideTip(); });
  d.addEventListener('focusout', () => { if (keyboard) hideTip(); });
  d.addEventListener('contextmenu', onContext); d.addEventListener('pointerdown', onPress);
}
export { anchors as triggerMap, clamp, place };
