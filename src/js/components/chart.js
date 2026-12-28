// Raut · chart SVG tanpa dependensi: area, line, bar, stacked, hbar, donut, spark, heat
// Sumber data: <table> di dalam <figure>, atau opsi { labels, series }.
import { Component, register, h, icon, $, $$, clamp, isRTL, uid } from '../core/core.js';
import { t, formatter, fmtNumber } from '../core/i18n.js';

const NS = 'http://www.w3.org/2000/svg';
function s(tag, attrs, ...kids) {
  const [n, ...cls] = tag.split('.'), el = document.createElementNS(NS, n);
  if (cls.length) el.setAttribute('class', cls.join(' '));
  for (const k in attrs) if (attrs[k] != null) { if (k === 'style') el.style.cssText = attrs[k]; else el.setAttribute(k, attrs[k]); }
  el.append(...kids.flat().filter((x) => x != null && x !== false));
  return el;
}
let pen;
const textWidth = (str, font = '550 12px Gabarito, sans-serif') => { pen ||= document.createElement('canvas').getContext('2d'); pen.font = font; return pen.measureText(str).width; };
function niceTicks(lo, hi, n = 4) {
  if (lo === hi) hi = lo + 1;
  const raw = (hi - lo) / n, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw);
  const a = Math.floor(lo / st) * st, out = [];
  for (let v = a; v < hi + st * 0.999; v += st) out.push(+v.toFixed(10));
  return out;
}
/** Kurva monoton: halus tanpa melewati titik data (tidak menciptakan puncak palsu). */
function curve(p) {
  if (p.length < 3) return `M${p.map((q) => q.join()).join('L')}`;
  const n = p.length, dx = [], m = [], g = [];
  for (let i = 0; i < n - 1; i++) { dx[i] = p[i + 1][0] - p[i][0]; m[i] = (p[i + 1][1] - p[i][1]) / dx[i]; }
  g[0] = m[0]; g[n - 1] = m[n - 2];
  for (let i = 1; i < n - 1; i++) g[i] = m[i - 1] * m[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
  let d = `M${p[0].join()}`;
  for (let i = 0; i < n - 1; i++) { const c = dx[i] / 3; d += `C${p[i][0] + c},${p[i][1] + g[i] * c} ${p[i + 1][0] - c},${p[i + 1][1] - g[i + 1] * c} ${p[i + 1].join()}`; }
  return d;
}
/** Batang jeli: isi, cahaya di dasar, lalu kilau garis dan titik bila cukup lebar */
function stick(x, y, w, ht, end, c, i, lit) {
  const g = s('g.c-bar', { style: `--c:${c};--i:${i}`, 'data-i': i }, s('path', { d: bar(x, y, w, ht, end) }), s('path', { d: bar(x, y, w, ht, end), fill: `url(#${lit})` })), flat = end === 'right' || end === 'left' || end === '';
  if (flat ? w > 34 && ht >= 11 : w >= 11 && ht > 26) { const n = Math.min(24, (flat ? w : ht) * 0.3), a = flat ? `M${x + 8},${y + 4.5}h${n}m7,0h.01` : `M${x + 5},${y + 9}v${n}m0,7v.01`; g.append(s('path.c-kilau', { d: a })); }
  return g;
}
const glow = (id) => s('defs', {}, s('linearGradient', { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s('stop', { offset: 0.35, 'stop-color': '#fff', 'stop-opacity': 0 }), s('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0.34 })));
// Ujung data membulat, sisi garis dasar tetap siku.
function bar(x, y, w, ht, end) {
  const r = Math.min(6, w / 2, ht);
  if (ht <= 0) return '';
  if (end === 'top') return `M${x},${y + ht}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + ht}Z`;
  if (end === 'bottom') return `M${x},${y}V${y + ht - r}Q${x},${y + ht} ${x + r},${y + ht}H${x + w - r}Q${x + w},${y + ht} ${x + w},${y + ht - r}V${y}Z`;
  if (end === 'right') { const q = Math.min(6, ht / 2, w); return `M${x},${y}H${x + w - q}Q${x + w},${y} ${x + w},${y + q}V${y + ht - q}Q${x + w},${y + ht} ${x + w - q},${y + ht}H${x}Z`; }
  if (end === 'left') { const q = Math.min(6, ht / 2, w); return `M${x + w},${y}H${x + q}Q${x},${y} ${x},${y + q}V${y + ht - q}Q${x},${y + ht} ${x + q},${y + ht}H${x + w}Z`; }
  return `M${x},${y}h${w}v${ht}h${-w}Z`;
}
const num = (cell) => { if (cell.dataset.v !== undefined) return +cell.dataset.v; const v = Number(cell.textContent.trim()); return Number.isNaN(v) ? null : v; };

register('chart', class extends Component {
  static defaults = { type: 'line', format: 'number', tick: '', unit: '', ref: '', refLabel: '', curve: 'smooth', label: 'last', legend: true, table: true, animate: true, min: '', max: '', center: '', title: '', labels: null, series: null };
  constructor(el, o) {
    super(el, o);
    const p = this.opts;
    this.fmt = formatter(p.format, p.unit);
    this.src = $('table', el);
    this.off = new Set();
    this.read();
    el.classList.add('rt-chart'); el.dataset.type = p.type;
    const name = this.name = p.title || el.getAttribute('aria-label') || $('figcaption', el)?.textContent.trim() || $('caption', el)?.textContent.trim() || '';
    this.svg = s('svg', { 'aria-hidden': 'true' });
    this.tip = h('div.rt-chart__tip', { 'aria-hidden': 'true' });
    this.say = h('span.rt-sr', { 'aria-live': 'polite' });
    this.plot = h('div.rt-chart__plot', { tabindex: '0', role: 'img', 'aria-label': `${name || 'Chart'}. ${this.summary()}` }, this.svg, this.tip);
    this.top = h('div.rt-chart__top');
    const spark = p.type === 'spark'; if (spark) el.classList.add('rt-chart--spark');
    if (this.src) { this.src.classList.add(...(spark ? ['rt-sr'] : ['rt-table', 'rt-table--compact'])); if (!spark) this.src.hidden = true; }
    el.append(...[!spark && this.top, this.plot, this.say, this.src].filter(Boolean));
    this.own(() => { this.top.remove(); this.plot.remove(); this.say.remove(); if (this.src) this.src.hidden = false; });
    if (!spark) this.header();
    if (p.animate) el.classList.add('rt-chart--draw');
    setTimeout(() => el.classList.remove('rt-chart--draw'), 1800);
    this.on(this.plot, 'pointermove', (e) => { const r = this.plot.getBoundingClientRect(); this.at(this.hit?.(e.clientX - r.left, e.clientY - r.top)); });
    this.on(this.plot, 'pointerleave blur', () => this.at(null));
    this.on(this.plot, 'keydown', (e) => {
      const f = this.rtl ? -1 : 1, row = this.opts.type === 'heat' ? this.series.length : 1, d = { ArrowRight: f, ArrowDown: row, ArrowLeft: -f, ArrowUp: -row }[e.key], n = this.count;
      if (e.key === 'Escape') return this.at(null);
      const go = this.idx + d, i = d ? (this.idx == null ? (d > 0 ? 0 : n - 1) : go >= 0 && go < n ? go : this.idx) : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null;
      if (i === null) return;
      e.preventDefault(); this.at(i); this.say.textContent = [...this.tip.children].map((c) => c.textContent).join(', ');
    });
    const ro = new ResizeObserver(() => this.draw());
    ro.observe(this.plot); this.own(() => ro.disconnect());
    document.fonts?.ready.then(() => el.isConnected && this.draw());
  }
  read() {
    const p = this.opts, multi = (i, n) => (n === 1 ? 'var(--rt-accent-mark)' : `var(--rt-s${(i % 8) + 1})`);
    if (p.series) { this.labels = p.labels; this.series = p.series.map((x, i) => ({ color: multi(i, p.series.length), ...x })); return; }
    if (!this.src) { this.labels = []; this.series = []; return; }
    const heads = [...this.src.tHead.rows[0].cells].slice(1), rows = [...this.src.tBodies[0].rows];
    this.labels = rows.map((r) => r.cells[0].textContent.trim());
    this.series = heads.map((th, i) => ({ name: th.textContent.trim(), color: th.dataset.color || multi(i, heads.length), data: rows.map((r) => num(r.cells[i + 1])) }));
    rows.forEach((r) => [...r.cells].slice(1).forEach((c) => { const v = num(c); c.classList.add('is-num'); if (v !== null) { c.dataset.v = v; c.textContent = this.fmt(v); } }));
    heads.forEach((th) => th.classList.add('is-num'));
  }
  /** Ganti data tanpa memuat ulang: chart.update({ labels, series }) */
  update({ labels = this.labels, series }) {
    this.labels = labels;
    if (series) {
      const old = new Map(this.series.map((x) => [x.name, x.color])); // warna mengikuti nama seri, bukan urutannya
      this.series = series.map((x, i) => ({ color: old.get(x.name) || (series.length === 1 ? 'var(--rt-accent-mark)' : `var(--rt-s${(i % 8) + 1})`), ...x }));
    }
    if (this.src?.tHead && series) { const row = this.src.tHead.rows[0]; row.replaceChildren(row.cells[0], ...this.series.map((x) => h('th.is-num', { scope: 'col' }, x.name))); }
    if (this.src) { this.src.tBodies[0].replaceChildren(...labels.map((l, i) => h('tr', null, h('th', { scope: 'row' }, l), this.series.map((x) => h('td.is-num', { dataset: { v: x.data[i] } }, this.fmt(x.data[i])))))); }
    this.plot.setAttribute('aria-label', `${this.name || 'Chart'}. ${this.summary()}`);
    if (this.opts.type !== 'spark') this.header();
    this.at(null); this.draw();
  }
  summary() { const x = this.series[0]; if (!x) return ''; const v = x.data.filter((n) => n != null), hi = Math.max(...v), lo = Math.min(...v); return `${this.labels[0]} – ${this.labels.at(-1)}. Max ${this.fmt(hi)} (${this.labels[x.data.indexOf(hi)]}), min ${this.fmt(lo)} (${this.labels[x.data.indexOf(lo)]}).`; }
  get live() { return this.series.filter((x) => !this.off.has(x.name)); }
  header() {
    const p = this.opts, parts = [];
    const donut = p.type === 'donut';
    if (p.legend && donut) parts.push(h('div.rt-chart__legend', null, this.labels.map((l, i) => h('span.rt-chart__key', { style: { '--c': `var(--rt-s${i + 1})` } }, l))));
    else if (p.type === 'heat') parts.push(h('div.rt-chart__legend.rt-row', { style: { '--gap': '3px', 'margin-inline-start': '0' } }, h('small.rt-tiny.rt-faint', null, this.fmt(this.span()[0])), [0.12, 0.34, 0.56, 0.78, 1].map((k) => h('i', { style: { 'inline-size': '14px', 'block-size': '10px', 'border-radius': '3px', background: this.heat(k) } })), h('small.rt-tiny.rt-faint', null, this.fmt(this.span()[1]))));
    else if (p.legend && this.series.length > 1) parts.push(h('div.rt-chart__legend', null, this.series.map((x) => h('button.rt-chart__key', { type: 'button', 'aria-pressed': String(!this.off.has(x.name)), style: { '--c': x.color }, onClick: (e) => { if (this.off.has(x.name)) this.off.delete(x.name); else if (this.live.length > 1) this.off.add(x.name); e.currentTarget.setAttribute('aria-pressed', !this.off.has(x.name)); this.draw(); } }, x.name))));
    if (p.table && this.src) parts.push(h('button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--xs', { type: 'button', 'aria-label': t('table'), 'aria-pressed': String(!this.src.hidden), dataset: { rtTip: t('table') }, onClick: (e) => { const show = this.src.hidden, b = e.currentTarget; this.src.hidden = !show; this.plot.hidden = show; b.setAttribute('aria-pressed', show); b.dataset.rtTip = t(show ? 'chart' : 'table'); if (!show) this.draw(); } }, icon('table')));
    this.top.replaceChildren(...parts); this.top.hidden = !parts.length;
  }
  span() { const v = this.series.flatMap((x) => x.data).filter((n) => n != null); return [Math.min(...v), Math.max(...v)]; }
  heat(k) { return `color-mix(in oklab, var(--rt-accent-mark) ${Math.round(10 + k * 90)}%, var(--rt-surface))`; }

  draw() {
    const w = this.plot.clientWidth, ht = this.plot.clientHeight;
    if (!w || !ht || !this.labels.length) return;
    this.w = w; this.ht = ht; this.rtl = isRTL(this.el);
    this.svg.setAttribute('viewBox', `0 0 ${w} ${ht}`);
    const k = this.opts.type;
    this.lit ||= uid('lit');
    this.svg.replaceChildren(glow(this.lit), ...(k === 'donut' ? this.donut() : k === 'hbar' ? this.hbar() : k === 'heat' ? this.heatmap() : k === 'spark' ? this.spark() : this.cartesian()));
    this.idx = null; delete this.svg.dataset.on;
  }
  scale() {
    const k = this.opts.type, L = this.live, stacked = k === 'stacked';
    const col = this.labels.map((_, i) => L.map((x) => x.data[i] ?? 0));
    let hi = Math.max(...(stacked ? col.map((c) => c.filter((v) => v > 0).reduce((a, b) => a + b, 0)) : L.flatMap((x) => x.data.filter((v) => v != null)))), lo = Math.min(...L.flatMap((x) => x.data.filter((v) => v != null)));
    if (this.opts.ref !== '') { hi = Math.max(hi, +this.opts.ref); lo = Math.min(lo, +this.opts.ref); }
    if (k !== 'line' || lo > 0) lo = k === 'line' && lo / hi > 0.6 ? lo - (hi - lo) * 0.35 : Math.min(0, lo);
    if (this.opts.min !== '') lo = +this.opts.min; if (this.opts.max !== '') hi = +this.opts.max;
    return niceTicks(lo, hi, this.ht > 180 ? 4 : 3);
  }
  tickFmt(ticks) { if (this.opts.tick) return formatter(this.opts.tick, this.opts.unit); const m = Math.max(...ticks.map(Math.abs)); const pc = this.opts.format === 'percent'; return pc ? this.fmt : m >= 10000 ? (v) => fmtNumber(v, { notation: 'compact', maximumFractionDigits: 1 }) + this.opts.unit : (v) => fmtNumber(v, { maximumFractionDigits: 2 }) + this.opts.unit; }

  cartesian() {
    const { w, ht, labels, opts } = this, L = this.live, k = opts.type, bars = k === 'bar' || k === 'stacked', out = [];
    const ticks = this.scale(), tf = this.tickFmt(ticks), lo = ticks[0], hi = ticks.at(-1);
    const left = Math.ceil(Math.max(...ticks.map((v) => textWidth(tf(v))))) + 12, top = 14, bottom = 26;
    let right = bars ? 2 : 10;
    const y = (v) => top + (1 - (v - lo) / (hi - lo)) * (ht - top - bottom);
    // Nama seri di ujung garis bila jaraknya cukup; kalau bertabrakan, legenda yang bekerja.
    let ends = null;
    if (k === 'line' && L.length > 1 && L.length <= 4 && w > 460) { const e = L.map((x) => ({ x, y: y(x.data.at(-1)) })).sort((a, b) => a.y - b.y); if (e.every((q, i) => !i || q.y - e[i - 1].y > 15)) { ends = e; right = Math.max(...L.map((x) => textWidth(x.name))) + 18; } }
    const x0 = this.rtl ? right : left, iw = w - left - right, n = labels.length, band = iw / n;
    const X = (i) => { const p = bars ? band * (i + 0.5) : n === 1 ? iw / 2 : (iw * i) / (n - 1); return x0 + (this.rtl ? iw - p : p); };
    for (const v of ticks) { out.push(s(v === 0 || (v === lo && lo > 0) ? 'line.c-base' : 'line.c-grid', { x1: x0, x2: x0 + iw, y1: Math.round(y(v)), y2: Math.round(y(v)) }), s('text', { x: this.rtl ? w - left + 10 : left - 10, y: y(v) + 3.5, 'text-anchor': 'end' }, tf(v))); }
    const lw = Math.max(...labels.map((l) => textWidth(l))) + 14, every = Math.max(1, Math.ceil(lw / (bars ? band : iw / Math.max(1, n - 1))));
    labels.forEach((l, i) => { if (i % every && !(i === n - 1 && i % every > every / 2)) return; const cx = X(i), half = textWidth(l) / 2; out.push(s('text', { x: clamp(cx, half, w - half), y: ht - 6, 'text-anchor': 'middle' }, l)); });
    const cross = s('line.c-cross', { y1: top, y2: ht - bottom });

    if (bars) {
      const g = L.length, gap = 2, bw = Math.floor(clamp(k === 'stacked' ? band * 0.62 : (band * 0.72 - gap * (g - 1)) / g, 2, 24));
      labels.forEach((_, i) => {
        const grp = [];
        if (k === 'stacked') { let acc = 0; const vis = L.filter((x) => x.data[i] > 0); vis.forEach((x, j) => { const v = x.data[i], y1 = y(acc + v), y0 = y(acc); grp.push(stick(X(i) - bw / 2, y1, bw, y0 - y1 - (j ? gap : 0), j === vis.length - 1 ? 'top' : 'mid', x.color, i, this.lit)); acc += v; }); } else {
          const tw = bw * g + gap * (g - 1);
          L.forEach((x, j) => { const v = x.data[i]; if (v == null) return; const a = y(Math.max(0, v)), b = y(Math.min(0, v)); grp.push(stick(X(i) - tw / 2 + (this.rtl ? g - 1 - j : j) * (bw + gap), a, bw, b - a, v >= 0 ? 'top' : 'bottom', x.color, i, this.lit)); });
        }
        out.push(...grp);
      });
      if (g === 1 && opts.label === 'max') { const d = L[0].data, i = d.indexOf(Math.max(...d)); out.push(s('text.c-label', { x: X(i), y: y(d[i]) - 6, 'text-anchor': 'middle' }, this.fmt(d[i]))); }
      this.hit = (px, py) => (px < x0 || px > x0 + iw || py < 0 ? null : clamp(Math.floor((this.rtl ? x0 + iw - px : px - x0) / band), 0, n - 1));
      this.mark = (i) => this.svg.querySelectorAll('.c-bar').forEach((b) => b.classList.toggle('is-on', +b.dataset.i === i));
    } else {
      const pts = (x) => x.data.map((v, i) => [X(i), y(v ?? 0)]), line = opts.curve === 'smooth' ? curve : (p) => `M${p.map((q) => q.join()).join('L')}`;
      if (k === 'area') L.forEach((x) => x.fill !== false && out.push(s('path.c-area', { d: `${line(pts(x))}L${X(n - 1)},${y(Math.max(lo, 0))}L${X(0)},${y(Math.max(lo, 0))}Z`, style: `--c:${x.color}` })));
      out.push(cross);
      L.forEach((x) => out.push(s('path.c-line', { d: line(pts(x)), pathLength: 1, style: `--c:${x.color}` })));
      if (ends) for (const q of ends) out.push(s('circle.c-dot', { cx: X(n - 1), cy: q.y, r: 4, style: `--c:${q.x.color}` }), s('text.c-reflabel', { x: X(n - 1) + (this.rtl ? -10 : 10), y: q.y + 3.5, 'text-anchor': 'start' }, q.x.name));
      else if (L.length === 1 && opts.label !== 'none') { const d = L[0].data, i = opts.label === 'max' ? d.indexOf(Math.max(...d)) : n - 1, txt = this.fmt(d[i]), half = textWidth(txt, '600 11.5px Gabarito, sans-serif') / 2; out.push(s('circle.c-dot', { cx: X(i), cy: y(d[i]), r: 4, style: `--c:${L[0].color}` }), s('text.c-label', { x: clamp(X(i), half + 2, w - half - 2), y: Math.max(11, y(d[i]) - 11), 'text-anchor': 'middle' }, txt)); }
      const dots = L.map((x) => s('circle.c-dot.c-hover', { r: 4.5, style: `--c:${x.color}` })); out.push(...dots);
      this.hit = (px) => (px < x0 - 14 || px > x0 + iw + 14 ? null : clamp(Math.round(((this.rtl ? x0 + iw - px : px - x0) / iw) * (n - 1)), 0, n - 1));
      this.mark = (i) => { if (i == null) return; cross.setAttribute('x1', Math.round(X(i))); cross.setAttribute('x2', Math.round(X(i))); L.forEach((x, j) => { dots[j].setAttribute('cx', X(i)); dots[j].setAttribute('cy', y(x.data[i] ?? 0)); }); };
    }
    if (opts.ref !== '') { const ry = y(+opts.ref), txt = [opts.refLabel, this.fmt(+opts.ref)].filter(Boolean).join(' '); out.push(s('line.c-ref', { x1: x0, x2: x0 + iw, y1: ry, y2: ry }), s('text.c-reflabel', { x: this.rtl ? x0 + iw - 2 : x0 + 2, y: ry - 6, 'text-anchor': 'start' }, txt)); }
    this.count = n;
    this.where = (i) => [X(i), Math.min(...L.map((x) => y(x.data[i] ?? 0)))];
    this.info = (i) => ({ title: labels[i], rows: [...L].map((x) => [x.color, x.name, x.data[i]]), total: k === 'stacked' });
    return out;
  }
  hbar() {
    const { w, ht, labels } = this, x = this.live[0], n = labels.length, hi = Math.max(...x.data, 1), out = [];
    const lw = Math.min(w * 0.36, Math.max(...labels.map((l) => textWidth(l, '12px Gabarito, sans-serif'))) + 14), vw = Math.max(...x.data.map((v) => textWidth(this.fmt(v), '600 11.5px Gabarito, sans-serif'))) + 10, iw = w - lw - vw, band = ht / n, bh = Math.min(20, band * 0.62);
    labels.forEach((l, i) => {
      const cy = band * (i + 0.5), bw = Math.max(2, (x.data[i] / hi) * iw), bx = this.rtl ? w - lw - bw : lw;
      const name = s('text', { x: this.rtl ? w : 0, y: cy + 4, 'text-anchor': 'start', style: 'font-size:12px;fill:var(--rt-ink-2)' }, l);
      out.push(name, stick(bx, cy - bh / 2, bw, bh, this.rtl ? 'left' : 'right', x.color, i, this.lit), s('text.c-label', { x: this.rtl ? bx - 8 : bx + bw + 8, y: cy + 4, 'text-anchor': 'start' }, this.fmt(x.data[i])));
    });
    out.push(s('line.c-base', { x1: this.rtl ? w - lw : lw, x2: this.rtl ? w - lw : lw, y1: 0, y2: ht }));
    this.count = n; this.hit = (px, py) => (py < 0 || py > ht ? null : clamp(Math.floor(py / band), 0, n - 1));
    this.mark = (i) => this.svg.querySelectorAll('.c-bar').forEach((b) => b.classList.toggle('is-on', +b.dataset.i === i));
    const sum = x.data.reduce((a, b) => a + b, 0);
    this.where = (i) => { const q = lw + (x.data[i] / hi) * iw * 0.6; return [this.rtl ? w - q : q, band * (i + 0.5) - bh / 2]; };
    this.info = (i) => ({ title: labels[i], rows: [[x.color, x.name, x.data[i]]], note: fmtNumber(x.data[i] / (sum || 1), { style: 'percent', maximumFractionDigits: 1 }) });
    return out;
  }
  donut() {
    const { w, ht, labels } = this, d = this.series[0].data.map((v) => Math.max(0, v || 0)), sum = d.reduce((a, b) => a + b, 0), all = sum || 1, R = Math.min(w, ht) / 2 - 4, th = Math.max(12, R * 0.27), r = R - th / 2, C = 2 * Math.PI * r, gap = 3, out = [];
    let acc = 0; const mids = [];
    d.forEach((v, i) => { const len = (v / all) * C; out.push(s('circle.c-arc', { cx: w / 2, cy: ht / 2, r, 'stroke-width': th, 'stroke-dasharray': `${Math.max(0, len - gap)} ${C}`, 'stroke-dashoffset': -acc - gap / 2, transform: `rotate(-90 ${w / 2} ${ht / 2})`, style: `--c:var(--rt-s${i + 1})`, 'data-i': i })); mids.push(((acc + len / 2) / C) * 2 * Math.PI); acc += len; });
    const on = (q, a) => `${(w / 2 + q * Math.cos(a)).toFixed(1)},${(ht / 2 + q * Math.sin(a)).toFixed(1)}`, q = r + th * 0.2; if (sum) out.push(s('path.c-kilau', { d: `M${on(q, -2.66)}A${q},${q} 0 0 1 ${on(q, -2.2)}M${on(q, -2.06)}A${q},${q} 0 0 1 ${on(q, -2.05)}`, style: `stroke-width:${(th * 0.15).toFixed(1)}` }));
    this.center ||= this.plot.appendChild(h('div.rt-chart__center'));
    const put = (i) => this.center.replaceChildren(h('b', null, i == null ? this.fmt(sum) : fmtNumber(d[i] / all, { style: 'percent', maximumFractionDigits: 1 })), h('small', null, i == null ? this.opts.center || t('total') : labels[i])); put(null);
    this.count = d.length;
    this.hit = (px, py) => { const x = px - w / 2, y = py - ht / 2, q = Math.hypot(x, y); if (q > R + 6 || q < R - th - 8) return null; const a = (Math.atan2(y, x) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI); let c = 0; return d.findIndex((v) => (c += (v / all) * 2 * Math.PI) >= a); };
    this.mark = (i) => { this.svg.querySelectorAll('.c-arc').forEach((b) => b.classList.toggle('is-on', +b.dataset.i === i)); put(i); };
    this.where = (i) => [w / 2 + Math.sin(mids[i]) * R, ht / 2 - Math.cos(mids[i]) * R];
    this.info = (i) => ({ title: labels[i], rows: [[`var(--rt-s${i + 1})`, this.series[0].name, d[i]]] });
    return out;
  }
  heatmap() {
    const { w, ht, labels } = this, cols = this.series, rows = labels.length, lw = Math.max(...labels.map((l) => textWidth(l))) + 10, top = 18, cw = (w - lw) / cols.length, ch = (ht - top) / rows, [lo, hi] = this.span(), out = [], every = Math.ceil((Math.max(...cols.map((c) => textWidth(c.name))) + 6) / cw);
    const X = (j) => (this.rtl ? w - lw - (j + 1) * cw : lw + j * cw);
    labels.forEach((l, i) => out.push(s('text', { x: this.rtl ? w : 0, y: top + ch * (i + 0.5) + 4 }, l)));
    cols.forEach((c, j) => { if (j % every === 0) out.push(s('text', { x: X(j) + cw / 2, y: 10, 'text-anchor': 'middle' }, c.name)); labels.forEach((_, i) => out.push(s('rect.c-cell', { x: X(j) + 1, y: top + i * ch + 1, width: Math.max(1, cw - 2), height: Math.max(1, ch - 2), rx: Math.min(4, cw / 4), style: `fill:${this.heat((c.data[i] - lo) / (hi - lo || 1))}`, 'data-i': i * cols.length + j }))); });
    this.count = rows * cols.length;
    this.hit = (px, py) => { const j = Math.floor((this.rtl ? w - lw - px : px - lw) / cw), i = Math.floor((py - top) / ch); return j < 0 || i < 0 || j >= cols.length || i >= rows ? null : i * cols.length + j; };
    this.mark = (n) => this.svg.querySelectorAll('.c-cell').forEach((b) => b.classList.toggle('is-on', +b.dataset.i === n));
    this.where = (n) => [X(n % cols.length) + cw / 2, top + Math.floor(n / cols.length) * ch];
    this.info = (n) => { const i = Math.floor(n / cols.length), c = cols[n % cols.length]; return { title: `${labels[i]}, ${c.name}`, rows: [['var(--rt-accent-mark)', '', c.data[i]]] }; };
    return out;
  }
  spark() {
    const { w, ht, labels } = this, x = this.series[0], lo = Math.min(...x.data), hi = Math.max(...x.data), n = labels.length, bleed = this.opts.label === 'none' || this.el.classList.contains('rt-stat__chart'), pad = bleed ? 0 : 6, iw = w - pad * 2, X = (i) => { const p = pad + (i / (n - 1)) * iw; return this.rtl ? w - p : p; }, Y = (v) => 7 + (1 - (v - lo) / (hi - lo || 1)) * (ht - 17), p = x.data.map((v, i) => [X(i), Y(v)]), d = curve(p);
    const dot = s('circle.c-dot.c-hover', { r: 4, style: `--c:${x.color}` }), cross = s('line.c-cross', { y1: 0, y2: ht });
    this.count = n; this.hit = (px) => clamp(Math.round((((this.rtl ? w - px : px) - pad) / iw) * (n - 1)), 0, n - 1);
    this.mark = (i) => { if (i == null) return; dot.setAttribute('cx', p[i][0]); dot.setAttribute('cy', p[i][1]); cross.setAttribute('x1', p[i][0]); cross.setAttribute('x2', p[i][0]); };
    this.where = (i) => p[i]; this.info = (i) => ({ title: labels[i], rows: [[x.color, x.name, x.data[i]]] });
    return [s('path.c-area', { d: `${d}L${p.at(-1)[0]},${ht}L${p[0][0]},${ht}Z`, style: `--c:${x.color}` }), cross, s('path.c-line', { d, pathLength: 1, style: `--c:${x.color}` }), bleed ? '' : s('circle.c-dot', { cx: p.at(-1)[0], cy: p.at(-1)[1], r: 4, style: `--c:${x.color}` }), dot];
  }
  at(i) {
    if (i === this.idx || (i == null && this.idx == null)) return;
    this.idx = i ?? null;
    this.svg.toggleAttribute('data-on', i != null); this.mark?.(i ?? null);
    if (i == null) return void delete this.tip.dataset.show;
    const { title, rows, total, note } = this.info(i);
    this.tip.replaceChildren(h('p', null, title), ...rows.map(([c, name, v]) => h('div', { style: { '--c': c } }, h('i'), h('span', null, name), h('b', null, v == null ? '–' : this.fmt(v)))), ...(total && rows.length > 1 ? [h('div', null, h('span'), h('span', null, t('total')), h('b', null, this.fmt(rows.reduce((a, r) => a + (r[2] || 0), 0))))] : []), ...(note ? [h('div', null, h('span'), h('span', null, note))] : []));
    const [x, y] = this.where(i), tw = this.tip.offsetWidth, th = this.tip.offsetHeight;
    const side = x + 14 + tw <= this.w + 8 ? x + 14 : x - 14 - tw;
    this.tip.style.setProperty('--x', `${Math.round(clamp(side, -8, this.w - tw + 8))}px`); this.tip.style.setProperty('--y', `${Math.round(clamp(y - th / 2, -10, this.ht - th))}px`);
    this.tip.dataset.show = '';
    this.emit('point', { index: i, label: title, values: rows.map((r) => r[2]) });
  }
});
