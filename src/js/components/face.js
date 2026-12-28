// Raut · face: wajah yang melirik, berkedip, bisa dicolek, dan ikut menonton formulir
import { $, Component, register, clamp, reducedMotion, uid } from '../core/core.js';
import { spring } from '../core/spring.js';
import { MOODS, SHAPES, moodOf, parts, pose, shapeOf } from '../core/moods.js';
import { blip } from './juice.js';

const NS = 'http://www.w3.org/2000/svg';
const s = (tag, attrs = {}, ...kids) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids); return e; };

/** Tulis atribut hanya bila nilainya berubah: kedipan cukup menyentuh mata */
const put = (e, k, x) => { const was = e.rt ??= {}; if (was[k] !== x) { was[k] = x; e.setAttribute(k, x); } };

/** Satu kedipan: enam gambar sudah kelihatan mulus, sisanya cuma membebani GPU */
const BLINK = [0.55, 1, 1, 0.6, 0.25, 0];

/* Mata digambar ulang paling rapat tiap 12 ms: di layar 144 Hz bebannya tinggal separuh, di 60 Hz tidak berubah */
const wet = new Set(); let booked = false;
const book = () => { if (wet.size && !booked) { booked = true; requestAnimationFrame(paint); } };
function paint(now) { booked = false; for (const f of wet) if (now - f.at > 12) { f.at = now; wet.delete(f); f.draw(); } book(); }

/* Satu pendengar pointer dan satu pengamat layar untuk semua wajah */
const all = new Set(), owner = new WeakMap(); let px = 0, py = 0, queued = false, sight;
function wire() {
  if (sight) return;
  // data-live menyalakan lapisan GPU-nya. Muka yang jauh dari layar tidak memegang lapisan, jadi tidak ikut membebani setiap bingkai
  sight = new IntersectionObserver((list) => { for (const e of list) { const f = owner.get(e.target); if (f) { f.seen = e.isIntersecting; e.target.toggleAttribute('data-live', f.seen); } } }, { rootMargin: '160px' });
  document.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; if (!queued) { queued = true; requestAnimationFrame(follow); } }, { passive: true });
  document.addEventListener('pointerleave', () => { for (const f of all) f.look(0, 0); });
}
function follow() {
  queued = false;
  const list = [...all].filter((f) => f.seen && f.opts.look && !f.busy), box = list.map((f) => f.el.getBoundingClientRect()); // baca dulu, baru tulis
  list.forEach((f, i) => { const r = box[i]; if (r.width) f.gaze(px, py, r); });
}

