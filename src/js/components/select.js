// Raut · select, combobox, dan multi-select di atas <select> asli
import { Component, register, h, icon, uid, $, $$, emit, debounce, announce } from '../core/core.js';
import { track } from '../core/position.js';
import { step, typeahead, fuzzy, highlight, enabled } from '../core/list.js';
import { t } from '../core/i18n.js';

register('select', class extends Component {
  static defaults = { placeholder: '', search: null, creatable: false, max: 0, clearable: false, selectAll: false, size: '' };
  constructor(el, o) {
    super(el, o);
    this.multi = el.multiple;
    const n = el.options.length;
    this.searchable = this.opts.search === null ? this.opts.creatable || n > 9 : this.opts.search !== 'false' && this.opts.search !== false;
    const id = uid('select');
    const label = el.labels?.[0];
    if (label) label.id ||= `${id}-l`;
    this.value$ = h('span.rt-select__value', { id: `${id}-v` });
    this.btn = h(`div.rt-input.rt-select__btn${this.multi ? '.rt-select__btn--multi' : ''}${this.opts.size ? `.rt-input--${this.opts.size}` : ''}`, {
      role: 'combobox', tabindex: el.disabled ? '-1' : '0', 'aria-haspopup': 'listbox', 'aria-expanded': 'false', 'aria-controls': `${id}-list`, 'aria-disabled': el.disabled ? 'true' : null,
      'aria-labelledby': label ? `${label.id} ${id}-v` : null, 'aria-label': label ? null : el.getAttribute('aria-label'),
    }, this.value$, icon('caret-up-down'));
    if (this.opts.clearable && !this.multi) { this.x = h('button.rt-input__btn', { type: 'button', tabindex: '-1', 'aria-label': t('clear'), onClick: () => { this.reset(); this.btn.focus({ preventScroll: true }); } }, icon('x')); this.value$.after(this.x); }
    this.list = h('div.rt-select__list', { role: 'listbox', id: `${id}-list`, tabindex: '-1', 'aria-multiselectable': this.multi ? 'true' : null, 'aria-labelledby': label?.id });
    this.input = !this.searchable ? null : h('input', { type: 'text', role: 'combobox', autocomplete: 'off', spellcheck: 'false', placeholder: t('search'), 'aria-label': t('search'), 'aria-controls': `${id}-list`, 'aria-expanded': 'true', 'aria-autocomplete': 'list' });
    this.foot = this.multi && h('div.rt-select__foot', null, this.info = h('span'), h('span.rt-row', { style: { '--gap': '2px' } }, this.opts.selectAll && h('button.rt-btn.rt-btn--ghost.rt-btn--xs', { type: 'button', onClick: () => this.all(true) }, t('selectAll')), this.wipe = h('button.rt-btn.rt-btn--ghost.rt-btn--xs', { type: 'button', onClick: () => this.all(false) }, t('clear'))));
    this.pop = h(`div.rt-pop.rt-select__pop${this.multi ? '.rt-select__pop--multi' : ''}`, { popover: 'manual', dataset: { rtManaged: '' } }, this.input && h('div.rt-select__search', null, icon('magnifying-glass'), this.input), this.list, this.foot);

    this.wrap = h('div.rt-select');
    el.before(this.wrap);
    this.wrap.append(el, this.btn, this.pop);
    this.cls = el.className; this.tab = el.getAttribute('tabindex');
    el.className = ''; el.dataset.rtNative = ''; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
    this.own(() => { this.stop?.(); this.wrap.before(el); this.wrap.remove(); el.className = this.cls; delete el.dataset.rtNative; el.removeAttribute('aria-hidden'); if (this.tab === null) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', this.tab); });

    const seek = typeahead();
    this.on(this.btn, 'pointerdown', (e) => { if (e.button === 0 && !e.target.closest('button')) e.preventDefault(); });
    this.on(this.btn, 'click', (e) => { if (e.target.closest('.rt-tag__x, .rt-input__btn') || el.disabled) return; this.btn.focus({ preventScroll: true }); this.toggle(); });
    if (label) this.on(label, 'click', (e) => { e.preventDefault(); this.btn.focus(); });
    this.on(el, 'focus', () => this.btn.focus());
    this.on(this.btn, 'keydown', (e) => {
      if (el.disabled || e.target.closest('.rt-tag__x')) return;
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); if (!this.isOpen) return this.open(); }
      if (this.isOpen) return this.keys(e);
      if (e.key === 'Backspace' && this.multi && this.selected.length) { const last = this.selected.at(-1); const chip = $$('.rt-tag', this.btn).at(-1); if (chip?.dataset.doomed !== undefined) this.pick(last, false); else if (chip) chip.dataset.doomed = ''; return; }
      if (this.x && (e.key === 'Backspace' || e.key === 'Delete')) { e.preventDefault(); return this.reset(); }
      if (!this.multi && !e.ctrlKey && !e.metaKey && !e.altKey) { const opts = [...el.options].filter((x) => !x.disabled && x.value !== ''); const hit = seek(e.key, opts, el.selectedOptions[0], (x) => x.text); if (hit) { el.value = hit.value; this.changed(); } }
    });
    this.on(this.btn, 'focusout', () => $$('[data-doomed]', this.btn).forEach((c) => delete c.dataset.doomed));
    if (this.input) { this.on(this.input, 'input', () => this.render(this.input.value)); this.on(this.input, 'keydown', (e) => this.keys(e)); }
    this.on(this.list, 'pointermove', (e) => { const x = e.target.closest('.rt-select__opt'); if (x && enabled(x)) this.activate(x, false); });
    this.on(this.list, 'click', (e) => { const x = e.target.closest('.rt-select__opt'); if (x && enabled(x)) this.commit(x); });
    this.on(this.pop, 'pointerdown', (e) => { if (e.target !== this.input) e.preventDefault(); });
    this.on(document, 'pointerdown', (e) => { if (this.isOpen && !this.wrap.contains(e.target)) this.close(false); }, { capture: true });
    this.on(this.wrap, 'focusout', (e) => { if (this.isOpen && e.relatedTarget && !this.wrap.contains(e.relatedTarget)) this.close(false); });
    this.on(el, 'change', () => { if (!this._own) this.sync(); });
    if (el.form) this.on(el.form, 'reset', () => setTimeout(() => this.sync()));
    const mo = new MutationObserver(debounce(() => { this.sync(); if (this.isOpen) this.render(this.input?.value || ''); }, 0));
    mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled', 'aria-invalid', 'selected'] });
    this.own(() => mo.disconnect());
    this.sync();
  }
  get isOpen() { return this.pop.matches(':popover-open'); }
  get selected() { return [...this.el.selectedOptions].filter((o) => o.value !== '' || this.multi); }
  get value() { return this.multi ? this.selected.map((o) => o.value) : this.el.value; }
  set value(v) { const set = new Set([].concat(v).map(String)); for (const o of this.el.options) o.selected = set.has(o.value); this.sync(); }

  sync() {
    const { el } = this, sel = this.selected;
    const hint = this.opts.placeholder || (el.options[0]?.value === '' ? el.options[0].text : '') || t('choose');
    const inv = el.getAttribute('aria-invalid');
    if (inv) this.btn.setAttribute('aria-invalid', inv); else this.btn.removeAttribute('aria-invalid');
    this.btn.setAttribute('aria-disabled', el.disabled); this.btn.tabIndex = el.disabled ? -1 : 0;
    if (this.multi) {
      const old = new Map($$('.rt-tag', this.btn).map((c) => [c.dataset.value, c]));
      this.value$.toggleAttribute('data-empty', true); this.value$.textContent = sel.length ? '' : hint; this.value$.hidden = sel.length > 0;
      for (const [v, c] of old) if (!sel.some((o) => o.value === v)) c.remove();
      for (const o of sel) if (!old.has(o.value)) this.value$.before(h('span.rt-tag', { dataset: { value: o.value } }, h('span.rt-truncate', null, o.text), h('button.rt-tag__x', { type: 'button', tabindex: '-1', 'aria-label': t('remove', o.text), onClick: () => { this.pick(o, false); this.btn.focus(); } }, icon('x'))));
      this.btn.setAttribute('aria-label', `${this.el.labels?.[0]?.textContent || ''} ${t('selected', sel.length)}`.trim());
      this.info.textContent = this.opts.max ? `${sel.length}/${this.opts.max}` : t('selected', sel.length); this.wipe.disabled = !sel.length;
    } else {
      const o = sel[0];
      if (this.x) this.x.hidden = !o || el.disabled;
      this.value$.toggleAttribute('data-empty', !o);
      this.value$.replaceChildren(...(o ? [o.dataset.icon && icon(o.dataset.icon), h('span.rt-truncate', null, o.text)].filter(Boolean) : [hint]));
    }
    if (this.isOpen) $$('.rt-select__opt', this.list).forEach((x) => { if (x.rtOption) x.setAttribute('aria-selected', x.rtOption.selected); });
  }
  render(q = '') {
    const { el } = this, out = [];
    let n = 0, exact = false;
    const one = (o) => {
      if (o.value === '' && !this.multi) return null;
      const m = fuzzy(q, o.text);
      if (q && !m.score) return null;
      if (o.text.toLowerCase() === q.trim().toLowerCase()) exact = true;
      n++;
      const x = h('div.rt-select__opt', { role: 'option', id: uid('opt'), 'aria-selected': String(o.selected), 'aria-disabled': o.disabled || o.parentElement.disabled ? 'true' : null }, o.dataset.icon && icon(o.dataset.icon), h('span', null, highlight(o.text, q ? m.hits : null), o.dataset.note && h('small', null, o.dataset.note)));
      x.rtOption = o; x.rtScore = m.score;
      return x;
    };
    for (const c of el.children) {
      if (c.tagName === 'OPTGROUP') { const kids = [...c.children].map(one).filter(Boolean); if (kids.length) { const gid = uid('grp'); out.push(h('div', { role: 'group', 'aria-labelledby': gid }, h('div.rt-select__group', { id: gid }, c.label), kids)); } } else { const x = one(c); if (x) out.push(x); }
    }
    if (q && !el.querySelector('optgroup')) out.sort((a, b) => (b.rtScore || 0) - (a.rtScore || 0));
    if (this.opts.creatable && q.trim() && !exact) { const x = h('div.rt-select__opt', { role: 'option', id: uid('opt'), 'aria-selected': 'false' }, icon('plus'), h('span', null, t('create', q.trim()))); x.rtNew = q.trim(); out.push(x); n++; }
    this.list.setAttribute('role', n ? 'listbox' : 'group'); if (!n) { const text = q ? t('noneFor', q) : t('none'); out.push(h('div.rt-select__none', null, text)); if (q) announce(text); }
    this.list.replaceChildren(...out);
    const items = this.options;
    this.activate((!q && items.find((x) => x.rtOption?.selected)) || step(items, null, 1), true);
  }
  get options() { return $$('.rt-select__opt', this.list); }
  activate(x, scroll = true) {
    if (this.active === x) return;
    if (this.active) delete this.active.dataset.active;
    this.active = x;
    const host = this.input || this.btn;
    if (!x) return host.removeAttribute('aria-activedescendant');
    x.dataset.active = ''; host.setAttribute('aria-activedescendant', x.id);
    if (scroll) x.scrollIntoView({ block: 'nearest' });
  }
  open() {
    if (this.isOpen || this.el.disabled || !this.emit('beforeopen', null, true)) return;
    if (this.input) this.input.value = '';
    this.active = null;
    this.pop.showPopover();
    this.render();
    this.stop = track(this.btn, this.pop, { spec: 'bottom-start', offset: 6, match: true });
    this.active?.scrollIntoView({ block: 'nearest' });
    this.btn.setAttribute('aria-expanded', 'true');
    this.input?.focus({ preventScroll: true });
    emit(this.el, 'open');
  }
  close(refocus = true) {
    if (!this.isOpen) return;
    this.stop?.(); this.stop = null;
    if (refocus) this.btn.focus({ preventScroll: true });
    this.pop.hidePopover();
    this.btn.setAttribute('aria-expanded', 'false'); this.btn.removeAttribute('aria-activedescendant');
    emit(this.el, 'close');
  }
  toggle() { if (this.isOpen) this.close(); else this.open(); }
  keys(e) {
    const items = this.options, k = e.key;
    const go = (x) => { e.preventDefault(); this.activate(x); };
    if (k === 'ArrowDown') go(step(items, this.active, 1)); else if (k === 'ArrowUp') go(step(items, this.active, -1));
    else if (k === 'PageDown') go(step(items, this.active, 8, false)); else if (k === 'PageUp') go(step(items, this.active, -8, false));
    else if ((k === 'Home' || k === 'End') && !(this.input && this.input.value)) go(step(items, null, k === 'Home' ? 1 : -1));
    else if (k === 'Enter' || (k === ' ' && !this.input)) { e.preventDefault(); if (this.active) this.commit(this.active); }
    else if (k === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); } else if (k === 'Tab') this.close(!!this.input);
    else if (k === 'Backspace' && this.input && !this.input.value && this.multi && this.selected.length) this.pick(this.selected.at(-1), false);
    else if (!this.input && k.length === 1) { this._seek ||= typeahead(); const hit = this._seek(k, items, this.active); if (hit) go(hit); }
  }
  commit(x) {
    let o = x.rtOption;
    if (x.rtNew) { o = new Option(x.rtNew, x.rtNew); if (!this.emit('create', { option: o, value: x.rtNew }, true)) return; this.el.append(o); }
    if (this.multi) { this.pick(o, !o.selected); if (this.input?.value) { this.input.value = ''; this.render(); } } else { this.pick(o, true); this.close(); }
  }
  pick(o, on) {
    if (this.multi && on && this.opts.max && this.selected.length >= this.opts.max) { this.info.textContent = t('max', this.opts.max); this.info.animate?.([{ translate: '0' }, { translate: '-3px' }, { translate: '3px' }, { translate: '0' }], 180); return; }
    o.selected = on; this.changed();
  }
  /** Kosongkan pilihan tunggal */
  reset() { const blank = [...this.el.options].findIndex((o) => o.value === ''); this.el.selectedIndex = blank; this.changed(); }
  all(on) { for (const o of this.el.options) if (!o.disabled && (!on || !this.opts.max || this.selected.length < this.opts.max)) o.selected = on; this.changed(); }
  changed() { this._own = true; this.el.dispatchEvent(new Event('input', { bubbles: true })); this.el.dispatchEvent(new Event('change', { bubbles: true })); this._own = false; this.sync(); }
});
