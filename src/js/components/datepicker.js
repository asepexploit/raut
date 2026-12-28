// Raut · kalender mini + date picker (tunggal dan rentang)
import { Component, register, h, icon, $, emit, isRTL } from '../core/core.js';
import { track } from '../core/position.js';
import { t, fmtDate } from '../core/i18n.js';
import { day, today, add, addMonths, same, diff, iso, fromISO, monthGrid, weeks, weekdays, parseInput, weekStart } from '../core/date.js';

/** Panel kalender: dipakai date picker, dan berdiri sendiri lewat data-rt="minical" */
export class MiniCal extends Component {
  static defaults = { value: '', range: false, min: '', max: '', months: 1, disabled: '', name: '' };
  constructor(el, o) {
    super(el, o);
    const p = this.opts;
    this.min = fromISO(p.min); this.max = fromISO(p.max);
    [this.from, this.to] = String(p.value || '').split(/\s*(?:\/|,|–)\s*/).map(fromISO);
    if (!p.range) this.to = null;
    this.off = typeof p.disabled === 'function' ? p.disabled : p.disabled === 'weekend' ? (d) => d.getDay() % 6 === 0 : p.disabled ? (d) => String(p.disabled).split(',').includes(iso(d)) : () => false;
    this.focusDay = this.from || today();
    if (this.min && this.focusDay < this.min) this.focusDay = this.min;
    this.month = day(this.focusDay.getFullYear(), this.focusDay.getMonth(), 1);
    this.mode = 'days';
    if (p.name) { this.hidden = h('input', { type: 'hidden', name: p.name, value: this.iso }); el.after(this.hidden); this.own(() => this.hidden.remove()); }
    this.on(el, 'click', (e) => this.click(e));
    this.on(el, 'keydown', (e) => this.keys(e));
    this.on(el, 'pointerover', (e) => { const b = e.target.closest('.rt-cal__day'); if (p.range && this.from && !this.to && b && !b.disabled) { this.hover = fromISO(b.dataset.d); this.marks(); } });
    this.render();
  }
  get value() { return this.opts.range ? [this.from || null, this.to || null] : this.from || null; }
  set value(v) { [this.from, this.to] = [].concat(v).map(fromISO); if (this.from) { this.focusDay = this.from; this.month = day(this.from.getFullYear(), this.from.getMonth(), 1); } this.render(); }
  get iso() { return this.opts.range ? [this.from, this.to].filter(Boolean).map(iso).join('/') : iso(this.from); }
  blocked(d) { return (this.min && d < this.min) || (this.max && d > this.max) || this.off(d); }