/** <i class="rt-face" data-rt="face" data-shape="bunga" data-mood="senang"></i> */
register('face', class extends Component {
  static defaults = { mood: 'biasa', shape: 'bulat', look: true, poke: true, idle: 0, watch: '' };
  constructor(el, o) {
    super(el, o); wire(); all.add(this);
    this.base = moodOf(this.opts.mood); this.now = this.base; this.blink = 0; this.seen = false; this.pokes = []; this.at = 0;
    const id = uid('muka');
    const body = s('svg', { viewBox: '0 0 200 200', class: 'rt-face__body', 'aria-hidden': 'true' });
    body.innerHTML = `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--j-top)"/><stop offset=".62" stop-color="var(--j)"/></linearGradient><radialGradient id="${id}b" cx=".5" cy="1.02" r=".64"><stop offset="0" stop-color="var(--j-glow)"/><stop offset=".34" stop-color="var(--j-glow)" stop-opacity=".86"/><stop offset="1" stop-color="var(--j-glow)" stop-opacity="0"/></radialGradient><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="var(--j-rim)" stop-opacity="0"/><stop offset=".86" stop-color="var(--j-rim)"/></linearGradient><clipPath id="${id}d"><path data-b/></clipPath><filter id="${id}e" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><path data-b fill="url(#${id}a)"/><path data-b fill="url(#${id}b)"/><g clip-path="url(#${id}d)"><path data-b fill="none" stroke="var(--j-edge)" stroke-width="12" opacity=".5" filter="url(#${id}e)"/><path data-b fill="none" stroke="url(#${id}c)" stroke-width="15" filter="url(#${id}e)" transform="translate(0 -5)"/></g><path fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity="calc(.94*var(--rt-gloss))"/><circle r="5.6" fill="#fff"/>`;
    this.skin = { body: [...body.querySelectorAll('[data-b]')], shine: body.lastElementChild.previousElementSibling, dot: body.lastElementChild };
    this.art = s('svg', { viewBox: '0 0 200 200', class: 'rt-face__art', 'aria-hidden': 'true' });
    this.map = new Map();
    for (const [name, tag, fixed] of parts(pose('biasa'))) { const e = s(tag, fixed); this.map.set(name, e); this.art.append(e); }
    this.rig = document.createElement('span'); this.rig.className = 'rt-face__rig'; this.rig.append(body, this.art);
    this.cast = document.createElement('span'); this.cast.className = 'rt-face__cast';
    el.replaceChildren(this.cast, this.rig);
    if (!el.hasAttribute('role')) { if (el.hasAttribute('aria-label')) el.setAttribute('role', 'img'); else el.setAttribute('aria-hidden', 'true'); }

    const later = () => { wet.add(this); book(); };
    this.face = spring(pose(this.base), later, { stiff: 300, damp: 21 });
    this.look0 = spring({ x: 0, y: 0 }, later, { stiff: 170, damp: 20 });
    this.body = spring({ sq: 0, r: 0, x: 0, y: 0 }, (v) => this.move(v), { stiff: 330, damp: 11 });
    this.shape(this.opts.shape); this.face.set(pose(this.base)); this.move(this.body.v);

    owner.set(el, this); sight.observe(el);
    const mo = new MutationObserver(() => { const m = moodOf(el.dataset.mood || 'biasa'); if (m !== this.base) this.mood(m); this.shape(el.dataset.shape); }); mo.observe(el, { attributes: true, attributeFilter: ['data-mood', 'data-shape'] });
    this.own(() => { sight.unobserve(el); owner.delete(el); mo.disconnect(); all.delete(this); wet.delete(this); clearTimeout(this.t1); clearTimeout(this.t2); clearTimeout(this.t3); clearTimeout(this.t4); clearTimeout(this.t5); this.face.stop(); this.look0.stop(); this.body.stop(); el.removeAttribute('data-live'); el.replaceChildren(); });
    this.wink();
    if (this.opts.poke) this.on(el, 'pointerdown', (e) => { if (!e.button) this.poke(e); });
    if (this.opts.idle) this.nap();
    if (this.opts.watch) this.watch(this.opts.watch);
  }
  draw() {
    const v = { ...this.face.v }; v.lx = clamp(v.lx + this.look0.v.x, -1.15, 1.15); v.ly = clamp(v.ly + this.look0.v.y, -1.15, 1.15);
    for (const [name, , , move, show] of parts(v, this.cy, this.blink)) {
      const e = this.map.get(name), on = show >= 0.02; if (e.rtOn !== on) { e.rtOn = on; e.style.display = on ? '' : 'none'; } if (!on) continue;
      put(e, 'opacity', +Math.min(1, show).toFixed(2)); for (const k in move) put(e, k, move[k]);
    }
  }
  move({ sq, r, x, y }) {
    this.rig.style.transform = `translate(${x.toFixed(2)}%, ${y.toFixed(2)}%) rotate(${r.toFixed(2)}deg) scale(${(1 + sq * 0.01).toFixed(4)}, ${(1 - sq * 0.0115).toFixed(4)})`;
    this.cast.style.transform = `translateX(${x.toFixed(2)}%) scale(${clamp(1 + y * 0.012 + sq * 0.006, 0.4, 1.3).toFixed(3)})`;
  }
  /** Ganti suasana hati. mood('kaget', 800) kembali sendiri setelah 800 ms */
  mood(name, ms) {
    const m = moodOf(name); clearTimeout(this.t2);
    if (!ms) { this.base = m; if (this.el.dataset.mood !== m) this.el.dataset.mood = m; } else this.t2 = setTimeout(() => this.mood(this.base), ms);
    if (m !== this.now) { this.now = m; this.face.to(pose(m)); this.body.kick({ sq: ms ? 90 : 130 }); this.emit('mood', { mood: m }); }
    return this;
  }
  /** Ganti badan: penyok dulu, lalu mengembang jadi bentuk baru */
  shape(name) {
    name = shapeOf(name) || (this.form ? '' : 'bulat'); if (!name || name === this.form) return this;
    const first = !this.form, [d, shine, [x, y], cy] = SHAPES[name]; this.form = name; if (!first && this.el.dataset.shape !== name) this.el.dataset.shape = name;
    const put = () => { this.skin.body.forEach((p) => p.setAttribute('d', d)); this.skin.shine.setAttribute('d', shine); this.skin.dot.setAttribute('cx', x); this.skin.dot.setAttribute('cy', y); this.cy = cy; this.draw(); };
    clearTimeout(this.t4); if (first || reducedMotion()) put(); else { this.body.kick({ sq: 700 }); this.t4 = setTimeout(put, 80); }
    return this;
  }
  /** Lirik ke titik layar */
  gaze(x, y, r = this.el.getBoundingClientRect()) { const dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260); this.look((dx / d) * k, (dy / d) * k); }
  look(x, y) { if (this.now === 'tidur') { x = 0; y = 0; } this.look0.to({ x: x * 0.95, y: y * 0.9 }); return this; }
  squish(power = 1) { this.body.kick({ sq: 420 * power }); return this; }
  hop(power = 1) { this.body.kick({ y: -560 * power, sq: -160 * power }); return this; }
  shake() { this.body.kick({ r: 260, x: 190 }); return this; }
  nod() { this.look0.kick({ y: 14 }); return this; }
  poke(e) {
    const t = performance.now(); this.pokes = [...this.pokes.filter((x) => t - x < 2600), t];
    const r = this.el.getBoundingClientRect(), side = e?.clientX ? clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5) : 0;
    this.squish(1.15); this.body.kick({ r: -side * 220 }); blip('colek');
    if (this.pokes.length > 5) { this.mood('marah', 2200); this.shake(); this.pokes = []; } else { this.mood('kaget', 420); clearTimeout(this.t3); this.t3 = setTimeout(() => { if (this.now !== 'marah') this.mood('girang', 1100); }, 430); }
    this.emit('poke', { count: this.pokes.length });
  }
  wink() {
    this.t1 = setTimeout(() => {
      this.wink(); if (!this.seen || document.hidden || reducedMotion()) return;
      let n = 0; const next = () => { this.blink = BLINK[n++]; this.draw(); if (n < BLINK.length) this.t5 = setTimeout(next, 32); }; next();
    }, 1800 + Math.random() * 4200);
  }
  /** Tertidur bila pointer dan papan ketik diam selama `idle` detik */
  nap() {
    const ms = Math.max(3, this.opts.idle) * 1000; let last = performance.now(), asleep = false;
    const wake = () => { last = performance.now(); if (asleep) { asleep = false; this.mood('kaget', 500); this.hop(0.6); } };
    this.on(document, 'pointermove pointerdown keydown', wake, { passive: true });
    const id = setInterval(() => { if (!asleep && performance.now() - last > ms && this.now === this.base) { asleep = true; this.now = 'tidur'; this.face.to(pose('tidur')); this.look(0, 0); } }, 1000); this.own(() => clearInterval(id));
  }
  /** Menonton formulir: melirik ke kursor teks, tutup mata saat sandi diketik, sedih saat ada yang salah */
  watch(target) {
    const box = $(target); if (!box) return; const pen = document.createElement('canvas').getContext('2d');
    const secret = (i) => i.type === 'password' || i.dataset.rtSecret !== undefined;
    const react = (i) => {
      if (!i.matches?.('input, textarea')) return; this.busy = true;
      const isPass = secret(i) || i.closest('[data-rt~="password"]');
      if (isPass) { this.mood(i.type === 'password' ? 'malu' : 'intip'); this.look0.to({ x: i.type === 'password' ? 0 : 0.2, y: 0.2 }); return; }
      const r = i.getBoundingClientRect(), css = getComputedStyle(i); pen.font = css.font; const upto = i.value.slice(0, i.selectionEnd ?? undefined);
      this.mood(this.opts.mood); this.gaze(Math.min(r.right, r.left + parseFloat(css.paddingLeft) + pen.measureText(upto).width), r.top + r.height / 2);
    };
    this.on(box, 'focusin input click keyup', (e) => react(e.target));
    this.on(box, 'rt:peek', (e) => react($('input', e.target)));
    this.on(box, 'focusout', () => { setTimeout(() => { if (!box.contains(document.activeElement)) { this.busy = false; this.look(0, 0); this.mood(this.opts.mood); } }, 60); });
    this.on(box, 'rt:invalid', () => { this.mood('sedih', 2200); this.shake(); }); this.on(box, 'invalid', () => { this.mood('sedih', 2200); this.shake(); }, { capture: true });
  }
});

export const moods = Object.keys(MOODS), shapes = Object.keys(SHAPES);
