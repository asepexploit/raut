// Raut · pit: kolam fisika. Isinya jatuh, memantul, bertumpuk, dan bisa dilempar. Tanpa pustaka tambahan.
import { Component, register, clamp, get, reducedMotion } from '../core/core.js';
import { tick } from '../core/spring.js';
import { shapeOf } from '../core/moods.js';
import { blip } from './juice.js';

/* Setiap isi dianggap lingkaran atau kapsul (ruas garis dengan ketebalan). Angkanya: besar badan wajah di dalam kotaknya */
const FILL = { bulat: 0.85, kotak: 0.86, bunga: 0.9, awan: 0.84, bintang: 0.76, tetes: 0.85, hati: 0.84, permen: 0.9 };
const STEP = 1 / 120, SLOP = 0.6;

/** <div class="rt-pit" data-rt="pit"> anak-anaknya jadi benda </div> */
register('pit', class extends Component {
  static defaults = { gravity: 2300, bounce: 0.36, upright: 0.5, grab: true, scroll: true, delay: 70 };
  constructor(el, o) {
    super(el, o); this.bodies = []; this.quiet = 0; this.age = 0; this.off = false;
    // Wadah dan setiap isinya diukur ulang saat ukurannya berubah. Yang disembunyikan (display: none) tidak ikut dihitung, dan jatuh dari atas begitu muncul lagi
    this.ro = new ResizeObserver(() => { const w = this.w, fit = this.size(); let moved = fit; this.bodies.forEach((b, n) => { const was = b.on, grew = b.measure(); if (!b.on) return; if (!was || !w) { this.drop(b, n); moved = true; } else { if (fit) b.x = (b.x / w) * this.w; b.x = clamp(b.x, b.reach, Math.max(b.reach, this.w - b.reach)); b.y = Math.min(b.y, this.h - b.r); moved ||= grew; } }); if (!moved) return; if (reducedMotion()) this.settle(); else this.wake(); }); this.ro.observe(el);
    const kids = [...el.children]; el.dataset.ready = ''; this.size(); kids.forEach((k, i) => this.add(k, i));
    const io = new IntersectionObserver(([e]) => { this.seen = e.isIntersecting; el.toggleAttribute('data-live', this.seen); if (this.seen) this.wake(); }); io.observe(el);
    if (this.opts.grab) this.on(el, 'pointerdown', (e) => this.take(e));
    if (this.opts.scroll) { let y = scrollY; this.on(window, 'scroll', () => { const d = clamp(scrollY - y, -80, 80); y = scrollY; if (!this.seen || this.off || Math.abs(d) < 12) return; for (const b of this.bodies) b.vy -= Math.abs(d) * (1.5 + b.k * 2.5); this.wake(); }, { passive: true }); }
    this.own(() => { io.disconnect(); this.ro.disconnect(); this.stop?.(); delete el.dataset.ready; el.removeAttribute('data-live'); for (const b of this.bodies) b.el.style.translate = b.el.style.rotate = ''; });
    const mo = new MutationObserver((list) => { for (const m of list) { m.addedNodes.forEach((n, i) => { if (n.nodeType === 1 && !this.bodies.some((b) => b.el === n)) this.add(n, i); }); m.removedNodes.forEach((n) => { if (n.nodeType === 1 && n.parentElement !== el) { this.ro.unobserve(n); this.bodies = this.bodies.filter((b) => b.el !== n); this.wake(); } }); } if (reducedMotion()) this.settle(); }); mo.observe(el, { childList: true }); this.own(() => mo.disconnect());
    if (reducedMotion()) this.settle();
  }
  size() { this.nook = (parseFloat(getComputedStyle(this.el).borderBottomLeftRadius) || 0) * 0.7; const w = this.el.clientWidth, h = this.el.clientHeight, same = w === this.w && h === this.h; this.w = w; this.h = h; return !same; }
  /** Tambah benda baru dari atas */
  add(node, i = 0) {
    if (this.bodies.some((b) => b.el === node)) return null; const { opts } = this;
    const b = {
      el: node, k: Math.random(), a: (Math.random() - 0.5) * 1.1, hit: 0, wait: i * opts.delay / 1000,
      measure() {
        const W = node.offsetWidth, Hh = node.offsetHeight; if (W === this.W && Hh === this.H) return false; const face = node.matches('.rt-face'), long = Math.max(W, Hh) / (Math.min(W, Hh) || 1); this.W = W; this.H = Hh; this.on = W > 0 && Hh > 0; this.turn = Hh > W * 1.18 ? Math.PI / 2 : 0;
        this.r = (long > 1.18 ? Math.min(W, Hh) / 2 : (W + Hh) / 4) * (face ? FILL[shapeOf(node.dataset.shape) || 'bulat'] : 1); this.half = long > 1.18 ? Math.abs(W - Hh) / 2 : 0; this.reach = this.r + this.half;
        const m = Math.PI * this.r ** 2 + 4 * this.r * this.half || 1; this.im = 1 / m; this.ii = 1 / (this.half ? (m * ((2 * this.reach) ** 2 + (2 * this.r) ** 2)) / 12 : m * this.r ** 2 * 0.5 || 1); return true;
      },
      ends() { if (!this.half) return [[this.x, this.y]]; const c = Math.cos(this.a + this.turn) * this.half, s = Math.sin(this.a + this.turn) * this.half; return [[this.x - c, this.y - s], [this.x + c, this.y + s]]; },
      // Letaknya lewat translate dan rotate, bukan transform. transform dan scale dibiarkan bebas buat isinya sendiri: kalau tidak, tombol yang penyet
      // waktu ditekan ikut mengalikan letaknya dan melompat dari bawah kursor, jadi kliknya tidak pernah sampai
      draw() { node.style.translate = `${(this.x - this.W / 2).toFixed(2)}px ${(this.y - this.H / 2).toFixed(2)}px`; node.style.rotate = `${this.a.toFixed(4)}rad`; },
    };
    if (node.parentElement !== this.el) this.el.append(node); b.measure(); this.drop(b, this.bodies.length); this.bodies.push(b); this.ro.observe(node); b.draw(); this.wake(); return b;
  }
  /** Taruh di atas kolam, siap jatuh */
  drop(b, n = 0) { const cols = Math.max(1, Math.round(this.w / ((b.reach || 40) * 2.4))); b.x = clamp((((n % cols) + 0.5 + (Math.random() - 0.5) * 0.5) / cols) * this.w, b.reach, Math.max(b.reach, this.w - b.reach)); b.y = -b.reach - 20 - Math.floor(n / cols) * b.reach * 1.2; b.vx = (Math.random() - 0.5) * 120; b.vy = 0; b.w = (Math.random() - 0.5) * 3; }
  remove(node) { this.ro.unobserve(node); this.bodies = this.bodies.filter((b) => b.el !== node); node.remove(); this.wake(); }
  wake() { this.quiet = 0; this.age = 0; if (this.off || !this.seen || this.stop || reducedMotion()) return; let left = 0; const go = (dt) => { left = Math.min(left + dt, 0.05); while (left >= STEP) { this.step(); left -= STEP; } for (const b of this.bodies) b.draw(); if (this.quiet > 0.5 || !this.seen || this.off) { this.stop = null; return false; } return true; }; const halt = tick(go); this.stop = () => { halt(); this.stop = null; }; }
  pause() { this.off = true; } play() { this.off = false; this.wake(); }
  /** Semua benda melompat, atau hanya yang berada di antara `from` dan `to` (piksel dari kiri) */
  shake(power = 1, { from = -Infinity, to = Infinity } = {}) { for (const b of this.bodies) { if (b.x < from || b.x > to) continue; b.vy -= (500 + b.k * 700) * power; b.vx += (b.k - 0.5) * 900 * power; b.w += (b.k - 0.5) * 14 * power; } this.wake(); return this; }
  /** Tanpa animasi: hitung sampai diam, lalu gambar sekali */
  settle() { this.quiet = 0; this.age = 0; for (const b of this.bodies) b.wait = 0; for (let i = 0; i < 1400 && this.quiet < 0.4; i++) this.step(true); for (const b of this.bodies) b.draw(); }

  step(silent) {
    const { gravity, bounce, upright } = this.opts, dt = STEP, here = this.bodies.filter((b) => b.on), list = here.filter((b) => (b.wait > 0 ? ((b.wait -= dt), false) : true)), hits = [];
    // Sudah lama nggak diganggu: makin berat geraknya, jadi pasti tidur dan berhenti makan baterai
    this.age = this.held || list.length < here.length ? 0 : this.age + dt; const drag = 1 - clamp((this.age - 1.8) * 2.4, 0, 9) * dt;
    for (const b of list) {
      b.vy += gravity * dt; if (upright) { const a = ((b.a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI; b.w += (-a * 46 * upright - b.w * 2.2 * upright) * dt; } b.vx *= (1 - 0.25 * dt) * drag; b.vy *= drag; b.w *= (1 - 0.8 * dt) * drag;
      const g = this.held; if (g?.b === b) { const c = Math.cos(b.a), s = Math.sin(b.a), rx = g.lx * c - g.ly * s, ry = g.lx * s + g.ly * c, ix = clamp((g.x - b.x - rx) * 16, -2600, 2600) - (b.vx - b.w * ry), iy = clamp((g.y - b.y - ry) * 16, -2600, 2600) - (b.vy + b.w * rx); b.vx += ix * 0.3; b.vy += iy * 0.3; b.w += (rx * iy - ry * ix) * b.ii * 0.3 / b.im * 0.5; b.w *= 0.96; }
    }
    const touch = (a, b, nx, ny, px, py, deep) => { // normal dari a ke b; b null berarti dinding
      const ax = px - a.x, ay = py - a.y, bx = b ? px - b.x : 0, by = b ? py - b.y : 0, an = ax * ny - ay * nx, bn = bx * ny - by * nx, at = ax * nx + ay * ny, bt = bx * nx + by * ny;
      const c = { a, b, nx, ny, ax, ay, bx, by, jn: 0, jt: 0, mn: 1 / (a.im + an * an * a.ii + (b ? b.im + bn * bn * b.ii : 0)), mt: 1 / (a.im + at * at * a.ii + (b ? b.im + bt * bt * b.ii : 0)), push: Math.min(420, Math.max(0, deep - SLOP) * 0.18 / dt) };
      const v = this.speed(c); c.back = v < -90 ? -v * bounce : 0; hits.push(c); if (!silent && v < -260) this.thud(a, b, -v, ny);
    };
    list.forEach((a, i) => {
      const q = this.nook;
      for (const [x, y] of a.ends()) {
        if (q > a.r && y > this.h - q && (x < q || x > this.w - q)) { const cx = x < q ? q : this.w - q, dx = x - cx, dy = y - this.h + q, d = Math.hypot(dx, dy) || 1; if (d + a.r > q) touch(a, null, dx / d, dy / d, x + (dx / d) * a.r, y + (dy / d) * a.r, d + a.r - q); } // sudut wadah yang membulat
        if (y + a.r > this.h) touch(a, null, 0, 1, x, this.h, y + a.r - this.h); if (x - a.r < 0) touch(a, null, -1, 0, 0, y, a.r - x); if (x + a.r > this.w) touch(a, null, 1, 0, this.w, y, x + a.r - this.w);
      }
      for (let j = i + 1; j < list.length; j++) {
        const b = list[j], far = a.reach + b.reach; if (Math.abs(a.x - b.x) > far || Math.abs(a.y - b.y) > far) continue; const A = a.ends(), B = b.ends(), sum = a.r + b.r;
        const near = ([x, y], S) => { if (S.length < 2) return S[0]; const [p, q] = S, dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1); return [p[0] + dx * t, p[1] + dy * t]; };
        const meet = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy); if (d >= sum) return; const nx = d > 0.01 ? dx / d : 0, ny = d > 0.01 ? dy / d : 1; touch(a, b, nx, ny, p[0] + nx * (a.r - (sum - d) / 2), p[1] + ny * (a.r - (sum - d) / 2), sum - d); };
        for (const p of A) meet(p, near(p, B)); if (A.length > 1 || B.length > 1) for (const q of B) meet(near(q, A), q);
      }
    });
    for (let n = 0; n < 8; n++) for (const c of hits) {
      const { a, b, nx, ny } = c; let j = (Math.max(c.back, c.push) - this.speed(c)) * c.mn; const was = c.jn; c.jn = Math.max(0, was + j); j = c.jn - was; this.kick(c, nx * j, ny * j);
      const tx = -ny, ty = nx, vt = (b ? (b.vx - b.w * c.by) * tx + (b.vy + b.w * c.bx) * ty : 0) - ((a.vx - a.w * c.ay) * tx + (a.vy + a.w * c.ax) * ty), max = c.jn * 0.45, old = c.jt; c.jt = clamp(old - vt * c.mt, -max, max); const f = c.jt - old; this.kick(c, tx * f, ty * f);
    }
    let fast = 0; for (const b of list) { b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; if (!Number.isFinite(b.x + b.y + b.a)) { b.a = 0; this.drop(b, b.k * 9 | 0); } b.hit = Math.max(0, b.hit - dt); fast = Math.max(fast, Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.w) * b.r * 0.6); }
    this.quiet = fast < 13 && !this.held && list.length === here.length ? this.quiet + dt : 0;
  }
  speed({ a, b, nx, ny, ax, ay, bx, by }) { return (b ? (b.vx - b.w * by) * nx + (b.vy + b.w * bx) * ny : 0) - (a.vx - a.w * ay) * nx - (a.vy + a.w * ax) * ny; }
  kick({ a, b, ax, ay, bx, by }, x, y) { a.vx -= x * a.im; a.vy -= y * a.im; a.w -= (ax * y - ay * x) * a.ii; if (b) { b.vx += x * b.im; b.vy += y * b.im; b.w += (bx * y - by * x) * b.ii; } }
  /** Benturan keras: badan jelinya penyok */
  thud(a, b, v, ny) {
    if (!b && ny > 0.7 && !a.hit) this.emit('land', { item: a.el, x: a.x, power: Math.min(1, v / 1700) });
    for (const x of [a, b]) if (x && !x.hit) { x.hit = 0.12; get(x.el, 'face')?.squish(Math.min(0.7, v / 1900)); } if (v > 700) blip('lepas');
  }

  take(e) {
    const node = [...this.el.children].find((k) => k.contains(e.target)), b = this.bodies.find((x) => x.el === node); if (!b || e.button) return;
    const at = (ev) => { const r = this.el.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; }, [x, y] = at(e), c = Math.cos(-b.a), s = Math.sin(-b.a), dx = x - b.x, dy = y - b.y, x0 = e.clientX, y0 = e.clientY; let far = 0;
    this.held = { b, lx: dx * c - dy * s, ly: dx * s + dy * c, x, y }; b.wait = 0; node.dataset.held = ''; node.style.zIndex = '2'; const ac = new AbortController(), o = { signal: ac.signal };
    addEventListener('pointermove', (ev) => { if (ev.pointerId !== e.pointerId) return; far = Math.max(far, Math.hypot(ev.clientX - x0, ev.clientY - y0)); const [mx, my] = at(ev); if (this.held) { this.held.x = clamp(mx, 4, this.w - 4); this.held.y = my; } this.wake(); }, o);
    const drop = () => { ac.abort(); this.held = null; delete node.dataset.held; node.style.zIndex = ''; b.vx = clamp(b.vx, -2400, 2400); b.vy = clamp(b.vy, -2400, 2400); if (far < 6) { b.vy -= 620; b.w += (b.k - 0.5) * 9; } else { const stop = (ev) => { ev.preventDefault(); ev.stopPropagation(); }; this.el.addEventListener('click', stop, { capture: true, once: true }); setTimeout(() => this.el.removeEventListener('click', stop, { capture: true }), 60); this.emit('throw', { item: node }); } this.wake(); };
    addEventListener('pointerup', drop, o); addEventListener('pointercancel', drop, o); this.own(() => ac.abort()); this.wake();
  }
});
