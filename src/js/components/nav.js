// Raut · navigasi: tabs, segmented, navbar, sidebar, kerangka app, pagination, scrollspy
import { Component, register, h, icon, $, $$, uid, clamp, isRTL, raf, reducedMotion } from '../core/core.js';
import { step } from '../core/list.js';
import { t } from '../core/i18n.js';

/** Menggeser indikator CSS ke elemen aktif. key: "ind" (aktif) atau "hov" (hover) */
function slide(list, item, key) {
  const s = list.style, was = ['x', 'y', 'w'].map((k) => parseFloat(s.getPropertyValue(`--rt-${key}-${k}`)));
  if (!item) return s.setProperty(`--rt-${key}-on`, 0);
  const x = item.offsetLeft; // indikatornya berjangkar di kiri fisik, jadi sama untuk kedua arah baca
  s.setProperty(`--rt-${key}-x`, `${x}px`); s.setProperty(`--rt-${key}-w`, `${item.offsetWidth}px`);
  s.setProperty(`--rt-${key}-y`, `${item.offsetTop}px`); s.setProperty(`--rt-${key}-h`, `${item.offsetHeight}px`);
  s.setProperty(`--rt-${key}-on`, 1);
  if (key === 'ind') settle(list, item, was, [x, item.offsetTop, item.offsetWidth]);
}
/** Pindah pilihan: meluncur sambil melar. Cuma tata letaknya yang bergeser: ikut seketika, biar nggak ketinggalan */
const seen = new WeakMap();
function settle(list, item, was, now) {
  const last = seen.get(list), at = performance.now(), same = last && (last.item === item || (!last.item.isConnected && last.item.textContent === item.textContent)), [dx, dy, dw] = now.map((v, i) => Math.abs(v - was[i]) || 0);
  if (same) last.item = item; else seen.set(list, { item, at: last ? at : -1e4 });
  if (!('ready' in list.dataset) || reducedMotion()) return;
  if (!same) stretch(list, dx, dy);
  else if (dx + dy + dw && at - last.at > 500) for (const a of list.getAnimations?.({ subtree: true }) ?? []) if (a.transitionProperty && a.effect?.target === list) a.finish();
}
/** Selagi meluncur, indikator menipis dan memanjang seperti permen karet, lalu membal ke bentuk asal */
function stretch(list, dx, dy) {
  if (dx < 4 && dy < 4) return;
  const k = Math.min(0.42, Math.max(dx, dy) / 420 + 0.12), flat = dx > dy, at = (a, b) => (flat ? `${a} ${b}` : `${b} ${a}`);
  const sp = parseFloat(getComputedStyle(list).getPropertyValue('--rt-speed')) || 1;
  for (const pseudoElement of ['::before', '::after']) list.animate?.([{ scale: '1' }, { scale: at(1 + k * 0.5, 1 - k), offset: 0.24 }, { scale: at(1 - k * 0.24, 1 + k * 0.3), offset: 0.52 }, { scale: at(1 + k * 0.1, 1 - k * 0.1), offset: 0.76 }, { scale: '1' }], { pseudoElement, duration: 620 * sp, easing: 'ease-out' });
}
function indicator(cmp, list, current) {
  const sync = () => slide(list, current(), 'ind');
  sync();
  const ro = new ResizeObserver(sync);
  ro.observe(list); [...list.children].forEach((c) => ro.observe(c));
  cmp.own(() => ro.disconnect());
  document.fonts?.ready.then(sync);
  raf(() => raf(() => { list.dataset.ready = ''; }));
  return sync;
}

/** Satu jeli yang pindah ke [aria-current] mana pun di dalam list, sedalam apa pun letaknya */
export function follow(cmp, list, sel) {
  const sync = () => {
    const s = list.style, cur = [...list.querySelectorAll(sel)].find((i) => i.offsetParent), was = ['x', 'y', 'w'].map((k) => parseFloat(s.getPropertyValue(`--rt-ind-${k}`)));
    if (!cur) return s.setProperty('--rt-ind-on', 0);
    let x = 0, y = 0; for (let e = cur; e && e !== list; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; }
    s.setProperty('--rt-ind-x', `${x}px`); s.setProperty('--rt-ind-y', `${y}px`); s.setProperty('--rt-ind-w', `${cur.offsetWidth}px`); s.setProperty('--rt-ind-h', `${cur.offsetHeight}px`); s.setProperty('--rt-ind-on', 1);
    settle(list, cur, was, [x, y, cur.offsetWidth]);
  };
  const ro = new ResizeObserver(sync), mo = new MutationObserver(sync);
  ro.observe(list); list.querySelectorAll('details').forEach((d) => ro.observe(d));
  mo.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-current', 'hidden'] });
  cmp.own(() => { ro.disconnect(); mo.disconnect(); delete list.dataset.ready; });
  sync(); document.fonts?.ready.then(sync); raf(() => raf(() => { list.dataset.ready = ''; }));
  return sync;
}

