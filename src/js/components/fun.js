// Raut · seru: reaksi, dok, tumpukan kartu, kartu gosok, geser untuk setuju, stiker, marquee, huruf, obrolan
import { $, $$, Component, register, announce, clamp, get, h, icon, init, isRTL, raf, reducedMotion } from '../core/core.js';
import { spring, tick } from '../core/spring.js';
import { t } from '../core/i18n.js';
import { blip, burst } from './juice.js';

/* Membesar saat pointer mendekat: --near 0..1 di setiap butir. Dipakai bar reaksi dan dok */
function magnify(cmp, list, reach) {
  const { el } = cmp, puts = list.map((i) => spring({ k: 0 }, (v) => i.style.setProperty('--near', v.k.toFixed(3)), { stiff: 300, damp: 20 })); let mid = [];
  cmp.on(el, 'pointerenter', () => { const r = el.getBoundingClientRect(); mid = list.map((i) => { const b = i.getBoundingClientRect(); return b.left + b.width / 2 - r.left - r.width / 2; }); });
  cmp.on(el, 'pointermove', (e) => {
    if (e.pointerType === 'touch' || !mid.length) return; const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2;
    puts.forEach((p, i) => { const k = clamp(1 - Math.abs(x - mid[i]) / reach, 0, 1); p.to({ k: k * k * (3 - 2 * k) }); });
  }, { passive: true });
  cmp.on(el, 'pointerleave', () => puts.forEach((p) => p.to({ k: 0 })));
  cmp.own(() => puts.forEach((p) => p.stop()));
}

/** <fieldset class="rt-react" data-rt="react"> berisi label > input[type=radio] + .rt-face + span */
register('react', class extends Component {
  constructor(el, o) {
    super(el, o);
    const items = $$('label', el), face = (l) => { const f = $('.rt-face', l); return f && get(f, 'face'); };
    magnify(this, items, 110);
    this.on(el, 'change', (e) => { const l = e.target.closest('label'), f = face(l); if (!f) return; f.hop(); f.squish(0.5); burst(l, { count: 13, power: 0.8 }); blip('hore'); this.emit('react', { value: e.target.value }); });
  }
  get value() { return $('input:checked', this.el)?.value ?? ''; }
});

/** <nav class="rt-dock" data-rt="dock"> berisi .rt-dock__item */
register('dock', class extends Component {
  constructor(el, o) {
    super(el, o);
    magnify(this, $$('.rt-dock__item', el), 130);
    this.on(el, 'click', (e) => {
      const i = e.target.closest('.rt-dock__item'); if (!i) return; const cur = $('.rt-dock__item[aria-current]', el);
      if (!reducedMotion()) i.animate([{ translate: '0 0', easing: 'cubic-bezier(.2,.8,.4,1)' }, { translate: '0 -26px', easing: 'cubic-bezier(.6,0,.8,.3)' }, { translate: '0 0', easing: 'cubic-bezier(.2,.8,.4,1)' }, { translate: '0 -9px', easing: 'cubic-bezier(.6,0,.8,.3)' }, { translate: '0 0' }], { duration: 700 });
      if (i.matches('button') && i !== cur) { cur?.removeAttribute('aria-current'); i.setAttribute('aria-current', 'true'); this.emit('change', { item: i, value: i.dataset.value ?? i.textContent.trim() }); }
    });
  }
});

