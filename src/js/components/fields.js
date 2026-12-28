// Raut · kontrol formulir: autosize, hitungan, sandi, bersihkan, angka, OTP, slider, validasi
import { Component, register, $, $$, h, icon, clamp, emit, isRTL, uid } from '../core/core.js';
import { t, formatter, fmtNumber } from '../core/i18n.js';

const setValue = (input, value) => {
  // Setter asli dipakai supaya framework (React, Vue, Alpine) ikut mendeteksi perubahan.
  const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement : input instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
};
export { setValue };

/** <div class="rt-input" data-rt="input"> : tombol bersihkan, hitungan karakter, autosize */
register('input', class extends Component {
  static defaults = { clear: false, counter: '' };
  constructor(el, o) {
    super(el, o);
    const input = (this.input = el.matches('input, textarea') ? el : $('input, textarea', el));
    if (this.opts.clear && !el.matches('input, textarea')) {
      this.btn = h('button.rt-input__btn', { type: 'button', 'aria-label': t('clear') }, icon('x'));
      const after = $('.rt-kbd, .rt-keys', el);
      if (after) after.before(this.btn); else el.append(this.btn);
      this.own(() => this.btn.remove());
      this.on(this.btn, 'click', () => { setValue(input, ''); input.focus(); this.emit('clear'); });
    }
    this.count = this.opts.counter ? $(this.opts.counter) : null;
    this.on(input, 'input', () => this.sync());
    if (input.form) this.on(input.form, 'reset', () => setTimeout(() => this.sync()));
    this.sync();
  }
  sync() {
    const { input } = this;
    if (this.btn) this.btn.hidden = !input.value;
    if (this.count) { const max = input.maxLength; this.count.textContent = max > 0 ? `${input.value.length}/${max}` : fmtNumber(input.value.length); }
    if (input.tagName === 'TEXTAREA' && !CSS.supports('field-sizing', 'content')) { input.style.height = 'auto'; input.style.height = `${input.scrollHeight}px`; }
  }
});

/** data-rt="password" : tombol lihat + pengukur kekuatan (elemen .rt-strength) */
register('password', class extends Component {
  static defaults = { meter: '', label: '' };
  static words = { id: ['Terlalu pendek', 'Lemah', 'Cukup', 'Kuat', 'Sangat kuat'], en: ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong'] };
  constructor(el, o) {
    super(el, o);
    const input = (this.input = $('input', el));
    const btn = h('button.rt-input__btn', { type: 'button', 'aria-label': t('showPassword'), 'aria-pressed': 'false' }, icon('eye'));
    el.append(btn); this.own(() => btn.remove());
    this.on(btn, 'click', () => {
      const show = input.type === 'password';
      input.type = show ? 'text' : 'password';
      btn.firstElementChild.className = `rt-icon rt-i-${show ? 'eye-slash' : 'eye'}`;
      btn.setAttribute('aria-pressed', show); btn.setAttribute('aria-label', t(show ? 'hidePassword' : 'showPassword'));
      this.emit('peek', { shown: show });
    });
    this.meter = this.opts.meter && $(this.opts.meter);
    this.out = this.opts.label && $(this.opts.label);
    if (this.out) this.out.setAttribute('aria-live', 'polite');
    if (this.meter) { if (!this.meter.children.length) this.meter.append(...Array.from({ length: 4 }, () => h('i'))); this.on(input, 'input', () => this.rate()); this.rate(); }
  }
  static score(v) {
    if (v.length < 8) return v ? 1 : 0;
    const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/, /\s/].filter((r) => r.test(v)).length;
    const uniq = new Set(v).size;
    const weak = /^(.)\1+$|12345|qwert|password|sandi|abcdef/i.test(v);
    return weak ? 1 : clamp((v.length >= 14 ? 2 : v.length >= 11 ? 1 : 0) + (kinds >= 3 ? 2 : kinds >= 2 ? 1 : 0) + (uniq >= 9 ? 1 : 0), 1, 4);
  }
  rate() {
    const s = this.constructor.score(this.input.value), w = this.constructor.words[document.documentElement.lang.slice(0, 2)] || this.constructor.words.en;
    this.meter.dataset.score = s;
    if (this.out) this.out.textContent = this.input.value ? (this.input.value.length < 8 ? w[0] : w[s]) : '';
    this.emit('strength', { score: s });
  }
});

