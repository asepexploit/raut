<p align="center">
  <a href="https://asepexploit.github.io/raut/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/hero-still.webp">
      <img src="docs/assets/readme/hero.webp" width="100%" alt="Huruf jeli raksasa bertuliskan “UI that gets MOODY”, dengan delapan muka jeli dan satu saklar yang tidur di atasnya. Kursor memencet tombol “don't press”, semuanya melompat, lalu katanya berganti jadi ANGRY, GIGGLY, dan SLEEPY.">
    </picture>
  </a>
</p>

<h1 align="center">Raut, UI yang bisa baper</h1>

<p align="center">
  <b>52 komponen rasa jeli untuk HTML, CSS, dan JavaScript biasa.</b><br>
  Kenyal waktu dipencet, melirik waktu didekati, dan ngambek kalau kebanyakan dicolek.<br>
  Nol dependensi. Nggak perlu build. Terang dan gelap sudah jadi satu.
</p>

<p align="center">
  <a href="https://asepexploit.github.io/raut/"><img src="docs/assets/readme/button-demo-id.webp" height="62" alt="Buka demonya"></a>
  <a href="#pasang"><img src="docs/assets/readme/button-start-id.webp" height="62" alt="Cara pasang"></a>
  <a href="README.md"><img src="docs/assets/readme/button-english.webp" height="62" alt="Read in English"></a>
</p>

Semua gambar di halaman ini direkam langsung dari komponennya di browser. Nggak ada mockup.

## Mereka nggak ngintip. Kayaknya.

<p>
  <a href="https://asepexploit.github.io/raut/examples/masuk.html">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/sign-in-still.webp">
      <img src="docs/assets/readme/sign-in.webp" width="100%" alt="Kartu masuk di depan kerumunan muka jeli. Waktu sandi diketik, semuanya tutup mata. Waktu sandinya ditampilkan, mereka ngintip dari sela jari. Setelah berhasil masuk, semuanya bersorak.">
    </picture>
  </a>
</p>

Klik kolom sandi, seisi penonton tutup mata. Pencet ikon mata, mereka ngintip dari sela jari. Begitu berhasil masuk, semuanya sorak. Kuncinya cuma satu atribut:

```html
<i class="rt-face" data-rt="face" data-shape="hati" data-watch="#masuk"></i>
```

<sub>Direkam dari <a href="https://asepexploit.github.io/raut/examples/masuk.html">halaman yang bisa kamu buka sekarang</a>. Untuk klip ini teksnya diterjemahkan ke bahasa Inggris dan langkah kode sekali pakainya dilewati.</sub>

## Pasang

Tempel ini ke berkas `index.html` kosong, lalu buka.

```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kenyal</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.css">
  <script src="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.js" defer></script>
</head>
<body class="rt" style="display: grid; place-content: center; justify-items: center; gap: 32px; min-height: 100vh">
  <i class="rt-face" data-rt="face" data-shape="bintang" data-mood="senang" style="--rt-face: 200px"></i>
  <button class="rt-btn rt-btn--solid rt-btn--xl" type="button" data-rt-burst>Pencet</button>
</body>
</html>
```

Sekarang colek bintangnya enam kali, cepat-cepat.

**Pakai bundler**, pasang langsung dari GitHub:

```sh
npm install github:asepexploit/raut
```

```js
import 'raut-ui/css';
import 'raut-ui/dist/raut-icons.css'; // boleh dilewat: 303 ikon garis, 72 dua nada
import { toast, confirm } from 'raut-ui';

if (await confirm({ title: 'Hapus pesanan ini?', tone: 'danger', confirm: 'Hapus' })) {
  toast.success({ title: 'Terhapus', text: 'Dia memaafkanmu.', mood: 'naksir' });
}
```

