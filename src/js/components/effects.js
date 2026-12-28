// Raut · efek yang butuh JS: cahaya mengikuti pointer, magnet, tahan-untuk-konfirmasi
import { Component, register, clamp, reducedMotion, upgrade } from '../core/core.js';
import { confirm } from './overlay.js';
import { t } from '../core/i18n.js';

/* Kilau tanpa akhir digambar ulang tiap frame, jadi berhenti dulu selama di luar layar */
let sight;
upgrade('.rt-slide__text, .rt-sticker--holo', (el) => (sight ??= new IntersectionObserver((list) => { for (const e of list) e.target.style.animationPlayState = e.isIntersecting ? '' : 'paused'; })).observe(el));

/** data-rt="pointer" pada elemen, atau pada pembungkus agar semua .rt-card--spot di dalamnya menyala bersama */
register('pointer', class extends Component {
  constructor(el, o) {
    super(el, o);
    const many = !el.matches('.rt-card--spot, .rt-card--tilt, .rt-fx-trace, .rt-btn');
    const list = () => (many ? [...el.querySelectorAll('.rt-card--spot, .rt-card--tilt')] : [el]);
    let frame, cards = [];
    this.on(el, 'pointerenter', (e) => { if (e.pointerType !== 'touch') cards = list().map((c) => [c, null]); });
    this.on(el, 'pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      if (!cards.length) cards = list().map((c) => [c, null]);
      const { clientX: x, clientY: y } = e;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        // Baca semua kotak dulu, baru tulis, supaya tata letak tidak dihitung berulang.
        const rects = cards.map(([c]) => c.getBoundingClientRect()), still = reducedMotion();
        cards.forEach(([c], i) => {
          const r = rects[i], s = c.style, over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
          s.setProperty('--rt-px', `${(x - r.left).toFixed(1)}px`); s.setProperty('--rt-py', `${(y - r.top).toFixed(1)}px`); s.setProperty('--rt-pon', 1);
          if (c.matches('.rt-card--tilt')) { s.setProperty('--rt-rx', over && !still ? clamp(((y - r.top) / r.height) * 2 - 1, -1, 1).toFixed(3) : 0); s.setProperty('--rt-ry', over && !still ? clamp(((x - r.left) / r.width) * 2 - 1, -1, 1).toFixed(3) : 0); }
          c.dataset.pointer = 'on';
        });
      });
    }, { passive: true });
    this.on(el, 'pointerleave', () => { cancelAnimationFrame(frame); for (const [c] of cards) { c.style.setProperty('--rt-pon', 0); c.style.setProperty('--rt-rx', 0); c.style.setProperty('--rt-ry', 0); delete c.dataset.pointer; } cards = []; });
  }
});

/** data-rt="magnet" data-pull="0.25" : tombol tertarik halus ke arah pointer */
register('magnet', class extends Component {
  static defaults = { pull: 0.22, reach: 28 };
  constructor(el, o) {
    super(el, o);
    const { pull, reach } = this.opts; let on = false;
    const rest = () => { if (!on) return; on = false; el.style.transition = 'translate var(--rt-t-4) var(--rt-spring)'; el.style.translate = ''; };
    this.on(document, 'pointermove', (e) => {
      if (e.pointerType !== 'mouse' || reducedMotion()) return;
      const r = el.getBoundingClientRect(), tx = parseFloat(el.style.translate) || 0, ty = parseFloat(el.style.translate.split(' ')[1]) || 0;
      const l = r.left - tx, tp = r.top - ty;
      if (e.clientX < l - reach || e.clientX > l + r.width + reach || e.clientY < tp - reach || e.clientY > tp + r.height + reach) return rest();
      on = true; el.style.transition = 'translate 90ms linear';
      el.style.translate = `${((e.clientX - l - r.width / 2) * pull).toFixed(1)}px ${((e.clientY - tp - r.height / 2) * pull).toFixed(1)}px`;
    }, { passive: true });
    this.own(() => { el.style.translate = ''; });
  }
});

/** <button class="rt-btn rt-hold" data-rt="hold" data-hold="900"> : jalan setelah ditahan penuh → rt:hold */
register('hold', class extends Component {
  static defaults = { hold: 900, confirm: '' };
  constructor(el, o) {
    super(el, o);
    let raf0, rest = 0, from = 0, p = 0, dir = 0, last = 0, calm = 2, touched = 0;
    const paint = () => el.style.setProperty('--rt-hold', p.toFixed(4));
    const finish = () => { dir = -1; p = 1; paint(); navigator.vibrate?.(12); delete el.dataset.holding; this.emit('hold'); rest = setTimeout(() => { last = performance.now(); raf0 = requestAnimationFrame(loop); }, 350); };
    const loop = (now) => {
      // Jam bingkai bisa sedikit lebih tua dari jam kejadian. Dan habis tersendat, dua bingkai ditunggu dulu
      // sebelum dianggap jadi, supaya jari yang ternyata sudah terangkat sempat terbaca
      const dt = Math.max(0, now - last); last += dt; calm = dt > 120 ? 0 : calm + 1;
      p = dir > 0 ? (last - from) / this.opts.hold : Math.max(0, p - dt / 260);
      if (dir > 0 && p >= 1) { if (calm > 1) return finish(); p = 0.99; }
      paint(); if (dir > 0 || p > 0) raf0 = requestAnimationFrame(loop);
    };
    // Lamanya menahan dihitung dari waktu jarinya (timeStamp), bukan dari saat halaman sempat memprosesnya
    const start = (e) => { if (dir > 0 || el.disabled) return; clearTimeout(rest); p = 0; dir = 1; calm = 2; from = last = e.timeStamp; touched = performance.now(); el.dataset.holding = ''; cancelAnimationFrame(raf0); raf0 = requestAnimationFrame(loop); };
    const stop = (e) => { if (dir <= 0) return; const held = e.timeStamp - from; cancelAnimationFrame(raf0); if (held >= this.opts.hold && /up$/.test(e.type)) return finish(); dir = -1; delete el.dataset.holding; last = performance.now(); raf0 = requestAnimationFrame(loop); this.emit('holdcancel', { held }); };
    this.on(el, 'pointerdown', (e) => { if (!e.button) { el.setPointerCapture(e.pointerId); start(e); } });
    this.on(el, 'pointerup pointercancel blur', stop);
    this.on(el, 'keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); start(e); } else if (e.key === ' ' || e.key === 'Enter') e.preventDefault(); });
    this.on(el, 'keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); stop(e); } });
    this.on(el, 'contextmenu', (e) => { if (dir > 0) e.preventDefault(); });
    // Klik virtual dari pembaca layar tidak bisa "menahan", jadi diganti dialog konfirmasi.
    this.on(el, 'click', async (e) => { if (e.detail === 0 && performance.now() - touched > 1500) { if (await confirm({ title: this.opts.confirm || el.textContent.trim(), confirm: t('confirm'), tone: 'danger' })) this.emit('hold'); } });
    this.own(() => { cancelAnimationFrame(raf0); clearTimeout(rest); }); paint();
  }
});
