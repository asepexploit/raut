// Raut · carousel: guliran asli browser, ditambah tarikan kursor, titik berwajah, dan kartu yang goyang
import { $, Component, register, announce, clamp, h, icon, isRTL, raf, reducedMotion } from '../core/core.js';
import { spring, tick } from '../core/spring.js';
import { t } from '../core/i18n.js';
import { follow } from './nav.js';
import { blip } from './juice.js';

/** <section class="rt-carousel" data-rt="carousel" aria-label="Menu"><div class="rt-carousel__track">…</div></section> */
register('carousel', class extends Component {
  static defaults = { start: 0, auto: 0, loop: true, face: true, dots: true, bar: true };
  constructor(el, o) {
    super(el, o);
    const track = (this.track = $('.rt-carousel__track', el)), p = this.opts;
    this.i = Math.max(0, p.start); this.pos = []; this.lean = 0;
    const a = { role: 'region', 'aria-roledescription': t('carousel') }; for (const k in a) if (!el.hasAttribute(k)) el.setAttribute(k, a[k]);
    if (!track.hasAttribute('tabindex')) track.tabIndex = 0;
    this.s = spring({ x: 0 }, (v) => { track.scrollLeft = v.x; if (v.x === this.s.goal.x) this.free(); }, { stiff: 150, damp: 17 });

    if (p.bar) {
      const btn = (d, ic) => h('button.rt-btn.rt-btn--icon.rt-btn--pill', { type: 'button', 'aria-label': t(d), onClick: () => this[d](true) }, icon(ic)), rtl = isRTL(el);
      this.back = btn('prev', rtl ? 'caret-right' : 'caret-left'); this.fwd = btn('next', rtl ? 'caret-left' : 'caret-right');
      this.dots = h('div.rt-dots', { role: 'group', 'aria-label': t('slides') }); if (p.face) this.dots.classList.add('rt-dots--muka');
      this.count = h('span.rt-carousel__count', { hidden: true });
      this.stop = p.auto ? h('button.rt-btn.rt-btn--icon.rt-btn--pill.rt-btn--ghost', { type: 'button', 'aria-label': t('pause'), onClick: () => (this.off ? this.play() : this.pause()) }, icon('pause')) : null;
      this.nav = h('div.rt-carousel__bar', null, this.back, this.dots, this.count, this.fwd, this.stop); el.append(this.nav);
      this.on(this.dots, 'click', (e) => { const b = e.target.closest('button'); if (b) this.go([...this.dots.children].indexOf(b), true); });
      this.own(() => this.nav.remove());
    }
    this.sync();
    if (this.dots) follow(this, this.dots, '[aria-current="true"]');

    let last = track.scrollLeft, q = false;
    this.on(track, 'scroll', () => { if (!q) { q = true; raf(() => { q = false; const x = track.scrollLeft, dx = x - last; last = x; this.draw(x); this.tilt(dx); }); } }, { passive: true });
    this.on(track, 'wheel touchstart', () => this.free(true), { passive: true });
    this.on(track, 'pointerdown', (e) => this.grab(e));
    this.on(track, 'dragstart', (e) => e.preventDefault());
    this.on(track, 'keydown', (e) => {
      if (e.target !== track) return; const f = isRTL(el) ? -1 : 1, to = { ArrowRight: this.i + f, ArrowLeft: this.i - f, Home: 0, End: this.slides.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); this.go(to, true); }
    });
    // Tab masuk ke tombol di kartu lain: kartunya ikut bergeser ke tempatnya
    this.on(track, 'focusin', (e) => { const i = this.slides.findIndex((s) => s.contains(e.target)); if (i >= 0 && i !== this.i && e.target.matches(':focus-visible')) this.go(i); });
    let w = 0; const ro = new ResizeObserver(() => { if (Math.abs(track.clientWidth - w) > 1) { w = track.clientWidth; this.measure(); this.jump(this.i); } }); ro.observe(track);
    const mo = new MutationObserver(() => this.sync()); mo.observe(track, { childList: true });
    this.own(() => { ro.disconnect(); mo.disconnect(); this.s.stop(); this.drag?.abort(); clearInterval(this.timer); this.slides.forEach((s) => { for (const k of ['--d', '--a']) s.style.removeProperty(k); }); track.style.scrollSnapType = ''; });
    if (p.auto) this.auto();
  }
  get slides() { return [...this.track.children].filter((s) => !s.hidden); }
  get index() { return this.i; }
  set index(i) { this.jump(clamp(i, 0, this.slides.length - 1)); }

  /** Baca ulang isinya: titik, nama tiap slide, dan letaknya */
  sync() {
    const all = this.slides, n = all.length;
    all.forEach((s, i) => { if (s.matches('a, button, [role]')) return; if (s.matches('div, span')) s.setAttribute('role', 'group'); if (!s.hasAttribute('aria-label') && !s.hasAttribute('aria-labelledby')) s.setAttribute('aria-label', t('slideOf', i + 1, n)); });
    if (this.dots) {
      const many = !this.opts.dots || n > 9; this.dots.hidden = many; this.count.hidden = !many;
      while (this.dots.children.length > n) this.dots.lastElementChild.remove();
      while (this.dots.children.length < n) this.dots.append(h('button', { type: 'button', 'aria-label': t('slide', this.dots.children.length + 1) }));
    }
    this.i = clamp(this.i, 0, Math.max(0, n - 1)); this.measure(); this.mark();
  }
  measure() {
    const { track } = this, start = this.el.classList.contains('rt-carousel--start'), rtl = isRTL(this.el), pad = parseFloat(getComputedStyle(track).scrollPaddingInlineStart) || 0;
    this.pos = this.slides.map((s) => (start ? (rtl ? s.offsetLeft + s.offsetWidth - track.clientWidth + pad : s.offsetLeft - pad) : s.offsetLeft + s.offsetWidth / 2 - track.clientWidth / 2));
    this.w = track.clientWidth; this.gap = this.pos.length > 1 ? Math.abs(this.pos[1] - this.pos[0]) : this.w; this.max = track.scrollWidth - track.clientWidth;
    this.el.toggleAttribute('data-diam', this.max < 2); this.pose(track.scrollLeft);
  }
  near(x) { let best = 0; this.pos.forEach((p, i) => { if (Math.abs(p - x) < Math.abs(this.pos[best] - x) - 0.5) best = i; }); return best; }
  pose(x) {
    if (!reducedMotion()) this.slides.forEach((s, i) => { const d = clamp((this.pos[i] - x) / (this.gap || 1), -2, 2); s.style.setProperty('--d', d.toFixed(3)); s.style.setProperty('--a', Math.abs(d).toFixed(3)); });
  }
  draw(x) {
    // Lebarnya baru berubah dan belum diukur ulang: guliran ini ulah browser, bukan orangnya
    if (!this.pos.length || Math.abs(this.track.clientWidth - this.w) > 1) return; this.pose(x);
    // Di mode "start", ujung guliran bisa habis sebelum kartu terakhir sampai di depan
    const end = Math.abs(x) >= this.max - 2 && this.max > 2, i = end ? this.pos.length - 1 : this.near(x);
    if (!this.moving) this.turn(i);
  }
  turn(i) {
    const from = this.i; if (i === from) return false; this.i = i; this.mark();
    if (this.opts.face && !reducedMotion()) this.dots?.animate?.([{ transform: 'none', easing: 'cubic-bezier(.2,.8,.4,1)' }, { transform: 'translateY(-15px)', easing: 'cubic-bezier(.6,0,.8,.3)' }, { transform: 'none' }], { pseudoElement: '::before', duration: 380 });
    this.emit('change', { index: i, from, slide: this.slides[i] }); return true;
  }
  mark() {
    const n = this.slides.length; if (!this.nav) return;
    [...this.dots.children].forEach((b, i) => { if (i === this.i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    this.count.textContent = `${this.i + 1} / ${n}`; this.back.disabled = !this.opts.loop && !this.i; this.fwd.disabled = !this.opts.loop && this.i === n - 1;
  }
  /** Kartu condong melawan arah gerak, lalu membal tegak */
  tilt(dx) {
    if (reducedMotion() || this.el.classList.contains('rt-carousel--flat')) return; const { track } = this;
    this.lean = clamp(this.lean + dx * 0.05, -7, 7); if (this.sway || Math.abs(dx) < 1) return; this.sway = true; let v = 0;
    tick((dt) => { v += (-this.lean * 210 - v * 15) * dt; this.lean += v * dt; const rest = Math.abs(this.lean) < 0.04 && Math.abs(v) < 0.4; if (rest) { this.lean = 0; this.sway = false; } track.style.setProperty('--miring', `${this.lean.toFixed(2)}deg`); return !rest; });
  }
  free(cut) { if (cut) this.s.stop(); if (!this.moving && !cut) return; this.moving = false; this.track.style.scrollSnapType = ''; }
  jump(i) { this.s.stop(); this.i = i; this.s.set({ x: this.pos[i] ?? 0 }); this.mark(); }
  go(i, user) {
    const n = this.slides.length; if (!n) return;
    i = this.opts.loop ? (i + n) % n : clamp(i, 0, n - 1); this.settle(i);
    if (this.turn(i) && user) { blip('tik'); announce(t('slideOf', i + 1, n)); }
  }
  settle(i, speed) {
    const x = this.max > 0 ? (this.pos[i] < 0 ? Math.max(-this.max, this.pos[i]) : Math.min(this.max, this.pos[i])) : 0;
    this.moving = true; this.track.style.scrollSnapType = 'none'; this.s.set({ x: this.track.scrollLeft }).to({ x }); if (speed && !reducedMotion()) this.s.kick({ x: speed });
  }
  next(user) { this.go(this.i + 1, user); }
  prev(user) { this.go(this.i - 1, user); }

  /* Tarikan kursor. Jari dan pena memakai guliran asli */
  grab(e) {
    if (e.pointerType !== 'mouse' || e.button || e.target.closest('input, textarea, select, [contenteditable], [data-rt~="slider"]')) return;
    const { track } = this, x0 = e.clientX, from = track.scrollLeft; let on = false, v = 0, last = x0, at = e.timeStamp; // waktu jari, supaya kencangnya benar walau halamannya tersendat
    this.drag?.abort(); const ac = (this.drag = new AbortController()), s = { signal: ac.signal };
    window.addEventListener('pointermove', (ev) => {
      const dx = ev.clientX - x0; if (!on) { if (Math.abs(dx) < 5) return; on = true; this.free(true); this.moving = false; track.dataset.drag = ''; track.style.scrollSnapType = 'none'; }
      const now = ev.timeStamp; if (now > at) { v = v * 0.6 + ((ev.clientX - last) / (now - at)) * 0.4; last = ev.clientX; at = now; }
      track.scrollLeft = from - dx;
    }, s);
    const up = (ev) => {
      ac.abort(); if (!on) return; delete track.dataset.drag; if (ev.timeStamp - at > 90) v = 0;
      const mute = new AbortController(); track.addEventListener('click', (ev) => { ev.preventDefault(); ev.stopPropagation(); }, { capture: true, signal: mute.signal }); setTimeout(() => mute.abort(), 40); // lepas tarikan bukan klik
      const i = this.near(track.scrollLeft - v * 190); this.settle(i, -v * 700); this.turn(i); blip('lepas');
    };
    window.addEventListener('pointerup', up, s); window.addEventListener('pointercancel', up, s);
  }

  /* Jalan sendiri: berhenti waktu disentuh, difokus, tidak kelihatan, atau gerak dikurangi */
  auto() {
    const { el } = this; this.held = false; this.seen = false; this.off = reducedMotion();
    // Fokus di dalam menahan gerak, kecuali di tombol jeda itu sendiri: habis menekan "jalankan", dia harus jalan
    const inside = (n) => el.contains(n) && n !== this.stop;
    this.on(el, 'pointerenter', () => { this.held = true; }); this.on(el, 'pointerleave', () => { this.held = inside(document.activeElement); });
    this.on(el, 'focusin', (e) => { if (inside(e.target)) this.held = true; }); this.on(el, 'focusout', (e) => { if (!inside(e.relatedTarget)) this.held = el.matches(':hover'); });
    const io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; }, { threshold: 0.4 }); io.observe(el); this.own(() => io.disconnect());
    this.timer = setInterval(() => { if (!this.off && !this.held && this.seen && !document.hidden) this.next(); }, Math.max(1500, this.opts.auto)); this.label();
  }
  label() { this.stop?.setAttribute('aria-label', this.off ? t('play') : t('pause')); this.stop?.replaceChildren(icon(this.off ? 'play' : 'pause')); }
  pause() { this.off = true; this.label(); }
  play() { this.off = false; this.held = false; this.label(); }
});