/** <div class="rt-input rt-number" data-rt="number"> : tahan tombol untuk mengulang */
register('number', class extends Component {
  constructor(el, o) {
    super(el, o);
    const input = (this.input = $('input', el));
    // Tombol boleh ditulis sendiri di markup; bila tidak ada, dibuatkan.
    if (!$('button', el)) {
      const make = (ic, label) => { const b = h('button', { type: 'button', 'aria-label': t(label) }, icon(ic)); this.own(() => b.remove()); return b; };
      el.prepend(make('minus', 'less')); el.append(make('plus', 'add'));
    }
    [this.minus, this.plus] = $$('button', el);
    const num = (k, d) => (input[k] === '' ? d : +input[k]);
    const set = (dir, big = 1) => {
      const st = num('step', 1) || 1, dec = (String(st).split('.')[1] || '').length;
      const v = clamp((+input.value || 0) + dir * st * big, num('min', -Infinity), num('max', Infinity));
      setValue(input, v.toFixed(dec)); this.sync();
    };
    for (const [b, dir] of [[this.minus, -1], [this.plus, 1]]) {
      if (!b) continue;
      let wait, rep;
      const stop = () => { clearTimeout(wait); clearInterval(rep); };
      this.on(b, 'pointerdown', (e) => { if (e.button) return; e.preventDefault(); set(dir); wait = setTimeout(() => (rep = setInterval(() => (b.disabled ? stop() : set(dir)), 70)), 380); });
      this.on(b, 'pointerup pointerleave pointercancel', stop);
      this.on(b, 'click', (e) => { if (!e.detail) set(dir); });
      this.own(stop);
    }
    this.on(input, 'keydown', (e) => { const m = { ArrowUp: [1, 1], ArrowDown: [-1, 1], PageUp: [1, 10], PageDown: [-1, 10] }[e.key]; if (m) { e.preventDefault(); set(...m); } });
    this.on(input, 'input', () => this.sync());
    this.sync();
  }
  sync() {
    const { input } = this, v = +input.value;
    if (this.minus) this.minus.disabled = input.min !== '' && v <= +input.min;
    if (this.plus) this.plus.disabled = input.max !== '' && v >= +input.max;
  }
});

/** <div class="rt-otp" data-rt="otp" data-length="6" data-name="kode"> */
register('otp', class extends Component {
  static defaults = { length: 6, name: '', split: 0, letters: false };
  constructor(el, o) {
    super(el, o);
    const { length, name, split, letters } = this.opts;
    el.setAttribute('role', 'group'); el.style.setProperty('--n', length);
    this.hidden = h('input', { type: 'hidden', name: name || null });
    this.cells = Array.from({ length }, (_, i) => h('input', { type: 'text', inputmode: letters ? 'text' : 'numeric', autocomplete: i ? 'off' : 'one-time-code', maxlength: i ? 1 : length, 'aria-label': `${i + 1} / ${length}` }));
    el.replaceChildren(...this.cells.flatMap((c, i) => (split && i && i % split === 0 ? [h('span', { 'aria-hidden': 'true' }), c] : [c])), this.hidden);
    const ok = letters ? /[a-z0-9]/gi : /\d/g;
    const fill = (from, text) => { const chars = text.match(ok) || []; chars.slice(0, length - from).forEach((c, i) => this.put(from + i, c)); this.cells[Math.min(length - 1, from + chars.length)].focus(); this.done(); };
    this.cells.forEach((c, i) => {
      this.on(c, 'input', () => { const v = c.value; c.value = ''; if (v) fill(i, v); else { this.put(i, ''); this.done(); } });
      this.on(c, 'focus', () => c.select());
      this.on(c, 'paste', (e) => { e.preventDefault(); fill(i, e.clipboardData.getData('text')); });
      this.on(c, 'keydown', (e) => {
        const dir = isRTL(el) ? -1 : 1;
        if (e.key === 'Backspace') { e.preventDefault(); if (c.value) this.put(i, ''); else if (i) { this.put(i - 1, ''); this.cells[i - 1].focus(); } this.done(); }
        else if (e.key === 'ArrowLeft') { e.preventDefault(); this.cells[i - dir]?.focus(); } else if (e.key === 'ArrowRight') { e.preventDefault(); this.cells[i + dir]?.focus(); }
      });
    });
  }
  put(i, c) { this.cells[i].value = c; this.cells[i].toggleAttribute('data-filled', !!c); }
  done() { delete this.el.dataset.state; this.hidden.value = this.value; this.emit('input', { value: this.value }); if (this.value.length === this.opts.length) this.emit('complete', { value: this.value }); }
  get value() { return this.cells.map((c) => c.value).join(''); }
  set value(v) { this.cells.forEach((c, i) => this.put(i, v[i] || '')); this.hidden.value = this.value; }
  state(s) { this.el.dataset.state = s; if (s === 'error') { this.value = ''; this.cells[0].focus(); } }
  clear() { this.value = ''; delete this.el.dataset.state; }
});

