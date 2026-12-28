// Raut · data grid: urut bertingkat, saring, pilih, ubah di tempat, atur kolom, ekspor CSV,
// halaman atau baris virtual, dan sumber data server lewat opsi load().
import { Component, register, create, init, h, icon, uid, $, $$, clamp, debounce, isRTL, raf } from '../core/core.js';
import { t, formatter, fmtNumber, fmtDate, compare } from '../core/i18n.js';
import { fromISO } from '../core/date.js';
import './nav.js';

const CHECK = 44;
const norm = (s) => String(s ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const DENSITY = ['compact', 'normal', 'roomy'];

/** <div class="rt-grid"><table>…</table></div> → kolom dan baris. Isi sel yang berupa elemen dipertahankan. */
function fromTable(table) {
  const columns = [...table.tHead.rows[0].cells].map((th, i) => {
    const d = th.dataset;
    return { key: d.key || `c${i}`, title: th.textContent.trim(), type: d.type || 'text', format: d.format, width: +d.width || 0, pin: 'pin' in d, edit: 'edit' in d, filter: 'filter' in d, hide: 'hide' in d, align: d.align, sort: d.sort !== 'false', options: d.options?.split('|') };
  });
  const rows = [...table.tBodies[0].rows].map((tr, r) => {
    const row = { id: tr.dataset.id || String(r + 1) };
    columns.forEach((c, i) => {
      const td = tr.cells[i], raw = td.dataset.v ?? td.textContent.trim();
      row[c.key] = c.type === 'number' ? Number(raw) : raw;
      if (td.firstElementChild) (row.$ ||= {})[c.key] = td;
    });
    return row;
  });
  return { columns, rows };
}

/** Raut.datagrid('#pesanan', { columns: [{ key, title, type, format, width, pin, edit, filter, render, validate }], rows }) */
register('datagrid', class extends Component {
  static defaults = { columns: null, rows: null, rowKey: 'id', page: 10, sizes: [10, 25, 50, 100], select: true, search: true, toolbar: true, density: 'normal', height: 0, export: true, name: 'data', sort: null, load: null, bulk: null, tools: null, store: '', empty: '', separator: ',' };
  constructor(el, o) {
    super(el, o);
    const p = this.opts, table = $('table', el);
    if (table && !p.columns) { const d = fromTable(table); p.columns = d.columns; p.rows ||= d.rows; }
    this.columns = (p.columns || []).map((c) => {
      const type = c.type || (c.options ? 'select' : 'text');
      return { type, sort: true, min: 64, ...c, fmt: c.format ? formatter(c.format) : type === 'number' ? formatter('number') : type === 'date' ? (v) => (v ? fmtDate(fromISO(v)) : '') : (v) => (v == null ? '' : String(v)) };
    });
    this.data = p.rows || [];
    this.sorts = [].concat(p.sort || []).map((s) => (typeof s === 'string' ? { key: s.split(':')[0], dir: s.split(':')[1] === 'desc' ? -1 : 1 } : { ...s, dir: s.dir === 'desc' || s.dir === -1 ? -1 : 1 }));
    this.filters = new Map(); this.sel = new Set(); this.undoes = [];
    this.q = ''; this.pageNo = 1; this.size = p.page; this.r = 0; this.c = 0; this.live = new Map();
    this.restore();
    this.build(); this.wire();
    this.refresh();
  }

  /* Kerangka ---------------------------------------------------------------------------- */
  build() {
    const { el, opts: p } = this;
    el.classList.add('rt-grid'); el.dataset.density = p.density; el.toggleAttribute('data-virtual', !p.page);
    if (p.height) el.style.setProperty('--rt-grid-h', typeof p.height === 'number' ? `${p.height}px` : p.height);
    this.head = h('div.rt-grid__row.rt-grid__row--head', { role: 'row', 'aria-rowindex': 1 });
    this.body = h('div', { role: 'rowgroup' });
    this.table = h('div.rt-grid__table', { role: 'grid', 'aria-label': el.getAttribute('aria-label') || $('caption', el)?.textContent || p.name, 'aria-multiselectable': p.select ? 'true' : null }, h('div', { role: 'rowgroup', style: { display: 'contents' } }, this.head), this.body);
    this.view = h('div.rt-grid__view', { tabindex: '-1' }, this.table);
    this.live$ = h('span.rt-sr', { 'aria-live': 'polite' });
    this.bar = p.toolbar && this.toolbar();
    this.info = h('span');
    this.pages = h('nav.rt-pages.rt-pages--sm', { 'aria-label': [t('pages'), el.getAttribute('aria-label')].filter(Boolean).join(': ') });
    this.sizer = this.size ? h('label.rt-grid__size', null, t('rowsPerPage'), h('select.rt-input.rt-input--sm', { onChange: (e) => { this.size = +e.target.value; this.pageNo = 1; this.refresh(); } }, p.sizes.map((n) => h('option', { value: n, selected: n === this.size }, String(n))))) : null;
    this.foot = h('div.rt-grid__foot', null, this.info, this.sizer, this.size ? this.pages : null);
    el.removeAttribute('aria-label');
    el.replaceChildren(...[this.bar || h('div'), this.view, this.foot, this.live$].filter(Boolean));
    if (this.size) this.pager = create('pagination', this.pages, { pages: 1, page: 1, siblings: 1, labels: false });
  }
  toolbar() {
    const p = this.opts, bar = h('div.rt-grid__bar'), id = uid('dg');
    if (p.search) {
      this.search = h('input', { type: 'search', placeholder: typeof p.search === 'string' ? p.search : t('search'), 'aria-label': t('search'), autocomplete: 'off' });
      bar.append(h('div.rt-input.rt-input--sm', null, icon('magnifying-glass'), this.search));
    }
    for (const c of this.columns.filter((x) => x.filter)) bar.append(...this.facet(c, `${id}-f-${c.key}`));
    bar.append(h('span.rt-grid__spacer'));
    if (p.tools) bar.append(...[].concat(typeof p.tools === 'function' ? p.tools(this) : p.tools));
    const menu = h('div.rt-pop.rt-menu', { id: `${id}-m`, role: 'menu', dataset: { placement: 'bottom-end' } },
      h('div', { role: 'group', 'aria-label': t('columns') }, h('div.rt-menu__label', null, t('columns')), this.columns.map((c) => h('button.rt-menu__item', { type: 'button', role: 'menuitemcheckbox', 'aria-checked': String(!c.hide), disabled: !!c.pin, dataset: { value: `col:${c.key}` } }, c.title))),
      h('hr.rt-menu__sep'),
      h('div', { role: 'group', 'aria-label': t('density') }, h('div.rt-menu__label', null, t('density')), DENSITY.map((d) => h('button.rt-menu__item', { type: 'button', role: 'menuitemradio', 'aria-checked': String(p.density === d), dataset: { value: `den:${d}`, keep: '' } }, t(d)))));
    menu.addEventListener('rt:select', (e) => { const [k, v] = e.detail.value.split(':'); if (k === 'col') { this.columns.find((c) => c.key === v).hide = !e.detail.checked; this.save(); this.refresh(); } else this.setDensity(v); });
    bar.append(h('button.rt-btn.rt-btn--sm', { type: 'button', dataset: { rtOpen: `#${id}-m` } }, icon('columns'), h('span.rt-btn__label', null, t('columns'))), menu);
    if (p.export) bar.append(h('button.rt-btn.rt-btn--sm.rt-btn--icon', { type: 'button', 'aria-label': t('exportCsv'), dataset: { rtTip: t('exportCsv') }, onClick: () => this.exportCsv() }, icon('download-simple')));
    return bar;
  }
  /** Saringan per kolom: menu centang berisi nilai unik beserta jumlahnya. */
  facet(c, id) {
    const badge = h('span.rt-btn__count', { hidden: true });
    const btn = h('button.rt-btn.rt-btn--sm', { type: 'button', dataset: { rtOpen: `#${id}` } }, icon('funnel-simple'), h('span', null, c.title), badge);
    const menu = h('div.rt-pop.rt-menu', { id, role: 'menu', 'aria-label': c.title });
    c.badge = badge;
    menu.addEventListener('beforetoggle', (e) => {
      if (e.newState !== 'open') return;
      const count = new Map(); for (const r of this.data) count.set(r[c.key], (count.get(r[c.key]) || 0) + 1);
      const on = this.filters.get(c.key), vals = c.options ? c.options.map((x) => x.value ?? x) : [...count.keys()].sort(compare);
      menu.replaceChildren(...vals.map((v) => h('button.rt-menu__item', { type: 'button', role: 'menuitemcheckbox', 'aria-checked': String(!!on?.has(v)), dataset: { value: String(v) } }, c.fmt(v), !this.opts.load && h('span.rt-menu__end', null, fmtNumber(count.get(v) || 0)))), h('hr.rt-menu__sep'), h('button.rt-menu__item', { type: 'button', role: 'menuitem', dataset: { value: '\u0000' } }, t('clear')));
    });
    menu.addEventListener('rt:select', (e) => {
      if (e.detail.value === '\u0000') return this.filter(c.key, null);
      const vals = c.options ? c.options.map((x) => x.value ?? x) : [...new Set(this.data.map((r) => r[c.key]))];
      const v = vals.find((x) => String(x) === e.detail.value), set = new Set(this.filters.get(c.key));
      if (e.detail.checked) set.add(v); else set.delete(v);
      this.filter(c.key, set);
    });
    return [btn, menu];
  }

  wire() {
    const { view, head, body } = this;
    init(this.bar || document.createElement('div')); // pemicu data-rt-open di toolbar
    if (this.search) this.on(this.search, 'input', debounce(() => { this.q = this.search.value; this.pageNo = 1; this.refresh(); }, this.opts.load ? 260 : 90));
    this.on(this.pages, 'rt:change', (e) => { e.stopPropagation(); this.pageNo = e.detail.page; this.refresh(); });
    let frame; this.on(view, 'scroll', () => { view.toggleAttribute('data-scrolled', Math.abs(view.scrollLeft) > 2); if (!this.size) next(); }, { passive: true });
    const next = () => { cancelAnimationFrame(frame); frame = raf(() => this.window()); };
    if (!this.size) {
      const ro = new ResizeObserver(() => this.window()); ro.observe(view); this.own(() => ro.disconnect());
      this.on(document, 'scroll', (e) => { if (this.tall && e.target !== view) next(); }, { passive: true, capture: true }); this.on(window, 'resize', () => { if (this.tall) next(); });
    }
    this.on(head, 'click', (e) => { const b = e.target.closest('.rt-grid__sort'); if (b) this.sortBy(b.parentElement.dataset.key, e.shiftKey || e.ctrlKey || e.metaKey); });
    this.on(head, 'change', (e) => { this.choose(this.page$, e.target.checked); });
    this.on(head, 'pointerdown', (e) => { if (e.target.closest('.rt-grid__resize')) this.resize(e); });
    this.on(head, 'dblclick', (e) => { const g = e.target.closest('.rt-grid__resize'); if (g) this.fit(g.parentElement.dataset.key); });
    this.on(body, 'click', (e) => { const box = e.target.closest('.rt-check'); if (!box) return; const i = +box.closest('.rt-grid__row').dataset.r; if (e.shiftKey && this.anchor != null) { const [a, b] = [this.anchor, i].sort((x, y) => x - y); this.choose(this.rows$.slice(a, b + 1), box.checked); } else this.choose([this.rows$[i]], box.checked); this.anchor = i; });
    this.on(body, 'dblclick', (e) => { const td = e.target.closest('.rt-grid__cell[data-edit]'); if (td && !$('.rt-grid__input', td)) this.edit(+td.parentElement.dataset.r, +td.dataset.c); });
    this.on(this.table, 'focusin', (e) => { const td = e.target.closest('.rt-grid__cell'); if (!td || e.target.matches('.rt-grid__input')) return; const r = td.parentElement === head ? -1 : +td.parentElement.dataset.r; this.mark(r, +td.dataset.c); });
    this.on(view, 'keydown', (e) => this.keys(e));
    this.on(view, 'copy', (e) => { if (e.target.closest('input:not(.rt-check)') || String(getSelection())) return; const rows = this.selected; const text = rows.length ? rows.map((r) => this.cols.map((c) => c.fmt(r[c.key])).join('\t')).join('\n') : this.rows$[this.r] && this.cols[this.c - this.off] ? this.cols[this.c - this.off].fmt(this.rows$[this.r][this.cols[this.c - this.off].key]) : ''; if (text) { e.preventDefault(); e.clipboardData.setData('text/plain', text); } });
  }

  /* Data ------------------------------------------------------------------------------------ */
  get off() { return this.opts.select ? 1 : 0; }
  get cols() { return this.columns.filter((c) => !c.hide); }
  get rows() { return this.data; }
  set rows(v) { this.data = v; this.sel.clear(); this.refresh(); }
  key(row) { return row[this.opts.rowKey]; }
  get selected() { return this.data.filter((r) => this.sel.has(this.key(r))); }
  /** Baris sesuai pencarian, saringan, dan urutan, sebelum dibagi halaman */
  query() {
    const q = norm(this.q.trim()), words = q ? q.split(/\s+/) : [];
    let out = this.data;
    if (words.length || this.filters.size) {
      out = out.filter((r) => {
        for (const [k, set] of this.filters) if (!set.has(r[k])) return false;
        if (!words.length) return true;
        const hay = this.columns.map((c) => `${norm(r[c.key])} ${norm(c.fmt(r[c.key]))}`).join(' ');
        return words.every((w) => hay.includes(w));
      });
    }
    if (this.sorts.length) {
      const by = this.sorts.map((s) => ({ ...s, col: this.columns.find((c) => c.key === s.key) })).filter((s) => s.col);
      out = [...out].sort((a, b) => {
        for (const { key, dir, col } of by) {
          const x = a[key], y = b[key];
          if (x == null || y == null) { if (x == null && y == null) continue; return x == null ? 1 : -1; }
          const d = col.compare ? col.compare(x, y, a, b) : col.type === 'number' ? x - y : col.type === 'date' ? (x < y ? -1 : x > y ? 1 : 0) : col.type === 'select' && col.options ? col.options.findIndex((o) => (o.value ?? o) === x) - col.options.findIndex((o) => (o.value ?? o) === y) : compare(x, y);
          if (d) return d * dir;
        }
        return 0;
      });
    }
    return out;
  }
  async refresh() {
    const { size, opts } = this;
    if (opts.load) {
      this.req?.abort(); const ac = (this.req = new AbortController());
      this.el.setAttribute('aria-busy', 'true');
      try {
        const res = await opts.load({ page: this.pageNo, size, search: this.q, sort: this.sorts.map((s) => ({ key: s.key, dir: s.dir < 0 ? 'desc' : 'asc' })), filters: Object.fromEntries([...this.filters].map(([k, s]) => [k, [...s]])), signal: ac.signal });
        if (ac.signal.aborted) return;
        this.data = this.rows$ = res.rows; this.count = res.total;
      } catch (err) { if (!ac.signal.aborted) this.emit('error', { error: err }); return; } finally { if (!ac.signal.aborted) this.el.removeAttribute('aria-busy'); }
      this.first = (this.pageNo - 1) * size;
    } else {
      const all = this.query(); this.count = all.length;
      const pages = size ? Math.max(1, Math.ceil(all.length / size)) : 1;
      this.pageNo = clamp(this.pageNo, 1, pages); this.first = size ? (this.pageNo - 1) * size : 0;
      this.rows$ = size ? all.slice(this.first, this.first + size) : all;
      this.all$ = all;
    }
    this.r = clamp(this.r, -1, Math.max(-1, this.rows$.length - 1)); this.c = clamp(this.c, 0, this.cols.length + this.off - 1);
    this.draw();
  }
  get page$() { return this.rows$; }

  /* Gambar ----------------------------------------------------------------------------------- */
  draw() {
    const { cols, off, head, table } = this;
    const px = (c) => c.w || c.width || (c.type === 'number' ? 120 : 160);
    table.style.setProperty('--cols', `${off ? `${CHECK}px ` : ''}${cols.map((c) => (c.w ? `${c.w}px` : `minmax(${px(c)}px, ${c.grow ?? (c.width ? 1 : 1.4)}fr)`)).join(' ')}`);
    table.style.setProperty('--w', `${off * CHECK + cols.reduce((a, c) => a + px(c), 0)}px`);
    table.setAttribute('aria-colcount', cols.length + off); table.setAttribute('aria-rowcount', this.count + 1);
    const pinned = cols.findIndex((c) => !c.pin), last = pinned < 0 ? cols.length - 1 : pinned - 1;
    this.lastPin = Math.min(last, 0);
    const hadFocus = head.contains(document.activeElement);
    head.replaceChildren(...[off && h('div.rt-grid__cell.rt-grid__cell--check.rt-grid__pin', { role: 'columnheader', class: this.lastPin < 0 ? 'rt-grid__pin--last' : '', dataset: { c: 0 }, 'aria-colindex': 1 }, (this.master = h('input.rt-check', { type: 'checkbox', tabindex: '-1', 'aria-label': t('selectAll') }))),
      ...cols.map((c, i) => {
        const si = this.sorts.findIndex((s) => s.key === c.key), s = this.sorts[si];
        return h(`div.rt-grid__cell${this.kind(c)}${this.pin(i)}`, { role: 'columnheader', tabindex: '-1', dataset: { c: i + off, key: c.key }, 'aria-colindex': i + off + 1, 'aria-sort': c.sort ? (s ? (s.dir < 0 ? 'descending' : 'ascending') : 'none') : null },
          c.sort ? h('button.rt-grid__sort', { type: 'button', tabindex: '-1' }, h('span', null, c.title), icon('arrow-up'), this.sorts.length > 1 && s && h('sup', null, String(si + 1))) : h('span', null, c.title), h('span.rt-grid__resize', { 'aria-hidden': 'true' }));
      })].filter(Boolean));
    this.live.clear(); this.body.replaceChildren();
    if (!this.rows$.length) this.body.append(h('div.rt-empty', { role: 'row', style: { padding: '48px 20px' } }, h('div', { role: 'gridcell' }, this.q ? t('noneFor', this.q) : this.opts.empty || t('none'))));
    this.window(true); this.footer(); this.paintSel();
    this.mark(this.r, this.c); if (hadFocus) this.focusCell(false);
    this.emit('render', { rows: this.rows$, total: this.count });
  }
  kind(c) { return `${c.type === 'number' || c.align === 'end' ? '.rt-grid__cell--num' : ''}${c.align === 'center' ? '.rt-grid__cell--center' : ''}`; }
  pin(i) { return i <= this.lastPin ? `.rt-grid__pin${i === this.lastPin ? '.rt-grid__pin--last' : ''}` : ''; }
  /** Hanya baris yang terlihat yang ada di DOM bila page = 0. Kalau tingginya tidak dibatasi, yang bergulir halamannya: yang digambar tetap cuma yang ada di layar. */
  window(force, again) {
    if (!this.rows$) return;
    const n = this.rows$.length;
    let a = 0, b = n;
    if (!this.size && n) {
      this.rowH = this.rowH && !force ? this.rowH : parseFloat(getComputedStyle(this.el).getPropertyValue('--_row')) || 44;
      const one = this.live.values().next().value; if (one?.offsetHeight) this.rowH = one.getBoundingClientRect().height;
      const v = this.view, H = v.clientHeight || 400; let from = 0, show = H; this.tall = H > innerHeight * 1.4;
      if (this.tall) { const y = v.getBoundingClientRect().top; from = clamp(-y, 0, H); show = clamp(innerHeight - y, 0, H) - from; }
      const top = v.scrollTop + from, vis = Math.ceil(show / this.rowH);
      a = clamp(Math.floor(top / this.rowH) - 6, 0, n); b = clamp(a + vis + 12, 0, n);
      if (!force && a === this.a && b === this.b && this.rowH === this.used) return;
      this.used = this.rowH; this.body.style.paddingBlock = `${a * this.rowH}px ${(n - b) * this.rowH}px`;
    } else this.body.style.paddingBlock = '';
    this.a = a; this.b = b;
    if (!n) return;
    const active = document.activeElement, lost = this.body.contains(active);
    for (const [i, el] of this.live) if (i < a || i >= b) { el.remove(); this.live.delete(i); }
    let prev = null;
    for (let i = a; i < b; i++) { let el = this.live.get(i); if (!el) { el = this.row(i); this.live.set(i, el); if (prev) prev.after(el); else this.body.prepend(el); } prev = el; }
    if (lost && !active.isConnected) this.view.focus({ preventScroll: true });
    // Tinggi baris awalnya taksiran. Begitu barisnya ada, ukur yang sebenarnya supaya panjang gulirnya langsung pas
    if (!this.size && !again) { const real = this.live.get(a)?.getBoundingClientRect().height; if (real && Math.abs(real - this.rowH) > 0.5) this.window(true, true); }
  }
  row(i) {
    const row = this.rows$[i], on = this.sel.has(this.key(row));
    return h('div.rt-grid__row', { role: 'row', 'aria-rowindex': this.first + i + 2, 'aria-selected': this.off ? String(on) : null, dataset: { r: i } },
      this.off ? h('div.rt-grid__cell.rt-grid__cell--check.rt-grid__pin', { role: 'gridcell', class: this.lastPin < 0 ? 'rt-grid__pin--last' : '', dataset: { c: 0 }, 'aria-colindex': 1 }, h('input.rt-check', { type: 'checkbox', checked: on, tabindex: '-1', 'aria-label': `${t('selectRow')} ${this.cols[0] ? this.cols[0].fmt(row[this.cols[0].key]) : i + 1}` })) : null,
      this.cols.map((c, k) => { const td = h(`div.rt-grid__cell${this.kind(c)}${this.pin(k)}`, { role: 'gridcell', tabindex: '-1', 'aria-colindex': k + this.off + 1, dataset: { c: k + this.off, ...(c.edit ? { edit: '' } : {}) }, 'aria-readonly': c.edit ? null : 'true' }); this.fill(td, c, row); return td; }));
  }
  fill(td, c, row) {
    const v = row[c.key], node = row.$?.[c.key];
    const out = node ? [...node.cloneNode(true).childNodes] : c.render ? c.render(v, row, this) : c.fmt(v, row);
    td.replaceChildren(...[].concat(out ?? '').map((x) => (x instanceof Node ? x : h('span', null, String(x)))));
  }
  footer() {
    const n = this.count, a = this.first + 1, b = this.first + this.rows$.length;
    this.info.textContent = this.size && n ? t('rowsInfo', fmtNumber(a), fmtNumber(b), fmtNumber(n)) : t('rowsAll', fmtNumber(n));
    if (this.size) { const pages = Math.max(1, Math.ceil(n / this.size)); this.pager.update({ pages, page: this.pageNo }); this.pages.hidden = pages < 2; }
    for (const c of this.columns) if (c.badge) { const k = this.filters.get(c.key)?.size || 0; c.badge.hidden = !k; c.badge.textContent = k; }
  }

  /* Pilihan ------------------------------------------------------------------------------------ */
  choose(rows, on) { for (const r of rows) if (r) { if (on) this.sel.add(this.key(r)); else this.sel.delete(this.key(r)); } this.paintSel(); this.emit('select', { rows: this.selected, keys: [...this.sel] }); }
  clear() { this.sel.clear(); this.paintSel(); this.emit('select', { rows: [], keys: [] }); }
  paintSel() {
    if (!this.off) return;
    for (const [i, el] of this.live) { const on = this.sel.has(this.key(this.rows$[i])); el.setAttribute('aria-selected', on); $('.rt-check', el).checked = on; }
    const n = this.rows$.filter((r) => this.sel.has(this.key(r))).length;
    this.master.checked = n > 0 && n === this.rows$.length; this.master.indeterminate = n > 0 && n < this.rows$.length;
    this.bulk?.remove(); this.bulk = null;
    if (!this.sel.size || !this.bar) return;
    const acts = this.opts.bulk || [];
    this.bulk = h('div.rt-grid__bulk', null, h('b', null, t('selected', fmtNumber(this.sel.size))), acts.map((a) => h(`button.rt-btn.rt-btn--sm${a.tone ? `.rt-btn--soft.rt-tone-${a.tone}` : ''}`, { type: 'button', onClick: () => a.run(this.selected, this) }, a.icon && icon(a.icon), h('span', null, a.text))),
      this.opts.export && h('button.rt-btn.rt-btn--sm', { type: 'button', onClick: () => this.exportCsv(this.selected) }, icon('download-simple'), h('span', null, t('exportCsv'))), h('button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm', { type: 'button', 'aria-label': t('deselect'), onClick: () => { this.clear(); this.focusCell(); } }, icon('x')));
    this.bar.append(this.bulk);
  }

  /* Urut, saring, kolom -------------------------------------------------------------------------- */
  sortBy(key, multi) {
    const s = this.sorts.find((x) => x.key === key);
    if (!multi) this.sorts = s && this.sorts.length === 1 ? (s.dir > 0 ? [{ key, dir: -1 }] : []) : [{ key, dir: 1 }];
    else if (!s) this.sorts.push({ key, dir: 1 }); else if (s.dir > 0) s.dir = -1; else this.sorts = this.sorts.filter((x) => x !== s);
    this.pageNo = 1; this.refresh();
    const c = this.columns.find((x) => x.key === key), now = this.sorts.find((x) => x.key === key);
    this.live$.textContent = `${c.title} ${now ? t(now.dir > 0 ? 'sortAsc' : 'sortDesc') : ''}`;
    this.emit('sort', { sort: this.sorts });
  }
  filter(key, values) { const set = values && new Set(values); if (set?.size) this.filters.set(key, set); else this.filters.delete(key); this.pageNo = 1; this.refresh(); this.emit('filter', { filters: this.filters }); }
  setDensity(d) { this.el.dataset.density = d; this.opts.density = d; this.rowH = 0; this.live.clear(); this.body.replaceChildren(); this.window(true); this.save(); }
  resize(e) {
    const th = e.target.parentElement, c = this.columns.find((x) => x.key === th.dataset.key), x0 = e.clientX, w0 = th.offsetWidth, dir = isRTL(this.el) ? -1 : 1, grip = e.target;
    e.preventDefault(); grip.setPointerCapture(e.pointerId); grip.dataset.active = '';
    this.freeze();
    const move = (ev) => { c.w = Math.max(c.min, Math.round(w0 + (ev.clientX - x0) * dir)); this.tracks(); };
    const up = () => { grip.removeEventListener('pointermove', move); delete grip.dataset.active; this.save(); this.emit('resize', { key: c.key, width: c.w }); };
    grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', up, { once: true }); grip.addEventListener('pointercancel', up, { once: true });
  }
  /** Lebar kolom lain dibekukan dulu, jadi hanya kolom yang ditarik yang berubah. */
  freeze() { [...this.head.children].slice(this.off).forEach((th, i) => { this.cols[i].w ||= th.offsetWidth; }); this.tracks(); }
  tracks() { const { cols, off, table } = this; table.style.setProperty('--cols', `${off ? `${CHECK}px ` : ''}${cols.map((c, i) => (i === cols.length - 1 ? `minmax(${c.w}px, 1fr)` : `${c.w}px`)).join(' ')}`); table.style.setProperty('--w', `${off * CHECK + cols.reduce((a, c) => a + c.w, 0)}px`); }
  /** Lebar pas isi: kolom itu diukur sebagai max-content di setiap baris, lalu diambil yang terlebar. */
  fit(key) {
    const { off } = this, i = this.cols.findIndex((c) => c.key === key), c = this.cols[i];
    this.freeze();
    this.table.style.setProperty('--cols', `${off ? `${CHECK}px ` : ''}${this.cols.map((x, k) => (k === i ? 'max-content' : `${x.w}px`)).join(' ')}`);
    c.w = clamp(Math.ceil(Math.max(...$$(`[data-c="${i + off}"]`, this.table).map((td) => td.getBoundingClientRect().width))) + 2, c.min, 640);
    this.tracks(); this.save(); this.emit('resize', { key, width: c.w });
  }

  /* Papan ketik ------------------------------------------------------------------------------------- */
  cellEl(r, c) { const row = r < 0 ? this.head : this.live.get(r); return row?.children[c]; }
  mark(r, c) {
    if (this.tabbed) this.tabbed.tabIndex = -1;
    this.r = r; this.c = c;
    const td = this.cellEl(r, c) || this.cellEl(-1, c); if (!td) return;
    this.tabbed = td.querySelector(':scope > .rt-check') || (td.parentElement === this.head ? td.querySelector(':scope > .rt-grid__sort') : null) || td; this.tabbed.tabIndex = 0;
  }
  focusCell(scroll = true) {
    if (!this.size && this.r >= 0 && scroll) { const top = this.r * this.rowH, v = this.view, hh = this.head.offsetHeight; if (top < v.scrollTop) v.scrollTop = top; else if (top + this.rowH > v.scrollTop + v.clientHeight - hh) v.scrollTop = top + this.rowH - v.clientHeight + hh; if (this.tall) this.reveal(v.getBoundingClientRect().top + hh + top); this.window(); }
    this.mark(this.r, this.c); this.tabbed?.focus({ preventScroll: true });
    const td = this.cellEl(this.r, this.c);
    if (scroll && td && !td.classList.contains('rt-grid__pin')) { const v = this.view.getBoundingClientRect(), b = td.getBoundingClientRect(), pin = $('.rt-grid__pin--last', this.head)?.getBoundingClientRect(); const left = pin ? pin.right : v.left; if (b.left < left) this.view.scrollLeft -= left - b.left; else if (b.right > v.right) this.view.scrollLeft += b.right - v.right; if (this.size) { const hb = this.head.getBoundingClientRect().bottom; if (this.r >= 0 && b.top < hb) this.view.scrollTop -= hb - b.top; else if (b.bottom > v.bottom) this.view.scrollTop += b.bottom - v.bottom; } }
  }
  /** Tabel yang tingginya tidak dibatasi: gulir wadah terdekatnya sampai baris di `y` (piksel layar) kelihatan */
  reveal(y) {
    let box = this.view.parentElement; while (box && box !== document.body && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
    const page = !box || box === document.body, r = page ? { top: 0, bottom: innerHeight } : box.getBoundingClientRect(), up = Math.max(0, r.top) + 90, low = Math.min(innerHeight, r.bottom) - 24;
    const d = y < up ? y - up : Math.max(0, y + this.rowH - low); if (d) (page ? window : box).scrollBy({ top: d, behavior: 'instant' });
  }
  keys(e) {
    if (e.target.matches('.rt-grid__input')) return;
    const mod = e.ctrlKey || e.metaKey, n = this.rows$.length, m = this.cols.length + this.off, fw = isRTL(this.el) ? -1 : 1;
    const go = (r, c) => { e.preventDefault(); this.r = clamp(r, -1, n - 1); this.c = clamp(c, 0, m - 1); this.focusCell(); };
    const { r, c } = this, col = this.cols[c - this.off], pageRows = Math.max(1, Math.floor((Math.min(this.view.clientHeight, innerHeight) - 36) / (this.rowH || 44)) - 1);
    if (r < 0 && col && e.shiftKey && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); this.freeze(); col.w = Math.max(col.min, col.w + (e.key === 'ArrowRight' ? 16 : -16) * fw); this.tracks(); return this.save(); }
    switch (e.key) {
      case 'ArrowRight': return go(r, mod ? m - 1 : c + fw);
      case 'ArrowLeft': return go(r, mod ? 0 : c - fw);
      case 'ArrowDown': if (e.shiftKey && this.off && r >= 0) { this.choose([this.rows$[r], this.rows$[r + 1]], true); } return go(mod ? n - 1 : r + 1, c);
      case 'ArrowUp': if (e.shiftKey && this.off && r > 0) { this.choose([this.rows$[r], this.rows$[r - 1]], true); } return go(mod ? 0 : r - 1, c);
      case 'Home': return go(mod ? 0 : r, 0);
      case 'End': return go(mod ? n - 1 : r, m - 1);
      case 'PageDown': return go(this.size ? n - 1 : r + pageRows, c);
      case 'PageUp': return go(this.size ? 0 : r - pageRows, c);
      case ' ': if (r >= 0 && this.off && !e.target.matches('.rt-check, button, a, select, input')) { e.preventDefault(); this.choose([this.rows$[r]], !this.sel.has(this.key(this.rows$[r]))); this.anchor = r; } return;
      case 'Enter': case 'F2': if (r >= 0 && col?.edit && !e.target.matches('button, a')) { e.preventDefault(); this.edit(r, c); } else if (r >= 0 && e.key === 'Enter' && !e.target.matches('button, a, input')) { const act = $('a, button', this.cellEl(r, c)); if (act) { e.preventDefault(); act.click(); } else this.emit('activate', { row: this.rows$[r], key: col?.key }); } return;
      case 'Escape': if (this.sel.size) { e.preventDefault(); e.stopPropagation(); this.clear(); } return;
      case 'Delete': case 'Backspace': if (r >= 0 && col?.edit && col.type === 'text') { e.preventDefault(); this.set(r, col, ''); } return;
      default:
        if (mod && e.key.toLowerCase() === 'a' && this.off) { e.preventDefault(); this.choose(this.all$ || this.rows$, true); } else if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); this.undo(); } else if (!mod && !e.altKey && e.key.length === 1 && r >= 0 && col?.edit && col.type !== 'select' && col.type !== 'date') { e.preventDefault(); this.edit(r, c, e.key); }
    }
  }

  /* Ubah di tempat ------------------------------------------------------------------------------------ */
  edit(r, c, seed) {
    const col = this.cols[c - this.off], row = this.rows$[r], td = this.cellEl(r, c);
    if (!col?.edit || !td || $('.rt-grid__input', td)) return;
    this.mark(r, c);
    const opts = col.options?.map((x) => (typeof x === 'object' ? x : { value: x, text: x }));
    const input = opts ? h('select.rt-grid__input', { 'aria-label': col.title }, opts.map((x) => h('option', { value: x.value, selected: x.value === row[col.key] }, x.text))) : h('input.rt-grid__input', { type: { number: 'number', date: 'date' }[col.type] || 'text', step: 'any', 'aria-label': col.title, value: seed ?? row[col.key] ?? '' });
    td.append(input); input.focus(); if (!seed && input.select && col.type !== 'date') input.select();
    let over = false;
    const done = (keep, dr = 0, dc = 0) => {
      if (over) return;
      if (keep) {
        const v = col.type === 'number' ? (input.value === '' ? null : +input.value) : input.value, msg = col.validate?.(v, row);
        if (typeof msg === 'string' || msg === false) { input.setCustomValidity(msg || t('customError')); input.reportValidity(); input.addEventListener('input', () => input.setCustomValidity(''), { once: true }); return; }
        over = true; input.remove(); this.set(r, col, v);
      } else { over = true; input.remove(); }
      if (keep !== 'blur') { this.r = clamp(r + dr, 0, this.rows$.length - 1); this.c = clamp(c + dc, 0, this.cols.length + this.off - 1); this.focusCell(); }
    };
    input.addEventListener('keydown', (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') { e.preventDefault(); done(true, e.shiftKey ? -1 : 1); } else if (e.key === 'Escape') { e.preventDefault(); done(false); } else if (e.key === 'Tab') { e.preventDefault(); done(true, 0, e.shiftKey ? -1 : 1); }
    });
    if (opts) input.addEventListener('change', () => done(true));
    input.addEventListener('blur', () => { if (!over) { done('blur'); if (!over) { over = true; input.remove(); } } });
  }
  set(r, col, v, silent) {
    const row = this.rows$[r], old = row[col.key];
    if (v === old || (v == null && old == null)) return;
    if (!silent && !this.emit('edit', { row, key: col.key, value: v, old }, true)) return;
    row[col.key] = v; if (row.$) delete row.$[col.key];
    if (!silent) this.undoes.push({ row, col, old });
    const td = this.cellEl(r, this.cols.indexOf(col) + this.off); if (td) this.cols.forEach((c, k) => { if (c === col || c.render) this.fill(this.cellEl(r, k + this.off), c, row); });
    this.flash(r);
  }
  undo() { const u = this.undoes.pop(); if (!u) return; const i = this.rows$.indexOf(u.row); const now = u.row[u.col.key]; if (i >= 0) this.set(i, u.col, u.old, true); else u.row[u.col.key] = u.old; this.emit('undo', { row: u.row, key: u.col.key, value: u.old, old: now }); }
  flash(r) { const el = this.live.get(r); if (!el) return; delete el.dataset.flash; void el.offsetWidth; el.dataset.flash = ''; setTimeout(() => delete el.dataset.flash, 1300); }

  /* API data -------------------------------------------------------------------------------------------- */
  add(row, at = 0) { this.data.splice(at, 0, row); this.refresh(); const i = this.rows$.indexOf(row); if (i >= 0) this.flash(i); }
  update(id, patch) { const row = this.data.find((r) => this.key(r) === id); if (!row) return; Object.assign(row, patch); if (row.$) for (const k in patch) delete row.$[k]; const i = this.rows$.indexOf(row); const el = this.live.get(i); if (el) { this.cols.forEach((c, k) => this.fill(el.children[k + this.off], c, row)); this.flash(i); } }
  remove(ids) { const set = new Set([].concat(ids)); this.data = this.data.filter((r) => !set.has(this.key(r))); set.forEach((k) => this.sel.delete(k)); this.refresh(); }
  /** CSV aman dibuka di Excel: BOM UTF-8, kutip ganda, dan sel berawalan = + - @ dinetralkan. */
  csv(rows = this.all$ || this.rows$) {
    const q = (v) => { let s = v == null ? '' : String(v); if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; return /[",\n\r;\t]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    return [this.cols.map((c) => q(c.title)), ...rows.map((r) => this.cols.map((c) => q(r[c.key])))].map((l) => l.join(this.opts.separator)).join('\r\n');
  }
  exportCsv(rows) { const url = URL.createObjectURL(new Blob(['\ufeff', this.csv(rows)], { type: 'text/csv;charset=utf-8' })); const a = h('a', { href: url, download: `${this.opts.name}.csv` }); a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); this.emit('export', { rows: rows || this.all$ }); }
  save() { if (!this.opts.store) return; try { localStorage.setItem(`rt-grid:${this.opts.store}`, JSON.stringify({ d: this.opts.density, c: this.columns.map((c) => [c.key, c.w || 0, c.hide ? 1 : 0]) })); } catch { /* penyimpanan diblokir */ } }
  restore() { if (!this.opts.store) return; try { const s = JSON.parse(localStorage.getItem(`rt-grid:${this.opts.store}`) || 'null'); if (!s) return; this.opts.density = s.d; for (const [k, w, hide] of s.c) { const c = this.columns.find((x) => x.key === k); if (c) { if (w) c.w = w; c.hide = !!hide; } } } catch { /* data lama tidak cocok */ } }
});