  render() {
    const n = this.opts.months, m = +this.month; this.move = this.shown && m !== this.shown ? (m > this.shown ? 'next' : 'prev') : ''; this.shown = m; // arah geser saat ganti bulan
    if (this.mode !== 'days') return this.el.replaceChildren(this.picker());
    const months = Array.from({ length: n }, (_, i) => this.panel(addMonths(this.month, i), i, n));
    this.el.replaceChildren(...months);
    this.marks();
  }
  panel(m, i, n) {
    const nav = (dir, label, ic, hide) => h('button.rt-cal__nav', { type: 'button', 'aria-label': label, dataset: { nav: dir, ...(hide ? { hide: '' } : {}) } }, icon(ic));
    const title = `${fmtDate(m, { month: 'long' })} ${m.getFullYear()}`;
    const short = weekdays('short'), long = weekdays('long');
    return h('div.rt-cal', { role: 'group', 'aria-label': title },
      h('div.rt-cal__head', null, nav(-1, t('prevMonth'), 'caret-left', i > 0),
        h('div.rt-cal__title', null, h('button', { type: 'button', dataset: { mode: 'months' }, 'aria-label': `${t('pickMonth')}: ${fmtDate(m, { month: 'long' })}` }, fmtDate(m, { month: 'long' })), h('button', { type: 'button', dataset: { mode: 'years' }, 'aria-label': `${t('pickYear')}: ${m.getFullYear()}` }, String(m.getFullYear()))),
        nav(1, t('nextMonth'), 'caret-right', i < n - 1)),
      h('div.rt-cal__grid', { role: 'grid', 'aria-label': title, dataset: this.move ? { move: this.move } : {} },
        h('div.rt-cal__row', { role: 'row' }, short.map((w, k) => h('span.rt-cal__dow', { role: 'columnheader', 'aria-label': long[k] }, w.slice(0, 3)))),
        weeks(monthGrid(m)).map((w) => (n > 1 && w.every((d) => d.getMonth() !== m.getMonth()) ? h('div.rt-cal__row', { 'aria-hidden': 'true' }, h('span')) : h('div.rt-cal__row', { role: 'row' }, w.map((d) => {
          const out = d.getMonth() !== m.getMonth();
          if (out && n > 1) return h('span', { 'aria-hidden': 'true' });
          return h('button.rt-cal__day', { type: 'button', role: 'gridcell', tabindex: '-1', disabled: !!this.blocked(d), dataset: { d: iso(d), ...(out ? { out: '' } : {}), ...(same(d, today()) ? { today: '' } : {}) }, 'aria-label': fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), 'aria-current': same(d, today()) ? 'date' : null }, String(d.getDate()));
        }))))));
  }
  marks() {
    const { from } = this, to = this.to || (this.opts.range && from ? this.hover : null);
    const [a, b] = to && to < from ? [to, from] : [from, to];
    let tabbed = false;
    for (const el of this.el.querySelectorAll('.rt-cal__day')) {
      const d = fromISO(el.dataset.d), out = el.dataset.out !== undefined;
      const isEnd = !out && (same(d, from) || same(d, this.to));
      el.setAttribute('aria-selected', isEnd);
      const span = !out && a && b && !same(a, b);
      el.toggleAttribute('data-in', !!(span && d >= a && d <= b)); el.toggleAttribute('data-from', !!(span && same(d, a))); el.toggleAttribute('data-to', !!(span && same(d, b)));
      const f = !out && same(d, this.focusDay); el.tabIndex = f ? 0 : -1; tabbed ||= f;
    }
    if (!tabbed) { const f = this.el.querySelector('.rt-cal__day:not([data-out], :disabled)'); if (f) f.tabIndex = 0; }
  }
  picker() {
    const years = this.mode === 'years', y = this.month.getFullYear(), base = y - 5; // tahun sekarang di tengah, jadi depan dan belakang sama-sama terlihat
    const btns = Array.from({ length: 12 }, (_, i) => (years
      ? h('button', { type: 'button', dataset: { year: base + i }, 'aria-pressed': String(base + i === y) }, String(base + i))
      : h('button', { type: 'button', dataset: { month: i }, 'aria-pressed': String(i === this.month.getMonth()) }, fmtDate(day(2024, i, 1), { month: 'short' }))));
    return h('div.rt-cal', null, h('div.rt-cal__head', null, h('button.rt-cal__nav', { type: 'button', 'aria-label': t('prev'), dataset: { page: -1 } }, icon('caret-left')), h('div.rt-cal__title', null, h('span', null, years ? `${base}–${base + 11}` : String(y))), h('button.rt-cal__nav', { type: 'button', 'aria-label': t('next'), dataset: { page: 1 } }, icon('caret-right'))), h('div.rt-cal__pick', null, btns));
  }
  click(e) {
    const b = e.target.closest('button'); if (!b) return;
    const { nav, mode, month, year, page, d } = b.dataset;
    e.stopPropagation();
    if (nav) { this.month = addMonths(this.month, +nav); this.focusDay = addMonths(this.focusDay, +nav); this.render(); this.el.querySelector(`[data-nav="${nav}"]:not([data-hide])`)?.focus(); }
    else if (mode) { this.mode = mode; this.render(); this.el.querySelector('[aria-pressed="true"]')?.focus(); }
    else if (page) { this.month = day(this.month.getFullYear() + page * (this.mode === 'years' ? 12 : 1), this.month.getMonth(), 1); this.render(); this.el.querySelector(`[data-page="${page}"]`)?.focus(); }
    else if (year) { this.month = day(+year, this.month.getMonth(), 1); this.mode = 'months'; this.render(); this.el.querySelector('[aria-pressed="true"]')?.focus(); }
    else if (month) { this.month = day(this.month.getFullYear(), +month, 1); this.focusDay = this.month; this.mode = 'days'; this.render(); this.focus(); }
    else if (d) this.select(fromISO(d));
  }
  select(d) {
    if (this.blocked(d)) return;
    if (this.opts.range) { if (!this.from || this.to) { this.from = d; this.to = null; this.hover = null; } else if (d < this.from) { this.to = this.from; this.from = d; } else this.to = d; } else this.from = d;
    this.focusDay = d;
    const last = addMonths(this.month, this.opts.months);
    if (d < this.month || d >= last) { this.month = day(d.getFullYear(), d.getMonth(), 1); this.render(); } else this.marks();
    this.focus();
    if (this.hidden) this.hidden.value = this.iso;
    this.emit('change', { value: this.value, iso: this.iso, complete: !this.opts.range || !!this.to });
  }
  focus() { this.el.querySelector(`.rt-cal__day[data-d="${iso(this.focusDay)}"]:not([data-out])`)?.focus({ preventScroll: true }); }
  keys(e) {
    if (!e.target.closest('.rt-cal__day')) return;
    const f = this.focusDay, dir = isRTL(this.el) ? -1 : 1, dow = (f.getDay() - weekStart() + 7) % 7;
    const to = { ArrowLeft: () => add(f, -dir), ArrowRight: () => add(f, dir), ArrowUp: () => add(f, -7), ArrowDown: () => add(f, 7), Home: () => add(f, -dow), End: () => add(f, 6 - dow), PageUp: () => addMonths(f, e.shiftKey ? -12 : -1), PageDown: () => addMonths(f, e.shiftKey ? 12 : 1) }[e.key];
    if (!to) return;
    e.preventDefault(); e.stopPropagation();
    this.focusDay = to();
    const last = addMonths(this.month, this.opts.months);
    if (this.focusDay < this.month || this.focusDay >= last) { this.month = day(this.focusDay.getFullYear(), this.focusDay.getMonth(), 1); this.render(); } else this.marks();
    if (this.opts.range && this.from && !this.to) { this.hover = this.focusDay; this.marks(); }
    this.focus();
  }
}
register('minical', MiniCal);