/** <div class="rt-tabs" data-rt="tabs" [data-hash] [data-activation="manual"]> */
register('tabs', class extends Component {
  static defaults = { activation: 'auto', hash: false };
  constructor(el, o) {
    super(el, o);
    this.list = $('.rt-tabs__list', el);
    this.tabs = $$('.rt-tabs__tab', this.list);
    const panels = [...el.children].filter((c) => c.classList.contains('rt-tabs__panel'));
    const upright = el.classList.contains('rt-tabs--vertical');
    let vertical = false;
    this.list.setAttribute('role', 'tablist');
    const turn = () => { vertical = upright && el.clientWidth >= 560; el.toggleAttribute('data-narrow', upright && !vertical); if (vertical) this.list.setAttribute('aria-orientation', 'vertical'); else this.list.removeAttribute('aria-orientation'); };
    if (upright && el.clientWidth) turn();
    if (upright) { const ro = new ResizeObserver(() => { if (el.clientWidth) turn(); }); ro.observe(el); this.own(() => ro.disconnect()); }
    this.tabs.forEach((tab, i) => {
      const panel = (tab.getAttribute('aria-controls') && document.getElementById(tab.getAttribute('aria-controls'))) || panels[i];
      tab.id ||= uid('tab'); tab.setAttribute('role', 'tab'); tab.rtPanel = panel;
      if (panel) { panel.id ||= uid('panel'); tab.setAttribute('aria-controls', panel.id); panel.setAttribute('role', 'tabpanel'); panel.setAttribute('aria-labelledby', tab.id); }
    });
    this.sync = indicator(this, this.list, () => this.current);
    const fromHash = this.opts.hash && this.tabs.find((x) => `#${x.rtPanel?.id}` === location.hash);
    this.select(fromHash || this.tabs.find((x) => x.getAttribute('aria-selected') === 'true') || this.tabs[0], { silent: true });
    raf(() => this.stop(this.current?.rtPanel)); // isi panel bisa datang dari skrip halaman
    if (this.opts.hash) this.on(window, 'hashchange', () => { if (location.hash.length > 1) this.select(location.hash); });
    this.on(this.list, 'click', (e) => { const x = e.target.closest('.rt-tabs__tab'); if (x && !x.disabled) this.select(x); });
    this.on(this.list, 'keydown', (e) => {
      const r = isRTL(el), fwd = vertical ? 'ArrowDown' : r ? 'ArrowLeft' : 'ArrowRight', back = vertical ? 'ArrowUp' : r ? 'ArrowRight' : 'ArrowLeft';
      const to = e.key === fwd ? step(this.tabs, document.activeElement, 1) : e.key === back ? step(this.tabs, document.activeElement, -1) : e.key === 'Home' ? step(this.tabs, null, 1) : e.key === 'End' ? step(this.tabs, null, -1) : null;
      if (to) { e.preventDefault(); to.focus(); if (this.opts.activation === 'auto') this.select(to); }
    });
    this.on(this.list, 'pointerover', (e) => { const x = e.target.closest('.rt-tabs__tab'); if (x && e.pointerType === 'mouse') slide(this.list, x.disabled ? null : x, 'hov'); });
    this.on(this.list, 'pointerleave', () => slide(this.list, null, 'hov'));
  }
  get index() { return this.tabs.indexOf(this.current); }
  /** Panel hanya ikut urutan Tab kalau di dalamnya tidak ada yang bisa difokus */
  stop(p) { if (!p || (p.hasAttribute('tabindex') && !p.rtTab)) return; p.rtTab = true; if (p.querySelector('a[href], button, input, select, textarea, summary, [tabindex]')) p.removeAttribute('tabindex'); else p.tabIndex = 0; }
  /** Menggulir daftar tab saja, bukan halamannya */
  reveal(tab, behavior) { const { list } = this; if (list.scrollWidth > list.clientWidth + 1) list.scrollBy({ left: tab.getBoundingClientRect().left - list.getBoundingClientRect().left - (list.clientWidth - tab.offsetWidth) / 2, behavior }); }
  select(tab, { silent } = {}) {
    if (typeof tab === 'number') tab = this.tabs[tab];
    if (typeof tab === 'string') tab = this.tabs.find((x) => x.id === tab || x.rtPanel?.id === tab.replace('#', ''));
    if (!tab || tab === this.current) return;
    if (!silent && !this.emit('beforechange', { tab, index: this.tabs.indexOf(tab) }, true)) return;
    this.current = tab;
    for (const x of this.tabs) { const on = x === tab; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; if (x.rtPanel) x.rtPanel.hidden = !on; }
    this.stop(tab.rtPanel);
    this.sync();
    this.reveal(tab, silent ? 'instant' : 'smooth');
    if (!silent) { if (this.opts.hash && tab.rtPanel) history.replaceState(null, '', `#${tab.rtPanel.id}`); this.emit('change', { tab, panel: tab.rtPanel, index: this.index }); }
  }
});

