// Raut · tabel HTML yang bisa diurutkan: <table data-rt="table"> dengan <th data-sort="text|number|date">
import { Component, register, h, $$ } from '../core/core.js';
import { compare } from '../core/i18n.js';

register('table', class extends Component {
  constructor(el, o) {
    super(el, o);
    this.heads = $$('thead th[data-sort]', el);
    for (const th of this.heads) {
      if (!th.querySelector('.rt-table__sort')) { const b = h('button.rt-table__sort', { type: 'button' }); b.append(...th.childNodes); th.append(b); }
      if (!th.hasAttribute('aria-sort')) th.setAttribute('aria-sort', 'none');
      this.on(th.firstElementChild, 'click', () => this.sort(th));
    }
    const first = this.heads.find((x) => x.getAttribute('aria-sort') !== 'none');
    if (first) this.sort(first, first.getAttribute('aria-sort'));
  }
  sort(th, dir = th.getAttribute('aria-sort') === 'ascending' ? 'descending' : 'ascending') {
    const col = th.cellIndex, kind = th.dataset.sort, sign = dir === 'ascending' ? 1 : -1;
    const raw = (r) => r.cells[col].dataset.v ?? r.cells[col].textContent.trim();
    const val = kind === 'number' ? (r) => +raw(r).replace?.(/[^\d.-]/g, '') : kind === 'date' ? (r) => Date.parse(raw(r)) || 0 : raw;
    for (const body of this.el.tBodies) {
      const rows = [...body.rows].map((r) => [val(r), r]);
      rows.sort((a, b) => sign * (kind === 'number' || kind === 'date' ? a[0] - b[0] : compare(a[0], b[0])));
      body.append(...rows.map((r) => r[1]));
    }
    this.heads.forEach((x) => x.setAttribute('aria-sort', x === th ? dir : 'none'));
    this.emit('sort', { column: col, direction: dir });
  }
});