/** Tumpukan kartu yang dilempar ke kiri atau kanan. Panah kiri/kanan dan tombol juga bisa. */
register('deck', class extends Component {
  static defaults = { left: '', right: '' };
  constructor(el, o) {
    super(el, o);
    const p = this.opts; this.pile = $('.rt-deck__pile', el); this.gone = [];
    this.stamp = { left: h('b.rt-deck__stamp', { dataset: { side: 'left' }, 'aria-hidden': 'true' }, p.left || t('skip')), right: h('b.rt-deck__stamp', { dataset: { side: 'right' }, 'aria-hidden': 'true' }, p.right || t('want')) };
    const a = { tabindex: '0', role: 'group', 'aria-roledescription': t('deck') }; for (const k in a) if (!this.pile.hasAttribute(k)) this.pile.setAttribute(k, a[k]);
    this.on(this.pile, 'pointerdown', (e) => this.grab(e));
    this.on(this.pile, 'keydown', (e) => { if (e.target !== this.pile) return; const d = { ArrowLeft: 'left', ArrowRight: 'right' }[e.key]; if (d) { e.preventDefault(); this.swipe(d); } else if (e.key === 'Backspace' || (e.key.toLowerCase() === 'z' && (e.ctrlKey || e.metaKey))) { e.preventDefault(); this.undo(); } });
    this.on(el, 'click', (e) => { const b = e.target.closest('[data-swipe]'); if (b) { if (b.dataset.swipe === 'undo') this.undo(); else this.swipe(b.dataset.swipe); } });
    this.own(() => { Object.values(this.stamp).forEach((x) => x.remove()); });
    this.sync();
  }
  get cards() { return $$('.rt-deck__card', this.pile).filter((c) => !this.gone.includes(c)); }
  sync() {
    const left = this.cards;
    left.forEach((c, i) => { c.style.setProperty('--i', i); c.inert = i > 0; c.toggleAttribute('data-top', !i); }); this.gone.forEach((c) => { c.inert = true; c.removeAttribute('data-top'); });
    if (left[0]) left[0].append(this.stamp.left, this.stamp.right);
    this.pull(0); this.el.toggleAttribute('data-empty', !left.length); $$('[data-swipe]', this.el).forEach((b) => { b.disabled = b.dataset.swipe === 'undo' ? !this.gone.length : !left.length; });
  }
  pull(k) { this.el.style.setProperty('--pull', clamp(k, -1, 1).toFixed(3)); }
  grab(e) {
    const c = this.cards[0]; if (!c || e.button || !c.contains(e.target) || e.target.closest('a, button, input')) return;
    const { clientX: x0, clientY: y0 } = e, r = c.getBoundingClientRect(), low = y0 > r.top + r.height / 2 ? -1 : 1; let dx = 0, dy = 0, vx = 0, last = x0, at = e.timeStamp, on = false; // waktu jari, bukan waktu diproses
    const move = (ev) => {
      dx = ev.clientX - x0; dy = ev.clientY - y0; const now = ev.timeStamp; if (now > at) { vx = vx * 0.6 + ((ev.clientX - last) / (now - at)) * 0.4; last = ev.clientX; at = now; }
      if (!on) { if (Math.abs(dx) < 6) return; on = true; try { this.pile.setPointerCapture(e.pointerId); } catch { /* pointer sudah lepas */ } c.dataset.drag = ''; }
      c.style.translate = `${dx}px ${dy * 0.6}px`; c.style.rotate = `${(dx * 0.055 * low).toFixed(2)}deg`; this.pull(dx / 110);
    };
    const up = (ev) => {
      ac.abort(); delete c.dataset.drag; if (!on) return; if (ev.timeStamp - at > 90) vx = 0; // sempat diam dulu: bukan lemparan
      if (ev.type === 'pointerup' && (Math.abs(dx) > 110 || (Math.abs(vx) > 0.55 && Math.sign(vx) === Math.sign(dx)))) return this.swipe(dx > 0 ? 'right' : 'left', { dx, dy: dy * 0.6, r: dx * 0.055 * low });
      c.style.translate = c.style.rotate = ''; this.pull(0); blip('lepas');
    };
    const ac = new AbortController(), s = { signal: ac.signal }; this.pile.addEventListener('pointermove', move, s); this.pile.addEventListener('pointerup', up, s); this.pile.addEventListener('pointercancel', up, s); this.own(() => ac.abort());
  }
  swipe(dir, from = { dx: 0, dy: 0, r: 0 }) {
    const c = this.cards[0]; if (!c) return; const side = dir === 'right' ? 1 : -1, value = c.dataset.value ?? '';
    if (!this.emit('swipe', { dir, value, card: c, left: this.cards.length - 1 }, true)) { c.style.translate = c.style.rotate = ''; this.pull(0); return; }
    this.pull(side); c.dataset.gone = dir; this.gone.push(c); blip(side > 0 ? 'hore' : 'mati');
    const a = c.animate([{ translate: `${from.dx}px ${from.dy}px`, rotate: `${from.r}deg` }, { translate: `${side * (c.offsetWidth * 1.25 + 90)}px ${from.dy + 40}px`, rotate: `${side * 24}deg` }], { duration: reducedMotion() ? 1 : 460, easing: 'cubic-bezier(.3,.6,.5,1)', fill: 'forwards' });
    c.style.translate = c.style.rotate = ''; a.finished.then(() => { if (this.gone.includes(c)) c.hidden = true; a.cancel(); }, () => {});
    announce(`${side > 0 ? this.stamp.right.textContent : this.stamp.left.textContent}: ${value || c.textContent.trim().slice(0, 40)}`);
    setTimeout(() => this.sync(), reducedMotion() ? 0 : 90); if (this.cards.length === 0) this.emit('empty');
  }
  undo() {
    const c = this.gone.pop(); if (!c) return; const side = c.dataset.gone === 'right' ? 1 : -1; delete c.dataset.gone; c.hidden = false; c.getAnimations().forEach((a) => a.cancel()); this.sync(); blip('lepas');
    if (!reducedMotion()) c.animate([{ translate: `${side * (c.offsetWidth * 1.2 + 60)}px 30px`, rotate: `${side * 22}deg` }, { translate: '0 0', rotate: '0deg' }], { duration: 640, easing: getComputedStyle(c).getPropertyValue('--rt-spring-soft') || 'ease-out' });
    this.emit('undo', { value: c.dataset.value ?? '', card: c });
  }
});

