(() => {
const { i, av, img, wajah, muka } = DOCS;
const baris = (rows, pad) => rows.map(([a, ...b]) => `${pad}<tr><th>${a}</th>${b.map((v) => `<td>${v}</td>`).join('')}</tr>`).join('\n');

/* ── Table ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'table', name: 'Table', group: 'Data', icon: 'table', short: 'urut, tumpuk di ponsel', keywords: 'tabel sort responsive',
  shape: 'kotak', lead: 'Tabel HTML biasa, tapi angkanya rapi dan barisnya empuk. Datanya banyak dan mau diubah-ubah? Pakai Data grid.',
  css: ['table'], js: ['table'],
  examples: [
    { id: 'pesanan', title: 'Bisa diurutkan dan ditumpuk', text: 'Klik judul kolom buat ngurutin. Dengan `rt-table--stack`, tiap baris jadi kartu waktu wadahnya sempit. Coba lebar ponsel di bilah bawah.', align: 'fill',
      html: `
        <div class="rt-card">
          <div class="rt-card__head"><div><h3 class="rt-card__title">Pesanan terbaru</h3><p class="rt-card__sub">Lima dari 268 pesanan minggu ini</p></div><button class="rt-btn rt-btn--sm" type="button">Lihat semua</button></div>
          <div class="rt-table-wrap" tabindex="0" role="region" aria-label="Pesanan terbaru">
            <table class="rt-table rt-table--hover rt-table--stack" data-rt="table">
              <thead><tr><th scope="col" data-sort="text">Pelanggan</th><th scope="col" data-sort="date">Tanggal</th><th scope="col">Status</th><th scope="col" class="is-num" data-sort="number">Total</th><th scope="col" class="is-fit"><span class="rt-sr">Aksi</span></th></tr></thead>
              <tbody>
                ${[['raka', 'Raka Pradipta', 'Warung Kenyal', '2026-12-27', '27 Des', 'success', 'Lunas', 1180000, 'Rp 1.180.000'], ['tari', 'Tari Handayani', 'Es Pagi', '2026-12-26', '26 Des', 'warning', 'Menunggu', 472000, 'Rp 472.000'], ['yusuf', 'Yusuf Maulana', 'Ruang Es', '2026-12-26', '26 Des', 'success', 'Lunas', 2360000, 'Rp 2.360.000'], ['intan', 'Intan Permatasari', 'Perorangan', '2026-12-24', '24 Des', 'danger', 'Gagal', 18000, 'Rp 18.000'], ['galih', 'Galih Wicaksono', 'Teras Es', '2026-12-23', '23 Des', 'info', 'Dikirim', 896000, 'Rp 896.000']]
      .map(([f, n, k, d, t, s, st, v, rp]) => `<tr><td data-v="${n}"><div class="rt-person">${av(f, '')}<span><span class="rt-person__name">${n}</span><span class="rt-person__meta">${k}</span></span></div></td><td data-label="Tanggal" data-v="${d}">${t}</td><td data-label="Status"><span class="rt-badge rt-tone-${s}"><span class="rt-dot"></span>${st}</span></td><td class="is-num" data-label="Total" data-v="${v}">${rp}</td><td class="is-fit"><button class="rt-btn rt-btn--ghost rt-btn--icon rt-btn--sm" type="button" aria-label="Aksi untuk ${n}">${i('dots-three')}</button></td></tr>`).join('\n                ')}
              </tbody>
            </table>
          </div>
        </div>` },
    { id: 'rapat', title: 'Rapat, berselang, dan total', align: 'fill',
      html: `
        <div class="rt-card">
          <div class="rt-table-wrap" tabindex="0" role="region" aria-label="Modal panci 214">
            <table class="rt-table rt-table--compact rt-table--striped">
              <caption>Modal panci 214, harga per 18 Desember.</caption>
              <thead><tr><th scope="col">Komponen</th><th scope="col" class="is-num">Jumlah</th><th scope="col" class="is-num">Satuan</th><th scope="col" class="is-num">Biaya</th></tr></thead>
              <tbody>
                <tr><td>Santan segar</td><td class="is-num">12 liter</td><td class="is-num">Rp 28.000</td><td class="is-num">Rp 336.000</td></tr>
                <tr><td>Bubuk agar</td><td class="is-num">40 bungkus</td><td class="is-num">Rp 4.500</td><td class="is-num">Rp 180.000</td></tr>
                <tr><td>Gelas dan sedotan</td><td class="is-num">160 set</td><td class="is-num">Rp 1.200</td><td class="is-num">Rp 192.000</td></tr>
                <tr><td>Tenaga kerja</td><td class="is-num">3 jam</td><td class="is-num">Rp 30.000</td><td class="is-num">Rp 90.000</td></tr>
              </tbody>
              <tfoot><tr><th scope="row" colspan="3">Total</th><td class="is-num">Rp 798.000</td></tr></tfoot>
            </table>
          </div>
        </div>` },
    { id: 'keterangan', title: 'Daftar keterangan', text: 'Pasangan nama dan nilai pakai `<dl>`.', align: 'fill',
      html: `
        <div class="rt-card rt-card--pad" style="max-width: 420px; margin-inline: auto">
          <h3 class="rt-card__title">Panci 214</h3>
          <dl class="rt-dl">
            <div><dt>Isi</dt><dd>Es Doger, dapur Dago</dd></div>
            <div><dt>Hasil</dt><dd>160 gelas</dd></div>
            <div><dt>Terjual</dt><dd>148 gelas</dd></div>
            <div><dt>Tumpah</dt><dd>3 gelas</dd></div>
            <div><dt>Skor kenyal</dt><dd><span class="rt-badge rt-tone-success">9,8</span></dd></div>
          </dl>
        </div>` },
    { id: 'daftar', title: 'Daftar', text: 'Lebih enteng dari tabel kalau tiap baris cuma punya satu hal penting.', align: 'fill',
      html: `
        <div class="rt-card" style="max-width: 460px; margin-inline: auto">
          <ul class="rt-list rt-list--hover">
            <li class="rt-list__item"><span class="rt-chip-icon rt-chip-icon--sm">${i('file-pdf')}</span><span class="rt-list__main"><b>Kontrak-pasok-2027.pdf</b><small>1,2 MB, ditandatangani kemarin</small></span><button class="rt-btn rt-btn--ghost rt-btn--icon rt-btn--sm" type="button" aria-label="Unduh kontrak">${i('download-simple')}</button></li>
            <li class="rt-list__item"><span class="rt-chip-icon rt-chip-icon--sm">${i('file-csv')}</span><span class="rt-list__main"><b>Stok-Desember.csv</b><small>84 KB, 1.240 baris</small></span><button class="rt-btn rt-btn--ghost rt-btn--icon rt-btn--sm" type="button" aria-label="Unduh stok">${i('download-simple')}</button></li>
            <li class="rt-list__item"><span class="rt-chip-icon rt-chip-icon--sm">${i('images')}</span><span class="rt-list__main"><b>Foto dapur</b><small>24 foto</small></span><button class="rt-btn rt-btn--ghost rt-btn--icon rt-btn--sm" type="button" aria-label="Unduh foto">${i('download-simple')}</button></li>
          </ul>
        </div>` },
  ],
  classes: [['rt-table', 'Pada `<table>`, di dalam `rt-table-wrap` supaya bisa digulir mendatar.'], ['rt-table--compact --lines --striped --hover', 'Kerapatan, garis kolom, baris berselang, dan sorot baris.'], ['rt-table--sticky', 'Kepala tabel menempel saat digulir.'], ['rt-table--stack', 'Baris menjadi kartu di bawah 600 px. Label diambil dari `data-label`.'], ['is-num, is-fit', 'Rata kanan dengan angka sama lebar, atau kolom sesempit isinya.'], ['rt-dl, rt-list', 'Daftar keterangan dan daftar butir.']],
  attrs: [['data-rt="table"', '–', 'Mengaktifkan pengurutan.'], ['data-sort', '–', 'Pada `<th>`: `text`, `number`, atau `date`.'], ['data-v', 'isi sel', 'Nilai mentah untuk pengurutan.']],
  events: [['rt:sort', 'Urutan berganti.', 'column, direction']],
});

/* ── Data grid ─────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'datagrid', name: 'Data grid', group: 'Data', icon: 'grid-four', short: 'saring, ubah, ekspor, virtual', keywords: 'spreadsheet tabel edit inline virtual export csv filter',
  shape: 'bintang', mood: 'keren', lead: 'Bagian paling serius di keluarga ini. Urut bertingkat, saring per kolom, ubah di tempat, urungkan, ekspor. Semuanya bisa dari papan ketik.',
  css: ['datagrid'], js: ['datagrid'],
  examples: [
    { id: 'lengkap', title: 'Lengkap', text: 'Klik dua kali atau tekan Enter di sel nama, rasa, dan gelas buat ngubah. Tahan Shift waktu klik judul buat ngurutin pakai dua kolom. Ctrl Z buat ngurungin.', align: 'fill', pad: 'sm',
      html: `
        <div id="pesanan-grid" aria-label="Pesanan"></div>`,
      js: `
        const nama = ['Raka Pradipta', 'Sekar Ayunda', 'Bima Santoso', 'Nadia Prameswari', 'Galih Wicaksono', 'Tari Handayani', 'Yusuf Maulana', 'Intan Permatasari'];
        const rasa = ['Es Doger', 'Cincau Hitam', 'Cendol', 'Blau Soda'];
        const status = ['Lunas', 'Menunggu', 'Dikirim', 'Batal'];
        const nada = { Lunas: 'success', Menunggu: 'warning', Dikirim: 'info', Batal: 'danger' };

        const rows = Array.from({ length: 268 }, (_, i) => ({
          id: \`KY-\${2081 - i}\`,
          nama: nama[(i * 5) % 8],
          rasa: rasa[(i * 3) % 4],
          gelas: ((i * 7) % 23) + 2,
          total: (((i * 37) % 91) + 9) * 15000,
          status: status[[0, 1, 0, 2, 0, 0, 3][i % 7]],
          tanggal: new Date(Date.UTC(2026, 11, 27 - Math.floor(i / 9))).toISOString().slice(0, 10),
        }));

        Raut.datagrid('#pesanan-grid', {
          rows,
          name: 'pesanan',
          page: 8,
          sizes: [8, 25, 50],
          columns: [
            { key: 'id', title: 'Pesanan', width: 94, pin: true },
            { key: 'nama', title: 'Pelanggan', width: 156, edit: true, validate: (v) => (v.trim() ? '' : 'Namanya jangan dikosongin') },
            { key: 'rasa', title: 'Rasa', type: 'select', options: rasa, filter: true, edit: true, width: 124 },
            { key: 'gelas', title: 'Gelas', type: 'number', edit: true, width: 88 },
            { key: 'total', title: 'Total', type: 'number', format: 'idr', width: 116 },
            { key: 'status', title: 'Status', filter: true, width: 108, render: (v) => Raut.h(\`span.rt-badge.rt-tone-\${nada[v]}\`, null, v) },
            { key: 'tanggal', title: 'Tanggal', type: 'date', width: 112 },
          ],
          bulk: [
            { text: 'Cetak label', icon: 'printer', run: (baris) => Raut.toast(\`Mencetak \${baris.length} label\`) },
            { text: 'Hapus', icon: 'trash', tone: 'danger', run: (baris, grid) => grid.remove(baris.map((b) => b.id)) },
          ],
        });` },
    { id: 'virtual', title: 'Sepuluh ribu baris', text: 'Dengan `page: 0`, cuma baris yang kelihatan yang ada di halaman. Digulir dan diurutkan tetap enteng.', align: 'fill', pad: 'sm',
      html: `
        <div id="sensor" aria-label="Rekaman sensor"></div>`,
      js: `
        const rows = Array.from({ length: 10000 }, (_, i) => ({
          id: i + 1,
          detik: i,
          suhu: +(28 + 66 * (1 - Math.exp(-i / 2600)) + Math.sin(i / 37) * 1.6).toFixed(1),
          laju: +(14 * Math.exp(-i / 3000) + Math.cos(i / 53) * 0.4).toFixed(2),
          fase: i < 2800 ? 'Larut' : i < 7200 ? 'Mendidih' : 'Mengental',
        }));
        Raut.datagrid('#sensor', {
          rows, page: 0, height: 340, density: 'compact', select: false,
          columns: [
            { key: 'detik', title: 'Detik', type: 'number', width: 100, pin: true },
            { key: 'suhu', title: 'Suhu', type: 'number', format: (v) => \`\${v.toLocaleString('id')} °C\` },
            { key: 'laju', title: 'Laju per menit', type: 'number' },
            { key: 'fase', title: 'Fase', filter: true },
          ],
        });` },
    { id: 'tabel', title: 'Dari tabel yang sudah ada', text: 'Bungkus `<table>` dari server. Isi sel yang berupa elemen, misalnya lencana, tetap dipertahankan.', align: 'fill', pad: 'sm',
      html: `
        <div data-rt="datagrid" data-page="0" data-select="false" aria-label="Stok gudang">
          <table>
            <thead><tr><th data-key="rasa" data-edit>Rasa</th><th data-key="stok" data-type="number" data-edit>Stok (gelas)</th><th data-key="gudang" data-filter>Gudang</th><th data-key="keadaan">Keadaan</th></tr></thead>
            <tbody>
              <tr><td>Es Doger</td><td>420</td><td>Bandung</td><td><span class="rt-badge rt-tone-success">Aman</span></td></tr>
              <tr><td>Cincau Hitam</td><td>260</td><td>Makassar</td><td><span class="rt-badge rt-tone-success">Aman</span></td></tr>
              <tr><td>Cendol Dawet</td><td>95</td><td>Bandung</td><td><span class="rt-badge rt-tone-warning">Menipis</span></td></tr>
              <tr><td>Blau Soda</td><td>14</td><td>Bandung</td><td><span class="rt-badge rt-tone-danger">Hampir habis</span></td></tr>
            </tbody>
          </table>
        </div>` },
    { id: 'server', title: 'Data dari server', text: 'Dengan `load`, pencarian, urutan, saringan, dan halaman dikirim ke server. Permintaan lama dibatalkan otomatis lewat `signal`.', align: 'fill', pad: 'sm',
      html: `
        <div id="kedai" aria-label="Kedai mitra"></div>`,
      js: `
        // Meniru server: 1.240 kedai, dijawab dalam 400 ms
        const kota = ['Bandung', 'Jakarta', 'Surabaya', 'Makassar', 'Medan'];
        const semua = Array.from({ length: 1240 }, (_, i) => ({ id: i + 1, nama: \`Kedai \${String(i + 1).padStart(4, '0')}\`, kota: kota[i % 5], jual: ((i * 13) % 290) + 40 }));

        Raut.datagrid('#kedai', {
          page: 5, sizes: [5, 10, 25], select: false,
          columns: [{ key: 'nama', title: 'Nama' }, { key: 'kota', title: 'Kota', filter: true, options: kota }, { key: 'jual', title: 'Gelas per hari', type: 'number' }],
          load: async ({ page, size, search, sort, filters, signal }) => {
            // const res = await fetch('/api/kedai?' + new URLSearchParams({ page, size, search }), { signal });
            await new Promise((ok) => setTimeout(ok, 400));
            let hasil = semua.filter((p) => p.nama.toLowerCase().includes(search.toLowerCase()) && (!filters.kota || filters.kota.includes(p.kota)));
            for (const { key, dir } of [...sort].reverse()) hasil = [...hasil].sort((a, b) => (a[key] > b[key] ? 1 : a[key] < b[key] ? -1 : 0) * (dir === 'desc' ? -1 : 1));
            return { rows: hasil.slice((page - 1) * size, page * size), total: hasil.length };
          },
        });` },
  ],
  attrs: [['columns', 'dari tabel', 'Larik `{ key, title, type, format, width, min, pin, edit, filter, hide, options, align, render, validate, compare }`.'], ['rows, rowKey', '`[]`, `id`', 'Data dan nama kolom kuncinya.'], ['page, sizes', '`10`', 'Baris per halaman. `0` memakai baris virtual.'], ['height', '`0`', 'Tinggi area gulir: angka piksel, atau `100%` untuk memenuhi wadah yang tingginya pasti. Baris virtual tanpa `height` dibatasi 640 px.'], ['select, search, toolbar, export', '`true`', 'Menyalakan atau mematikan bagiannya.'], ['density', '`normal`', '`compact`, `normal`, `roomy`.'], ['sort', '–', '`"total:desc"`, atau larik untuk beberapa kolom.'], ['tools', '–', 'Elemen tambahan di bilah atas, atau fungsi `(grid) => elemen`.'], ['bulk', '–', 'Aksi untuk baris terpilih: `{ text, icon, tone, run(rows, grid) }`.'], ['load', '–', '`async ({ page, size, search, sort, filters, signal }) => ({ rows, total })`.'], ['store', '–', 'Nama kunci untuk mengingat lebar, kolom tersembunyi, dan kerapatan.'], ['name', '`data`', 'Nama berkas CSV.'], ['separator', '`,`', 'Pemisah CSV. Isi `;` kalau dibuka di Excel berbahasa Indonesia.']],
  methods: [['.rows, .selected', 'Data dan baris terpilih. `.rows` bisa diisi ulang.'], ['.add(baris), .update(id, isi), .remove(id[])', 'Mengubah data.'], ['.sortBy(kolom), .filter(kolom, nilai[])', 'Mengurutkan dan menyaring.'], ['.undo(), .exportCsv()', 'Mengurungkan perubahan terakhir, mengunduh CSV.']],
  events: [['rt:edit', 'Sel diubah. `preventDefault()` membatalkan.', 'row, key, value, old'], ['rt:select', 'Pilihan berubah.', 'rows, keys'], ['rt:sort, rt:filter', 'Urutan atau saringan berubah.', '–'], ['rt:activate', 'Enter pada baris yang tidak bisa diubah.', 'row'], ['rt:error', '`load` gagal.', 'error']],
  keys: [['← → ↑ ↓', 'Berpindah sel.'], ['Enter', 'Mengubah sel. Langsung mengetik juga bisa.'], ['Space', 'Memilih baris.'], ['Shift ↓', 'Memperluas pilihan.'], ['Ctrl A', 'Memilih semua baris hasil saringan.'], ['Ctrl C', 'Menyalin baris terpilih sebagai teks bertab.'], ['Ctrl Z', 'Mengurungkan.'], ['Shift →', 'Di judul kolom: melebarkan.'], ['Ctrl End', 'Sel terakhir.']],
});

/* ── Chart ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'chart', name: 'Chart', group: 'Data', icon: 'chart-line-up', short: 'delapan jenis, tanpa pustaka', keywords: 'grafik diagram batang garis donat heatmap sparkline',
  shape: 'awan', mood: 'girang', lead: 'Datanya ditulis sebagai tabel HTML, terus digambar jadi batang jeli dan garis licin. Tabelnya tetap ada, jadi angkanya bisa dibaca siapa pun.',
  css: ['chart'], js: ['chart'],
  examples: [
    { id: 'area', title: 'Area', text: 'Satu seri terhadap waktu. Garis putus-putus menandai target.', align: 'fill',
      html: `
        <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="area" data-format="idr" data-tick="idrc" data-ref="40000000" data-ref-label="Target">
          <figcaption>Penjualan bulanan <small>Juli sampai Desember 2026</small></figcaption>
          <table>
            <thead><tr><th>Bulan</th><th>Penjualan</th></tr></thead>
            <tbody>
${baris([['Jul', 31200000], ['Agu', 28400000], ['Sep', 35100000], ['Okt', 33900000], ['Nov', 41200000], ['Des', 48200000]], '              ')}
            </tbody>
          </table>
        </figure>` },
    { id: 'garis', title: 'Garis', text: 'Klik nama seri di legenda buat nyembunyiin. Warna yang tersisa nggak ikut ganti.', align: 'fill',
      html: `
        <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="line" data-unit=" °C" data-min="20" data-max="110">
          <figcaption>Suhu panci <small>Suhu tiap menit, tiga panci terakhir</small></figcaption>
          <table>
            <thead><tr><th>Menit</th><th>Panci 214</th><th>Panci 213</th><th>Panci 212</th></tr></thead>
            <tbody>
${baris([[0, 28, 27, 29], [2, 41, 36, 38], [4, 55, 47, 45], [6, 68, 59, 54], [8, 79, 70, 62], [10, 88, 80, 71], [12, 94, 89, 78], [14, 97, 95, 84], [16, 98, 97, 90], [18, 92, 98, 94], [20, 81, 91, 96]], '              ')}
            </tbody>
          </table>
        </figure>` },
    { id: 'batang', title: 'Batang dan batang bertumpuk', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 300px">
          <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="bar" data-label="max">
            <figcaption>Pesanan per hari</figcaption>
            <table>
              <thead><tr><th>Hari</th><th>Pesanan</th></tr></thead>
              <tbody>
${baris([['Sen', 32], ['Sel', 38], ['Rab', 35], ['Kam', 41], ['Jum', 46], ['Sab', 57], ['Min', 41]], '                ')}
              </tbody>
            </table>
          </figure>
          <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="stacked" data-unit=" jt">
            <figcaption>Asal penjualan</figcaption>
            <table>
              <thead><tr><th>Bulan</th><th>Grosir</th><th>Kedai</th><th>Daring</th></tr></thead>
              <tbody>
${baris([['Sep', 18, 11, 6], ['Okt', 16, 11, 7], ['Nov', 20, 12, 9], ['Des', 23, 13, 12]], '                ')}
              </tbody>
            </table>
          </figure>
        </div>` },
    { id: 'peringkat', title: 'Peringkat dan komposisi', text: 'Batang mendatar buat nama yang panjang, donat buat paling banyak enam bagian.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 300px">
          <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="hbar" data-unit=" gelas">
            <figcaption>Rasa terlaris</figcaption>
            <table>
              <thead><tr><th>Rasa</th><th>Terjual</th></tr></thead>
              <tbody>
${baris([['Es Doger', 214], ['Cendol Dawet', 168], ['Cincau Hitam', 132], ['Blau Soda', 97], ['Lemon Selasih', 54]], '                ')}
              </tbody>
            </table>
          </figure>
          <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="donut" data-unit=" gelas" data-center="total stok">
            <figcaption>Stok gudang</figcaption>
            <table>
              <thead><tr><th>Asal</th><th>Stok</th></tr></thead>
              <tbody>
${baris([['Doger', 420], ['Cincau', 260], ['Cendol', 180], ['Blau', 95]], '                ')}
              </tbody>
            </table>
          </figure>
        </div>` },
    { id: 'panas', title: 'Peta panas', text: 'Satu warna dari muda ke tua. Panah papan ketik pindah antar sel.', align: 'fill',
      html: `
        <figure class="rt-card rt-card--pad rt-chart" data-rt="chart" data-type="heat" style="--rt-chart-h: 230px">
          <figcaption>Jam ramai <small>Rata-rata pesanan per jam</small></figcaption>
          <table>
            <thead><tr><th>Hari</th>${['07', '08', '09', '10', '11', '12', '13', '14', '15', '16', '17', '18'].map((j) => `<th>${j}</th>`).join('')}</tr></thead>
            <tbody>
${baris([['Sen', 6, 14, 12, 7, 6, 9, 8, 5, 6, 8, 7, 4], ['Sel', 7, 15, 13, 8, 6, 10, 9, 5, 7, 8, 8, 5], ['Rab', 6, 14, 12, 8, 7, 10, 8, 6, 6, 9, 8, 5], ['Kam', 7, 16, 14, 9, 7, 11, 9, 6, 7, 9, 9, 6], ['Jum', 8, 17, 14, 9, 5, 6, 10, 9, 10, 12, 13, 11], ['Sab', 5, 12, 18, 21, 19, 17, 16, 15, 17, 18, 16, 13], ['Min', 4, 10, 17, 22, 20, 16, 14, 13, 15, 15, 11, 7]], '              ')}
            </tbody>
          </table>
        </figure>` },
    { id: 'langsung', title: 'Data langsung', text: 'Dibuat dari JavaScript dan diperbarui tiap detik lewat `.update()`.', align: 'fill',
      html: `
        <figure class="rt-card rt-card--pad" id="langsung" aria-label="Suhu kulkas 2">
          <figcaption>Suhu kulkas <small>Kulkas 2, 30 detik terakhir</small></figcaption>
        </figure>`,
      js: `
        const el = document.querySelector('#langsung');
        let detik = 30;
        let suhu = Array.from({ length: 30 }, (_, i) => 4 + Math.sin(i / 3) * 0.5);
        const label = () => suhu.map((_, i) => \`\${detik - 30 + i} d\`);

        const grafik = Raut.chart(el, {
          type: 'line', unit: ' °C', animate: false, table: false,
          labels: label(), series: [{ name: 'Suhu', data: suhu }],
        });
        const jalan = setInterval(() => {
          if (!el.isConnected) return clearInterval(jalan);
          detik++;
          suhu = [...suhu.slice(1), +Math.max(2, Math.min(7, suhu.at(-1) + (Math.random() - 0.5) * 0.9)).toFixed(1)];
          grafik.update({ labels: label(), series: [{ name: 'Suhu', data: suhu }] });
        }, 1000);` },
  ],
  attrs: [['data-type', '`line`', '`area`, `line`, `bar`, `stacked`, `hbar`, `donut`, `spark`, `heat`.'], ['data-format, data-unit', '`number`', 'Format nilai: `number`, `compact`, `percent`, `idr`, `idrc`, `usd`. Untuk `percent`, tulis rasionya: `0.148` tampil 14,8%.'], ['data-tick', 'seperti format', 'Format khusus untuk sumbu.'], ['data-label', '`last`', 'Nilai yang ditulis langsung: `last`, `max`, `none`.'], ['data-ref, data-ref-label', '–', 'Garis acuan dan namanya.'], ['data-legend, data-table', '`true`', 'Legenda dan tombol lihat tabel.'], ['data-min, data-max', 'otomatis', 'Batas sumbu.'], ['data-animate', '`true`', '`false` langsung tampil jadi, tanpa digambar pelan-pelan.'], ['data-curve', '`smooth`', '`linear` untuk garis lurus. Kurva halusnya tidak pernah melewati titik data.'], ['data-color', '–', 'Pada `<th>`: warna seri itu.']],
  methods: [['Raut.chart(el, { type, labels, series })', '`series` berisi `{ name, data, color, fill }`. `fill: false` mematikan isi area untuk satu seri.'], ['.update({ labels, series })', 'Mengganti data.']],
  events: [['rt:point', 'Titik disorot kursor atau papan ketik.', 'index, label, values']],
  vars: [['--rt-chart-h', 'Tinggi bidang gambar.'], ['--rt-s1 … --rt-s8', 'Warna seri, sudah diperiksa untuk buta warna di kedua mode.']],
  keys: [['← →', 'Membaca titik satu per satu.'], ['↑ ↓', 'Di peta panas: naik atau turun satu baris.'], ['Home End', 'Titik pertama atau terakhir.'], ['Esc', 'Menutup keterangan.']],
});

/* ── Calendar ──────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'calendar', name: 'Calendar', group: 'Data', icon: 'calendar-dots', short: 'acara, seret, agenda', keywords: 'kalender jadwal acara event agenda',
  shape: 'permen', mood: 'mikir', lead: 'Acaranya kepingan jeli yang bisa diseret ke hari lain. Di wadah sempit, acaranya jadi titik dan agendanya turun ke bawah.',
  css: ['calendar'], js: ['calendar'],
  examples: [
    { id: 'jadwal', title: 'Jadwal', text: 'Klik dua kali di hari kosong buat nambah acara. Dari papan ketik: panah buat pindah, Enter buat nambah. Buka acaranya kalau mau dipindah tanpa menyeret, dan Esc membatalkan seretan.', align: 'fill', pad: 'sm',
      html: `
        <div class="rt-calendar" id="jadwal"></div>`,
      js: `
        const hari = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('sv'); };

        const jadwal = Raut.calendar('#jadwal', { events: [
          { date: hari(-25), time: '08:00', title: 'Belanja tape', color: '--rt-s3' },
          { date: hari(-21), title: 'Dago libur', color: '--rt-s4' },
          { date: hari(-18), time: '14:00', title: 'Foto menu', color: '--rt-s2' },
          { date: hari(-13), time: '09:00', title: 'Panci 214', color: '--rt-s1' },
          { date: hari(-13), time: '16:00', title: 'Kirim ke Braga', color: '--rt-s5' },
          { date: hari(-9), time: '10:00', title: 'Gajian', color: '--rt-s3' },
          { date: hari(-6), time: '09:00', title: 'Icip rasa baru', color: '--rt-s1' },
          { date: hari(-2), time: '10:30', title: 'Servis kulkas 2', color: '--rt-s2' },
          { date: hari(0), time: '13:00', title: 'Pemasok tape datang', color: '--rt-s3' },
          { date: hari(0), time: '15:30', title: 'Rapat stok', color: '--rt-s1' },
          { date: hari(1), title: 'Panci grosir', color: '--rt-s2' },
          { date: hari(3), time: '08:00', title: 'Kelas bikin jeli', color: '--rt-s5' },
          { date: hari(6), time: '13:00', title: 'Tanam pandan', color: '--rt-s4' },
          { date: hari(10), title: 'Setiabudi buka', color: '--rt-s2' },
          { date: hari(15), time: '11:00', title: 'Icip rasa baru', color: '--rt-s1' },
          { date: hari(20), time: '09:30', title: 'Stok opname', color: '--rt-s3' },
          { date: hari(24), time: '15:00', title: 'Rapat menu', color: '--rt-s5' },
        ] });
        jadwal.el.addEventListener('rt:move', (e) => console.log('Dipindah', e.detail));` },
  ],
  attrs: [['data-date', 'hari ini', 'Tanggal yang terpilih pertama kali.'], ['data-heading', '`3`', 'Tingkat judul bulannya (`<h3>`). Samakan dengan urutan judul di halamanmu.'], ['data-max-per-day', '`3`', 'Jumlah acara yang tampil sebelum diringkas.'], ['data-editable', '`true`', 'Mengizinkan menambah, menghapus, dan menyeret.'], ['events', '–', 'Larik `{ id, date, time, title, color, note }`, atau JSON di dalam `<script type="application/json">`.']],
  methods: [['.add(acara), .remove(id), .move(id, tanggal)', 'Mengubah acara.'], ['.select(tanggal), .go(1)', 'Memilih hari, berpindah bulan.']],
  events: [['rt:add, rt:remove', 'Acara ditambah atau dihapus.', 'event'], ['rt:move', 'Acara diseret ke hari lain.', 'event, from'], ['rt:select', 'Hari dipilih.', 'date, iso, events'], ['rt:navigate', 'Bulan berganti.', 'month']],
  keys: [['← → ↑ ↓', 'Berpindah hari.'], ['PgUp PgDn', 'Berpindah bulan.'], ['Enter', 'Menambah acara, atau membuka yang ada.']],
});

/* ── Timeline ──────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'timeline', name: 'Timeline', group: 'Data', icon: 'path', short: 'tegak dan mendatar', keywords: 'linimasa riwayat aktivitas history log',
  shape: 'tetes', mood: 'senang', lead: 'Urutan kejadian dengan tiga keadaan: sudah, lagi, dan nanti.',
  css: ['timeline'],
  examples: [
    { id: 'pengiriman', title: 'Pelacakan', align: 'fill',
      html: `
        <ol class="rt-timeline" style="max-width: 440px; margin-inline: auto">
          <li class="rt-timeline__item" data-state="done"><span class="rt-timeline__node">${i('check')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Pesanan dikemas</p><p class="rt-timeline__time">26 Des, 14.10</p></div></li>
          <li class="rt-timeline__item" data-state="done"><span class="rt-timeline__node">${i('check')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Diambil kurir</p><p class="rt-timeline__time">26 Des, 16.45</p></div></li>
          <li class="rt-timeline__item" data-state="now" aria-current="step"><span class="rt-timeline__node">${i('truck')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Lagi di jalan ke Bandung</p><p class="rt-timeline__time">Diperbarui 08.20</p><p class="rt-timeline__text">Kurirnya sudah lewat Cirebon, berhenti sebentar beli empal gentong.</p></div></li>
          <li class="rt-timeline__item" data-state="next"><span class="rt-timeline__node">${i('house-simple')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Tiba di Warung Kenyal</p><p class="rt-timeline__time">Perkiraan 28 Des siang</p></div></li>
        </ol>` },
    { id: 'aktivitas', title: 'Aktivitas tim', text: 'Titiknya boleh avatar, isinya boleh kartu.', align: 'fill',
      html: `
        <ol class="rt-timeline" style="max-width: 520px; margin-inline: auto">
          <li class="rt-timeline__item"><span class="rt-timeline__node">${av('sekar', '')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Sekar unggah hasil icip rasa</p><p class="rt-timeline__time">10.24</p>
            <div class="rt-card rt-card--pad" style="gap: 4px"><b>Es Doger, panci 214</b><span class="rt-small rt-muted">Santan, tape, nangka. Skor kenyal 9,8.</span></div></div></li>
          <li class="rt-timeline__item"><span class="rt-timeline__node">${av('bima', '')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Bima menandai 12 gelas siap kemas</p><p class="rt-timeline__time">11.02</p></div></li>
          <li class="rt-timeline__item"><span class="rt-timeline__node">${i('robot')}</span><div class="rt-timeline__body"><p class="rt-timeline__title">Stok diperbarui otomatis</p><p class="rt-timeline__time">11.03</p></div></li>
        </ol>` },
    { id: 'mendatar', title: 'Mendatar', text: 'Berubah tegak sendiri kalau wadahnya kurang dari 620 px.', align: 'fill',
      html: `
        <div class="rt-timeline-wrap">
          <ol class="rt-timeline rt-timeline--row">
            <li class="rt-timeline__item" data-state="done"><span class="rt-timeline__node">1</span><div class="rt-timeline__body"><p class="rt-timeline__title">Larutkan</p><p class="rt-timeline__text">Agar dan gula aren</p></div></li>
            <li class="rt-timeline__item" data-state="done"><span class="rt-timeline__node">2</span><div class="rt-timeline__body"><p class="rt-timeline__title">Didihkan</p><p class="rt-timeline__text">12 menit, diaduk terus</p></div></li>
            <li class="rt-timeline__item" data-state="now"><span class="rt-timeline__node">3</span><div class="rt-timeline__body"><p class="rt-timeline__title">Dinginkan</p><p class="rt-timeline__text">Dua jam di kulkas</p></div></li>
            <li class="rt-timeline__item" data-state="next"><span class="rt-timeline__node">4</span><div class="rt-timeline__body"><p class="rt-timeline__title">Sikat</p><p class="rt-timeline__text">Sebelum magrib</p></div></li>
          </ol>
        </div>` },
  ],
  classes: [['rt-timeline', 'Pada `<ol>`.'], ['rt-timeline__item', '`data-state`: `done`, `now`, `next`.'], ['rt-timeline__node, --dot', 'Bulatan berisi ikon, angka, atau avatar. `--dot` hanya titik.'], ['rt-timeline--row', 'Mendatar, di dalam `rt-timeline-wrap`.']],
});

/* ── Carousel ──────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'carousel', name: 'Carousel', group: 'Data', icon: 'cards-three', shape: 'permen', mood: 'girang', short: 'ditarik, goyang, berhenti pas', keywords: 'korsel slider galeri slideshow geser foto swiper kartu',
  lead: 'Kartunya condong waktu ditarik, terus membal tegak pas berhenti. Mukanya loncat dari titik ke titik.',
  css: ['carousel', 'pagination'], js: ['carousel'],
  examples: [
    { id: 'menu', title: 'Menu andalan', text: 'Tarik pakai kursor, jari, trackpad, atau panah. Gulirannya milik browser sendiri, jadi rasanya sama kayak aplikasi di ponselmu.', pad: 'none', align: 'fill', plain: true,
      html: `
        <div class="rt-wall" style="padding: 20px 0 30px">
          <section class="rt-carousel" id="andalan" data-rt="carousel" data-start="2" aria-label="Menu andalan" style="--rt-slide-w: min(72cqi, 286px)">
            <div class="rt-carousel__track">
              ${[['Es Doger', 'Santan, tape, nangka', '18', 'karet', 'bunga', 'girang', 'stroberi'], ['Cendol Dawet', 'Pandan dan gula aren', '18', 'apel', 'tetes', 'senang', 'lemon'], ['Blau Soda', 'Soda dan kelapa muda', '22', 'soda', 'bulat', 'kaget', 'blueberry'], ['Lemon Selasih', 'Asemnya pelan-pelan', '20', 'lemon', 'bintang', 'keren', 'jeruk'], ['Markisa Biji', 'Bijinya ikut dikunyah', '20', 'jeruk', 'hati', 'naksir', 'stroberi'], ['Leci Mawar', 'Wangi sampai parkiran', '22', 'anggur', 'permen', 'intip', 'karet']].map(([n, t, h, r, s, m, w]) => `<article class="rt-card rt-card--jelly rt-card--pad" data-rasa="${r}" style="min-height: 372px; justify-content: space-between">
                <div><h3 class="rt-h1">${n}</h3><p>${t}</p></div>
                <i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${m}" data-rasa="${w}" style="--rt-face: 148px; align-self: center"></i>
                <div class="rt-row rt-row--between rt-row--nowrap"><b class="rt-h3">Rp ${h}.000</b><button class="rt-btn" type="button" data-rt-burst>Mau ini</button></div>
              </article>`).join('\n              ')}
            </div>
          </section>
        </div>` },
    { id: 'jalan', title: 'Jalan sendiri', text: 'Tombol jedanya sudah ada. Dia juga berhenti waktu disentuh, difokus, keluar layar, atau waktu perangkatmu minta gerak dikurangi.', align: 'fill',
      html: `
        <section class="rt-carousel" data-rt="carousel" data-auto="3200" aria-label="Cabang Kenyal" style="--rt-slide-w: min(84cqi, 460px)">
          <div class="rt-carousel__track">
            ${[['fajar', 'Lembang', 'Buka 05.30, paling cepat sepi'], ['siang', 'Braga', 'Buka 10.00, paling panjang antreannya'], ['senja', 'Setiabudi', 'Buka 15.00, paling enak buat nongkrong'], ['malam', 'Dago', 'Buka 17.00, paling malam tutupnya']].map(([f, n, t]) => `<figure class="rt-card" style="overflow: clip">
              <img src="${img(f)}" alt="" style="width: 100%; aspect-ratio: 16 / 10; object-fit: cover">
              <figcaption style="padding: 14px 22px 22px"><h3 class="rt-h2">${n}</h3><p class="rt-muted">${t}</p></figcaption>
            </figure>`).join('\n            ')}
          </div>
        </section>` },
    { id: 'kiri', title: 'Rata kiri', text: '`rt-carousel--start` buat rak yang isinya banyak. Lebih dari sembilan butir, titiknya ganti jadi hitungan.', align: 'fill',
      html: `
        <section class="rt-carousel rt-carousel--start" data-rt="carousel" data-loop="false" aria-label="Baru masuk gudang" style="--rt-slide-w: 176px; --rt-slide-gap: 12px">
          <div class="rt-carousel__track">
            ${[['Tape ketan', '14 kg', 'lemon', 'mikir'], ['Nangka', '32 kg', 'jeruk', 'girang'], ['Selasih', '6 kg', 'kola', 'kaget'], ['Cincau', '41 kg', 'apel', 'tidur'], ['Gula aren', '28 kg', 'jeruk', 'naksir'], ['Santan', '55 liter', 'karet', 'senang'], ['Soda', '120 botol', 'soda', 'pusing'], ['Kelapa muda', '64 butir', 'apel', 'keren'], ['Leci', '18 kaleng', 'stroberi', 'malu'], ['Es batu', '90 kg', 'blueberry', 'mangap']].map(([n, t, r, m]) => `<article class="rt-card rt-card--pad" style="gap: 14px">${muka(m, r, '--rt-face: 58px')}<div><h3 class="rt-h3">${n}</h3><p class="rt-muted">${t}</p></div></article>`).join('\n            ')}
          </div>
        </section>` },
    { id: 'kenalan', title: 'Satu layar satu langkah', text: 'Selebar wadahnya, tanpa putaran. Pas buat perkenalan pertama kali buka aplikasi.', align: 'fill',
      html: `
        <div class="rt-card" style="max-width: 420px; margin-inline: auto; padding-bottom: 24px; overflow: clip">
          <section class="rt-carousel" id="kenalan" data-rt="carousel" data-loop="false" aria-label="Kenalan" style="--rt-slide-w: 100cqi; --rt-slide-gap: 0px">
            <div class="rt-carousel__track">
              ${[['kotak', 'senang', 'soda', 'Catat sekali', 'Pesanan masuk dari mana pun, daftarnya satu.'], ['tetes', 'mikir', 'lemon', 'Dapur tahu duluan', 'Yang paling lama nunggu naik sendiri ke atas.'], ['hati', 'girang', 'karet', 'Tinggal goyang', 'Sisanya biar jelinya yang ngingetin.']].map(([s, m, r, t, d]) => `<div style="display: grid; justify-items: center; gap: 10px; padding: 6px 34px; text-align: center">
                <i class="rt-face" data-rt="face" data-shape="${s}" data-mood="${m}" data-rasa="${r}" style="--rt-face: 156px"></i>
                <h3 class="rt-h2">${t}</h3><p class="rt-muted">${d}</p>
              </div>`).join('\n              ')}
            </div>
          </section>
        </div>`,
      js: `
        document.querySelector('#kenalan').addEventListener('rt:change', (e) => {
          Raut.get(e.detail.slide.querySelector('.rt-face')).hop();
        });` },
  ],
  classes: [['rt-carousel, __track', 'Pembungkus, dan rel yang berisi kartu apa pun.'], ['rt-carousel--start', 'Kartu berhenti di tepi depan, bukan di tengah.'], ['rt-carousel--flat', 'Tanpa miring dan tanpa mengecil.'], ['rt-dots--muka', 'Titik dengan kepala yang meloncat. Bisa dipakai lepas dari carousel.']],
  attrs: [['data-start', '`0`', 'Kartu yang tampil pertama, mulai dari nol.'], ['data-auto', '`0`', 'Jeda pindah otomatis dalam milidetik. Nol berarti diam.'], ['data-loop', '`true`', 'Dari kartu terakhir kembali ke awal.'], ['data-face', '`true`', '`false` memakai titik biasa.'], ['data-dots', '`true`', '`false` mengganti titik dengan hitungan.'], ['data-bar', '`true`', '`false` menghilangkan tombol dan titiknya.']],
  methods: [["Raut.carousel('#andalan').go(2)", 'Pindah ke kartu ketiga.'], ['.next() .prev()', 'Kartu berikutnya atau sebelumnya.'], ['.index', 'Nomor kartu sekarang, mulai dari nol. Diisi berarti pindah tanpa animasi.'], ['.pause() .play()', 'Menahan atau melanjutkan pindah otomatis.']],
  events: [['rt:change', 'Kartu berganti, lewat cara apa pun.', 'index, from, slide']],
  vars: [['--rt-slide-w', 'Lebar satu kartu. `cqi` dihitung dari lebar carousel.'], ['--rt-slide-gap', 'Jarak antar kartu.']],
  keys: [['← →', 'Kartu sebelumnya atau berikutnya, saat relnya difokus.'], ['Home End', 'Kartu pertama atau terakhir.'], ['Tab', 'Masuk ke isi kartu. Kartunya ikut bergeser ke tengah.']],
});

/* ── Accordion ─────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'accordion', name: 'Accordion', group: 'Data', icon: 'rows', short: 'tanpa JavaScript', keywords: 'faq lipat buka tutup details collapse',
  shape: 'awan', mood: 'kaget', lead: 'Dalamnya `<details>` bawaan browser, termasuk animasi tingginya. Nol JavaScript.',
  css: ['accordion'],
  examples: [
    { id: 'dasar', title: 'Satu terbuka', text: '`name` yang sama bikin cuma satu yang terbuka. Hapus atributnya kalau semuanya boleh kebuka bareng.', align: 'fill',
      html: `
        <div class="rt-accordion" style="max-width: 600px; margin-inline: auto">
          <details class="rt-accordion__item" name="tanya" open><summary>Jelinya tahan berapa lama?</summary><div class="rt-accordion__body">Paling enak hari itu juga. Di kulkas kuat dua hari, habis itu kenyalnya mulai males.</div></details>
          <details class="rt-accordion__item" name="tanya"><summary>Bisa minta lebih kenyal?</summary><div class="rt-accordion__body">Bisa. Ada lima tingkat, dari lembek sampai bola bekel. Pilih waktu pesan.</div></details>
          <details class="rt-accordion__item" name="tanya"><summary>Ada harga grosir?</summary><div class="rt-accordion__body">Mulai 100 gelas per bulan. Harganya dikunci tiga bulan, jadi menumu nggak ikut naik turun.</div></details>
        </div>` },
    { id: 'terpisah', title: 'Terpisah', text: 'Tiap butir berdiri sendiri. Pas buat halaman setelan.', align: 'fill',
      html: `
        <div class="rt-accordion rt-accordion--split" style="max-width: 600px; margin-inline: auto">
          <details class="rt-accordion__item" name="atur"><summary>${i('truck')} Pengiriman</summary><div class="rt-accordion__body">Reguler 2–4 hari, kilat hari yang sama untuk Bandung dan Jakarta.</div></details>
          <details class="rt-accordion__item" name="atur" open><summary>${i('credit-card')} Pembayaran</summary><div class="rt-accordion__body">Transfer bank, QRIS, atau termin 14 hari untuk pelanggan grosir.</div></details>
          <details class="rt-accordion__item" name="atur"><summary>${i('arrow-u-up-left')} Pengembalian</summary><div class="rt-accordion__body">Kabari kalau rasanya nggak sesuai. Kami ganti, gelasnya nggak usah dibalikin.</div></details>
        </div>` },
    { id: 'polos', title: 'Polos', align: 'fill',
      html: `
        <div class="rt-accordion rt-accordion--plain" style="max-width: 600px; margin-inline: auto">
          <details class="rt-accordion__item"><summary>Spesifikasi</summary><div class="rt-accordion__body">Santan segar, tape ketan, dan nangka. Jelinya dimasak pagi, dijual hari itu juga.</div></details>
          <details class="rt-accordion__item"><summary>Cara minum</summary><div class="rt-accordion__body">Aduk dari bawah, seruput dari atas, kunyah sisanya.</div></details>
        </div>` },
  ],
  classes: [['rt-accordion', 'Pembungkus.'], ['rt-accordion__item, __body', 'Pada `<details>` dan isinya.'], ['rt-accordion--split --plain', 'Varian.']],
  attrs: [['name', '–', 'Atribut asli `<details>`. Nama yang sama berarti hanya satu yang terbuka.']],
  keys: [['Enter', 'Membuka atau menutup.'], ['Tab', 'Ke judul berikutnya.']],
});

/* ── Empty ─────────────────────────────────────────────────────────────────────────── */
DOCS.page({
  id: 'empty', name: 'Empty state', group: 'Data', icon: 'folder-open', short: 'kosong, tidak ketemu, galat', keywords: 'kosong tidak ada data ilustrasi 404',
  shape: 'bulat', mood: 'sedih', lead: 'Layar kosong itu ajakan, bukan jalan buntu. Ada yang duduk di mangkuk nemenin, moodnya bisa kamu pilih.',
  css: ['empty'],
  examples: [
    { id: 'mulai', title: 'Belum ada data', align: 'fill',
      html: `
        <div class="rt-card">
          <div class="rt-empty">
            <div class="rt-empty__art">${wajah('tidur', 'bulat')}</div>
            <h3 class="rt-empty__title">Sepi banget di sini</h3>
            <p class="rt-empty__text">Pesanan pertamamu bakal muncul begitu ada yang bayar.</p>
            <div class="rt-empty__actions"><button class="rt-btn rt-btn--solid" type="button">Buat pesanan</button><button class="rt-btn" type="button">Bagikan tautan toko</button></div>
          </div>
        </div>` },
    { id: 'lain', title: 'Nggak ketemu dan gagal', text: 'Bilang apa yang terjadi, terus kasih tahu harus ngapain.', align: 'fill',
      html: `
        <div class="rt-auto" style="--min: 270px">
          <div class="rt-empty rt-empty--drop">
            <div class="rt-empty__art">${wajah('mikir', 'awan', 'soda')}</div>
            <h3 class="rt-empty__title">“Es dodger” nggak ketemu</h3>
            <p class="rt-empty__text">Mungkin maksudmu doger? Coba kata yang lebih pendek, atau hapus saringan Bandung.</p>
            <div class="rt-empty__actions"><button class="rt-btn rt-btn--sm" type="button">Hapus saringan</button></div>
          </div>
          <div class="rt-empty rt-empty--drop rt-tone-danger">
            <div class="rt-empty__art">${wajah('pusing', 'tetes', 'stroberi')}</div>
            <h3 class="rt-empty__title">Servernya nggak nyahut</h3>
            <p class="rt-empty__text">Perubahanmu aman di perangkat ini dan bakal dikirim ulang.</p>
            <div class="rt-empty__actions"><button class="rt-btn rt-btn--sm" type="button">${i('arrow-clockwise')} Coba lagi</button></div>
          </div>
        </div>` },
  ],
  classes: [['rt-empty', '`__art`, `__title`, `__text`, `__actions`.'], ['rt-empty__art', 'Mangkuknya. Isi dengan satu `rt-face`.'], ['rt-empty--drop', 'Seluruh areanya cekung, untuk tempat menjatuhkan sesuatu.']],
});
})();