/** <div class="rt-seg" data-rt="segmented"> berisi label+radio, atau tombol */
register('segmented', class extends Component {
  constructor(el, o) {
    super(el, o);
    this.radios = $$('input[type="radio"]', el);
    const items = [...el.children];
    const cur = () => (this.radios.length ? this.radios.find((r) => r.checked)?.parentElement : items.find((i) => i.getAttribute('aria-pressed') === 'true' || i.getAttribute('aria-selected') === 'true')) || null;
    const sync = indicator(this, el, cur);
    if (this.radios.length) { if (!el.hasAttribute('role')) el.setAttribute('role', 'radiogroup'); this.on(el, 'change', () => { sync(); this.emit('change', { value: this.value }); }); if (this.radios[0].form) this.on(this.radios[0].form, 'reset', () => setTimeout(sync)); } else {
      if (!el.hasAttribute('role')) el.setAttribute('role', 'group');
      this.on(el, 'click', (e) => { const b = e.target.closest('button'); if (!b || b.parentElement !== el) return; items.forEach((i) => i.setAttribute('aria-pressed', i === b)); sync(); this.emit('change', { value: this.value }); });
    }
    this.sync = sync; this.items = items; this.cur = cur;
  }
  get value() { const r = this.radios.find((x) => x.checked); if (r) return r.value; const c = this.cur(); return c ? c.dataset.value ?? c.textContent.trim() : null; }
  set value(v) { if (this.radios.length) this.radios.forEach((r) => (r.checked = r.value === v)); else this.items.forEach((i) => i.setAttribute('aria-pressed', (i.dataset.value ?? i.textContent.trim()) === v)); this.sync(); }
});

/** <header class="rt-navbar" data-rt="navbar"> */
register('navbar', class extends Component {
  constructor(el, o) {
    super(el, o);
    const btn = $('.rt-navbar__toggle', el), links = $('.rt-navbar__links', el);
    if (links) follow(this, links, '.rt-navbar__link[aria-current="page"]');
    if (!btn || !links) return;
    links.id ||= uid('nav'); btn.setAttribute('aria-controls', links.id);
    const set = (open) => { el.toggleAttribute('data-open', open); btn.setAttribute('aria-expanded', open); this.emit(open ? 'open' : 'close'); };
    btn.setAttribute('aria-expanded', 'false');
    this.on(btn, 'click', () => set(!el.hasAttribute('data-open')));
    this.on(links, 'click', (e) => { if (e.target.closest('a')) set(false); });
    this.on(el, 'keydown', (e) => { if (e.key === 'Escape' && el.hasAttribute('data-open')) { set(false); btn.focus(); } });
    this.on(document, 'pointerdown', (e) => { if (el.hasAttribute('data-open') && !el.contains(e.target) && !e.target.closest?.('.rt-pop')) set(false); });
  }
});