**Tanpa itu semua**, [unduh zip-nya](https://github.com/asepexploit/raut/releases/latest/download/raut-dist.zip), taruh folder `dist` di proyekmu, lalu tautkan dua berkas yang sama. Sudah, itu saja.

## Yang bisa mereka lakukan

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/uploader"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/feed-still.webp"><img src="docs/assets/readme/feed.webp" width="100%" alt="Berkas gambar diseret ke jeli ungu. Mulutnya menganga, berkasnya dimakan, lalu dikunyah."></picture></a>
      <b>Makan berkasmu.</b> Mulutnya menganga begitu ada berkas mendekat.
    </td>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/geser"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/pay-still.webp"><img src="docs/assets/readme/pay.webp" width="100%" alt="Bola jeli hijau digeser di jalurnya sampai tulisannya berubah jadi Paid dan konfeti beterbangan."></picture></a>
      <b>Serius soal bayaran.</b> Makin dekat makin girang, dan dia nunggu servermu selesai.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/button/tahan"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/delete-still.webp"><img src="docs/assets/readme/delete.webp" width="100%" alt="Tiga jeli panik selagi tombol hapus ditahan, lalu meletus. Tombol Undo mengembalikan mereka."></picture></a>
      <b>Tahu kalau mau dihapus.</b> Tahan buat hapus, terus urungkan karena nggak tega.
    </td>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/slider"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/fridge-still.webp"><img src="docs/assets/readme/fridge.webp" width="100%" alt="Slider suhu kulkas di samping jeli kotak. Di 0 derajat dia beku, di 12 derajat memerah dan mulai lumer."></picture></a>
      <b>Punya suhu favorit.</b> Jempol slidernya pun ikut cemas.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/choice"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/switches-still.webp"><img src="docs/assets/readme/switches.webp" width="100%" alt="Tiga saklar berwajah. Dimatikan mereka tidur, dinyalakan mereka bangun sambil senyum."></picture></a>
      <b>Tidur waktu dimatikan.</b> Dalamnya tetap checkbox biasa.
    </td>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/tumpukan"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/cards-still.webp"><img src="docs/assets/readme/cards.webp" width="100%" alt="Tumpukan kartu rasa dilempar ke kiri dan kanan."></picture></a>
      <b>Nunggu dipilih.</b> Digeser, dijentik, atau pakai tombol panah.
    </td>
  </tr>
</table>

## Isinya

<p>
  <a href="https://asepexploit.github.io/raut/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/wall-dark.webp">
      <img src="docs/assets/readme/wall-light.webp" width="100%" alt="Dinding komponen: statistik, kalender, grafik batang, palet perintah, obrolan, progres, kode sekali pakai, kartu harga, saklar, slider, dan tombol.">
    </picture>
  </a>
</p>

<table>
  <tr><td><b>Dasar</b></td><td><a href="https://asepexploit.github.io/raut/#/button">Button</a> · <a href="https://asepexploit.github.io/raut/#/card">Card</a> · <a href="https://asepexploit.github.io/raut/#/badge">Badge</a> · <a href="https://asepexploit.github.io/raut/#/avatar">Avatar</a></td></tr>
  <tr><td><b>Formulir</b></td><td><a href="https://asepexploit.github.io/raut/#/input">Input</a> · <a href="https://asepexploit.github.io/raut/#/select">Select</a> · <a href="https://asepexploit.github.io/raut/#/choice">Checkbox, radio, switch, chip</a> · <a href="https://asepexploit.github.io/raut/#/slider">Slider</a> · <a href="https://asepexploit.github.io/raut/#/datepicker">Date picker</a> · <a href="https://asepexploit.github.io/raut/#/uploader">Uploader</a> · <a href="https://asepexploit.github.io/raut/#/form">Form, sandi, OTP</a></td></tr>
  <tr><td><b>Navigasi</b></td><td><a href="https://asepexploit.github.io/raut/#/navbar">Navbar</a> · <a href="https://asepexploit.github.io/raut/#/sidebar">Sidebar</a> · <a href="https://asepexploit.github.io/raut/#/tabs">Tabs</a> · <a href="https://asepexploit.github.io/raut/#/breadcrumb">Breadcrumb</a> · <a href="https://asepexploit.github.io/raut/#/pagination">Pagination</a> · <a href="https://asepexploit.github.io/raut/#/stepper">Stepper</a></td></tr>
  <tr><td><b>Overlay</b></td><td><a href="https://asepexploit.github.io/raut/#/dialog">Dialog</a> · <a href="https://asepexploit.github.io/raut/#/drawer">Drawer</a> · <a href="https://asepexploit.github.io/raut/#/menu">Menu</a> · <a href="https://asepexploit.github.io/raut/#/popover">Popover</a> · <a href="https://asepexploit.github.io/raut/#/tooltip">Tooltip</a> · <a href="https://asepexploit.github.io/raut/#/command">Palet perintah</a></td></tr>
  <tr><td><b>Umpan balik</b></td><td><a href="https://asepexploit.github.io/raut/#/toast">Toast</a> · <a href="https://asepexploit.github.io/raut/#/alert">Alert</a> · <a href="https://asepexploit.github.io/raut/#/notification">Notifikasi</a> · <a href="https://asepexploit.github.io/raut/#/progress">Progress</a> · <a href="https://asepexploit.github.io/raut/#/loader">Loader dan kerangka</a></td></tr>
  <tr><td><b>Data</b></td><td><a href="https://asepexploit.github.io/raut/#/table">Tabel</a> · <a href="https://asepexploit.github.io/raut/#/datagrid">Data grid</a> · <a href="https://asepexploit.github.io/raut/#/chart">Grafik</a> · <a href="https://asepexploit.github.io/raut/#/calendar">Kalender</a> · <a href="https://asepexploit.github.io/raut/#/timeline">Timeline</a> · <a href="https://asepexploit.github.io/raut/#/carousel">Carousel</a> · <a href="https://asepexploit.github.io/raut/#/accordion">Accordion</a> · <a href="https://asepexploit.github.io/raut/#/empty">Keadaan kosong</a></td></tr>
  <tr><td><b>Seru</b></td><td><a href="https://asepexploit.github.io/raut/#/face">Muka</a> · <a href="https://asepexploit.github.io/raut/#/reaksi">Reaksi</a> · <a href="https://asepexploit.github.io/raut/#/dok">Dok</a> · <a href="https://asepexploit.github.io/raut/#/tumpukan">Tumpukan kartu</a> · <a href="https://asepexploit.github.io/raut/#/gosok">Kartu gosok</a> · <a href="https://asepexploit.github.io/raut/#/geser">Geser buat bayar</a> · <a href="https://asepexploit.github.io/raut/#/stiker">Stiker</a> · <a href="https://asepexploit.github.io/raut/#/marquee">Marquee</a> · <a href="https://asepexploit.github.io/raut/#/huruf">Huruf jeli</a> · <a href="https://asepexploit.github.io/raut/#/obrolan">Obrolan</a> · <a href="https://asepexploit.github.io/raut/#/kolam">Kolam fisika</a> · <a href="https://asepexploit.github.io/raut/#/cipratan">Cipratan dan bunyi</a></td></tr>
  <tr><td><b>Tata letak</b></td><td><a href="https://asepexploit.github.io/raut/#/grid">Grid</a> · <a href="https://asepexploit.github.io/raut/#/bento">Bento</a> · <a href="https://asepexploit.github.io/raut/#/section">Section</a> · <a href="https://asepexploit.github.io/raut/#/shell">Kerangka aplikasi</a></td></tr>
</table>

Di [dokumentasinya](https://asepexploit.github.io/raut/) semua contoh bisa dimainkan, diubah di tempat, dilihat selebar ponsel, dan disalin HTML, CSS, atau JS-nya.

### Tiga bahan

Semua komponen dibuat dari tiga bahan. Sekali kenal, kamu langsung tahu mana yang bisa dipencet.

| Bahan | Tugasnya | Wujudnya |
| --- | --- | --- |
| **Jeli** | Yang dipencet | Berwarna, mengilap, membal. Tombol, saklar, tab, jempol slider |
| **Mochi** | Yang dibaca | Putih empuk dengan bibir di bawah. Kartu, menu, dialog |
| **Mangkuk** | Yang diisi | Cekung. Isian, alur slider, baki, area kosong |

## Cara kerjanya

- **Kelas** `rt-*` buat tampilan, dengan dua tanda hubung buat variannya: `rt-btn rt-btn--solid rt-btn--lg`.
- **Atribut** `data-rt="..."` buat perilaku. Markup yang nyusul dari `fetch`, htmx, atau Livewire ikut aktif sendiri, dan yang dihapus ikut dibersihkan.
- **Event** berawalan `rt:`, misalnya `rt:change`, dengan datanya di `event.detail`.
- **Instansi** lewat `Raut.<komponen>(elemen)`, misalnya `Raut.datagrid('#pesanan', { rows, columns })`.

```js
Raut.toast.success({ title: 'Uangnya masuk!', text: 'Rp 1.180.000 dari Es Pagi', mood: 'girang' });

if (await Raut.confirm({ title: 'Hapus pesanan ini?', tone: 'danger', confirm: 'Hapus' })) hapus();

Raut.open('#laci');
Raut.face('#maskot').mood('kaget').hop();
```

## Empat belas mood, delapan badan

<p>
  <a href="https://asepexploit.github.io/raut/#/face">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/moods-dark.webp">
      <img src="docs/assets/readme/moods-light.webp" width="100%" alt="Empat belas muka jeli dengan mood berbeda-beda.">
    </picture>
  </a>
</p>

Nama Indonesianya: `biasa` `senang` `girang` `kaget` `sedih` `marah` `tidur` `mikir` `malu` `intip` `naksir` `pusing` `mangap` `keren`. Badannya: `bulat` `kotak` `bunga` `awan` `bintang` `tetes` `hati` `permen`. Nama Inggris juga jalan.

## Sembilan rasa

<p>
  <a href="https://asepexploit.github.io/raut/#/tema">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/flavours-dark.webp">
      <img src="docs/assets/readme/flavours-light.webp" width="100%" alt="Sembilan petak rasa, masing-masing dengan muka, tombol, dan saklar.">
    </picture>
  </a>
</p>

Tulis di `<html>` buat seisi halaman, atau di satu elemen aja.

```html
<html data-rasa="soda" data-theme="dark">
<button class="rt-btn rt-btn--solid" data-rasa="lemon">Kuning sendiri</button>
<section class="rt-theme rt-wall" data-rasa="anggur">Satu bagian penuh ungu</section>
```

Kelas `rt-theme` menghitung ulang seluruh warna di dalam elemen itu: latar, kartu, teks, sampai bayangan. Tanpa `data-theme`, terang dan gelap mengikuti perangkat.

Mau racikan sendiri? Aduk di [studio tema](https://asepexploit.github.io/raut/#/tema), atau timpa angkanya:

```css
:root {
  --rt-accent-l: .78;     /* terang aksen */
  --rt-accent-c: .14;     /* pekatnya */
  --rt-accent-h: 222;     /* rona, 0 sampai 360 */
  --rt-tint-h: 222;       /* warna susu di latar */
  --rt-radius: 16px;      /* semua sudut dihitung dari sini */
  --rt-density: 1;        /* tinggi kontrol dan jarak */
  --rt-gloss: 1;          /* kilap, 0 berarti dof */
  --rt-speed: 1;          /* durasi gerak */
  --rt-font: "Gabarito", system-ui, sans-serif;
  --rt-font-display: "Bagel Fat One", sans-serif;
}
```

Warna teks di atas aksen dihitung sendiri. Buat garis tipis dan batang grafik di atas kartu, pakai `--rt-accent-mark`: warnanya sama, tapi dijaga tetap kelihatan walau aksennya kuning atau cokelat tua.

Gerakannya punya satu kenop. Rumus pegasnya sama buat CSS dan JavaScript.

```js
Raut.theme.set({ rasa: 'karet', mode: 'dark', kenyal: 0.9 }); // tersimpan di localStorage
```

Buat layar yang serius, redam semuanya dari `<html>`: `<html data-kenyal="kaku" style="--rt-gloss: .2">`.

Proyek yang sudah penuh CSS bisa pakai `dist/raut.layer.css`. Isinya sama, tapi dibungkus `@layer raut`, jadi gaya milikmu selalu menang.

## Buat semua orang

- **Papan ketik.** Semua bisa dijalankan tanpa kursor, termasuk yang diseret, digeser, dan digosok. Daftar tombolnya ada di halaman [Aksesibilitas](https://asepexploit.github.io/raut/#/aksesibilitas).
- **Pembaca layar.** Elemen HTML asli dulu, ARIA belakangan. Wajahnya hiasan, jadi nggak ikut dibacakan.
- **Gerak minimal.** Kalau perangkatnya minta gerak dikurangi, pantulan dan cipratannya berhenti.
- **Kontras.** Tulisan dan cincin fokus ikut alasnya, jadi komponen apa pun tetap terbaca di atas dinding warna, gradasi, dan kaca.
- **Tema kontras Windows.** Bayangan diganti garis tepi, yang terpilih memakai warna sorot sistem.
- **Kanan ke kiri.** Pasang `dir="rtl"` di `<html>`, semuanya ikut berbalik.

## Ambil seperlunya

| Berkas | Setelah gzip | Isinya |
| --- | --- | --- |
| `raut.min.css` | 51 KB | Semua komponen, terang dan gelap |
| `raut.min.js` | 73 KB | Semua yang bergerak |
| `raut-icons.css` | 52 KB | Boleh dilewat. 303 ikon garis dan 72 dua nada |

- **Satu komponen aja.** Buka contohnya, pilih tab CSS, lalu `mandiri.css`. Isinya token, dasar, komponen itu, dan ikon yang dipakainya.
- **Beberapa ikon aja.** Di [halaman Ikon](https://asepexploit.github.io/raut/#/ikon), centang yang kamu mau lalu salin CSS-nya.
- **Paket lebih kecil.** Hapus baris yang nggak kepakai di `src/css/raut.css` dan `src/js/index.js`, lalu bangun ulang.

## Empat halaman jadi

<p>
  <a href="https://asepexploit.github.io/raut/examples/beranda.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/beranda-desktop-gelap.webp"><img src="docs/assets/halaman/beranda-desktop-terang.webp" width="49%" alt="Beranda merek es serut"></picture></a>
  <a href="https://asepexploit.github.io/raut/examples/dasbor.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/dasbor-desktop-gelap.webp"><img src="docs/assets/halaman/dasbor-desktop-terang.webp" width="49%" alt="Dasbor dapur dengan statistik, pesanan, dan grafik"></picture></a>
  <a href="https://asepexploit.github.io/raut/examples/masuk.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/masuk-desktop-gelap.webp"><img src="docs/assets/halaman/masuk-desktop-terang.webp" width="49%" alt="Halaman masuk dengan penonton"></picture></a>
  <a href="https://asepexploit.github.io/raut/examples/pengaturan.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/pengaturan-desktop-gelap.webp"><img src="docs/assets/halaman/pengaturan-desktop-terang.webp" width="49%" alt="Halaman pengaturan"></picture></a>
</p>

## Ngoprek

Cuma perlu kalau kamu mengubah isi `src/`.

```sh
npm install
npm run build
npm run dev      # bangun ulang tiap kali berkas disimpan
npm run gambar   # gambar ulang logo dan tokoh contoh
npm run potret   # potret ulang tokoh dan halaman contoh, butuh Node 22 dan Chrome
```

| Folder | Isi |
| --- | --- |
| `dist/` | Siap pakai: CSS, JS, ikon, huruf |
| `src/css/` | `tokens.css`, `jelly.css`, `base.css`, `layout.css`, `kontras.css`, dan satu berkas per komponen |
| `src/js/` | `core/` buat alat bersama, `components/` buat perilaku |
| `src/icons/` | SVG asli. Taruh SVG-mu di sini, lalu bangun ulang |
| `examples/` | Beranda merek, dasbor dapur, masuk dan daftar, pengaturan |
| `docs/`, `index.html`, `sandbox.html` | Situs dokumentasi. Proyekmu nggak butuh ini |
| `tools/` | `build.mjs` membangun `dist/`, `gambar.mjs` menggambar logo dan tokoh contoh, `potret.mjs` memotret tokoh dan halaman contoh |

Buat membuka dokumentasinya di komputer sendiri, taruh foldernya di server lokal mana pun lalu buka `index.html`.

## Dukungan browser

Chrome dan Edge 123, Safari 17.5, Firefox 128, atau yang lebih baru. Angkanya diturunkan dari fitur wajib yang dipakai: `light-dark()`, `popover`, `:has()`, `@property`, warna relatif, dan `linear()`. Fitur yang lebih baru, seperti sudut squircle, cuma bonus: kalau browsernya belum bisa, komponennya tetap jalan.

Sudah diuji di Chrome dan Firefox. Di Safari, Mac atau iPhone sungguhan, belum. Kalau kamu sempat mencoba, [cerita di sini](https://github.com/asepexploit/raut/issues) ya. Kabar baik juga dihitung.

## Lisensi

Raut berlisensi MIT, lihat [`LICENSE`](LICENSE). Huruf Bagel Fat One, Gabarito, dan Geist Mono berlisensi SIL Open Font License 1.1. Ikon dari [Phosphor Icons](https://phosphoricons.com), lisensi MIT. Catatan lengkapnya di [`THIRD-PARTY.md`](THIRD-PARTY.md).

Bagel Fat One di paket ini sedikit diubah: ukuran tegaknya diatur ulang (naik 1,03, turun 0,33) supaya teks tombol jatuh pas di tengah. Bentuk hurufnya nggak disentuh.

<p align="center">
  <img src="docs/assets/readme/face-shy.webp" width="84" alt="">
</p>
<p align="center">
  Kalau bikin kamu senyum, kasih bintang.<br>Mereka bakal pura-pura nggak lihat.
</p>
