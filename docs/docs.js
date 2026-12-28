/* Raut · mesin situs dokumentasi. Pratinjau dirender dari teks kode yang sama dengan yang disalin. */
(() => {
  'use strict';
  const { h } = Raut, D = window.DOCS, S = window.RAUT_SOURCES;
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const icon = (n) => h(`i.rt-icon.rt-i-${n}`, { 'aria-hidden': 'true' });
  const kb = (n) => `${(n / 1024).toLocaleString('id', { maximumFractionDigits: 1 })} KB`;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const root = document.documentElement;
  D.kb = kb; D.sizes = S.sizes; D.icon = icon;

  /* ── Pewarnaan kode ─────────────────────────────────────────────────────────────────── */
  const RULES = {
    html: /(<!--[\s\S]*?-->)|(<script[^>]*>)([\s\S]*?)(<\/script>)|(<\/?)([\w-]+)((?:\s+[\w:@.-]+(?:=(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)(\s*\/?>)/g,
    js: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*")|\b(const|let|var|function|return|if|else|for|of|in|new|async|await|import|from|export|default|class|extends|try|catch|finally|throw|null|true|false|typeof|this)\b|\b(\d[\d_.]*)\b|([A-Za-z_$][\w$]*)(?=\()/g,
    css: /(\/\*[\s\S]*?\*\/)|("[^"]*"|'[^']*')|(--[\w-]+|@[\w-]+)|([\w-]+)(?=\s*:(?!:)[^{}]*[;}])|(#[\da-f]{3,8}\b|-?\d*\.?\d+(?:%|[a-z]+)?)/gi,
  };
  function paint(code, lang, out = document.createDocumentFragment()) {
    const span = (c, t) => { if (t) out.append(h(`span.t-${c}`, null, t)); };
    let last = 0;
    for (const m of code.matchAll(RULES[lang])) {
      out.append(code.slice(last, m.index)); last = m.index + m[0].length;
      if (lang === 'html') {
        if (m[1]) span('com', m[1]);
        else if (m[2]) { paint(m[2].replace(/>$/, ' >').slice(0, -2) + '>', 'html', out); paint(m[3], 'js', out); span('tag', m[4]); } else {
          span('tag', m[5] + m[6]);
          let p = 0; for (const a of m[7].matchAll(/([\w:@.-]+)(=)?("[^"]*"|'[^']*'|[^\s>]+)?/g)) { out.append(m[7].slice(p, a.index)); p = a.index + a[0].length; span('attr', a[1]); out.append(a[2] || ''); span('str', a[3]); } out.append(m[7].slice(p));
          span('tag', m[8]);
        }
      } else if (lang === 'js') { const c = ['com', 'str', 'key', 'num', 'fn'][m.slice(1).findIndex((x) => x !== undefined)]; span(c, m[0]); } else span(['com', 'str', 'key', 'attr', 'num'][m.slice(1).findIndex((x) => x !== undefined)], m[0]);
    }
    out.append(code.slice(last));
    return out;
  }
  D.paint = paint;
  /** Potongan kode biasa dengan tombol salin */
  D.snip = (code, lang = 'html', title = '') => { const c = D.dedent(code); const pre = h('pre'); paint(c, lang, pre); requestAnimationFrame(() => { if (pre.scrollWidth > pre.clientWidth) pre.tabIndex = 0; }); return h('div.d-snip', null, title && h('b', null, title), pre, h('button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm', { type: 'button', 'aria-label': 'Salin kode', dataset: { rtCopy: c } }, icon('copy'))); };

  /* ── Rasa: setiap bab punya rasanya sendiri, kecuali pembaca sudah memilih ───────────────────── */
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saved = () => { try { const t = JSON.parse(localStorage.getItem('raut-theme') || '{}'); return t.rasa || (t.hue != null ? 'racikan' : ''); } catch { return ''; } };
  let tapAt = null; addEventListener('pointerdown', (e) => { tapAt = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
  const babOf = (page) => D.bab[page?.group] || D.bab.Mulai;
  const follow = (page) => { if (!saved()) Raut.theme.set({ rasa: page?.group ? babOf(page)[0] : null }, { save: false }); };
  /** Pilih rasa untuk seluruh situs. Kosong berarti mengikuti bab. */
  D.pilihRasa = (id, origin) => Raut.theme.sweep(() => { Raut.theme.set({ rasa: id || null, hue: null, chroma: null, light: null, milk: null }); if (!id) follow(current); paintRasa(); }, origin || tapAt);
  function paintRasa() { const now = saved(); $$('[data-pilih-rasa]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.pilihRasa === now))); }
  const bola = (id, name) => h('button.d-bola', { type: 'button', 'aria-label': name, dataset: { pilihRasa: id, rtTip: name, ...(id ? { rasa: id } : {}) }, onClick: (e) => { D.pilihRasa(id, e.currentTarget); Raut.blip('nyala'); } });
  D.bola = () => h('div.d-bolas', { role: 'group', 'aria-label': 'Rasa' }, bola('', 'Ikut bab'), D.rasa.map(([id, n]) => bola(id, n)));
  D.ikutBab = () => { follow(current); paintRasa(); };
  D.toggleTheme = (e) => Raut.theme.toggle(e?.currentTarget || tapAt || undefined);

  /* ── Panggung contoh ───────────────────────────────────────────────────────────────────────── */
  // Kelas yang baru dibuat JavaScript tidak tertulis di HTML contoh, jadi dibaca dari sumber komponennya.
  const classesIn = (t) => [...new Set([...t.matchAll(/rt-[a-z0-9]+(?:-[a-z0-9]+)*/g)].map((m) => m[0]))];
  const MADE = {};
  for (const src of Object.values(S.js)) for (const m of src.matchAll(/register\('(\w+)',([\s\S]*?)(?=\nregister\(|$)/g)) MADE[m[1]] = classesIn(m[2]);
  MADE.minical = classesIn(S.js['components/datepicker.js'].split("register('minical'")[0]);
  MADE.datepicker.push(...MADE.minical);
  MADE.toast = classesIn(S.js['components/toast.js']); MADE.confirm = ['rt-dialog', 'rt-btn', 'rt-field', 'rt-input', 'rt-chip-icon', 'rt-face'];
  const order = Object.keys(S.css);
  function filesFor(html, js = '') {
    const set = new Set(), own = (n) => { if (S.owner[n]) set.add(S.owner[n]); };
    classesIn(`${html} ${js}`).forEach(own);
    for (const m of html.matchAll(/data-rt="([^"]+)"/g)) for (const n of m[1].split(' ')) MADE[n]?.forEach(own);
    for (const m of js.matchAll(/Raut\.(?:create\('(\w+)'|(\w+))/g)) MADE[m[1] || m[2]]?.forEach(own);
    if (/data-rt-toast/.test(html)) MADE.toast.forEach(own);
    if (/data-rt-confirm/.test(html)) MADE.confirm.forEach(own);
    if (/data-rt-tip|data-rt-open/.test(html)) set.add('components/overlay.css');
    return [...set].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  }
  function iconCss(text) {
    const names = [...new Set([...text.matchAll(/rt-i-([a-z0-9-]+)/g)].map((m) => m[1]))], probe = h('i'); document.body.append(probe);
    const out = names.map((n) => { probe.className = `rt-i-${n}`; const v = getComputedStyle(probe).getPropertyValue('--rt-i').trim(); return v ? `.rt-i-${n} { --rt-i: ${v}; }` : ''; }).filter(Boolean); probe.remove(); return out.join('\n');
  }
  // Tema kontras tinggi satu berkas untuk semua komponen; di CSS mandiri cukup baris milik komponen yang dipakai
  const pisah = (sel) => { const out = ['']; let d = 0; for (const c of sel) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) out.push(''); else out[out.length - 1] += c; } return out.map((s) => s.trim().replace(/\s+/g, ' ')); };
  const kontras = (files) => {
    const src = S.css['kontras.css'].replace(/\/\*[\s\S]*?\*\//g, ''), kena = (part) => { const c = classesIn(part); return !c.length || c.some((n) => !S.owner[n] || files.includes(S.owner[n])); };
    const isi = src.slice(src.indexOf('{') + 1, src.lastIndexOf('}')).replace(/([^{}]+)\{([^{}]*)\}/g, (_, sel, body) => { const keep = pisah(sel).filter(kena); return keep.length ? `  ${keep.join(', ')} {${body}}\n` : ''; });
    return `/* Tema kontras Windows dan setelan serupa */\n@media (forced-colors: active) {\n${isi.trimEnd()}\n}`;
  };
  const alone = (html, css, js) => ['/* CSS mandiri untuk contoh ini: token, dasar, komponen, dan ikon yang dipakai.\n   Kalau sudah memasang raut.min.css, bagian ini tidak diperlukan.\n   Huruf memakai Bagel Fat One dan Gabarito bila ada, lalu huruf sistem. Ganti lewat --rt-font dan --rt-font-display. */', S.css['tokens.css'], S.css['base.css'], S.css['jelly.css'], /data-mood|rt-muka|rt-face/.test(`${html} ${js}`) || filesFor(html, js).some((f) => /--rt-muka/.test(S.css[f])) ? S.css['faces.css'] : '', S.css['icons-core.css'], ...filesFor(html, js).map((f) => S.css[f]), kontras(filesFor(html, js)), iconCss(`${html} ${js}`), css].filter(Boolean).join('\n\n');
  const base = location.href.replace(/[^/]*(#.*)?$/, '');
  D.fullPage = ({ title, html, css, js }, abs) => { const b = abs ? base : ''; return `<!doctype html>\n<html lang="id">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>${title}</title>\n  <link rel="stylesheet" href="${b}dist/raut.min.css">\n  <link rel="stylesheet" href="${b}dist/raut-icons.css">${css ? `\n  <style>\n${css.replace(/^/gm, '    ')}\n  </style>` : ''}\n</head>\n<body class="rt" style="padding: 24px">\n\n${html}\n\n<script src="${b}dist/raut.min.js"></script>${js ? `\n<script>\n${js}\n</script>` : ''}\n</body>\n</html>\n`; };

  function jsNote(ex) {
    if (ex.js) return ex.js;
    const names = [...new Set([...ex.html.matchAll(/data-rt="([^"]+)"/g)].flatMap((m) => m[1].split(' ')))], attrs = [...new Set([...ex.html.matchAll(/data-rt-(open|close|tip|copy|dismiss|toast|confirm|context|hover)\b/g)].map((m) => `data-rt-${m[1]}`))];
    if (!names.length && !attrs.length) return '// Contoh ini murni HTML dan CSS. Tidak ada JavaScript yang perlu disalin.';
    const n = names[0];
    return `// Aktif otomatis lewat ${[...names.map((x) => `data-rt="${x}"`), ...attrs].join(', ')}\n// setelah skrip ini dimuat sekali di halaman:\n// <script src="dist/raut.min.js" defer></script>${n ? `\n\n// Atau pasang sendiri dan simpan instansinya:\nconst ${n} = Raut.${n}('#elemen');` : ''}`;
  }

  const knobState = (ex) => Object.fromEntries(Object.entries(ex.knobs).map(([k, v]) => [k, v.value ?? (v.options ? v.options[0][0] : false)]));
  function stage(ex, page) {
    if (ex.knobs) ex.html = ex.render(knobState(ex));
    const src = { html: D.dedent(ex.html || ''), css: ex.css ? D.dedent(ex.css) : '', js: ex.js ? D.dedent(ex.js) : '' };
    const id = `${page.id}-${ex.id}`;
    const frame = h('div.d-stage__frame'), box = h('div.d-stage', { dataset: { align: ex.align || (ex.pad === 'none' ? 'fill' : 'center'), ...(ex.pad ? { pad: ex.pad } : {}), ...(ex.plain ? { plain: '' } : {}), ...(ex.peek ? { buka: ex.peekAs || 'dialog' } : {}) } }, frame);
    if (ex.minH) frame.style.minBlockSize = ex.minH;
    const style = src.css ? h('style') : null;
    const render = () => {
      if (style) style.textContent = src.css;
      const keep = $('.d-grip', frame), into = ex.peek ? h('div.d-buka__pemicu') : frame, wrap = ex.peek ? h('div.d-buka', { dataset: { as: ex.peekAs || 'dialog' } }, into) : null;
      if (wrap) frame.replaceChildren(wrap);
      into.innerHTML = src.html.replace(/<(\/?)main\b/g, '<$1div'); if (keep) frame.append(keep); // halaman ini sudah punya <main> sendiri
      Raut.init(frame);
      if (src.js) try { new Function(src.js)(); } catch (err) { console.error(`Contoh ${id}:`, err); }
      if (wrap) try { D.buka(ex, wrap, into, src.html); } catch (err) { console.warn(`Contoh ${id}, versi terbuka:`, err); }
      if (location.protocol !== 'file:') ex.isi?.(into)?.catch?.(() => { /* gambarnya gagal dimuat: contohnya mulai dari kosong */ });
    };

    /* Kode */
    const panel = h('div.d-code', { id: `${id}-kode`, hidden: true }); let lang = '', file = '';
    const text = { html: () => src.html, js: () => jsNote({ ...src }), css: () => (file === 'contoh.css' ? src.css : file && file !== 'mandiri.css' ? S.css[`components/${file}`] || S.css[file] : alone(src.html, src.css, src.js)) };
    const copyText = { html: () => src.html, js: () => jsNote(src), css: () => (lang === 'css' ? text.css() : alone(src.html, src.css, src.js)) };
    function code() {
      const editable = lang === 'html' || (lang === 'css' && file === 'contoh.css') || (lang === 'js' && !!src.js);
      const pre = h('pre', { 'aria-hidden': 'true' }), value = text[lang]();
      paint(value, lang, pre);
      const area = h('textarea', { spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', readOnly: !editable, 'aria-label': `Kode ${lang.toUpperCase()}${editable ? ', bisa diubah' : ''}` }); area.value = value;
      let timer;
      area.addEventListener('input', () => { pre.replaceChildren(); paint(area.value, lang, pre); src[lang] = area.value; clearTimeout(timer); timer = setTimeout(render, 260); reset.hidden = false; });
      const reset = h('button.rt-btn.rt-btn--xs', { type: 'button', hidden: src[lang] === undefined || src[lang] === (ex[lang] ? D.dedent(ex[lang]) : ''), onClick: () => { src[lang] = D.dedent(ex[lang] || ''); render(); code(); } }, 'Kembalikan');
      const files = lang === 'css' ? h('div.d-code__files', null, [src.css && 'contoh.css', ...filesFor(src.html, src.js).map((f) => f.replace('components/', '')), 'mandiri.css'].filter(Boolean).map((f) => h('button', { type: 'button', 'aria-pressed': String(f === file), onClick: () => { file = f; code(); } }, f))) : null;
      panel.replaceChildren(...[files, h('div.d-code__scroll', null, pre, area), editable && h('div.d-code__note', null, h('span', null, 'Ubah kodenya, pratinjau ikut berubah'), reset)].filter(Boolean));
    }
    const langs = ['html', 'css', 'js'].map((l) => {
      const open = h('button', { type: 'button', 'aria-expanded': 'false', 'aria-controls': panel.id, onClick: () => show(lang === l ? '' : l) }, l.toUpperCase());
      const copy = h('button.d-copy', { type: 'button', 'aria-label': `Salin ${l.toUpperCase()}`, dataset: { rtTip: `Salin ${l.toUpperCase()}` }, onClick: async (e) => { const b = e.currentTarget; if (await Raut.copy(copyText[l]())) { b.dataset.state = 'done'; Raut.burst(b, { count: 9, power: 0.55 }); Raut.blip('cipak'); Raut.announce(`${l.toUpperCase()} tersalin`); clearTimeout(b.t); b.t = setTimeout(() => delete b.dataset.state, 1400); } } }, icon('copy'), icon('check'));
      return h('span.d-lang', { dataset: l === 'js' && !src.js && !/data-rt/.test(src.html) ? { empty: '' } : {} }, open, copy);
    });
    function show(l) { lang = l; if (l === 'css') file ||= src.css ? 'contoh.css' : filesFor(src.html, src.js)[0]?.replace('components/', '') || 'mandiri.css'; panel.hidden = !l; langs.forEach((x, i) => x.firstChild.setAttribute('aria-expanded', String(['html', 'css', 'js'][i] === l))); if (l) code(); }

    /* Lebar */
    const size = h('span.d-size', { hidden: true }); let sizeTimer;
    const width = (w, live) => { const max = box.clientWidth; if (!w || w >= max - 2) { frame.style.inlineSize = ''; delete frame.dataset.w; } else { frame.style.inlineSize = `${Math.max(280, w)}px`; frame.dataset.w = ''; } frame.style.transition = live ? 'none' : ''; size.hidden = false; size.textContent = `${Math.round(!w || w >= max ? max : Math.max(280, w))} px`; clearTimeout(sizeTimer); sizeTimer = setTimeout(() => { size.hidden = true; }, 1200); };
    const grip = h('button.d-grip', { type: 'button', 'aria-label': 'Ubah lebar pratinjau. Gunakan panah kiri dan kanan.' });
    grip.addEventListener('pointerdown', (e) => { e.preventDefault(); grip.setPointerCapture(e.pointerId); const x0 = e.clientX, w0 = frame.offsetWidth, move = (ev) => width(w0 + (ev.clientX - x0) * 2, true); grip.addEventListener('pointermove', move); grip.addEventListener('pointerup', () => grip.removeEventListener('pointermove', move), { once: true }); });
    grip.addEventListener('keydown', (e) => { const d = { ArrowLeft: -20, ArrowRight: 20 }[e.key]; if (d) { e.preventDefault(); width(frame.offsetWidth + d); } });
    grip.addEventListener('dblclick', () => width(0));
    frame.append(grip); box.append(size);
    const act = (ic, label, fn, cls = '') => h(`button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm${cls}`, { type: 'button', 'aria-label': label, dataset: { rtTip: label }, onClick: fn }, icon(ic));
    const dark = act('circle-half', 'Balik terang/gelap untuk pratinjau ini', (e) => { const on = (box.dataset.theme || (Raut.theme.get().dark ? 'dark' : 'light')) === 'dark'; box.dataset.theme = on ? 'light' : 'dark'; box.classList.add('rt-theme'); e.currentTarget.setAttribute('aria-pressed', String(on === Raut.theme.get().dark)); });
    const more = `${id}-lain`;
    const menu = h('div.rt-pop.rt-menu', { id: more, role: 'menu', dataset: { placement: 'bottom-end' } }, [['files', 'Salin halaman utuh', () => Raut.copy(D.fullPage({ title: `${page.name}: ${ex.title}`, ...src })).then((ok) => ok && Raut.toast.success('Halaman HTML utuh tersalin'))], ['download-simple', 'Unduh sebagai .html', () => { const u = URL.createObjectURL(new Blob([D.fullPage({ title: `${page.name}: ${ex.title}`, ...src })], { type: 'text/html' })); h('a', { href: u, download: `raut-${id}.html` }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }], ['link-simple', 'Salin tautan contoh', () => Raut.copy(`${location.href.split('#')[0]}#/${page.id}/${ex.id}`).then((ok) => ok && Raut.toast.success('Tautan tersalin'))]].map(([ic, label, fn]) => h('button.rt-menu__item', { type: 'button', role: 'menuitem', onClick: fn }, icon(ic), label)));
    const bar = h('div.d-bar', null, langs, h('div.d-bar__end', null,
      act('device-mobile', 'Lebar ponsel, 375 px', () => width(375), '.d-only'), act('device-tablet', 'Lebar tablet, 640 px', () => width(640), '.d-only'), act('desktop', 'Lebar penuh', () => width(0), '.d-only'), dark,
      act('arrow-square-out', 'Buka di tab baru', () => { try { localStorage.setItem('raut-sandbox', JSON.stringify({ id, title: `${page.name}: ${ex.title}`, align: ex.align, pad: ex.pad, rasa: babOf(page)[0], shape: page.shape, mood: page.mood, ...src })); } catch { /* diabaikan */ } window.open(`sandbox.html#${page.id}/${ex.id}`, '_blank'); }),
      h('button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm', { type: 'button', 'aria-label': 'Aksi lain', dataset: { rtOpen: `#${more}` } }, icon('dots-three')), menu));
    const wrap = h('div.d-box', null, style, box);
    if (ex.knobs) wrap.append(knobs(ex, (html) => { src.html = html; render(); if (lang === 'html') code(); }));
    wrap.append(bar, panel);
    return { el: wrap, start() { render(); if (ex.open) show(ex.open === true ? 'html' : ex.open); } };
  }

  /** Perakit: kendali menghasilkan markup, bukan sekadar mengubah tampilan */
  function knobs(ex, apply) {
    const state = knobState(ex);
    const update = () => apply(D.dedent(ex.render(state)));
    const el = h('div.d-knobs', null, Object.entries(ex.knobs).map(([k, v]) => {
      const id = `knob-${ex.id}-${k}`;
      if (v.options && v.options.length <= 5) return h('div', null, h('span.rt-label', { id }, v.label), h('div.rt-seg.rt-seg--sm', { dataset: { rt: 'segmented' }, 'aria-labelledby': id }, v.options.map(([val, label]) => h('label', null, h('input', { type: 'radio', name: id, value: val, checked: state[k] === val, onChange: () => { state[k] = val; update(); } }), label))));
      if (v.options) return h('div', null, h('label.rt-label', { for: id }, v.label), h('select.rt-input.rt-input--sm', { id, onChange: (e) => { state[k] = e.target.value; update(); } }, v.options.map(([val, label]) => h('option', { value: val, selected: state[k] === val }, label))));
      if (typeof v.value === 'string') return h('div', null, h('label.rt-label', { for: id }, v.label), h('input.rt-input.rt-input--sm', { id, value: v.value, onInput: (e) => { state[k] = e.target.value; update(); } }));
      return h('div', null, h('label.rt-label', { for: id }, v.label), h('span', { style: { display: 'flex', 'block-size': '31px', 'align-items': 'center' } }, h('input.rt-switch.rt-switch--sm', { type: 'checkbox', role: 'switch', id, checked: !!state[k], onChange: (e) => { state[k] = e.target.checked; update(); } })));
    }));
    return el;
  }

  /* ── Tabel API ─────────────────────────────────────────────────────────────────────────────────── */
  const rich = (s) => { const f = document.createDocumentFragment(); String(s).split(/(`[^`]+`|\[[^\]]+\]\((?:#\/|https:\/\/)[^)]+\))/).forEach((x) => { const a = /^\[(.+)\]\((.+)\)$/.exec(x); f.append(a ? h('a.rt-link', { href: a[2] }, a[1]) : x.startsWith('`') && x.length > 1 ? h('code', null, x.slice(1, -1)) : x); }); return f; };
  D.rich = rich;
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const API = { attrs: ['Atribut', ['Atribut', 'Bawaan', 'Fungsi']], classes: ['Kelas', ['Kelas', 'Fungsi']], methods: ['Metode', ['Panggilan', 'Fungsi']], events: ['Event', ['Event', 'Kapan', 'detail']], vars: ['Variabel CSS', ['Variabel', 'Fungsi']], keys: ['Papan ketik', ['Tombol', 'Hasil']] };
  function api(page) {
    return Object.entries(API).filter(([k]) => page[k]).map(([k, [title, cols]]) => {
      const rows = page[k];
      return h('section.d-api', { id: `${page.id}-${k}` }, h('h2', null, h('a', { href: `#/${page.id}/${k}` }, title)), h('div.rt-table-wrap', { tabindex: '0', role: 'region', 'aria-label': title }, h('table.rt-table', { role: 'table' }, h('thead', { role: 'rowgroup' }, h('tr', { role: 'row' }, cols.slice(0, rows[0].length).map((c) => h('th', { scope: 'col', role: 'columnheader' }, c)))), h('tbody', { role: 'rowgroup' }, rows.map((r) => h('tr', { role: 'row' }, r.map((c, i) => h('td', { role: 'cell', 'data-label': { attrs: ['', 'Bawaan'], events: ['', '', 'detail'] }[k]?.[i] || null, 'data-kosong': i && (!c || c === '–') ? '' : null }, k === 'keys' && i === 0 ? h('span.rt-keys', null, c.split(' ').map((x) => h('kbd.rt-kbd', null, x))) : i === 0 || (k === 'events' && i === 2) ? rich(/`/.test(c) || !c || c === '–' ? c : `\`${c}\``) : rich(c)))))))));
    });
  }

  /* ── Halaman ────────────────────────────────────────────────────────────────────────────────────────── */
  const main = $('#konten'), side = $('.d-side');
  const listed = D.pages.filter((p) => p.group);
  const nav = () => h('div.d-nav', null, D.groups.map((g) => { const items = listed.filter((p) => p.group === g), [r, , m] = D.bab[g]; return items.length ? h('div.d-nav__group', { dataset: { rasa: r } }, h('h2', null, h('i.rt-muka', { dataset: { mood: m }, 'aria-hidden': 'true' }), g), h('ul', null, items.map((p) => h('li', null, h('a', { href: `#/${p.id}`, dataset: { id: p.id } }, p.name))))) : null; }));
  function render(page) {
    const starts = [];
    if (page.view) { const el = page.view(D); main.replaceChildren(el); page.mount?.(el, D); return; }
    const body = h('div', { style: { 'min-inline-size': '0' } });
    const css = (page.css || []).map((f) => [`${f}.css`, new Blob([S.css[`${f}.css`] || S.css[`components/${f}.css`] || '']).size]), js = (page.js || []).map((f) => [`${f}.js`, new Blob([S.js[`components/${f}.js`] || S.js[`core/${f}.js`] || '']).size]);
    const [, shape, mood] = babOf(page), kids = D.groups.map((g) => listed.filter((p) => p.group === g)).find((l) => l.includes(page)) || [], bentuk = Raut.shapes, me = kids.indexOf(page);
    body.append(h('header.d-head', { style: { '--len': Math.max(...page.name.split(' ').map((w) => w.length), page.name.length > 15 ? page.name.length * 0.62 : page.name.length) } },
      h('p.d-head__bab', null, page.group), h('h1.rt-letters', { tabindex: '-1', dataset: { rt: 'letters', reach: '120' } }, page.name), h('p.d-head__lead', null, rich(page.lead)),
      css.length + js.length > 0 && h('div.d-files', null, [...css, ...js].map(([f, n]) => h('span', null, h('code', null, f), ` ${kb(n)}`)), !js.length && h('span', null, 'Tanpa JavaScript')),
      h('i.rt-face.d-head__maskot', { dataset: { rt: 'face', idle: '25', shape: page.shape || (me > 0 ? bentuk[(bentuk.indexOf(shape) + me * 3) % bentuk.length] : shape), mood: page.mood || mood } })));
    if (page.intro) body.append(page.intro(D));
    for (const ex of page.examples || []) {
      const s = stage(ex, page); starts.push(s);
      body.append(h('section.d-ex', { id: `${page.id}-${ex.id}` }, h('div.d-ex__head', null, h('h2', null, h('a', { href: `#/${page.id}/${ex.id}` }, ex.title)), ex.text && h('p', null, rich(ex.text))), s.el));
    }
    body.append(...api(page));
    if (page.outro) body.append(page.outro(D));
    const i = listed.indexOf(page), prev = listed[i - 1], next = listed[i + 1];
    body.append(h('nav.d-next', { 'aria-label': 'Halaman lain' }, prev && h('a', { href: `#/${prev.id}` }, h('small', null, 'Sebelumnya'), prev.name), next && h('a', { href: `#/${next.id}` }, h('small', null, 'Berikutnya'), next.name)));
    const links = [...(page.examples || []).map((e) => [e.id, e.title]), ...(page.toc || []), ...Object.entries(API).filter(([k]) => page[k]).map(([k, v]) => [k, v[0]])];
    const toc = links.length > 1 && !page.wide ? h('nav.d-toc', { 'aria-label': 'Di halaman ini' }, h('p', null, 'Di halaman ini'), links.map(([id, t]) => h('a', { href: `#/${page.id}/${id}`, dataset: { to: `${page.id}-${id}` } }, t))) : null;
    main.replaceChildren(h('div.d-page', { dataset: page.wide ? { wide: '' } : {} }, body, toc));
    starts.forEach((s) => s.start());
    page.mount?.(body, D);
    spy(toc);
  }
  let unspy = () => {};
  function spy(toc) {
    unspy(); if (!toc) return;
    const links = $$('a', toc), pairs = links.map((a) => [a, document.getElementById(a.dataset.to)]).filter((x) => x[1]); let frame;
    const sync = () => { let cur = pairs[0]; for (const p of pairs) if (p[1].getBoundingClientRect().top < 150) cur = p; if (innerHeight + scrollY >= document.body.scrollHeight - 8) cur = pairs.at(-1); links.forEach((a) => (a === cur?.[0] ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); };
    const on = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(sync); };
    addEventListener('scroll', on, { passive: true }); unspy = () => removeEventListener('scroll', on); sync();
  }

  let current = null;
  async function route(first) {
    const [, id = 'home', sec] = decodeURIComponent(location.hash).split('/');
    const page = D.pages.find((p) => p.id === (id || 'home')) || D.pages.find((p) => p.id === 'home');
    if (page !== current) {
      current = page;
      document.title = page.id === 'home' ? 'Raut · UI yang bisa baper' : `${page.name} · Raut`;
      $$('dialog[open]').forEach((d) => d.close());
      // Semua yang berubah ada di dalam `go`, supaya halaman lama terpotret utuh sebelum tersapu
      const go = () => {
        document.body.dataset.page = page.id; follow(page); render(page);
        $$('.d-nav a').forEach((a) => (a.dataset.id === page.id ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
        const atas = $$('.d-top__links a'), punya = (a) => a.dataset.for?.split(' ').includes(page.id), khusus = atas.some(punya);
        atas.forEach((a) => { const on = a.dataset.for ? punya(a) : !!page.group && !khusus; if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
        $('.d-side [aria-current]')?.scrollIntoView({ block: 'nearest' });
      };
      const same = root.dataset.rasa === (saved() || (page.group ? babOf(page)[0] : '')) || first; let drop = null;
      if (same || still() || !document.startViewTransition) go(); else drop = Raut.theme.sweep(go, tapAt || undefined);
      const land = () => { if (!sec) { scrollTo({ top: 0, behavior: 'instant' }); if (!first) $('h1', main)?.focus({ preventScroll: true }); } solid(); };
      if (drop) await drop.updateCallbackDone.catch(() => {}); if (page !== current) return; land();
    }
    if (sec) requestAnimationFrame(() => document.getElementById(`${page.id}-${sec}`)?.scrollIntoView({ behavior: first ? 'instant' : undefined, block: 'start' }));
  }

  /* ── Bilah atas ─────────────────────────────────────────────────────────────────────────────────────── */
  const top = $('.d-top');
  const solid = () => { const hero = $('[data-hero]'); top.toggleAttribute('data-solid', !hero || scrollY > hero.offsetHeight - 160); top.toggleAttribute('data-lifted', scrollY > 24); };
  addEventListener('scroll', solid, { passive: true });
  $('[data-toggle-theme]')?.addEventListener('click', D.toggleTheme);
  $('#pilih-rasa')?.append(h('b.d-rasa__title', null, 'Pilih rasa'), h('p.rt-small.rt-muted', null, 'Biarkan "Ikut bab" kalau mau tiap bab beda rasa.'), D.bola());
  const bunyi = $('[data-toggle-sound]'), paintSound = () => { const on = Raut.sound(); bunyi?.setAttribute('aria-pressed', String(on)); if (bunyi) bunyi.firstElementChild.className = `rt-icon rt-i-speaker-${on ? 'high' : 'slash'}`; };
  bunyi?.addEventListener('click', () => { Raut.sound(!Raut.sound()); paintSound(); }); paintSound();
  root.addEventListener('rt:theme', () => { if (saved() === 'racikan') paintRasa(); });

  /* ── Pencarian ──────────────────────────────────────────────────────────────────────────────────────── */
  const go = (hash) => () => { location.hash = hash; };
  const find = Raut.command('#cari', { placeholder: 'Cari komponen, contoh, atau pengaturan', items: [
    ...D.groups.map((g) => ({ group: g, items: listed.filter((p) => p.group === g).map((p) => ({ text: p.name, note: p.short || '', icon: p.icon || 'square', keywords: p.keywords || '', run: go(`#/${p.id}`) })) })),
    { group: 'Contoh', items: listed.flatMap((p) => (p.examples || []).map((e) => ({ text: e.title, note: p.name, icon: 'code', hidden: true, keywords: p.name, run: go(`#/${p.id}/${e.id}`) }))) },
    { group: 'Pengaturan', items: [{ text: 'Ganti terang atau gelap', icon: 'circle-half', keywords: 'dark light mode tema', run: () => D.toggleTheme() }, { text: 'Ganti rasa', icon: 'palette', keywords: 'accent color warna aksen flavour', items: [['', 'Ikut bab'], ...D.rasa].map(([id, n]) => ({ text: n, icon: 'circle', value: id, run: () => D.pilihRasa(id) })) }, { text: 'Bunyi kenyal', icon: 'speaker-high', keywords: 'suara sound mute', run: () => { Raut.sound(!Raut.sound()); paintSound(); } }, { text: 'Salin tag pemasangan', icon: 'copy', keywords: 'install cdn link script', run: () => Raut.copy('<link rel="stylesheet" href="dist/raut.min.css">\n<link rel="stylesheet" href="dist/raut-icons.css">\n<script src="dist/raut.min.js" defer></script>').then(() => Raut.toast.success('Tag pemasangan tersalin')) }] },
  ] });
  Raut.hotkey('/', () => { if (!find.el.open) Raut.open(find.el); });

  /* ── Mulai ──────────────────────────────────────────────────────────────────────────────────────────── */
  side.append(nav()); $('#laci-nav')?.append(nav()); paintRasa();
  $('#laci')?.addEventListener('click', (e) => { if (e.target.closest('a')) Raut.close('#laci'); });
  $$('.d-find .rt-kbd').forEach((k, i) => { k.textContent = i ? 'K' : /mac|iphone|ipad/i.test(navigator.platform) ? '⌘' : 'Ctrl'; });
  addEventListener('hashchange', () => route()); route(true);
})();