/** <input data-rt="datepicker" name="tanggal" [data-range] [data-presets]> */
register('datepicker', class extends Component {
  static defaults = { value: '', range: false, min: '', max: '', disabled: '', presets: false, placement: 'bottom-start', months: 0 };
  constructor(el, o) {
    super(el, o);
    const p = this.opts, name = el.name;
    this.hidden = h('input', { type: 'hidden', name: name || null, value: p.value || el.value || '' });
    el.removeAttribute('name'); el.setAttribute('autocomplete', 'off'); el.type = 'text';
    this.own(() => { if (name) el.name = name; });
    let field = el.closest('.rt-input');
    if (field === el || !field) { field = h('div.rt-input'); el.before(field); el.classList.remove('rt-input'); field.append(el); }
    this.field = field;
    this.btn = h('button.rt-input__btn', { type: 'button', 'aria-label': t('openCalendar'), 'aria-haspopup': 'dialog', 'aria-expanded': 'false' }, icon('calendar-blank'));
    field.append(this.btn, this.hidden);
    if (!el.placeholder) el.placeholder = p.range ? `${t('from')} – ${t('to')}` : fmtDate(day(new Date().getFullYear(), 11, 24));
    this.body = h('div.rt-datepop__months');
    this.note = h('span'); 
    const foot = h('div.rt-datepop__foot', null, this.note, h('span.rt-row', { style: { '--gap': '4px' } }, h('button.rt-btn.rt-btn--ghost.rt-btn--xs', { type: 'button', onClick: () => { this.set(null); this.close(); } }, t('clear')), p.range ? h('button.rt-btn.rt-btn--solid.rt-btn--xs', { type: 'button', onClick: () => this.close() }, t('apply')) : h('button.rt-btn.rt-btn--soft.rt-btn--xs', { type: 'button', onClick: () => { this.set(today()); this.close(); } }, t('today'))));
    this.pop = h('div.rt-pop.rt-datepop', { popover: 'manual', role: 'dialog', 'aria-label': t('openCalendar'), dataset: { rtManaged: '' } }, p.presets && this.presets(), h('div.rt-datepop__main', null, this.body, foot));
    field.after(this.pop);
    this.own(() => { this.pop.remove(); this.btn.remove(); this.hidden.remove(); });
    this.cal = new MiniCal(this.body, { value: this.hidden.value, range: p.range, min: p.min, max: p.max, disabled: p.disabled, months: p.months || (p.range ? 2 : 1) });
    this.own(() => this.cal.destroy());
    this.on(this.body, 'rt:change', (e) => { e.stopPropagation(); this.commit(); if (e.detail.complete && !p.range) setTimeout(() => this.close(), 90); });
    this.on(this.btn, 'click', () => { if (this.isOpen) this.close(); else { this.open(); this.cal.focus(); } });
    this.on(el, 'click', () => this.open());
    this.on(el, 'keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); this.open(); this.cal.focus(); } if (e.key === 'Enter' && this.isOpen) { e.preventDefault(); this.read(); this.close(); } });
    this.on(el, 'change', () => this.read());
    this.on(this.pop, 'keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); this.close(); } });
    this.on(el, 'keydown', (e) => { if (e.key === 'Escape' && this.isOpen) { e.preventDefault(); e.stopPropagation(); this.close(); } });
    this.on(document, 'pointerdown', (e) => { if (this.isOpen && !this.pop.contains(e.target) && !field.contains(e.target)) this.close(false); }, { capture: true });
    this.on(document, 'focusin', (e) => { if (this.isOpen && !this.pop.contains(e.target) && !field.contains(e.target)) this.close(false); });
    this.paint();
  }
  presets() {
    const n = today(), y = n.getFullYear(), m = n.getMonth(), id = !/^en/.test(document.documentElement.lang);
    const list = Array.isArray(this.opts.presets) ? this.opts.presets : this.opts.range
      ? [[id ? 'Hari ini' : 'Today', n, n], [id ? '7 hari terakhir' : 'Last 7 days', add(n, -6), n], [id ? '30 hari terakhir' : 'Last 30 days', add(n, -29), n], [id ? '90 hari terakhir' : 'Last 90 days', add(n, -89), n], [id ? 'Bulan ini' : 'This month', day(y, m, 1), day(y, m + 1, 0)], [id ? 'Bulan lalu' : 'Last month', day(y, m - 1, 1), day(y, m, 0)]]
      : [[id ? 'Hari ini' : 'Today', n], [id ? 'Besok' : 'Tomorrow', add(n, 1)], [id ? 'Minggu depan' : 'Next week', add(n, 7)], [id ? 'Bulan depan' : 'Next month', addMonths(n, 1)]];
    return (this.pre = h('div.rt-datepop__presets', null, list.map(([label, a, b]) => { const x = h('button', { type: 'button', 'aria-pressed': 'false', onClick: () => { this.set(b ? [a, b] : a); if (!this.opts.range) this.close(); } }, label); x.rtRange = [fromISO(a), b ? fromISO(b) : null]; return x; })));
  }
  get isOpen() { return this.pop.matches(':popover-open'); }
  get value() { return this.cal.value; }
  set value(v) { this.set(v); }
  set(v) { if (v == null) { this.cal.from = this.cal.to = null; this.cal.render(); } else this.cal.value = v; this.commit(); }
  commit() { this.hidden.value = this.cal.iso; this.paint(); this.el.dispatchEvent(new Event('input', { bubbles: true })); emit(this.el, 'change', { value: this.cal.value, iso: this.cal.iso }); }
  read() {
    const parts = this.el.value.split(/\s+[–-]\s+/).map(parseInput);
    if (!this.el.value.trim()) return this.set(null);
    if (parts.every(Boolean) && !parts.some((d) => this.cal.blocked(d)) && (!this.opts.range || parts.length === 2)) this.set(this.opts.range ? parts.sort((a, b) => a - b) : parts[0]); else this.paint();
  }
  paint() {
    const { from, to } = this.cal, f = (d) => fmtDate(d);
    this.el.value = from ? (this.opts.range ? (to ? `${f(from)} – ${f(to)}` : `${f(from)} – …`) : f(from)) : '';
    this.note.textContent = this.opts.range ? (from && to ? t('days', diff(from, to) + 1) : '') : from ? fmtDate(from, { weekday: 'long' }) : '';
    if (this.pre) for (const b of this.pre.children) b.setAttribute('aria-pressed', same(b.rtRange[0], from) && (!b.rtRange[1] || same(b.rtRange[1], to)));
  }
  open() { if (this.isOpen || this.el.disabled || this.el.readOnly) return; this.pop.showPopover(); this.stop = track(this.field, this.pop, { spec: this.opts.placement }); this.btn.setAttribute('aria-expanded', 'true'); emit(this.el, 'open'); }
  close(refocus = true) { if (!this.isOpen) return; this.stop?.(); if (refocus && this.pop.contains(document.activeElement)) this.btn.focus({ preventScroll: true }); this.pop.hidePopover(); this.btn.setAttribute('aria-expanded', 'false'); emit(this.el, 'close'); }
});