/** <div class="rt-scratch" data-rt="scratch" data-label="Gosok aku"> hadiahnya </div> */
register('scratch', class extends Component {
  static defaults = { label: '', at: 0.5, brush: 26 };
  constructor(el, o) {
    super(el, o); this.open = false; this.under = $(':scope > *', el); if (this.under) this.under.inert = true;
    this.cv = h('canvas.rt-scratch__foil', { 'aria-hidden': 'true' }); this.key = h('button.rt-btn.rt-btn--sm.rt-scratch__key', { type: 'button', onClick: () => this.reveal() }, t('reveal')); el.append(this.cv, this.key);
    this.g = this.cv.getContext('2d', { willReadFrequently: true });
    const ro = new ResizeObserver(() => { if (!this.touched) this.foil(); }); ro.observe(el);
    this.on(document.documentElement, 'rt:theme', () => { if (!this.touched) raf(() => this.foil()); }); document.fonts?.ready.then(() => { if (!this.touched && !this.open) this.foil(); });
    let last = null, n = 0;
    this.on(this.cv, 'pointerdown', (e) => { if (e.button) return; this.cv.setPointerCapture(e.pointerId); this.touched = true; el.dataset.on = ''; last = this.at(e); this.rub(last, last); });
    this.on(this.cv, 'pointermove', (e) => { if (!last) return; const p = this.at(e); this.rub(last, p); last = p; if (++n % 4 === 0) this.dust(p); if (n % 7 === 0) blip('lepas'); if (n % 6 === 0 && this.clear() > this.opts.at) this.reveal(); });
    this.on(this.cv, 'pointerup pointercancel', () => { last = null; delete el.dataset.on; if (this.clear() > this.opts.at) this.reveal(); });
    this.own(() => { ro.disconnect(); this.cv.remove(); this.key.remove(); if (this.under) this.under.inert = false; }); this.foil();
  }
  at(e) { const r = this.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  foil() {
    const { cv, g, el } = this, w = el.clientWidth, hh = el.clientHeight, d = Math.min(2, devicePixelRatio || 1); if (!w || !hh || this.open) return;
    cv.width = w * d; cv.height = hh * d; g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over';
    const css = getComputedStyle(el), c = (n) => css.getPropertyValue(n).trim(), a = g.createLinearGradient(0, 0, 0, hh); a.addColorStop(0, css.getPropertyValue('--j')); a.addColorStop(1, c('--rt-foil-lit') || css.getPropertyValue('--j')); g.fillStyle = a; g.fillRect(0, 0, w, hh);
    g.globalAlpha = 0.16; g.fillStyle = '#fff'; for (let i = -hh; i < w + hh; i += 34) { g.beginPath(); g.moveTo(i, hh); g.lineTo(i + 15, hh); g.lineTo(i + 15 + hh * 0.6, 0); g.lineTo(i + hh * 0.6, 0); g.fill(); } g.globalAlpha = 1;
    g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 6; g.beginPath(); g.moveTo(18, 42); g.quadraticCurveTo(20, 21, 42, 19); g.lineTo(58, 19); g.moveTo(74, 19); g.lineTo(74.1, 19); g.stroke();
    const size = clamp(w / 9, 18, 40); g.font = `400 ${size}px ${c('--rt-font-display')}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = css.getPropertyValue('--j-on') || '#fff'; g.fillText(this.opts.label || t('scratch'), w / 2, hh / 2, w - 40);
  }
  rub(a, b) { const { g } = this; g.globalCompositeOperation = 'destination-out'; g.lineWidth = this.opts.brush * 2; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(...a); g.lineTo(b[0] + 0.01, b[1]); g.stroke(); }
  clear() { const { cv, g } = this, s = g.getImageData(0, 0, cv.width, cv.height).data, step = 4 * 61; let n = 0, all = 0; for (let i = 3; i < s.length; i += step) { all++; if (s[i] < 40) n++; } return n / all; }
  dust([x, y]) { if (reducedMotion()) return; const r = this.cv.getBoundingClientRect(); burst({ x: r.left + x, y: r.top + y }, { count: 2, power: 0.35, colors: [getComputedStyle(this.el).getPropertyValue('--j')] }); }
  reveal() {
    if (this.open) return; this.open = true; const focus = document.activeElement === this.key; this.el.dataset.open = ''; this.key.hidden = true; if (this.under) { this.under.inert = false; if (focus) { this.under.tabIndex = -1; this.under.focus(); } announce(this.under.textContent.trim().replace(/\s+/g, ' ')); }
    this.cv.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.12 }], { duration: reducedMotion() ? 1 : 420, fill: 'forwards', easing: 'ease-out' }); burst(this.el, { count: 34 }); blip('hore'); this.emit('reveal');
  }
  reset() { this.open = this.touched = false; delete this.el.dataset.open; this.key.hidden = false; if (this.under) this.under.inert = true; this.cv.getAnimations().forEach((a) => a.cancel()); this.foil(); }
});

/** <div class="rt-slide" data-rt="slide" data-done="Lunas">Geser buat bayar</div> → rt:slide, detail.wait(promise) */
register('slide', class extends Component {
  static defaults = { done: '', busy: '', shape: 'bulat', rasa: '' };
  constructor(el, o) {
    super(el, o); const p = this.opts; this.text = el.textContent.trim();
    this.face = h('i.rt-face.rt-face--flat', { dataset: { rt: 'face', shape: p.shape, mood: 'biasa', poke: 'false' } });
    this.knob = h('span.rt-slide__knob', { role: 'slider', tabindex: '0', 'aria-label': this.text, 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0' }, this.face);
    this.label = h('span.rt-slide__text', null, this.text); el.replaceChildren(h('span.rt-slide__fill'), this.label, this.knob); init(this.knob);
    this.s = spring({ x: 0 }, (v) => { el.style.setProperty('--x', `${v.x.toFixed(1)}px`); const k = this.room ? clamp(v.x / this.room, 0, 1) : 0; el.style.setProperty('--k', k.toFixed(3)); }, { stiff: 240, damp: 17 });
    let tapped = 0;
    this.on(this.knob, 'pointerdown', (e) => {
      if (e.button || this.state) return; e.preventDefault(); this.knob.focus({ preventScroll: true }); this.knob.setPointerCapture(e.pointerId); const flip = isRTL(el) ? -1 : 1, x0 = e.clientX, from = this.s.v.x; let moved = 0; el.dataset.drag = ''; this.live?.squish(0.5);
      const move = (ev) => { moved = Math.max(moved, Math.abs(ev.clientX - x0)); const x = clamp(from + (ev.clientX - x0) * flip, 0, this.room); this.s.set({ x }); this.tell(x); this.mood(x / this.room); };
      const up = (ev) => { this.knob.removeEventListener('pointermove', move); delete el.dataset.drag; if (ev.type === 'pointerup' && this.s.v.x > this.room * 0.86) return this.finish(); if (moved < 6 && ev.type === 'pointerup') { if (performance.now() - tapped < 2600) return this.finish(); tapped = performance.now(); this.live?.hop(0.7); this.say(t('tapAgain')); setTimeout(() => { if (!this.state) this.say(this.text); }, 2600); } else if (moved > 6) { this.live?.mood('sedih', 900); blip('yah'); } this.go(0); };
      this.knob.addEventListener('pointermove', move); this.knob.addEventListener('pointerup', up, { once: true }); this.knob.addEventListener('pointercancel', up, { once: true });
    });
    this.on(this.knob, 'keydown', (e) => {
      if (this.state) return; const f = isRTL(el) ? -1 : 1, d = { ArrowRight: f, ArrowUp: 1, ArrowLeft: -f, ArrowDown: -1 }[e.key];
      if (d) { e.preventDefault(); const x = clamp(this.s.goal.x + (d * this.room) / 8, 0, this.room); this.go(x); this.mood(x / this.room); if (x >= this.room - 1) this.finish(); } else if (e.key === 'End') { e.preventDefault(); this.finish(); } else if (e.key === 'Home' || (e.key === 'Escape' && this.s.goal.x > 0)) { e.preventDefault(); this.go(0); this.mood(0); } // Esc di titik awal dibiarkan lewat, misalnya untuk menutup dialog
    });
    this.own(() => { this.s.stop(); el.textContent = this.text; });
  }
  get room() { return this.el.clientWidth - this.knob.offsetWidth - 2 * this.pad; }
  get pad() { return parseFloat(getComputedStyle(this.el).getPropertyValue('--_pad')) || 6; }
  get live() { return get(this.face, 'face'); }
  /** Gambarnya menyusul pelan-pelan, tapi angka untuk pembaca layar langsung ke tujuan */
  go(x) { this.s.to({ x }); this.tell(x); }
  tell(x) { this.knob.setAttribute('aria-valuenow', Math.round(clamp(x / (this.room || 1), 0, 1) * 100)); }
  mood(k) { this.live?.mood(k > 0.8 ? 'girang' : k > 0.35 ? 'senang' : 'biasa'); this.live?.look(0.9, 0); }
  say(text) { this.label.textContent = text; }
  async finish() {
    if (this.state) return; this.state = 'busy'; this.go(this.room); this.mood(1); blip('nyala'); const jobs = [];
    this.emit('slide', { wait: (job) => jobs.push(job) }); this.el.dataset.state = 'busy'; this.knob.setAttribute('aria-disabled', 'true');
    try { if (jobs.length) { this.say(this.opts.busy || t('working')); this.live?.mood('mikir'); await Promise.all(jobs); } this.state = 'done'; this.el.dataset.state = 'done'; this.say(this.opts.done || t('ok')); announce(this.label.textContent); this.live?.mood('girang'); this.live?.hop(1.1); burst(this.el, { count: 30 }); blip('hore'); this.emit('done'); } catch { this.live?.mood('sedih', 1600); this.live?.shake(); blip('yah'); this.reset(); }
  }
  reset() { this.state = ''; delete this.el.dataset.state; this.knob.removeAttribute('aria-disabled'); this.say(this.text); this.go(0); if (this.live?.now !== 'sedih') this.mood(0); }
});

/** Stiker yang bisa dipindah. data-key="nama" mengingat letaknya. */
register('sticker', class extends Component {
  static defaults = { key: '' };
  constructor(el, o) {
    super(el, o); const box = el.closest('.rt-board') || el.offsetParent || el.parentElement, key = this.opts.key && `rt-stiker:${this.opts.key}`; let at = { x: 0, y: 0 };
    if (key) { try { at = JSON.parse(localStorage.getItem(key)) || at; } catch { /* diabaikan */ } }
    const tilt = parseFloat(getComputedStyle(el).getPropertyValue('--tilt')) || 0;
    const s = spring({ r: tilt, s: 1 }, (v) => { el.style.rotate = `${v.r.toFixed(2)}deg`; el.style.scale = v.s.toFixed(3); }, { stiff: 260, damp: 13 });
    const put = () => { el.style.translate = `${at.x.toFixed(1)}px ${at.y.toFixed(1)}px`; }, save = () => { if (key) try { localStorage.setItem(key, JSON.stringify(at)); } catch { /* diabaikan */ } this.emit('move', { ...at }); };
    const fit = (x, y) => { const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), cx = r.left + r.width / 2 - at.x, cy = r.top + r.height / 2 - at.y; return { x: clamp(x, b.left - cx + 8, b.right - cx - 8), y: clamp(y, b.top - cy + 8, b.bottom - cy - 8) }; };
    put(); s.set({ r: tilt, s: 1 }); if (!el.hasAttribute('tabindex')) el.tabIndex = 0; if (!el.hasAttribute('role')) el.setAttribute('role', 'group'); el.setAttribute('aria-roledescription', t('sticker'));
    this.on(el, 'pointerdown', (e) => {
      if (e.button) return; e.preventDefault(); el.focus({ preventScroll: true }); el.setPointerCapture(e.pointerId); const x0 = e.clientX - at.x, y0 = e.clientY - at.y; let lx = e.clientX; el.dataset.lift = ''; el.style.zIndex = Sticker.z = (Sticker.z || 10) + 1; s.to({ s: 1.12, r: tilt * 0.4 }); blip('colek');
      const move = (ev) => { at = fit(ev.clientX - x0, ev.clientY - y0); put(); s.to({ r: tilt * 0.4 + clamp((ev.clientX - lx) * 1.6, -22, 22) }); lx = ev.clientX; };
      const up = () => { el.removeEventListener('pointermove', move); delete el.dataset.lift; s.to({ s: 1, r: tilt }); s.kick({ s: -3 }); blip('cipak'); save(); };
      el.addEventListener('pointermove', move); el.addEventListener('pointerup', up, { once: true }); el.addEventListener('pointercancel', up, { once: true });
    });
    this.on(el, 'keydown', (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); const n = e.shiftKey ? 48 : 12; at = fit(at.x + d[0] * n, at.y + d[1] * n); put(); s.kick({ r: d[0] * 60 }); save(); });
    this.reset = () => { at = { x: 0, y: 0 }; put(); save(); }; this.own(() => { s.stop(); el.style.translate = el.style.rotate = el.style.scale = ''; });
  }
});
const Sticker = {};

/** Pita berjalan. Ikut ngebut dan miring saat halaman digulir. data-speed: piksel per detik, negatif berarti ke kanan */
register('marquee', class extends Component {
  static defaults = { speed: 60, skew: true };
  constructor(el, o) {
    super(el, o); const row = $('.rt-marquee__row', el), src = [...row.children]; this.row = row; const copies = [];
    const build = () => { // digandakan sampai dua kali lebar wadah supaya sambungannya tidak terlihat
      copies.splice(0).forEach((c) => c.remove()); this.anim?.cancel(); const gap = parseFloat(getComputedStyle(row).columnGap) || 0, one = src.reduce((n, c) => n + c.offsetWidth + gap, 0); if (!one) return; if (reducedMotion()) { if (el.scrollWidth > el.clientWidth && !el.hasAttribute('tabindex')) el.tabIndex = 0; return; }
      for (let n = Math.ceil(el.clientWidth / one) + 1; n > 0; n--) for (const c of src) { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.inert = true; k.removeAttribute('id'); copies.push(k); row.append(k); } init(row);
      const { speed } = this.opts, back = speed < 0; this.anim = row.animate([{ translate: `${back ? -one : 0}px` }, { translate: `${back ? 0 : -one}px` }], { duration: (one / Math.abs(speed || 60)) * 1000, iterations: Infinity }); if (this.off || !this.seen) this.anim.pause();
    };
    this.btn = h('button.rt-marquee__stop', { type: 'button', 'aria-label': t('pause'), onClick: () => this.pause(!this.off) }, icon('pause')); el.append(this.btn);
    let y = scrollY, boost = 0; const ease = () => { boost *= 0.9; if (this.anim) this.anim.playbackRate = 1 + Math.min(5, Math.abs(boost) * 0.09); const busy = Math.abs(boost) > 0.3;
      if (this.opts.skew) row.style.transform = busy ? `skewX(${-clamp(boost * 0.16, -9, 9).toFixed(2)}deg)` : ''; return busy; }; // barisnya yang miring, bukan tiap butir: hasilnya sama, tapi tidak ada yang digambar ulang
    this.on(window, 'scroll', () => { const d = scrollY - y; y = scrollY; if (!this.seen || reducedMotion()) return; if (Math.abs(boost) <= 0.3) tick(ease); boost = clamp(boost + d * 0.5, -60, 60); }, { passive: true });
    this.on(el, 'pointerenter focusin', (e) => { if (e.pointerType !== 'touch') this.anim?.pause(); }); this.on(el, 'pointerleave focusout', () => { if (!this.off && this.seen) this.anim?.play(); });
    const io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; if (this.seen && !this.off) this.anim?.play(); else this.anim?.pause(); }); io.observe(el);
    let w = 0; const ro = new ResizeObserver(() => { if (Math.abs(el.clientWidth - w) > 1) { w = el.clientWidth; build(); } }); ro.observe(el); document.fonts?.ready.then(build);
    this.own(() => { io.disconnect(); ro.disconnect(); this.anim?.cancel(); copies.forEach((c) => c.remove()); this.btn.remove(); });
  }
  pause(on = true) { this.off = on; if (on) this.anim?.pause(); else this.anim?.play(); this.btn.setAttribute('aria-label', on ? t('play') : t('pause')); this.btn.replaceChildren(icon(on ? 'play' : 'pause')); }
});

// Aksara yang hurufnya bersambung atau bertumpuk (Arab, Devanagari, Khmer, dan sejenisnya) bergerak per kata, sisanya per huruf utuh termasuk aksennya
const JOINED = /[\u0600-\u0DFF\u0F00-\u109F\u1780-\u18AF\uFB50-\uFDFF\uFE70-\uFEFF]/;
const letters = (w) => (JOINED.test(w) ? [w] : [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(w)].map((s) => s.segment));
/** Huruf jeli: jatuh satu per satu, lalu menghindar saat didekati. Teks aslinya tetap terbaca pembaca layar. */
register('letters', class extends Component {
  static defaults = { reach: 150, push: 1, drop: true };
  constructor(el, o) {
    super(el, o); this.text = el.textContent.trim().replace(/\s+/g, ' '); this.list = []; this.build(this.text, this.opts.drop);
    let x = 0, y = 0, q = false; const run = () => {
      q = false; const all = this.list.map((l) => l.el.getBoundingClientRect()), { reach, push } = this.opts;
      this.list.forEach((l, i) => { const r = all[i], dx = r.left + r.width / 2 - l.s.v.x - x, dy = r.top + r.height / 2 - l.s.v.y - y, d = Math.hypot(dx, dy) || 1, k = clamp(1 - d / reach, 0, 1) ** 2 * push; l.s.to({ x: (dx / d) * k * 34, y: (dy / d) * k * 34, r: (dx / d) * k * 24, s: 1 + k * 0.22 }); });
    };
    this.on(document, 'pointermove', (e) => { if (e.pointerType === 'touch' || !this.seen || reducedMotion()) return; x = e.clientX; y = e.clientY; if (!q) { q = true; raf(run); } }, { passive: true });
    this.on(el, 'pointerdown', (e) => { const l = this.list.find((i) => i.el === e.target); if (l) { l.s.kick({ y: -900, r: (Math.random() - 0.5) * 700 }); blip('colek'); } });
    const io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; el.toggleAttribute('data-live', this.seen); if (this.seen) el.dataset.in = ''; }); io.observe(el); this.own(() => { io.disconnect(); this.list.forEach((l) => l.s.stop()); el.removeAttribute('data-live'); el.textContent = this.text; });
  }
  build(text, drop) {
    this.list.forEach((l) => l.s.stop()); this.list = []; let n = 0;
    const words = text.split(' ').map((w) => h('span.rt-letters__word', { dir: 'auto' }, letters(w).map((c) => { const e = h('span.rt-letters__l', { style: { '--n': n++ } }, c); this.list.push({ el: e, s: spring({ x: 0, y: 0, r: 0, s: 1 }, (v) => { e.style.transform = `translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px) rotate(${v.r.toFixed(1)}deg) scale(${v.s.toFixed(3)})`; }, { stiff: 210, damp: 13 }) }); return e; })));
    const out = h('span', { 'aria-hidden': 'true', dir: 'auto', class: drop ? 'rt-letters__in' : '' }); words.forEach((w, i) => out.append(...(i ? [' ', w] : [w]))); this.el.replaceChildren(h('span.rt-sr', null, text), out);
  }
  /** Ganti kata: huruf lama melompat keluar, yang baru jatuh */
  set(text) {
    if (text === this.text) return this; this.text = text; const old = this.el.lastElementChild; if (reducedMotion()) { this.build(text, false); return this; }
    const r = old.getBoundingClientRect(), host = this.el.getBoundingClientRect(), ghost = old.cloneNode(true); ghost.className = 'rt-letters__out'; ghost.style.cssText = `left:${r.left - host.left}px;top:${r.top - host.top}px;width:${r.width}px`;
    this.build(text, true); this.el.append(ghost); setTimeout(() => ghost.remove(), 520); return this;
  }
});

/** Obrolan: Raut.chat('#el').say('Halo', { me: true }) · .typing(true) · kirim lewat form di dalamnya → rt:send */
register('chat', class extends Component {
  constructor(el, o) {
    super(el, o); this.log = $('.rt-chat__log', el) || el; for (const [k, v] of Object.entries({ role: 'log', tabindex: '0', 'aria-label': t('messages') })) if (!this.log.hasAttribute(k)) this.log.setAttribute(k, v);
    const form = $('form', el); if (form) this.on(form, 'submit', (e) => { e.preventDefault(); const f = $('input, textarea', form), text = f.value.trim(); if (!text) { f.focus(); return; } this.say(text, { me: true }); f.value = ''; f.dispatchEvent(new Event('input', { bubbles: true })); this.emit('send', { text }); });
    this.down(false);
  }
  down(smooth = true) { this.log.scrollTo({ top: this.log.scrollHeight, behavior: smooth && !reducedMotion() ? 'smooth' : 'instant' }); }
  /** say(teks, { me, name, mood, rasa, react }) */
  say(text, { me = false, name = '', mood = '', rasa = '' } = {}) {
    this.typing(false); const b = h(`div.rt-bubble${me ? '.rt-bubble--me' : ''}`, { dataset: { in: '', ...(rasa ? { rasa } : {}) } }, mood && !me && h('i.rt-muka', { dataset: { mood }, 'aria-hidden': 'true' }), name && h('b', null, name), h('p', null, text)); this.log.append(b); this.down(); blip(me ? 'lepas' : 'colek'); return b;
  }
  typing(on = true, mood = '') { this.dots?.remove(); this.dots = null; if (on) { this.dots = h('div.rt-bubble.rt-bubble--typing', { dataset: { in: '' }, role: 'img', 'aria-label': t('typing') }, mood && h('i.rt-muka', { dataset: { mood }, 'aria-hidden': 'true' }), h('span', null, h('i'), h('i'), h('i'))); this.log.append(this.dots); this.down(); } return this; }
});