/** <aside class="rt-sidebar" data-rt="sidebar" data-store="menu-utama" data-below="560"> */
register('sidebar', class extends Component {
  static defaults = { store: '', below: 0 };
  constructor(el, o) {
    super(el, o);
    const key = this.opts.store && `rt-sidebar:${this.opts.store}`; el.style.transition = 'none'; // keadaan awal langsung jadi, tidak dianimasikan
    if (key) { try { if (localStorage.getItem(key) === '1') this.collapse(true, true); } catch { /* penyimpanan diblokir */ } }
    this.key = key;
    // Di wadah sempit dia menyusut sendiri, dan melebar lagi begitu ruangnya balik. Pilihan manual tidak ditimpa sebelum lebarnya menyeberang batas.
    if (this.opts.below && el.parentElement) {
      const fit = () => { const narrow = el.parentElement.clientWidth < this.opts.below; if (narrow === !!this.narrow) return; this.narrow = narrow; if (narrow) { this.wide = !this.collapsed; if (this.wide) this.collapse(true, true); } else if (this.wide) this.collapse(false, true); };
      const ro = new ResizeObserver(fit); ro.observe(el.parentElement); this.own(() => ro.disconnect()); fit();
    }
    void el.offsetWidth; el.style.transition = '';
    const nav = $('.rt-sidebar__nav', el); if (nav) follow(this, nav, '.rt-sidebar__item[aria-current="page"]');
    this.on(el, 'click', (e) => { if (e.target.closest('[data-rt-collapse]')) this.collapse(!this.collapsed); });
    // Saat menyusut, membuka grup berarti memperlebar kembali.
    this.on(el, 'click', (e) => { const s = e.target.closest('summary'); if (s && this.collapsed) { e.preventDefault(); this.collapse(false); s.parentElement.open = true; } });
    this.sync();
  }
  get collapsed() { return this.el.hasAttribute('data-collapsed'); }
  collapse(on, silent) {
    this.el.toggleAttribute('data-collapsed', on); this.sync();
    if (this.key && !silent) { try { localStorage.setItem(this.key, on ? '1' : '0'); } catch { /* diabaikan */ } }
    if (!silent) this.emit(on ? 'collapse' : 'expand');
  }
  sync() {
    const on = this.collapsed;
    $$('.rt-sidebar__item', this.el).forEach((i) => { const label = $(':scope > span:not([class])', i)?.textContent.trim(); if (!label) return; if (on) { i.dataset.rtTip = label; i.dataset.rtTipSide = 'end'; i.setAttribute('aria-label', label); } else if (i.dataset.rtTip === label) { delete i.dataset.rtTip; delete i.dataset.rtTipSide; i.removeAttribute('aria-label'); } });
    $$('[data-rt-collapse]', this.el).forEach((b) => b.setAttribute('aria-expanded', !on));
  }
});

/** <div class="rt-app" data-rt="app"> : sidebar menjadi laci di wadah sempit */
register('app', class extends Component {
  constructor(el, o) {
    super(el, o);
    const side = $('.rt-sidebar', el); if (!side) return;
    const scrim = h('button.rt-app__scrim', { type: 'button', tabindex: '-1', 'aria-label': t('close') });
    $('.rt-app__in', el).append(scrim); this.own(() => scrim.remove());
    const burger = $$('.rt-app__burger', el); let back;
    const set = (open) => { el.toggleAttribute('data-open', open); burger.forEach((b) => b.setAttribute('aria-expanded', open)); if (open) { back = document.activeElement; $('a, button', side)?.focus({ preventScroll: true }); } else if (side.contains(document.activeElement)) back?.focus(); };
    burger.forEach((b) => { b.setAttribute('aria-expanded', 'false'); this.on(b, 'click', () => set(!el.hasAttribute('data-open'))); });
    this.on(scrim, 'click', () => set(false));
    this.on(side, 'click', (e) => { if (e.target.closest('a') && el.hasAttribute('data-open')) set(false); });
    this.on(el, 'keydown', (e) => { if (e.key === 'Escape' && el.hasAttribute('data-open')) { e.stopPropagation(); set(false); } });
  }
});

