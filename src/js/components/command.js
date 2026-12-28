// Raut · command palette: pencarian kabur, grup, halaman bertingkat, sumber asinkron
import { Component, register, h, icon, uid, $, hotkey, debounce, announce } from '../core/core.js';
import { step, fuzzy, highlight } from '../core/list.js';
import { t } from '../core/i18n.js';
import { open, close, keyLabel } from './overlay.js';

// Kata kunci dan catatan harus memuat setiap kata apa adanya; kecocokan kabur hanya untuk judul.
const extra = (q, x) => { const hay = ` ${x.keywords || ''} ${x.note || ''}`.toLowerCase(), w = q.toLowerCase().split(/\s+/); return w.every((k) => hay.includes(k)) ? (w.every((k) => hay.includes(` ${k}`)) ? 70 : 35) : 0; };
const flat = (list, group = '') => (list || []).flatMap((x) => (x.items && x.group !== undefined ? flat(x.items, x.group) : [{ group, ...x }]));

/** <dialog class="rt-command" data-rt="command" data-hotkey="mod+k"> + JSON di dalamnya,
    atau Raut.command('#palet', { items: [{ group, items: [{ text, note, icon, keys, keywords, href, run, items }] }] }) */
register('command', class extends Component {
  static defaults = { hotkey: 'mod+k', placeholder: '', items: null, source: null, foot: true, limit: 60 };
  constructor(el, o) {
    super(el, o);
    const json = $('script[type="application/json"]', el), id = uid('cmd');
    this.root = flat(this.opts.items || (json ? JSON.parse(json.textContent) : []));
    this.path = [];
    el.classList.add('rt-command');
    if (!el.hasAttribute('aria-label')) el.setAttribute('aria-label', t('search'));
    this.crumbs = h('span.rt-row', { style: { '--gap': '4px' } });
    this.input = h('input', { type: 'text', role: 'combobox', autofocus: true, autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-expanded': 'true', 'aria-autocomplete': 'list', 'aria-controls': `${id}-list`, 'aria-label': t('search'), placeholder: this.opts.placeholder || t('search') });
    this.list = h('div.rt-command__list', { role: 'listbox', id: `${id}-list`, 'aria-label': t('search') });
    const key = (k, label) => h('span', null, k.map((x) => h('kbd.rt-kbd', null, x)), label);
    this.foot = this.opts.foot && h('div.rt-command__foot', { 'aria-hidden': 'true' }, key(['↑', '↓'], t('cmdMove')), key(['↵'], t('cmdSelect')), key(['Esc'], t('cmdClose')));
    el.replaceChildren(...[h('div.rt-command__search', null, icon('magnifying-glass'), this.crumbs, this.input), this.list, this.foot].filter(Boolean));
    if (json) el.append(json);
    this.query = debounce(() => this.fetch(), 180);
    this.on(this.input, 'input', () => { this.render(); if (this.opts.source) this.query(); });
    this.on(this.input, 'keydown', (e) => this.keys(e));
    this.on(this.list, 'pointermove', (e) => { const x = e.target.closest('.rt-command__item'); if (x) this.activate(x, false); });
    this.on(this.list, 'click', (e) => { const x = e.target.closest('.rt-command__item'); if (x) { if (x.tagName === 'A' && (e.ctrlKey || e.metaKey)) return; e.preventDefault(); this.run(x.rtItem); } });
    this.on(el, 'rt:open', (e) => { if (e.target === el) this.reset(); });
    this.on(el, 'cancel', (e) => { if (this.path.length) { e.preventDefault(); this.back(); } else if (this.input.value) { e.preventDefault(); this.input.value = ''; this.render(); } });
    if (this.opts.hotkey && this.opts.hotkey !== 'false') this.own(hotkey(this.opts.hotkey, () => (el.open ? close(el) : open(el))));
    this.render();
  }
  get level() { return this.path.length ? this.path.at(-1).items : this.root; }
  set items(list) { this.root = flat(list); if (this.el.open) this.render(); }
  reset() { this.path = []; this.remote = null; this.input.value = ''; this.render(); this.list.scrollTop = 0; }
  back() { this.path.pop(); this.input.value = ''; this.render(); }
  async fetch() {
    const q = this.input.value, mark = (this.mark = {});
    this.list.setAttribute('aria-busy', 'true');
    try { const res = await this.opts.source(q, this.path.at(-1)); if (mark === this.mark) { this.remote = flat(res); this.render(); } } finally { if (mark === this.mark) this.list.removeAttribute('aria-busy'); }
  }
  render() {
    const q = this.input.value.trim(), all = [...this.level, ...(this.remote || [])], groups = new Map();
    // Tanpa kata kunci urutan asli dipertahankan; dengan kata kunci grup terkuat naik ke atas.
    for (const x of all) {
      if (x.hidden && !q) continue;
      const m = fuzzy(q, x.text), k = q ? Math.max(m.score, extra(q, x)) : 1;
      if (q && k < 1) continue;
      if (!groups.has(x.group)) groups.set(x.group, []);
      groups.get(x.group).push({ x, k, hits: q ? m.hits : null });
    }
    let sets = [...groups];
    if (q) { sets.forEach((g) => g[1].sort((a, b) => b.k - a.k)); sets.sort((a, b) => b[1][0].k - a[1][0].k); }
    let left = this.opts.limit;
    const out = sets.map(([name, rows]) => {
      const gid = uid('cg'), cut = rows.slice(0, left); left -= cut.length;
      return cut.length ? h('div', { role: 'group', 'aria-labelledby': name ? gid : null }, name && h('div.rt-command__group', { id: gid }, name), cut.map((r) => this.item(r))) : null;
    }).filter(Boolean);
    const found = out.length > 0; // daftar tanpa pilihan bukan listbox lagi, jadi pembaca layar dikabari lewat announce()
    this.list.setAttribute('role', found ? 'listbox' : 'group'); this.input.setAttribute('aria-expanded', String(found)); this.input.removeAttribute('aria-activedescendant'); if (!found && q) announce(t('cmdNone', q));
    if (!found) out.push(h('div.rt-command__none', null, h('i.rt-face', { 'data-rt': 'face', 'data-mood': 'mikir', 'data-shape': 'awan' }), h('b', null, t('cmdNone', q)), t('cmdHint')));
    this.list.replaceChildren(...out);
    this.crumbs.replaceChildren(...this.path.map((p) => h('button.rt-command__crumb', { type: 'button', tabindex: '-1', 'aria-label': `${t('back')}: ${p.text}`, onClick: () => { this.back(); this.input.focus(); } }, p.text)));
    this.crumbs.hidden = !this.path.length;
    this.input.placeholder = this.path.at(-1)?.placeholder || this.opts.placeholder || t('search');
    this.active = null; this.activate(step(this.rows, null, 1));
  }
  item({ x, hits }) {
    const el = h(`${x.href ? 'a' : 'div'}.rt-command__item${x.tone ? `.rt-tone-${x.tone}` : ''}`, { role: 'option', id: uid('ci'), tabindex: '-1', href: x.href || null, 'aria-selected': 'false' },
      x.icon ? icon(x.icon) : null, h('span.rt-command__text', null, highlight(x.text, hits), x.note && h('small', null, x.note)),
      x.keys && h('span.rt-keys', null, x.keys.split(/\s+/).map((k) => h('kbd.rt-kbd', null, keyLabel(k)))), x.items && icon('caret-right'));
    el.rtItem = x;
    return el;
  }
  get rows() { return [...this.list.querySelectorAll('.rt-command__item')]; }
  activate(x, scroll = true) {
    if (x === this.active) return;
    this.active?.setAttribute('aria-selected', 'false');
    this.active = x;
    if (!x) return this.input.removeAttribute('aria-activedescendant');
    x.setAttribute('aria-selected', 'true'); this.input.setAttribute('aria-activedescendant', x.id);
    if (scroll) { if (x === this.rows[0]) this.list.scrollTop = 0; else x.scrollIntoView({ block: 'nearest' }); }
    this.emit('highlight', { item: x.rtItem });
  }
  keys(e) {
    const go = (x) => { e.preventDefault(); this.activate(x); };
    if (e.key === 'ArrowDown') go(step(this.rows, this.active, 1)); else if (e.key === 'ArrowUp') go(step(this.rows, this.active, -1));
    else if (e.key === 'PageDown') go(step(this.rows, this.active, 6, false)); else if (e.key === 'PageUp') go(step(this.rows, this.active, -6, false));
    else if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); if (this.active) this.run(this.active.rtItem, e); } else if (e.key === 'Backspace' && !this.input.value && this.path.length) { e.preventDefault(); this.back(); }
  }
  run(x, e) {
    if (x.items) { this.path.push({ ...x, items: flat(x.items) }); this.input.value = ''; this.render(); this.input.focus(); return; }
    if (!this.emit('select', { item: x, value: x.value ?? x.text }, true)) return;
    if (!x.keep) close(this.el);
    x.run?.(x);
    if (x.href) { if (e && (e.ctrlKey || e.metaKey)) window.open(x.href, '_blank', 'noopener'); else location.assign(x.href); }
  }
});
