// Raut · stepper: panel per langkah, validasi sebelum lanjut, jeda asinkron
import { Component, register, h, $, $$, uid, get } from '../core/core.js';
import { t } from '../core/i18n.js';

/** <div class="rt-steps" data-rt="stepper"> dengan .rt-steps__list, .rt-steps__panel, dan tombol data-step="back|next" */
register('stepper', class extends Component {
  static defaults = { step: 1, linear: true, focus: true };
  constructor(el, o) {
    super(el, o);
    this.items = $$('.rt-steps__item', el); this.panels = $$('.rt-steps__panel', el);
    this.reach = 0;
    $('.rt-steps__list', el).setAttribute('role', 'list');
    this.items.forEach((li, i) => {
      const node = $('.rt-steps__node', li), label = $('.rt-steps__label', li), panel = this.panels[i];
      if (node.tagName === 'BUTTON') node.type = 'button';
      node.setAttribute('aria-label', `${t('step', i + 1, this.items.length)}${label ? `: ${label.firstChild.textContent.trim()}` : ''}`);
      if (panel) { panel.id ||= uid('step'); node.setAttribute('aria-controls', panel.id); panel.setAttribute('role', 'group'); panel.setAttribute('aria-label', label?.firstChild.textContent.trim() || String(i + 1)); panel.tabIndex = -1; panel.style.outline = 'none'; }
      this.on(node, 'click', () => this.go(i));
    });
    this.back = $$('[data-step="back"]', el); this.fwd = $$('[data-step="next"]', el); this.count = $$('[data-step="count"]', el);
    this.back.forEach((b) => this.on(b, 'click', () => this.go(this.index - 1)));
    this.fwd.forEach((b) => { b.dataset.label = b.textContent.trim(); this.on(b, 'click', () => this.next(b)); });
    this.show(this.opts.step - 1, true);
  }
  get step() { return this.index + 1; }
  set step(n) { this.show(n - 1); }
  get fields() { const p = this.panels[this.index]; return p ? $$('input, select, textarea', p).filter((f) => f.willValidate) : []; }
  valid() {
    const list = this.fields, form = list[0]?.form && get(list[0].form, 'form');
    const bad = form ? list.filter((f) => !form.check(f)) : list.filter((f) => !f.checkValidity()).slice(0, 1);
    if (!bad.length) return true;
    if (form) (bad[0].closest('.rt-select')?.querySelector('[role="combobox"]') || bad[0]).focus(); else bad[0].reportValidity();
    this.items[this.index].dataset.state = 'error';
    return false;
  }
  async next(btn) {
    if (!this.valid()) return;
    const wait = [], last = this.index === this.items.length - 1;
    if (!this.emit(last ? 'finish' : 'beforechange', { from: this.index, to: this.index + 1, waitUntil: (p) => wait.push(p) }, true)) return;
    if (wait.length) { btn?.setAttribute('aria-busy', 'true'); const res = await Promise.allSettled(wait); btn?.removeAttribute('aria-busy'); if (res.some((r) => r.status === 'rejected' || r.value === false)) { this.items[this.index].dataset.state = 'error'; return; } }
    if (last) { this.items[this.index].dataset.state = 'done'; this.done = true; this.emit('done'); return; }
    this.show(this.index + 1);
  }
  go(i) {
    if (i === this.index || i < 0 || i >= this.items.length || this.done) return;
    if (i > this.index) { if (this.opts.linear && i > this.reach) return; if (!this.valid()) return; }
    this.show(i);
  }
  show(i, silent) {
    const from = this.index;
    this.el.style.setProperty('--rt-step-dir', i < from ? -1 : 1);
    this.index = i; this.reach = Math.max(this.reach, i); this.done = false;
    this.items.forEach((li, k) => {
      li.dataset.state = k < i ? 'done' : k === i ? 'now' : 'wait';
      const node = $('.rt-steps__node', li);
      if (k === i) node.setAttribute('aria-current', 'step'); else node.removeAttribute('aria-current');
      node.disabled = this.opts.linear && k > this.reach;
    });
    this.panels.forEach((p, k) => { p.hidden = k !== i; });
    this.back.forEach((b) => { b.disabled = i === 0; });
    this.fwd.forEach((b) => { const text = i === this.items.length - 1 ? b.dataset.done || b.dataset.label : b.dataset.label; const n = [...b.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim()); if (n) n.textContent = text; });
    this.count.forEach((c) => { c.textContent = t('step', i + 1, this.items.length); });
    if (!silent) { if (this.opts.focus) this.panels[i]?.focus({ preventScroll: true }); this.emit('change', { step: i + 1, from: from + 1 }); }
  }
  reset() { this.reach = 0; this.show(0); }
});
