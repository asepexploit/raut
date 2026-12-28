// Raut · progress, ring, bilah atas, angka berjalan
import { Component, register, h, clamp, reducedMotion } from '../core/core.js';
import { formatter } from '../core/i18n.js';

/** <div class="rt-progress | rt-ring" data-rt="progress" data-value="64" data-face="true"> : penumpangnya makin girang mendekati akhir */
register('progress', class extends Component {
  static defaults = { value: 0, max: 100, output: '', format: 'number', unit: '%', face: false };
  constructor(el, o) {
    super(el, o);
    el.setAttribute('role', 'progressbar'); el.setAttribute('aria-valuemin', 0); el.setAttribute('aria-valuemax', this.opts.max);
    this.out = this.opts.output ? document.querySelector(this.opts.output) : null;
    this.fmt = formatter(this.opts.format, this.opts.unit);
    if (this.opts.face) { this.rider = h('i.rt-muka.rt-progress__muka', { 'aria-hidden': 'true' }); el.append(this.rider); this.own(() => this.rider.remove()); }
    this.value = this.opts.value;
  }
  get value() { return this._v; }
  set value(v) {
    this._v = clamp(+v || 0, 0, this.opts.max);
    this.el.style.setProperty('--rt-value', (this._v / this.opts.max) * 100);
    this.el.setAttribute('aria-valuenow', Math.round(this._v));
    if (this.out) this.out.textContent = this.fmt(this._v);
    if (this.rider) { const p = this._v / this.opts.max; this.rider.dataset.mood = p >= 1 ? 'girang' : p > 0.75 ? 'senang' : p > 0.3 ? 'biasa' : 'tidur'; this.el.removeAttribute('data-moving'); void this.el.offsetWidth; this.el.setAttribute('data-moving', ''); }
    if (this._v >= this.opts.max) this.emit('complete');
  }
});

/** <span data-rt="ticker" data-to="48200000" data-format="idr">Rp 48.200.000</span> */
register('ticker', class extends Component {
  static defaults = { from: 0, to: 0, format: 'number', unit: '', duration: 900, wait: true };
  constructor(el, o) {
    super(el, o);
    this.fmt = formatter(this.opts.format, this.opts.unit);
    this._v = this.opts.from;
    if (!this.opts.wait) return void this.go(this.opts.to);
    const io = new IntersectionObserver((x) => { if (x.some((i) => i.isIntersecting)) { io.disconnect(); this.go(this.opts.to); } });
    io.observe(el); this.own(() => { io.disconnect(); cancelAnimationFrame(this.frame); });
  }
  go(to) {
    const from = this._v, t0 = performance.now(), dur = reducedMotion() || document.hidden ? 0 : this.opts.duration;
    cancelAnimationFrame(this.frame);
    let ditulis = -99; // 30 angka per detik sudah kelihatan berputar; menulis tiap frame hanya membebani GPU
    const tick = (now) => { if (now - ditulis < 32 && now - t0 < dur) { this.frame = requestAnimationFrame(tick); return; } ditulis = now; const p = dur ? clamp((now - t0) / dur, 0, 1) : 1, e = 1 - (1 - p) ** 4; this._v = p === 1 ? to : from + (to - from) * e; const whole = Number.isInteger(to) && Number.isInteger(from); this.el.textContent = this.fmt(whole ? Math.round(this._v) : this._v); if (p < 1) this.frame = requestAnimationFrame(tick); };
    tick(t0);
    if (dur) this.frame = requestAnimationFrame(tick);
  }
  get value() { return this._v; }
  set value(v) { this.go(+v); }
});

/** Raut.loading.start() … Raut.loading.done() */
let bar, trickle, n = 0;
export const loading = {
  start() {
    n++; bar ||= h('div.rt-topbar', { 'aria-hidden': 'true' });
    if (!bar.isConnected) { bar.style.setProperty('--p', 0); document.body.append(bar); }
    clearInterval(trickle); let p = 0.08;
    requestAnimationFrame(() => bar.style.setProperty('--p', p));
    trickle = setInterval(() => { p += (0.94 - p) * 0.09; bar.style.setProperty('--p', p); }, 260);
  },
  done() { n = Math.max(0, n - 1); if (n || !bar) return; clearInterval(trickle); bar.style.setProperty('--p', 1); setTimeout(() => { if (!n) bar.remove(); }, 340); },
  /** await Raut.loading.track(fetch('/api')) */
  async track(work) { this.start(); try { return await work; } finally { this.done(); } },
};