/** <nav class="rt-pages" data-rt="pagination" data-pages="24" data-page="3" [data-href="?hal={page}"]> */
register('pagination', class extends Component {
  static defaults = { pages: 1, page: 1, siblings: 1, href: '', labels: true };
  constructor(el, o) {
    super(el, o);
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', t('pages'));
    this.on(el, 'click', (e) => { const b = e.target.closest('[data-page]'); if (!b || this.opts.href) return; e.preventDefault(); this.go(+b.dataset.page, true); });
    this.list = h('ul'); el.replaceChildren(this.list); // daftarnya menetap supaya bolanya bisa melompat
    this.render(); follow(this, this.list, '[aria-current="page"]');
  }
  get page() { return this.opts.page; }
  set page(p) { this.opts.page = clamp(p, 1, Math.max(1, this.opts.pages)); this.render(); }
  update(o) { Object.assign(this.opts, o); this.opts.page = clamp(this.opts.page, 1, Math.max(1, this.opts.pages)); this.render(); }
  go(p, user) { const from = this.page; if (p === from) return; this.page = p; if (user) (this.el.querySelector('[aria-current]') || this.el).focus?.({ preventScroll: true }); this.emit('change', { page: this.page, from }); }
  static range(page, pages, sib) {
    const span = sib * 2 + 5;
    if (pages <= span) return Array.from({ length: pages }, (_, i) => i + 1);
    const l = Math.max(page - sib, 1), r = Math.min(page + sib, pages), left = l > 3, right = r < pages - 2, n = 3 + sib * 2;
    if (!left) return [...Array.from({ length: n }, (_, i) => i + 1), 0, pages];
    if (!right) return [1, 0, ...Array.from({ length: n }, (_, i) => pages - n + 1 + i)];
    return [1, 0, ...Array.from({ length: r - l + 1 }, (_, i) => l + i), -1, pages];
  }
  render() {
    const { page, pages, siblings, href, labels } = this.opts;
    const item = (p, kids, cls = '', label, off) => h(`${href && !off ? 'a' : 'button'}.rt-pages__item${cls}`, { ...(href && !off ? { href: href.replace('{page}', p) } : { type: 'button', disabled: !!off }), dataset: { page: p }, 'aria-label': label, 'aria-current': p === page && !cls ? 'page' : null }, kids);
    this.list.replaceChildren(...[
      h('li', null, item(page - 1, [icon('caret-left'), labels && h('span', null, t('prev'))], '.rt-pages__item--nav', t('prev'), page <= 1)),
      this.constructor.range(page, pages, siblings).map((p) => h('li', null, p > 0 ? item(p, String(p), '', t('page', p)) : h('span.rt-pages__gap', { 'aria-hidden': 'true' }, '…'))),
      h('li', null, item(page + 1, [labels && h('span', null, t('next')), icon('caret-right')], '.rt-pages__item--nav', t('next'), page >= pages))].flat());
  }
});

/** <nav class="rt-toc" data-rt="scrollspy" [data-root="#area-gulir"]> : menandai tautan #bagian yang sedang kebaca */
register('scrollspy', class extends Component {
  static defaults = { offset: 96, root: '' };
  constructor(el, o) {
    super(el, o);
    const root = this.opts.root ? $(this.opts.root) : null, box = root || document.documentElement; let frame, pick;
    const pairs = $$('a[href*="#"]', el).map((a) => [a, document.getElementById(decodeURIComponent(a.hash.slice(1).split('#').pop()))]).filter((p) => p[1]);
    const from = () => (root ? root.getBoundingClientRect().top : 0), end = () => box.scrollHeight - box.clientHeight;
    const sync = () => {
      const top = from(); let cur = pairs[0];
      for (const p of pairs) if (p[1].getBoundingClientRect().top - top <= this.opts.offset) cur = p;
      if (box.scrollTop >= end() - 4) cur = pairs.at(-1);
      if (pick && Math.abs(box.scrollTop - pick.at) < 6) cur = pick.pair; // bagian pendek di ujung tidak bisa naik sampai atas, jadi yang diklik yang menang
      if (cur === this.current) return; const first = !this.current; this.current = cur;
      pairs.forEach(([a]) => (a === cur?.[0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); el.toggleAttribute('data-end', cur === pairs.at(-1));
      if (!first && cur) this.emit('change', { link: cur[0], section: cur[1] });
    };
    this.on(el, 'click', (e) => {
      const pair = pairs.find((p) => p[0] === e.target.closest('a')); if (!pair || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const gap = parseFloat(getComputedStyle(pair[1]).scrollMarginTop) + (root ? 0 : parseFloat(getComputedStyle(box).scrollPaddingTop) || 0) || 0;
      pick = { pair, at: clamp(box.scrollTop + pair[1].getBoundingClientRect().top - from() - gap, 0, end()) };
      // Area gulir sendiri digerakkan dari sini supaya halaman luarnya diam; selain itu biarkan tautannya bekerja seperti biasa
      if (root) { e.preventDefault(); root.scrollTo({ top: pick.at, behavior: reducedMotion() ? 'instant' : 'smooth' }); sync(); }
    });
    this.on(root || window, 'scroll', () => { cancelAnimationFrame(frame); frame = raf(sync); }, { passive: true });
    sync(); this.sync = sync; if (el.classList.contains('rt-toc')) follow(this, el, '[aria-current]');
  }
});
