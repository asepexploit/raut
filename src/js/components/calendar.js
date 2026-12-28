// Raut · kalender acara: tambah, hapus, seret ke hari lain, navigasi papan ketik
import { Component, register, h, icon, $, $$, uid, isRTL } from '../core/core.js';
import { t, fmtDate, compare } from '../core/i18n.js';
import { day, today, add, addMonths, same, iso, fromISO, monthGrid, weeks, weekdays, weekStart } from '../core/date.js';
import { open, close } from './overlay.js';
import { toast } from './toast.js';

const COLORS = ['--rt-s1', '--rt-s2', '--rt-s3', '--rt-s5', '--rt-s7'];

/** Raut.create('calendar', el, { events: [{ id, date, time, title, color }] }) atau <script type="application/json"> */
register('calendar', class extends Component {
  static defaults = { date: '', events: null, maxPerDay: 3, editable: true, heading: 3 };
  constructor(el, o) {
    super(el, o);
    const json = $('script[type="application/json"]', el);
    this.events = (this.opts.events || (json ? JSON.parse(json.textContent) : [])).map((x) => ({ id: uid('ev'), ...x, date: iso(fromISO(x.date)) }));
    this.sel = fromISO(this.opts.date) || today();
    this.month = day(this.sel.getFullYear(), this.sel.getMonth(), 1);
    el.classList.add('rt-calendar');
    this.level = Math.min(5, Math.max(1, +this.opts.heading || 3)); this.title = h(`h${this.level}.rt-calendar__title`, { 'aria-live': 'polite' });
    const nav = (ic, label, fn) => h('button.rt-btn.rt-btn--icon.rt-btn--sm', { type: 'button', 'aria-label': label, onClick: fn }, icon(ic));
    this.grid = h('div.rt-calendar__grid', { role: 'grid' });
    this.agenda = h('div.rt-calendar__agenda');
    this.pop = h('div.rt-pop.rt-popover', { popover: 'auto', role: 'dialog', 'aria-label': t('addEvent'), dataset: { placement: 'bottom-center' } });
    el.replaceChildren(h('div.rt-calendar__bar', null, this.title, h('span.rt-group', null, nav('caret-left', t('prevMonth'), () => this.go(-1)), h('button.rt-btn.rt-btn--sm', { type: 'button', onClick: () => { this.sel = today(); this.month = day(this.sel.getFullYear(), this.sel.getMonth(), 1); this.render(); } }, t('today')), nav('caret-right', t('nextMonth'), () => this.go(1))), this.opts.editable && h('button.rt-btn.rt-btn--solid.rt-btn--sm', { type: 'button', onClick: (e) => this.form(this.sel, e.currentTarget) }, icon('plus'), t('addEvent'))),
      h('div.rt-calendar__dow', { 'aria-hidden': 'true' }, weekdays('short').map((w) => h('span', null, w))), this.grid, this.agenda, this.pop);
    this.on(this.grid, 'click', (e) => this.click(e));
    this.on(this.grid, 'dblclick', (e) => { const c = e.target.closest('.rt-calendar__day'); if (c && !e.target.closest('.rt-event') && this.opts.editable) this.form(fromISO(c.dataset.d), c); });
    this.on(this.grid, 'keydown', (e) => this.keys(e));
    this.on(el, 'pointerdown', (e) => this.drag(e));
    this.on(this.agenda, 'click', (e) => { const b = e.target.closest('.rt-event'); if (b) this.detail(this.events.find((x) => x.id === b.dataset.id), b); });
    this.render();
  }
  eventsOn(d) { const k = iso(d); return this.events.filter((x) => x.date === k).sort((a, b) => compare(a.time || '', b.time || '')); }
  chip(ev) { return h('button.rt-event', { type: 'button', tabindex: '-1', dataset: { id: ev.id }, style: { '--c': ev.color?.startsWith('--') ? `var(${ev.color})` : ev.color || 'var(--rt-s1)' }, 'aria-label': `${ev.time ? `${ev.time} ` : ''}${ev.title}` }, ev.time && h('time', null, ev.time), ' ', h('span', null, ev.title)); }
  render() {
    this.title.replaceChildren(fmtDate(this.month, { month: 'long' }), ' ', h('span', null, String(this.month.getFullYear())));
    this.grid.setAttribute('aria-label', fmtDate(this.month, { month: 'long', year: 'numeric' }));
    let days = monthGrid(this.month);
    if (days[35].getMonth() !== this.month.getMonth()) days = days.slice(0, 35);
    this.grid.replaceChildren(...weeks(days).map((w) => h('div.rt-calendar__row', { role: 'row' }, w.map((d) => {
      const evs = this.eventsOn(d), max = this.opts.maxPerDay, shown = evs.length > max ? evs.slice(0, max - 1) : evs;
      return h('div.rt-calendar__day', { role: 'gridcell', tabindex: same(d, this.sel) ? '0' : '-1', 'aria-selected': String(same(d, this.sel)), dataset: { d: iso(d), ...(d.getMonth() !== this.month.getMonth() ? { out: '' } : {}), ...(same(d, today()) ? { today: '' } : {}) } },
        h('span.rt-calendar__num', { 'aria-hidden': 'true' }, String(d.getDate())), h('span.rt-sr', null, fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })), shown.map((x) => this.chip(x)), evs.length > max && h('button.rt-calendar__more', { type: 'button', tabindex: '-1' }, t('more', evs.length - shown.length)));
    }))));
    this.side();
  }
  side() { const evs = this.eventsOn(this.sel); this.agenda.replaceChildren(h(`h${this.level + 1}.rt-calendar__when`, null, fmtDate(this.sel, { weekday: 'long', day: 'numeric', month: 'long' })), ...(evs.length ? evs.map((x) => this.chip(x)) : [h('p.rt-small.rt-faint', null, t('noEvents'))])); $$('.rt-event', this.agenda).forEach((b) => (b.tabIndex = 0)); }
  select(d, focus) {
    this.sel = d;
    if (d.getMonth() !== this.month.getMonth() || d.getFullYear() !== this.month.getFullYear()) { this.month = day(d.getFullYear(), d.getMonth(), 1); this.render(); } else { for (const c of $$('.rt-calendar__day', this.grid)) { const on = c.dataset.d === iso(d); c.setAttribute('aria-selected', on); c.tabIndex = on ? 0 : -1; } this.side(); }
    if (focus) this.cell(d)?.focus();
    this.emit('select', { date: d, iso: iso(d), events: this.eventsOn(d) });
  }
  cell(d) { return $(`.rt-calendar__day[data-d="${iso(d)}"]`, this.grid); }
  go(n) { this.month = addMonths(this.month, n); this.sel = this.month; this.render(); this.emit('navigate', { month: this.month }); }
  click(e) {
    const chip = e.target.closest('.rt-event'), c = e.target.closest('.rt-calendar__day');
    if (this.dragged) { this.dragged = false; return; }
    if (chip && getComputedStyle(chip.firstElementChild || chip).display !== 'none') return this.detail(this.events.find((x) => x.id === chip.dataset.id), chip);
    if (e.target.closest('.rt-calendar__more')) return this.list(fromISO(c.dataset.d), c);
    if (c) this.select(fromISO(c.dataset.d));
  }
  keys(e) {
    if (!e.target.matches('.rt-calendar__day')) return;
    const r = isRTL(this.el) ? -1 : 1, dow = (this.sel.getDay() - weekStart() + 7) % 7;
    const to = { ArrowLeft: () => add(this.sel, -r), ArrowRight: () => add(this.sel, r), ArrowUp: () => add(this.sel, -7), ArrowDown: () => add(this.sel, 7), Home: () => add(this.sel, -dow), End: () => add(this.sel, 6 - dow), PageUp: () => addMonths(this.sel, -1), PageDown: () => addMonths(this.sel, 1) }[e.key];
    if (to) { e.preventDefault(); this.select(to(), true); } else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const n = this.eventsOn(this.sel).length; if (n) this.list(this.sel, e.target); else if (this.opts.editable) this.form(this.sel, e.target); }
  }
  show(anchor, ...kids) { if (this.pop.matches(':popover-open')) this.pop.hidePopover(); this.pop.replaceChildren(h('div.rt-calendar__pop', null, kids)); open(this.pop, { trigger: anchor }); }
  detail(ev, anchor) {
    if (!ev) return;
    this.show(anchor, h('div', null, h('p.rt-popover__title', null, ev.title), h('p.rt-small.rt-muted', null, [fmtDate(fromISO(ev.date), { weekday: 'long', day: 'numeric', month: 'long' }), ev.time].filter(Boolean).join(' · ')), ev.note && h('p.rt-small', { style: { 'margin-top': '6px' } }, ev.note)), // Padanan papan ketik untuk menyeret acara ke hari lain
      this.opts.editable && h('form.rt-row.rt-row--nowrap', { style: { '--gap': '6px' }, onSubmit: (e) => { e.preventDefault(); const to = e.target.elements.date.value; if (!to) return; close(this.pop); this.move(ev.id, to); this.cell(this.sel)?.focus(); } }, h('input.rt-input.rt-input--sm', { type: 'date', name: 'date', value: ev.date, required: true, 'aria-label': t('moveTo') }), h('button.rt-btn.rt-btn--sm', { type: 'submit' }, t('move'))),
      this.opts.editable && h('button.rt-btn.rt-btn--soft.rt-btn--sm.rt-tone-danger', { type: 'button', onClick: () => { close(this.pop); this.remove(ev.id); } }, icon('trash'), t('deleteEvent')));
  }
  list(d, anchor) { this.select(d); this.show(this.cell(d) || anchor, h('p.rt-popover__title', null, fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })), h('div.rt-stack', { style: { '--gap': '4px' } }, this.eventsOn(d).map((x) => { const b = this.chip(x); b.tabIndex = 0; b.onclick = () => this.detail(x, this.cell(d)); return b; }))); }
  form(d, anchor) {
    const id = uid('evf');
    this.show(anchor, h('form.rt-stack', { style: { '--gap': '11px' }, onSubmit: (e) => { e.preventDefault(); const f = new FormData(e.target), title = f.get('title').trim(); if (!title) return e.target.elements.title.focus(); close(this.pop); this.add({ title, time: f.get('time'), color: f.get('color'), date: iso(d) }); } },
      h('p.rt-popover__title', null, fmtDate(d, { weekday: 'long', day: 'numeric', month: 'long' })),
      h('div.rt-field', null, h('label.rt-label', { for: `${id}-n` }, t('eventName')), h('input.rt-input.rt-input--sm', { id: `${id}-n`, name: 'title', autofocus: true, autocomplete: 'off', maxlength: '60' })),
      h('div.rt-row.rt-row--between.rt-row--nowrap', null, h('div.rt-field', null, h('label.rt-label', { for: `${id}-t` }, t('eventTime')), h('input.rt-input.rt-input--sm', { id: `${id}-t`, name: 'time', type: 'time', value: '09:00' })), h('div.rt-swatches', { style: { 'align-self': 'flex-end', 'padding-bottom': '4px', gap: '6px' } }, COLORS.map((c, i) => h('label.rt-swatch', { style: { '--c': `var(${c})`, 'inline-size': '22px', 'block-size': '22px' } }, h('input', { type: 'radio', name: 'color', value: c, checked: i === 0, 'aria-label': `${i + 1}` }))))),
      h('div.rt-row.rt-row--end', { style: { '--gap': '6px' } }, h('button.rt-btn.rt-btn--ghost.rt-btn--sm', { type: 'button', onClick: () => close(this.pop) }, t('cancel')), h('button.rt-btn.rt-btn--solid.rt-btn--sm', { type: 'submit' }, t('save')))));
    $('input', this.pop)?.focus({ preventScroll: true });
  }
  add(ev) { const x = { id: uid('ev'), ...ev, date: iso(fromISO(ev.date)) }; this.events.push(x); this.sel = fromISO(x.date); this.month = day(this.sel.getFullYear(), this.sel.getMonth(), 1); this.render(); this.emit('add', { event: x }); return x; }
  remove(id) { const i = this.events.findIndex((x) => x.id === id); if (i < 0) return; const [ev] = this.events.splice(i, 1); this.render(); this.emit('remove', { event: ev }); }
  move(id, date) { const ev = this.events.find((x) => x.id === id), from = ev.date; if (from === date) return; ev.date = date; this.sel = fromISO(date); this.render(); this.emit('move', { event: ev, from, to: date }); toast({ title: t('movedTo', ev.title, fmtDate(fromISO(date), { day: 'numeric', month: 'long' })), tone: 'success' }); }
  drag(e) {
    const chip = e.target.closest('.rt-calendar__grid .rt-event');
    if (!chip || !this.opts.editable || e.button || chip.offsetHeight < 14) return;
    const x0 = e.clientX, y0 = e.clientY; let ghost, over;
    const move = (ev) => {
      if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
      if (!ghost) { ghost = chip.cloneNode(true); ghost.classList.add('rt-event--ghost'); document.body.append(ghost); chip.dataset.dragging = ''; document.body.style.cursor = 'grabbing'; }
      ghost.style.left = `${ev.clientX + 10}px`; ghost.style.top = `${ev.clientY + 8}px`;
      const c = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.rt-calendar__day');
      if (c !== over) { over?.removeAttribute('data-drop'); over = this.grid.contains(c) ? c : null; over?.setAttribute('data-drop', ''); }
    };
    const stop = new AbortController(), on = (type, fn) => addEventListener(type, fn, { signal: stop.signal });
    const end = (drop) => { stop.abort(); document.body.style.cursor = ''; delete chip.dataset.dragging; if (!ghost) return; ghost.remove(); this.dragged = true; setTimeout(() => (this.dragged = false), 50); over?.removeAttribute('data-drop'); if (drop && over) this.move(chip.dataset.id, over.dataset.d); };
    // pointercancel dan Esc membatalkan, bukan menjatuhkan
    on('pointermove', move); on('pointerup', () => end(true)); on('pointercancel', () => end(false)); on('keydown', (ev) => { if (ev.key === 'Escape') end(false); });
  }
});
