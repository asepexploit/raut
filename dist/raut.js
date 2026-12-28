/*! Raut v1.0.0 | MIT | ikon: Phosphor (MIT), huruf: Bagel Fat One, Gabarito, Geist Mono (OFL) */
(() => {
  // src/js/core/core.js
  var registry = /* @__PURE__ */ new Map();
  var instances = /* @__PURE__ */ new WeakMap();
  var seq = 0;
  var uid = (prefix = "rt") => `${prefix}-${(++seq).toString(36)}`;
  var $ = (sel, root2 = document) => typeof sel === "string" ? root2.querySelector(sel) : sel;
  var $$ = (sel, root2 = document) => [...root2.querySelectorAll(sel)];
  var clamp = (n2, lo, hi) => Math.min(hi, Math.max(lo, n2));
  var isRTL = (el) => getComputedStyle(el || document.documentElement).direction === "rtl";
  var reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isMac = () => /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
  var raf = (fn) => requestAnimationFrame(fn);
  var debounce = (fn, ms = 120) => {
    let t2;
    return (...a) => {
      clearTimeout(t2);
      t2 = setTimeout(() => fn(...a), ms);
    };
  };
  function h(tag, props, ...kids) {
    const [name, ...cls] = tag.split(".");
    const el = document.createElement(name || "div");
    if (cls.length) el.className = cls.join(" ");
    for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === "class") el.className = `${el.className} ${v}`.trim();
      else if (k === "style" && typeof v === "object") for (const s3 in v) el.style.setProperty(s3, v[s3]);
      else if (k === "dataset") Object.assign(el.dataset, v);
      else if (typeof v !== "string" && typeof v !== "number" && k in el) el[k] = v;
      else el.setAttribute(k, v === true ? "" : v);
    }
    el.append(...kids.flat(3).filter((x) => x != null && x !== false));
    return el;
  }
  var icon = (name) => h(`i.rt-icon.rt-i-${name}`, { "aria-hidden": "true" });
  var polite;
  var urgent;
  function announce(text, now = false) {
    if (!polite) document.body.append(polite = h("div.rt-sr", { "aria-live": "polite" }), urgent = h("div.rt-sr", { "aria-live": "assertive" }));
    const box = now ? urgent : polite;
    if (!box.isConnected) document.body.append(box);
    box.textContent = "";
    setTimeout(() => {
      box.textContent = text;
    }, 60);
  }
  function emit(el, type, detail, cancelable = false) {
    const ev = new CustomEvent(`rt:${type}`, { bubbles: true, cancelable, detail });
    el.dispatchEvent(ev);
    return !ev.defaultPrevented;
  }
  var parse = (raw, def) => {
    if (raw === "" && typeof def !== "string") return true;
    if (typeof def === "number") return Number.isNaN(+raw) ? def : +raw;
    if (typeof def === "boolean") return raw !== "false";
    if (def && typeof def === "object" || def === null && /^[[{]/.test(raw)) {
      try {
        return JSON.parse(raw);
      } catch {
        return def;
      }
    }
    return raw;
  };
  var Component = class {
    static defaults = {};
    constructor(el, opts = {}) {
      this.el = el;
      const defs = this.constructor.defaults;
      const data = {};
      for (const k in defs) if (el.dataset[k] !== void 0) data[k] = parse(el.dataset[k], defs[k]);
      this.opts = { ...defs, ...data, ...opts };
      this._ac = new AbortController();
      this._clean = [];
    }
    /** Listener yang otomatis lepas saat komponen dihancurkan. */
    on(target, types, fn, options = {}) {
      for (const t2 of types.split(" ")) target.addEventListener(t2, fn, { ...options, signal: this._ac.signal });
      return this;
    }
    own(fn) {
      this._clean.push(fn);
      return this;
    }
    emit(type, detail, cancelable) {
      return emit(this.el, type, detail, cancelable);
    }
    destroy() {
      this._ac.abort();
      for (const fn of this._clean.splice(0)) fn();
      const map = instances.get(this.el);
      if (map) {
        for (const [k, v] of map) if (v === this) map.delete(k);
      }
    }
  };
  function register(name, Class) {
    registry.set(name, Class);
    return Class;
  }
  var names = () => [...registry.keys()];
  function create(name, target, opts) {
    const el = $(target);
    const Class = registry.get(name);
    if (!Class) throw new Error(`Raut: komponen "${name}" tidak dikenal`);
    if (!el) throw new Error(`Raut: elemen untuk "${name}" tidak ditemukan (${target})`);
    let map = instances.get(el);
    if (!map) instances.set(el, map = /* @__PURE__ */ new Map());
    if (map.has(name)) {
      if (!opts) return map.get(name);
      map.get(name).destroy();
      map = instances.get(el);
    }
    const inst = new Class(el, opts);
    map.set(name, inst);
    return inst;
  }
  function get(target, name) {
    const map = instances.get($(target));
    if (!map) return null;
    return name ? map.get(name) ?? null : map.values().next().value ?? null;
  }
  var upgraders = [];
  var upgrade = (selector, fn) => upgraders.push([selector, fn]);
  function init(root2 = document) {
    const each = (sel, fn) => {
      if (root2.matches?.(sel)) fn(root2);
      root2.querySelectorAll?.(sel).forEach(fn);
    };
    each("[data-rt]", (el) => {
      for (const name of el.dataset.rt.split(/\s+/)) {
        if (!name || !registry.has(name) || instances.get(el)?.has(name)) continue;
        try {
          create(name, el);
        } catch (err) {
          console.error(`Raut: gagal memuat "${name}"`, el, err);
        }
      }
    });
    for (const [sel, fn] of upgraders) each(sel, fn);
  }
  function destroy(root2) {
    const el = $(root2);
    if (!el) return;
    for (const n2 of [el, ...el.querySelectorAll("*")]) {
      const map = instances.get(n2);
      if (map) for (const i of [...map.values()]) i.destroy();
    }
  }
  var observer;
  function observe() {
    if (observer) return;
    observer = new MutationObserver((list) => {
      for (const m of list) {
        for (const n2 of m.addedNodes) if (n2.nodeType === 1 && n2.isConnected) init(n2);
        for (const n2 of m.removedNodes) if (n2.nodeType === 1) queueMicrotask(() => {
          if (!n2.isConnected) destroy(n2);
        });
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
  function hotkey(spec, fn, { signal, target = document } = {}) {
    const parts2 = spec.toLowerCase().split("+").map((s3) => s3.trim()), key = parts2.pop() || "+";
    const need = { mod: parts2.includes("mod"), shift: parts2.includes("shift"), alt: parts2.includes("alt"), ctrl: parts2.includes("ctrl") };
    const mac = isMac();
    const handler = (e) => {
      if (e.isComposing || e.defaultPrevented) return;
      const typing = e.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
      if (typing && !need.mod && !need.ctrl && !need.alt) return;
      const ctrl = need.ctrl || need.mod && !mac, meta = need.mod && mac;
      if (e.ctrlKey !== ctrl || e.metaKey !== meta || e.altKey !== need.alt) return;
      if (e.key.toLowerCase() !== key && e.code.toLowerCase() !== `key${key}`) return;
      if (need.shift !== e.shiftKey && /^[a-z0-9]$/.test(key)) return;
      e.preventDefault();
      fn(e);
    };
    target.addEventListener("keydown", handler, { signal });
    return () => target.removeEventListener("keydown", handler);
  }

  // src/js/core/i18n.js
  var dict = {
    id: {
      close: "Tutup",
      cancel: "Batal",
      ok: "Oke",
      confirm: "Lanjutkan",
      clear: "Kosongkan",
      apply: "Terapkan",
      save: "Simpan",
      remove: "Hapus {0}",
      search: "Cari",
      none: "Tidak ada hasil",
      noneFor: "Tidak ada hasil untuk “{0}”",
      choose: "Pilih",
      selected: "{0} dipilih",
      selectAll: "Pilih semua",
      create: "Tambah “{0}”",
      max: "Maksimal {0} pilihan",
      prev: "Sebelumnya",
      next: "Berikutnya",
      page: "Halaman {0}",
      pages: "Navigasi halaman",
      more: "{0} lagi",
      today: "Hari ini",
      prevMonth: "Bulan sebelumnya",
      nextMonth: "Bulan berikutnya",
      pickMonth: "Pilih bulan",
      pickYear: "Pilih tahun",
      openCalendar: "Buka kalender",
      days: "{0} hari",
      from: "Mulai",
      to: "Selesai",
      showPassword: "Tampilkan sandi",
      hidePassword: "Sembunyikan sandi",
      copied: "Tersalin",
      required: "Wajib diisi",
      typeMismatchEmail: "Tulis alamat email yang lengkap, misalnya nama@contoh.id",
      typeMismatchUrl: "Tulis URL lengkap, diawali https://",
      tooShort: "Minimal {0} karakter, sekarang {1}",
      tooLong: "Maksimal {0} karakter",
      rangeUnderflow: "Nilai terkecil {0}",
      rangeOverflow: "Nilai terbesar {0}",
      patternMismatch: "Format belum sesuai",
      badInput: "Isian tidak dikenali",
      stepMismatch: "Gunakan kelipatan {0}",
      mismatch: "Belum sama dengan isian sebelumnya",
      customError: "Isian belum sesuai",
      fileDrop: "Jatuhkan berkas di sini atau {0}",
      fileBrowse: "pilih dari perangkat",
      fileType: "Jenis berkas tidak didukung",
      fileSize: "Melebihi batas {0}",
      fileCount: "Maksimal {0} berkas",
      fileDone: "Selesai",
      fileFail: "Gagal diunggah",
      fileWait: "Menunggu",
      retry: "Coba lagi",
      fileSummary: "{0} dari {1} berkas selesai",
      addEvent: "Tambah acara",
      eventName: "Nama acara",
      eventTime: "Jam",
      noEvents: "Tidak ada acara",
      deleteEvent: "Hapus acara",
      moveTo: "Pindahkan ke",
      move: "Pindahkan",
      movedTo: "{0} dipindah ke {1}",
      columns: "Kolom",
      density: "Kerapatan",
      compact: "Rapat",
      normal: "Normal",
      roomy: "Lega",
      exportCsv: "Ekspor CSV",
      rowsPerPage: "Baris",
      rowsInfo: "{0}–{1} dari {2}",
      rowsAll: "{0} baris",
      selectRow: "Pilih baris",
      filter: "Saring",
      deselect: "Batalkan pilihan",
      sortAsc: "urut naik",
      sortDesc: "urut turun",
      table: "Lihat tabel",
      chart: "Lihat grafik",
      total: "Total",
      step: "Langkah {0} dari {1}",
      notifications: "Notifikasi",
      cmdSelect: "pilih",
      cmdMove: "pindah",
      cmdClose: "tutup",
      cmdNone: "Tidak ada yang cocok dengan “{0}”",
      cmdHint: "Coba kata kunci yang lebih pendek.",
      back: "Kembali",
      typeToConfirm: "Ketik {0} untuk melanjutkan",
      less: "Kurangi",
      add: "Tambah",
      carousel: "korsel",
      slides: "Pilih slide",
      slide: "Slide {0}",
      slideOf: "Slide {0} dari {1}",
      skip: "Skip",
      want: "Mau",
      deck: "tumpukan kartu",
      reveal: "Buka saja",
      scratch: "Gosok aku",
      tapAgain: "Ketuk sekali lagi",
      working: "Sebentar",
      sticker: "stiker, pindahkan dengan panah",
      pause: "Jeda gerakan",
      play: "Jalankan gerakan",
      messages: "Percakapan",
      typing: "Sedang mengetik"
    },
    en: {
      close: "Close",
      cancel: "Cancel",
      ok: "OK",
      confirm: "Continue",
      clear: "Clear",
      apply: "Apply",
      save: "Save",
      remove: "Remove {0}",
      search: "Search",
      none: "No results",
      noneFor: "No results for “{0}”",
      choose: "Select",
      selected: "{0} selected",
      selectAll: "Select all",
      create: "Add “{0}”",
      max: "Up to {0} choices",
      prev: "Previous",
      next: "Next",
      page: "Page {0}",
      pages: "Pagination",
      more: "{0} more",
      today: "Today",
      prevMonth: "Previous month",
      nextMonth: "Next month",
      pickMonth: "Choose month",
      pickYear: "Choose year",
      openCalendar: "Open calendar",
      days: "{0} days",
      from: "Start",
      to: "End",
      showPassword: "Show password",
      hidePassword: "Hide password",
      copied: "Copied",
      required: "This field is required",
      typeMismatchEmail: "Enter a full email address, like name@example.com",
      typeMismatchUrl: "Enter a full URL starting with https://",
      tooShort: "Use at least {0} characters, currently {1}",
      tooLong: "Use at most {0} characters",
      rangeUnderflow: "Minimum is {0}",
      rangeOverflow: "Maximum is {0}",
      patternMismatch: "The format does not match",
      badInput: "This value is not recognised",
      stepMismatch: "Use steps of {0}",
      mismatch: "Does not match the previous field",
      customError: "This value is not valid",
      fileDrop: "Drop files here or {0}",
      fileBrowse: "browse your device",
      fileType: "File type not supported",
      fileSize: "Larger than {0}",
      fileCount: "Up to {0} files",
      fileDone: "Done",
      fileFail: "Upload failed",
      fileWait: "Waiting",
      retry: "Retry",
      fileSummary: "{0} of {1} files done",
      addEvent: "Add event",
      eventName: "Event name",
      eventTime: "Time",
      noEvents: "No events",
      deleteEvent: "Delete event",
      moveTo: "Move to",
      move: "Move",
      movedTo: "{0} moved to {1}",
      columns: "Columns",
      density: "Density",
      compact: "Compact",
      normal: "Normal",
      roomy: "Roomy",
      exportCsv: "Export CSV",
      rowsPerPage: "Rows",
      rowsInfo: "{0}–{1} of {2}",
      rowsAll: "{0} rows",
      selectRow: "Select row",
      filter: "Filter",
      deselect: "Clear selection",
      sortAsc: "sorted ascending",
      sortDesc: "sorted descending",
      table: "View table",
      chart: "View chart",
      total: "Total",
      step: "Step {0} of {1}",
      notifications: "Notifications",
      cmdSelect: "select",
      cmdMove: "move",
      cmdClose: "close",
      cmdNone: "Nothing matches “{0}”",
      cmdHint: "Try a shorter keyword.",
      back: "Back",
      typeToConfirm: "Type {0} to continue",
      less: "Decrease",
      add: "Increase",
      carousel: "carousel",
      slides: "Choose slide",
      slide: "Slide {0}",
      slideOf: "Slide {0} of {1}",
      skip: "Skip",
      want: "Want",
      deck: "card pile",
      reveal: "Just open it",
      scratch: "Scratch me",
      tapAgain: "Tap once more",
      working: "One moment",
      sticker: "sticker, move with arrow keys",
      pause: "Pause motion",
      play: "Play motion",
      messages: "Conversation",
      typing: "Typing"
    }
  };
  var locale = () => document.documentElement.lang || "id";
  var lang = () => dict[locale()] ? locale() : dict[locale().split("-")[0]] ? locale().split("-")[0] : "en";
  var t = (key, ...args) => (dict[lang()][key] ?? dict.en[key] ?? key).replace(/\{(\d)\}/g, (_, i) => args[i] ?? "");
  var strings = (code, map) => {
    dict[code] = { ...dict[code] || dict.en, ...map };
  };
  var cache = /* @__PURE__ */ new Map();
  var memo = (Ctor, opts) => {
    const k = Ctor.name + locale() + JSON.stringify(opts);
    if (!cache.has(k)) cache.set(k, new Ctor(locale(), opts));
    return cache.get(k);
  };
  var fmtNumber = (n2, opts = {}) => memo(Intl.NumberFormat, opts).format(n2);
  var fmtDate = (d, opts = { day: "numeric", month: "short", year: "numeric" }) => memo(Intl.DateTimeFormat, opts).format(d);
  var compare = (a, b) => memo(Intl.Collator, { numeric: true, sensitivity: "base" }).compare(a, b);
  function fmtBytes(n2) {
    const u = ["B", "KB", "MB", "GB"];
    const i = n2 < 1 ? 0 : Math.min(3, Math.floor(Math.log(n2) / Math.log(1024)));
    return `${fmtNumber(n2 / 1024 ** i, { maximumFractionDigits: i ? 1 : 0 })} ${u[i]}`;
  }
  function formatter(spec, unit = "") {
    if (typeof spec === "function") return spec;
    const o = { compact: { notation: "compact", maximumFractionDigits: 1 }, percent: { style: "percent", maximumFractionDigits: 1 }, idr: { style: "currency", currency: "IDR", maximumFractionDigits: 0 }, usd: { style: "currency", currency: "USD", maximumFractionDigits: 0 }, idrc: { style: "currency", currency: "IDR", notation: "compact", maximumFractionDigits: 1 } }[spec] || { maximumFractionDigits: 2 };
    return (n2) => fmtNumber(n2, o) + unit;
  }

  // src/js/core/position.js
  var OPP = { top: "bottom", bottom: "top", left: "right", right: "left" };
  function place(anchor, float, { spec = "bottom-start", offset = 6, pad = 8, match = false, arrow = false } = {}) {
    const virtual = !(anchor instanceof Element);
    const a = virtual ? { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0, height: 0 } : anchor.getBoundingClientRect();
    const rtl = isRTL(virtual ? document.documentElement : anchor);
    const vw = document.documentElement.clientWidth, vh = window.innerHeight;
    let [side, align = "center"] = spec.split("-");
    if (side === "start") side = rtl ? "right" : "left";
    if (side === "end") side = rtl ? "left" : "right";
    float.style.setProperty("--rt-pop-max", `${vh - pad * 2}px`);
    if (match) float.style.minWidth = `${a.width}px`;
    const w = float.offsetWidth;
    let ht = float.offsetHeight;
    const room = { top: a.top - offset - pad, bottom: vh - a.bottom - offset - pad, left: a.left - offset - pad, right: vw - a.right - offset - pad };
    const need = side === "top" || side === "bottom" ? ht : w;
    if (need > room[side] && room[OPP[side]] > room[side]) side = OPP[side];
    const vertical = side === "top" || side === "bottom";
    let x, y;
    if (vertical) {
      const max = Math.max(140, room[side]);
      float.style.setProperty("--rt-pop-max", `${max}px`);
      ht = Math.min(ht, max);
      const startLeft = rtl ? a.right - w : a.left, endLeft = rtl ? a.left : a.right - w;
      x = align === "start" ? startLeft : align === "end" ? endLeft : a.left + a.width / 2 - w / 2;
      y = side === "bottom" ? a.bottom + offset : a.top - offset - ht;
    } else {
      y = align === "start" ? a.top : align === "end" ? a.bottom - ht : a.top + a.height / 2 - ht / 2;
      x = side === "right" ? a.right + offset : a.left - offset - w;
    }
    x = clamp(x, pad, Math.max(pad, vw - w - pad));
    y = clamp(y, pad, Math.max(pad, vh - ht - pad));
    float.style.left = `${Math.round(x)}px`;
    float.style.top = `${Math.round(y)}px`;
    const cx = clamp(a.left + a.width / 2 - x, 10, w - 10), cy = clamp(a.top + a.height / 2 - y, 10, ht - 10);
    float.style.setProperty("--rt-pop-origin", vertical ? `${cx}px ${side === "bottom" ? "0" : "100%"}` : `${side === "right" ? "0" : "100%"} ${cy}px`);
    float.dataset.side = side;
    if (arrow) {
      const ax = vertical ? cx - 4 : side === "right" ? -3 : w - 5;
      float.style.setProperty("--rt-arrow-x", `${rtl ? w - ax - 8 : ax}px`);
      float.style.setProperty("--rt-arrow-y", `${vertical ? side === "bottom" ? -3 : ht - 5 : cy - 4}px`);
    }
    return side;
  }
  function track(anchor, float, opts) {
    let frame2 = 0;
    const update = () => {
      cancelAnimationFrame(frame2);
      frame2 = requestAnimationFrame(() => {
        if (anchor instanceof Element && !anchor.isConnected) return;
        place(anchor, float, opts);
      });
    };
    place(anchor, float, opts);
    const onScroll = (e) => {
      if (e.target !== float && !float.contains(e.target)) update();
    };
    addEventListener("scroll", onScroll, { capture: true, passive: true });
    addEventListener("resize", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(float);
    if (anchor instanceof Element) ro.observe(anchor);
    return () => {
      cancelAnimationFrame(frame2);
      removeEventListener("scroll", onScroll, { capture: true });
      removeEventListener("resize", update);
      ro.disconnect();
    };
  }

  // src/js/core/list.js
  var enabled = (el) => !el.hidden && !el.disabled && el.getAttribute("aria-disabled") !== "true";
  function step(items, current, delta, wrap = true) {
    const list = items.filter(enabled);
    if (!list.length) return null;
    const i = list.indexOf(current);
    if (i < 0) return delta > 0 ? list[0] : list.at(-1);
    const n2 = i + delta;
    return wrap ? list[(n2 + list.length) % list.length] : list[Math.min(list.length - 1, Math.max(0, n2))];
  }
  function typeahead(ms = 550) {
    let buf = "", timer;
    return (key, items, current, text = (el) => el.textContent) => {
      if (key.length !== 1 || key === " " && !buf) return null;
      clearTimeout(timer);
      timer = setTimeout(() => buf = "", ms);
      buf += key.toLowerCase();
      const same2 = [...buf].every((c) => c === buf[0]);
      const q = same2 ? buf[0] : buf;
      const list = items.filter(enabled);
      const from = list.indexOf(current) + (same2 ? 1 : 0);
      return [...list.slice(Math.max(0, from)), ...list.slice(0, Math.max(0, from))].find((el) => text(el).trim().toLowerCase().startsWith(q)) || null;
    };
  }
  var norm = (s3) => s3.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  function fuzzy(query, text) {
    const q = norm(query.trim()), s3 = norm(text);
    if (!q) return { score: 1, hits: [] };
    const at2 = s3.indexOf(q);
    if (at2 >= 0) return { score: 100 - at2 * 0.4 - (s3.length - q.length) * 0.05 + (at2 === 0 || /\W/.test(s3[at2 - 1]) ? 40 : 0), hits: Array.from({ length: q.length }, (_, i2) => at2 + i2) };
    const hits = [];
    let i = 0, score = 0, last2 = -2;
    for (let j = 0; j < s3.length && i < q.length; j++) {
      if (q[i] === " ") {
        i++;
        j--;
        continue;
      }
      if (s3[j] === q[i]) {
        score += j === last2 + 1 ? 4 : 1;
        if (j === 0 || /\W/.test(s3[j - 1])) score += 3;
        hits.push(j);
        last2 = j;
        i++;
      }
    }
    return i < q.length || hits.at(-1) - hits[0] > q.length * 4 ? { score: 0, hits: [] } : { score: score / (1 + hits.at(-1) - hits[0] - hits.length + 1) + score * 0.2, hits };
  }
  function highlight(text, hits) {
    if (!hits?.length) return [text];
    const set = new Set(hits), out = [];
    let buf = "", on2 = false;
    const flush = () => {
      if (buf) out.push(on2 ? h("mark", null, buf) : buf);
      buf = "";
    };
    [...text].forEach((c, i) => {
      if (set.has(i) !== on2) {
        flush();
        on2 = !on2;
      }
      buf += c;
    });
    flush();
    return out;
  }

  // src/js/components/overlay.js
  var anchors = /* @__PURE__ */ new WeakMap();
  var tracking = /* @__PURE__ */ new WeakMap();
  var stack = [];
  var keyboard = false;
  var tap = null;
  var topDialog = () => stack.findLast((d) => d.open) || null;
  var isPopover = (el) => el?.hasAttribute?.("popover");
  var isOpen = (el) => isPopover(el) ? el.matches(":popover-open") : !!el?.open;
  var planted = (el) => el.classList.contains("rt-pop--inline");
  var menuItems = (menu) => $$(".rt-menu__item", menu).filter((i) => i.closest(".rt-menu") === menu);
  function open(target, { trigger, at: at2, spec } = {}) {
    const el = $(target);
    if (!el) throw new Error(`Raut.open: "${target}" tidak ditemukan`);
    if (el instanceof HTMLDialogElement) return openDialog(el, trigger);
    if (isPopover(el)) {
      anchors.set(el, at2 || trigger || anchors.get(el));
      if (spec) el.dataset.placement = spec;
      if (!isOpen(el)) el.showPopover();
    }
    return el;
  }
  function close(target, value) {
    const el = $(target);
    if (el instanceof HTMLDialogElement) {
      if (el.open) el.close(value);
    } else if (isPopover(el) && isOpen(el)) el.hidePopover();
  }
  var toggle = (target, opts) => isOpen($(target)) ? close(target) : open(target, opts);
  var FIELD = '[autofocus], .rt-dialog__body :is(input:not([type="hidden"]), select, textarea, button, a[href]):not([disabled]), .rt-dialog__foot button:not([disabled])';
  function openDialog(el, trigger) {
    if (el.open) return el;
    if (!emit(el, "beforeopen", { trigger }, true)) return el;
    if (!stack.length) document.documentElement.style.setProperty("--rt-sbw", `${innerWidth - document.documentElement.clientWidth}px`);
    const box = trigger instanceof Element ? trigger.getBoundingClientRect() : null, from = box?.width ? { x: box.left + box.width / 2, y: box.top + box.height / 2 } : tap && performance.now() - tap.t < 1500 ? tap : null;
    el.style.setProperty("--rt-from-x", from ? `${Math.round(from.x - innerWidth / 2)}px` : "0px");
    el.style.setProperty("--rt-from-y", from ? `${Math.round(from.y - innerHeight / 2)}px` : "60px");
    el.returnValue = "";
    el.showModal();
    stack.push(el);
    const first = $("[autofocus]", el) || (keyboard ? $(FIELD, el) : null);
    if (first) first.focus();
    else {
      if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
      el.style.outline = "none";
      el.focus({ preventScroll: true });
    }
    emit(el, "open", { trigger });
    return el;
  }
  var onBackdrop = (el, e) => {
    const r = el.getBoundingClientRect();
    return e.target === el && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom);
  };
  function dragDrawer(e) {
    const grip = e.target.closest?.(".rt-drawer__grip");
    const el = grip?.closest(".rt-drawer");
    if (!el || e.button) return;
    const y0 = e.clientY;
    let y = 0, vy = 0, last2 = y0, at2 = e.timeStamp;
    grip.setPointerCapture(e.pointerId);
    el.dataset.dragging = "";
    const move = (ev) => {
      y = ev.clientY - y0;
      vy = (ev.clientY - last2) / Math.max(1, ev.timeStamp - at2);
      last2 = ev.clientY;
      at2 = ev.timeStamp;
      el.style.setProperty("--rt-drag", `${y > 0 ? y : y / 6}px`);
    };
    const up = () => {
      grip.removeEventListener("pointermove", move);
      delete el.dataset.dragging;
      if (y > Math.min(140, el.offsetHeight / 3) || vy > 0.6) el.close();
      raf(() => el.style.removeProperty("--rt-drag"));
    };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up, { once: true });
    grip.addEventListener("pointercancel", up, { once: true });
  }
  function confirm({ title, text, confirm: yes = t("confirm"), cancel = t("cancel"), tone = "accent", icon: ic, mood, match } = {}) {
    return new Promise((resolve) => {
      const id = uid("confirm");
      const ok = h(`button.rt-btn.rt-btn--solid.rt-tone-${tone}`, { type: "submit", value: "ok", disabled: !!match }, yes);
      const input = match && h("input.rt-input", { type: "text", autocomplete: "off", spellcheck: "false", id: `${id}-m`, autofocus: true, onInput: (e) => {
        const v = e.target.value.trim();
        ok.disabled = v !== match;
        panic(v);
      } });
      const calm = mood || (tone === "danger" ? "kaget" : tone === "warning" ? "mikir" : "senang");
      const panic = (v) => {
        const f = !ic && tone === "danger" && get($(".rt-face", el), "face");
        if (!f) return;
        const near = match.startsWith(v) ? v.length / match.length : 0, m = near === 1 ? "pusing" : near >= 0.5 ? "sedih" : calm;
        if (f.now !== m) {
          f.mood(m);
          if (near >= 0.5) f.shake();
        }
      };
      const [a, b] = t("typeToConfirm", "\0").split("\0");
      const el = h(
        "dialog.rt-dialog.rt-dialog--sm",
        { role: "alertdialog", "aria-labelledby": `${id}-t`, "aria-describedby": `${id}-d`, "data-static": "" },
        h(
          "form",
          { method: "dialog" },
          h("div.rt-dialog__head", null, ic ? h(`span.rt-chip-icon.rt-tone-${tone}`, null, icon(ic)) : h(`i.rt-face.rt-face--flat.rt-tone-${tone}`, { "data-rt": "face", "data-mood": calm, "data-shape": tone === "danger" ? "tetes" : "bunga" }), h("div", null, h("h2.rt-dialog__title", { id: `${id}-t` }, title), text && h("p.rt-dialog__desc", { id: `${id}-d` }, text))),
          h("div.rt-dialog__body", null, match && h("div.rt-field", null, h("label.rt-label", { for: `${id}-m` }, a, h("code.rt-inline", null, match), b), input)),
          h("div.rt-dialog__foot", null, h("button.rt-btn", { type: "button", autofocus: !match, onClick: () => el.close("") }, cancel), ok)
          /* bukan submit: Enter di isian harus berarti ya */
        )
      );
      document.body.append(el);
      el.addEventListener("close", () => {
        resolve(el.returnValue === "ok");
        setTimeout(() => el.remove(), 600);
      }, { once: true });
      openDialog(el);
    });
  }
  function onPopover(e) {
    const el = e.target;
    if (!(el instanceof HTMLElement) || !el.classList.contains("rt-pop") || el.dataset.rtManaged !== void 0) return;
    const opening = e.newState === "open";
    const anchor = anchors.get(el);
    if (anchor instanceof Element) anchor.setAttribute("aria-expanded", opening);
    if (!opening) {
      tracking.get(el)?.();
      tracking.delete(el);
      closeSubs(el);
      emit(el, "close", { trigger: anchor });
      return;
    }
    const sub = el.parentElement?.closest(".rt-menu") && el.classList.contains("rt-menu");
    let done2 = false;
    const settle2 = () => {
      if (done2 || !isOpen(el)) return;
      done2 = true;
      tracking.get(el)?.();
      tracking.set(el, track(anchor || document.body, el, { spec: el.dataset.placement || (sub ? "end-start" : "bottom-start"), offset: sub ? 3 : +(el.dataset.offset ?? 6) }));
      if (el.classList.contains("rt-menu") && !el.contains(document.activeElement)) {
        el.tabIndex = -1;
        el.style.outline = "none";
        if (keyboard) step(menuItems(el), null, 1)?.focus({ preventScroll: true });
        else if (!sub) el.focus({ preventScroll: true });
      }
      emit(el, "open", { trigger: anchor });
    };
    queueMicrotask(() => {
      settle2();
      if (!done2) {
        el.addEventListener("toggle", settle2, { once: true });
        raf(settle2);
      }
    });
  }
  var subOf = (item) => item?.dataset.rtSub ? $(item.dataset.rtSub) : item?.nextElementSibling?.matches(".rt-menu") ? item.nextElementSibling : null;
  var closeSubs = (menu, except) => menuItems(menu).forEach((i) => {
    const s3 = subOf(i);
    if (s3 && s3 !== except && isOpen(s3)) s3.hidePopover();
  });
  function openSub(item, focusFirst) {
    const sub = subOf(item);
    if (!sub) return;
    clearTimeout(subTimer);
    closeSubs(item.closest(".rt-menu"), sub);
    anchors.set(sub, item);
    if (!isOpen(sub)) sub.showPopover();
    if (focusFirst) step(menuItems(sub), null, 1)?.focus({ preventScroll: true });
  }
  var shut = (menu) => planted(menu) ? closeSubs(menu) : close(menu);
  function rootMenu(menu) {
    let m = menu;
    while (m.parentElement?.closest(".rt-menu")) m = m.parentElement.closest(".rt-menu");
    return m;
  }
  function pick(item) {
    const menu = item.closest(".rt-menu");
    if (subOf(item)) return openSub(item, keyboard);
    const role = item.getAttribute("role");
    if (role === "menuitemcheckbox") item.setAttribute("aria-checked", item.getAttribute("aria-checked") !== "true");
    if (role === "menuitemradio") {
      const g = item.closest('[role="group"]') || menu;
      $$('[role="menuitemradio"]', g).forEach((i) => i.setAttribute("aria-checked", i === item));
    }
    const root2 = rootMenu(menu);
    const keep = emit(menu, "select", { item, value: item.dataset.value ?? item.textContent.trim(), checked: item.getAttribute("aria-checked") === "true", trigger: anchors.get(root2) }, true) === false;
    if (!keep && role !== "menuitemcheckbox" && item.dataset.keep === void 0) shut(root2);
  }
  var seek = typeahead();
  function menuKeys(e) {
    const menu = e.target.closest?.(".rt-menu");
    if (!menu) return;
    const items = menuItems(menu), cur = document.activeElement;
    const fwd = isRTL(menu) ? "ArrowLeft" : "ArrowRight", back = isRTL(menu) ? "ArrowRight" : "ArrowLeft";
    const go = (el) => {
      if (el) {
        e.preventDefault();
        el.focus();
      }
    };
    if (e.key === "ArrowDown") go(step(items, cur, 1));
    else if (e.key === "ArrowUp") go(step(items, cur, -1));
    else if (e.key === "Home") go(step(items, null, 1));
    else if (e.key === "End") go(step(items, null, -1));
    else if (e.key === fwd && subOf(cur)) {
      e.preventDefault();
      openSub(cur, true);
    } else if (e.key === back && menu.parentElement?.closest(".rt-menu")) {
      e.preventDefault();
      const a = anchors.get(menu);
      menu.hidePopover();
      a?.focus();
    } else if (e.key === "Tab") shut(rootMenu(menu));
    else if (!e.ctrlKey && !e.metaKey && !e.altKey) {
      const hit = seek(e.key, items, cur);
      if (hit) {
        if (e.key === " ") e.preventDefault();
        hit.focus();
      }
    }
  }
  var subTimer;
  var lit;
  function menuHover(e) {
    if (e.pointerType !== "mouse") return;
    const item = e.target.closest?.(".rt-menu__item");
    if (lit && lit !== item) {
      delete lit.dataset.active;
      lit = null;
    }
    if (!item) return;
    const menu = item.closest(".rt-menu");
    if (planted(menu) && !menu.contains(document.activeElement)) {
      lit = item;
      item.dataset.active = "";
    } else if (document.activeElement !== item && !item.disabled) item.focus({ preventScroll: true });
    clearTimeout(subTimer);
    subTimer = setTimeout(() => {
      if (item.isConnected && (isOpen(menu) || planted(menu))) subOf(item) ? openSub(item) : closeSubs(menu);
    }, 130);
  }
  var HOLD = 540;
  var finger;
  function onPress(e) {
    if (e.pointerType !== "touch" || !e.isPrimary || !e.target.closest?.("[data-rt-context]")) return;
    const { clientX, clientY, target, timeStamp } = e, ac = new AbortController(), { signal } = ac, me = finger = {}, late = () => performance.now() - timeStamp - HOLD;
    const fire = () => {
      if (!me.done) target.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX, clientY }));
    };
    me.timer = setTimeout(() => {
      if (late() > 80) me.timer = setTimeout(fire, 40);
      else fire();
    }, Math.max(0, -late()));
    const end = (up) => {
      clearTimeout(me.timer);
      ac.abort();
      if (up.type === "pointerup" && up.timeStamp - timeStamp >= HOLD) {
        me.lifted = true;
        fire();
      }
      finger = null;
    };
    addEventListener("pointermove", (m) => {
      if (Math.hypot(m.clientX - clientX, m.clientY - clientY) > 12) me.done = true;
    }, { signal });
    addEventListener("pointerup", end, { signal });
    addEventListener("pointercancel", end, { signal });
  }
  function onContext(e) {
    const area = e.target.closest?.("[data-rt-context]");
    const menu = area && $(area.dataset.rtContext);
    if (!menu) return;
    e.preventDefault();
    const r = area.getBoundingClientRect();
    const at2 = e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : { x: r.left + 24, y: r.top + 24 };
    const show = () => {
      if (isOpen(menu)) menu.hidePopover();
      menu.rtContext = e.target;
      open(menu, { at: at2 });
    };
    if (!e.buttons && !finger) return setTimeout(show);
    const ac = new AbortController(), touch = !!finger;
    const up = () => {
      ac.abort();
      if (!touch) return setTimeout(show);
      const stop = (c) => {
        c.preventDefault();
        c.stopPropagation();
      };
      addEventListener("click", stop, { capture: true, once: true });
      setTimeout(() => {
        removeEventListener("click", stop, true);
        show();
      }, 50);
    };
    if (touch) {
      finger.done = true;
      navigator.vibrate?.(8);
      if (finger.lifted) return up();
    }
    addEventListener("pointerup", up, { signal: ac.signal });
    addEventListener("pointercancel", up, { signal: ac.signal });
  }
  var cardTimer;
  var card;
  function hoverCard(e) {
    const trig = e.target.closest?.("[data-rt-hover]");
    const inside = card && (card.contains(e.target) || trig === anchors.get(card));
    clearTimeout(cardTimer);
    if (trig && !inside) {
      const el = $(trig.dataset.rtHover);
      cardTimer = setTimeout(() => {
        if (card && card !== el) close(card);
        card = el;
        open(el, { trigger: trig });
      }, e.type === "focusin" ? 0 : 320);
    } else if (card && !inside) cardTimer = setTimeout(() => {
      close(card);
      card = null;
    }, 200);
  }
  var tip;
  var tipFor;
  var tipTimer;
  var tipStop;
  var tipLast = 0;
  var keyLabel = (k) => ({ mod: isMac() ? "⌘" : "Ctrl", shift: isMac() ? "⇧" : "Shift", alt: isMac() ? "⌥" : "Alt", enter: "↵", up: "↑", down: "↓", left: "←", right: "→", esc: "Esc" })[k.toLowerCase()] || (k.length === 1 ? k.toUpperCase() : k);
  function showTip(el) {
    const text = el.dataset.rtTip;
    if (!text || !el.isConnected) return;
    tip ||= h("div.rt-tip", { popover: "manual", role: "tooltip", id: uid("tip") });
    hideTip(true);
    const host2 = el.closest("dialog[open]") || document.body;
    if (tip.parentElement !== host2) host2.append(tip);
    tip.replaceChildren(h("span", null, text), ...(el.dataset.rtTipKeys || "").split(/\s+/).filter(Boolean).map((k) => h("kbd", null, keyLabel(k))));
    tip.showPopover();
    tipStop = track(el, tip, { spec: el.dataset.rtTipSide || "top", offset: 8, arrow: true });
    tip.dataset.show = "";
    tipFor = el;
    if (!el.getAttribute("aria-describedby")) el.setAttribute("aria-describedby", tip.id);
  }
  function hideTip(now) {
    clearTimeout(tipTimer);
    if (!tipFor) return;
    if (tipFor.getAttribute("aria-describedby") === tip.id) tipFor.removeAttribute("aria-describedby");
    tipFor = null;
    tipLast = Date.now();
    tipStop?.();
    tipStop = null;
    delete tip.dataset.show;
    if (now === true) tip.hidePopover();
    else setTimeout(() => {
      if (!tipFor && tip.matches(":popover-open")) tip.hidePopover();
    }, 120);
  }
  upgrade("[data-rt-open]", (btn) => {
    const el = $(btn.dataset.rtOpen);
    if (!el) return;
    if (!el.id) el.id = uid("overlay");
    btn.setAttribute("aria-controls", el.id);
    btn.setAttribute("aria-haspopup", el.classList.contains("rt-menu") ? "menu" : "dialog");
    if (isPopover(el)) {
      btn.setAttribute("aria-expanded", "false");
      if ("popoverTargetElement" in btn) btn.popoverTargetElement = el;
    }
  });
  upgrade(".rt-dialog, .rt-drawer, .rt-command", (el) => {
    if (el.rtReady || !(el instanceof HTMLDialogElement)) return;
    el.rtReady = true;
    let down = false;
    if (!el.hasAttribute("aria-labelledby") && !el.hasAttribute("aria-label")) {
      const title = $(".rt-dialog__title", el);
      if (title) {
        title.id ||= uid("title");
        el.setAttribute("aria-labelledby", title.id);
      }
    }
    el.addEventListener("pointerdown", (e) => {
      down = onBackdrop(el, e);
    });
    el.addEventListener("click", (e) => {
      if (down && onBackdrop(el, e) && el.dataset.static === void 0) el.close();
    });
    el.addEventListener("close", () => {
      const i = stack.indexOf(el);
      if (i >= 0) stack.splice(i, 1);
      emit(el, "close", { value: el.returnValue });
    });
  });
  upgrade(".rt-pop:not([popover], .rt-pop--inline)", (el) => el.setAttribute("popover", "auto"));
  function mountOverlay() {
    const d = document;
    d.addEventListener("keydown", () => {
      keyboard = true;
    }, true);
    d.addEventListener("pointerdown", (e) => {
      keyboard = false;
      hideTip(true);
      tap = { x: e.clientX, y: e.clientY, t: performance.now() };
      const btn = e.target.closest?.("[data-rt-open]");
      if (btn) btn.rtWasOpen = isOpen($(btn.dataset.rtOpen));
      dragDrawer(e);
    }, true);
    d.addEventListener("click", (e) => {
      const native = e.target.closest?.("[popovertarget]"), btn = e.target.closest?.("[data-rt-open]");
      if (native?.popoverTargetElement) anchors.set(native.popoverTargetElement, native);
      if (btn) {
        const el = $(btn.dataset.rtOpen);
        if (!el) return console.warn(`Raut: target ${btn.dataset.rtOpen} tidak ditemukan`, btn);
        if (el instanceof HTMLDialogElement) openDialog(el, btn);
        else {
          anchors.set(el, btn);
          if (btn.popoverTargetElement !== el && !btn.rtWasOpen) toggle(el, { trigger: btn });
        }
      }
      const shut2 = e.target.closest?.("[data-rt-close]");
      if (shut2) {
        const el = shut2.dataset.rtClose ? $(shut2.dataset.rtClose) : shut2.closest("dialog, [popover]");
        close(el, shut2.value || void 0);
      }
      const item = e.target.closest?.(".rt-menu__item");
      if (item && item.closest(".rt-menu")) {
        if (item.getAttribute("aria-disabled") === "true") e.preventDefault();
        else pick(item);
      }
    }, true);
    d.addEventListener("beforetoggle", onPopover, true);
    d.addEventListener("keydown", (e) => {
      menuKeys(e);
      if (e.key === "Escape") hideTip(true);
    });
    d.addEventListener("pointerover", (e) => {
      menuHover(e);
      if (e.pointerType !== "mouse") return;
      hoverCard(e);
      const el = e.target.closest?.("[data-rt-tip]");
      if (el === tipFor) return;
      if (tipFor) hideTip();
      clearTimeout(tipTimer);
      if (el) tipTimer = setTimeout(() => showTip(el), Date.now() - tipLast < 350 ? 40 : 420);
    });
    d.addEventListener("focusin", (e) => {
      if (!keyboard) return;
      hoverCard(e);
      const el = e.target.closest?.("[data-rt-tip]");
      if (el) showTip(el);
      else hideTip();
    });
    d.addEventListener("focusout", () => {
      if (keyboard) hideTip();
    });
    d.addEventListener("contextmenu", onContext);
    d.addEventListener("pointerdown", onPress);
  }

  // src/js/core/spring.js
  var zeta = (k) => clamp(1 - 0.78 * Math.sqrt(clamp(k, 0, 1)), 0.2, 1);
  var at = (t2, z) => {
    if (z >= 0.999) {
      const w2 = 7.6;
      return 1 - Math.exp(-w2 * t2) * (1 + w2 * t2);
    }
    const w = 5.6 / z, d = w * Math.sqrt(1 - z * z);
    return 1 - Math.exp(-z * w * t2) * (Math.cos(d * t2) + z * w / d * Math.sin(d * t2));
  };
  function springEase(k = 0.5, steps = 44) {
    const z = zeta(k), out = [];
    for (let i = 0; i <= steps; i++) out.push(i === steps ? 1 : +at(i / steps, z).toFixed(3));
    return `linear(${out.join(",")})`;
  }
  var live = /* @__PURE__ */ new Set();
  var on = 0;
  var last = 0;
  function frame(now) {
    const dt = clamp((now - last) / 1e3, 2e-3, 0.032);
    last = now;
    for (const f of live) if (f(dt, now) === false) live.delete(f);
    if (live.size) requestAnimationFrame(frame);
    else on = 0;
  }
  function tick(fn) {
    live.add(fn);
    if (!on) {
      on = 1;
      last = performance.now();
      requestAnimationFrame(frame);
    }
    return () => live.delete(fn);
  }
  function spring(start2, draw, { stiff = 260, damp = 15 } = {}) {
    const v = { ...start2 }, goal = { ...start2 }, speed = {};
    let moving = false;
    const run = (dt) => {
      let busy2 = false;
      for (let n2 = 0; n2 < 2; n2++) for (const k in v) {
        const s3 = speed[k] || 0, a = (goal[k] - v[k]) * stiff - s3 * damp;
        speed[k] = s3 + a * dt / 2;
        v[k] += speed[k] * dt / 2;
      }
      for (const k in v) {
        if (Math.abs(goal[k] - v[k]) > 4e-3 || Math.abs(speed[k] || 0) > 0.05) busy2 = true;
      }
      if (!busy2) for (const k in v) {
        v[k] = goal[k];
        speed[k] = 0;
      }
      draw(v);
      if (!busy2) moving = false;
      return busy2;
    };
    const go = () => {
      if (reducedMotion()) {
        Object.assign(v, goal);
        for (const k in speed) speed[k] = 0;
        draw(v);
        return;
      }
      if (!moving) {
        moving = true;
        tick(run);
      }
    };
    return { v, goal, to(next) {
      Object.assign(goal, next);
      go();
      return this;
    }, set(next) {
      Object.assign(v, next);
      Object.assign(goal, next);
      for (const k in next) speed[k] = 0;
      draw(v);
      return this;
    }, kick(next) {
      if (reducedMotion()) return this;
      for (const k in next) speed[k] = (speed[k] || 0) + next[k];
      go();
      return this;
    }, stop() {
      live.delete(run);
      moving = false;
    } };
  }

  // src/js/components/juice.js
  var audio;
  var loud = false;
  try {
    loud = localStorage.getItem("raut-bunyi") === "1";
  } catch {
  }
  var TUNE = { tekan: [[330, 190, 0.07, 0.16]], lepas: [[260, 520, 0.09, 0.12]], colek: [[240, 620, 0.13, 0.2]], nyala: [[420, 560, 0.06, 0.13], [640, 900, 0.09, 0.13, 0.055]], mati: [[620, 420, 0.07, 0.12], [380, 240, 0.09, 0.12, 0.055]], hore: [[523, 540, 0.1, 0.13], [659, 680, 0.1, 0.13, 0.08], [784, 1060, 0.2, 0.14, 0.16]], yah: [[330, 300, 0.12, 0.14], [262, 170, 0.24, 0.14, 0.12]], cipak: [[700, 180, 0.12, 0.15]] };
  function blip(name = "tekan") {
    if (!loud) return;
    navigator.vibrate?.(name === "yah" ? [12, 40, 18] : 7);
    try {
      audio ||= new AudioContext();
      if (audio.state === "suspended") audio.resume();
      for (const [from, to, len, vol, wait = 0] of TUNE[name] || TUNE.tekan) {
        const t2 = audio.currentTime + wait, o = audio.createOscillator(), g = audio.createGain(), k = 1 + (Math.random() - 0.5) * 0.07;
        o.type = "sine";
        o.frequency.setValueAtTime(from * k, t2);
        o.frequency.exponentialRampToValueAtTime(to * k, t2 + len);
        g.gain.setValueAtTime(1e-4, t2);
        g.gain.exponentialRampToValueAtTime(vol, t2 + 0.012);
        g.gain.exponentialRampToValueAtTime(1e-4, t2 + len);
        o.connect(g).connect(audio.destination);
        o.start(t2);
        o.stop(t2 + len + 0.03);
      }
    } catch {
    }
  }
  function sound(on2) {
    if (on2 === void 0) return loud;
    loud = !!on2;
    try {
      localStorage.setItem("raut-bunyi", loud ? "1" : "0");
    } catch {
    }
    if (loud) blip("nyala");
    return loud;
  }
  var FLAVOR = ["stroberi", "jeruk", "lemon", "apel", "soda", "anggur", "karet"];
  function burst(target, { count = 22, colors = FLAVOR, power = 1 } = {}) {
    if (reducedMotion()) return;
    const el = target instanceof Element || typeof target === "string" ? $(target) : null, r = el?.getBoundingClientRect();
    if (el && !el.getClientRects().length) return;
    const x = r ? r.left + r.width / 2 : target?.x ?? innerWidth / 2, y = r ? r.top + r.height / 2 : target?.y ?? innerHeight / 2, spread = r ? Math.min(r.width / 2, 120) : 0;
    const host2 = el?.closest("dialog[open], [popover]:popover-open") || document.body, box = document.createElement("div");
    box.className = "rt-burst";
    box.setAttribute("aria-hidden", "true");
    const bits = Array.from({ length: count }, (_, i) => {
      const b = document.createElement("i"), size = 7 + Math.random() * 13, c = colors[i % colors.length];
      b.dataset.bentuk = i % 4;
      b.style.cssText = `inline-size:${size}px;block-size:${size * (i % 3 ? 1 : 0.62)}px;--j:${/^[a-z]+$/.test(c) && FLAVOR.includes(c) ? `var(--rt-${c})` : c}`;
      box.append(b);
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.5, v = (300 + Math.random() * 480) * power;
      return { b, x: (Math.random() - 0.5) * spread * 2, y: 0, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: Math.random() * 360, vr: (Math.random() - 0.5) * 900, life: 0.85 + Math.random() * 0.6 };
    });
    const off = host2 === document.body ? { left: 0, top: 0 } : host2.getBoundingClientRect();
    box.style.left = `${x - off.left}px`;
    box.style.top = `${y - off.top}px`;
    box.style.position = host2 === document.body ? "fixed" : "absolute";
    host2.append(box);
    let t2 = 0;
    tick((dt) => {
      t2 += dt;
      let alive = false;
      for (const p of bits) {
        p.vy += 1500 * dt;
        p.vx *= 1 - 1.1 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.r += p.vr * dt;
        const k = Math.min(1, t2 / 0.08) * Math.min(1, Math.max(0, (p.life - t2) / 0.22)), v = Math.min(0.35, Math.abs(p.vy) / 2600);
        p.b.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(0)}deg) scale(${(k * (1 - v)).toFixed(3)},${(k * (1 + v)).toFixed(3)})`;
        if (t2 < p.life) alive = true;
      }
      if (!alive) box.remove();
      return alive;
    });
  }
  var PRESS = ".rt-btn, .rt-press, .rt-chip, .rt-tabs__tab, .rt-seg > *, .rt-pages__item, .rt-card--link, .rt-card--pick, .rt-menu__item, .rt-switch, .rt-check, .rt-radio";
  function mountJuice() {
    document.addEventListener("pointerdown", (e) => {
      const b = e.target.closest?.(PRESS);
      if (!b || e.button) return;
      const r = b.getBoundingClientRect();
      if (r.width) {
        b.style.setProperty("--rt-ox", `${((e.clientX - r.left) / r.width * 100).toFixed(0)}%`);
        b.style.setProperty("--rt-lean", (((e.clientX - r.left) / r.width - 0.5) * 2).toFixed(2));
      }
      blip("tekan");
    }, { passive: true });
    document.addEventListener("change", (e) => {
      const i = e.target;
      if (i.matches?.(".rt-switch, .rt-check")) blip(i.checked ? "nyala" : "mati");
      else if (i.matches?.('input[type="radio"]')) blip("lepas");
    });
    document.addEventListener("click", (e) => {
      const b = e.target.closest?.("[data-rt-burst]");
      if (b) {
        burst(b);
        blip("hore");
      }
    });
  }

  // src/js/components/toast.js
  var ICONS = { success: "check-circle", danger: "warning-circle", warning: "warning", info: "info", accent: "bell" };
  var MOOD = { success: "girang", danger: "sedih", warning: "kaget", info: "mikir", accent: "senang", neutral: "biasa" };
  var config = { position: "bottom-end", duration: 5e3, visible: 3 };
  var host;
  var live2 = [];
  function mount() {
    host ||= h("div.rt-toaster", { popover: "manual", role: "region", "aria-label": t("notifications"), tabindex: "-1" });
    host.dataset.pos = config.position;
    const parent = topDialog() || document.body;
    if (host.parentElement !== parent) {
      parent.append(host);
      host.dataset.rtManaged = "";
      topDialog()?.addEventListener("close", () => {
        if (live2.length) mount();
      }, { once: true });
    }
    if (host.matches(":popover-open")) host.hidePopover();
    host.showPopover();
  }
  function layout() {
    const spread = host.matches(":hover, :focus-within") || host.dataset.paused !== void 0;
    live2.forEach((x) => {
      x.el.style.blockSize = "";
    });
    const heights = live2.map((x) => x.el.offsetHeight);
    const front = heights[0] || 0;
    let y = 0;
    live2.forEach((x, i) => {
      const s3 = x.el.style, depth = Math.min(i, config.visible);
      s3.setProperty("--i", i);
      s3.setProperty("--s", spread ? 0 : depth);
      s3.setProperty("--y", `${spread ? y : depth * (11 + front * 0.05)}px`);
      s3.setProperty("--o", spread || i < config.visible ? 1 : 0);
      if (!spread && i) s3.blockSize = `${front}px`;
      x.el.inert = !spread && i > 0;
      y += heights[i] + 10;
    });
    host.style.blockSize = `${spread ? y : front}px`;
  }
  function wire() {
    if (host.rtWired) return;
    host.rtWired = true;
    const pause = () => {
      live2.forEach((x) => x.stop());
      layout();
    };
    const resume = () => raf(() => {
      if (!host.matches(":hover, :focus-within")) {
        live2.forEach((x) => x.start());
        layout();
      }
    });
    host.addEventListener("pointerenter", pause);
    host.addEventListener("pointerleave", resume);
    host.addEventListener("focusin", pause);
    host.addEventListener("focusout", resume);
    document.addEventListener("visibilitychange", () => document.hidden ? live2.forEach((x) => x.stop()) : resume());
  }
  function toast(input, more) {
    const o = { tone: "accent", duration: config.duration, dismissible: true, ...typeof input === "string" ? { title: input, ...more } : input };
    mount();
    wire();
    const ring2 = h("button.rt-toast__x", { type: "button", "aria-label": t("close") }, icon("x"));
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.append(Object.assign(document.createElementNS("http://www.w3.org/2000/svg", "circle")));
    for (const [k, v] of [["cx", 12], ["cy", 12], ["r", 10]]) svg.firstChild.setAttribute(k, v);
    ring2.append(svg);
    const el = h(`div.rt-toast`, { tabindex: "0", role: "group", "data-state": "enter" }), id = uid("toast");
    const x = { el, left: 0, timer: 0, at: 0 };
    x.start = () => {
      if (!x.left || x.timer) return;
      x.at = Date.now();
      x.timer = setTimeout(() => dismiss(x), x.left);
    };
    x.stop = () => {
      if (!x.timer) return;
      clearTimeout(x.timer);
      x.timer = 0;
      x.left = Math.max(400, x.left - (Date.now() - x.at));
    };
    x.render = (p) => {
      Object.assign(o, p);
      el.className = `rt-toast rt-tone-${o.tone}`;
      const acts = [].concat(o.action || []);
      el.setAttribute("aria-labelledby", id);
      announce([o.title, o.text].filter(Boolean).join(". "), o.tone === "danger");
      el.replaceChildren(...[
        h("span.rt-toast__icon", null, o.loading ? h("span.rt-loader.rt-loader--bounce", { "aria-hidden": "true" }) : o.icon || o.face === false ? h("span.rt-chip-icon", null, icon(o.icon || ICONS[o.tone] || "info")) : h("i.rt-muka", { "data-mood": o.mood || MOOD[o.tone] || "biasa", "aria-hidden": "true" })),
        h("div.rt-toast__title", { id }, o.title),
        o.text && h("div.rt-toast__text", null, o.text),
        acts.length && h("div.rt-toast__actions", null, acts.map((a, i) => h(`button.rt-btn.rt-btn--xs${i ? ".rt-btn--ghost" : ""}`, { type: "button", onClick: (e) => {
          if ((a.run || a.onClick)?.(e) !== false) dismiss(x);
        } }, a.text ?? a.label))),
        o.dismissible && !o.loading && ring2
      ].filter(Boolean));
      x.stop();
      x.left = o.loading ? 0 : o.duration;
      el.toggleAttribute("data-timer", false);
      if (x.left) {
        el.style.setProperty("--d", `${x.left}ms`);
        raf(() => el.toggleAttribute("data-timer", true));
        if (!host.matches(":hover")) x.start();
      }
      raf(layout);
    };
    ring2.onclick = () => dismiss(x);
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") dismiss(x);
    });
    swipe(x);
    live2.unshift(x);
    blip(o.tone === "danger" ? "yah" : o.tone === "success" ? "hore" : "cipak");
    host.prepend(el);
    x.render({});
    layout();
    raf(() => raf(() => {
      delete el.dataset.state;
      layout();
    }));
    return { el, update: (p) => {
      x.render(p);
    }, dismiss: () => dismiss(x) };
  }
  function dismiss(x, how = "exit") {
    const i = live2.indexOf(x);
    if (i < 0) return;
    x.stop();
    live2.splice(i, 1);
    x.el.dataset.state = how;
    layout();
    setTimeout(() => {
      x.el.remove();
      if (!live2.length && host.matches(":popover-open")) host.hidePopover();
    }, 460);
  }
  function swipe(x) {
    x.el.addEventListener("pointerdown", (e) => {
      if (e.button || e.target.closest("button")) return;
      const x0 = e.clientX;
      let dx = 0;
      const move = (ev) => {
        dx = ev.clientX - x0;
        if (Math.abs(dx) > 4) {
          x.el.setPointerCapture(e.pointerId);
          x.el.dataset.dragging = "";
          x.el.style.setProperty("--rt-swipe", `${dx}px`);
          x.el.style.setProperty("--o", clamp(1 - Math.abs(dx) / 420, 0.2, 1));
        }
      };
      const up = () => {
        x.el.removeEventListener("pointermove", move);
        delete x.el.dataset.dragging;
        if (Math.abs(dx) > 90) {
          x.el.style.setProperty("--rt-swipe-dir", Math.sign(dx));
          dismiss(x, "swipe");
        } else {
          x.el.style.removeProperty("--rt-swipe");
          layout();
        }
      };
      x.el.addEventListener("pointermove", move);
      x.el.addEventListener("pointerup", up, { once: true });
      x.el.addEventListener("pointercancel", up, { once: true });
    });
  }
  for (const tone of ["success", "danger", "warning", "info"]) toast[tone] = (input, more) => toast({ ...typeof input === "string" ? { title: input, ...more } : input, tone });
  toast.promise = async (work, msg) => {
    const val = (m, v) => {
      const r = typeof m === "function" ? m(v) : m;
      return typeof r === "string" ? { title: r } : r;
    };
    const x = toast({ ...val(msg.loading), loading: true });
    try {
      const v = await (typeof work === "function" ? work() : work);
      x.update({ text: void 0, loading: false, tone: "success", duration: config.duration, ...val(msg.success, v) });
      return v;
    } catch (err) {
      x.update({ text: void 0, loading: false, tone: "danger", duration: config.duration + 2e3, ...val(msg.error, err) });
      throw err;
    }
  };
  toast.clear = () => [...live2].forEach((x) => dismiss(x));
  toast.config = (o) => {
    Object.assign(config, o);
    if (host) {
      host.dataset.pos = config.position;
    }
  };

  // src/js/components/progress.js
  register("progress", class extends Component {
    static defaults = { value: 0, max: 100, output: "", format: "number", unit: "%", face: false };
    constructor(el, o) {
      super(el, o);
      el.setAttribute("role", "progressbar");
      el.setAttribute("aria-valuemin", 0);
      el.setAttribute("aria-valuemax", this.opts.max);
      this.out = this.opts.output ? document.querySelector(this.opts.output) : null;
      this.fmt = formatter(this.opts.format, this.opts.unit);
      if (this.opts.face) {
        this.rider = h("i.rt-muka.rt-progress__muka", { "aria-hidden": "true" });
        el.append(this.rider);
        this.own(() => this.rider.remove());
      }
      this.value = this.opts.value;
    }
    get value() {
      return this._v;
    }
    set value(v) {
      this._v = clamp(+v || 0, 0, this.opts.max);
      this.el.style.setProperty("--rt-value", this._v / this.opts.max * 100);
      this.el.setAttribute("aria-valuenow", Math.round(this._v));
      if (this.out) this.out.textContent = this.fmt(this._v);
      if (this.rider) {
        const p = this._v / this.opts.max;
        this.rider.dataset.mood = p >= 1 ? "girang" : p > 0.75 ? "senang" : p > 0.3 ? "biasa" : "tidur";
        this.el.removeAttribute("data-moving");
        void this.el.offsetWidth;
        this.el.setAttribute("data-moving", "");
      }
      if (this._v >= this.opts.max) this.emit("complete");
    }
  });
  register("ticker", class extends Component {
    static defaults = { from: 0, to: 0, format: "number", unit: "", duration: 900, wait: true };
    constructor(el, o) {
      super(el, o);
      this.fmt = formatter(this.opts.format, this.opts.unit);
      this._v = this.opts.from;
      if (!this.opts.wait) return void this.go(this.opts.to);
      const io = new IntersectionObserver((x) => {
        if (x.some((i) => i.isIntersecting)) {
          io.disconnect();
          this.go(this.opts.to);
        }
      });
      io.observe(el);
      this.own(() => {
        io.disconnect();
        cancelAnimationFrame(this.frame);
      });
    }
    go(to) {
      const from = this._v, t0 = performance.now(), dur = reducedMotion() || document.hidden ? 0 : this.opts.duration;
      cancelAnimationFrame(this.frame);
      let ditulis = -99;
      const tick2 = (now) => {
        if (now - ditulis < 32 && now - t0 < dur) {
          this.frame = requestAnimationFrame(tick2);
          return;
        }
        ditulis = now;
        const p = dur ? clamp((now - t0) / dur, 0, 1) : 1, e = 1 - (1 - p) ** 4;
        this._v = p === 1 ? to : from + (to - from) * e;
        const whole = Number.isInteger(to) && Number.isInteger(from);
        this.el.textContent = this.fmt(whole ? Math.round(this._v) : this._v);
        if (p < 1) this.frame = requestAnimationFrame(tick2);
      };
      tick2(t0);
      if (dur) this.frame = requestAnimationFrame(tick2);
    }
    get value() {
      return this._v;
    }
    set value(v) {
      this.go(+v);
    }
  });
  var bar;
  var trickle;
  var n = 0;
  var loading = {
    start() {
      n++;
      bar ||= h("div.rt-topbar", { "aria-hidden": "true" });
      if (!bar.isConnected) {
        bar.style.setProperty("--p", 0);
        document.body.append(bar);
      }
      clearInterval(trickle);
      let p = 0.08;
      requestAnimationFrame(() => bar.style.setProperty("--p", p));
      trickle = setInterval(() => {
        p += (0.94 - p) * 0.09;
        bar.style.setProperty("--p", p);
      }, 260);
    },
    done() {
      n = Math.max(0, n - 1);
      if (n || !bar) return;
      clearInterval(trickle);
      bar.style.setProperty("--p", 1);
      setTimeout(() => {
        if (!n) bar.remove();
      }, 340);
    },
    /** await Raut.loading.track(fetch('/api')) */
    async track(work) {
      this.start();
      try {
        return await work;
      } finally {
        this.done();
      }
    }
  };

  // src/js/components/theme.js
  var web = typeof document !== "undefined";
  var root = web ? document.documentElement : null;
  var KEY = web && root.dataset.rtStore ? `raut-theme:${root.dataset.rtStore}` : "raut-theme";
  var dark = web ? matchMedia("(prefers-color-scheme: dark)") : { matches: false };
  var VARS = { gloss: "--rt-gloss", tint: "--rt-tint", milk: "--rt-tint-h", radius: "--rt-radius", density: "--rt-density", speed: "--rt-speed", font: "--rt-font", display: "--rt-font-display" };
  var TASTE = [[-10, 0.77, 0.17], [17, 0.565, 0.235], [52, 0.735, 0.185], [94, 0.875, 0.18], [136, 0.81, 0.225], [180, 0.8, 0.145], [222, 0.775, 0.14], [268, 0.51, 0.27], [300, 0.55, 0.26], [326, 0.68, 0.24], [350, 0.77, 0.17], [377, 0.565, 0.235]];
  function mix(hue) {
    const h2 = (hue % 360 + 360) % 360, i = TASTE.findIndex((t3) => t3[0] > h2), a = TASTE[i - 1], b = TASTE[i], t2 = (h2 - a[0]) / (b[0] - a[0]), l = a[1] + (b[1] - a[1]) * t2;
    return { l: +(l > 0.54 && l < 0.7 ? l < 0.62 ? 0.54 : 0.7 : l).toFixed(3), c: +(a[2] + (b[2] - a[2]) * t2).toFixed(3), h: h2 };
  }
  var read = (raw) => {
    try {
      return JSON.parse(raw || "{}") || {};
    } catch {
      return {};
    }
  };
  var saved = {};
  try {
    saved = read(localStorage.getItem(KEY));
  } catch {
  }
  var base = { mode: "system" };
  if (web && !saved.mode && root.dataset.theme) base.mode = root.dataset.theme;
  if (web && !saved.rasa && root.dataset.rasa) base.rasa = root.dataset.rasa;
  if (web && saved.kenyal == null && root.dataset.kenyal) base.kenyal = root.dataset.kenyal;
  var own = /* @__PURE__ */ new Map();
  var state = { ...base, ...saved };
  var sweeps = 0;
  var isDark = () => state.mode === "system" ? dark.matches : state.mode === "dark";
  function paint() {
    if (state.mode === "system") delete root.dataset.theme;
    else root.dataset.theme = state.mode;
    if (state.rasa) root.dataset.rasa = state.rasa;
    else delete root.dataset.rasa;
    const put2 = (name, v) => {
      if (!own.has(name)) own.set(name, root.style.getPropertyValue(name));
      if (v == null || v === "") v = own.get(name);
      if (v === "") root.style.removeProperty(name);
      else root.style.setProperty(name, v);
    };
    const custom = state.hue == null || state.hue === "" ? null : mix(+state.hue), k = state.kenyal;
    put2("--rt-accent-h", custom?.h);
    put2("--rt-accent-l", custom && (state.light ?? custom.l));
    put2("--rt-accent-c", state.chroma ?? custom?.c);
    for (const n3 in VARS) put2(VARS[n3], state[n3]);
    if (custom && state.milk == null) put2("--rt-tint-h", custom.h);
    if (typeof k === "string" && Number.isNaN(+k)) root.dataset.kenyal = k;
    else delete root.dataset.kenyal;
    const n2 = k == null || k === "" || Number.isNaN(+k) ? null : clamp(+k, 0, 1);
    put2("--rt-spring", n2 === null ? null : springEase(n2));
    put2("--rt-spring-soft", n2 === null ? null : springEase(n2 * 0.4));
    $$("[data-rt-theme]").forEach(sync);
    emit(root, "theme", { ...state, dark: isDark() });
  }
  function sync(btn) {
    const v = btn.dataset.rtTheme;
    if (v === "toggle") btn.setAttribute("aria-pressed", isDark());
    else if (btn.matches("input")) btn.checked = v === state.mode;
    else btn.setAttribute("aria-pressed", v === state.mode);
  }
  var theme = {
    get: () => ({ ...state, dark: isDark() }),
    /** theme.set({ mode, rasa, hue, chroma, tint, milk, kenyal, gloss, radius, density, speed, font, display }) */
    set(patch, { save = true } = {}) {
      state = { ...state, ...patch };
      if (save) saved = { ...saved, ...patch };
      for (const o of [state, saved]) for (const k in o) if (o[k] == null) delete o[k];
      state = { ...base, ...state };
      paint();
      if (save) {
        try {
          localStorage.setItem(KEY, JSON.stringify(saved));
        } catch {
        }
      }
    },
    reset() {
      state = { ...base };
      saved = {};
      try {
        localStorage.removeItem(KEY);
      } catch {
      }
      paint();
    },
    /** Ganti mode dengan tetesan yang melebar dari titik klik (View Transitions, bila didukung). */
    toggle(origin) {
      theme.sweep(() => theme.set({ mode: isDark() ? "light" : "dark" }), origin);
    },
    sweep(change, origin) {
      if (!document.startViewTransition || reducedMotion()) {
        change();
        return null;
      }
      const r = origin instanceof Element ? origin.getBoundingClientRect() : null;
      const x = r ? r.left + r.width / 2 : origin?.x ?? innerWidth / 2, y = r ? r.top + r.height / 2 : origin?.y ?? 0;
      const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const id = ++sweeps;
      root.dataset.rtSweep = "";
      const tr2 = document.startViewTransition(change);
      tr2.ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${far * 0.16}px at ${x}px ${y}px)`, `circle(${far * 0.12}px at ${x}px ${y}px)`, `circle(${far}px at ${x}px ${y}px)`], offset: [0, 0.3, 0.46, 1] }, { duration: 760, easing: "cubic-bezier(.45,0,.3,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {
      });
      tr2.finished.finally(() => {
        if (id === sweeps) delete root.dataset.rtSweep;
      });
      return tr2;
    }
  };
  if (web) dark.addEventListener("change", () => {
    if (state.mode === "system") paint();
  });
  if (web) addEventListener("storage", (e) => {
    if (e.key === KEY) {
      saved = read(e.newValue);
      state = { ...base, ...saved };
      paint();
    }
  });
  upgrade("[data-rt-theme]", sync);
  function mountTheme() {
    paint();
    document.addEventListener("click", (e) => {
      const b = e.target.closest?.("[data-rt-theme]:not(input)");
      if (!b) return;
      const v = b.dataset.rtTheme;
      if (v === "toggle") theme.toggle(b);
      else theme.sweep(() => theme.set({ mode: v }), b);
    });
    document.addEventListener("change", (e) => {
      const b = e.target;
      if (b.matches?.("input[data-rt-theme]") && b.checked) theme.sweep(() => theme.set({ mode: b.dataset.rtTheme }), b);
    });
  }

  // src/js/components/misc.js
  async function copy(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const host2 = document.querySelector("dialog[open]:last-of-type") || document.body;
      const area = h("textarea", { readonly: true, style: { position: "fixed", inset: "0 auto auto -999px" } });
      area.value = text;
      const back = document.activeElement;
      host2.append(area);
      area.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
      }
      area.remove();
      back?.focus?.({ preventScroll: true });
      return ok;
    }
  }
  function done(btn, ms = 1500) {
    clearTimeout(btn.rtDone);
    btn.dataset.state = "done";
    btn.rtDone = setTimeout(() => delete btn.dataset.state, ms);
  }
  async function busy(target, work) {
    const btn = $(target);
    btn.setAttribute("aria-busy", "true");
    try {
      const v = await (typeof work === "function" ? work() : work);
      btn.removeAttribute("aria-busy");
      done(btn);
      return v;
    } catch (err) {
      btn.removeAttribute("aria-busy");
      throw err;
    }
  }
  function dismiss2(target) {
    const el = $(target);
    if (!el || !emit(el, "dismiss", null, true)) return;
    el.style.blockSize = `${el.offsetHeight}px`;
    void el.offsetHeight;
    el.setAttribute("data-rt-leaving", "");
    Object.assign(el.style, { blockSize: "0px", paddingBlock: "0px", marginBlock: "0px", minBlockSize: "0px" });
    const end = () => el.remove();
    setTimeout(end, 340);
  }
  function mountMisc() {
    document.addEventListener("click", async (e) => {
      const at2 = (sel) => e.target.closest?.(sel);
      const ask = at2("[data-rt-confirm]");
      if (ask && !ask.rtYes) {
        e.preventDefault();
        e.stopImmediatePropagation();
        const [title, text] = ask.dataset.rtConfirm.split("|");
        if (await confirm({ title, text, confirm: ask.dataset.rtConfirmYes || ask.textContent.trim() || t("confirm"), tone: ask.dataset.rtConfirmTone || "danger" })) {
          ask.rtYes = true;
          ask.click();
          ask.rtYes = false;
        }
        return;
      }
      const c = at2("[data-rt-copy]");
      if (c) {
        const v = c.dataset.rtCopy, src = /^#[\w-]+$/.test(v) ? $(v) : null, text = src ? src.value ?? src.textContent : v;
        if (await copy(text)) {
          done(c);
          announce(t("copied"));
          emit(c, "copy", { text });
        }
      }
      const d = at2("[data-rt-dismiss]");
      if (d) dismiss2(d.dataset.rtDismiss ? $(d.dataset.rtDismiss) : d.closest(".rt-alert, .rt-card, .rt-tag, .rt-notif__item"));
      const s3 = at2("[data-rt-toast]");
      if (s3) {
        const v = s3.dataset.rtToast;
        toast(v.startsWith("{") ? JSON.parse(v) : v);
      }
    }, true);
  }

  // src/js/components/fields.js
  var setValue = (input, value) => {
    const proto = input instanceof HTMLTextAreaElement ? HTMLTextAreaElement : input instanceof HTMLSelectElement ? HTMLSelectElement : HTMLInputElement;
    Object.getOwnPropertyDescriptor(proto.prototype, "value").set.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  };
  register("input", class extends Component {
    static defaults = { clear: false, counter: "" };
    constructor(el, o) {
      super(el, o);
      const input = this.input = el.matches("input, textarea") ? el : $("input, textarea", el);
      if (this.opts.clear && !el.matches("input, textarea")) {
        this.btn = h("button.rt-input__btn", { type: "button", "aria-label": t("clear") }, icon("x"));
        const after = $(".rt-kbd, .rt-keys", el);
        if (after) after.before(this.btn);
        else el.append(this.btn);
        this.own(() => this.btn.remove());
        this.on(this.btn, "click", () => {
          setValue(input, "");
          input.focus();
          this.emit("clear");
        });
      }
      this.count = this.opts.counter ? $(this.opts.counter) : null;
      this.on(input, "input", () => this.sync());
      if (input.form) this.on(input.form, "reset", () => setTimeout(() => this.sync()));
      this.sync();
    }
    sync() {
      const { input } = this;
      if (this.btn) this.btn.hidden = !input.value;
      if (this.count) {
        const max = input.maxLength;
        this.count.textContent = max > 0 ? `${input.value.length}/${max}` : fmtNumber(input.value.length);
      }
      if (input.tagName === "TEXTAREA" && !CSS.supports("field-sizing", "content")) {
        input.style.height = "auto";
        input.style.height = `${input.scrollHeight}px`;
      }
    }
  });
  register("password", class extends Component {
    static defaults = { meter: "", label: "" };
    static words = { id: ["Terlalu pendek", "Lemah", "Cukup", "Kuat", "Sangat kuat"], en: ["Too short", "Weak", "Fair", "Strong", "Very strong"] };
    constructor(el, o) {
      super(el, o);
      const input = this.input = $("input", el);
      const btn = h("button.rt-input__btn", { type: "button", "aria-label": t("showPassword"), "aria-pressed": "false" }, icon("eye"));
      el.append(btn);
      this.own(() => btn.remove());
      this.on(btn, "click", () => {
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.firstElementChild.className = `rt-icon rt-i-${show ? "eye-slash" : "eye"}`;
        btn.setAttribute("aria-pressed", show);
        btn.setAttribute("aria-label", t(show ? "hidePassword" : "showPassword"));
        this.emit("peek", { shown: show });
      });
      this.meter = this.opts.meter && $(this.opts.meter);
      this.out = this.opts.label && $(this.opts.label);
      if (this.out) this.out.setAttribute("aria-live", "polite");
      if (this.meter) {
        if (!this.meter.children.length) this.meter.append(...Array.from({ length: 4 }, () => h("i")));
        this.on(input, "input", () => this.rate());
        this.rate();
      }
    }
    static score(v) {
      if (v.length < 8) return v ? 1 : 0;
      const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^\w\s]/, /\s/].filter((r) => r.test(v)).length;
      const uniq = new Set(v).size;
      const weak = /^(.)\1+$|12345|qwert|password|sandi|abcdef/i.test(v);
      return weak ? 1 : clamp((v.length >= 14 ? 2 : v.length >= 11 ? 1 : 0) + (kinds >= 3 ? 2 : kinds >= 2 ? 1 : 0) + (uniq >= 9 ? 1 : 0), 1, 4);
    }
    rate() {
      const s3 = this.constructor.score(this.input.value), w = this.constructor.words[document.documentElement.lang.slice(0, 2)] || this.constructor.words.en;
      this.meter.dataset.score = s3;
      if (this.out) this.out.textContent = this.input.value ? this.input.value.length < 8 ? w[0] : w[s3] : "";
      this.emit("strength", { score: s3 });
    }
  });
  register("number", class extends Component {
    constructor(el, o) {
      super(el, o);
      const input = this.input = $("input", el);
      if (!$("button", el)) {
        const make = (ic, label) => {
          const b = h("button", { type: "button", "aria-label": t(label) }, icon(ic));
          this.own(() => b.remove());
          return b;
        };
        el.prepend(make("minus", "less"));
        el.append(make("plus", "add"));
      }
      [this.minus, this.plus] = $$("button", el);
      const num2 = (k, d) => input[k] === "" ? d : +input[k];
      const set = (dir, big = 1) => {
        const st = num2("step", 1) || 1, dec = (String(st).split(".")[1] || "").length;
        const v = clamp((+input.value || 0) + dir * st * big, num2("min", -Infinity), num2("max", Infinity));
        setValue(input, v.toFixed(dec));
        this.sync();
      };
      for (const [b, dir] of [[this.minus, -1], [this.plus, 1]]) {
        if (!b) continue;
        let wait, rep;
        const stop = () => {
          clearTimeout(wait);
          clearInterval(rep);
        };
        this.on(b, "pointerdown", (e) => {
          if (e.button) return;
          e.preventDefault();
          set(dir);
          wait = setTimeout(() => rep = setInterval(() => b.disabled ? stop() : set(dir), 70), 380);
        });
        this.on(b, "pointerup pointerleave pointercancel", stop);
        this.on(b, "click", (e) => {
          if (!e.detail) set(dir);
        });
        this.own(stop);
      }
      this.on(input, "keydown", (e) => {
        const m = { ArrowUp: [1, 1], ArrowDown: [-1, 1], PageUp: [1, 10], PageDown: [-1, 10] }[e.key];
        if (m) {
          e.preventDefault();
          set(...m);
        }
      });
      this.on(input, "input", () => this.sync());
      this.sync();
    }
    sync() {
      const { input } = this, v = +input.value;
      if (this.minus) this.minus.disabled = input.min !== "" && v <= +input.min;
      if (this.plus) this.plus.disabled = input.max !== "" && v >= +input.max;
    }
  });
  register("otp", class extends Component {
    static defaults = { length: 6, name: "", split: 0, letters: false };
    constructor(el, o) {
      super(el, o);
      const { length, name, split, letters: letters2 } = this.opts;
      el.setAttribute("role", "group");
      el.style.setProperty("--n", length);
      this.hidden = h("input", { type: "hidden", name: name || null });
      this.cells = Array.from({ length }, (_, i) => h("input", { type: "text", inputmode: letters2 ? "text" : "numeric", autocomplete: i ? "off" : "one-time-code", maxlength: i ? 1 : length, "aria-label": `${i + 1} / ${length}` }));
      el.replaceChildren(...this.cells.flatMap((c, i) => split && i && i % split === 0 ? [h("span", { "aria-hidden": "true" }), c] : [c]), this.hidden);
      const ok = letters2 ? /[a-z0-9]/gi : /\d/g;
      const fill = (from, text) => {
        const chars = text.match(ok) || [];
        chars.slice(0, length - from).forEach((c, i) => this.put(from + i, c));
        this.cells[Math.min(length - 1, from + chars.length)].focus();
        this.done();
      };
      this.cells.forEach((c, i) => {
        this.on(c, "input", () => {
          const v = c.value;
          c.value = "";
          if (v) fill(i, v);
          else {
            this.put(i, "");
            this.done();
          }
        });
        this.on(c, "focus", () => c.select());
        this.on(c, "paste", (e) => {
          e.preventDefault();
          fill(i, e.clipboardData.getData("text"));
        });
        this.on(c, "keydown", (e) => {
          const dir = isRTL(el) ? -1 : 1;
          if (e.key === "Backspace") {
            e.preventDefault();
            if (c.value) this.put(i, "");
            else if (i) {
              this.put(i - 1, "");
              this.cells[i - 1].focus();
            }
            this.done();
          } else if (e.key === "ArrowLeft") {
            e.preventDefault();
            this.cells[i - dir]?.focus();
          } else if (e.key === "ArrowRight") {
            e.preventDefault();
            this.cells[i + dir]?.focus();
          }
        });
      });
    }
    put(i, c) {
      this.cells[i].value = c;
      this.cells[i].toggleAttribute("data-filled", !!c);
    }
    done() {
      delete this.el.dataset.state;
      this.hidden.value = this.value;
      this.emit("input", { value: this.value });
      if (this.value.length === this.opts.length) this.emit("complete", { value: this.value });
    }
    get value() {
      return this.cells.map((c) => c.value).join("");
    }
    set value(v) {
      this.cells.forEach((c, i) => this.put(i, v[i] || ""));
      this.hidden.value = this.value;
    }
    state(s3) {
      this.el.dataset.state = s3;
      if (s3 === "error") {
        this.value = "";
        this.cells[0].focus();
      }
    }
    clear() {
      this.value = "";
      delete this.el.dataset.state;
    }
  });
  var THUMB = 34;
  var level = (p) => p <= 0.1 ? "low" : p >= 0.88 ? "high" : "mid";
  function tilt(el, p) {
    const k = clamp((p - (el.rtP ?? p)) * 260, -26, 26);
    el.rtP = p;
    el.style.setProperty("--rt-tilt", k.toFixed(1));
    clearTimeout(el.rtLean);
    el.rtLean = setTimeout(() => el.style.setProperty("--rt-tilt", 0), 90);
  }
  register("slider", class extends Component {
    static defaults = { output: "", format: "number", unit: "" };
    constructor(el, o) {
      super(el, o);
      this.fmt = formatter(this.opts.format, this.opts.unit);
      this.out = this.opts.output && $(this.opts.output);
      this.on(el, "input change", () => this.sync());
      if (el.form) this.on(el.form, "reset", () => setTimeout(() => this.sync()));
      this.sync();
    }
    sync() {
      const { el } = this, lo = +(el.min || 0), hi = +(el.max || 100), p = (el.value - lo) / (hi - lo || 1);
      el.style.setProperty("--rt-v", `calc(${p * 100}% + ${(0.5 - p) * THUMB}px)`);
      el.dataset.level = level(p);
      tilt(el, p);
      const text = this.fmt(+el.value);
      el.setAttribute("aria-valuetext", text);
      if (this.out) this.out.textContent = text;
    }
    get value() {
      return +this.el.value;
    }
    set value(v) {
      this.el.value = v;
      this.sync();
    }
  });
  register("range", class extends Component {
    static defaults = { output: "", format: "number", unit: "", gap: 0 };
    constructor(el, o) {
      super(el, o);
      [this.a, this.b] = $$("input", el);
      this.a.classList.add("rt-slider");
      this.b.classList.add("rt-slider");
      this.fmt = formatter(this.opts.format, this.opts.unit);
      this.out = this.opts.output && $(this.opts.output);
      this.on(this.a, "input", () => {
        if (+this.a.value > this.b.value - this.opts.gap) this.a.value = this.b.value - this.opts.gap;
        this.sync(true);
      });
      this.on(this.b, "input", () => {
        if (+this.b.value < +this.a.value + this.opts.gap) this.b.value = +this.a.value + this.opts.gap;
        this.sync(true);
      });
      this.sync();
    }
    sync(user) {
      const { a, b, el } = this, lo = +(a.min || 0), hi = +(a.max || 100);
      for (const [k, i] of [["--rt-a", a], ["--rt-b", b]]) {
        const p = (i.value - lo) / (hi - lo || 1);
        el.style.setProperty(k, `calc(${p * 100}% + ${(0.5 - p) * THUMB}px)`);
        i.dataset.level = level(p);
        tilt(i, p);
        i.setAttribute("aria-valuetext", this.fmt(+i.value));
      }
      a.style.zIndex = +a.value > (lo + hi) / 2 ? 2 : 1;
      if (this.out) this.out.textContent = `${this.fmt(+a.value)} – ${this.fmt(+b.value)}`;
      if (user) this.emit("input", { value: this.value });
    }
    get value() {
      return [+this.a.value, +this.b.value];
    }
    set value([x, y]) {
      this.a.value = x;
      this.b.value = y;
      this.sync();
    }
  });
  register("checkall", class extends Component {
    static defaults = { items: "" };
    constructor(el, o) {
      super(el, o);
      const items = () => $$(this.opts.items).filter((i) => i !== el && !i.disabled);
      const sync2 = () => {
        const l = items(), n2 = l.filter((i) => i.checked).length;
        el.checked = n2 > 0 && n2 === l.length;
        el.indeterminate = n2 > 0 && n2 < l.length;
      };
      let bulk = false;
      this.on(el, "change", () => {
        const on2 = el.checked;
        bulk = true;
        items().forEach((i) => {
          if (i.checked !== on2) {
            i.checked = on2;
            i.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
        bulk = false;
        sync2();
      });
      this.on(document, "change", (e) => {
        if (!bulk && e.target !== el && e.target.matches?.(this.opts.items)) sync2();
      });
      sync2();
    }
  });
  function message(input) {
    const v = input.validity;
    if (input.dataset.error && !v.valid && !v.valueMissing) return input.dataset.error;
    if (v.valueMissing) return input.dataset.required || t("required");
    if (v.typeMismatch) return t(input.type === "email" ? "typeMismatchEmail" : "typeMismatchUrl");
    if (v.tooShort) return t("tooShort", input.minLength, input.value.length);
    if (v.tooLong) return t("tooLong", input.maxLength);
    if (v.rangeUnderflow) return t("rangeUnderflow", input.min);
    if (v.rangeOverflow) return t("rangeOverflow", input.max);
    if (v.stepMismatch) return t("stepMismatch", input.step);
    if (v.patternMismatch) return input.title || t("patternMismatch");
    if (v.badInput) return t("badInput");
    return v.customError ? input.validationMessage || t("customError") : "";
  }
  register("form", class extends Component {
    static defaults = { busy: true };
    constructor(el, o) {
      super(el, o);
      el.noValidate = true;
      this.on(el, "focusout", (e) => {
        if (e.target.willValidate && (e.target.value || e.target.rtTouched)) this.check(e.target);
      });
      this.on(el, "input change", (e) => {
        if (e.target.rtTouched) this.check(e.target);
      });
      this.on(el, "reset", () => setTimeout(() => this.fields.forEach((f) => {
        f.rtTouched = false;
        this.show(f, "");
      })));
      this.on(el, "submit", (e) => {
        const bad = this.fields.filter((f) => !this.check(f));
        if (bad.length) {
          e.preventDefault();
          e.stopImmediatePropagation();
          const f = bad[0];
          (f.closest(".rt-select")?.querySelector('[role="combobox"]') || f).focus();
          this.emit("invalid", { fields: bad });
          return;
        }
        const data = Object.fromEntries([...new Set(new FormData(el).keys())].map((k) => {
          const all2 = new FormData(el).getAll(k);
          return [k, all2.length > 1 || k.endsWith("[]") ? all2 : all2[0]];
        }));
        const wait = [];
        if (!this.emit("submit", { data, waitUntil: (p) => wait.push(p) }, true) || wait.length) e.preventDefault();
        if (wait.length) {
          const btn = e.submitter || $('[type="submit"]', el);
          btn?.setAttribute("aria-busy", "true");
          Promise.allSettled(wait).then(() => btn?.removeAttribute("aria-busy"));
        }
      }, { capture: true });
    }
    get fields() {
      return [...this.el.elements].filter((f) => f.willValidate && f.type !== "submit" && f.type !== "button");
    }
    check(f) {
      f.rtTouched = true;
      if (f.dataset.match) {
        const other = $(f.dataset.match, this.el);
        f.setCustomValidity(f.value && other && f.value !== other.value ? t("mismatch") : "");
      }
      const msg = f.validity.valid ? "" : message(f);
      this.show(f, msg);
      return !msg;
    }
    show(f, msg) {
      const field = f.closest(".rt-field") || f.closest(".rt-choice") || f.parentElement;
      let out = $(".rt-error", field) || (field.matches(".rt-choice") && field.nextElementSibling?.matches(".rt-error") ? field.nextElementSibling : null);
      if (!out && msg) {
        out = h("p.rt-error", { id: uid("err") });
        if (field.matches(".rt-choice")) field.after(out);
        else field.append(out);
      }
      if (out) {
        out.id ||= uid("err");
        out.textContent = msg;
      }
      if (msg) {
        f.setAttribute("aria-invalid", "true");
        const ids = new Set((f.getAttribute("aria-describedby") || "").split(" ").filter(Boolean));
        ids.add(out.id);
        f.setAttribute("aria-describedby", [...ids].join(" "));
      } else f.removeAttribute("aria-invalid");
      field.toggleAttribute("data-invalid", !!msg);
      const hint = $(".rt-hint", field);
      if (hint) hint.hidden = !!msg;
    }
    /** Tampilkan galat dari server: form.errors({ email: 'Sudah terdaftar' }) */
    errors(map) {
      for (const k in map) {
        const f = this.el.elements[k];
        if (f) {
          (f instanceof RadioNodeList ? f[0] : f).rtTouched = true;
          this.show(f instanceof RadioNodeList ? f[0] : f, map[k]);
        }
      }
    }
  });

  // src/js/components/select.js
  register("select", class extends Component {
    static defaults = { placeholder: "", search: null, creatable: false, max: 0, clearable: false, selectAll: false, size: "" };
    constructor(el, o) {
      super(el, o);
      this.multi = el.multiple;
      const n2 = el.options.length;
      this.searchable = this.opts.search === null ? this.opts.creatable || n2 > 9 : this.opts.search !== "false" && this.opts.search !== false;
      const id = uid("select");
      const label = el.labels?.[0];
      if (label) label.id ||= `${id}-l`;
      this.value$ = h("span.rt-select__value", { id: `${id}-v` });
      this.btn = h(`div.rt-input.rt-select__btn${this.multi ? ".rt-select__btn--multi" : ""}${this.opts.size ? `.rt-input--${this.opts.size}` : ""}`, {
        role: "combobox",
        tabindex: el.disabled ? "-1" : "0",
        "aria-haspopup": "listbox",
        "aria-expanded": "false",
        "aria-controls": `${id}-list`,
        "aria-disabled": el.disabled ? "true" : null,
        "aria-labelledby": label ? `${label.id} ${id}-v` : null,
        "aria-label": label ? null : el.getAttribute("aria-label")
      }, this.value$, icon("caret-up-down"));
      if (this.opts.clearable && !this.multi) {
        this.x = h("button.rt-input__btn", { type: "button", tabindex: "-1", "aria-label": t("clear"), onClick: () => {
          this.reset();
          this.btn.focus({ preventScroll: true });
        } }, icon("x"));
        this.value$.after(this.x);
      }
      this.list = h("div.rt-select__list", { role: "listbox", id: `${id}-list`, tabindex: "-1", "aria-multiselectable": this.multi ? "true" : null, "aria-labelledby": label?.id });
      this.input = !this.searchable ? null : h("input", { type: "text", role: "combobox", autocomplete: "off", spellcheck: "false", placeholder: t("search"), "aria-label": t("search"), "aria-controls": `${id}-list`, "aria-expanded": "true", "aria-autocomplete": "list" });
      this.foot = this.multi && h("div.rt-select__foot", null, this.info = h("span"), h("span.rt-row", { style: { "--gap": "2px" } }, this.opts.selectAll && h("button.rt-btn.rt-btn--ghost.rt-btn--xs", { type: "button", onClick: () => this.all(true) }, t("selectAll")), this.wipe = h("button.rt-btn.rt-btn--ghost.rt-btn--xs", { type: "button", onClick: () => this.all(false) }, t("clear"))));
      this.pop = h(`div.rt-pop.rt-select__pop${this.multi ? ".rt-select__pop--multi" : ""}`, { popover: "manual", dataset: { rtManaged: "" } }, this.input && h("div.rt-select__search", null, icon("magnifying-glass"), this.input), this.list, this.foot);
      this.wrap = h("div.rt-select");
      el.before(this.wrap);
      this.wrap.append(el, this.btn, this.pop);
      this.cls = el.className;
      this.tab = el.getAttribute("tabindex");
      el.className = "";
      el.dataset.rtNative = "";
      el.tabIndex = -1;
      el.setAttribute("aria-hidden", "true");
      this.own(() => {
        this.stop?.();
        this.wrap.before(el);
        this.wrap.remove();
        el.className = this.cls;
        delete el.dataset.rtNative;
        el.removeAttribute("aria-hidden");
        if (this.tab === null) el.removeAttribute("tabindex");
        else el.setAttribute("tabindex", this.tab);
      });
      const seek2 = typeahead();
      this.on(this.btn, "pointerdown", (e) => {
        if (e.button === 0 && !e.target.closest("button")) e.preventDefault();
      });
      this.on(this.btn, "click", (e) => {
        if (e.target.closest(".rt-tag__x, .rt-input__btn") || el.disabled) return;
        this.btn.focus({ preventScroll: true });
        this.toggle();
      });
      if (label) this.on(label, "click", (e) => {
        e.preventDefault();
        this.btn.focus();
      });
      this.on(el, "focus", () => this.btn.focus());
      this.on(this.btn, "keydown", (e) => {
        if (el.disabled || e.target.closest(".rt-tag__x")) return;
        if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
          e.preventDefault();
          if (!this.isOpen) return this.open();
        }
        if (this.isOpen) return this.keys(e);
        if (e.key === "Backspace" && this.multi && this.selected.length) {
          const last2 = this.selected.at(-1);
          const chip = $$(".rt-tag", this.btn).at(-1);
          if (chip?.dataset.doomed !== void 0) this.pick(last2, false);
          else if (chip) chip.dataset.doomed = "";
          return;
        }
        if (this.x && (e.key === "Backspace" || e.key === "Delete")) {
          e.preventDefault();
          return this.reset();
        }
        if (!this.multi && !e.ctrlKey && !e.metaKey && !e.altKey) {
          const opts = [...el.options].filter((x) => !x.disabled && x.value !== "");
          const hit = seek2(e.key, opts, el.selectedOptions[0], (x) => x.text);
          if (hit) {
            el.value = hit.value;
            this.changed();
          }
        }
      });
      this.on(this.btn, "focusout", () => $$("[data-doomed]", this.btn).forEach((c) => delete c.dataset.doomed));
      if (this.input) {
        this.on(this.input, "input", () => this.render(this.input.value));
        this.on(this.input, "keydown", (e) => this.keys(e));
      }
      this.on(this.list, "pointermove", (e) => {
        const x = e.target.closest(".rt-select__opt");
        if (x && enabled(x)) this.activate(x, false);
      });
      this.on(this.list, "click", (e) => {
        const x = e.target.closest(".rt-select__opt");
        if (x && enabled(x)) this.commit(x);
      });
      this.on(this.pop, "pointerdown", (e) => {
        if (e.target !== this.input) e.preventDefault();
      });
      this.on(document, "pointerdown", (e) => {
        if (this.isOpen && !this.wrap.contains(e.target)) this.close(false);
      }, { capture: true });
      this.on(this.wrap, "focusout", (e) => {
        if (this.isOpen && e.relatedTarget && !this.wrap.contains(e.relatedTarget)) this.close(false);
      });
      this.on(el, "change", () => {
        if (!this._own) this.sync();
      });
      if (el.form) this.on(el.form, "reset", () => setTimeout(() => this.sync()));
      const mo = new MutationObserver(debounce(() => {
        this.sync();
        if (this.isOpen) this.render(this.input?.value || "");
      }, 0));
      mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "aria-invalid", "selected"] });
      this.own(() => mo.disconnect());
      this.sync();
    }
    get isOpen() {
      return this.pop.matches(":popover-open");
    }
    get selected() {
      return [...this.el.selectedOptions].filter((o) => o.value !== "" || this.multi);
    }
    get value() {
      return this.multi ? this.selected.map((o) => o.value) : this.el.value;
    }
    set value(v) {
      const set = new Set([].concat(v).map(String));
      for (const o of this.el.options) o.selected = set.has(o.value);
      this.sync();
    }
    sync() {
      const { el } = this, sel = this.selected;
      const hint = this.opts.placeholder || (el.options[0]?.value === "" ? el.options[0].text : "") || t("choose");
      const inv = el.getAttribute("aria-invalid");
      if (inv) this.btn.setAttribute("aria-invalid", inv);
      else this.btn.removeAttribute("aria-invalid");
      this.btn.setAttribute("aria-disabled", el.disabled);
      this.btn.tabIndex = el.disabled ? -1 : 0;
      if (this.multi) {
        const old = new Map($$(".rt-tag", this.btn).map((c) => [c.dataset.value, c]));
        this.value$.toggleAttribute("data-empty", true);
        this.value$.textContent = sel.length ? "" : hint;
        this.value$.hidden = sel.length > 0;
        for (const [v, c] of old) if (!sel.some((o) => o.value === v)) c.remove();
        for (const o of sel) if (!old.has(o.value)) this.value$.before(h("span.rt-tag", { dataset: { value: o.value } }, h("span.rt-truncate", null, o.text), h("button.rt-tag__x", { type: "button", tabindex: "-1", "aria-label": t("remove", o.text), onClick: () => {
          this.pick(o, false);
          this.btn.focus();
        } }, icon("x"))));
        this.btn.setAttribute("aria-label", `${this.el.labels?.[0]?.textContent || ""} ${t("selected", sel.length)}`.trim());
        this.info.textContent = this.opts.max ? `${sel.length}/${this.opts.max}` : t("selected", sel.length);
        this.wipe.disabled = !sel.length;
      } else {
        const o = sel[0];
        if (this.x) this.x.hidden = !o || el.disabled;
        this.value$.toggleAttribute("data-empty", !o);
        this.value$.replaceChildren(...o ? [o.dataset.icon && icon(o.dataset.icon), h("span.rt-truncate", null, o.text)].filter(Boolean) : [hint]);
      }
      if (this.isOpen) $$(".rt-select__opt", this.list).forEach((x) => {
        if (x.rtOption) x.setAttribute("aria-selected", x.rtOption.selected);
      });
    }
    render(q = "") {
      const { el } = this, out = [];
      let n2 = 0, exact = false;
      const one = (o) => {
        if (o.value === "" && !this.multi) return null;
        const m = fuzzy(q, o.text);
        if (q && !m.score) return null;
        if (o.text.toLowerCase() === q.trim().toLowerCase()) exact = true;
        n2++;
        const x = h("div.rt-select__opt", { role: "option", id: uid("opt"), "aria-selected": String(o.selected), "aria-disabled": o.disabled || o.parentElement.disabled ? "true" : null }, o.dataset.icon && icon(o.dataset.icon), h("span", null, highlight(o.text, q ? m.hits : null), o.dataset.note && h("small", null, o.dataset.note)));
        x.rtOption = o;
        x.rtScore = m.score;
        return x;
      };
      for (const c of el.children) {
        if (c.tagName === "OPTGROUP") {
          const kids = [...c.children].map(one).filter(Boolean);
          if (kids.length) {
            const gid = uid("grp");
            out.push(h("div", { role: "group", "aria-labelledby": gid }, h("div.rt-select__group", { id: gid }, c.label), kids));
          }
        } else {
          const x = one(c);
          if (x) out.push(x);
        }
      }
      if (q && !el.querySelector("optgroup")) out.sort((a, b) => (b.rtScore || 0) - (a.rtScore || 0));
      if (this.opts.creatable && q.trim() && !exact) {
        const x = h("div.rt-select__opt", { role: "option", id: uid("opt"), "aria-selected": "false" }, icon("plus"), h("span", null, t("create", q.trim())));
        x.rtNew = q.trim();
        out.push(x);
        n2++;
      }
      this.list.setAttribute("role", n2 ? "listbox" : "group");
      if (!n2) {
        const text = q ? t("noneFor", q) : t("none");
        out.push(h("div.rt-select__none", null, text));
        if (q) announce(text);
      }
      this.list.replaceChildren(...out);
      const items = this.options;
      this.activate(!q && items.find((x) => x.rtOption?.selected) || step(items, null, 1), true);
    }
    get options() {
      return $$(".rt-select__opt", this.list);
    }
    activate(x, scroll = true) {
      if (this.active === x) return;
      if (this.active) delete this.active.dataset.active;
      this.active = x;
      const host2 = this.input || this.btn;
      if (!x) return host2.removeAttribute("aria-activedescendant");
      x.dataset.active = "";
      host2.setAttribute("aria-activedescendant", x.id);
      if (scroll) x.scrollIntoView({ block: "nearest" });
    }
    open() {
      if (this.isOpen || this.el.disabled || !this.emit("beforeopen", null, true)) return;
      if (this.input) this.input.value = "";
      this.active = null;
      this.pop.showPopover();
      this.render();
      this.stop = track(this.btn, this.pop, { spec: "bottom-start", offset: 6, match: true });
      this.active?.scrollIntoView({ block: "nearest" });
      this.btn.setAttribute("aria-expanded", "true");
      this.input?.focus({ preventScroll: true });
      emit(this.el, "open");
    }
    close(refocus = true) {
      if (!this.isOpen) return;
      this.stop?.();
      this.stop = null;
      if (refocus) this.btn.focus({ preventScroll: true });
      this.pop.hidePopover();
      this.btn.setAttribute("aria-expanded", "false");
      this.btn.removeAttribute("aria-activedescendant");
      emit(this.el, "close");
    }
    toggle() {
      if (this.isOpen) this.close();
      else this.open();
    }
    keys(e) {
      const items = this.options, k = e.key;
      const go = (x) => {
        e.preventDefault();
        this.activate(x);
      };
      if (k === "ArrowDown") go(step(items, this.active, 1));
      else if (k === "ArrowUp") go(step(items, this.active, -1));
      else if (k === "PageDown") go(step(items, this.active, 8, false));
      else if (k === "PageUp") go(step(items, this.active, -8, false));
      else if ((k === "Home" || k === "End") && !(this.input && this.input.value)) go(step(items, null, k === "Home" ? 1 : -1));
      else if (k === "Enter" || k === " " && !this.input) {
        e.preventDefault();
        if (this.active) this.commit(this.active);
      } else if (k === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        this.close();
      } else if (k === "Tab") this.close(!!this.input);
      else if (k === "Backspace" && this.input && !this.input.value && this.multi && this.selected.length) this.pick(this.selected.at(-1), false);
      else if (!this.input && k.length === 1) {
        this._seek ||= typeahead();
        const hit = this._seek(k, items, this.active);
        if (hit) go(hit);
      }
    }
    commit(x) {
      let o = x.rtOption;
      if (x.rtNew) {
        o = new Option(x.rtNew, x.rtNew);
        if (!this.emit("create", { option: o, value: x.rtNew }, true)) return;
        this.el.append(o);
      }
      if (this.multi) {
        this.pick(o, !o.selected);
        if (this.input?.value) {
          this.input.value = "";
          this.render();
        }
      } else {
        this.pick(o, true);
        this.close();
      }
    }
    pick(o, on2) {
      if (this.multi && on2 && this.opts.max && this.selected.length >= this.opts.max) {
        this.info.textContent = t("max", this.opts.max);
        this.info.animate?.([{ translate: "0" }, { translate: "-3px" }, { translate: "3px" }, { translate: "0" }], 180);
        return;
      }
      o.selected = on2;
      this.changed();
    }
    /** Kosongkan pilihan tunggal */
    reset() {
      const blank = [...this.el.options].findIndex((o) => o.value === "");
      this.el.selectedIndex = blank;
      this.changed();
    }
    all(on2) {
      for (const o of this.el.options) if (!o.disabled && (!on2 || !this.opts.max || this.selected.length < this.opts.max)) o.selected = on2;
      this.changed();
    }
    changed() {
      this._own = true;
      this.el.dispatchEvent(new Event("input", { bubbles: true }));
      this.el.dispatchEvent(new Event("change", { bubbles: true }));
      this._own = false;
      this.sync();
    }
  });

  // src/js/core/date.js
  var day = (y, m, d) => {
    const x = new Date(y, m, d);
    if (y < 100) x.setFullYear(y);
    return x;
  };
  var today = () => {
    const n2 = /* @__PURE__ */ new Date();
    return day(n2.getFullYear(), n2.getMonth(), n2.getDate());
  };
  var add = (d, n2) => day(d.getFullYear(), d.getMonth(), d.getDate() + n2);
  var addMonths = (d, n2) => {
    const last2 = day(d.getFullYear(), d.getMonth() + n2 + 1, 0).getDate();
    return day(d.getFullYear(), d.getMonth() + n2, Math.min(d.getDate(), last2));
  };
  var same = (a, b) => !!a && !!b && a.getTime() === b.getTime();
  var diff = (a, b) => Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
  var iso = (d) => d ? `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "";
  function fromISO(s3) {
    if (s3 instanceof Date) return day(s3.getFullYear(), s3.getMonth(), s3.getDate());
    if (s3 === "today") return today();
    const rel = /^today([+-]\d+)$/.exec(s3 || "");
    if (rel) return add(today(), +rel[1]);
    const m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s3 || "");
    if (!m) return null;
    const d = day(+m[1], m[2] - 1, +m[3]);
    return d.getMonth() === m[2] - 1 ? d : null;
  }
  function weekStart() {
    try {
      const l = new Intl.Locale(locale());
      const w = (l.getWeekInfo?.() || l.weekInfo)?.firstDay;
      if (w) return l.language === "id" ? 1 : w % 7;
    } catch {
    }
    return /^en(-us)?$/i.test(locale()) ? 0 : 1;
  }
  var weeks = (days) => Array.from({ length: days.length / 7 }, (_, i) => days.slice(i * 7, i * 7 + 7));
  function monthGrid(d) {
    const first = day(d.getFullYear(), d.getMonth(), 1);
    const start2 = add(first, -((first.getDay() - weekStart() + 7) % 7));
    return Array.from({ length: 42 }, (_, i) => add(start2, i));
  }
  var weekdays = (style = "short") => Array.from({ length: 7 }, (_, i) => fmtDate(day(2024, 0, 7 + (weekStart() + i) % 7), { weekday: style }));
  function parseInput(text) {
    const s3 = text.trim().toLowerCase();
    if (!s3) return null;
    const isoHit = fromISO(s3);
    if (isoHit) return isoHit;
    const months = Array.from({ length: 12 }, (_, i) => fmtDate(day(2024, i, 1), { month: "long" }).toLowerCase());
    const m = /^(\d{1,2})[\s./-]+([a-zé]+|\d{1,2})(?:[\s./-]+(\d{2,4}))?$/i.exec(s3);
    if (!m) return null;
    let a = +m[1], b = /\d/.test(m[2]) ? +m[2] : months.findIndex((x) => x.startsWith(m[2].slice(0, 3))) + 1;
    if (/^en(-us)?$/i.test(locale()) && /\d/.test(m[2])) [a, b] = [b, a];
    const y = m[3] ? m[3].length === 2 ? 2e3 + +m[3] : +m[3] : (/* @__PURE__ */ new Date()).getFullYear();
    const d = b >= 1 && b <= 12 ? day(y, b - 1, a) : null;
    return d && d.getDate() === a ? d : null;
  }

  // src/js/components/datepicker.js
  var MiniCal = class extends Component {
    static defaults = { value: "", range: false, min: "", max: "", months: 1, disabled: "", name: "" };
    constructor(el, o) {
      super(el, o);
      const p = this.opts;
      this.min = fromISO(p.min);
      this.max = fromISO(p.max);
      [this.from, this.to] = String(p.value || "").split(/\s*(?:\/|,|–)\s*/).map(fromISO);
      if (!p.range) this.to = null;
      this.off = typeof p.disabled === "function" ? p.disabled : p.disabled === "weekend" ? (d) => d.getDay() % 6 === 0 : p.disabled ? (d) => String(p.disabled).split(",").includes(iso(d)) : () => false;
      this.focusDay = this.from || today();
      if (this.min && this.focusDay < this.min) this.focusDay = this.min;
      this.month = day(this.focusDay.getFullYear(), this.focusDay.getMonth(), 1);
      this.mode = "days";
      if (p.name) {
        this.hidden = h("input", { type: "hidden", name: p.name, value: this.iso });
        el.after(this.hidden);
        this.own(() => this.hidden.remove());
      }
      this.on(el, "click", (e) => this.click(e));
      this.on(el, "keydown", (e) => this.keys(e));
      this.on(el, "pointerover", (e) => {
        const b = e.target.closest(".rt-cal__day");
        if (p.range && this.from && !this.to && b && !b.disabled) {
          this.hover = fromISO(b.dataset.d);
          this.marks();
        }
      });
      this.render();
    }
    get value() {
      return this.opts.range ? [this.from || null, this.to || null] : this.from || null;
    }
    set value(v) {
      [this.from, this.to] = [].concat(v).map(fromISO);
      if (this.from) {
        this.focusDay = this.from;
        this.month = day(this.from.getFullYear(), this.from.getMonth(), 1);
      }
      this.render();
    }
    get iso() {
      return this.opts.range ? [this.from, this.to].filter(Boolean).map(iso).join("/") : iso(this.from);
    }
    blocked(d) {
      return this.min && d < this.min || this.max && d > this.max || this.off(d);
    }
    render() {
      const n2 = this.opts.months, m = +this.month;
      this.move = this.shown && m !== this.shown ? m > this.shown ? "next" : "prev" : "";
      this.shown = m;
      if (this.mode !== "days") return this.el.replaceChildren(this.picker());
      const months = Array.from({ length: n2 }, (_, i) => this.panel(addMonths(this.month, i), i, n2));
      this.el.replaceChildren(...months);
      this.marks();
    }
    panel(m, i, n2) {
      const nav = (dir, label, ic, hide) => h("button.rt-cal__nav", { type: "button", "aria-label": label, dataset: { nav: dir, ...hide ? { hide: "" } : {} } }, icon(ic));
      const title = `${fmtDate(m, { month: "long" })} ${m.getFullYear()}`;
      const short = weekdays("short"), long = weekdays("long");
      return h(
        "div.rt-cal",
        { role: "group", "aria-label": title },
        h(
          "div.rt-cal__head",
          null,
          nav(-1, t("prevMonth"), "caret-left", i > 0),
          h("div.rt-cal__title", null, h("button", { type: "button", dataset: { mode: "months" }, "aria-label": `${t("pickMonth")}: ${fmtDate(m, { month: "long" })}` }, fmtDate(m, { month: "long" })), h("button", { type: "button", dataset: { mode: "years" }, "aria-label": `${t("pickYear")}: ${m.getFullYear()}` }, String(m.getFullYear()))),
          nav(1, t("nextMonth"), "caret-right", i < n2 - 1)
        ),
        h(
          "div.rt-cal__grid",
          { role: "grid", "aria-label": title, dataset: this.move ? { move: this.move } : {} },
          h("div.rt-cal__row", { role: "row" }, short.map((w, k) => h("span.rt-cal__dow", { role: "columnheader", "aria-label": long[k] }, w.slice(0, 3)))),
          weeks(monthGrid(m)).map((w) => n2 > 1 && w.every((d) => d.getMonth() !== m.getMonth()) ? h("div.rt-cal__row", { "aria-hidden": "true" }, h("span")) : h("div.rt-cal__row", { role: "row" }, w.map((d) => {
            const out = d.getMonth() !== m.getMonth();
            if (out && n2 > 1) return h("span", { "aria-hidden": "true" });
            return h("button.rt-cal__day", { type: "button", role: "gridcell", tabindex: "-1", disabled: !!this.blocked(d), dataset: { d: iso(d), ...out ? { out: "" } : {}, ...same(d, today()) ? { today: "" } : {} }, "aria-label": fmtDate(d, { weekday: "long", day: "numeric", month: "long", year: "numeric" }), "aria-current": same(d, today()) ? "date" : null }, String(d.getDate()));
          })))
        )
      );
    }
    marks() {
      const { from } = this, to = this.to || (this.opts.range && from ? this.hover : null);
      const [a, b] = to && to < from ? [to, from] : [from, to];
      let tabbed = false;
      for (const el of this.el.querySelectorAll(".rt-cal__day")) {
        const d = fromISO(el.dataset.d), out = el.dataset.out !== void 0;
        const isEnd = !out && (same(d, from) || same(d, this.to));
        el.setAttribute("aria-selected", isEnd);
        const span = !out && a && b && !same(a, b);
        el.toggleAttribute("data-in", !!(span && d >= a && d <= b));
        el.toggleAttribute("data-from", !!(span && same(d, a)));
        el.toggleAttribute("data-to", !!(span && same(d, b)));
        const f = !out && same(d, this.focusDay);
        el.tabIndex = f ? 0 : -1;
        tabbed ||= f;
      }
      if (!tabbed) {
        const f = this.el.querySelector(".rt-cal__day:not([data-out], :disabled)");
        if (f) f.tabIndex = 0;
      }
    }
    picker() {
      const years = this.mode === "years", y = this.month.getFullYear(), base2 = y - 5;
      const btns = Array.from({ length: 12 }, (_, i) => years ? h("button", { type: "button", dataset: { year: base2 + i }, "aria-pressed": String(base2 + i === y) }, String(base2 + i)) : h("button", { type: "button", dataset: { month: i }, "aria-pressed": String(i === this.month.getMonth()) }, fmtDate(day(2024, i, 1), { month: "short" })));
      return h("div.rt-cal", null, h("div.rt-cal__head", null, h("button.rt-cal__nav", { type: "button", "aria-label": t("prev"), dataset: { page: -1 } }, icon("caret-left")), h("div.rt-cal__title", null, h("span", null, years ? `${base2}–${base2 + 11}` : String(y))), h("button.rt-cal__nav", { type: "button", "aria-label": t("next"), dataset: { page: 1 } }, icon("caret-right"))), h("div.rt-cal__pick", null, btns));
    }
    click(e) {
      const b = e.target.closest("button");
      if (!b) return;
      const { nav, mode, month, year, page, d } = b.dataset;
      e.stopPropagation();
      if (nav) {
        this.month = addMonths(this.month, +nav);
        this.focusDay = addMonths(this.focusDay, +nav);
        this.render();
        this.el.querySelector(`[data-nav="${nav}"]:not([data-hide])`)?.focus();
      } else if (mode) {
        this.mode = mode;
        this.render();
        this.el.querySelector('[aria-pressed="true"]')?.focus();
      } else if (page) {
        this.month = day(this.month.getFullYear() + page * (this.mode === "years" ? 12 : 1), this.month.getMonth(), 1);
        this.render();
        this.el.querySelector(`[data-page="${page}"]`)?.focus();
      } else if (year) {
        this.month = day(+year, this.month.getMonth(), 1);
        this.mode = "months";
        this.render();
        this.el.querySelector('[aria-pressed="true"]')?.focus();
      } else if (month) {
        this.month = day(this.month.getFullYear(), +month, 1);
        this.focusDay = this.month;
        this.mode = "days";
        this.render();
        this.focus();
      } else if (d) this.select(fromISO(d));
    }
    select(d) {
      if (this.blocked(d)) return;
      if (this.opts.range) {
        if (!this.from || this.to) {
          this.from = d;
          this.to = null;
          this.hover = null;
        } else if (d < this.from) {
          this.to = this.from;
          this.from = d;
        } else this.to = d;
      } else this.from = d;
      this.focusDay = d;
      const last2 = addMonths(this.month, this.opts.months);
      if (d < this.month || d >= last2) {
        this.month = day(d.getFullYear(), d.getMonth(), 1);
        this.render();
      } else this.marks();
      this.focus();
      if (this.hidden) this.hidden.value = this.iso;
      this.emit("change", { value: this.value, iso: this.iso, complete: !this.opts.range || !!this.to });
    }
    focus() {
      this.el.querySelector(`.rt-cal__day[data-d="${iso(this.focusDay)}"]:not([data-out])`)?.focus({ preventScroll: true });
    }
    keys(e) {
      if (!e.target.closest(".rt-cal__day")) return;
      const f = this.focusDay, dir = isRTL(this.el) ? -1 : 1, dow = (f.getDay() - weekStart() + 7) % 7;
      const to = { ArrowLeft: () => add(f, -dir), ArrowRight: () => add(f, dir), ArrowUp: () => add(f, -7), ArrowDown: () => add(f, 7), Home: () => add(f, -dow), End: () => add(f, 6 - dow), PageUp: () => addMonths(f, e.shiftKey ? -12 : -1), PageDown: () => addMonths(f, e.shiftKey ? 12 : 1) }[e.key];
      if (!to) return;
      e.preventDefault();
      e.stopPropagation();
      this.focusDay = to();
      const last2 = addMonths(this.month, this.opts.months);
      if (this.focusDay < this.month || this.focusDay >= last2) {
        this.month = day(this.focusDay.getFullYear(), this.focusDay.getMonth(), 1);
        this.render();
      } else this.marks();
      if (this.opts.range && this.from && !this.to) {
        this.hover = this.focusDay;
        this.marks();
      }
      this.focus();
    }
  };
  register("minical", MiniCal);
  register("datepicker", class extends Component {
    static defaults = { value: "", range: false, min: "", max: "", disabled: "", presets: false, placement: "bottom-start", months: 0 };
    constructor(el, o) {
      super(el, o);
      const p = this.opts, name = el.name;
      this.hidden = h("input", { type: "hidden", name: name || null, value: p.value || el.value || "" });
      el.removeAttribute("name");
      el.setAttribute("autocomplete", "off");
      el.type = "text";
      this.own(() => {
        if (name) el.name = name;
      });
      let field = el.closest(".rt-input");
      if (field === el || !field) {
        field = h("div.rt-input");
        el.before(field);
        el.classList.remove("rt-input");
        field.append(el);
      }
      this.field = field;
      this.btn = h("button.rt-input__btn", { type: "button", "aria-label": t("openCalendar"), "aria-haspopup": "dialog", "aria-expanded": "false" }, icon("calendar-blank"));
      field.append(this.btn, this.hidden);
      if (!el.placeholder) el.placeholder = p.range ? `${t("from")} – ${t("to")}` : fmtDate(day((/* @__PURE__ */ new Date()).getFullYear(), 11, 24));
      this.body = h("div.rt-datepop__months");
      this.note = h("span");
      const foot = h("div.rt-datepop__foot", null, this.note, h("span.rt-row", { style: { "--gap": "4px" } }, h("button.rt-btn.rt-btn--ghost.rt-btn--xs", { type: "button", onClick: () => {
        this.set(null);
        this.close();
      } }, t("clear")), p.range ? h("button.rt-btn.rt-btn--solid.rt-btn--xs", { type: "button", onClick: () => this.close() }, t("apply")) : h("button.rt-btn.rt-btn--soft.rt-btn--xs", { type: "button", onClick: () => {
        this.set(today());
        this.close();
      } }, t("today"))));
      this.pop = h("div.rt-pop.rt-datepop", { popover: "manual", role: "dialog", "aria-label": t("openCalendar"), dataset: { rtManaged: "" } }, p.presets && this.presets(), h("div.rt-datepop__main", null, this.body, foot));
      field.after(this.pop);
      this.own(() => {
        this.pop.remove();
        this.btn.remove();
        this.hidden.remove();
      });
      this.cal = new MiniCal(this.body, { value: this.hidden.value, range: p.range, min: p.min, max: p.max, disabled: p.disabled, months: p.months || (p.range ? 2 : 1) });
      this.own(() => this.cal.destroy());
      this.on(this.body, "rt:change", (e) => {
        e.stopPropagation();
        this.commit();
        if (e.detail.complete && !p.range) setTimeout(() => this.close(), 90);
      });
      this.on(this.btn, "click", () => {
        if (this.isOpen) this.close();
        else {
          this.open();
          this.cal.focus();
        }
      });
      this.on(el, "click", () => this.open());
      this.on(el, "keydown", (e) => {
        if (e.key === "ArrowDown") {
          e.preventDefault();
          this.open();
          this.cal.focus();
        }
        if (e.key === "Enter" && this.isOpen) {
          e.preventDefault();
          this.read();
          this.close();
        }
      });
      this.on(el, "change", () => this.read());
      this.on(this.pop, "keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          this.close();
        }
      });
      this.on(el, "keydown", (e) => {
        if (e.key === "Escape" && this.isOpen) {
          e.preventDefault();
          e.stopPropagation();
          this.close();
        }
      });
      this.on(document, "pointerdown", (e) => {
        if (this.isOpen && !this.pop.contains(e.target) && !field.contains(e.target)) this.close(false);
      }, { capture: true });
      this.on(document, "focusin", (e) => {
        if (this.isOpen && !this.pop.contains(e.target) && !field.contains(e.target)) this.close(false);
      });
      this.paint();
    }
    presets() {
      const n2 = today(), y = n2.getFullYear(), m = n2.getMonth(), id = !/^en/.test(document.documentElement.lang);
      const list = Array.isArray(this.opts.presets) ? this.opts.presets : this.opts.range ? [[id ? "Hari ini" : "Today", n2, n2], [id ? "7 hari terakhir" : "Last 7 days", add(n2, -6), n2], [id ? "30 hari terakhir" : "Last 30 days", add(n2, -29), n2], [id ? "90 hari terakhir" : "Last 90 days", add(n2, -89), n2], [id ? "Bulan ini" : "This month", day(y, m, 1), day(y, m + 1, 0)], [id ? "Bulan lalu" : "Last month", day(y, m - 1, 1), day(y, m, 0)]] : [[id ? "Hari ini" : "Today", n2], [id ? "Besok" : "Tomorrow", add(n2, 1)], [id ? "Minggu depan" : "Next week", add(n2, 7)], [id ? "Bulan depan" : "Next month", addMonths(n2, 1)]];
      return this.pre = h("div.rt-datepop__presets", null, list.map(([label, a, b]) => {
        const x = h("button", { type: "button", "aria-pressed": "false", onClick: () => {
          this.set(b ? [a, b] : a);
          if (!this.opts.range) this.close();
        } }, label);
        x.rtRange = [fromISO(a), b ? fromISO(b) : null];
        return x;
      }));
    }
    get isOpen() {
      return this.pop.matches(":popover-open");
    }
    get value() {
      return this.cal.value;
    }
    set value(v) {
      this.set(v);
    }
    set(v) {
      if (v == null) {
        this.cal.from = this.cal.to = null;
        this.cal.render();
      } else this.cal.value = v;
      this.commit();
    }
    commit() {
      this.hidden.value = this.cal.iso;
      this.paint();
      this.el.dispatchEvent(new Event("input", { bubbles: true }));
      emit(this.el, "change", { value: this.cal.value, iso: this.cal.iso });
    }
    read() {
      const parts2 = this.el.value.split(/\s+[–-]\s+/).map(parseInput);
      if (!this.el.value.trim()) return this.set(null);
      if (parts2.every(Boolean) && !parts2.some((d) => this.cal.blocked(d)) && (!this.opts.range || parts2.length === 2)) this.set(this.opts.range ? parts2.sort((a, b) => a - b) : parts2[0]);
      else this.paint();
    }
    paint() {
      const { from, to } = this.cal, f = (d) => fmtDate(d);
      this.el.value = from ? this.opts.range ? to ? `${f(from)} – ${f(to)}` : `${f(from)} – …` : f(from) : "";
      this.note.textContent = this.opts.range ? from && to ? t("days", diff(from, to) + 1) : "" : from ? fmtDate(from, { weekday: "long" }) : "";
      if (this.pre) for (const b of this.pre.children) b.setAttribute("aria-pressed", same(b.rtRange[0], from) && (!b.rtRange[1] || same(b.rtRange[1], to)));
    }
    open() {
      if (this.isOpen || this.el.disabled || this.el.readOnly) return;
      this.pop.showPopover();
      this.stop = track(this.field, this.pop, { spec: this.opts.placement });
      this.btn.setAttribute("aria-expanded", "true");
      emit(this.el, "open");
    }
    close(refocus = true) {
      if (!this.isOpen) return;
      this.stop?.();
      if (refocus && this.pop.contains(document.activeElement)) this.btn.focus({ preventScroll: true });
      this.pop.hidePopover();
      this.btn.setAttribute("aria-expanded", "false");
      emit(this.el, "close");
    }
  });

  // src/js/components/calendar.js
  var COLORS = ["--rt-s1", "--rt-s2", "--rt-s3", "--rt-s5", "--rt-s7"];
  register("calendar", class extends Component {
    static defaults = { date: "", events: null, maxPerDay: 3, editable: true, heading: 3 };
    constructor(el, o) {
      super(el, o);
      const json = $('script[type="application/json"]', el);
      this.events = (this.opts.events || (json ? JSON.parse(json.textContent) : [])).map((x) => ({ id: uid("ev"), ...x, date: iso(fromISO(x.date)) }));
      this.sel = fromISO(this.opts.date) || today();
      this.month = day(this.sel.getFullYear(), this.sel.getMonth(), 1);
      el.classList.add("rt-calendar");
      this.level = Math.min(5, Math.max(1, +this.opts.heading || 3));
      this.title = h(`h${this.level}.rt-calendar__title`, { "aria-live": "polite" });
      const nav = (ic, label, fn) => h("button.rt-btn.rt-btn--icon.rt-btn--sm", { type: "button", "aria-label": label, onClick: fn }, icon(ic));
      this.grid = h("div.rt-calendar__grid", { role: "grid" });
      this.agenda = h("div.rt-calendar__agenda");
      this.pop = h("div.rt-pop.rt-popover", { popover: "auto", role: "dialog", "aria-label": t("addEvent"), dataset: { placement: "bottom-center" } });
      el.replaceChildren(
        h("div.rt-calendar__bar", null, this.title, h("span.rt-group", null, nav("caret-left", t("prevMonth"), () => this.go(-1)), h("button.rt-btn.rt-btn--sm", { type: "button", onClick: () => {
          this.sel = today();
          this.month = day(this.sel.getFullYear(), this.sel.getMonth(), 1);
          this.render();
        } }, t("today")), nav("caret-right", t("nextMonth"), () => this.go(1))), this.opts.editable && h("button.rt-btn.rt-btn--solid.rt-btn--sm", { type: "button", onClick: (e) => this.form(this.sel, e.currentTarget) }, icon("plus"), t("addEvent"))),
        h("div.rt-calendar__dow", { "aria-hidden": "true" }, weekdays("short").map((w) => h("span", null, w))),
        this.grid,
        this.agenda,
        this.pop
      );
      this.on(this.grid, "click", (e) => this.click(e));
      this.on(this.grid, "dblclick", (e) => {
        const c = e.target.closest(".rt-calendar__day");
        if (c && !e.target.closest(".rt-event") && this.opts.editable) this.form(fromISO(c.dataset.d), c);
      });
      this.on(this.grid, "keydown", (e) => this.keys(e));
      this.on(el, "pointerdown", (e) => this.drag(e));
      this.on(this.agenda, "click", (e) => {
        const b = e.target.closest(".rt-event");
        if (b) this.detail(this.events.find((x) => x.id === b.dataset.id), b);
      });
      this.render();
    }
    eventsOn(d) {
      const k = iso(d);
      return this.events.filter((x) => x.date === k).sort((a, b) => compare(a.time || "", b.time || ""));
    }
    chip(ev) {
      return h("button.rt-event", { type: "button", tabindex: "-1", dataset: { id: ev.id }, style: { "--c": ev.color?.startsWith("--") ? `var(${ev.color})` : ev.color || "var(--rt-s1)" }, "aria-label": `${ev.time ? `${ev.time} ` : ""}${ev.title}` }, ev.time && h("time", null, ev.time), " ", h("span", null, ev.title));
    }
    render() {
      this.title.replaceChildren(fmtDate(this.month, { month: "long" }), " ", h("span", null, String(this.month.getFullYear())));
      this.grid.setAttribute("aria-label", fmtDate(this.month, { month: "long", year: "numeric" }));
      let days = monthGrid(this.month);
      if (days[35].getMonth() !== this.month.getMonth()) days = days.slice(0, 35);
      this.grid.replaceChildren(...weeks(days).map((w) => h("div.rt-calendar__row", { role: "row" }, w.map((d) => {
        const evs = this.eventsOn(d), max = this.opts.maxPerDay, shown = evs.length > max ? evs.slice(0, max - 1) : evs;
        return h(
          "div.rt-calendar__day",
          { role: "gridcell", tabindex: same(d, this.sel) ? "0" : "-1", "aria-selected": String(same(d, this.sel)), dataset: { d: iso(d), ...d.getMonth() !== this.month.getMonth() ? { out: "" } : {}, ...same(d, today()) ? { today: "" } : {} } },
          h("span.rt-calendar__num", { "aria-hidden": "true" }, String(d.getDate())),
          h("span.rt-sr", null, fmtDate(d, { weekday: "long", day: "numeric", month: "long" })),
          shown.map((x) => this.chip(x)),
          evs.length > max && h("button.rt-calendar__more", { type: "button", tabindex: "-1" }, t("more", evs.length - shown.length))
        );
      }))));
      this.side();
    }
    side() {
      const evs = this.eventsOn(this.sel);
      this.agenda.replaceChildren(h(`h${this.level + 1}.rt-calendar__when`, null, fmtDate(this.sel, { weekday: "long", day: "numeric", month: "long" })), ...evs.length ? evs.map((x) => this.chip(x)) : [h("p.rt-small.rt-faint", null, t("noEvents"))]);
      $$(".rt-event", this.agenda).forEach((b) => b.tabIndex = 0);
    }
    select(d, focus) {
      this.sel = d;
      if (d.getMonth() !== this.month.getMonth() || d.getFullYear() !== this.month.getFullYear()) {
        this.month = day(d.getFullYear(), d.getMonth(), 1);
        this.render();
      } else {
        for (const c of $$(".rt-calendar__day", this.grid)) {
          const on2 = c.dataset.d === iso(d);
          c.setAttribute("aria-selected", on2);
          c.tabIndex = on2 ? 0 : -1;
        }
        this.side();
      }
      if (focus) this.cell(d)?.focus();
      this.emit("select", { date: d, iso: iso(d), events: this.eventsOn(d) });
    }
    cell(d) {
      return $(`.rt-calendar__day[data-d="${iso(d)}"]`, this.grid);
    }
    go(n2) {
      this.month = addMonths(this.month, n2);
      this.sel = this.month;
      this.render();
      this.emit("navigate", { month: this.month });
    }
    click(e) {
      const chip = e.target.closest(".rt-event"), c = e.target.closest(".rt-calendar__day");
      if (this.dragged) {
        this.dragged = false;
        return;
      }
      if (chip && getComputedStyle(chip.firstElementChild || chip).display !== "none") return this.detail(this.events.find((x) => x.id === chip.dataset.id), chip);
      if (e.target.closest(".rt-calendar__more")) return this.list(fromISO(c.dataset.d), c);
      if (c) this.select(fromISO(c.dataset.d));
    }
    keys(e) {
      if (!e.target.matches(".rt-calendar__day")) return;
      const r = isRTL(this.el) ? -1 : 1, dow = (this.sel.getDay() - weekStart() + 7) % 7;
      const to = { ArrowLeft: () => add(this.sel, -r), ArrowRight: () => add(this.sel, r), ArrowUp: () => add(this.sel, -7), ArrowDown: () => add(this.sel, 7), Home: () => add(this.sel, -dow), End: () => add(this.sel, 6 - dow), PageUp: () => addMonths(this.sel, -1), PageDown: () => addMonths(this.sel, 1) }[e.key];
      if (to) {
        e.preventDefault();
        this.select(to(), true);
      } else if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        const n2 = this.eventsOn(this.sel).length;
        if (n2) this.list(this.sel, e.target);
        else if (this.opts.editable) this.form(this.sel, e.target);
      }
    }
    show(anchor, ...kids) {
      if (this.pop.matches(":popover-open")) this.pop.hidePopover();
      this.pop.replaceChildren(h("div.rt-calendar__pop", null, kids));
      open(this.pop, { trigger: anchor });
    }
    detail(ev, anchor) {
      if (!ev) return;
      this.show(
        anchor,
        h("div", null, h("p.rt-popover__title", null, ev.title), h("p.rt-small.rt-muted", null, [fmtDate(fromISO(ev.date), { weekday: "long", day: "numeric", month: "long" }), ev.time].filter(Boolean).join(" · ")), ev.note && h("p.rt-small", { style: { "margin-top": "6px" } }, ev.note)),
        // Padanan papan ketik untuk menyeret acara ke hari lain
        this.opts.editable && h("form.rt-row.rt-row--nowrap", { style: { "--gap": "6px" }, onSubmit: (e) => {
          e.preventDefault();
          const to = e.target.elements.date.value;
          if (!to) return;
          close(this.pop);
          this.move(ev.id, to);
          this.cell(this.sel)?.focus();
        } }, h("input.rt-input.rt-input--sm", { type: "date", name: "date", value: ev.date, required: true, "aria-label": t("moveTo") }), h("button.rt-btn.rt-btn--sm", { type: "submit" }, t("move"))),
        this.opts.editable && h("button.rt-btn.rt-btn--soft.rt-btn--sm.rt-tone-danger", { type: "button", onClick: () => {
          close(this.pop);
          this.remove(ev.id);
        } }, icon("trash"), t("deleteEvent"))
      );
    }
    list(d, anchor) {
      this.select(d);
      this.show(this.cell(d) || anchor, h("p.rt-popover__title", null, fmtDate(d, { weekday: "long", day: "numeric", month: "long" })), h("div.rt-stack", { style: { "--gap": "4px" } }, this.eventsOn(d).map((x) => {
        const b = this.chip(x);
        b.tabIndex = 0;
        b.onclick = () => this.detail(x, this.cell(d));
        return b;
      })));
    }
    form(d, anchor) {
      const id = uid("evf");
      this.show(anchor, h(
        "form.rt-stack",
        { style: { "--gap": "11px" }, onSubmit: (e) => {
          e.preventDefault();
          const f = new FormData(e.target), title = f.get("title").trim();
          if (!title) return e.target.elements.title.focus();
          close(this.pop);
          this.add({ title, time: f.get("time"), color: f.get("color"), date: iso(d) });
        } },
        h("p.rt-popover__title", null, fmtDate(d, { weekday: "long", day: "numeric", month: "long" })),
        h("div.rt-field", null, h("label.rt-label", { for: `${id}-n` }, t("eventName")), h("input.rt-input.rt-input--sm", { id: `${id}-n`, name: "title", autofocus: true, autocomplete: "off", maxlength: "60" })),
        h("div.rt-row.rt-row--between.rt-row--nowrap", null, h("div.rt-field", null, h("label.rt-label", { for: `${id}-t` }, t("eventTime")), h("input.rt-input.rt-input--sm", { id: `${id}-t`, name: "time", type: "time", value: "09:00" })), h("div.rt-swatches", { style: { "align-self": "flex-end", "padding-bottom": "4px", gap: "6px" } }, COLORS.map((c, i) => h("label.rt-swatch", { style: { "--c": `var(${c})`, "inline-size": "22px", "block-size": "22px" } }, h("input", { type: "radio", name: "color", value: c, checked: i === 0, "aria-label": `${i + 1}` }))))),
        h("div.rt-row.rt-row--end", { style: { "--gap": "6px" } }, h("button.rt-btn.rt-btn--ghost.rt-btn--sm", { type: "button", onClick: () => close(this.pop) }, t("cancel")), h("button.rt-btn.rt-btn--solid.rt-btn--sm", { type: "submit" }, t("save")))
      ));
      $("input", this.pop)?.focus({ preventScroll: true });
    }
    add(ev) {
      const x = { id: uid("ev"), ...ev, date: iso(fromISO(ev.date)) };
      this.events.push(x);
      this.sel = fromISO(x.date);
      this.month = day(this.sel.getFullYear(), this.sel.getMonth(), 1);
      this.render();
      this.emit("add", { event: x });
      return x;
    }
    remove(id) {
      const i = this.events.findIndex((x) => x.id === id);
      if (i < 0) return;
      const [ev] = this.events.splice(i, 1);
      this.render();
      this.emit("remove", { event: ev });
    }
    move(id, date) {
      const ev = this.events.find((x) => x.id === id), from = ev.date;
      if (from === date) return;
      ev.date = date;
      this.sel = fromISO(date);
      this.render();
      this.emit("move", { event: ev, from, to: date });
      toast({ title: t("movedTo", ev.title, fmtDate(fromISO(date), { day: "numeric", month: "long" })), tone: "success" });
    }
    drag(e) {
      const chip = e.target.closest(".rt-calendar__grid .rt-event");
      if (!chip || !this.opts.editable || e.button || chip.offsetHeight < 14) return;
      const x0 = e.clientX, y0 = e.clientY;
      let ghost, over;
      const move = (ev) => {
        if (!ghost && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 6) return;
        if (!ghost) {
          ghost = chip.cloneNode(true);
          ghost.classList.add("rt-event--ghost");
          document.body.append(ghost);
          chip.dataset.dragging = "";
          document.body.style.cursor = "grabbing";
        }
        ghost.style.left = `${ev.clientX + 10}px`;
        ghost.style.top = `${ev.clientY + 8}px`;
        const c = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".rt-calendar__day");
        if (c !== over) {
          over?.removeAttribute("data-drop");
          over = this.grid.contains(c) ? c : null;
          over?.setAttribute("data-drop", "");
        }
      };
      const stop = new AbortController(), on2 = (type, fn) => addEventListener(type, fn, { signal: stop.signal });
      const end = (drop) => {
        stop.abort();
        document.body.style.cursor = "";
        delete chip.dataset.dragging;
        if (!ghost) return;
        ghost.remove();
        this.dragged = true;
        setTimeout(() => this.dragged = false, 50);
        over?.removeAttribute("data-drop");
        if (drop && over) this.move(chip.dataset.id, over.dataset.d);
      };
      on2("pointermove", move);
      on2("pointerup", () => end(true));
      on2("pointercancel", () => end(false));
      on2("keydown", (ev) => {
        if (ev.key === "Escape") end(false);
      });
    }
  });

  // src/js/components/nav.js
  function slide(list, item, key) {
    const s3 = list.style, was = ["x", "y", "w"].map((k) => parseFloat(s3.getPropertyValue(`--rt-${key}-${k}`)));
    if (!item) return s3.setProperty(`--rt-${key}-on`, 0);
    const x = item.offsetLeft;
    s3.setProperty(`--rt-${key}-x`, `${x}px`);
    s3.setProperty(`--rt-${key}-w`, `${item.offsetWidth}px`);
    s3.setProperty(`--rt-${key}-y`, `${item.offsetTop}px`);
    s3.setProperty(`--rt-${key}-h`, `${item.offsetHeight}px`);
    s3.setProperty(`--rt-${key}-on`, 1);
    if (key === "ind") settle(list, item, was, [x, item.offsetTop, item.offsetWidth]);
  }
  var seen = /* @__PURE__ */ new WeakMap();
  function settle(list, item, was, now) {
    const last2 = seen.get(list), at2 = performance.now(), same2 = last2 && (last2.item === item || !last2.item.isConnected && last2.item.textContent === item.textContent), [dx, dy, dw] = now.map((v, i) => Math.abs(v - was[i]) || 0);
    if (same2) last2.item = item;
    else seen.set(list, { item, at: last2 ? at2 : -1e4 });
    if (!("ready" in list.dataset) || reducedMotion()) return;
    if (!same2) stretch(list, dx, dy);
    else if (dx + dy + dw && at2 - last2.at > 500) {
      for (const a of list.getAnimations?.({ subtree: true }) ?? []) if (a.transitionProperty && a.effect?.target === list) a.finish();
    }
  }
  function stretch(list, dx, dy) {
    if (dx < 4 && dy < 4) return;
    const k = Math.min(0.42, Math.max(dx, dy) / 420 + 0.12), flat2 = dx > dy, at2 = (a, b) => flat2 ? `${a} ${b}` : `${b} ${a}`;
    const sp = parseFloat(getComputedStyle(list).getPropertyValue("--rt-speed")) || 1;
    for (const pseudoElement of ["::before", "::after"]) list.animate?.([{ scale: "1" }, { scale: at2(1 + k * 0.5, 1 - k), offset: 0.24 }, { scale: at2(1 - k * 0.24, 1 + k * 0.3), offset: 0.52 }, { scale: at2(1 + k * 0.1, 1 - k * 0.1), offset: 0.76 }, { scale: "1" }], { pseudoElement, duration: 620 * sp, easing: "ease-out" });
  }
  function indicator(cmp, list, current) {
    const sync2 = () => slide(list, current(), "ind");
    sync2();
    const ro = new ResizeObserver(sync2);
    ro.observe(list);
    [...list.children].forEach((c) => ro.observe(c));
    cmp.own(() => ro.disconnect());
    document.fonts?.ready.then(sync2);
    raf(() => raf(() => {
      list.dataset.ready = "";
    }));
    return sync2;
  }
  function follow(cmp, list, sel) {
    const sync2 = () => {
      const s3 = list.style, cur = [...list.querySelectorAll(sel)].find((i) => i.offsetParent), was = ["x", "y", "w"].map((k) => parseFloat(s3.getPropertyValue(`--rt-ind-${k}`)));
      if (!cur) return s3.setProperty("--rt-ind-on", 0);
      let x = 0, y = 0;
      for (let e = cur; e && e !== list; e = e.offsetParent) {
        x += e.offsetLeft;
        y += e.offsetTop;
      }
      s3.setProperty("--rt-ind-x", `${x}px`);
      s3.setProperty("--rt-ind-y", `${y}px`);
      s3.setProperty("--rt-ind-w", `${cur.offsetWidth}px`);
      s3.setProperty("--rt-ind-h", `${cur.offsetHeight}px`);
      s3.setProperty("--rt-ind-on", 1);
      settle(list, cur, was, [x, y, cur.offsetWidth]);
    };
    const ro = new ResizeObserver(sync2), mo = new MutationObserver(sync2);
    ro.observe(list);
    list.querySelectorAll("details").forEach((d) => ro.observe(d));
    mo.observe(list, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-current", "hidden"] });
    cmp.own(() => {
      ro.disconnect();
      mo.disconnect();
      delete list.dataset.ready;
    });
    sync2();
    document.fonts?.ready.then(sync2);
    raf(() => raf(() => {
      list.dataset.ready = "";
    }));
    return sync2;
  }
  register("tabs", class extends Component {
    static defaults = { activation: "auto", hash: false };
    constructor(el, o) {
      super(el, o);
      this.list = $(".rt-tabs__list", el);
      this.tabs = $$(".rt-tabs__tab", this.list);
      const panels = [...el.children].filter((c) => c.classList.contains("rt-tabs__panel"));
      const upright = el.classList.contains("rt-tabs--vertical");
      let vertical = false;
      this.list.setAttribute("role", "tablist");
      const turn = () => {
        vertical = upright && el.clientWidth >= 560;
        el.toggleAttribute("data-narrow", upright && !vertical);
        if (vertical) this.list.setAttribute("aria-orientation", "vertical");
        else this.list.removeAttribute("aria-orientation");
      };
      if (upright && el.clientWidth) turn();
      if (upright) {
        const ro = new ResizeObserver(() => {
          if (el.clientWidth) turn();
        });
        ro.observe(el);
        this.own(() => ro.disconnect());
      }
      this.tabs.forEach((tab, i) => {
        const panel = tab.getAttribute("aria-controls") && document.getElementById(tab.getAttribute("aria-controls")) || panels[i];
        tab.id ||= uid("tab");
        tab.setAttribute("role", "tab");
        tab.rtPanel = panel;
        if (panel) {
          panel.id ||= uid("panel");
          tab.setAttribute("aria-controls", panel.id);
          panel.setAttribute("role", "tabpanel");
          panel.setAttribute("aria-labelledby", tab.id);
        }
      });
      this.sync = indicator(this, this.list, () => this.current);
      const fromHash = this.opts.hash && this.tabs.find((x) => `#${x.rtPanel?.id}` === location.hash);
      this.select(fromHash || this.tabs.find((x) => x.getAttribute("aria-selected") === "true") || this.tabs[0], { silent: true });
      raf(() => this.stop(this.current?.rtPanel));
      if (this.opts.hash) this.on(window, "hashchange", () => {
        if (location.hash.length > 1) this.select(location.hash);
      });
      this.on(this.list, "click", (e) => {
        const x = e.target.closest(".rt-tabs__tab");
        if (x && !x.disabled) this.select(x);
      });
      this.on(this.list, "keydown", (e) => {
        const r = isRTL(el), fwd = vertical ? "ArrowDown" : r ? "ArrowLeft" : "ArrowRight", back = vertical ? "ArrowUp" : r ? "ArrowRight" : "ArrowLeft";
        const to = e.key === fwd ? step(this.tabs, document.activeElement, 1) : e.key === back ? step(this.tabs, document.activeElement, -1) : e.key === "Home" ? step(this.tabs, null, 1) : e.key === "End" ? step(this.tabs, null, -1) : null;
        if (to) {
          e.preventDefault();
          to.focus();
          if (this.opts.activation === "auto") this.select(to);
        }
      });
      this.on(this.list, "pointerover", (e) => {
        const x = e.target.closest(".rt-tabs__tab");
        if (x && e.pointerType === "mouse") slide(this.list, x.disabled ? null : x, "hov");
      });
      this.on(this.list, "pointerleave", () => slide(this.list, null, "hov"));
    }
    get index() {
      return this.tabs.indexOf(this.current);
    }
    /** Panel hanya ikut urutan Tab kalau di dalamnya tidak ada yang bisa difokus */
    stop(p) {
      if (!p || p.hasAttribute("tabindex") && !p.rtTab) return;
      p.rtTab = true;
      if (p.querySelector("a[href], button, input, select, textarea, summary, [tabindex]")) p.removeAttribute("tabindex");
      else p.tabIndex = 0;
    }
    /** Menggulir daftar tab saja, bukan halamannya */
    reveal(tab, behavior) {
      const { list } = this;
      if (list.scrollWidth > list.clientWidth + 1) list.scrollBy({ left: tab.getBoundingClientRect().left - list.getBoundingClientRect().left - (list.clientWidth - tab.offsetWidth) / 2, behavior });
    }
    select(tab, { silent } = {}) {
      if (typeof tab === "number") tab = this.tabs[tab];
      if (typeof tab === "string") tab = this.tabs.find((x) => x.id === tab || x.rtPanel?.id === tab.replace("#", ""));
      if (!tab || tab === this.current) return;
      if (!silent && !this.emit("beforechange", { tab, index: this.tabs.indexOf(tab) }, true)) return;
      this.current = tab;
      for (const x of this.tabs) {
        const on2 = x === tab;
        x.setAttribute("aria-selected", on2);
        x.tabIndex = on2 ? 0 : -1;
        if (x.rtPanel) x.rtPanel.hidden = !on2;
      }
      this.stop(tab.rtPanel);
      this.sync();
      this.reveal(tab, silent ? "instant" : "smooth");
      if (!silent) {
        if (this.opts.hash && tab.rtPanel) history.replaceState(null, "", `#${tab.rtPanel.id}`);
        this.emit("change", { tab, panel: tab.rtPanel, index: this.index });
      }
    }
  });
  register("segmented", class extends Component {
    constructor(el, o) {
      super(el, o);
      this.radios = $$('input[type="radio"]', el);
      const items = [...el.children];
      const cur = () => (this.radios.length ? this.radios.find((r) => r.checked)?.parentElement : items.find((i) => i.getAttribute("aria-pressed") === "true" || i.getAttribute("aria-selected") === "true")) || null;
      const sync2 = indicator(this, el, cur);
      if (this.radios.length) {
        if (!el.hasAttribute("role")) el.setAttribute("role", "radiogroup");
        this.on(el, "change", () => {
          sync2();
          this.emit("change", { value: this.value });
        });
        if (this.radios[0].form) this.on(this.radios[0].form, "reset", () => setTimeout(sync2));
      } else {
        if (!el.hasAttribute("role")) el.setAttribute("role", "group");
        this.on(el, "click", (e) => {
          const b = e.target.closest("button");
          if (!b || b.parentElement !== el) return;
          items.forEach((i) => i.setAttribute("aria-pressed", i === b));
          sync2();
          this.emit("change", { value: this.value });
        });
      }
      this.sync = sync2;
      this.items = items;
      this.cur = cur;
    }
    get value() {
      const r = this.radios.find((x) => x.checked);
      if (r) return r.value;
      const c = this.cur();
      return c ? c.dataset.value ?? c.textContent.trim() : null;
    }
    set value(v) {
      if (this.radios.length) this.radios.forEach((r) => r.checked = r.value === v);
      else this.items.forEach((i) => i.setAttribute("aria-pressed", (i.dataset.value ?? i.textContent.trim()) === v));
      this.sync();
    }
  });
  register("navbar", class extends Component {
    constructor(el, o) {
      super(el, o);
      const btn = $(".rt-navbar__toggle", el), links = $(".rt-navbar__links", el);
      if (links) follow(this, links, '.rt-navbar__link[aria-current="page"]');
      if (!btn || !links) return;
      links.id ||= uid("nav");
      btn.setAttribute("aria-controls", links.id);
      const set = (open2) => {
        el.toggleAttribute("data-open", open2);
        btn.setAttribute("aria-expanded", open2);
        this.emit(open2 ? "open" : "close");
      };
      btn.setAttribute("aria-expanded", "false");
      this.on(btn, "click", () => set(!el.hasAttribute("data-open")));
      this.on(links, "click", (e) => {
        if (e.target.closest("a")) set(false);
      });
      this.on(el, "keydown", (e) => {
        if (e.key === "Escape" && el.hasAttribute("data-open")) {
          set(false);
          btn.focus();
        }
      });
      this.on(document, "pointerdown", (e) => {
        if (el.hasAttribute("data-open") && !el.contains(e.target) && !e.target.closest?.(".rt-pop")) set(false);
      });
    }
  });
  register("sidebar", class extends Component {
    static defaults = { store: "", below: 0 };
    constructor(el, o) {
      super(el, o);
      const key = this.opts.store && `rt-sidebar:${this.opts.store}`;
      el.style.transition = "none";
      if (key) {
        try {
          if (localStorage.getItem(key) === "1") this.collapse(true, true);
        } catch {
        }
      }
      this.key = key;
      if (this.opts.below && el.parentElement) {
        const fit = () => {
          const narrow = el.parentElement.clientWidth < this.opts.below;
          if (narrow === !!this.narrow) return;
          this.narrow = narrow;
          if (narrow) {
            this.wide = !this.collapsed;
            if (this.wide) this.collapse(true, true);
          } else if (this.wide) this.collapse(false, true);
        };
        const ro = new ResizeObserver(fit);
        ro.observe(el.parentElement);
        this.own(() => ro.disconnect());
        fit();
      }
      void el.offsetWidth;
      el.style.transition = "";
      const nav = $(".rt-sidebar__nav", el);
      if (nav) follow(this, nav, '.rt-sidebar__item[aria-current="page"]');
      this.on(el, "click", (e) => {
        if (e.target.closest("[data-rt-collapse]")) this.collapse(!this.collapsed);
      });
      this.on(el, "click", (e) => {
        const s3 = e.target.closest("summary");
        if (s3 && this.collapsed) {
          e.preventDefault();
          this.collapse(false);
          s3.parentElement.open = true;
        }
      });
      this.sync();
    }
    get collapsed() {
      return this.el.hasAttribute("data-collapsed");
    }
    collapse(on2, silent) {
      this.el.toggleAttribute("data-collapsed", on2);
      this.sync();
      if (this.key && !silent) {
        try {
          localStorage.setItem(this.key, on2 ? "1" : "0");
        } catch {
        }
      }
      if (!silent) this.emit(on2 ? "collapse" : "expand");
    }
    sync() {
      const on2 = this.collapsed;
      $$(".rt-sidebar__item", this.el).forEach((i) => {
        const label = $(":scope > span:not([class])", i)?.textContent.trim();
        if (!label) return;
        if (on2) {
          i.dataset.rtTip = label;
          i.dataset.rtTipSide = "end";
          i.setAttribute("aria-label", label);
        } else if (i.dataset.rtTip === label) {
          delete i.dataset.rtTip;
          delete i.dataset.rtTipSide;
          i.removeAttribute("aria-label");
        }
      });
      $$("[data-rt-collapse]", this.el).forEach((b) => b.setAttribute("aria-expanded", !on2));
    }
  });
  register("app", class extends Component {
    constructor(el, o) {
      super(el, o);
      const side = $(".rt-sidebar", el);
      if (!side) return;
      const scrim = h("button.rt-app__scrim", { type: "button", tabindex: "-1", "aria-label": t("close") });
      $(".rt-app__in", el).append(scrim);
      this.own(() => scrim.remove());
      const burger = $$(".rt-app__burger", el);
      let back;
      const set = (open2) => {
        el.toggleAttribute("data-open", open2);
        burger.forEach((b) => b.setAttribute("aria-expanded", open2));
        if (open2) {
          back = document.activeElement;
          $("a, button", side)?.focus({ preventScroll: true });
        } else if (side.contains(document.activeElement)) back?.focus();
      };
      burger.forEach((b) => {
        b.setAttribute("aria-expanded", "false");
        this.on(b, "click", () => set(!el.hasAttribute("data-open")));
      });
      this.on(scrim, "click", () => set(false));
      this.on(side, "click", (e) => {
        if (e.target.closest("a") && el.hasAttribute("data-open")) set(false);
      });
      this.on(el, "keydown", (e) => {
        if (e.key === "Escape" && el.hasAttribute("data-open")) {
          e.stopPropagation();
          set(false);
        }
      });
    }
  });
  register("pagination", class extends Component {
    static defaults = { pages: 1, page: 1, siblings: 1, href: "", labels: true };
    constructor(el, o) {
      super(el, o);
      if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", t("pages"));
      this.on(el, "click", (e) => {
        const b = e.target.closest("[data-page]");
        if (!b || this.opts.href) return;
        e.preventDefault();
        this.go(+b.dataset.page, true);
      });
      this.list = h("ul");
      el.replaceChildren(this.list);
      this.render();
      follow(this, this.list, '[aria-current="page"]');
    }
    get page() {
      return this.opts.page;
    }
    set page(p) {
      this.opts.page = clamp(p, 1, Math.max(1, this.opts.pages));
      this.render();
    }
    update(o) {
      Object.assign(this.opts, o);
      this.opts.page = clamp(this.opts.page, 1, Math.max(1, this.opts.pages));
      this.render();
    }
    go(p, user) {
      const from = this.page;
      if (p === from) return;
      this.page = p;
      if (user) (this.el.querySelector("[aria-current]") || this.el).focus?.({ preventScroll: true });
      this.emit("change", { page: this.page, from });
    }
    static range(page, pages, sib) {
      const span = sib * 2 + 5;
      if (pages <= span) return Array.from({ length: pages }, (_, i) => i + 1);
      const l = Math.max(page - sib, 1), r = Math.min(page + sib, pages), left = l > 3, right = r < pages - 2, n2 = 3 + sib * 2;
      if (!left) return [...Array.from({ length: n2 }, (_, i) => i + 1), 0, pages];
      if (!right) return [1, 0, ...Array.from({ length: n2 }, (_, i) => pages - n2 + 1 + i)];
      return [1, 0, ...Array.from({ length: r - l + 1 }, (_, i) => l + i), -1, pages];
    }
    render() {
      const { page, pages, siblings, href, labels } = this.opts;
      const item = (p, kids, cls = "", label, off) => h(`${href && !off ? "a" : "button"}.rt-pages__item${cls}`, { ...href && !off ? { href: href.replace("{page}", p) } : { type: "button", disabled: !!off }, dataset: { page: p }, "aria-label": label, "aria-current": p === page && !cls ? "page" : null }, kids);
      this.list.replaceChildren(...[
        h("li", null, item(page - 1, [icon("caret-left"), labels && h("span", null, t("prev"))], ".rt-pages__item--nav", t("prev"), page <= 1)),
        this.constructor.range(page, pages, siblings).map((p) => h("li", null, p > 0 ? item(p, String(p), "", t("page", p)) : h("span.rt-pages__gap", { "aria-hidden": "true" }, "…"))),
        h("li", null, item(page + 1, [labels && h("span", null, t("next")), icon("caret-right")], ".rt-pages__item--nav", t("next"), page >= pages))
      ].flat());
    }
  });
  register("scrollspy", class extends Component {
    static defaults = { offset: 96, root: "" };
    constructor(el, o) {
      super(el, o);
      const root2 = this.opts.root ? $(this.opts.root) : null, box = root2 || document.documentElement;
      let frame2, pick2;
      const pairs = $$('a[href*="#"]', el).map((a) => [a, document.getElementById(decodeURIComponent(a.hash.slice(1).split("#").pop()))]).filter((p) => p[1]);
      const from = () => root2 ? root2.getBoundingClientRect().top : 0, end = () => box.scrollHeight - box.clientHeight;
      const sync2 = () => {
        const top = from();
        let cur = pairs[0];
        for (const p of pairs) if (p[1].getBoundingClientRect().top - top <= this.opts.offset) cur = p;
        if (box.scrollTop >= end() - 4) cur = pairs.at(-1);
        if (pick2 && Math.abs(box.scrollTop - pick2.at) < 6) cur = pick2.pair;
        if (cur === this.current) return;
        const first = !this.current;
        this.current = cur;
        pairs.forEach(([a]) => a === cur?.[0] ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"));
        el.toggleAttribute("data-end", cur === pairs.at(-1));
        if (!first && cur) this.emit("change", { link: cur[0], section: cur[1] });
      };
      this.on(el, "click", (e) => {
        const pair = pairs.find((p) => p[0] === e.target.closest("a"));
        if (!pair || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const gap = parseFloat(getComputedStyle(pair[1]).scrollMarginTop) + (root2 ? 0 : parseFloat(getComputedStyle(box).scrollPaddingTop) || 0) || 0;
        pick2 = { pair, at: clamp(box.scrollTop + pair[1].getBoundingClientRect().top - from() - gap, 0, end()) };
        if (root2) {
          e.preventDefault();
          root2.scrollTo({ top: pick2.at, behavior: reducedMotion() ? "instant" : "smooth" });
          sync2();
        }
      });
      this.on(root2 || window, "scroll", () => {
        cancelAnimationFrame(frame2);
        frame2 = raf(sync2);
      }, { passive: true });
      sync2();
      this.sync = sync2;
      if (el.classList.contains("rt-toc")) follow(this, el, "[aria-current]");
    }
  });

  // src/js/components/chart.js
  var NS = "http://www.w3.org/2000/svg";
  function s(tag, attrs, ...kids) {
    const [n2, ...cls] = tag.split("."), el = document.createElementNS(NS, n2);
    if (cls.length) el.setAttribute("class", cls.join(" "));
    for (const k in attrs) if (attrs[k] != null) {
      if (k === "style") el.style.cssText = attrs[k];
      else el.setAttribute(k, attrs[k]);
    }
    el.append(...kids.flat().filter((x) => x != null && x !== false));
    return el;
  }
  var pen;
  var textWidth = (str, font = "550 12px Gabarito, sans-serif") => {
    pen ||= document.createElement("canvas").getContext("2d");
    pen.font = font;
    return pen.measureText(str).width;
  };
  function niceTicks(lo, hi, n2 = 4) {
    if (lo === hi) hi = lo + 1;
    const raw = (hi - lo) / n2, mag = 10 ** Math.floor(Math.log10(raw)), st = [1, 2, 2.5, 5, 10].map((x) => x * mag).find((x) => x >= raw);
    const a = Math.floor(lo / st) * st, out = [];
    for (let v = a; v < hi + st * 0.999; v += st) out.push(+v.toFixed(10));
    return out;
  }
  function curve(p) {
    if (p.length < 3) return `M${p.map((q) => q.join()).join("L")}`;
    const n2 = p.length, dx = [], m = [], g = [];
    for (let i = 0; i < n2 - 1; i++) {
      dx[i] = p[i + 1][0] - p[i][0];
      m[i] = (p[i + 1][1] - p[i][1]) / dx[i];
    }
    g[0] = m[0];
    g[n2 - 1] = m[n2 - 2];
    for (let i = 1; i < n2 - 1; i++) g[i] = m[i - 1] * m[i] <= 0 ? 0 : 3 * (dx[i - 1] + dx[i]) / ((2 * dx[i] + dx[i - 1]) / m[i - 1] + (dx[i] + 2 * dx[i - 1]) / m[i]);
    let d = `M${p[0].join()}`;
    for (let i = 0; i < n2 - 1; i++) {
      const c = dx[i] / 3;
      d += `C${p[i][0] + c},${p[i][1] + g[i] * c} ${p[i + 1][0] - c},${p[i + 1][1] - g[i + 1] * c} ${p[i + 1].join()}`;
    }
    return d;
  }
  function stick(x, y, w, ht, end, c, i, lit2) {
    const g = s("g.c-bar", { style: `--c:${c};--i:${i}`, "data-i": i }, s("path", { d: bar2(x, y, w, ht, end) }), s("path", { d: bar2(x, y, w, ht, end), fill: `url(#${lit2})` })), flat2 = end === "right" || end === "left" || end === "";
    if (flat2 ? w > 34 && ht >= 11 : w >= 11 && ht > 26) {
      const n2 = Math.min(24, (flat2 ? w : ht) * 0.3), a = flat2 ? `M${x + 8},${y + 4.5}h${n2}m7,0h.01` : `M${x + 5},${y + 9}v${n2}m0,7v.01`;
      g.append(s("path.c-kilau", { d: a }));
    }
    return g;
  }
  var glow = (id) => s("defs", {}, s("linearGradient", { id, x1: 0, y1: 0, x2: 0, y2: 1 }, s("stop", { offset: 0.35, "stop-color": "#fff", "stop-opacity": 0 }), s("stop", { offset: 1, "stop-color": "#fff", "stop-opacity": 0.34 })));
  function bar2(x, y, w, ht, end) {
    const r = Math.min(6, w / 2, ht);
    if (ht <= 0) return "";
    if (end === "top") return `M${x},${y + ht}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + ht}Z`;
    if (end === "bottom") return `M${x},${y}V${y + ht - r}Q${x},${y + ht} ${x + r},${y + ht}H${x + w - r}Q${x + w},${y + ht} ${x + w},${y + ht - r}V${y}Z`;
    if (end === "right") {
      const q = Math.min(6, ht / 2, w);
      return `M${x},${y}H${x + w - q}Q${x + w},${y} ${x + w},${y + q}V${y + ht - q}Q${x + w},${y + ht} ${x + w - q},${y + ht}H${x}Z`;
    }
    if (end === "left") {
      const q = Math.min(6, ht / 2, w);
      return `M${x + w},${y}H${x + q}Q${x},${y} ${x},${y + q}V${y + ht - q}Q${x},${y + ht} ${x + q},${y + ht}H${x + w}Z`;
    }
    return `M${x},${y}h${w}v${ht}h${-w}Z`;
  }
  var num = (cell) => {
    if (cell.dataset.v !== void 0) return +cell.dataset.v;
    const v = Number(cell.textContent.trim());
    return Number.isNaN(v) ? null : v;
  };
  register("chart", class extends Component {
    static defaults = { type: "line", format: "number", tick: "", unit: "", ref: "", refLabel: "", curve: "smooth", label: "last", legend: true, table: true, animate: true, min: "", max: "", center: "", title: "", labels: null, series: null };
    constructor(el, o) {
      super(el, o);
      const p = this.opts;
      this.fmt = formatter(p.format, p.unit);
      this.src = $("table", el);
      this.off = /* @__PURE__ */ new Set();
      this.read();
      el.classList.add("rt-chart");
      el.dataset.type = p.type;
      const name = this.name = p.title || el.getAttribute("aria-label") || $("figcaption", el)?.textContent.trim() || $("caption", el)?.textContent.trim() || "";
      this.svg = s("svg", { "aria-hidden": "true" });
      this.tip = h("div.rt-chart__tip", { "aria-hidden": "true" });
      this.say = h("span.rt-sr", { "aria-live": "polite" });
      this.plot = h("div.rt-chart__plot", { tabindex: "0", role: "img", "aria-label": `${name || "Chart"}. ${this.summary()}` }, this.svg, this.tip);
      this.top = h("div.rt-chart__top");
      const spark = p.type === "spark";
      if (spark) el.classList.add("rt-chart--spark");
      if (this.src) {
        this.src.classList.add(...spark ? ["rt-sr"] : ["rt-table", "rt-table--compact"]);
        if (!spark) this.src.hidden = true;
      }
      el.append(...[!spark && this.top, this.plot, this.say, this.src].filter(Boolean));
      this.own(() => {
        this.top.remove();
        this.plot.remove();
        this.say.remove();
        if (this.src) this.src.hidden = false;
      });
      if (!spark) this.header();
      if (p.animate) el.classList.add("rt-chart--draw");
      setTimeout(() => el.classList.remove("rt-chart--draw"), 1800);
      this.on(this.plot, "pointermove", (e) => {
        const r = this.plot.getBoundingClientRect();
        this.at(this.hit?.(e.clientX - r.left, e.clientY - r.top));
      });
      this.on(this.plot, "pointerleave blur", () => this.at(null));
      this.on(this.plot, "keydown", (e) => {
        const f = this.rtl ? -1 : 1, row = this.opts.type === "heat" ? this.series.length : 1, d = { ArrowRight: f, ArrowDown: row, ArrowLeft: -f, ArrowUp: -row }[e.key], n2 = this.count;
        if (e.key === "Escape") return this.at(null);
        const go = this.idx + d, i = d ? this.idx == null ? d > 0 ? 0 : n2 - 1 : go >= 0 && go < n2 ? go : this.idx : e.key === "Home" ? 0 : e.key === "End" ? n2 - 1 : null;
        if (i === null) return;
        e.preventDefault();
        this.at(i);
        this.say.textContent = [...this.tip.children].map((c) => c.textContent).join(", ");
      });
      const ro = new ResizeObserver(() => this.draw());
      ro.observe(this.plot);
      this.own(() => ro.disconnect());
      document.fonts?.ready.then(() => el.isConnected && this.draw());
    }
    read() {
      const p = this.opts, multi = (i, n2) => n2 === 1 ? "var(--rt-accent-mark)" : `var(--rt-s${i % 8 + 1})`;
      if (p.series) {
        this.labels = p.labels;
        this.series = p.series.map((x, i) => ({ color: multi(i, p.series.length), ...x }));
        return;
      }
      if (!this.src) {
        this.labels = [];
        this.series = [];
        return;
      }
      const heads = [...this.src.tHead.rows[0].cells].slice(1), rows = [...this.src.tBodies[0].rows];
      this.labels = rows.map((r) => r.cells[0].textContent.trim());
      this.series = heads.map((th, i) => ({ name: th.textContent.trim(), color: th.dataset.color || multi(i, heads.length), data: rows.map((r) => num(r.cells[i + 1])) }));
      rows.forEach((r) => [...r.cells].slice(1).forEach((c) => {
        const v = num(c);
        c.classList.add("is-num");
        if (v !== null) {
          c.dataset.v = v;
          c.textContent = this.fmt(v);
        }
      }));
      heads.forEach((th) => th.classList.add("is-num"));
    }
    /** Ganti data tanpa memuat ulang: chart.update({ labels, series }) */
    update({ labels = this.labels, series }) {
      this.labels = labels;
      if (series) {
        const old = new Map(this.series.map((x) => [x.name, x.color]));
        this.series = series.map((x, i) => ({ color: old.get(x.name) || (series.length === 1 ? "var(--rt-accent-mark)" : `var(--rt-s${i % 8 + 1})`), ...x }));
      }
      if (this.src?.tHead && series) {
        const row = this.src.tHead.rows[0];
        row.replaceChildren(row.cells[0], ...this.series.map((x) => h("th.is-num", { scope: "col" }, x.name)));
      }
      if (this.src) {
        this.src.tBodies[0].replaceChildren(...labels.map((l, i) => h("tr", null, h("th", { scope: "row" }, l), this.series.map((x) => h("td.is-num", { dataset: { v: x.data[i] } }, this.fmt(x.data[i]))))));
      }
      this.plot.setAttribute("aria-label", `${this.name || "Chart"}. ${this.summary()}`);
      if (this.opts.type !== "spark") this.header();
      this.at(null);
      this.draw();
    }
    summary() {
      const x = this.series[0];
      if (!x) return "";
      const v = x.data.filter((n2) => n2 != null), hi = Math.max(...v), lo = Math.min(...v);
      return `${this.labels[0]} – ${this.labels.at(-1)}. Max ${this.fmt(hi)} (${this.labels[x.data.indexOf(hi)]}), min ${this.fmt(lo)} (${this.labels[x.data.indexOf(lo)]}).`;
    }
    get live() {
      return this.series.filter((x) => !this.off.has(x.name));
    }
    header() {
      const p = this.opts, parts2 = [];
      const donut = p.type === "donut";
      if (p.legend && donut) parts2.push(h("div.rt-chart__legend", null, this.labels.map((l, i) => h("span.rt-chart__key", { style: { "--c": `var(--rt-s${i + 1})` } }, l))));
      else if (p.type === "heat") parts2.push(h("div.rt-chart__legend.rt-row", { style: { "--gap": "3px", "margin-inline-start": "0" } }, h("small.rt-tiny.rt-faint", null, this.fmt(this.span()[0])), [0.12, 0.34, 0.56, 0.78, 1].map((k) => h("i", { style: { "inline-size": "14px", "block-size": "10px", "border-radius": "3px", background: this.heat(k) } })), h("small.rt-tiny.rt-faint", null, this.fmt(this.span()[1]))));
      else if (p.legend && this.series.length > 1) parts2.push(h("div.rt-chart__legend", null, this.series.map((x) => h("button.rt-chart__key", { type: "button", "aria-pressed": String(!this.off.has(x.name)), style: { "--c": x.color }, onClick: (e) => {
        if (this.off.has(x.name)) this.off.delete(x.name);
        else if (this.live.length > 1) this.off.add(x.name);
        e.currentTarget.setAttribute("aria-pressed", !this.off.has(x.name));
        this.draw();
      } }, x.name))));
      if (p.table && this.src) parts2.push(h("button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--xs", { type: "button", "aria-label": t("table"), "aria-pressed": String(!this.src.hidden), dataset: { rtTip: t("table") }, onClick: (e) => {
        const show = this.src.hidden, b = e.currentTarget;
        this.src.hidden = !show;
        this.plot.hidden = show;
        b.setAttribute("aria-pressed", show);
        b.dataset.rtTip = t(show ? "chart" : "table");
        if (!show) this.draw();
      } }, icon("table")));
      this.top.replaceChildren(...parts2);
      this.top.hidden = !parts2.length;
    }
    span() {
      const v = this.series.flatMap((x) => x.data).filter((n2) => n2 != null);
      return [Math.min(...v), Math.max(...v)];
    }
    heat(k) {
      return `color-mix(in oklab, var(--rt-accent-mark) ${Math.round(10 + k * 90)}%, var(--rt-surface))`;
    }
    draw() {
      const w = this.plot.clientWidth, ht = this.plot.clientHeight;
      if (!w || !ht || !this.labels.length) return;
      this.w = w;
      this.ht = ht;
      this.rtl = isRTL(this.el);
      this.svg.setAttribute("viewBox", `0 0 ${w} ${ht}`);
      const k = this.opts.type;
      this.lit ||= uid("lit");
      this.svg.replaceChildren(glow(this.lit), ...k === "donut" ? this.donut() : k === "hbar" ? this.hbar() : k === "heat" ? this.heatmap() : k === "spark" ? this.spark() : this.cartesian());
      this.idx = null;
      delete this.svg.dataset.on;
    }
    scale() {
      const k = this.opts.type, L = this.live, stacked = k === "stacked";
      const col = this.labels.map((_, i) => L.map((x) => x.data[i] ?? 0));
      let hi = Math.max(...stacked ? col.map((c) => c.filter((v) => v > 0).reduce((a, b) => a + b, 0)) : L.flatMap((x) => x.data.filter((v) => v != null))), lo = Math.min(...L.flatMap((x) => x.data.filter((v) => v != null)));
      if (this.opts.ref !== "") {
        hi = Math.max(hi, +this.opts.ref);
        lo = Math.min(lo, +this.opts.ref);
      }
      if (k !== "line" || lo > 0) lo = k === "line" && lo / hi > 0.6 ? lo - (hi - lo) * 0.35 : Math.min(0, lo);
      if (this.opts.min !== "") lo = +this.opts.min;
      if (this.opts.max !== "") hi = +this.opts.max;
      return niceTicks(lo, hi, this.ht > 180 ? 4 : 3);
    }
    tickFmt(ticks) {
      if (this.opts.tick) return formatter(this.opts.tick, this.opts.unit);
      const m = Math.max(...ticks.map(Math.abs));
      const pc = this.opts.format === "percent";
      return pc ? this.fmt : m >= 1e4 ? (v) => fmtNumber(v, { notation: "compact", maximumFractionDigits: 1 }) + this.opts.unit : (v) => fmtNumber(v, { maximumFractionDigits: 2 }) + this.opts.unit;
    }
    cartesian() {
      const { w, ht, labels, opts } = this, L = this.live, k = opts.type, bars = k === "bar" || k === "stacked", out = [];
      const ticks = this.scale(), tf = this.tickFmt(ticks), lo = ticks[0], hi = ticks.at(-1);
      const left = Math.ceil(Math.max(...ticks.map((v) => textWidth(tf(v))))) + 12, top = 14, bottom = 26;
      let right = bars ? 2 : 10;
      const y = (v) => top + (1 - (v - lo) / (hi - lo)) * (ht - top - bottom);
      let ends = null;
      if (k === "line" && L.length > 1 && L.length <= 4 && w > 460) {
        const e = L.map((x) => ({ x, y: y(x.data.at(-1)) })).sort((a, b) => a.y - b.y);
        if (e.every((q, i) => !i || q.y - e[i - 1].y > 15)) {
          ends = e;
          right = Math.max(...L.map((x) => textWidth(x.name))) + 18;
        }
      }
      const x0 = this.rtl ? right : left, iw = w - left - right, n2 = labels.length, band = iw / n2;
      const X = (i) => {
        const p = bars ? band * (i + 0.5) : n2 === 1 ? iw / 2 : iw * i / (n2 - 1);
        return x0 + (this.rtl ? iw - p : p);
      };
      for (const v of ticks) {
        out.push(s(v === 0 || v === lo && lo > 0 ? "line.c-base" : "line.c-grid", { x1: x0, x2: x0 + iw, y1: Math.round(y(v)), y2: Math.round(y(v)) }), s("text", { x: this.rtl ? w - left + 10 : left - 10, y: y(v) + 3.5, "text-anchor": "end" }, tf(v)));
      }
      const lw = Math.max(...labels.map((l) => textWidth(l))) + 14, every = Math.max(1, Math.ceil(lw / (bars ? band : iw / Math.max(1, n2 - 1))));
      labels.forEach((l, i) => {
        if (i % every && !(i === n2 - 1 && i % every > every / 2)) return;
        const cx = X(i), half = textWidth(l) / 2;
        out.push(s("text", { x: clamp(cx, half, w - half), y: ht - 6, "text-anchor": "middle" }, l));
      });
      const cross = s("line.c-cross", { y1: top, y2: ht - bottom });
      if (bars) {
        const g = L.length, gap = 2, bw = Math.floor(clamp(k === "stacked" ? band * 0.62 : (band * 0.72 - gap * (g - 1)) / g, 2, 24));
        labels.forEach((_, i) => {
          const grp = [];
          if (k === "stacked") {
            let acc = 0;
            const vis = L.filter((x) => x.data[i] > 0);
            vis.forEach((x, j) => {
              const v = x.data[i], y1 = y(acc + v), y0 = y(acc);
              grp.push(stick(X(i) - bw / 2, y1, bw, y0 - y1 - (j ? gap : 0), j === vis.length - 1 ? "top" : "mid", x.color, i, this.lit));
              acc += v;
            });
          } else {
            const tw = bw * g + gap * (g - 1);
            L.forEach((x, j) => {
              const v = x.data[i];
              if (v == null) return;
              const a = y(Math.max(0, v)), b = y(Math.min(0, v));
              grp.push(stick(X(i) - tw / 2 + (this.rtl ? g - 1 - j : j) * (bw + gap), a, bw, b - a, v >= 0 ? "top" : "bottom", x.color, i, this.lit));
            });
          }
          out.push(...grp);
        });
        if (g === 1 && opts.label === "max") {
          const d = L[0].data, i = d.indexOf(Math.max(...d));
          out.push(s("text.c-label", { x: X(i), y: y(d[i]) - 6, "text-anchor": "middle" }, this.fmt(d[i])));
        }
        this.hit = (px2, py2) => px2 < x0 || px2 > x0 + iw || py2 < 0 ? null : clamp(Math.floor((this.rtl ? x0 + iw - px2 : px2 - x0) / band), 0, n2 - 1);
        this.mark = (i) => this.svg.querySelectorAll(".c-bar").forEach((b) => b.classList.toggle("is-on", +b.dataset.i === i));
      } else {
        const pts = (x) => x.data.map((v, i) => [X(i), y(v ?? 0)]), line = opts.curve === "smooth" ? curve : (p) => `M${p.map((q) => q.join()).join("L")}`;
        if (k === "area") L.forEach((x) => x.fill !== false && out.push(s("path.c-area", { d: `${line(pts(x))}L${X(n2 - 1)},${y(Math.max(lo, 0))}L${X(0)},${y(Math.max(lo, 0))}Z`, style: `--c:${x.color}` })));
        out.push(cross);
        L.forEach((x) => out.push(s("path.c-line", { d: line(pts(x)), pathLength: 1, style: `--c:${x.color}` })));
        if (ends) for (const q of ends) out.push(s("circle.c-dot", { cx: X(n2 - 1), cy: q.y, r: 4, style: `--c:${q.x.color}` }), s("text.c-reflabel", { x: X(n2 - 1) + (this.rtl ? -10 : 10), y: q.y + 3.5, "text-anchor": "start" }, q.x.name));
        else if (L.length === 1 && opts.label !== "none") {
          const d = L[0].data, i = opts.label === "max" ? d.indexOf(Math.max(...d)) : n2 - 1, txt = this.fmt(d[i]), half = textWidth(txt, "600 11.5px Gabarito, sans-serif") / 2;
          out.push(s("circle.c-dot", { cx: X(i), cy: y(d[i]), r: 4, style: `--c:${L[0].color}` }), s("text.c-label", { x: clamp(X(i), half + 2, w - half - 2), y: Math.max(11, y(d[i]) - 11), "text-anchor": "middle" }, txt));
        }
        const dots = L.map((x) => s("circle.c-dot.c-hover", { r: 4.5, style: `--c:${x.color}` }));
        out.push(...dots);
        this.hit = (px2) => px2 < x0 - 14 || px2 > x0 + iw + 14 ? null : clamp(Math.round((this.rtl ? x0 + iw - px2 : px2 - x0) / iw * (n2 - 1)), 0, n2 - 1);
        this.mark = (i) => {
          if (i == null) return;
          cross.setAttribute("x1", Math.round(X(i)));
          cross.setAttribute("x2", Math.round(X(i)));
          L.forEach((x, j) => {
            dots[j].setAttribute("cx", X(i));
            dots[j].setAttribute("cy", y(x.data[i] ?? 0));
          });
        };
      }
      if (opts.ref !== "") {
        const ry = y(+opts.ref), txt = [opts.refLabel, this.fmt(+opts.ref)].filter(Boolean).join(" ");
        out.push(s("line.c-ref", { x1: x0, x2: x0 + iw, y1: ry, y2: ry }), s("text.c-reflabel", { x: this.rtl ? x0 + iw - 2 : x0 + 2, y: ry - 6, "text-anchor": "start" }, txt));
      }
      this.count = n2;
      this.where = (i) => [X(i), Math.min(...L.map((x) => y(x.data[i] ?? 0)))];
      this.info = (i) => ({ title: labels[i], rows: [...L].map((x) => [x.color, x.name, x.data[i]]), total: k === "stacked" });
      return out;
    }
    hbar() {
      const { w, ht, labels } = this, x = this.live[0], n2 = labels.length, hi = Math.max(...x.data, 1), out = [];
      const lw = Math.min(w * 0.36, Math.max(...labels.map((l) => textWidth(l, "12px Gabarito, sans-serif"))) + 14), vw = Math.max(...x.data.map((v) => textWidth(this.fmt(v), "600 11.5px Gabarito, sans-serif"))) + 10, iw = w - lw - vw, band = ht / n2, bh = Math.min(20, band * 0.62);
      labels.forEach((l, i) => {
        const cy = band * (i + 0.5), bw = Math.max(2, x.data[i] / hi * iw), bx = this.rtl ? w - lw - bw : lw;
        const name = s("text", { x: this.rtl ? w : 0, y: cy + 4, "text-anchor": "start", style: "font-size:12px;fill:var(--rt-ink-2)" }, l);
        out.push(name, stick(bx, cy - bh / 2, bw, bh, this.rtl ? "left" : "right", x.color, i, this.lit), s("text.c-label", { x: this.rtl ? bx - 8 : bx + bw + 8, y: cy + 4, "text-anchor": "start" }, this.fmt(x.data[i])));
      });
      out.push(s("line.c-base", { x1: this.rtl ? w - lw : lw, x2: this.rtl ? w - lw : lw, y1: 0, y2: ht }));
      this.count = n2;
      this.hit = (px2, py2) => py2 < 0 || py2 > ht ? null : clamp(Math.floor(py2 / band), 0, n2 - 1);
      this.mark = (i) => this.svg.querySelectorAll(".c-bar").forEach((b) => b.classList.toggle("is-on", +b.dataset.i === i));
      const sum = x.data.reduce((a, b) => a + b, 0);
      this.where = (i) => {
        const q = lw + x.data[i] / hi * iw * 0.6;
        return [this.rtl ? w - q : q, band * (i + 0.5) - bh / 2];
      };
      this.info = (i) => ({ title: labels[i], rows: [[x.color, x.name, x.data[i]]], note: fmtNumber(x.data[i] / (sum || 1), { style: "percent", maximumFractionDigits: 1 }) });
      return out;
    }
    donut() {
      const { w, ht, labels } = this, d = this.series[0].data.map((v) => Math.max(0, v || 0)), sum = d.reduce((a, b) => a + b, 0), all2 = sum || 1, R = Math.min(w, ht) / 2 - 4, th = Math.max(12, R * 0.27), r = R - th / 2, C = 2 * Math.PI * r, gap = 3, out = [];
      let acc = 0;
      const mids = [];
      d.forEach((v, i) => {
        const len = v / all2 * C;
        out.push(s("circle.c-arc", { cx: w / 2, cy: ht / 2, r, "stroke-width": th, "stroke-dasharray": `${Math.max(0, len - gap)} ${C}`, "stroke-dashoffset": -acc - gap / 2, transform: `rotate(-90 ${w / 2} ${ht / 2})`, style: `--c:var(--rt-s${i + 1})`, "data-i": i }));
        mids.push((acc + len / 2) / C * 2 * Math.PI);
        acc += len;
      });
      const on2 = (q2, a) => `${(w / 2 + q2 * Math.cos(a)).toFixed(1)},${(ht / 2 + q2 * Math.sin(a)).toFixed(1)}`, q = r + th * 0.2;
      if (sum) out.push(s("path.c-kilau", { d: `M${on2(q, -2.66)}A${q},${q} 0 0 1 ${on2(q, -2.2)}M${on2(q, -2.06)}A${q},${q} 0 0 1 ${on2(q, -2.05)}`, style: `stroke-width:${(th * 0.15).toFixed(1)}` }));
      this.center ||= this.plot.appendChild(h("div.rt-chart__center"));
      const put2 = (i) => this.center.replaceChildren(h("b", null, i == null ? this.fmt(sum) : fmtNumber(d[i] / all2, { style: "percent", maximumFractionDigits: 1 })), h("small", null, i == null ? this.opts.center || t("total") : labels[i]));
      put2(null);
      this.count = d.length;
      this.hit = (px2, py2) => {
        const x = px2 - w / 2, y = py2 - ht / 2, q2 = Math.hypot(x, y);
        if (q2 > R + 6 || q2 < R - th - 8) return null;
        const a = (Math.atan2(y, x) + Math.PI / 2 + 2 * Math.PI) % (2 * Math.PI);
        let c = 0;
        return d.findIndex((v) => (c += v / all2 * 2 * Math.PI) >= a);
      };
      this.mark = (i) => {
        this.svg.querySelectorAll(".c-arc").forEach((b) => b.classList.toggle("is-on", +b.dataset.i === i));
        put2(i);
      };
      this.where = (i) => [w / 2 + Math.sin(mids[i]) * R, ht / 2 - Math.cos(mids[i]) * R];
      this.info = (i) => ({ title: labels[i], rows: [[`var(--rt-s${i + 1})`, this.series[0].name, d[i]]] });
      return out;
    }
    heatmap() {
      const { w, ht, labels } = this, cols = this.series, rows = labels.length, lw = Math.max(...labels.map((l) => textWidth(l))) + 10, top = 18, cw = (w - lw) / cols.length, ch = (ht - top) / rows, [lo, hi] = this.span(), out = [], every = Math.ceil((Math.max(...cols.map((c) => textWidth(c.name))) + 6) / cw);
      const X = (j) => this.rtl ? w - lw - (j + 1) * cw : lw + j * cw;
      labels.forEach((l, i) => out.push(s("text", { x: this.rtl ? w : 0, y: top + ch * (i + 0.5) + 4 }, l)));
      cols.forEach((c, j) => {
        if (j % every === 0) out.push(s("text", { x: X(j) + cw / 2, y: 10, "text-anchor": "middle" }, c.name));
        labels.forEach((_, i) => out.push(s("rect.c-cell", { x: X(j) + 1, y: top + i * ch + 1, width: Math.max(1, cw - 2), height: Math.max(1, ch - 2), rx: Math.min(4, cw / 4), style: `fill:${this.heat((c.data[i] - lo) / (hi - lo || 1))}`, "data-i": i * cols.length + j })));
      });
      this.count = rows * cols.length;
      this.hit = (px2, py2) => {
        const j = Math.floor((this.rtl ? w - lw - px2 : px2 - lw) / cw), i = Math.floor((py2 - top) / ch);
        return j < 0 || i < 0 || j >= cols.length || i >= rows ? null : i * cols.length + j;
      };
      this.mark = (n2) => this.svg.querySelectorAll(".c-cell").forEach((b) => b.classList.toggle("is-on", +b.dataset.i === n2));
      this.where = (n2) => [X(n2 % cols.length) + cw / 2, top + Math.floor(n2 / cols.length) * ch];
      this.info = (n2) => {
        const i = Math.floor(n2 / cols.length), c = cols[n2 % cols.length];
        return { title: `${labels[i]}, ${c.name}`, rows: [["var(--rt-accent-mark)", "", c.data[i]]] };
      };
      return out;
    }
    spark() {
      const { w, ht, labels } = this, x = this.series[0], lo = Math.min(...x.data), hi = Math.max(...x.data), n2 = labels.length, bleed = this.opts.label === "none" || this.el.classList.contains("rt-stat__chart"), pad = bleed ? 0 : 6, iw = w - pad * 2, X = (i) => {
        const p2 = pad + i / (n2 - 1) * iw;
        return this.rtl ? w - p2 : p2;
      }, Y = (v) => 7 + (1 - (v - lo) / (hi - lo || 1)) * (ht - 17), p = x.data.map((v, i) => [X(i), Y(v)]), d = curve(p);
      const dot = s("circle.c-dot.c-hover", { r: 4, style: `--c:${x.color}` }), cross = s("line.c-cross", { y1: 0, y2: ht });
      this.count = n2;
      this.hit = (px2) => clamp(Math.round(((this.rtl ? w - px2 : px2) - pad) / iw * (n2 - 1)), 0, n2 - 1);
      this.mark = (i) => {
        if (i == null) return;
        dot.setAttribute("cx", p[i][0]);
        dot.setAttribute("cy", p[i][1]);
        cross.setAttribute("x1", p[i][0]);
        cross.setAttribute("x2", p[i][0]);
      };
      this.where = (i) => p[i];
      this.info = (i) => ({ title: labels[i], rows: [[x.color, x.name, x.data[i]]] });
      return [s("path.c-area", { d: `${d}L${p.at(-1)[0]},${ht}L${p[0][0]},${ht}Z`, style: `--c:${x.color}` }), cross, s("path.c-line", { d, pathLength: 1, style: `--c:${x.color}` }), bleed ? "" : s("circle.c-dot", { cx: p.at(-1)[0], cy: p.at(-1)[1], r: 4, style: `--c:${x.color}` }), dot];
    }
    at(i) {
      if (i === this.idx || i == null && this.idx == null) return;
      this.idx = i ?? null;
      this.svg.toggleAttribute("data-on", i != null);
      this.mark?.(i ?? null);
      if (i == null) return void delete this.tip.dataset.show;
      const { title, rows, total, note } = this.info(i);
      this.tip.replaceChildren(h("p", null, title), ...rows.map(([c, name, v]) => h("div", { style: { "--c": c } }, h("i"), h("span", null, name), h("b", null, v == null ? "–" : this.fmt(v)))), ...total && rows.length > 1 ? [h("div", null, h("span"), h("span", null, t("total")), h("b", null, this.fmt(rows.reduce((a, r) => a + (r[2] || 0), 0))))] : [], ...note ? [h("div", null, h("span"), h("span", null, note))] : []);
      const [x, y] = this.where(i), tw = this.tip.offsetWidth, th = this.tip.offsetHeight;
      const side = x + 14 + tw <= this.w + 8 ? x + 14 : x - 14 - tw;
      this.tip.style.setProperty("--x", `${Math.round(clamp(side, -8, this.w - tw + 8))}px`);
      this.tip.style.setProperty("--y", `${Math.round(clamp(y - th / 2, -10, this.ht - th))}px`);
      this.tip.dataset.show = "";
      this.emit("point", { index: i, label: title, values: rows.map((r) => r[2]) });
    }
  });

  // src/js/components/table.js
  register("table", class extends Component {
    constructor(el, o) {
      super(el, o);
      this.heads = $$("thead th[data-sort]", el);
      for (const th of this.heads) {
        if (!th.querySelector(".rt-table__sort")) {
          const b = h("button.rt-table__sort", { type: "button" });
          b.append(...th.childNodes);
          th.append(b);
        }
        if (!th.hasAttribute("aria-sort")) th.setAttribute("aria-sort", "none");
        this.on(th.firstElementChild, "click", () => this.sort(th));
      }
      const first = this.heads.find((x) => x.getAttribute("aria-sort") !== "none");
      if (first) this.sort(first, first.getAttribute("aria-sort"));
    }
    sort(th, dir = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending") {
      const col = th.cellIndex, kind = th.dataset.sort, sign = dir === "ascending" ? 1 : -1;
      const raw = (r) => r.cells[col].dataset.v ?? r.cells[col].textContent.trim();
      const val = kind === "number" ? (r) => +raw(r).replace?.(/[^\d.-]/g, "") : kind === "date" ? (r) => Date.parse(raw(r)) || 0 : raw;
      for (const body of this.el.tBodies) {
        const rows = [...body.rows].map((r) => [val(r), r]);
        rows.sort((a, b) => sign * (kind === "number" || kind === "date" ? a[0] - b[0] : compare(a[0], b[0])));
        body.append(...rows.map((r) => r[1]));
      }
      this.heads.forEach((x) => x.setAttribute("aria-sort", x === th ? dir : "none"));
      this.emit("sort", { column: col, direction: dir });
    }
  });

  // src/js/components/command.js
  var extra = (q, x) => {
    const hay = ` ${x.keywords || ""} ${x.note || ""}`.toLowerCase(), w = q.toLowerCase().split(/\s+/);
    return w.every((k) => hay.includes(k)) ? w.every((k) => hay.includes(` ${k}`)) ? 70 : 35 : 0;
  };
  var flat = (list, group = "") => (list || []).flatMap((x) => x.items && x.group !== void 0 ? flat(x.items, x.group) : [{ group, ...x }]);
  register("command", class extends Component {
    static defaults = { hotkey: "mod+k", placeholder: "", items: null, source: null, foot: true, limit: 60 };
    constructor(el, o) {
      super(el, o);
      const json = $('script[type="application/json"]', el), id = uid("cmd");
      this.root = flat(this.opts.items || (json ? JSON.parse(json.textContent) : []));
      this.path = [];
      el.classList.add("rt-command");
      if (!el.hasAttribute("aria-label")) el.setAttribute("aria-label", t("search"));
      this.crumbs = h("span.rt-row", { style: { "--gap": "4px" } });
      this.input = h("input", { type: "text", role: "combobox", autofocus: true, autocomplete: "off", autocapitalize: "off", spellcheck: "false", "aria-expanded": "true", "aria-autocomplete": "list", "aria-controls": `${id}-list`, "aria-label": t("search"), placeholder: this.opts.placeholder || t("search") });
      this.list = h("div.rt-command__list", { role: "listbox", id: `${id}-list`, "aria-label": t("search") });
      const key = (k, label) => h("span", null, k.map((x) => h("kbd.rt-kbd", null, x)), label);
      this.foot = this.opts.foot && h("div.rt-command__foot", { "aria-hidden": "true" }, key(["↑", "↓"], t("cmdMove")), key(["↵"], t("cmdSelect")), key(["Esc"], t("cmdClose")));
      el.replaceChildren(...[h("div.rt-command__search", null, icon("magnifying-glass"), this.crumbs, this.input), this.list, this.foot].filter(Boolean));
      if (json) el.append(json);
      this.query = debounce(() => this.fetch(), 180);
      this.on(this.input, "input", () => {
        this.render();
        if (this.opts.source) this.query();
      });
      this.on(this.input, "keydown", (e) => this.keys(e));
      this.on(this.list, "pointermove", (e) => {
        const x = e.target.closest(".rt-command__item");
        if (x) this.activate(x, false);
      });
      this.on(this.list, "click", (e) => {
        const x = e.target.closest(".rt-command__item");
        if (x) {
          if (x.tagName === "A" && (e.ctrlKey || e.metaKey)) return;
          e.preventDefault();
          this.run(x.rtItem);
        }
      });
      this.on(el, "rt:open", (e) => {
        if (e.target === el) this.reset();
      });
      this.on(el, "cancel", (e) => {
        if (this.path.length) {
          e.preventDefault();
          this.back();
        } else if (this.input.value) {
          e.preventDefault();
          this.input.value = "";
          this.render();
        }
      });
      if (this.opts.hotkey && this.opts.hotkey !== "false") this.own(hotkey(this.opts.hotkey, () => el.open ? close(el) : open(el)));
      this.render();
    }
    get level() {
      return this.path.length ? this.path.at(-1).items : this.root;
    }
    set items(list) {
      this.root = flat(list);
      if (this.el.open) this.render();
    }
    reset() {
      this.path = [];
      this.remote = null;
      this.input.value = "";
      this.render();
      this.list.scrollTop = 0;
    }
    back() {
      this.path.pop();
      this.input.value = "";
      this.render();
    }
    async fetch() {
      const q = this.input.value, mark = this.mark = {};
      this.list.setAttribute("aria-busy", "true");
      try {
        const res = await this.opts.source(q, this.path.at(-1));
        if (mark === this.mark) {
          this.remote = flat(res);
          this.render();
        }
      } finally {
        if (mark === this.mark) this.list.removeAttribute("aria-busy");
      }
    }
    render() {
      const q = this.input.value.trim(), all2 = [...this.level, ...this.remote || []], groups = /* @__PURE__ */ new Map();
      for (const x of all2) {
        if (x.hidden && !q) continue;
        const m = fuzzy(q, x.text), k = q ? Math.max(m.score, extra(q, x)) : 1;
        if (q && k < 1) continue;
        if (!groups.has(x.group)) groups.set(x.group, []);
        groups.get(x.group).push({ x, k, hits: q ? m.hits : null });
      }
      let sets = [...groups];
      if (q) {
        sets.forEach((g) => g[1].sort((a, b) => b.k - a.k));
        sets.sort((a, b) => b[1][0].k - a[1][0].k);
      }
      let left = this.opts.limit;
      const out = sets.map(([name, rows]) => {
        const gid = uid("cg"), cut = rows.slice(0, left);
        left -= cut.length;
        return cut.length ? h("div", { role: "group", "aria-labelledby": name ? gid : null }, name && h("div.rt-command__group", { id: gid }, name), cut.map((r) => this.item(r))) : null;
      }).filter(Boolean);
      const found = out.length > 0;
      this.list.setAttribute("role", found ? "listbox" : "group");
      this.input.setAttribute("aria-expanded", String(found));
      this.input.removeAttribute("aria-activedescendant");
      if (!found && q) announce(t("cmdNone", q));
      if (!found) out.push(h("div.rt-command__none", null, h("i.rt-face", { "data-rt": "face", "data-mood": "mikir", "data-shape": "awan" }), h("b", null, t("cmdNone", q)), t("cmdHint")));
      this.list.replaceChildren(...out);
      this.crumbs.replaceChildren(...this.path.map((p) => h("button.rt-command__crumb", { type: "button", tabindex: "-1", "aria-label": `${t("back")}: ${p.text}`, onClick: () => {
        this.back();
        this.input.focus();
      } }, p.text)));
      this.crumbs.hidden = !this.path.length;
      this.input.placeholder = this.path.at(-1)?.placeholder || this.opts.placeholder || t("search");
      this.active = null;
      this.activate(step(this.rows, null, 1));
    }
    item({ x, hits }) {
      const el = h(
        `${x.href ? "a" : "div"}.rt-command__item${x.tone ? `.rt-tone-${x.tone}` : ""}`,
        { role: "option", id: uid("ci"), tabindex: "-1", href: x.href || null, "aria-selected": "false" },
        x.icon ? icon(x.icon) : null,
        h("span.rt-command__text", null, highlight(x.text, hits), x.note && h("small", null, x.note)),
        x.keys && h("span.rt-keys", null, x.keys.split(/\s+/).map((k) => h("kbd.rt-kbd", null, keyLabel(k)))),
        x.items && icon("caret-right")
      );
      el.rtItem = x;
      return el;
    }
    get rows() {
      return [...this.list.querySelectorAll(".rt-command__item")];
    }
    activate(x, scroll = true) {
      if (x === this.active) return;
      this.active?.setAttribute("aria-selected", "false");
      this.active = x;
      if (!x) return this.input.removeAttribute("aria-activedescendant");
      x.setAttribute("aria-selected", "true");
      this.input.setAttribute("aria-activedescendant", x.id);
      if (scroll) {
        if (x === this.rows[0]) this.list.scrollTop = 0;
        else x.scrollIntoView({ block: "nearest" });
      }
      this.emit("highlight", { item: x.rtItem });
    }
    keys(e) {
      const go = (x) => {
        e.preventDefault();
        this.activate(x);
      };
      if (e.key === "ArrowDown") go(step(this.rows, this.active, 1));
      else if (e.key === "ArrowUp") go(step(this.rows, this.active, -1));
      else if (e.key === "PageDown") go(step(this.rows, this.active, 6, false));
      else if (e.key === "PageUp") go(step(this.rows, this.active, -6, false));
      else if (e.key === "Enter" && !e.isComposing) {
        e.preventDefault();
        if (this.active) this.run(this.active.rtItem, e);
      } else if (e.key === "Backspace" && !this.input.value && this.path.length) {
        e.preventDefault();
        this.back();
      }
    }
    run(x, e) {
      if (x.items) {
        this.path.push({ ...x, items: flat(x.items) });
        this.input.value = "";
        this.render();
        this.input.focus();
        return;
      }
      if (!this.emit("select", { item: x, value: x.value ?? x.text }, true)) return;
      if (!x.keep) close(this.el);
      x.run?.(x);
      if (x.href) {
        if (e && (e.ctrlKey || e.metaKey)) window.open(x.href, "_blank", "noopener");
        else location.assign(x.href);
      }
    }
  });

  // src/js/components/uploader.js
  var bytes = (v) => {
    const m = /^([\d.]+)\s*(k|m|g)?b?$/i.exec(String(v));
    return m ? m[1] * 1024 ** ({ k: 1, m: 2, g: 3 }[m[2]?.toLowerCase()] || 0) : 0;
  };
  var matches = (file, accept) => !accept || accept.split(",").map((s3) => s3.trim().toLowerCase()).filter(Boolean).some((a) => a.startsWith(".") ? file.name.toLowerCase().endsWith(a) : a.endsWith("/*") ? file.type.startsWith(a.slice(0, -1)) : file.type === a);
  register("uploader", class extends Component {
    static defaults = { url: "", name: "file", accept: "", maxSize: "", maxFiles: 0, parallel: 3, hint: "", headers: null, upload: null };
    constructor(el, o) {
      super(el, o);
      const p = this.opts, id = uid("up");
      this.input = $('input[type="file"]', el) || h("input", { type: "file", multiple: true });
      const accept0 = this.input.accept, own2 = !this.input.isConnected, home = this.input.parentElement;
      if (p.accept) this.input.accept = p.accept;
      else p.accept = this.input.accept;
      this.input.id ||= `${id}-f`;
      this.limit = bytes(p.maxSize);
      this.items = [];
      this.remote = !!(p.url || p.upload);
      const [a, b] = t("fileDrop", "\0").split("\0");
      const hint = p.hint || [p.accept && p.accept.replace(/image\/\*/, "JPG, PNG, WebP").replace(/\./g, "").split(",").map((s3) => s3.includes("/") ? s3.split("/").pop() : s3).map((s3) => s3.trim() === s3.trim().toLowerCase() ? s3.trim().toUpperCase() : s3.trim()).join(", "), this.limit && `≤ ${fmtBytes(this.limit)}`].filter(Boolean).join(" · ");
      this.zone = $(".rt-upload__zone", el);
      const made = !this.zone;
      if (made) {
        this.zone = h("label.rt-upload__zone", null, h("i.rt-face", { "data-rt": "face", "data-shape": "permen", "data-mood": "biasa", "data-poke": "false" }), h("b", null, a, h("u", null, t("fileBrowse")), b), hint && h("span", { id: `${id}-h` }, hint));
        el.prepend(this.zone);
      }
      this.zone.append(this.input);
      init(this.zone);
      if (hint) this.input.setAttribute("aria-describedby", `${id}-h`);
      this.note = h("p.rt-error", { role: "alert" });
      this.list = h("ul.rt-upload__list", { role: "list" });
      this.sum = h("div.rt-upload__summary", { hidden: true, "aria-live": "polite" });
      el.append(this.note, this.list, this.sum);
      this.on(this.input, "change", () => {
        const f = [...this.input.files];
        if (!this._own) this.add(f);
      });
      let depth = 0;
      const muka = () => {
        const f = $(".rt-face", this.zone);
        return f && get(f, "face");
      };
      this.muka = muka;
      const has = (e) => [...e.dataTransfer?.types || []].includes("Files");
      this.on(el, "dragenter", (e) => {
        if (has(e)) {
          e.preventDefault();
          if (!depth++) muka()?.mood("mangap", 6e4);
          el.dataset.drag = "";
        }
      });
      this.on(el, "dragover", (e) => {
        if (has(e)) {
          e.preventDefault();
          e.dataTransfer.dropEffect = "copy";
          muka()?.gaze(e.clientX, e.clientY);
        }
      });
      this.on(el, "dragleave", () => {
        if (--depth <= 0) {
          depth = 0;
          delete el.dataset.drag;
          muka()?.mood("sedih", 1200);
        }
      });
      this.on(el, "drop", (e) => {
        if (!has(e)) return;
        e.preventDefault();
        depth = 0;
        const f = [...e.dataTransfer.files];
        this.eat(f, e.clientX, e.clientY);
        delete el.dataset.drag;
        this.add(f);
      });
      this.on(el, "paste", (e) => {
        const f = [...e.clipboardData?.files || []];
        if (f.length) {
          e.preventDefault();
          this.add(f);
        }
      });
      if (this.input.form) this.on(this.input.form, "reset", () => setTimeout(() => this.clear()));
      this.own(() => {
        this.items.forEach((x) => {
          x.abort?.abort();
          if (x.preview) URL.revokeObjectURL(x.preview);
        });
        this.input.accept = accept0;
        if (own2) this.input.remove();
        else home.append(this.input);
        if (made) this.zone.remove();
        for (const x of [this.note, this.list, this.sum]) x.remove();
      });
    }
    /** Berkas terbang ke mulut, lalu mengunyah */
    eat(files, x, y) {
      const f = this.muka(), mouth = f?.el.getBoundingClientRect();
      if (!f) return;
      const chew = () => {
        f.squish(1.3);
        f.mood("girang", 1300);
        blip("cipak");
      };
      if (reducedMotion() || x === void 0) return chew();
      files.slice(0, 5).forEach((file, i) => {
        const c = h("span.rt-upload__fly", { "aria-hidden": "true" }, (file.name.split(".").pop() || "").slice(0, 4).toUpperCase());
        (this.el.closest("dialog") || document.body).append(c);
        const at2 = (px2, py2, s3, r) => ({ transform: `translate(${px2 - 23}px, ${py2 - 27}px) rotate(${r}deg) scale(${s3})` });
        c.animate([at2(x + (i - 2) * 12, y, 1, i * 9 - 12), at2((x + mouth.left + mouth.width / 2) / 2, Math.min(y, mouth.top) - 26, 1.08, 30), { ...at2(mouth.left + mouth.width / 2, mouth.top + mouth.height * 0.66, 0.08, 120), offset: 1 }], { duration: 430, delay: i * 70, easing: "cubic-bezier(.4, 0, .7, 1)", fill: "both" }).finished.then(() => {
          c.remove();
          chew();
        }, () => c.remove());
      });
    }
    get files() {
      return this.items.filter((x) => x.state !== "error" || x.file.rtOk).map((x) => x.file);
    }
    add(files) {
      this.note.textContent = "";
      const max = this.opts.maxFiles || (this.input.multiple ? Infinity : 1);
      if (max === 1) this.items.slice().forEach((x) => this.remove(x, true));
      for (const file of files) {
        if (this.items.length >= max) {
          this.note.textContent = t("fileCount", fmtNumber(max));
          break;
        }
        const bad = !matches(file, this.opts.accept) ? t("fileType") : this.limit && file.size > this.limit ? t("fileSize", fmtBytes(this.limit)) : "";
        const x = { id: uid("f"), file, state: bad ? "error" : "queued", bad };
        if (!this.emit("add", { file, error: bad || null }, true)) continue;
        this.items.push(x);
        this.list.append(this.row(x));
        this.paint(x);
      }
      this.sync();
      this.pump();
    }
    row(x) {
      const { file } = x, ext = (file.name.includes(".") ? file.name.split(".").pop() : "file").slice(0, 4).toUpperCase();
      x.meta = h("div.rt-upload__meta");
      x.bar = h("div.rt-progress.rt-progress--sm", { role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-label": file.name });
      const thumb = h("span.rt-upload__thumb", { "aria-hidden": "true" }, ext);
      if (file.type.startsWith("image/") && !x.bad) {
        x.preview = URL.createObjectURL(file);
        thumb.replaceChildren(h("img", { src: x.preview, alt: "" }));
      }
      x.again = h("button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm", { type: "button", "aria-label": `${t("retry")}: ${file.name}`, hidden: true, onClick: () => {
        x.state = "queued";
        this.paint(x);
        this.pump();
      } }, icon("arrow-clockwise"));
      x.el = h("li.rt-upload__item", null, thumb, h("div", { style: { "min-inline-size": "0" } }, h("div.rt-upload__name", { title: file.name }, file.name), x.meta, x.bar), h("span.rt-upload__acts", null, x.again, h("button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm", { type: "button", "aria-label": t("remove", file.name), onClick: () => this.remove(x) }, icon("x"))));
      return x.el;
    }
    paint(x, p = 0) {
      x.el.dataset.state = x.state;
      const size = fmtBytes(x.file.size);
      x.meta.textContent = x.state === "error" ? x.bad || t("fileFail") : x.state === "uploading" ? `${fmtBytes(x.file.size * p)} / ${size}` : x.state === "done" ? `${size} · ${t("fileDone")}` : this.remote ? `${size} · ${t("fileWait")}` : size;
      x.bar.style.setProperty("--rt-value", p * 100);
      x.bar.setAttribute("aria-valuenow", Math.round(p * 100));
      x.again.hidden = !(x.state === "error" && !x.bad);
    }
    pump() {
      if (!this.remote) return this.total();
      let busy2 = this.items.filter((x) => x.state === "uploading").length;
      for (const x of this.items) {
        if (busy2 >= this.opts.parallel) break;
        if (x.state === "queued") {
          busy2++;
          this.send(x);
        }
      }
      this.total();
    }
    async send(x) {
      x.state = "uploading";
      x.abort = new AbortController();
      this.paint(x, 0);
      const progress = (p) => {
        if (x.state === "uploading") {
          this.paint(x, p);
          this.emit("progress", { file: x.file, progress: p });
        }
      };
      try {
        x.result = await (this.opts.upload ? this.opts.upload(x.file, { progress, signal: x.abort.signal }) : this.xhr(x.file, progress, x.abort.signal));
        x.state = "done";
        this.paint(x, 1);
        this.emit("done", { file: x.file, result: x.result });
      } catch (err) {
        if (x.abort.signal.aborted) return;
        x.state = "error";
        this.paint(x);
        this.emit("error", { file: x.file, error: err });
      }
      this.pump();
      if (this.items.length && this.items.every((i) => i.state === "done")) this.emit("complete", { results: this.items.map((i) => i.result) });
    }
    xhr(file, progress, signal) {
      return new Promise((ok, no) => {
        const r = new XMLHttpRequest(), body = new FormData();
        body.append(this.opts.name, file);
        r.open("POST", this.opts.url);
        for (const k in this.opts.headers || {}) r.setRequestHeader(k, this.opts.headers[k]);
        r.upload.onprogress = (e) => e.lengthComputable && progress(e.loaded / e.total);
        r.onload = () => {
          if (r.status < 200 || r.status > 299) return no(new Error(`HTTP ${r.status}`));
          try {
            ok(JSON.parse(r.responseText));
          } catch {
            ok(r.responseText);
          }
        };
        r.onerror = () => no(new Error("network"));
        signal.addEventListener("abort", () => {
          r.abort();
          no(new Error("abort"));
        });
        r.send(body);
      });
    }
    total() {
      const ok = this.items.filter((x) => !x.bad), done2 = ok.filter((x) => x.state === "done").length;
      this.sum.hidden = !this.remote || ok.length < 2;
      this.sum.textContent = t("fileSummary", done2, ok.length);
    }
    /** Menyamakan input asli dengan daftar, supaya berkas ikut saat <form> dikirim. */
    sync() {
      if (this.remote) {
        this._own = true;
        this.input.value = "";
        this._own = false;
        return;
      }
      const dt = new DataTransfer();
      this.items.filter((x) => !x.bad).forEach((x) => dt.items.add(x.file));
      this._own = true;
      this.input.files = dt.files;
      this._own = false;
    }
    remove(x, silent) {
      x.abort?.abort();
      this.items = this.items.filter((i) => i !== x);
      if (x.preview) URL.revokeObjectURL(x.preview);
      const next = x.el.nextElementSibling || x.el.previousElementSibling, focus = x.el.contains(document.activeElement);
      x.el.remove();
      this.note.textContent = "";
      if (focus) (next?.querySelector("button:last-child") || this.input).focus();
      this.sync();
      this.pump();
      if (!silent) this.emit("remove", { file: x.file });
    }
    clear() {
      [...this.items].forEach((x) => this.remove(x, true));
    }
  });

  // src/js/components/stepper.js
  register("stepper", class extends Component {
    static defaults = { step: 1, linear: true, focus: true };
    constructor(el, o) {
      super(el, o);
      this.items = $$(".rt-steps__item", el);
      this.panels = $$(".rt-steps__panel", el);
      this.reach = 0;
      $(".rt-steps__list", el).setAttribute("role", "list");
      this.items.forEach((li, i) => {
        const node = $(".rt-steps__node", li), label = $(".rt-steps__label", li), panel = this.panels[i];
        if (node.tagName === "BUTTON") node.type = "button";
        node.setAttribute("aria-label", `${t("step", i + 1, this.items.length)}${label ? `: ${label.firstChild.textContent.trim()}` : ""}`);
        if (panel) {
          panel.id ||= uid("step");
          node.setAttribute("aria-controls", panel.id);
          panel.setAttribute("role", "group");
          panel.setAttribute("aria-label", label?.firstChild.textContent.trim() || String(i + 1));
          panel.tabIndex = -1;
          panel.style.outline = "none";
        }
        this.on(node, "click", () => this.go(i));
      });
      this.back = $$('[data-step="back"]', el);
      this.fwd = $$('[data-step="next"]', el);
      this.count = $$('[data-step="count"]', el);
      this.back.forEach((b) => this.on(b, "click", () => this.go(this.index - 1)));
      this.fwd.forEach((b) => {
        b.dataset.label = b.textContent.trim();
        this.on(b, "click", () => this.next(b));
      });
      this.show(this.opts.step - 1, true);
    }
    get step() {
      return this.index + 1;
    }
    set step(n2) {
      this.show(n2 - 1);
    }
    get fields() {
      const p = this.panels[this.index];
      return p ? $$("input, select, textarea", p).filter((f) => f.willValidate) : [];
    }
    valid() {
      const list = this.fields, form = list[0]?.form && get(list[0].form, "form");
      const bad = form ? list.filter((f) => !form.check(f)) : list.filter((f) => !f.checkValidity()).slice(0, 1);
      if (!bad.length) return true;
      if (form) (bad[0].closest(".rt-select")?.querySelector('[role="combobox"]') || bad[0]).focus();
      else bad[0].reportValidity();
      this.items[this.index].dataset.state = "error";
      return false;
    }
    async next(btn) {
      if (!this.valid()) return;
      const wait = [], last2 = this.index === this.items.length - 1;
      if (!this.emit(last2 ? "finish" : "beforechange", { from: this.index, to: this.index + 1, waitUntil: (p) => wait.push(p) }, true)) return;
      if (wait.length) {
        btn?.setAttribute("aria-busy", "true");
        const res = await Promise.allSettled(wait);
        btn?.removeAttribute("aria-busy");
        if (res.some((r) => r.status === "rejected" || r.value === false)) {
          this.items[this.index].dataset.state = "error";
          return;
        }
      }
      if (last2) {
        this.items[this.index].dataset.state = "done";
        this.done = true;
        this.emit("done");
        return;
      }
      this.show(this.index + 1);
    }
    go(i) {
      if (i === this.index || i < 0 || i >= this.items.length || this.done) return;
      if (i > this.index) {
        if (this.opts.linear && i > this.reach) return;
        if (!this.valid()) return;
      }
      this.show(i);
    }
    show(i, silent) {
      const from = this.index;
      this.el.style.setProperty("--rt-step-dir", i < from ? -1 : 1);
      this.index = i;
      this.reach = Math.max(this.reach, i);
      this.done = false;
      this.items.forEach((li, k) => {
        li.dataset.state = k < i ? "done" : k === i ? "now" : "wait";
        const node = $(".rt-steps__node", li);
        if (k === i) node.setAttribute("aria-current", "step");
        else node.removeAttribute("aria-current");
        node.disabled = this.opts.linear && k > this.reach;
      });
      this.panels.forEach((p, k) => {
        p.hidden = k !== i;
      });
      this.back.forEach((b) => {
        b.disabled = i === 0;
      });
      this.fwd.forEach((b) => {
        const text = i === this.items.length - 1 ? b.dataset.done || b.dataset.label : b.dataset.label;
        const n2 = [...b.childNodes].find((x) => x.nodeType === 3 && x.textContent.trim());
        if (n2) n2.textContent = text;
      });
      this.count.forEach((c) => {
        c.textContent = t("step", i + 1, this.items.length);
      });
      if (!silent) {
        if (this.opts.focus) this.panels[i]?.focus({ preventScroll: true });
        this.emit("change", { step: i + 1, from: from + 1 });
      }
    }
    reset() {
      this.reach = 0;
      this.show(0);
    }
  });

  // src/js/components/datagrid.js
  var CHECK = 44;
  var norm2 = (s3) => String(s3 ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  var DENSITY = ["compact", "normal", "roomy"];
  function fromTable(table) {
    const columns = [...table.tHead.rows[0].cells].map((th, i) => {
      const d = th.dataset;
      return { key: d.key || `c${i}`, title: th.textContent.trim(), type: d.type || "text", format: d.format, width: +d.width || 0, pin: "pin" in d, edit: "edit" in d, filter: "filter" in d, hide: "hide" in d, align: d.align, sort: d.sort !== "false", options: d.options?.split("|") };
    });
    const rows = [...table.tBodies[0].rows].map((tr2, r) => {
      const row = { id: tr2.dataset.id || String(r + 1) };
      columns.forEach((c, i) => {
        const td = tr2.cells[i], raw = td.dataset.v ?? td.textContent.trim();
        row[c.key] = c.type === "number" ? Number(raw) : raw;
        if (td.firstElementChild) (row.$ ||= {})[c.key] = td;
      });
      return row;
    });
    return { columns, rows };
  }
  register("datagrid", class extends Component {
    static defaults = { columns: null, rows: null, rowKey: "id", page: 10, sizes: [10, 25, 50, 100], select: true, search: true, toolbar: true, density: "normal", height: 0, export: true, name: "data", sort: null, load: null, bulk: null, tools: null, store: "", empty: "", separator: "," };
    constructor(el, o) {
      super(el, o);
      const p = this.opts, table = $("table", el);
      if (table && !p.columns) {
        const d = fromTable(table);
        p.columns = d.columns;
        p.rows ||= d.rows;
      }
      this.columns = (p.columns || []).map((c) => {
        const type = c.type || (c.options ? "select" : "text");
        return { type, sort: true, min: 64, ...c, fmt: c.format ? formatter(c.format) : type === "number" ? formatter("number") : type === "date" ? (v) => v ? fmtDate(fromISO(v)) : "" : (v) => v == null ? "" : String(v) };
      });
      this.data = p.rows || [];
      this.sorts = [].concat(p.sort || []).map((s3) => typeof s3 === "string" ? { key: s3.split(":")[0], dir: s3.split(":")[1] === "desc" ? -1 : 1 } : { ...s3, dir: s3.dir === "desc" || s3.dir === -1 ? -1 : 1 });
      this.filters = /* @__PURE__ */ new Map();
      this.sel = /* @__PURE__ */ new Set();
      this.undoes = [];
      this.q = "";
      this.pageNo = 1;
      this.size = p.page;
      this.r = 0;
      this.c = 0;
      this.live = /* @__PURE__ */ new Map();
      this.restore();
      this.build();
      this.wire();
      this.refresh();
    }
    /* Kerangka ---------------------------------------------------------------------------- */
    build() {
      const { el, opts: p } = this;
      el.classList.add("rt-grid");
      el.dataset.density = p.density;
      el.toggleAttribute("data-virtual", !p.page);
      if (p.height) el.style.setProperty("--rt-grid-h", typeof p.height === "number" ? `${p.height}px` : p.height);
      this.head = h("div.rt-grid__row.rt-grid__row--head", { role: "row", "aria-rowindex": 1 });
      this.body = h("div", { role: "rowgroup" });
      this.table = h("div.rt-grid__table", { role: "grid", "aria-label": el.getAttribute("aria-label") || $("caption", el)?.textContent || p.name, "aria-multiselectable": p.select ? "true" : null }, h("div", { role: "rowgroup", style: { display: "contents" } }, this.head), this.body);
      this.view = h("div.rt-grid__view", { tabindex: "-1" }, this.table);
      this.live$ = h("span.rt-sr", { "aria-live": "polite" });
      this.bar = p.toolbar && this.toolbar();
      this.info = h("span");
      this.pages = h("nav.rt-pages.rt-pages--sm", { "aria-label": [t("pages"), el.getAttribute("aria-label")].filter(Boolean).join(": ") });
      this.sizer = this.size ? h("label.rt-grid__size", null, t("rowsPerPage"), h("select.rt-input.rt-input--sm", { onChange: (e) => {
        this.size = +e.target.value;
        this.pageNo = 1;
        this.refresh();
      } }, p.sizes.map((n2) => h("option", { value: n2, selected: n2 === this.size }, String(n2))))) : null;
      this.foot = h("div.rt-grid__foot", null, this.info, this.sizer, this.size ? this.pages : null);
      el.removeAttribute("aria-label");
      el.replaceChildren(...[this.bar || h("div"), this.view, this.foot, this.live$].filter(Boolean));
      if (this.size) this.pager = create("pagination", this.pages, { pages: 1, page: 1, siblings: 1, labels: false });
    }
    toolbar() {
      const p = this.opts, bar3 = h("div.rt-grid__bar"), id = uid("dg");
      if (p.search) {
        this.search = h("input", { type: "search", placeholder: typeof p.search === "string" ? p.search : t("search"), "aria-label": t("search"), autocomplete: "off" });
        bar3.append(h("div.rt-input.rt-input--sm", null, icon("magnifying-glass"), this.search));
      }
      for (const c of this.columns.filter((x) => x.filter)) bar3.append(...this.facet(c, `${id}-f-${c.key}`));
      bar3.append(h("span.rt-grid__spacer"));
      if (p.tools) bar3.append(...[].concat(typeof p.tools === "function" ? p.tools(this) : p.tools));
      const menu = h(
        "div.rt-pop.rt-menu",
        { id: `${id}-m`, role: "menu", dataset: { placement: "bottom-end" } },
        h("div", { role: "group", "aria-label": t("columns") }, h("div.rt-menu__label", null, t("columns")), this.columns.map((c) => h("button.rt-menu__item", { type: "button", role: "menuitemcheckbox", "aria-checked": String(!c.hide), disabled: !!c.pin, dataset: { value: `col:${c.key}` } }, c.title))),
        h("hr.rt-menu__sep"),
        h("div", { role: "group", "aria-label": t("density") }, h("div.rt-menu__label", null, t("density")), DENSITY.map((d) => h("button.rt-menu__item", { type: "button", role: "menuitemradio", "aria-checked": String(p.density === d), dataset: { value: `den:${d}`, keep: "" } }, t(d))))
      );
      menu.addEventListener("rt:select", (e) => {
        const [k, v] = e.detail.value.split(":");
        if (k === "col") {
          this.columns.find((c) => c.key === v).hide = !e.detail.checked;
          this.save();
          this.refresh();
        } else this.setDensity(v);
      });
      bar3.append(h("button.rt-btn.rt-btn--sm", { type: "button", dataset: { rtOpen: `#${id}-m` } }, icon("columns"), h("span.rt-btn__label", null, t("columns"))), menu);
      if (p.export) bar3.append(h("button.rt-btn.rt-btn--sm.rt-btn--icon", { type: "button", "aria-label": t("exportCsv"), dataset: { rtTip: t("exportCsv") }, onClick: () => this.exportCsv() }, icon("download-simple")));
      return bar3;
    }
    /** Saringan per kolom: menu centang berisi nilai unik beserta jumlahnya. */
    facet(c, id) {
      const badge = h("span.rt-btn__count", { hidden: true });
      const btn = h("button.rt-btn.rt-btn--sm", { type: "button", dataset: { rtOpen: `#${id}` } }, icon("funnel-simple"), h("span", null, c.title), badge);
      const menu = h("div.rt-pop.rt-menu", { id, role: "menu", "aria-label": c.title });
      c.badge = badge;
      menu.addEventListener("beforetoggle", (e) => {
        if (e.newState !== "open") return;
        const count = /* @__PURE__ */ new Map();
        for (const r of this.data) count.set(r[c.key], (count.get(r[c.key]) || 0) + 1);
        const on2 = this.filters.get(c.key), vals = c.options ? c.options.map((x) => x.value ?? x) : [...count.keys()].sort(compare);
        menu.replaceChildren(...vals.map((v) => h("button.rt-menu__item", { type: "button", role: "menuitemcheckbox", "aria-checked": String(!!on2?.has(v)), dataset: { value: String(v) } }, c.fmt(v), !this.opts.load && h("span.rt-menu__end", null, fmtNumber(count.get(v) || 0)))), h("hr.rt-menu__sep"), h("button.rt-menu__item", { type: "button", role: "menuitem", dataset: { value: "\0" } }, t("clear")));
      });
      menu.addEventListener("rt:select", (e) => {
        if (e.detail.value === "\0") return this.filter(c.key, null);
        const vals = c.options ? c.options.map((x) => x.value ?? x) : [...new Set(this.data.map((r) => r[c.key]))];
        const v = vals.find((x) => String(x) === e.detail.value), set = new Set(this.filters.get(c.key));
        if (e.detail.checked) set.add(v);
        else set.delete(v);
        this.filter(c.key, set);
      });
      return [btn, menu];
    }
    wire() {
      const { view, head, body } = this;
      init(this.bar || document.createElement("div"));
      if (this.search) this.on(this.search, "input", debounce(() => {
        this.q = this.search.value;
        this.pageNo = 1;
        this.refresh();
      }, this.opts.load ? 260 : 90));
      this.on(this.pages, "rt:change", (e) => {
        e.stopPropagation();
        this.pageNo = e.detail.page;
        this.refresh();
      });
      let frame2;
      this.on(view, "scroll", () => {
        view.toggleAttribute("data-scrolled", Math.abs(view.scrollLeft) > 2);
        if (!this.size) next();
      }, { passive: true });
      const next = () => {
        cancelAnimationFrame(frame2);
        frame2 = raf(() => this.window());
      };
      if (!this.size) {
        const ro = new ResizeObserver(() => this.window());
        ro.observe(view);
        this.own(() => ro.disconnect());
        this.on(document, "scroll", (e) => {
          if (this.tall && e.target !== view) next();
        }, { passive: true, capture: true });
        this.on(window, "resize", () => {
          if (this.tall) next();
        });
      }
      this.on(head, "click", (e) => {
        const b = e.target.closest(".rt-grid__sort");
        if (b) this.sortBy(b.parentElement.dataset.key, e.shiftKey || e.ctrlKey || e.metaKey);
      });
      this.on(head, "change", (e) => {
        this.choose(this.page$, e.target.checked);
      });
      this.on(head, "pointerdown", (e) => {
        if (e.target.closest(".rt-grid__resize")) this.resize(e);
      });
      this.on(head, "dblclick", (e) => {
        const g = e.target.closest(".rt-grid__resize");
        if (g) this.fit(g.parentElement.dataset.key);
      });
      this.on(body, "click", (e) => {
        const box = e.target.closest(".rt-check");
        if (!box) return;
        const i = +box.closest(".rt-grid__row").dataset.r;
        if (e.shiftKey && this.anchor != null) {
          const [a, b] = [this.anchor, i].sort((x, y) => x - y);
          this.choose(this.rows$.slice(a, b + 1), box.checked);
        } else this.choose([this.rows$[i]], box.checked);
        this.anchor = i;
      });
      this.on(body, "dblclick", (e) => {
        const td = e.target.closest(".rt-grid__cell[data-edit]");
        if (td && !$(".rt-grid__input", td)) this.edit(+td.parentElement.dataset.r, +td.dataset.c);
      });
      this.on(this.table, "focusin", (e) => {
        const td = e.target.closest(".rt-grid__cell");
        if (!td || e.target.matches(".rt-grid__input")) return;
        const r = td.parentElement === head ? -1 : +td.parentElement.dataset.r;
        this.mark(r, +td.dataset.c);
      });
      this.on(view, "keydown", (e) => this.keys(e));
      this.on(view, "copy", (e) => {
        if (e.target.closest("input:not(.rt-check)") || String(getSelection())) return;
        const rows = this.selected;
        const text = rows.length ? rows.map((r) => this.cols.map((c) => c.fmt(r[c.key])).join("	")).join("\n") : this.rows$[this.r] && this.cols[this.c - this.off] ? this.cols[this.c - this.off].fmt(this.rows$[this.r][this.cols[this.c - this.off].key]) : "";
        if (text) {
          e.preventDefault();
          e.clipboardData.setData("text/plain", text);
        }
      });
    }
    /* Data ------------------------------------------------------------------------------------ */
    get off() {
      return this.opts.select ? 1 : 0;
    }
    get cols() {
      return this.columns.filter((c) => !c.hide);
    }
    get rows() {
      return this.data;
    }
    set rows(v) {
      this.data = v;
      this.sel.clear();
      this.refresh();
    }
    key(row) {
      return row[this.opts.rowKey];
    }
    get selected() {
      return this.data.filter((r) => this.sel.has(this.key(r)));
    }
    /** Baris sesuai pencarian, saringan, dan urutan, sebelum dibagi halaman */
    query() {
      const q = norm2(this.q.trim()), words = q ? q.split(/\s+/) : [];
      let out = this.data;
      if (words.length || this.filters.size) {
        out = out.filter((r) => {
          for (const [k, set] of this.filters) if (!set.has(r[k])) return false;
          if (!words.length) return true;
          const hay = this.columns.map((c) => `${norm2(r[c.key])} ${norm2(c.fmt(r[c.key]))}`).join(" ");
          return words.every((w) => hay.includes(w));
        });
      }
      if (this.sorts.length) {
        const by = this.sorts.map((s3) => ({ ...s3, col: this.columns.find((c) => c.key === s3.key) })).filter((s3) => s3.col);
        out = [...out].sort((a, b) => {
          for (const { key, dir, col } of by) {
            const x = a[key], y = b[key];
            if (x == null || y == null) {
              if (x == null && y == null) continue;
              return x == null ? 1 : -1;
            }
            const d = col.compare ? col.compare(x, y, a, b) : col.type === "number" ? x - y : col.type === "date" ? x < y ? -1 : x > y ? 1 : 0 : col.type === "select" && col.options ? col.options.findIndex((o) => (o.value ?? o) === x) - col.options.findIndex((o) => (o.value ?? o) === y) : compare(x, y);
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
        this.req?.abort();
        const ac = this.req = new AbortController();
        this.el.setAttribute("aria-busy", "true");
        try {
          const res = await opts.load({ page: this.pageNo, size, search: this.q, sort: this.sorts.map((s3) => ({ key: s3.key, dir: s3.dir < 0 ? "desc" : "asc" })), filters: Object.fromEntries([...this.filters].map(([k, s3]) => [k, [...s3]])), signal: ac.signal });
          if (ac.signal.aborted) return;
          this.data = this.rows$ = res.rows;
          this.count = res.total;
        } catch (err) {
          if (!ac.signal.aborted) this.emit("error", { error: err });
          return;
        } finally {
          if (!ac.signal.aborted) this.el.removeAttribute("aria-busy");
        }
        this.first = (this.pageNo - 1) * size;
      } else {
        const all2 = this.query();
        this.count = all2.length;
        const pages = size ? Math.max(1, Math.ceil(all2.length / size)) : 1;
        this.pageNo = clamp(this.pageNo, 1, pages);
        this.first = size ? (this.pageNo - 1) * size : 0;
        this.rows$ = size ? all2.slice(this.first, this.first + size) : all2;
        this.all$ = all2;
      }
      this.r = clamp(this.r, -1, Math.max(-1, this.rows$.length - 1));
      this.c = clamp(this.c, 0, this.cols.length + this.off - 1);
      this.draw();
    }
    get page$() {
      return this.rows$;
    }
    /* Gambar ----------------------------------------------------------------------------------- */
    draw() {
      const { cols, off, head, table } = this;
      const px2 = (c) => c.w || c.width || (c.type === "number" ? 120 : 160);
      table.style.setProperty("--cols", `${off ? `${CHECK}px ` : ""}${cols.map((c) => c.w ? `${c.w}px` : `minmax(${px2(c)}px, ${c.grow ?? (c.width ? 1 : 1.4)}fr)`).join(" ")}`);
      table.style.setProperty("--w", `${off * CHECK + cols.reduce((a, c) => a + px2(c), 0)}px`);
      table.setAttribute("aria-colcount", cols.length + off);
      table.setAttribute("aria-rowcount", this.count + 1);
      const pinned = cols.findIndex((c) => !c.pin), last2 = pinned < 0 ? cols.length - 1 : pinned - 1;
      this.lastPin = Math.min(last2, 0);
      const hadFocus = head.contains(document.activeElement);
      head.replaceChildren(...[
        off && h("div.rt-grid__cell.rt-grid__cell--check.rt-grid__pin", { role: "columnheader", class: this.lastPin < 0 ? "rt-grid__pin--last" : "", dataset: { c: 0 }, "aria-colindex": 1 }, this.master = h("input.rt-check", { type: "checkbox", tabindex: "-1", "aria-label": t("selectAll") })),
        ...cols.map((c, i) => {
          const si = this.sorts.findIndex((s4) => s4.key === c.key), s3 = this.sorts[si];
          return h(
            `div.rt-grid__cell${this.kind(c)}${this.pin(i)}`,
            { role: "columnheader", tabindex: "-1", dataset: { c: i + off, key: c.key }, "aria-colindex": i + off + 1, "aria-sort": c.sort ? s3 ? s3.dir < 0 ? "descending" : "ascending" : "none" : null },
            c.sort ? h("button.rt-grid__sort", { type: "button", tabindex: "-1" }, h("span", null, c.title), icon("arrow-up"), this.sorts.length > 1 && s3 && h("sup", null, String(si + 1))) : h("span", null, c.title),
            h("span.rt-grid__resize", { "aria-hidden": "true" })
          );
        })
      ].filter(Boolean));
      this.live.clear();
      this.body.replaceChildren();
      if (!this.rows$.length) this.body.append(h("div.rt-empty", { role: "row", style: { padding: "48px 20px" } }, h("div", { role: "gridcell" }, this.q ? t("noneFor", this.q) : this.opts.empty || t("none"))));
      this.window(true);
      this.footer();
      this.paintSel();
      this.mark(this.r, this.c);
      if (hadFocus) this.focusCell(false);
      this.emit("render", { rows: this.rows$, total: this.count });
    }
    kind(c) {
      return `${c.type === "number" || c.align === "end" ? ".rt-grid__cell--num" : ""}${c.align === "center" ? ".rt-grid__cell--center" : ""}`;
    }
    pin(i) {
      return i <= this.lastPin ? `.rt-grid__pin${i === this.lastPin ? ".rt-grid__pin--last" : ""}` : "";
    }
    /** Hanya baris yang terlihat yang ada di DOM bila page = 0. Kalau tingginya tidak dibatasi, yang bergulir halamannya: yang digambar tetap cuma yang ada di layar. */
    window(force, again) {
      if (!this.rows$) return;
      const n2 = this.rows$.length;
      let a = 0, b = n2;
      if (!this.size && n2) {
        this.rowH = this.rowH && !force ? this.rowH : parseFloat(getComputedStyle(this.el).getPropertyValue("--_row")) || 44;
        const one = this.live.values().next().value;
        if (one?.offsetHeight) this.rowH = one.getBoundingClientRect().height;
        const v = this.view, H = v.clientHeight || 400;
        let from = 0, show = H;
        this.tall = H > innerHeight * 1.4;
        if (this.tall) {
          const y = v.getBoundingClientRect().top;
          from = clamp(-y, 0, H);
          show = clamp(innerHeight - y, 0, H) - from;
        }
        const top = v.scrollTop + from, vis = Math.ceil(show / this.rowH);
        a = clamp(Math.floor(top / this.rowH) - 6, 0, n2);
        b = clamp(a + vis + 12, 0, n2);
        if (!force && a === this.a && b === this.b && this.rowH === this.used) return;
        this.used = this.rowH;
        this.body.style.paddingBlock = `${a * this.rowH}px ${(n2 - b) * this.rowH}px`;
      } else this.body.style.paddingBlock = "";
      this.a = a;
      this.b = b;
      if (!n2) return;
      const active = document.activeElement, lost = this.body.contains(active);
      for (const [i, el] of this.live) if (i < a || i >= b) {
        el.remove();
        this.live.delete(i);
      }
      let prev = null;
      for (let i = a; i < b; i++) {
        let el = this.live.get(i);
        if (!el) {
          el = this.row(i);
          this.live.set(i, el);
          if (prev) prev.after(el);
          else this.body.prepend(el);
        }
        prev = el;
      }
      if (lost && !active.isConnected) this.view.focus({ preventScroll: true });
      if (!this.size && !again) {
        const real = this.live.get(a)?.getBoundingClientRect().height;
        if (real && Math.abs(real - this.rowH) > 0.5) this.window(true, true);
      }
    }
    row(i) {
      const row = this.rows$[i], on2 = this.sel.has(this.key(row));
      return h(
        "div.rt-grid__row",
        { role: "row", "aria-rowindex": this.first + i + 2, "aria-selected": this.off ? String(on2) : null, dataset: { r: i } },
        this.off ? h("div.rt-grid__cell.rt-grid__cell--check.rt-grid__pin", { role: "gridcell", class: this.lastPin < 0 ? "rt-grid__pin--last" : "", dataset: { c: 0 }, "aria-colindex": 1 }, h("input.rt-check", { type: "checkbox", checked: on2, tabindex: "-1", "aria-label": `${t("selectRow")} ${this.cols[0] ? this.cols[0].fmt(row[this.cols[0].key]) : i + 1}` })) : null,
        this.cols.map((c, k) => {
          const td = h(`div.rt-grid__cell${this.kind(c)}${this.pin(k)}`, { role: "gridcell", tabindex: "-1", "aria-colindex": k + this.off + 1, dataset: { c: k + this.off, ...c.edit ? { edit: "" } : {} }, "aria-readonly": c.edit ? null : "true" });
          this.fill(td, c, row);
          return td;
        })
      );
    }
    fill(td, c, row) {
      const v = row[c.key], node = row.$?.[c.key];
      const out = node ? [...node.cloneNode(true).childNodes] : c.render ? c.render(v, row, this) : c.fmt(v, row);
      td.replaceChildren(...[].concat(out ?? "").map((x) => x instanceof Node ? x : h("span", null, String(x))));
    }
    footer() {
      const n2 = this.count, a = this.first + 1, b = this.first + this.rows$.length;
      this.info.textContent = this.size && n2 ? t("rowsInfo", fmtNumber(a), fmtNumber(b), fmtNumber(n2)) : t("rowsAll", fmtNumber(n2));
      if (this.size) {
        const pages = Math.max(1, Math.ceil(n2 / this.size));
        this.pager.update({ pages, page: this.pageNo });
        this.pages.hidden = pages < 2;
      }
      for (const c of this.columns) if (c.badge) {
        const k = this.filters.get(c.key)?.size || 0;
        c.badge.hidden = !k;
        c.badge.textContent = k;
      }
    }
    /* Pilihan ------------------------------------------------------------------------------------ */
    choose(rows, on2) {
      for (const r of rows) if (r) {
        if (on2) this.sel.add(this.key(r));
        else this.sel.delete(this.key(r));
      }
      this.paintSel();
      this.emit("select", { rows: this.selected, keys: [...this.sel] });
    }
    clear() {
      this.sel.clear();
      this.paintSel();
      this.emit("select", { rows: [], keys: [] });
    }
    paintSel() {
      if (!this.off) return;
      for (const [i, el] of this.live) {
        const on2 = this.sel.has(this.key(this.rows$[i]));
        el.setAttribute("aria-selected", on2);
        $(".rt-check", el).checked = on2;
      }
      const n2 = this.rows$.filter((r) => this.sel.has(this.key(r))).length;
      this.master.checked = n2 > 0 && n2 === this.rows$.length;
      this.master.indeterminate = n2 > 0 && n2 < this.rows$.length;
      this.bulk?.remove();
      this.bulk = null;
      if (!this.sel.size || !this.bar) return;
      const acts = this.opts.bulk || [];
      this.bulk = h(
        "div.rt-grid__bulk",
        null,
        h("b", null, t("selected", fmtNumber(this.sel.size))),
        acts.map((a) => h(`button.rt-btn.rt-btn--sm${a.tone ? `.rt-btn--soft.rt-tone-${a.tone}` : ""}`, { type: "button", onClick: () => a.run(this.selected, this) }, a.icon && icon(a.icon), h("span", null, a.text))),
        this.opts.export && h("button.rt-btn.rt-btn--sm", { type: "button", onClick: () => this.exportCsv(this.selected) }, icon("download-simple"), h("span", null, t("exportCsv"))),
        h("button.rt-btn.rt-btn--ghost.rt-btn--icon.rt-btn--sm", { type: "button", "aria-label": t("deselect"), onClick: () => {
          this.clear();
          this.focusCell();
        } }, icon("x"))
      );
      this.bar.append(this.bulk);
    }
    /* Urut, saring, kolom -------------------------------------------------------------------------- */
    sortBy(key, multi) {
      const s3 = this.sorts.find((x) => x.key === key);
      if (!multi) this.sorts = s3 && this.sorts.length === 1 ? s3.dir > 0 ? [{ key, dir: -1 }] : [] : [{ key, dir: 1 }];
      else if (!s3) this.sorts.push({ key, dir: 1 });
      else if (s3.dir > 0) s3.dir = -1;
      else this.sorts = this.sorts.filter((x) => x !== s3);
      this.pageNo = 1;
      this.refresh();
      const c = this.columns.find((x) => x.key === key), now = this.sorts.find((x) => x.key === key);
      this.live$.textContent = `${c.title} ${now ? t(now.dir > 0 ? "sortAsc" : "sortDesc") : ""}`;
      this.emit("sort", { sort: this.sorts });
    }
    filter(key, values) {
      const set = values && new Set(values);
      if (set?.size) this.filters.set(key, set);
      else this.filters.delete(key);
      this.pageNo = 1;
      this.refresh();
      this.emit("filter", { filters: this.filters });
    }
    setDensity(d) {
      this.el.dataset.density = d;
      this.opts.density = d;
      this.rowH = 0;
      this.live.clear();
      this.body.replaceChildren();
      this.window(true);
      this.save();
    }
    resize(e) {
      const th = e.target.parentElement, c = this.columns.find((x) => x.key === th.dataset.key), x0 = e.clientX, w0 = th.offsetWidth, dir = isRTL(this.el) ? -1 : 1, grip = e.target;
      e.preventDefault();
      grip.setPointerCapture(e.pointerId);
      grip.dataset.active = "";
      this.freeze();
      const move = (ev) => {
        c.w = Math.max(c.min, Math.round(w0 + (ev.clientX - x0) * dir));
        this.tracks();
      };
      const up = () => {
        grip.removeEventListener("pointermove", move);
        delete grip.dataset.active;
        this.save();
        this.emit("resize", { key: c.key, width: c.w });
      };
      grip.addEventListener("pointermove", move);
      grip.addEventListener("pointerup", up, { once: true });
      grip.addEventListener("pointercancel", up, { once: true });
    }
    /** Lebar kolom lain dibekukan dulu, jadi hanya kolom yang ditarik yang berubah. */
    freeze() {
      [...this.head.children].slice(this.off).forEach((th, i) => {
        this.cols[i].w ||= th.offsetWidth;
      });
      this.tracks();
    }
    tracks() {
      const { cols, off, table } = this;
      table.style.setProperty("--cols", `${off ? `${CHECK}px ` : ""}${cols.map((c, i) => i === cols.length - 1 ? `minmax(${c.w}px, 1fr)` : `${c.w}px`).join(" ")}`);
      table.style.setProperty("--w", `${off * CHECK + cols.reduce((a, c) => a + c.w, 0)}px`);
    }
    /** Lebar pas isi: kolom itu diukur sebagai max-content di setiap baris, lalu diambil yang terlebar. */
    fit(key) {
      const { off } = this, i = this.cols.findIndex((c2) => c2.key === key), c = this.cols[i];
      this.freeze();
      this.table.style.setProperty("--cols", `${off ? `${CHECK}px ` : ""}${this.cols.map((x, k) => k === i ? "max-content" : `${x.w}px`).join(" ")}`);
      c.w = clamp(Math.ceil(Math.max(...$$(`[data-c="${i + off}"]`, this.table).map((td) => td.getBoundingClientRect().width))) + 2, c.min, 640);
      this.tracks();
      this.save();
      this.emit("resize", { key, width: c.w });
    }
    /* Papan ketik ------------------------------------------------------------------------------------- */
    cellEl(r, c) {
      const row = r < 0 ? this.head : this.live.get(r);
      return row?.children[c];
    }
    mark(r, c) {
      if (this.tabbed) this.tabbed.tabIndex = -1;
      this.r = r;
      this.c = c;
      const td = this.cellEl(r, c) || this.cellEl(-1, c);
      if (!td) return;
      this.tabbed = td.querySelector(":scope > .rt-check") || (td.parentElement === this.head ? td.querySelector(":scope > .rt-grid__sort") : null) || td;
      this.tabbed.tabIndex = 0;
    }
    focusCell(scroll = true) {
      if (!this.size && this.r >= 0 && scroll) {
        const top = this.r * this.rowH, v = this.view, hh = this.head.offsetHeight;
        if (top < v.scrollTop) v.scrollTop = top;
        else if (top + this.rowH > v.scrollTop + v.clientHeight - hh) v.scrollTop = top + this.rowH - v.clientHeight + hh;
        if (this.tall) this.reveal(v.getBoundingClientRect().top + hh + top);
        this.window();
      }
      this.mark(this.r, this.c);
      this.tabbed?.focus({ preventScroll: true });
      const td = this.cellEl(this.r, this.c);
      if (scroll && td && !td.classList.contains("rt-grid__pin")) {
        const v = this.view.getBoundingClientRect(), b = td.getBoundingClientRect(), pin = $(".rt-grid__pin--last", this.head)?.getBoundingClientRect();
        const left = pin ? pin.right : v.left;
        if (b.left < left) this.view.scrollLeft -= left - b.left;
        else if (b.right > v.right) this.view.scrollLeft += b.right - v.right;
        if (this.size) {
          const hb = this.head.getBoundingClientRect().bottom;
          if (this.r >= 0 && b.top < hb) this.view.scrollTop -= hb - b.top;
          else if (b.bottom > v.bottom) this.view.scrollTop += b.bottom - v.bottom;
        }
      }
    }
    /** Tabel yang tingginya tidak dibatasi: gulir wadah terdekatnya sampai baris di `y` (piksel layar) kelihatan */
    reveal(y) {
      let box = this.view.parentElement;
      while (box && box !== document.body && !(/auto|scroll/.test(getComputedStyle(box).overflowY) && box.scrollHeight > box.clientHeight)) box = box.parentElement;
      const page = !box || box === document.body, r = page ? { top: 0, bottom: innerHeight } : box.getBoundingClientRect(), up = Math.max(0, r.top) + 90, low = Math.min(innerHeight, r.bottom) - 24;
      const d = y < up ? y - up : Math.max(0, y + this.rowH - low);
      if (d) (page ? window : box).scrollBy({ top: d, behavior: "instant" });
    }
    keys(e) {
      if (e.target.matches(".rt-grid__input")) return;
      const mod = e.ctrlKey || e.metaKey, n2 = this.rows$.length, m = this.cols.length + this.off, fw = isRTL(this.el) ? -1 : 1;
      const go = (r2, c2) => {
        e.preventDefault();
        this.r = clamp(r2, -1, n2 - 1);
        this.c = clamp(c2, 0, m - 1);
        this.focusCell();
      };
      const { r, c } = this, col = this.cols[c - this.off], pageRows = Math.max(1, Math.floor((Math.min(this.view.clientHeight, innerHeight) - 36) / (this.rowH || 44)) - 1);
      if (r < 0 && col && e.shiftKey && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
        e.preventDefault();
        this.freeze();
        col.w = Math.max(col.min, col.w + (e.key === "ArrowRight" ? 16 : -16) * fw);
        this.tracks();
        return this.save();
      }
      switch (e.key) {
        case "ArrowRight":
          return go(r, mod ? m - 1 : c + fw);
        case "ArrowLeft":
          return go(r, mod ? 0 : c - fw);
        case "ArrowDown":
          if (e.shiftKey && this.off && r >= 0) {
            this.choose([this.rows$[r], this.rows$[r + 1]], true);
          }
          return go(mod ? n2 - 1 : r + 1, c);
        case "ArrowUp":
          if (e.shiftKey && this.off && r > 0) {
            this.choose([this.rows$[r], this.rows$[r - 1]], true);
          }
          return go(mod ? 0 : r - 1, c);
        case "Home":
          return go(mod ? 0 : r, 0);
        case "End":
          return go(mod ? n2 - 1 : r, m - 1);
        case "PageDown":
          return go(this.size ? n2 - 1 : r + pageRows, c);
        case "PageUp":
          return go(this.size ? 0 : r - pageRows, c);
        case " ":
          if (r >= 0 && this.off && !e.target.matches(".rt-check, button, a, select, input")) {
            e.preventDefault();
            this.choose([this.rows$[r]], !this.sel.has(this.key(this.rows$[r])));
            this.anchor = r;
          }
          return;
        case "Enter":
        case "F2":
          if (r >= 0 && col?.edit && !e.target.matches("button, a")) {
            e.preventDefault();
            this.edit(r, c);
          } else if (r >= 0 && e.key === "Enter" && !e.target.matches("button, a, input")) {
            const act = $("a, button", this.cellEl(r, c));
            if (act) {
              e.preventDefault();
              act.click();
            } else this.emit("activate", { row: this.rows$[r], key: col?.key });
          }
          return;
        case "Escape":
          if (this.sel.size) {
            e.preventDefault();
            e.stopPropagation();
            this.clear();
          }
          return;
        case "Delete":
        case "Backspace":
          if (r >= 0 && col?.edit && col.type === "text") {
            e.preventDefault();
            this.set(r, col, "");
          }
          return;
        default:
          if (mod && e.key.toLowerCase() === "a" && this.off) {
            e.preventDefault();
            this.choose(this.all$ || this.rows$, true);
          } else if (mod && e.key.toLowerCase() === "z") {
            e.preventDefault();
            this.undo();
          } else if (!mod && !e.altKey && e.key.length === 1 && r >= 0 && col?.edit && col.type !== "select" && col.type !== "date") {
            e.preventDefault();
            this.edit(r, c, e.key);
          }
      }
    }
    /* Ubah di tempat ------------------------------------------------------------------------------------ */
    edit(r, c, seed) {
      const col = this.cols[c - this.off], row = this.rows$[r], td = this.cellEl(r, c);
      if (!col?.edit || !td || $(".rt-grid__input", td)) return;
      this.mark(r, c);
      const opts = col.options?.map((x) => typeof x === "object" ? x : { value: x, text: x });
      const input = opts ? h("select.rt-grid__input", { "aria-label": col.title }, opts.map((x) => h("option", { value: x.value, selected: x.value === row[col.key] }, x.text))) : h("input.rt-grid__input", { type: { number: "number", date: "date" }[col.type] || "text", step: "any", "aria-label": col.title, value: seed ?? row[col.key] ?? "" });
      td.append(input);
      input.focus();
      if (!seed && input.select && col.type !== "date") input.select();
      let over = false;
      const done2 = (keep, dr = 0, dc = 0) => {
        if (over) return;
        if (keep) {
          const v = col.type === "number" ? input.value === "" ? null : +input.value : input.value, msg = col.validate?.(v, row);
          if (typeof msg === "string" || msg === false) {
            input.setCustomValidity(msg || t("customError"));
            input.reportValidity();
            input.addEventListener("input", () => input.setCustomValidity(""), { once: true });
            return;
          }
          over = true;
          input.remove();
          this.set(r, col, v);
        } else {
          over = true;
          input.remove();
        }
        if (keep !== "blur") {
          this.r = clamp(r + dr, 0, this.rows$.length - 1);
          this.c = clamp(c + dc, 0, this.cols.length + this.off - 1);
          this.focusCell();
        }
      };
      input.addEventListener("keydown", (e) => {
        e.stopPropagation();
        if (e.key === "Enter") {
          e.preventDefault();
          done2(true, e.shiftKey ? -1 : 1);
        } else if (e.key === "Escape") {
          e.preventDefault();
          done2(false);
        } else if (e.key === "Tab") {
          e.preventDefault();
          done2(true, 0, e.shiftKey ? -1 : 1);
        }
      });
      if (opts) input.addEventListener("change", () => done2(true));
      input.addEventListener("blur", () => {
        if (!over) {
          done2("blur");
          if (!over) {
            over = true;
            input.remove();
          }
        }
      });
    }
    set(r, col, v, silent) {
      const row = this.rows$[r], old = row[col.key];
      if (v === old || v == null && old == null) return;
      if (!silent && !this.emit("edit", { row, key: col.key, value: v, old }, true)) return;
      row[col.key] = v;
      if (row.$) delete row.$[col.key];
      if (!silent) this.undoes.push({ row, col, old });
      const td = this.cellEl(r, this.cols.indexOf(col) + this.off);
      if (td) this.cols.forEach((c, k) => {
        if (c === col || c.render) this.fill(this.cellEl(r, k + this.off), c, row);
      });
      this.flash(r);
    }
    undo() {
      const u = this.undoes.pop();
      if (!u) return;
      const i = this.rows$.indexOf(u.row);
      const now = u.row[u.col.key];
      if (i >= 0) this.set(i, u.col, u.old, true);
      else u.row[u.col.key] = u.old;
      this.emit("undo", { row: u.row, key: u.col.key, value: u.old, old: now });
    }
    flash(r) {
      const el = this.live.get(r);
      if (!el) return;
      delete el.dataset.flash;
      void el.offsetWidth;
      el.dataset.flash = "";
      setTimeout(() => delete el.dataset.flash, 1300);
    }
    /* API data -------------------------------------------------------------------------------------------- */
    add(row, at2 = 0) {
      this.data.splice(at2, 0, row);
      this.refresh();
      const i = this.rows$.indexOf(row);
      if (i >= 0) this.flash(i);
    }
    update(id, patch) {
      const row = this.data.find((r) => this.key(r) === id);
      if (!row) return;
      Object.assign(row, patch);
      if (row.$) for (const k in patch) delete row.$[k];
      const i = this.rows$.indexOf(row);
      const el = this.live.get(i);
      if (el) {
        this.cols.forEach((c, k) => this.fill(el.children[k + this.off], c, row));
        this.flash(i);
      }
    }
    remove(ids) {
      const set = new Set([].concat(ids));
      this.data = this.data.filter((r) => !set.has(this.key(r)));
      set.forEach((k) => this.sel.delete(k));
      this.refresh();
    }
    /** CSV aman dibuka di Excel: BOM UTF-8, kutip ganda, dan sel berawalan = + - @ dinetralkan. */
    csv(rows = this.all$ || this.rows$) {
      const q = (v) => {
        let s3 = v == null ? "" : String(v);
        if (typeof v !== "number" && /^[=+\-@\t\r]/.test(s3)) s3 = `'${s3}`;
        return /[",\n\r;\t]/.test(s3) ? `"${s3.replace(/"/g, '""')}"` : s3;
      };
      return [this.cols.map((c) => q(c.title)), ...rows.map((r) => this.cols.map((c) => q(r[c.key])))].map((l) => l.join(this.opts.separator)).join("\r\n");
    }
    exportCsv(rows) {
      const url = URL.createObjectURL(new Blob(["\uFEFF", this.csv(rows)], { type: "text/csv;charset=utf-8" }));
      const a = h("a", { href: url, download: `${this.opts.name}.csv` });
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1e3);
      this.emit("export", { rows: rows || this.all$ });
    }
    save() {
      if (!this.opts.store) return;
      try {
        localStorage.setItem(`rt-grid:${this.opts.store}`, JSON.stringify({ d: this.opts.density, c: this.columns.map((c) => [c.key, c.w || 0, c.hide ? 1 : 0]) }));
      } catch {
      }
    }
    restore() {
      if (!this.opts.store) return;
      try {
        const s3 = JSON.parse(localStorage.getItem(`rt-grid:${this.opts.store}`) || "null");
        if (!s3) return;
        this.opts.density = s3.d;
        for (const [k, w, hide] of s3.c) {
          const c = this.columns.find((x) => x.key === k);
          if (c) {
            if (w) c.w = w;
            c.hide = !!hide;
          }
        }
      } catch {
      }
    }
  });

  // src/js/components/notif.js
  register("ago", class extends Component {
    constructor(el, o) {
      super(el, o);
      const raw = el.getAttribute("datetime");
      const rel = /^-(\d+)([smhd])$/.exec(raw || "");
      this.at = rel ? Date.now() - rel[1] * { s: 1e3, m: 6e4, h: 36e5, d: 864e5 }[rel[2]] : Date.parse(raw);
      if (Number.isNaN(this.at)) return;
      if (rel) el.setAttribute("datetime", new Date(this.at).toISOString());
      const tick2 = () => {
        el.textContent = ago(this.at);
      };
      tick2();
      const timer = setInterval(tick2, 3e4);
      this.own(() => clearInterval(timer));
      if (!el.title) el.title = new Date(this.at).toLocaleString(locale());
    }
  });
  function ago(at2) {
    const s3 = Math.round((+new Date(at2) - Date.now()) / 1e3), f = new Intl.RelativeTimeFormat(locale(), { numeric: "auto", style: "long" });
    for (const [u, n2] of [["year", 31536e3], ["month", 2592e3], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]]) if (Math.abs(s3) >= n2) return f.format(Math.trunc(s3 / n2), u);
    return f.format(0, "second");
  }
  register("notif", class extends Component {
    static defaults = { badge: "", empty: "" };
    constructor(el, o) {
      super(el, o);
      this.list = $(".rt-notif__list", el);
      this.view = "all";
      this.list.setAttribute("role", "list");
      this.items.forEach((x) => {
        x.setAttribute("role", "listitem");
      });
      this.none = h("p.rt-notif__empty", { hidden: true }, this.opts.empty || t("none"));
      this.list.after(this.none);
      this.own(() => this.none.remove());
      this.on(el, "click", (e) => {
        if (e.target.closest('[data-notif="read-all"]')) return this.readAll();
        const item = e.target.closest(".rt-notif__item");
        if (item) this.read(item);
      });
      this.on(el, "rt:change", (e) => {
        if (e.detail?.value) {
          this.view = e.detail.value;
          this.sync();
        }
      });
      this.sync();
    }
    get items() {
      return $$(".rt-notif__item", this.list);
    }
    get unread() {
      return this.items.filter((x) => "unread" in x.dataset).length;
    }
    read(item) {
      if (!("unread" in item.dataset)) return;
      delete item.dataset.unread;
      this.emit("read", { item });
      this.sync(true);
    }
    readAll() {
      this.items.forEach((x) => delete x.dataset.unread);
      this.emit("read", { item: null });
      this.sync();
    }
    /** notif.add({ title, text, icon, tone, time }) */
    add({ title, text, icon: ic = "bell", tone = "accent", time = Date.now() }) {
      const item = h("div.rt-notif__item", { role: "listitem", dataset: { unread: "" } }, h(`span.rt-chip-icon.rt-chip-icon--sm.rt-tone-${tone}`, null, icon(ic)), h("p.rt-notif__text", null, h("b", null, title), text && ` ${text}`), h("time.rt-notif__time", { datetime: new Date(time).toISOString(), dataset: { rt: "ago" } }, ago(time)));
      this.list.prepend(item);
      this.sync();
      this.emit("add", { item });
      return item;
    }
    sync(keep) {
      const n2 = this.unread;
      if (!keep) this.items.forEach((x) => {
        x.hidden = this.view === "unread" && !("unread" in x.dataset);
      });
      this.none.hidden = this.items.some((x) => !x.hidden);
      this.list.hidden = !this.none.hidden;
      $$('[data-notif="count"]', this.el).forEach((c) => {
        c.textContent = n2;
        c.hidden = !n2;
      });
      const all2 = $('[data-notif="read-all"]', this.el);
      if (all2) all2.disabled = !n2;
      if (this.opts.badge) $$(this.opts.badge).forEach((b) => {
        b.textContent = n2 > 99 ? "99+" : n2;
        b.hidden = !n2;
      });
      this.emit("count", { unread: n2 });
    }
  });

  // src/js/core/moods.js
  var f1 = (n2) => +n2.toFixed(1);
  function lobes(list, soft) {
    const n2 = list.length, cross = list.map(([a, b, r], i) => {
      const [c, d, s3] = list[(i + 1) % n2], dx = c - a, dy = d - b, D = Math.hypot(dx, dy), q = (r * r - s3 * s3 + D * D) / (2 * D), h2 = Math.sqrt(Math.max(0, r * r - q * q));
      return [a + (q * dx + h2 * dy) / D, b + (q * dy - h2 * dx) / D];
    });
    const on2 = ([x, y, r], a) => [f1(x + r * Math.cos(a)), f1(y + r * Math.sin(a))], ang = ([x, y], p) => Math.atan2(p[1] - y, p[0] - x);
    const arc = list.map((c, i) => {
      const e = soft / c[2], a = ang(c, cross[(i + n2 - 1) % n2]) + e;
      let b = ang(c, cross[i]) - e;
      while (b < a) b += 2 * Math.PI;
      return [on2(c, a), on2(c, b), b - a > Math.PI ? 1 : 0, c[2]];
    });
    return arc.map(([a, b, big, r], i) => `${i ? "" : `M${a}`}A${r},${r} 0 ${big} 1 ${b}Q${cross[i].map(f1)} ${arc[(i + 1) % n2][0]}`).join("") + "Z";
  }
  var ring = (n2, R, r, off = 0) => Array.from({ length: n2 }, (_, i) => {
    const a = off + i * 2 * Math.PI / n2;
    return [100 + Math.sin(a) * R, 100 - Math.cos(a) * R, r];
  });
  var oval = (r, k) => {
    let d = "";
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * 2 * Math.PI, c = Math.cos(a), s3 = Math.sin(a), p = 2 / k;
      d += `${i ? "L" : "M"}${f1(100 + Math.sign(c) * Math.abs(c) ** p * r)},${f1(100 + Math.sign(s3) * Math.abs(s3) ** p * r)}`;
    }
    return `${d}Z`;
  };
  function star() {
    const p = Array.from({ length: 10 }, (_, i) => {
      const a = i * Math.PI / 5, r = i % 2 ? 57 : 97;
      return [100 + Math.sin(a) * r, 105 - Math.cos(a) * r];
    });
    const mix2 = (a, b, t2) => [f1(a[0] + (b[0] - a[0]) * t2), f1(a[1] + (b[1] - a[1]) * t2)];
    return p.map((a, i) => {
      const k = i % 2 ? 0.34 : 0.44;
      return `${i ? "L" : "M"}${mix2(a, p[(i + 9) % 10], k)}Q${a.map(f1)} ${mix2(a, p[(i + 1) % 10], k)}`;
    }).join("") + "Z";
  }
  var SHAPES = {
    bulat: [oval(84, 2.12), "M40,72C46,52 60,37 80,30", [97, 25.5], 0],
    kotak: [oval(80, 4.4), "M34,66C35,46 45,35 62,33", [80, 32], 2],
    bunga: [lobes(ring(6, 52, 38, Math.PI / 6), 5), "M58,46C61,33 70,24 84,22", [101, 24], 4],
    awan: [lobes([[54, 118, 38], [72, 76, 36], [118, 66, 42], [154, 110, 36], [120, 136, 36], [84, 138, 34]], 4), "M49,72C53,57 61,49 74,46", [89, 48], 10],
    bintang: [star(), "M80,50C84,37 89,27 97,21", [73, 65], 12],
    tetes: ["M100,12C113,12 121,26 134,46C156,80 182,98 182,130C182,165 146,186 100,186C54,186 18,165 18,130C18,98 44,80 66,46C79,26 87,12 100,12Z", "M70,64C79,51 85,40 92,29", [61, 79], 24],
    hati: ["M100,180C64,158 14,124 14,78C14,46 38,26 64,26C82,26 94,34 100,46C106,34 118,26 136,26C162,26 186,46 186,78C186,124 136,158 100,180Z", "M30,76C31,56 42,43 60,40", [77, 43], -6],
    permen: [lobes(ring(10, 66, 24), 4), "M44,52C50,41 58,34 69,30", [87, 25], 2]
  };
  var ZERO = { ew: 7.5, et: -11, eb: 11, mw: 10, mt: 5, mb: 5, my: 0, sk: 0, ch: 0, br: 0, ba: 0, by: 0, lx: 0, ly: 0, tear: 0, zz: 0, handL: 0, handR: 0, heart: 0, cross: 0, shade: 0 };
  var MOODS = {
    biasa: {},
    senang: { ew: 10, et: -10, eb: -3, mw: 16, mt: 1, mb: 16, ch: 1 },
    girang: { ew: 12, et: -13, eb: -5, mw: 20, mt: -1, mb: 24, ch: 1, my: -1 },
    kaget: { ew: 9.5, et: -14, eb: 14, mw: 6.5, mt: -8, mb: 10, br: 1, by: -11, my: 3 },
    sedih: { ew: 7.5, et: -10, eb: 10, mw: 11, mt: -7, mb: -7, my: 5, br: 1, ba: -15, by: -2, tear: 1 },
    marah: { ew: 7.5, et: -6, eb: 10, mw: 12, mt: -6, mb: -5, my: 4, br: 1, ba: 18, by: 2 },
    tidur: { ew: 10, et: 4, eb: 8, mw: 4.5, mt: -3, mb: 5, zz: 1, ly: 0.25 },
    mikir: { ew: 7.5, et: -10, eb: 10, mw: 9, mt: 0, mb: 0, sk: 6, br: 1, ba: -7, by: -6, lx: 0.75, ly: -0.85 },
    malu: { ew: 10, et: 3, eb: 7, mw: 6, mt: 4, mb: 4, ch: 1.4, handL: 1, handR: 1 },
    intip: { ew: 7.5, et: -10, eb: 10, mw: 8, mt: 3, mb: 6, ch: 1.2, handL: 1, handR: 0.5 },
    naksir: { ew: 0, et: 0, eb: 0, mw: 15, mt: 1, mb: 16, ch: 1, heart: 1 },
    pusing: { ew: 0, et: 0, eb: 0, mw: 11, mt: 0, mb: 0, sk: 7, cross: 1 },
    mangap: { ew: 8.5, et: -13, eb: 13, mw: 27, mt: -9, mb: 41, my: -2, ch: 0.8, by: -8 },
    keren: { ew: 7.5, et: -10, eb: 10, mw: 12, mt: 2, mb: 6, sk: -3, shade: 1 }
  };
  var ALIAS = { normal: "biasa", happy: "senang", joy: "girang", shock: "kaget", wow: "kaget", sad: "sedih", angry: "marah", sleep: "tidur", think: "mikir", shy: "malu", peek: "intip", love: "naksir", dizzy: "pusing", cool: "keren", hungry: "mangap", success: "senang", danger: "sedih", warning: "kaget", info: "mikir" };
  var moodOf = (name) => MOODS[name] ? name : ALIAS[name] || "biasa";
  var SHAPE_ALIAS = { round: "bulat", circle: "bulat", square: "kotak", flower: "bunga", cloud: "awan", star: "bintang", drop: "tetes", heart: "hati", candy: "permen" };
  var shapeOf = (name) => SHAPES[name] ? name : SHAPE_ALIAS[name] || "";
  var pose = (name) => ({ ...ZERO, ...MOODS[moodOf(name)] });
  var HEART = "M0,9C-6,5 -11,0 -11,-5C-11,-10 -7,-12 -4,-12C-2,-12 0,-10 0,-8C0,-10 2,-12 4,-12C7,-12 11,-10 11,-5C11,0 6,5 0,9Z";
  var PAW = lobes([[-12, -7, 8.5], [1, -12, 9], [13.5, -5, 8], [9, 11, 11], [-7, 11, 12]], 2.4);
  var SELA = "M-5.5,-9L-4,0M7.5,-8.5L6,0.5";
  var lid = (w, t2, b) => `M${f1(-w)},0C${f1(-w)},${f1(t2 * 1.33)} ${f1(w)},${f1(t2 * 1.33)} ${f1(w)},0C${f1(w)},${f1(b * 1.33)} ${f1(-w)},${f1(b * 1.33)} ${f1(-w)},0Z`;
  var tr = (x, y, more = "") => `translate(${f1(x)} ${f1(y)})${more}`;
  var sc = (n2) => ` scale(${+Math.max(1e-3, n2).toFixed(3)})`;
  function parts(v, cy = 0, blink = 0) {
    const Y = 95 + cy, ox = v.lx * 14, oy = v.ly * 10, k = 1 - blink * 0.94, open2 = Math.max(0, Math.min(1, (v.eb - v.et - 13) / 5)) * (1 - blink), eye = v.ew > 1 ? 1 : 0;
    const L = [100 - 23 + ox, Y + oy], R = [100 + 23 + ox, Y + oy], wl = v.ew * (1 + v.lx * 0.12), wr = v.ew * (1 - v.lx * 0.12);
    const mx = 100 + ox * 1.1, my = Y + 26 + v.my + oy * 1.15, m = `M${f1(-v.mw)},0C${f1(-v.mw * 0.45)},${f1(v.mt * 1.33 - v.sk)} ${f1(v.mw * 0.45)},${f1(v.mt * 1.33 + v.sk)} ${f1(v.mw)},0C${f1(v.mw * 0.55)},${f1(v.mb * 1.33 + v.sk)} ${f1(-v.mw * 0.55)},${f1(v.mb * 1.33 - v.sk)} ${f1(-v.mw)},0Z`;
    const ink = "var(--j-ink)", line = { fill: "none", stroke: ink, "stroke-width": 5.5, "stroke-linecap": "round" }, solid = { fill: ink, stroke: ink, "stroke-width": 5, "stroke-linejoin": "round" };
    const cheek = { rx: 11, ry: 7, fill: "#ff4d6d" }, glint = { rx: 3, ry: 4, fill: "#fff" }, paw = { d: PAW, fill: "var(--j-paw)", stroke: "var(--j-edge)", "stroke-width": 3, "stroke-linejoin": "round" }, sela = { d: SELA, fill: "none", stroke: "var(--j-edge)", "stroke-width": 3, "stroke-linecap": "round" };
    const hand = (side, h2) => tr(100 + side * (24 + (1 - h2) * 30) + ox * 0.8, Y + oy * 0.6 + 2 + (1 - h2) * 46, ` rotate(${side * (-10 + (1 - h2) * 34)}) scale(${side * -1.12} 1.12)`);
    return [
      ["pipiL", "ellipse", cheek, { transform: tr(100 - 45 + ox * 0.9, Y + 17 + oy) }, 0.5 * v.ch],
      ["pipiR", "ellipse", cheek, { transform: tr(100 + 45 + ox * 0.9, Y + 17 + oy) }, 0.5 * v.ch],
      ["mulut", "path", { ...solid, "stroke-linecap": "round" }, { d: m, transform: tr(mx, my) }, 1],
      ["lidah", "ellipse", { rx: 9, ry: 7, fill: "#ff7d97" }, { transform: tr(mx, my + v.mb * 0.86, sc(Math.min(1, Math.max(0, (v.mb - v.mt - 9) / 9)))) }, v.mb - v.mt > 9 ? 1 : 0],
      ["mataL", "path", solid, { d: lid(wl, v.et * k, v.eb * k), transform: tr(...L) }, eye],
      ["mataR", "path", solid, { d: lid(wr, v.et * k, v.eb * k), transform: tr(...R) }, eye],
      ["kilapL", "ellipse", glint, { transform: tr(L[0] - wl * 0.34 + v.lx * 2, L[1] + v.et * 0.42, sc(open2)) }, open2 * eye],
      ["kilapR", "ellipse", glint, { transform: tr(R[0] - wr * 0.34 + v.lx * 2, R[1] + v.et * 0.42, sc(open2)) }, open2 * eye],
      ["hatiL", "path", { d: HEART, fill: "#ff1f55" }, { transform: tr(...L, sc(v.heart * 1.35)) }, v.heart],
      ["hatiR", "path", { d: HEART, fill: "#ff1f55" }, { transform: tr(...R, sc(v.heart * 1.35)) }, v.heart],
      ["silangL", "path", { ...line, d: "M-7,-7L7,7M7,-7L-7,7" }, { transform: tr(...L, sc(v.cross)) }, v.cross],
      ["silangR", "path", { ...line, d: "M-7,-7L7,7M7,-7L-7,7" }, { transform: tr(...R, sc(v.cross)) }, v.cross],
      ["alisL", "path", { ...line, d: "M-9,0Q0,-3 9,0" }, { transform: tr(L[0], L[1] - 23 + v.by, ` rotate(${f1(v.ba)})`) }, v.br],
      ["alisR", "path", { ...line, d: "M-9,0Q0,-3 9,0" }, { transform: tr(R[0], R[1] - 23 + v.by, ` rotate(${f1(-v.ba)})`) }, v.br],
      ["air", "path", { d: "M0,-10C4,-3 7,0 7,5A7,7 0 0 1 -7,5C-7,0 -4,-3 0,-10Z", fill: "#8fdcff", stroke: "#fff", "stroke-width": 1.5 }, { transform: tr(R[0] + 8, R[1] + 20, sc(v.tear)) }, v.tear],
      ["kaca", "path", { d: "M-40,-12H40L37,6C36,14 29,17 21,17H17C10,17 5,12 4,4L3,-1H-3L-4,4C-5,12 -10,17 -17,17H-21C-29,17 -36,14 -37,6ZM-29,-6L-20,-6L-27,8ZM12,-6L21,-6L14,8Z", fill: "#17101f", "fill-rule": "evenodd" }, { transform: tr(100 + ox, Y + oy - 1 - (1 - v.shade) * 40) }, v.shade],
      ["zzz", "path", { fill: "none", stroke: "var(--rt-ink)", "stroke-width": 5, "stroke-linecap": "round", "stroke-linejoin": "round", d: "M0,0h9l-9,9h9M17,-17h12l-12,12h12M38,-38h15l-15,15h15" }, { transform: tr(146, 40, sc(v.zz)) }, v.zz],
      ["tanganL", "path", paw, { transform: hand(-1, v.handL) }, Math.min(1, v.handL * 3)],
      ["selaL", "path", sela, { transform: hand(-1, v.handL) }, Math.min(1, v.handL * 3)],
      ["tanganR", "path", paw, { transform: hand(1, v.handR) }, Math.min(1, v.handR * 3)],
      ["selaR", "path", sela, { transform: hand(1, v.handR) }, Math.min(1, v.handR * 3)]
    ];
  }

  // src/js/components/face.js
  var NS2 = "http://www.w3.org/2000/svg";
  var s2 = (tag, attrs = {}, ...kids) => {
    const e = document.createElementNS(NS2, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    e.append(...kids);
    return e;
  };
  var put = (e, k, x) => {
    const was = e.rt ??= {};
    if (was[k] !== x) {
      was[k] = x;
      e.setAttribute(k, x);
    }
  };
  var BLINK = [0.55, 1, 1, 0.6, 0.25, 0];
  var wet = /* @__PURE__ */ new Set();
  var booked = false;
  var book = () => {
    if (wet.size && !booked) {
      booked = true;
      requestAnimationFrame(paint2);
    }
  };
  function paint2(now) {
    booked = false;
    for (const f of wet) if (now - f.at > 12) {
      f.at = now;
      wet.delete(f);
      f.draw();
    }
    book();
  }
  var all = /* @__PURE__ */ new Set();
  var owner = /* @__PURE__ */ new WeakMap();
  var px = 0;
  var py = 0;
  var queued = false;
  var sight;
  function wire2() {
    if (sight) return;
    sight = new IntersectionObserver((list) => {
      for (const e of list) {
        const f = owner.get(e.target);
        if (f) {
          f.seen = e.isIntersecting;
          e.target.toggleAttribute("data-live", f.seen);
        }
      }
    }, { rootMargin: "160px" });
    document.addEventListener("pointermove", (e) => {
      px = e.clientX;
      py = e.clientY;
      if (!queued) {
        queued = true;
        requestAnimationFrame(follow2);
      }
    }, { passive: true });
    document.addEventListener("pointerleave", () => {
      for (const f of all) f.look(0, 0);
    });
  }
  function follow2() {
    queued = false;
    const list = [...all].filter((f) => f.seen && f.opts.look && !f.busy), box = list.map((f) => f.el.getBoundingClientRect());
    list.forEach((f, i) => {
      const r = box[i];
      if (r.width) f.gaze(px, py, r);
    });
  }
  register("face", class extends Component {
    static defaults = { mood: "biasa", shape: "bulat", look: true, poke: true, idle: 0, watch: "" };
    constructor(el, o) {
      super(el, o);
      wire2();
      all.add(this);
      this.base = moodOf(this.opts.mood);
      this.now = this.base;
      this.blink = 0;
      this.seen = false;
      this.pokes = [];
      this.at = 0;
      const id = uid("muka");
      const body = s2("svg", { viewBox: "0 0 200 200", class: "rt-face__body", "aria-hidden": "true" });
      body.innerHTML = `<defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--j-top)"/><stop offset=".62" stop-color="var(--j)"/></linearGradient><radialGradient id="${id}b" cx=".5" cy="1.02" r=".64"><stop offset="0" stop-color="var(--j-glow)"/><stop offset=".34" stop-color="var(--j-glow)" stop-opacity=".86"/><stop offset="1" stop-color="var(--j-glow)" stop-opacity="0"/></radialGradient><linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset=".42" stop-color="var(--j-rim)" stop-opacity="0"/><stop offset=".86" stop-color="var(--j-rim)"/></linearGradient><clipPath id="${id}d"><path data-b/></clipPath><filter id="${id}e" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter></defs><path data-b fill="url(#${id}a)"/><path data-b fill="url(#${id}b)"/><g clip-path="url(#${id}d)"><path data-b fill="none" stroke="var(--j-edge)" stroke-width="12" opacity=".5" filter="url(#${id}e)"/><path data-b fill="none" stroke="url(#${id}c)" stroke-width="15" filter="url(#${id}e)" transform="translate(0 -5)"/></g><path fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity="calc(.94*var(--rt-gloss))"/><circle r="5.6" fill="#fff"/>`;
      this.skin = { body: [...body.querySelectorAll("[data-b]")], shine: body.lastElementChild.previousElementSibling, dot: body.lastElementChild };
      this.art = s2("svg", { viewBox: "0 0 200 200", class: "rt-face__art", "aria-hidden": "true" });
      this.map = /* @__PURE__ */ new Map();
      for (const [name, tag, fixed] of parts(pose("biasa"))) {
        const e = s2(tag, fixed);
        this.map.set(name, e);
        this.art.append(e);
      }
      this.rig = document.createElement("span");
      this.rig.className = "rt-face__rig";
      this.rig.append(body, this.art);
      this.cast = document.createElement("span");
      this.cast.className = "rt-face__cast";
      el.replaceChildren(this.cast, this.rig);
      if (!el.hasAttribute("role")) {
        if (el.hasAttribute("aria-label")) el.setAttribute("role", "img");
        else el.setAttribute("aria-hidden", "true");
      }
      const later = () => {
        wet.add(this);
        book();
      };
      this.face = spring(pose(this.base), later, { stiff: 300, damp: 21 });
      this.look0 = spring({ x: 0, y: 0 }, later, { stiff: 170, damp: 20 });
      this.body = spring({ sq: 0, r: 0, x: 0, y: 0 }, (v) => this.move(v), { stiff: 330, damp: 11 });
      this.shape(this.opts.shape);
      this.face.set(pose(this.base));
      this.move(this.body.v);
      owner.set(el, this);
      sight.observe(el);
      const mo = new MutationObserver(() => {
        const m = moodOf(el.dataset.mood || "biasa");
        if (m !== this.base) this.mood(m);
        this.shape(el.dataset.shape);
      });
      mo.observe(el, { attributes: true, attributeFilter: ["data-mood", "data-shape"] });
      this.own(() => {
        sight.unobserve(el);
        owner.delete(el);
        mo.disconnect();
        all.delete(this);
        wet.delete(this);
        clearTimeout(this.t1);
        clearTimeout(this.t2);
        clearTimeout(this.t3);
        clearTimeout(this.t4);
        clearTimeout(this.t5);
        this.face.stop();
        this.look0.stop();
        this.body.stop();
        el.removeAttribute("data-live");
        el.replaceChildren();
      });
      this.wink();
      if (this.opts.poke) this.on(el, "pointerdown", (e) => {
        if (!e.button) this.poke(e);
      });
      if (this.opts.idle) this.nap();
      if (this.opts.watch) this.watch(this.opts.watch);
    }
    draw() {
      const v = { ...this.face.v };
      v.lx = clamp(v.lx + this.look0.v.x, -1.15, 1.15);
      v.ly = clamp(v.ly + this.look0.v.y, -1.15, 1.15);
      for (const [name, , , move, show] of parts(v, this.cy, this.blink)) {
        const e = this.map.get(name), on2 = show >= 0.02;
        if (e.rtOn !== on2) {
          e.rtOn = on2;
          e.style.display = on2 ? "" : "none";
        }
        if (!on2) continue;
        put(e, "opacity", +Math.min(1, show).toFixed(2));
        for (const k in move) put(e, k, move[k]);
      }
    }
    move({ sq, r, x, y }) {
      this.rig.style.transform = `translate(${x.toFixed(2)}%, ${y.toFixed(2)}%) rotate(${r.toFixed(2)}deg) scale(${(1 + sq * 0.01).toFixed(4)}, ${(1 - sq * 0.0115).toFixed(4)})`;
      this.cast.style.transform = `translateX(${x.toFixed(2)}%) scale(${clamp(1 + y * 0.012 + sq * 6e-3, 0.4, 1.3).toFixed(3)})`;
    }
    /** Ganti suasana hati. mood('kaget', 800) kembali sendiri setelah 800 ms */
    mood(name, ms) {
      const m = moodOf(name);
      clearTimeout(this.t2);
      if (!ms) {
        this.base = m;
        if (this.el.dataset.mood !== m) this.el.dataset.mood = m;
      } else this.t2 = setTimeout(() => this.mood(this.base), ms);
      if (m !== this.now) {
        this.now = m;
        this.face.to(pose(m));
        this.body.kick({ sq: ms ? 90 : 130 });
        this.emit("mood", { mood: m });
      }
      return this;
    }
    /** Ganti badan: penyok dulu, lalu mengembang jadi bentuk baru */
    shape(name) {
      name = shapeOf(name) || (this.form ? "" : "bulat");
      if (!name || name === this.form) return this;
      const first = !this.form, [d, shine, [x, y], cy] = SHAPES[name];
      this.form = name;
      if (!first && this.el.dataset.shape !== name) this.el.dataset.shape = name;
      const put2 = () => {
        this.skin.body.forEach((p) => p.setAttribute("d", d));
        this.skin.shine.setAttribute("d", shine);
        this.skin.dot.setAttribute("cx", x);
        this.skin.dot.setAttribute("cy", y);
        this.cy = cy;
        this.draw();
      };
      clearTimeout(this.t4);
      if (first || reducedMotion()) put2();
      else {
        this.body.kick({ sq: 700 });
        this.t4 = setTimeout(put2, 80);
      }
      return this;
    }
    /** Lirik ke titik layar */
    gaze(x, y, r = this.el.getBoundingClientRect()) {
      const dx = x - r.left - r.width / 2, dy = y - r.top - r.height / 2, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
      this.look(dx / d * k, dy / d * k);
    }
    look(x, y) {
      if (this.now === "tidur") {
        x = 0;
        y = 0;
      }
      this.look0.to({ x: x * 0.95, y: y * 0.9 });
      return this;
    }
    squish(power = 1) {
      this.body.kick({ sq: 420 * power });
      return this;
    }
    hop(power = 1) {
      this.body.kick({ y: -560 * power, sq: -160 * power });
      return this;
    }
    shake() {
      this.body.kick({ r: 260, x: 190 });
      return this;
    }
    nod() {
      this.look0.kick({ y: 14 });
      return this;
    }
    poke(e) {
      const t2 = performance.now();
      this.pokes = [...this.pokes.filter((x) => t2 - x < 2600), t2];
      const r = this.el.getBoundingClientRect(), side = e?.clientX ? clamp((e.clientX - r.left) / r.width - 0.5, -0.5, 0.5) : 0;
      this.squish(1.15);
      this.body.kick({ r: -side * 220 });
      blip("colek");
      if (this.pokes.length > 5) {
        this.mood("marah", 2200);
        this.shake();
        this.pokes = [];
      } else {
        this.mood("kaget", 420);
        clearTimeout(this.t3);
        this.t3 = setTimeout(() => {
          if (this.now !== "marah") this.mood("girang", 1100);
        }, 430);
      }
      this.emit("poke", { count: this.pokes.length });
    }
    wink() {
      this.t1 = setTimeout(() => {
        this.wink();
        if (!this.seen || document.hidden || reducedMotion()) return;
        let n2 = 0;
        const next = () => {
          this.blink = BLINK[n2++];
          this.draw();
          if (n2 < BLINK.length) this.t5 = setTimeout(next, 32);
        };
        next();
      }, 1800 + Math.random() * 4200);
    }
    /** Tertidur bila pointer dan papan ketik diam selama `idle` detik */
    nap() {
      const ms = Math.max(3, this.opts.idle) * 1e3;
      let last2 = performance.now(), asleep = false;
      const wake = () => {
        last2 = performance.now();
        if (asleep) {
          asleep = false;
          this.mood("kaget", 500);
          this.hop(0.6);
        }
      };
      this.on(document, "pointermove pointerdown keydown", wake, { passive: true });
      const id = setInterval(() => {
        if (!asleep && performance.now() - last2 > ms && this.now === this.base) {
          asleep = true;
          this.now = "tidur";
          this.face.to(pose("tidur"));
          this.look(0, 0);
        }
      }, 1e3);
      this.own(() => clearInterval(id));
    }
    /** Menonton formulir: melirik ke kursor teks, tutup mata saat sandi diketik, sedih saat ada yang salah */
    watch(target) {
      const box = $(target);
      if (!box) return;
      const pen2 = document.createElement("canvas").getContext("2d");
      const secret = (i) => i.type === "password" || i.dataset.rtSecret !== void 0;
      const react = (i) => {
        if (!i.matches?.("input, textarea")) return;
        this.busy = true;
        const isPass = secret(i) || i.closest('[data-rt~="password"]');
        if (isPass) {
          this.mood(i.type === "password" ? "malu" : "intip");
          this.look0.to({ x: i.type === "password" ? 0 : 0.2, y: 0.2 });
          return;
        }
        const r = i.getBoundingClientRect(), css = getComputedStyle(i);
        pen2.font = css.font;
        const upto = i.value.slice(0, i.selectionEnd ?? void 0);
        this.mood(this.opts.mood);
        this.gaze(Math.min(r.right, r.left + parseFloat(css.paddingLeft) + pen2.measureText(upto).width), r.top + r.height / 2);
      };
      this.on(box, "focusin input click keyup", (e) => react(e.target));
      this.on(box, "rt:peek", (e) => react($("input", e.target)));
      this.on(box, "focusout", () => {
        setTimeout(() => {
          if (!box.contains(document.activeElement)) {
            this.busy = false;
            this.look(0, 0);
            this.mood(this.opts.mood);
          }
        }, 60);
      });
      this.on(box, "rt:invalid", () => {
        this.mood("sedih", 2200);
        this.shake();
      });
      this.on(box, "invalid", () => {
        this.mood("sedih", 2200);
        this.shake();
      }, { capture: true });
    }
  });
  var moods = Object.keys(MOODS);
  var shapes = Object.keys(SHAPES);

  // src/js/components/effects.js
  var sight2;
  upgrade(".rt-slide__text, .rt-sticker--holo", (el) => (sight2 ??= new IntersectionObserver((list) => {
    for (const e of list) e.target.style.animationPlayState = e.isIntersecting ? "" : "paused";
  })).observe(el));
  register("pointer", class extends Component {
    constructor(el, o) {
      super(el, o);
      const many = !el.matches(".rt-card--spot, .rt-card--tilt, .rt-fx-trace, .rt-btn");
      const list = () => many ? [...el.querySelectorAll(".rt-card--spot, .rt-card--tilt")] : [el];
      let frame2, cards = [];
      this.on(el, "pointerenter", (e) => {
        if (e.pointerType !== "touch") cards = list().map((c) => [c, null]);
      });
      this.on(el, "pointermove", (e) => {
        if (e.pointerType === "touch") return;
        if (!cards.length) cards = list().map((c) => [c, null]);
        const { clientX: x, clientY: y } = e;
        cancelAnimationFrame(frame2);
        frame2 = requestAnimationFrame(() => {
          const rects = cards.map(([c]) => c.getBoundingClientRect()), still = reducedMotion();
          cards.forEach(([c], i) => {
            const r = rects[i], s3 = c.style, over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
            s3.setProperty("--rt-px", `${(x - r.left).toFixed(1)}px`);
            s3.setProperty("--rt-py", `${(y - r.top).toFixed(1)}px`);
            s3.setProperty("--rt-pon", 1);
            if (c.matches(".rt-card--tilt")) {
              s3.setProperty("--rt-rx", over && !still ? clamp((y - r.top) / r.height * 2 - 1, -1, 1).toFixed(3) : 0);
              s3.setProperty("--rt-ry", over && !still ? clamp((x - r.left) / r.width * 2 - 1, -1, 1).toFixed(3) : 0);
            }
            c.dataset.pointer = "on";
          });
        });
      }, { passive: true });
      this.on(el, "pointerleave", () => {
        cancelAnimationFrame(frame2);
        for (const [c] of cards) {
          c.style.setProperty("--rt-pon", 0);
          c.style.setProperty("--rt-rx", 0);
          c.style.setProperty("--rt-ry", 0);
          delete c.dataset.pointer;
        }
        cards = [];
      });
    }
  });
  register("magnet", class extends Component {
    static defaults = { pull: 0.22, reach: 28 };
    constructor(el, o) {
      super(el, o);
      const { pull, reach } = this.opts;
      let on2 = false;
      const rest = () => {
        if (!on2) return;
        on2 = false;
        el.style.transition = "translate var(--rt-t-4) var(--rt-spring)";
        el.style.translate = "";
      };
      this.on(document, "pointermove", (e) => {
        if (e.pointerType !== "mouse" || reducedMotion()) return;
        const r = el.getBoundingClientRect(), tx = parseFloat(el.style.translate) || 0, ty = parseFloat(el.style.translate.split(" ")[1]) || 0;
        const l = r.left - tx, tp = r.top - ty;
        if (e.clientX < l - reach || e.clientX > l + r.width + reach || e.clientY < tp - reach || e.clientY > tp + r.height + reach) return rest();
        on2 = true;
        el.style.transition = "translate 90ms linear";
        el.style.translate = `${((e.clientX - l - r.width / 2) * pull).toFixed(1)}px ${((e.clientY - tp - r.height / 2) * pull).toFixed(1)}px`;
      }, { passive: true });
      this.own(() => {
        el.style.translate = "";
      });
    }
  });
  register("hold", class extends Component {
    static defaults = { hold: 900, confirm: "" };
    constructor(el, o) {
      super(el, o);
      let raf0, rest = 0, from = 0, p = 0, dir = 0, last2 = 0, calm = 2, touched = 0;
      const paint3 = () => el.style.setProperty("--rt-hold", p.toFixed(4));
      const finish = () => {
        dir = -1;
        p = 1;
        paint3();
        navigator.vibrate?.(12);
        delete el.dataset.holding;
        this.emit("hold");
        rest = setTimeout(() => {
          last2 = performance.now();
          raf0 = requestAnimationFrame(loop);
        }, 350);
      };
      const loop = (now) => {
        const dt = Math.max(0, now - last2);
        last2 += dt;
        calm = dt > 120 ? 0 : calm + 1;
        p = dir > 0 ? (last2 - from) / this.opts.hold : Math.max(0, p - dt / 260);
        if (dir > 0 && p >= 1) {
          if (calm > 1) return finish();
          p = 0.99;
        }
        paint3();
        if (dir > 0 || p > 0) raf0 = requestAnimationFrame(loop);
      };
      const start2 = (e) => {
        if (dir > 0 || el.disabled) return;
        clearTimeout(rest);
        p = 0;
        dir = 1;
        calm = 2;
        from = last2 = e.timeStamp;
        touched = performance.now();
        el.dataset.holding = "";
        cancelAnimationFrame(raf0);
        raf0 = requestAnimationFrame(loop);
      };
      const stop = (e) => {
        if (dir <= 0) return;
        const held = e.timeStamp - from;
        cancelAnimationFrame(raf0);
        if (held >= this.opts.hold && /up$/.test(e.type)) return finish();
        dir = -1;
        delete el.dataset.holding;
        last2 = performance.now();
        raf0 = requestAnimationFrame(loop);
        this.emit("holdcancel", { held });
      };
      this.on(el, "pointerdown", (e) => {
        if (!e.button) {
          el.setPointerCapture(e.pointerId);
          start2(e);
        }
      });
      this.on(el, "pointerup pointercancel blur", stop);
      this.on(el, "keydown", (e) => {
        if ((e.key === " " || e.key === "Enter") && !e.repeat) {
          e.preventDefault();
          start2(e);
        } else if (e.key === " " || e.key === "Enter") e.preventDefault();
      });
      this.on(el, "keyup", (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          stop(e);
        }
      });
      this.on(el, "contextmenu", (e) => {
        if (dir > 0) e.preventDefault();
      });
      this.on(el, "click", async (e) => {
        if (e.detail === 0 && performance.now() - touched > 1500) {
          if (await confirm({ title: this.opts.confirm || el.textContent.trim(), confirm: t("confirm"), tone: "danger" })) this.emit("hold");
        }
      });
      this.own(() => {
        cancelAnimationFrame(raf0);
        clearTimeout(rest);
      });
      paint3();
    }
  });

  // src/js/components/fun.js
  function magnify(cmp, list, reach) {
    const { el } = cmp, puts = list.map((i) => spring({ k: 0 }, (v) => i.style.setProperty("--near", v.k.toFixed(3)), { stiff: 300, damp: 20 }));
    let mid = [];
    cmp.on(el, "pointerenter", () => {
      const r = el.getBoundingClientRect();
      mid = list.map((i) => {
        const b = i.getBoundingClientRect();
        return b.left + b.width / 2 - r.left - r.width / 2;
      });
    });
    cmp.on(el, "pointermove", (e) => {
      if (e.pointerType === "touch" || !mid.length) return;
      const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2;
      puts.forEach((p, i) => {
        const k = clamp(1 - Math.abs(x - mid[i]) / reach, 0, 1);
        p.to({ k: k * k * (3 - 2 * k) });
      });
    }, { passive: true });
    cmp.on(el, "pointerleave", () => puts.forEach((p) => p.to({ k: 0 })));
    cmp.own(() => puts.forEach((p) => p.stop()));
  }
  register("react", class extends Component {
    constructor(el, o) {
      super(el, o);
      const items = $$("label", el), face = (l) => {
        const f = $(".rt-face", l);
        return f && get(f, "face");
      };
      magnify(this, items, 110);
      this.on(el, "change", (e) => {
        const l = e.target.closest("label"), f = face(l);
        if (!f) return;
        f.hop();
        f.squish(0.5);
        burst(l, { count: 13, power: 0.8 });
        blip("hore");
        this.emit("react", { value: e.target.value });
      });
    }
    get value() {
      return $("input:checked", this.el)?.value ?? "";
    }
  });
  register("dock", class extends Component {
    constructor(el, o) {
      super(el, o);
      magnify(this, $$(".rt-dock__item", el), 130);
      this.on(el, "click", (e) => {
        const i = e.target.closest(".rt-dock__item");
        if (!i) return;
        const cur = $(".rt-dock__item[aria-current]", el);
        if (!reducedMotion()) i.animate([{ translate: "0 0", easing: "cubic-bezier(.2,.8,.4,1)" }, { translate: "0 -26px", easing: "cubic-bezier(.6,0,.8,.3)" }, { translate: "0 0", easing: "cubic-bezier(.2,.8,.4,1)" }, { translate: "0 -9px", easing: "cubic-bezier(.6,0,.8,.3)" }, { translate: "0 0" }], { duration: 700 });
        if (i.matches("button") && i !== cur) {
          cur?.removeAttribute("aria-current");
          i.setAttribute("aria-current", "true");
          this.emit("change", { item: i, value: i.dataset.value ?? i.textContent.trim() });
        }
      });
    }
  });
  register("deck", class extends Component {
    static defaults = { left: "", right: "" };
    constructor(el, o) {
      super(el, o);
      const p = this.opts;
      this.pile = $(".rt-deck__pile", el);
      this.gone = [];
      this.stamp = { left: h("b.rt-deck__stamp", { dataset: { side: "left" }, "aria-hidden": "true" }, p.left || t("skip")), right: h("b.rt-deck__stamp", { dataset: { side: "right" }, "aria-hidden": "true" }, p.right || t("want")) };
      const a = { tabindex: "0", role: "group", "aria-roledescription": t("deck") };
      for (const k in a) if (!this.pile.hasAttribute(k)) this.pile.setAttribute(k, a[k]);
      this.on(this.pile, "pointerdown", (e) => this.grab(e));
      this.on(this.pile, "keydown", (e) => {
        if (e.target !== this.pile) return;
        const d = { ArrowLeft: "left", ArrowRight: "right" }[e.key];
        if (d) {
          e.preventDefault();
          this.swipe(d);
        } else if (e.key === "Backspace" || e.key.toLowerCase() === "z" && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          this.undo();
        }
      });
      this.on(el, "click", (e) => {
        const b = e.target.closest("[data-swipe]");
        if (b) {
          if (b.dataset.swipe === "undo") this.undo();
          else this.swipe(b.dataset.swipe);
        }
      });
      this.own(() => {
        Object.values(this.stamp).forEach((x) => x.remove());
      });
      this.sync();
    }
    get cards() {
      return $$(".rt-deck__card", this.pile).filter((c) => !this.gone.includes(c));
    }
    sync() {
      const left = this.cards;
      left.forEach((c, i) => {
        c.style.setProperty("--i", i);
        c.inert = i > 0;
        c.toggleAttribute("data-top", !i);
      });
      this.gone.forEach((c) => {
        c.inert = true;
        c.removeAttribute("data-top");
      });
      if (left[0]) left[0].append(this.stamp.left, this.stamp.right);
      this.pull(0);
      this.el.toggleAttribute("data-empty", !left.length);
      $$("[data-swipe]", this.el).forEach((b) => {
        b.disabled = b.dataset.swipe === "undo" ? !this.gone.length : !left.length;
      });
    }
    pull(k) {
      this.el.style.setProperty("--pull", clamp(k, -1, 1).toFixed(3));
    }
    grab(e) {
      const c = this.cards[0];
      if (!c || e.button || !c.contains(e.target) || e.target.closest("a, button, input")) return;
      const { clientX: x0, clientY: y0 } = e, r = c.getBoundingClientRect(), low = y0 > r.top + r.height / 2 ? -1 : 1;
      let dx = 0, dy = 0, vx = 0, last2 = x0, at2 = e.timeStamp, on2 = false;
      const move = (ev) => {
        dx = ev.clientX - x0;
        dy = ev.clientY - y0;
        const now = ev.timeStamp;
        if (now > at2) {
          vx = vx * 0.6 + (ev.clientX - last2) / (now - at2) * 0.4;
          last2 = ev.clientX;
          at2 = now;
        }
        if (!on2) {
          if (Math.abs(dx) < 6) return;
          on2 = true;
          try {
            this.pile.setPointerCapture(e.pointerId);
          } catch {
          }
          c.dataset.drag = "";
        }
        c.style.translate = `${dx}px ${dy * 0.6}px`;
        c.style.rotate = `${(dx * 0.055 * low).toFixed(2)}deg`;
        this.pull(dx / 110);
      };
      const up = (ev) => {
        ac.abort();
        delete c.dataset.drag;
        if (!on2) return;
        if (ev.timeStamp - at2 > 90) vx = 0;
        if (ev.type === "pointerup" && (Math.abs(dx) > 110 || Math.abs(vx) > 0.55 && Math.sign(vx) === Math.sign(dx))) return this.swipe(dx > 0 ? "right" : "left", { dx, dy: dy * 0.6, r: dx * 0.055 * low });
        c.style.translate = c.style.rotate = "";
        this.pull(0);
        blip("lepas");
      };
      const ac = new AbortController(), s3 = { signal: ac.signal };
      this.pile.addEventListener("pointermove", move, s3);
      this.pile.addEventListener("pointerup", up, s3);
      this.pile.addEventListener("pointercancel", up, s3);
      this.own(() => ac.abort());
    }
    swipe(dir, from = { dx: 0, dy: 0, r: 0 }) {
      const c = this.cards[0];
      if (!c) return;
      const side = dir === "right" ? 1 : -1, value = c.dataset.value ?? "";
      if (!this.emit("swipe", { dir, value, card: c, left: this.cards.length - 1 }, true)) {
        c.style.translate = c.style.rotate = "";
        this.pull(0);
        return;
      }
      this.pull(side);
      c.dataset.gone = dir;
      this.gone.push(c);
      blip(side > 0 ? "hore" : "mati");
      const a = c.animate([{ translate: `${from.dx}px ${from.dy}px`, rotate: `${from.r}deg` }, { translate: `${side * (c.offsetWidth * 1.25 + 90)}px ${from.dy + 40}px`, rotate: `${side * 24}deg` }], { duration: reducedMotion() ? 1 : 460, easing: "cubic-bezier(.3,.6,.5,1)", fill: "forwards" });
      c.style.translate = c.style.rotate = "";
      a.finished.then(() => {
        if (this.gone.includes(c)) c.hidden = true;
        a.cancel();
      }, () => {
      });
      announce(`${side > 0 ? this.stamp.right.textContent : this.stamp.left.textContent}: ${value || c.textContent.trim().slice(0, 40)}`);
      setTimeout(() => this.sync(), reducedMotion() ? 0 : 90);
      if (this.cards.length === 0) this.emit("empty");
    }
    undo() {
      const c = this.gone.pop();
      if (!c) return;
      const side = c.dataset.gone === "right" ? 1 : -1;
      delete c.dataset.gone;
      c.hidden = false;
      c.getAnimations().forEach((a) => a.cancel());
      this.sync();
      blip("lepas");
      if (!reducedMotion()) c.animate([{ translate: `${side * (c.offsetWidth * 1.2 + 60)}px 30px`, rotate: `${side * 22}deg` }, { translate: "0 0", rotate: "0deg" }], { duration: 640, easing: getComputedStyle(c).getPropertyValue("--rt-spring-soft") || "ease-out" });
      this.emit("undo", { value: c.dataset.value ?? "", card: c });
    }
  });
  register("scratch", class extends Component {
    static defaults = { label: "", at: 0.5, brush: 26 };
    constructor(el, o) {
      super(el, o);
      this.open = false;
      this.under = $(":scope > *", el);
      if (this.under) this.under.inert = true;
      this.cv = h("canvas.rt-scratch__foil", { "aria-hidden": "true" });
      this.key = h("button.rt-btn.rt-btn--sm.rt-scratch__key", { type: "button", onClick: () => this.reveal() }, t("reveal"));
      el.append(this.cv, this.key);
      this.g = this.cv.getContext("2d", { willReadFrequently: true });
      const ro = new ResizeObserver(() => {
        if (!this.touched) this.foil();
      });
      ro.observe(el);
      this.on(document.documentElement, "rt:theme", () => {
        if (!this.touched) raf(() => this.foil());
      });
      document.fonts?.ready.then(() => {
        if (!this.touched && !this.open) this.foil();
      });
      let last2 = null, n2 = 0;
      this.on(this.cv, "pointerdown", (e) => {
        if (e.button) return;
        this.cv.setPointerCapture(e.pointerId);
        this.touched = true;
        el.dataset.on = "";
        last2 = this.at(e);
        this.rub(last2, last2);
      });
      this.on(this.cv, "pointermove", (e) => {
        if (!last2) return;
        const p = this.at(e);
        this.rub(last2, p);
        last2 = p;
        if (++n2 % 4 === 0) this.dust(p);
        if (n2 % 7 === 0) blip("lepas");
        if (n2 % 6 === 0 && this.clear() > this.opts.at) this.reveal();
      });
      this.on(this.cv, "pointerup pointercancel", () => {
        last2 = null;
        delete el.dataset.on;
        if (this.clear() > this.opts.at) this.reveal();
      });
      this.own(() => {
        ro.disconnect();
        this.cv.remove();
        this.key.remove();
        if (this.under) this.under.inert = false;
      });
      this.foil();
    }
    at(e) {
      const r = this.cv.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    }
    foil() {
      const { cv, g, el } = this, w = el.clientWidth, hh = el.clientHeight, d = Math.min(2, devicePixelRatio || 1);
      if (!w || !hh || this.open) return;
      cv.width = w * d;
      cv.height = hh * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      g.globalCompositeOperation = "source-over";
      const css = getComputedStyle(el), c = (n2) => css.getPropertyValue(n2).trim(), a = g.createLinearGradient(0, 0, 0, hh);
      a.addColorStop(0, css.getPropertyValue("--j"));
      a.addColorStop(1, c("--rt-foil-lit") || css.getPropertyValue("--j"));
      g.fillStyle = a;
      g.fillRect(0, 0, w, hh);
      g.globalAlpha = 0.16;
      g.fillStyle = "#fff";
      for (let i = -hh; i < w + hh; i += 34) {
        g.beginPath();
        g.moveTo(i, hh);
        g.lineTo(i + 15, hh);
        g.lineTo(i + 15 + hh * 0.6, 0);
        g.lineTo(i + hh * 0.6, 0);
        g.fill();
      }
      g.globalAlpha = 1;
      g.strokeStyle = "#fff";
      g.lineCap = "round";
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(18, 42);
      g.quadraticCurveTo(20, 21, 42, 19);
      g.lineTo(58, 19);
      g.moveTo(74, 19);
      g.lineTo(74.1, 19);
      g.stroke();
      const size = clamp(w / 9, 18, 40);
      g.font = `400 ${size}px ${c("--rt-font-display")}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = css.getPropertyValue("--j-on") || "#fff";
      g.fillText(this.opts.label || t("scratch"), w / 2, hh / 2, w - 40);
    }
    rub(a, b) {
      const { g } = this;
      g.globalCompositeOperation = "destination-out";
      g.lineWidth = this.opts.brush * 2;
      g.lineCap = g.lineJoin = "round";
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(b[0] + 0.01, b[1]);
      g.stroke();
    }
    clear() {
      const { cv, g } = this, s3 = g.getImageData(0, 0, cv.width, cv.height).data, step2 = 4 * 61;
      let n2 = 0, all2 = 0;
      for (let i = 3; i < s3.length; i += step2) {
        all2++;
        if (s3[i] < 40) n2++;
      }
      return n2 / all2;
    }
    dust([x, y]) {
      if (reducedMotion()) return;
      const r = this.cv.getBoundingClientRect();
      burst({ x: r.left + x, y: r.top + y }, { count: 2, power: 0.35, colors: [getComputedStyle(this.el).getPropertyValue("--j")] });
    }
    reveal() {
      if (this.open) return;
      this.open = true;
      const focus = document.activeElement === this.key;
      this.el.dataset.open = "";
      this.key.hidden = true;
      if (this.under) {
        this.under.inert = false;
        if (focus) {
          this.under.tabIndex = -1;
          this.under.focus();
        }
        announce(this.under.textContent.trim().replace(/\s+/g, " "));
      }
      this.cv.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.12 }], { duration: reducedMotion() ? 1 : 420, fill: "forwards", easing: "ease-out" });
      burst(this.el, { count: 34 });
      blip("hore");
      this.emit("reveal");
    }
    reset() {
      this.open = this.touched = false;
      delete this.el.dataset.open;
      this.key.hidden = false;
      if (this.under) this.under.inert = true;
      this.cv.getAnimations().forEach((a) => a.cancel());
      this.foil();
    }
  });
  register("slide", class extends Component {
    static defaults = { done: "", busy: "", shape: "bulat", rasa: "" };
    constructor(el, o) {
      super(el, o);
      const p = this.opts;
      this.text = el.textContent.trim();
      this.face = h("i.rt-face.rt-face--flat", { dataset: { rt: "face", shape: p.shape, mood: "biasa", poke: "false" } });
      this.knob = h("span.rt-slide__knob", { role: "slider", tabindex: "0", "aria-label": this.text, "aria-valuemin": "0", "aria-valuemax": "100", "aria-valuenow": "0" }, this.face);
      this.label = h("span.rt-slide__text", null, this.text);
      el.replaceChildren(h("span.rt-slide__fill"), this.label, this.knob);
      init(this.knob);
      this.s = spring({ x: 0 }, (v) => {
        el.style.setProperty("--x", `${v.x.toFixed(1)}px`);
        const k = this.room ? clamp(v.x / this.room, 0, 1) : 0;
        el.style.setProperty("--k", k.toFixed(3));
      }, { stiff: 240, damp: 17 });
      let tapped = 0;
      this.on(this.knob, "pointerdown", (e) => {
        if (e.button || this.state) return;
        e.preventDefault();
        this.knob.focus({ preventScroll: true });
        this.knob.setPointerCapture(e.pointerId);
        const flip = isRTL(el) ? -1 : 1, x0 = e.clientX, from = this.s.v.x;
        let moved = 0;
        el.dataset.drag = "";
        this.live?.squish(0.5);
        const move = (ev) => {
          moved = Math.max(moved, Math.abs(ev.clientX - x0));
          const x = clamp(from + (ev.clientX - x0) * flip, 0, this.room);
          this.s.set({ x });
          this.tell(x);
          this.mood(x / this.room);
        };
        const up = (ev) => {
          this.knob.removeEventListener("pointermove", move);
          delete el.dataset.drag;
          if (ev.type === "pointerup" && this.s.v.x > this.room * 0.86) return this.finish();
          if (moved < 6 && ev.type === "pointerup") {
            if (performance.now() - tapped < 2600) return this.finish();
            tapped = performance.now();
            this.live?.hop(0.7);
            this.say(t("tapAgain"));
            setTimeout(() => {
              if (!this.state) this.say(this.text);
            }, 2600);
          } else if (moved > 6) {
            this.live?.mood("sedih", 900);
            blip("yah");
          }
          this.go(0);
        };
        this.knob.addEventListener("pointermove", move);
        this.knob.addEventListener("pointerup", up, { once: true });
        this.knob.addEventListener("pointercancel", up, { once: true });
      });
      this.on(this.knob, "keydown", (e) => {
        if (this.state) return;
        const f = isRTL(el) ? -1 : 1, d = { ArrowRight: f, ArrowUp: 1, ArrowLeft: -f, ArrowDown: -1 }[e.key];
        if (d) {
          e.preventDefault();
          const x = clamp(this.s.goal.x + d * this.room / 8, 0, this.room);
          this.go(x);
          this.mood(x / this.room);
          if (x >= this.room - 1) this.finish();
        } else if (e.key === "End") {
          e.preventDefault();
          this.finish();
        } else if (e.key === "Home" || e.key === "Escape" && this.s.goal.x > 0) {
          e.preventDefault();
          this.go(0);
          this.mood(0);
        }
      });
      this.own(() => {
        this.s.stop();
        el.textContent = this.text;
      });
    }
    get room() {
      return this.el.clientWidth - this.knob.offsetWidth - 2 * this.pad;
    }
    get pad() {
      return parseFloat(getComputedStyle(this.el).getPropertyValue("--_pad")) || 6;
    }
    get live() {
      return get(this.face, "face");
    }
    /** Gambarnya menyusul pelan-pelan, tapi angka untuk pembaca layar langsung ke tujuan */
    go(x) {
      this.s.to({ x });
      this.tell(x);
    }
    tell(x) {
      this.knob.setAttribute("aria-valuenow", Math.round(clamp(x / (this.room || 1), 0, 1) * 100));
    }
    mood(k) {
      this.live?.mood(k > 0.8 ? "girang" : k > 0.35 ? "senang" : "biasa");
      this.live?.look(0.9, 0);
    }
    say(text) {
      this.label.textContent = text;
    }
    async finish() {
      if (this.state) return;
      this.state = "busy";
      this.go(this.room);
      this.mood(1);
      blip("nyala");
      const jobs = [];
      this.emit("slide", { wait: (job) => jobs.push(job) });
      this.el.dataset.state = "busy";
      this.knob.setAttribute("aria-disabled", "true");
      try {
        if (jobs.length) {
          this.say(this.opts.busy || t("working"));
          this.live?.mood("mikir");
          await Promise.all(jobs);
        }
        this.state = "done";
        this.el.dataset.state = "done";
        this.say(this.opts.done || t("ok"));
        announce(this.label.textContent);
        this.live?.mood("girang");
        this.live?.hop(1.1);
        burst(this.el, { count: 30 });
        blip("hore");
        this.emit("done");
      } catch {
        this.live?.mood("sedih", 1600);
        this.live?.shake();
        blip("yah");
        this.reset();
      }
    }
    reset() {
      this.state = "";
      delete this.el.dataset.state;
      this.knob.removeAttribute("aria-disabled");
      this.say(this.text);
      this.go(0);
      if (this.live?.now !== "sedih") this.mood(0);
    }
  });
  register("sticker", class extends Component {
    static defaults = { key: "" };
    constructor(el, o) {
      super(el, o);
      const box = el.closest(".rt-board") || el.offsetParent || el.parentElement, key = this.opts.key && `rt-stiker:${this.opts.key}`;
      let at2 = { x: 0, y: 0 };
      if (key) {
        try {
          at2 = JSON.parse(localStorage.getItem(key)) || at2;
        } catch {
        }
      }
      const tilt2 = parseFloat(getComputedStyle(el).getPropertyValue("--tilt")) || 0;
      const s3 = spring({ r: tilt2, s: 1 }, (v) => {
        el.style.rotate = `${v.r.toFixed(2)}deg`;
        el.style.scale = v.s.toFixed(3);
      }, { stiff: 260, damp: 13 });
      const put2 = () => {
        el.style.translate = `${at2.x.toFixed(1)}px ${at2.y.toFixed(1)}px`;
      }, save = () => {
        if (key) try {
          localStorage.setItem(key, JSON.stringify(at2));
        } catch {
        }
        this.emit("move", { ...at2 });
      };
      const fit = (x, y) => {
        const b = box.getBoundingClientRect(), r = el.getBoundingClientRect(), cx = r.left + r.width / 2 - at2.x, cy = r.top + r.height / 2 - at2.y;
        return { x: clamp(x, b.left - cx + 8, b.right - cx - 8), y: clamp(y, b.top - cy + 8, b.bottom - cy - 8) };
      };
      put2();
      s3.set({ r: tilt2, s: 1 });
      if (!el.hasAttribute("tabindex")) el.tabIndex = 0;
      if (!el.hasAttribute("role")) el.setAttribute("role", "group");
      el.setAttribute("aria-roledescription", t("sticker"));
      this.on(el, "pointerdown", (e) => {
        if (e.button) return;
        e.preventDefault();
        el.focus({ preventScroll: true });
        el.setPointerCapture(e.pointerId);
        const x0 = e.clientX - at2.x, y0 = e.clientY - at2.y;
        let lx = e.clientX;
        el.dataset.lift = "";
        el.style.zIndex = Sticker.z = (Sticker.z || 10) + 1;
        s3.to({ s: 1.12, r: tilt2 * 0.4 });
        blip("colek");
        const move = (ev) => {
          at2 = fit(ev.clientX - x0, ev.clientY - y0);
          put2();
          s3.to({ r: tilt2 * 0.4 + clamp((ev.clientX - lx) * 1.6, -22, 22) });
          lx = ev.clientX;
        };
        const up = () => {
          el.removeEventListener("pointermove", move);
          delete el.dataset.lift;
          s3.to({ s: 1, r: tilt2 });
          s3.kick({ s: -3 });
          blip("cipak");
          save();
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerup", up, { once: true });
        el.addEventListener("pointercancel", up, { once: true });
      });
      this.on(el, "keydown", (e) => {
        const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!d) return;
        e.preventDefault();
        const n2 = e.shiftKey ? 48 : 12;
        at2 = fit(at2.x + d[0] * n2, at2.y + d[1] * n2);
        put2();
        s3.kick({ r: d[0] * 60 });
        save();
      });
      this.reset = () => {
        at2 = { x: 0, y: 0 };
        put2();
        save();
      };
      this.own(() => {
        s3.stop();
        el.style.translate = el.style.rotate = el.style.scale = "";
      });
    }
  });
  var Sticker = {};
  register("marquee", class extends Component {
    static defaults = { speed: 60, skew: true };
    constructor(el, o) {
      super(el, o);
      const row = $(".rt-marquee__row", el), src = [...row.children];
      this.row = row;
      const copies = [];
      const build = () => {
        copies.splice(0).forEach((c) => c.remove());
        this.anim?.cancel();
        const gap = parseFloat(getComputedStyle(row).columnGap) || 0, one = src.reduce((n2, c) => n2 + c.offsetWidth + gap, 0);
        if (!one) return;
        if (reducedMotion()) {
          if (el.scrollWidth > el.clientWidth && !el.hasAttribute("tabindex")) el.tabIndex = 0;
          return;
        }
        for (let n2 = Math.ceil(el.clientWidth / one) + 1; n2 > 0; n2--) for (const c of src) {
          const k = c.cloneNode(true);
          k.setAttribute("aria-hidden", "true");
          k.inert = true;
          k.removeAttribute("id");
          copies.push(k);
          row.append(k);
        }
        init(row);
        const { speed } = this.opts, back = speed < 0;
        this.anim = row.animate([{ translate: `${back ? -one : 0}px` }, { translate: `${back ? 0 : -one}px` }], { duration: one / Math.abs(speed || 60) * 1e3, iterations: Infinity });
        if (this.off || !this.seen) this.anim.pause();
      };
      this.btn = h("button.rt-marquee__stop", { type: "button", "aria-label": t("pause"), onClick: () => this.pause(!this.off) }, icon("pause"));
      el.append(this.btn);
      let y = scrollY, boost = 0;
      const ease = () => {
        boost *= 0.9;
        if (this.anim) this.anim.playbackRate = 1 + Math.min(5, Math.abs(boost) * 0.09);
        const busy2 = Math.abs(boost) > 0.3;
        if (this.opts.skew) row.style.transform = busy2 ? `skewX(${-clamp(boost * 0.16, -9, 9).toFixed(2)}deg)` : "";
        return busy2;
      };
      this.on(window, "scroll", () => {
        const d = scrollY - y;
        y = scrollY;
        if (!this.seen || reducedMotion()) return;
        if (Math.abs(boost) <= 0.3) tick(ease);
        boost = clamp(boost + d * 0.5, -60, 60);
      }, { passive: true });
      this.on(el, "pointerenter focusin", (e) => {
        if (e.pointerType !== "touch") this.anim?.pause();
      });
      this.on(el, "pointerleave focusout", () => {
        if (!this.off && this.seen) this.anim?.play();
      });
      const io = new IntersectionObserver(([e]) => {
        this.seen = e.isIntersecting;
        if (this.seen && !this.off) this.anim?.play();
        else this.anim?.pause();
      });
      io.observe(el);
      let w = 0;
      const ro = new ResizeObserver(() => {
        if (Math.abs(el.clientWidth - w) > 1) {
          w = el.clientWidth;
          build();
        }
      });
      ro.observe(el);
      document.fonts?.ready.then(build);
      this.own(() => {
        io.disconnect();
        ro.disconnect();
        this.anim?.cancel();
        copies.forEach((c) => c.remove());
        this.btn.remove();
      });
    }
    pause(on2 = true) {
      this.off = on2;
      if (on2) this.anim?.pause();
      else this.anim?.play();
      this.btn.setAttribute("aria-label", on2 ? t("play") : t("pause"));
      this.btn.replaceChildren(icon(on2 ? "play" : "pause"));
    }
  });
  var JOINED = /[\u0600-\u0DFF\u0F00-\u109F\u1780-\u18AF\uFB50-\uFDFF\uFE70-\uFEFF]/;
  var letters = (w) => JOINED.test(w) ? [w] : [...new Intl.Segmenter(void 0, { granularity: "grapheme" }).segment(w)].map((s3) => s3.segment);
  register("letters", class extends Component {
    static defaults = { reach: 150, push: 1, drop: true };
    constructor(el, o) {
      super(el, o);
      this.text = el.textContent.trim().replace(/\s+/g, " ");
      this.list = [];
      this.build(this.text, this.opts.drop);
      let x = 0, y = 0, q = false;
      const run = () => {
        q = false;
        const all2 = this.list.map((l) => l.el.getBoundingClientRect()), { reach, push } = this.opts;
        this.list.forEach((l, i) => {
          const r = all2[i], dx = r.left + r.width / 2 - l.s.v.x - x, dy = r.top + r.height / 2 - l.s.v.y - y, d = Math.hypot(dx, dy) || 1, k = clamp(1 - d / reach, 0, 1) ** 2 * push;
          l.s.to({ x: dx / d * k * 34, y: dy / d * k * 34, r: dx / d * k * 24, s: 1 + k * 0.22 });
        });
      };
      this.on(document, "pointermove", (e) => {
        if (e.pointerType === "touch" || !this.seen || reducedMotion()) return;
        x = e.clientX;
        y = e.clientY;
        if (!q) {
          q = true;
          raf(run);
        }
      }, { passive: true });
      this.on(el, "pointerdown", (e) => {
        const l = this.list.find((i) => i.el === e.target);
        if (l) {
          l.s.kick({ y: -900, r: (Math.random() - 0.5) * 700 });
          blip("colek");
        }
      });
      const io = new IntersectionObserver(([e]) => {
        this.seen = e.isIntersecting;
        el.toggleAttribute("data-live", this.seen);
        if (this.seen) el.dataset.in = "";
      });
      io.observe(el);
      this.own(() => {
        io.disconnect();
        this.list.forEach((l) => l.s.stop());
        el.removeAttribute("data-live");
        el.textContent = this.text;
      });
    }
    build(text, drop) {
      this.list.forEach((l) => l.s.stop());
      this.list = [];
      let n2 = 0;
      const words = text.split(" ").map((w) => h("span.rt-letters__word", { dir: "auto" }, letters(w).map((c) => {
        const e = h("span.rt-letters__l", { style: { "--n": n2++ } }, c);
        this.list.push({ el: e, s: spring({ x: 0, y: 0, r: 0, s: 1 }, (v) => {
          e.style.transform = `translate(${v.x.toFixed(1)}px,${v.y.toFixed(1)}px) rotate(${v.r.toFixed(1)}deg) scale(${v.s.toFixed(3)})`;
        }, { stiff: 210, damp: 13 }) });
        return e;
      })));
      const out = h("span", { "aria-hidden": "true", dir: "auto", class: drop ? "rt-letters__in" : "" });
      words.forEach((w, i) => out.append(...i ? [" ", w] : [w]));
      this.el.replaceChildren(h("span.rt-sr", null, text), out);
    }
    /** Ganti kata: huruf lama melompat keluar, yang baru jatuh */
    set(text) {
      if (text === this.text) return this;
      this.text = text;
      const old = this.el.lastElementChild;
      if (reducedMotion()) {
        this.build(text, false);
        return this;
      }
      const r = old.getBoundingClientRect(), host2 = this.el.getBoundingClientRect(), ghost = old.cloneNode(true);
      ghost.className = "rt-letters__out";
      ghost.style.cssText = `left:${r.left - host2.left}px;top:${r.top - host2.top}px;width:${r.width}px`;
      this.build(text, true);
      this.el.append(ghost);
      setTimeout(() => ghost.remove(), 520);
      return this;
    }
  });
  register("chat", class extends Component {
    constructor(el, o) {
      super(el, o);
      this.log = $(".rt-chat__log", el) || el;
      for (const [k, v] of Object.entries({ role: "log", tabindex: "0", "aria-label": t("messages") })) if (!this.log.hasAttribute(k)) this.log.setAttribute(k, v);
      const form = $("form", el);
      if (form) this.on(form, "submit", (e) => {
        e.preventDefault();
        const f = $("input, textarea", form), text = f.value.trim();
        if (!text) {
          f.focus();
          return;
        }
        this.say(text, { me: true });
        f.value = "";
        f.dispatchEvent(new Event("input", { bubbles: true }));
        this.emit("send", { text });
      });
      this.down(false);
    }
    down(smooth = true) {
      this.log.scrollTo({ top: this.log.scrollHeight, behavior: smooth && !reducedMotion() ? "smooth" : "instant" });
    }
    /** say(teks, { me, name, mood, rasa, react }) */
    say(text, { me = false, name = "", mood = "", rasa = "" } = {}) {
      this.typing(false);
      const b = h(`div.rt-bubble${me ? ".rt-bubble--me" : ""}`, { dataset: { in: "", ...rasa ? { rasa } : {} } }, mood && !me && h("i.rt-muka", { dataset: { mood }, "aria-hidden": "true" }), name && h("b", null, name), h("p", null, text));
      this.log.append(b);
      this.down();
      blip(me ? "lepas" : "colek");
      return b;
    }
    typing(on2 = true, mood = "") {
      this.dots?.remove();
      this.dots = null;
      if (on2) {
        this.dots = h("div.rt-bubble.rt-bubble--typing", { dataset: { in: "" }, role: "img", "aria-label": t("typing") }, mood && h("i.rt-muka", { dataset: { mood }, "aria-hidden": "true" }), h("span", null, h("i"), h("i"), h("i")));
        this.log.append(this.dots);
        this.down();
      }
      return this;
    }
  });

  // src/js/components/pit.js
  var FILL = { bulat: 0.85, kotak: 0.86, bunga: 0.9, awan: 0.84, bintang: 0.76, tetes: 0.85, hati: 0.84, permen: 0.9 };
  var STEP = 1 / 120;
  var SLOP = 0.6;
  register("pit", class extends Component {
    static defaults = { gravity: 2300, bounce: 0.36, upright: 0.5, grab: true, scroll: true, delay: 70 };
    constructor(el, o) {
      super(el, o);
      this.bodies = [];
      this.quiet = 0;
      this.age = 0;
      this.off = false;
      this.ro = new ResizeObserver(() => {
        const w = this.w, fit = this.size();
        let moved = fit;
        this.bodies.forEach((b, n2) => {
          const was = b.on, grew = b.measure();
          if (!b.on) return;
          if (!was || !w) {
            this.drop(b, n2);
            moved = true;
          } else {
            if (fit) b.x = b.x / w * this.w;
            b.x = clamp(b.x, b.reach, Math.max(b.reach, this.w - b.reach));
            b.y = Math.min(b.y, this.h - b.r);
            moved ||= grew;
          }
        });
        if (!moved) return;
        if (reducedMotion()) this.settle();
        else this.wake();
      });
      this.ro.observe(el);
      const kids = [...el.children];
      el.dataset.ready = "";
      this.size();
      kids.forEach((k, i) => this.add(k, i));
      const io = new IntersectionObserver(([e]) => {
        this.seen = e.isIntersecting;
        el.toggleAttribute("data-live", this.seen);
        if (this.seen) this.wake();
      });
      io.observe(el);
      if (this.opts.grab) this.on(el, "pointerdown", (e) => this.take(e));
      if (this.opts.scroll) {
        let y = scrollY;
        this.on(window, "scroll", () => {
          const d = clamp(scrollY - y, -80, 80);
          y = scrollY;
          if (!this.seen || this.off || Math.abs(d) < 12) return;
          for (const b of this.bodies) b.vy -= Math.abs(d) * (1.5 + b.k * 2.5);
          this.wake();
        }, { passive: true });
      }
      this.own(() => {
        io.disconnect();
        this.ro.disconnect();
        this.stop?.();
        delete el.dataset.ready;
        el.removeAttribute("data-live");
        for (const b of this.bodies) b.el.style.translate = b.el.style.rotate = "";
      });
      const mo = new MutationObserver((list) => {
        for (const m of list) {
          m.addedNodes.forEach((n2, i) => {
            if (n2.nodeType === 1 && !this.bodies.some((b) => b.el === n2)) this.add(n2, i);
          });
          m.removedNodes.forEach((n2) => {
            if (n2.nodeType === 1 && n2.parentElement !== el) {
              this.ro.unobserve(n2);
              this.bodies = this.bodies.filter((b) => b.el !== n2);
              this.wake();
            }
          });
        }
        if (reducedMotion()) this.settle();
      });
      mo.observe(el, { childList: true });
      this.own(() => mo.disconnect());
      if (reducedMotion()) this.settle();
    }
    size() {
      this.nook = (parseFloat(getComputedStyle(this.el).borderBottomLeftRadius) || 0) * 0.7;
      const w = this.el.clientWidth, h2 = this.el.clientHeight, same2 = w === this.w && h2 === this.h;
      this.w = w;
      this.h = h2;
      return !same2;
    }
    /** Tambah benda baru dari atas */
    add(node, i = 0) {
      if (this.bodies.some((b2) => b2.el === node)) return null;
      const { opts } = this;
      const b = {
        el: node,
        k: Math.random(),
        a: (Math.random() - 0.5) * 1.1,
        hit: 0,
        wait: i * opts.delay / 1e3,
        measure() {
          const W = node.offsetWidth, Hh = node.offsetHeight;
          if (W === this.W && Hh === this.H) return false;
          const face = node.matches(".rt-face"), long = Math.max(W, Hh) / (Math.min(W, Hh) || 1);
          this.W = W;
          this.H = Hh;
          this.on = W > 0 && Hh > 0;
          this.turn = Hh > W * 1.18 ? Math.PI / 2 : 0;
          this.r = (long > 1.18 ? Math.min(W, Hh) / 2 : (W + Hh) / 4) * (face ? FILL[shapeOf(node.dataset.shape) || "bulat"] : 1);
          this.half = long > 1.18 ? Math.abs(W - Hh) / 2 : 0;
          this.reach = this.r + this.half;
          const m = Math.PI * this.r ** 2 + 4 * this.r * this.half || 1;
          this.im = 1 / m;
          this.ii = 1 / (this.half ? m * ((2 * this.reach) ** 2 + (2 * this.r) ** 2) / 12 : m * this.r ** 2 * 0.5 || 1);
          return true;
        },
        ends() {
          if (!this.half) return [[this.x, this.y]];
          const c = Math.cos(this.a + this.turn) * this.half, s3 = Math.sin(this.a + this.turn) * this.half;
          return [[this.x - c, this.y - s3], [this.x + c, this.y + s3]];
        },
        // Letaknya lewat translate dan rotate, bukan transform. transform dan scale dibiarkan bebas buat isinya sendiri: kalau tidak, tombol yang penyet
        // waktu ditekan ikut mengalikan letaknya dan melompat dari bawah kursor, jadi kliknya tidak pernah sampai
        draw() {
          node.style.translate = `${(this.x - this.W / 2).toFixed(2)}px ${(this.y - this.H / 2).toFixed(2)}px`;
          node.style.rotate = `${this.a.toFixed(4)}rad`;
        }
      };
      if (node.parentElement !== this.el) this.el.append(node);
      b.measure();
      this.drop(b, this.bodies.length);
      this.bodies.push(b);
      this.ro.observe(node);
      b.draw();
      this.wake();
      return b;
    }
    /** Taruh di atas kolam, siap jatuh */
    drop(b, n2 = 0) {
      const cols = Math.max(1, Math.round(this.w / ((b.reach || 40) * 2.4)));
      b.x = clamp((n2 % cols + 0.5 + (Math.random() - 0.5) * 0.5) / cols * this.w, b.reach, Math.max(b.reach, this.w - b.reach));
      b.y = -b.reach - 20 - Math.floor(n2 / cols) * b.reach * 1.2;
      b.vx = (Math.random() - 0.5) * 120;
      b.vy = 0;
      b.w = (Math.random() - 0.5) * 3;
    }
    remove(node) {
      this.ro.unobserve(node);
      this.bodies = this.bodies.filter((b) => b.el !== node);
      node.remove();
      this.wake();
    }
    wake() {
      this.quiet = 0;
      this.age = 0;
      if (this.off || !this.seen || this.stop || reducedMotion()) return;
      let left = 0;
      const go = (dt) => {
        left = Math.min(left + dt, 0.05);
        while (left >= STEP) {
          this.step();
          left -= STEP;
        }
        for (const b of this.bodies) b.draw();
        if (this.quiet > 0.5 || !this.seen || this.off) {
          this.stop = null;
          return false;
        }
        return true;
      };
      const halt = tick(go);
      this.stop = () => {
        halt();
        this.stop = null;
      };
    }
    pause() {
      this.off = true;
    }
    play() {
      this.off = false;
      this.wake();
    }
    /** Semua benda melompat, atau hanya yang berada di antara `from` dan `to` (piksel dari kiri) */
    shake(power = 1, { from = -Infinity, to = Infinity } = {}) {
      for (const b of this.bodies) {
        if (b.x < from || b.x > to) continue;
        b.vy -= (500 + b.k * 700) * power;
        b.vx += (b.k - 0.5) * 900 * power;
        b.w += (b.k - 0.5) * 14 * power;
      }
      this.wake();
      return this;
    }
    /** Tanpa animasi: hitung sampai diam, lalu gambar sekali */
    settle() {
      this.quiet = 0;
      this.age = 0;
      for (const b of this.bodies) b.wait = 0;
      for (let i = 0; i < 1400 && this.quiet < 0.4; i++) this.step(true);
      for (const b of this.bodies) b.draw();
    }
    step(silent) {
      const { gravity, bounce, upright } = this.opts, dt = STEP, here = this.bodies.filter((b) => b.on), list = here.filter((b) => b.wait > 0 ? (b.wait -= dt, false) : true), hits = [];
      this.age = this.held || list.length < here.length ? 0 : this.age + dt;
      const drag = 1 - clamp((this.age - 1.8) * 2.4, 0, 9) * dt;
      for (const b of list) {
        b.vy += gravity * dt;
        if (upright) {
          const a = ((b.a + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
          b.w += (-a * 46 * upright - b.w * 2.2 * upright) * dt;
        }
        b.vx *= (1 - 0.25 * dt) * drag;
        b.vy *= drag;
        b.w *= (1 - 0.8 * dt) * drag;
        const g = this.held;
        if (g?.b === b) {
          const c = Math.cos(b.a), s3 = Math.sin(b.a), rx = g.lx * c - g.ly * s3, ry = g.lx * s3 + g.ly * c, ix = clamp((g.x - b.x - rx) * 16, -2600, 2600) - (b.vx - b.w * ry), iy = clamp((g.y - b.y - ry) * 16, -2600, 2600) - (b.vy + b.w * rx);
          b.vx += ix * 0.3;
          b.vy += iy * 0.3;
          b.w += (rx * iy - ry * ix) * b.ii * 0.3 / b.im * 0.5;
          b.w *= 0.96;
        }
      }
      const touch = (a, b, nx, ny, px2, py2, deep) => {
        const ax = px2 - a.x, ay = py2 - a.y, bx = b ? px2 - b.x : 0, by = b ? py2 - b.y : 0, an = ax * ny - ay * nx, bn = bx * ny - by * nx, at2 = ax * nx + ay * ny, bt = bx * nx + by * ny;
        const c = { a, b, nx, ny, ax, ay, bx, by, jn: 0, jt: 0, mn: 1 / (a.im + an * an * a.ii + (b ? b.im + bn * bn * b.ii : 0)), mt: 1 / (a.im + at2 * at2 * a.ii + (b ? b.im + bt * bt * b.ii : 0)), push: Math.min(420, Math.max(0, deep - SLOP) * 0.18 / dt) };
        const v = this.speed(c);
        c.back = v < -90 ? -v * bounce : 0;
        hits.push(c);
        if (!silent && v < -260) this.thud(a, b, -v, ny);
      };
      list.forEach((a, i) => {
        const q = this.nook;
        for (const [x, y] of a.ends()) {
          if (q > a.r && y > this.h - q && (x < q || x > this.w - q)) {
            const cx = x < q ? q : this.w - q, dx = x - cx, dy = y - this.h + q, d = Math.hypot(dx, dy) || 1;
            if (d + a.r > q) touch(a, null, dx / d, dy / d, x + dx / d * a.r, y + dy / d * a.r, d + a.r - q);
          }
          if (y + a.r > this.h) touch(a, null, 0, 1, x, this.h, y + a.r - this.h);
          if (x - a.r < 0) touch(a, null, -1, 0, 0, y, a.r - x);
          if (x + a.r > this.w) touch(a, null, 1, 0, this.w, y, x + a.r - this.w);
        }
        for (let j = i + 1; j < list.length; j++) {
          const b = list[j], far = a.reach + b.reach;
          if (Math.abs(a.x - b.x) > far || Math.abs(a.y - b.y) > far) continue;
          const A = a.ends(), B = b.ends(), sum = a.r + b.r;
          const near = ([x, y], S) => {
            if (S.length < 2) return S[0];
            const [p, q2] = S, dx = q2[0] - p[0], dy = q2[1] - p[1], t2 = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1);
            return [p[0] + dx * t2, p[1] + dy * t2];
          };
          const meet = (p, q2) => {
            const dx = q2[0] - p[0], dy = q2[1] - p[1], d = Math.hypot(dx, dy);
            if (d >= sum) return;
            const nx = d > 0.01 ? dx / d : 0, ny = d > 0.01 ? dy / d : 1;
            touch(a, b, nx, ny, p[0] + nx * (a.r - (sum - d) / 2), p[1] + ny * (a.r - (sum - d) / 2), sum - d);
          };
          for (const p of A) meet(p, near(p, B));
          if (A.length > 1 || B.length > 1) for (const q2 of B) meet(near(q2, A), q2);
        }
      });
      for (let n2 = 0; n2 < 8; n2++) for (const c of hits) {
        const { a, b, nx, ny } = c;
        let j = (Math.max(c.back, c.push) - this.speed(c)) * c.mn;
        const was = c.jn;
        c.jn = Math.max(0, was + j);
        j = c.jn - was;
        this.kick(c, nx * j, ny * j);
        const tx = -ny, ty = nx, vt = (b ? (b.vx - b.w * c.by) * tx + (b.vy + b.w * c.bx) * ty : 0) - ((a.vx - a.w * c.ay) * tx + (a.vy + a.w * c.ax) * ty), max = c.jn * 0.45, old = c.jt;
        c.jt = clamp(old - vt * c.mt, -max, max);
        const f = c.jt - old;
        this.kick(c, tx * f, ty * f);
      }
      let fast = 0;
      for (const b of list) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.a += b.w * dt;
        if (!Number.isFinite(b.x + b.y + b.a)) {
          b.a = 0;
          this.drop(b, b.k * 9 | 0);
        }
        b.hit = Math.max(0, b.hit - dt);
        fast = Math.max(fast, Math.abs(b.vx), Math.abs(b.vy), Math.abs(b.w) * b.r * 0.6);
      }
      this.quiet = fast < 13 && !this.held && list.length === here.length ? this.quiet + dt : 0;
    }
    speed({ a, b, nx, ny, ax, ay, bx, by }) {
      return (b ? (b.vx - b.w * by) * nx + (b.vy + b.w * bx) * ny : 0) - (a.vx - a.w * ay) * nx - (a.vy + a.w * ax) * ny;
    }
    kick({ a, b, ax, ay, bx, by }, x, y) {
      a.vx -= x * a.im;
      a.vy -= y * a.im;
      a.w -= (ax * y - ay * x) * a.ii;
      if (b) {
        b.vx += x * b.im;
        b.vy += y * b.im;
        b.w += (bx * y - by * x) * b.ii;
      }
    }
    /** Benturan keras: badan jelinya penyok */
    thud(a, b, v, ny) {
      if (!b && ny > 0.7 && !a.hit) this.emit("land", { item: a.el, x: a.x, power: Math.min(1, v / 1700) });
      for (const x of [a, b]) if (x && !x.hit) {
        x.hit = 0.12;
        get(x.el, "face")?.squish(Math.min(0.7, v / 1900));
      }
      if (v > 700) blip("lepas");
    }
    take(e) {
      const node = [...this.el.children].find((k) => k.contains(e.target)), b = this.bodies.find((x2) => x2.el === node);
      if (!b || e.button) return;
      const at2 = (ev) => {
        const r = this.el.getBoundingClientRect();
        return [ev.clientX - r.left, ev.clientY - r.top];
      }, [x, y] = at2(e), c = Math.cos(-b.a), s3 = Math.sin(-b.a), dx = x - b.x, dy = y - b.y, x0 = e.clientX, y0 = e.clientY;
      let far = 0;
      this.held = { b, lx: dx * c - dy * s3, ly: dx * s3 + dy * c, x, y };
      b.wait = 0;
      node.dataset.held = "";
      node.style.zIndex = "2";
      const ac = new AbortController(), o = { signal: ac.signal };
      addEventListener("pointermove", (ev) => {
        if (ev.pointerId !== e.pointerId) return;
        far = Math.max(far, Math.hypot(ev.clientX - x0, ev.clientY - y0));
        const [mx, my] = at2(ev);
        if (this.held) {
          this.held.x = clamp(mx, 4, this.w - 4);
          this.held.y = my;
        }
        this.wake();
      }, o);
      const drop = () => {
        ac.abort();
        this.held = null;
        delete node.dataset.held;
        node.style.zIndex = "";
        b.vx = clamp(b.vx, -2400, 2400);
        b.vy = clamp(b.vy, -2400, 2400);
        if (far < 6) {
          b.vy -= 620;
          b.w += (b.k - 0.5) * 9;
        } else {
          const stop = (ev) => {
            ev.preventDefault();
            ev.stopPropagation();
          };
          this.el.addEventListener("click", stop, { capture: true, once: true });
          setTimeout(() => this.el.removeEventListener("click", stop, { capture: true }), 60);
          this.emit("throw", { item: node });
        }
        this.wake();
      };
      addEventListener("pointerup", drop, o);
      addEventListener("pointercancel", drop, o);
      this.own(() => ac.abort());
      this.wake();
    }
  });

  // src/js/components/carousel.js
  register("carousel", class extends Component {
    static defaults = { start: 0, auto: 0, loop: true, face: true, dots: true, bar: true };
    constructor(el, o) {
      super(el, o);
      const track2 = this.track = $(".rt-carousel__track", el), p = this.opts;
      this.i = Math.max(0, p.start);
      this.pos = [];
      this.lean = 0;
      const a = { role: "region", "aria-roledescription": t("carousel") };
      for (const k in a) if (!el.hasAttribute(k)) el.setAttribute(k, a[k]);
      if (!track2.hasAttribute("tabindex")) track2.tabIndex = 0;
      this.s = spring({ x: 0 }, (v) => {
        track2.scrollLeft = v.x;
        if (v.x === this.s.goal.x) this.free();
      }, { stiff: 150, damp: 17 });
      if (p.bar) {
        const btn = (d, ic) => h("button.rt-btn.rt-btn--icon.rt-btn--pill", { type: "button", "aria-label": t(d), onClick: () => this[d](true) }, icon(ic)), rtl = isRTL(el);
        this.back = btn("prev", rtl ? "caret-right" : "caret-left");
        this.fwd = btn("next", rtl ? "caret-left" : "caret-right");
        this.dots = h("div.rt-dots", { role: "group", "aria-label": t("slides") });
        if (p.face) this.dots.classList.add("rt-dots--muka");
        this.count = h("span.rt-carousel__count", { hidden: true });
        this.stop = p.auto ? h("button.rt-btn.rt-btn--icon.rt-btn--pill.rt-btn--ghost", { type: "button", "aria-label": t("pause"), onClick: () => this.off ? this.play() : this.pause() }, icon("pause")) : null;
        this.nav = h("div.rt-carousel__bar", null, this.back, this.dots, this.count, this.fwd, this.stop);
        el.append(this.nav);
        this.on(this.dots, "click", (e) => {
          const b = e.target.closest("button");
          if (b) this.go([...this.dots.children].indexOf(b), true);
        });
        this.own(() => this.nav.remove());
      }
      this.sync();
      if (this.dots) follow(this, this.dots, '[aria-current="true"]');
      let last2 = track2.scrollLeft, q = false;
      this.on(track2, "scroll", () => {
        if (!q) {
          q = true;
          raf(() => {
            q = false;
            const x = track2.scrollLeft, dx = x - last2;
            last2 = x;
            this.draw(x);
            this.tilt(dx);
          });
        }
      }, { passive: true });
      this.on(track2, "wheel touchstart", () => this.free(true), { passive: true });
      this.on(track2, "pointerdown", (e) => this.grab(e));
      this.on(track2, "dragstart", (e) => e.preventDefault());
      this.on(track2, "keydown", (e) => {
        if (e.target !== track2) return;
        const f = isRTL(el) ? -1 : 1, to = { ArrowRight: this.i + f, ArrowLeft: this.i - f, Home: 0, End: this.slides.length - 1 }[e.key];
        if (to !== void 0) {
          e.preventDefault();
          this.go(to, true);
        }
      });
      this.on(track2, "focusin", (e) => {
        const i = this.slides.findIndex((s3) => s3.contains(e.target));
        if (i >= 0 && i !== this.i && e.target.matches(":focus-visible")) this.go(i);
      });
      let w = 0;
      const ro = new ResizeObserver(() => {
        if (Math.abs(track2.clientWidth - w) > 1) {
          w = track2.clientWidth;
          this.measure();
          this.jump(this.i);
        }
      });
      ro.observe(track2);
      const mo = new MutationObserver(() => this.sync());
      mo.observe(track2, { childList: true });
      this.own(() => {
        ro.disconnect();
        mo.disconnect();
        this.s.stop();
        this.drag?.abort();
        clearInterval(this.timer);
        this.slides.forEach((s3) => {
          for (const k of ["--d", "--a"]) s3.style.removeProperty(k);
        });
        track2.style.scrollSnapType = "";
      });
      if (p.auto) this.auto();
    }
    get slides() {
      return [...this.track.children].filter((s3) => !s3.hidden);
    }
    get index() {
      return this.i;
    }
    set index(i) {
      this.jump(clamp(i, 0, this.slides.length - 1));
    }
    /** Baca ulang isinya: titik, nama tiap slide, dan letaknya */
    sync() {
      const all2 = this.slides, n2 = all2.length;
      all2.forEach((s3, i) => {
        if (s3.matches("a, button, [role]")) return;
        if (s3.matches("div, span")) s3.setAttribute("role", "group");
        if (!s3.hasAttribute("aria-label") && !s3.hasAttribute("aria-labelledby")) s3.setAttribute("aria-label", t("slideOf", i + 1, n2));
      });
      if (this.dots) {
        const many = !this.opts.dots || n2 > 9;
        this.dots.hidden = many;
        this.count.hidden = !many;
        while (this.dots.children.length > n2) this.dots.lastElementChild.remove();
        while (this.dots.children.length < n2) this.dots.append(h("button", { type: "button", "aria-label": t("slide", this.dots.children.length + 1) }));
      }
      this.i = clamp(this.i, 0, Math.max(0, n2 - 1));
      this.measure();
      this.mark();
    }
    measure() {
      const { track: track2 } = this, start2 = this.el.classList.contains("rt-carousel--start"), rtl = isRTL(this.el), pad = parseFloat(getComputedStyle(track2).scrollPaddingInlineStart) || 0;
      this.pos = this.slides.map((s3) => start2 ? rtl ? s3.offsetLeft + s3.offsetWidth - track2.clientWidth + pad : s3.offsetLeft - pad : s3.offsetLeft + s3.offsetWidth / 2 - track2.clientWidth / 2);
      this.w = track2.clientWidth;
      this.gap = this.pos.length > 1 ? Math.abs(this.pos[1] - this.pos[0]) : this.w;
      this.max = track2.scrollWidth - track2.clientWidth;
      this.el.toggleAttribute("data-diam", this.max < 2);
      this.pose(track2.scrollLeft);
    }
    near(x) {
      let best = 0;
      this.pos.forEach((p, i) => {
        if (Math.abs(p - x) < Math.abs(this.pos[best] - x) - 0.5) best = i;
      });
      return best;
    }
    pose(x) {
      if (!reducedMotion()) this.slides.forEach((s3, i) => {
        const d = clamp((this.pos[i] - x) / (this.gap || 1), -2, 2);
        s3.style.setProperty("--d", d.toFixed(3));
        s3.style.setProperty("--a", Math.abs(d).toFixed(3));
      });
    }
    draw(x) {
      if (!this.pos.length || Math.abs(this.track.clientWidth - this.w) > 1) return;
      this.pose(x);
      const end = Math.abs(x) >= this.max - 2 && this.max > 2, i = end ? this.pos.length - 1 : this.near(x);
      if (!this.moving) this.turn(i);
    }
    turn(i) {
      const from = this.i;
      if (i === from) return false;
      this.i = i;
      this.mark();
      if (this.opts.face && !reducedMotion()) this.dots?.animate?.([{ transform: "none", easing: "cubic-bezier(.2,.8,.4,1)" }, { transform: "translateY(-15px)", easing: "cubic-bezier(.6,0,.8,.3)" }, { transform: "none" }], { pseudoElement: "::before", duration: 380 });
      this.emit("change", { index: i, from, slide: this.slides[i] });
      return true;
    }
    mark() {
      const n2 = this.slides.length;
      if (!this.nav) return;
      [...this.dots.children].forEach((b, i) => {
        if (i === this.i) b.setAttribute("aria-current", "true");
        else b.removeAttribute("aria-current");
      });
      this.count.textContent = `${this.i + 1} / ${n2}`;
      this.back.disabled = !this.opts.loop && !this.i;
      this.fwd.disabled = !this.opts.loop && this.i === n2 - 1;
    }
    /** Kartu condong melawan arah gerak, lalu membal tegak */
    tilt(dx) {
      if (reducedMotion() || this.el.classList.contains("rt-carousel--flat")) return;
      const { track: track2 } = this;
      this.lean = clamp(this.lean + dx * 0.05, -7, 7);
      if (this.sway || Math.abs(dx) < 1) return;
      this.sway = true;
      let v = 0;
      tick((dt) => {
        v += (-this.lean * 210 - v * 15) * dt;
        this.lean += v * dt;
        const rest = Math.abs(this.lean) < 0.04 && Math.abs(v) < 0.4;
        if (rest) {
          this.lean = 0;
          this.sway = false;
        }
        track2.style.setProperty("--miring", `${this.lean.toFixed(2)}deg`);
        return !rest;
      });
    }
    free(cut) {
      if (cut) this.s.stop();
      if (!this.moving && !cut) return;
      this.moving = false;
      this.track.style.scrollSnapType = "";
    }
    jump(i) {
      this.s.stop();
      this.i = i;
      this.s.set({ x: this.pos[i] ?? 0 });
      this.mark();
    }
    go(i, user) {
      const n2 = this.slides.length;
      if (!n2) return;
      i = this.opts.loop ? (i + n2) % n2 : clamp(i, 0, n2 - 1);
      this.settle(i);
      if (this.turn(i) && user) {
        blip("tik");
        announce(t("slideOf", i + 1, n2));
      }
    }
    settle(i, speed) {
      const x = this.max > 0 ? this.pos[i] < 0 ? Math.max(-this.max, this.pos[i]) : Math.min(this.max, this.pos[i]) : 0;
      this.moving = true;
      this.track.style.scrollSnapType = "none";
      this.s.set({ x: this.track.scrollLeft }).to({ x });
      if (speed && !reducedMotion()) this.s.kick({ x: speed });
    }
    next(user) {
      this.go(this.i + 1, user);
    }
    prev(user) {
      this.go(this.i - 1, user);
    }
    /* Tarikan kursor. Jari dan pena memakai guliran asli */
    grab(e) {
      if (e.pointerType !== "mouse" || e.button || e.target.closest('input, textarea, select, [contenteditable], [data-rt~="slider"]')) return;
      const { track: track2 } = this, x0 = e.clientX, from = track2.scrollLeft;
      let on2 = false, v = 0, last2 = x0, at2 = e.timeStamp;
      this.drag?.abort();
      const ac = this.drag = new AbortController(), s3 = { signal: ac.signal };
      window.addEventListener("pointermove", (ev) => {
        const dx = ev.clientX - x0;
        if (!on2) {
          if (Math.abs(dx) < 5) return;
          on2 = true;
          this.free(true);
          this.moving = false;
          track2.dataset.drag = "";
          track2.style.scrollSnapType = "none";
        }
        const now = ev.timeStamp;
        if (now > at2) {
          v = v * 0.6 + (ev.clientX - last2) / (now - at2) * 0.4;
          last2 = ev.clientX;
          at2 = now;
        }
        track2.scrollLeft = from - dx;
      }, s3);
      const up = (ev) => {
        ac.abort();
        if (!on2) return;
        delete track2.dataset.drag;
        if (ev.timeStamp - at2 > 90) v = 0;
        const mute = new AbortController();
        track2.addEventListener("click", (ev2) => {
          ev2.preventDefault();
          ev2.stopPropagation();
        }, { capture: true, signal: mute.signal });
        setTimeout(() => mute.abort(), 40);
        const i = this.near(track2.scrollLeft - v * 190);
        this.settle(i, -v * 700);
        this.turn(i);
        blip("lepas");
      };
      window.addEventListener("pointerup", up, s3);
      window.addEventListener("pointercancel", up, s3);
    }
    /* Jalan sendiri: berhenti waktu disentuh, difokus, tidak kelihatan, atau gerak dikurangi */
    auto() {
      const { el } = this;
      this.held = false;
      this.seen = false;
      this.off = reducedMotion();
      const inside = (n2) => el.contains(n2) && n2 !== this.stop;
      this.on(el, "pointerenter", () => {
        this.held = true;
      });
      this.on(el, "pointerleave", () => {
        this.held = inside(document.activeElement);
      });
      this.on(el, "focusin", (e) => {
        if (inside(e.target)) this.held = true;
      });
      this.on(el, "focusout", (e) => {
        if (!inside(e.relatedTarget)) this.held = el.matches(":hover");
      });
      const io = new IntersectionObserver(([e]) => {
        this.seen = e.isIntersecting;
      }, { threshold: 0.4 });
      io.observe(el);
      this.own(() => io.disconnect());
      this.timer = setInterval(() => {
        if (!this.off && !this.held && this.seen && !document.hidden) this.next();
      }, Math.max(1500, this.opts.auto));
      this.label();
    }
    label() {
      this.stop?.setAttribute("aria-label", this.off ? t("play") : t("pause"));
      this.stop?.replaceChildren(icon(this.off ? "play" : "pause"));
    }
    pause() {
      this.off = true;
      this.label();
    }
    play() {
      this.off = false;
      this.held = false;
      this.label();
    }
  });

  // src/js/index.js
  var Raut = {
    version: "1.0.0",
    init,
    observe,
    create,
    get,
    destroy,
    register,
    Component,
    open,
    close,
    toggle,
    confirm,
    toast,
    loading,
    theme,
    copy,
    busy,
    dismiss: dismiss2,
    announce,
    hotkey,
    strings,
    h,
    emit,
    sound,
    blip,
    burst,
    spring,
    springEase,
    tick,
    moods,
    shapes,
    format: { number: fmtNumber, date: fmtDate, make: formatter },
    position: { place, track }
  };
  for (const name of names()) if (!(name in Raut)) Raut[name] = (target, opts) => create(name, target, opts);
  var started = false;
  function start() {
    if (started) return Raut;
    started = true;
    mountTheme();
    mountOverlay();
    mountMisc();
    mountJuice();
    init();
    observe();
    emit(document.documentElement, "ready", { version: Raut.version });
    return Raut;
  }
  Raut.start = start;
  if (typeof window !== "undefined") {
    window.Raut = Raut;
    if (!document.documentElement.hasAttribute("data-rt-manual")) {
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
      else start();
    }
  }
  var index_default = Raut;
})();