const THUMB = 34; // lebar jempol di slider.css; titik isi disejajarkan dengan pusatnya
const level = (p) => (p <= 0.1 ? 'low' : p >= 0.88 ? 'high' : 'mid');
/** Jempol miring melawan arah geraknya, lalu tegak lagi begitu berhenti */
function tilt(el, p) {
  const k = clamp((p - (el.rtP ?? p)) * 260, -26, 26); el.rtP = p;
  el.style.setProperty('--rt-tilt', k.toFixed(1)); clearTimeout(el.rtLean); el.rtLean = setTimeout(() => el.style.setProperty('--rt-tilt', 0), 90);
}

/** <input type="range" class="rt-slider" data-rt="slider" data-output="#v" data-format="percent"> */
register('slider', class extends Component {
  static defaults = { output: '', format: 'number', unit: '' };
  constructor(el, o) {
    super(el, o);
    this.fmt = formatter(this.opts.format, this.opts.unit);
    this.out = this.opts.output && $(this.opts.output);
    this.on(el, 'input change', () => this.sync());
    if (el.form) this.on(el.form, 'reset', () => setTimeout(() => this.sync()));
    this.sync();
  }
  sync() {
    const { el } = this, lo = +(el.min || 0), hi = +(el.max || 100), p = (el.value - lo) / (hi - lo || 1);
    el.style.setProperty('--rt-v', `calc(${p * 100}% + ${(0.5 - p) * THUMB}px)`);
    el.dataset.level = level(p); tilt(el, p);
    const text = this.fmt(+el.value);
    el.setAttribute('aria-valuetext', text);
    if (this.out) this.out.textContent = text;
  }
  get value() { return +this.el.value; }
  set value(v) { this.el.value = v; this.sync(); }
});

/** <div class="rt-range" data-rt="range"> berisi dua input range */
register('range', class extends Component {
  static defaults = { output: '', format: 'number', unit: '', gap: 0 };
  constructor(el, o) {
    super(el, o);
    [this.a, this.b] = $$('input', el);
    this.a.classList.add('rt-slider'); this.b.classList.add('rt-slider');
    this.fmt = formatter(this.opts.format, this.opts.unit);
    this.out = this.opts.output && $(this.opts.output);
    this.on(this.a, 'input', () => { if (+this.a.value > this.b.value - this.opts.gap) this.a.value = this.b.value - this.opts.gap; this.sync(true); });
    this.on(this.b, 'input', () => { if (+this.b.value < +this.a.value + this.opts.gap) this.b.value = +this.a.value + this.opts.gap; this.sync(true); });
    this.sync();
  }
  sync(user) {
    const { a, b, el } = this, lo = +(a.min || 0), hi = +(a.max || 100);
    for (const [k, i] of [['--rt-a', a], ['--rt-b', b]]) { const p = (i.value - lo) / (hi - lo || 1); el.style.setProperty(k, `calc(${p * 100}% + ${(0.5 - p) * THUMB}px)`); i.dataset.level = level(p); tilt(i, p); i.setAttribute('aria-valuetext', this.fmt(+i.value)); }
    a.style.zIndex = +a.value > (lo + hi) / 2 ? 2 : 1;
    if (this.out) this.out.textContent = `${this.fmt(+a.value)} – ${this.fmt(+b.value)}`;
    if (user) this.emit('input', { value: this.value });
  }
  get value() { return [+this.a.value, +this.b.value]; }
  set value([x, y]) { this.a.value = x; this.b.value = y; this.sync(); }
});

/** Checkbox induk: data-rt="checkall" data-items=".pilih" */
register('checkall', class extends Component {
  static defaults = { items: '' };
  constructor(el, o) {
    super(el, o);
    const items = () => $$(this.opts.items).filter((i) => i !== el && !i.disabled);
    const sync = () => { const l = items(), n = l.filter((i) => i.checked).length; el.checked = n > 0 && n === l.length; el.indeterminate = n > 0 && n < l.length; };
    let bulk = false; // selagi mengisi semua, induknya jangan dihitung ulang per anak
    this.on(el, 'change', () => { const on = el.checked; bulk = true; items().forEach((i) => { if (i.checked !== on) { i.checked = on; i.dispatchEvent(new Event('change', { bubbles: true })); } }); bulk = false; sync(); });
    this.on(document, 'change', (e) => { if (!bulk && e.target !== el && e.target.matches?.(this.opts.items)) sync(); });
    sync();
  }
});

/* Validasi: <form data-rt="form"> memakai aturan HTML bawaan (required, type, pattern …)
   dan menampilkan pesan di bawah isian. data-match="#lain" untuk konfirmasi. ------------- */
export function message(input) {
  const v = input.validity;
  if (input.dataset.error && !v.valid && !v.valueMissing) return input.dataset.error;
  if (v.valueMissing) return input.dataset.required || t('required');
  if (v.typeMismatch) return t(input.type === 'email' ? 'typeMismatchEmail' : 'typeMismatchUrl');
  if (v.tooShort) return t('tooShort', input.minLength, input.value.length);
  if (v.tooLong) return t('tooLong', input.maxLength);
  if (v.rangeUnderflow) return t('rangeUnderflow', input.min);
  if (v.rangeOverflow) return t('rangeOverflow', input.max);
  if (v.stepMismatch) return t('stepMismatch', input.step);
  if (v.patternMismatch) return input.title || t('patternMismatch');
  if (v.badInput) return t('badInput');
  return v.customError ? input.validationMessage || t('customError') : '';
}
register('form', class extends Component {
  static defaults = { busy: true };
  constructor(el, o) {
    super(el, o);
    el.noValidate = true;
    this.on(el, 'focusout', (e) => { if (e.target.willValidate && (e.target.value || e.target.rtTouched)) this.check(e.target); });
    this.on(el, 'input change', (e) => { if (e.target.rtTouched) this.check(e.target); });
    this.on(el, 'reset', () => setTimeout(() => this.fields.forEach((f) => { f.rtTouched = false; this.show(f, ''); })));
    this.on(el, 'submit', (e) => {
      const bad = this.fields.filter((f) => !this.check(f));
      if (bad.length) { e.preventDefault(); e.stopImmediatePropagation(); const f = bad[0]; (f.closest('.rt-select')?.querySelector('[role="combobox"]') || f).focus(); this.emit('invalid', { fields: bad }); return; }
      const data = Object.fromEntries([...new Set(new FormData(el).keys())].map((k) => { const all = new FormData(el).getAll(k); return [k, all.length > 1 || k.endsWith('[]') ? all : all[0]]; }));
      const wait = [];
      if (!this.emit('submit', { data, waitUntil: (p) => wait.push(p) }, true) || wait.length) e.preventDefault();
      if (wait.length) { const btn = e.submitter || $('[type="submit"]', el); btn?.setAttribute('aria-busy', 'true'); Promise.allSettled(wait).then(() => btn?.removeAttribute('aria-busy')); }
    }, { capture: true });
  }
  get fields() { return [...this.el.elements].filter((f) => f.willValidate && f.type !== 'submit' && f.type !== 'button'); }
  check(f) {
    f.rtTouched = true;
    if (f.dataset.match) { const other = $(f.dataset.match, this.el); f.setCustomValidity(f.value && other && f.value !== other.value ? t('mismatch') : ''); }
    const msg = f.validity.valid ? '' : message(f);
    this.show(f, msg);
    return !msg;
  }
  show(f, msg) {
    const field = f.closest('.rt-field') || f.closest('.rt-choice') || f.parentElement;
    let out = $('.rt-error', field) || (field.matches('.rt-choice') && field.nextElementSibling?.matches('.rt-error') ? field.nextElementSibling : null);
    if (!out && msg) { out = h('p.rt-error', { id: uid('err') }); if (field.matches('.rt-choice')) field.after(out); else field.append(out); }
    if (out) { out.id ||= uid('err'); out.textContent = msg; }
    if (msg) { f.setAttribute('aria-invalid', 'true'); const ids = new Set((f.getAttribute('aria-describedby') || '').split(' ').filter(Boolean)); ids.add(out.id); f.setAttribute('aria-describedby', [...ids].join(' ')); } else f.removeAttribute('aria-invalid');
    field.toggleAttribute('data-invalid', !!msg);
    const hint = $('.rt-hint', field); if (hint) hint.hidden = !!msg;
  }
  /** Tampilkan galat dari server: form.errors({ email: 'Sudah terdaftar' }) */
  errors(map) { for (const k in map) { const f = this.el.elements[k]; if (f) { (f instanceof RadioNodeList ? f[0] : f).rtTouched = true; this.show(f instanceof RadioNodeList ? f[0] : f, map[k]); } } }
});
