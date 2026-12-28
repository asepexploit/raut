<p align="center">
  <a href="https://asepexploit.github.io/raut/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/hero-still.webp">
      <img src="docs/assets/readme/hero.webp" width="100%" alt="Giant jelly letters spell “UI that gets MOODY” with eight jelly faces and one sleeping switch sitting on top. The cursor presses a button labelled “don't press”, everybody jumps, and the word turns into ANGRY, GIGGLY and SLEEPY while the faces change with it.">
    </picture>
  </a>
</p>

<h1 align="center">Raut, the UI kit that gets moody</h1>

<p align="center">
  <b>52 chewy components for plain HTML, CSS and JavaScript.</b><br>
  They squish when you press them, glance at your cursor, and sulk if you poke them too much.<br>
  No dependencies. No build step. Light and dark included.
</p>

<p align="center">
  <a href="https://asepexploit.github.io/raut/"><img src="docs/assets/readme/button-demo.webp" height="62" alt="Open the live demo"></a>
  <a href="#quick-start"><img src="docs/assets/readme/button-start.webp" height="62" alt="Quick start"></a>
  <a href="README.id.md"><img src="docs/assets/readme/button-indonesia.webp" height="62" alt="Baca dalam Bahasa Indonesia"></a>
</p>

> **baper** &nbsp;·&nbsp; *adjective, Indonesian slang*<br>
> Short for *bawa perasaan*, "carrying feelings". Taking everything far too personally.<br>
> *"I only clicked the button once and now it's baper."*
>
> **raut** &nbsp;·&nbsp; *noun, Indonesian*<br>
> The look on a face.

Every picture on this page is the real thing, recorded in a browser. There are no mockups.

## They never peek. Probably.

<p>
  <a href="https://asepexploit.github.io/raut/examples/masuk.html">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/sign-in-still.webp">
      <img src="docs/assets/readme/sign-in.webp" width="100%" alt="A sign-in card in front of a crowd of jelly faces. While the password is typed they all cover their eyes and a speech bubble says “Not looking. Promise.” When the password is revealed they peek through their fingers and say “Oh. We can see it.” After signing in, everybody celebrates.">
    </picture>
  </a>
</p>

Focus the password field and the whole crowd covers its eyes. Press the eye icon and they peek through their fingers. Get in, and they throw a party. The trick is one attribute, on as many faces as you like:

```html
<i class="rt-face" data-rt="face" data-shape="heart" data-watch="#login"></i>
```

<sub>Recorded from <a href="https://asepexploit.github.io/raut/examples/masuk.html">a page you can open right now</a>. The live one speaks Indonesian and asks for a one-time code first. For this clip the words were translated and that step was skipped.</sub>

## Quick start

Paste this into an empty `index.html` and open it.

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Chewy</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.css">
  <script src="https://cdn.jsdelivr.net/gh/asepexploit/raut@v1.0.0/dist/raut.min.js" defer></script>
</head>
<body class="rt" style="display: grid; place-content: center; justify-items: center; gap: 32px; min-height: 100vh">
  <i class="rt-face" data-rt="face" data-shape="star" data-mood="happy" style="--rt-face: 200px"></i>
  <button class="rt-btn rt-btn--solid rt-btn--xl" type="button" data-rt-burst>Press me</button>
</body>
</html>
```

Now poke the star six times, quickly. That is *baper*.

**With a bundler**, install it straight from GitHub:

```sh
npm install github:asepexploit/raut
```

```js
import 'raut-ui/css';
import 'raut-ui/dist/raut-icons.css'; // optional: 303 line icons, 72 duotone
import { toast, confirm } from 'raut-ui';

if (await confirm({ title: 'Delete this order?', tone: 'danger', confirm: 'Delete' })) {
  toast.success({ title: 'Gone', text: 'It forgives you.', mood: 'love' });
}
```

**Without any of that**, [download the zip](https://github.com/asepexploit/raut/releases/latest/download/raut-dist.zip), drop its `dist` folder into your project and link the same two files. That is the whole installation.

## Things they do

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/uploader"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/feed-still.webp"><img src="docs/assets/readme/feed.webp" width="100%" alt="A picture file is dragged towards a purple jelly. It opens its mouth, eats the file and chews while the upload finishes."></picture></a>
      <b>Eats your uploads.</b> It opens wide as soon as a file comes near.
    </td>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/geser"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/pay-still.webp"><img src="docs/assets/readme/pay.webp" width="100%" alt="A small green jelly is dragged along a track labelled “Slide to pay”. It thinks for a moment, then the track says “Paid!” and confetti flies."></picture></a>
      <b>Takes payment seriously.</b> Happier with every pixel, and it waits for your server.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/button/tahan"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/delete-still.webp"><img src="docs/assets/readme/delete.webp" width="100%" alt="Three jellies panic while a “Hold to delete” button fills up. They pop. A message says “3 jellies deleted. They forgive you.” Pressing Undo brings them back."></picture></a>
      <b>Sees it coming.</b> Hold to delete, then undo it out of guilt.
    </td>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/slider"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/fridge-still.webp"><img src="docs/assets/readme/fridge.webp" width="100%" alt="A fridge temperature slider next to a jelly cube. At 0 degrees the cube freezes, at 12 degrees it turns red and starts to melt, at 4 degrees it is happy."></picture></a>
      <b>Has a favourite temperature.</b> Even the slider thumb worries.
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/choice"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/switches-still.webp"><img src="docs/assets/readme/switches.webp" width="100%" alt="Three switches with tiny faces. Turned off they fall asleep, turned on they roll over and wake up smiling."></picture></a>
      <b>Naps when switched off.</b> Still an ordinary checkbox underneath.
    </td>
    <td width="50%" valign="top">
      <a href="https://asepexploit.github.io/raut/#/tumpukan"><picture><source media="(prefers-reduced-motion: reduce)" srcset="docs/assets/readme/cards-still.webp"><img src="docs/assets/readme/cards.webp" width="100%" alt="A stack of flavour cards is swiped left and right, stamped “Yum!” or “Nope”."></picture></a>
      <b>Waits to be picked.</b> Swipe it, fling it, or use the arrow keys.
    </td>
  </tr>
</table>

## What's inside

<p>
  <a href="https://asepexploit.github.io/raut/">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/wall-dark.webp">
      <img src="docs/assets/readme/wall-light.webp" width="100%" alt="A wall of components: statistics, calendar, bar chart, command palette, chat, progress, one-time code, pricing card, switches, slider and buttons.">
    </picture>
  </a>
</p>

<table>
  <tr><td><b>Basics</b></td><td><a href="https://asepexploit.github.io/raut/#/button">Button</a> · <a href="https://asepexploit.github.io/raut/#/card">Card</a> · <a href="https://asepexploit.github.io/raut/#/badge">Badge</a> · <a href="https://asepexploit.github.io/raut/#/avatar">Avatar</a></td></tr>
  <tr><td><b>Forms</b></td><td><a href="https://asepexploit.github.io/raut/#/input">Input</a> · <a href="https://asepexploit.github.io/raut/#/select">Select and multi-select</a> · <a href="https://asepexploit.github.io/raut/#/choice">Checkbox, radio, switch, chip</a> · <a href="https://asepexploit.github.io/raut/#/slider">Slider</a> · <a href="https://asepexploit.github.io/raut/#/datepicker">Date picker</a> · <a href="https://asepexploit.github.io/raut/#/uploader">Uploader</a> · <a href="https://asepexploit.github.io/raut/#/form">Form, password, one-time code</a></td></tr>
  <tr><td><b>Navigation</b></td><td><a href="https://asepexploit.github.io/raut/#/navbar">Navbar</a> · <a href="https://asepexploit.github.io/raut/#/sidebar">Sidebar</a> · <a href="https://asepexploit.github.io/raut/#/tabs">Tabs</a> · <a href="https://asepexploit.github.io/raut/#/breadcrumb">Breadcrumb</a> · <a href="https://asepexploit.github.io/raut/#/pagination">Pagination</a> · <a href="https://asepexploit.github.io/raut/#/stepper">Stepper</a></td></tr>
  <tr><td><b>Overlays</b></td><td><a href="https://asepexploit.github.io/raut/#/dialog">Dialog</a> · <a href="https://asepexploit.github.io/raut/#/drawer">Drawer</a> · <a href="https://asepexploit.github.io/raut/#/menu">Menu</a> · <a href="https://asepexploit.github.io/raut/#/popover">Popover</a> · <a href="https://asepexploit.github.io/raut/#/tooltip">Tooltip</a> · <a href="https://asepexploit.github.io/raut/#/command">Command palette</a></td></tr>
  <tr><td><b>Feedback</b></td><td><a href="https://asepexploit.github.io/raut/#/toast">Toast</a> · <a href="https://asepexploit.github.io/raut/#/alert">Alert</a> · <a href="https://asepexploit.github.io/raut/#/notification">Notifications</a> · <a href="https://asepexploit.github.io/raut/#/progress">Progress</a> · <a href="https://asepexploit.github.io/raut/#/loader">Loaders and skeletons</a></td></tr>
  <tr><td><b>Data</b></td><td><a href="https://asepexploit.github.io/raut/#/table">Table</a> · <a href="https://asepexploit.github.io/raut/#/datagrid">Data grid</a> · <a href="https://asepexploit.github.io/raut/#/chart">Chart</a> · <a href="https://asepexploit.github.io/raut/#/calendar">Calendar</a> · <a href="https://asepexploit.github.io/raut/#/timeline">Timeline</a> · <a href="https://asepexploit.github.io/raut/#/carousel">Carousel</a> · <a href="https://asepexploit.github.io/raut/#/accordion">Accordion</a> · <a href="https://asepexploit.github.io/raut/#/empty">Empty state</a></td></tr>
  <tr><td><b>Fun</b></td><td><a href="https://asepexploit.github.io/raut/#/face">Face</a> · <a href="https://asepexploit.github.io/raut/#/reaksi">Reactions</a> · <a href="https://asepexploit.github.io/raut/#/dok">Dock</a> · <a href="https://asepexploit.github.io/raut/#/tumpukan">Card deck</a> · <a href="https://asepexploit.github.io/raut/#/gosok">Scratch card</a> · <a href="https://asepexploit.github.io/raut/#/geser">Slide to confirm</a> · <a href="https://asepexploit.github.io/raut/#/stiker">Stickers</a> · <a href="https://asepexploit.github.io/raut/#/marquee">Marquee</a> · <a href="https://asepexploit.github.io/raut/#/huruf">Jelly letters</a> · <a href="https://asepexploit.github.io/raut/#/obrolan">Chat</a> · <a href="https://asepexploit.github.io/raut/#/kolam">Physics pit</a> · <a href="https://asepexploit.github.io/raut/#/cipratan">Splash and sound</a></td></tr>
  <tr><td><b>Layout</b></td><td><a href="https://asepexploit.github.io/raut/#/grid">Grid</a> · <a href="https://asepexploit.github.io/raut/#/bento">Bento</a> · <a href="https://asepexploit.github.io/raut/#/section">Sections</a> · <a href="https://asepexploit.github.io/raut/#/shell">App shell</a></td></tr>
</table>

Every example in the docs can be played with, edited in place, resized to phone width, and copied as HTML, CSS or JS.

Everything is made of three materials, so you can tell what is pressable without reading:

| Material | Its job | What it looks like |
| --- | --- | --- |
| **Jelly** | You press it | Coloured, glossy, bouncy. Buttons, switches, tabs |
| **Mochi** | You read it | Soft and white with a thick lower lip. Cards, menus, dialogs |
| **Bowl** | You fill it | Hollow. Inputs, tracks, trays |

## Fourteen moods, eight bodies

<p>
  <a href="https://asepexploit.github.io/raut/#/face">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/moods-dark.webp">
      <img src="docs/assets/readme/moods-light.webp" width="100%" alt="Fourteen jelly faces, labelled normal, happy, joy, shock, sad, angry, sleep, think, shy, peek, love, dizzy, hungry and cool.">
    </picture>
  </a>
</p>

Changing the mood is a movement, not a swapped picture. Eyebrows, eyes and mouth travel on their own.

```js
const buddy = Raut.face('#buddy');

buddy.mood('love');              // and it stays that way
buddy.mood('shock', 900).hop();  // gets over it after 900 ms
buddy.shape('cloud');
```

## Nine flavours, one attribute

<p>
  <a href="https://asepexploit.github.io/raut/#/tema">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme/flavours-dark.webp">
      <img src="docs/assets/readme/flavours-light.webp" width="100%" alt="Nine tiles, each with a face, a button and a switch in one flavour: strawberry, orange, lemon, apple, soda, blueberry, grape, bubblegum and cola.">
    </picture>
  </a>
</p>

```html
<html data-rasa="soda">                                                 <!-- the whole page -->
<button class="rt-btn rt-btn--solid" data-rasa="lemon">Only me</button> <!-- one button -->
<section class="rt-theme rt-wall" data-rasa="anggur">…</section>        <!-- a purple corner -->
```

*Rasa* means flavour, so you have just learned nine words of Indonesian. Backgrounds, shadows, text and focus rings are all worked out from the flavour, which keeps text readable on every one of them, lemon included.

Prefer your own recipe? Change a few numbers, or mix it by eye in the [theme studio](https://asepexploit.github.io/raut/#/tema).

```css
:root {
  --rt-accent-h: 222;  /* hue */
  --rt-radius: 16px;   /* every corner follows */
  --rt-density: 1;     /* control height and spacing */
  --rt-gloss: 1;       /* 0 is matte */
}
```

And there is one knob for chewiness. CSS and JavaScript share the same spring, so everything on the page follows:

```js
Raut.theme.set({ kenyal: 0.9 }); // 0 is stiff, 1 is ridiculous
```

Something for a tax office? `<html data-kenyal="kaku" style="--rt-gloss: .2">`

## Silly outside, sensible inside

- **Keyboard.** Everything works without a mouse, including the things you drag, swipe and scratch.
- **Real elements first.** Native inputs, buttons, dialogs and tables, ARIA only where HTML runs out. Forms submit the usual way. Faces are decoration, so screen readers skip them.
- **Calm on request.** With reduced motion turned on, the bouncing and splashing stop.
- **Contrast.** Every docs page was checked with axe, in light and dark. The one known exception is the word sticker, which leans on its thick white outline. Windows contrast themes work too.
- **Late arrivals.** Markup that comes in through `fetch`, htmx, Livewire or Turbo wakes up by itself and is cleaned up when it leaves.
- **Any direction, any language.** `dir="rtl"` flips everything. Built-in text follows `<html lang>`, with English and Indonesian included and room for yours.
- **Keeps to itself.** Fonts ship in the package. No tracking, no calls home.

| File | Gzipped | What you get |
| --- | --- | --- |
| `raut.min.css` | 51 KB | All 52 components, light and dark |
| `raut.min.js` | 73 KB | Everything that moves |
| `raut-icons.css` | 52 KB | Optional. 303 line icons and 72 duotone |

Only want one component? Open it in the docs, choose the CSS tab, then `mandiri.css`. You get the tokens, the base and that component, nothing else.

## Four finished pages

A shaved ice brand, its kitchen dashboard, its sign-in and its settings. All responsive, all in both themes, all yours to take apart.

<p>
  <a href="https://asepexploit.github.io/raut/examples/beranda.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/beranda-desktop-gelap.webp"><img src="docs/assets/halaman/beranda-desktop-terang.webp" width="49%" alt="Landing page of a shaved ice brand"></picture></a>
  <a href="https://asepexploit.github.io/raut/examples/dasbor.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/dasbor-desktop-gelap.webp"><img src="docs/assets/halaman/dasbor-desktop-terang.webp" width="49%" alt="Kitchen dashboard with statistics, orders and charts"></picture></a>
  <a href="https://asepexploit.github.io/raut/examples/masuk.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/masuk-desktop-gelap.webp"><img src="docs/assets/halaman/masuk-desktop-terang.webp" width="49%" alt="Sign-in page with an audience"></picture></a>
  <a href="https://asepexploit.github.io/raut/examples/pengaturan.html"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/assets/halaman/pengaturan-desktop-gelap.webp"><img src="docs/assets/halaman/pengaturan-desktop-terang.webp" width="49%" alt="Settings page"></picture></a>
</p>

## Good to know

- **Browsers.** Chrome and Edge 123, Safari 17.5, Firefox 128, or newer. Raut leans on `light-dark()`, `popover`, `:has()`, relative colours and `linear()`, which is how it stays small.
- **Tested in Chrome and Firefox.** Safari has every feature it needs, but Raut has not been tried on a real Mac or iPhone yet. If you do, please [say how it went](https://github.com/asepexploit/raut/issues). Good news counts too.
- **The docs are in Indonesian for now.** They are ordinary pages, so your browser's translate button works, and code is code. Moods and shapes have English names. Only two words are worth learning: *rasa* is flavour, *kenyal* is chewy.
- **React, Vue and friends.** Plain markup is enough for most components. For the ones that build their own content, such as the data grid, call `create()` in an effect and `destroy()` on the way out. There is [an example](https://asepexploit.github.io/raut/#/mulai).
- **Already have a lot of CSS?** Use `dist/raut.layer.css`. It is the same file inside `@layer raut`, so your own styles always win.

## Work on it

```sh
npm install
npm run dev   # rebuilds dist/ whenever src/ changes
```

Serve the folder with anything and open `index.html`. Each component has its own file in [`src/css/components`](src/css/components), behaviour lives in [`src/js/components`](src/js/components), and a new icon is just an SVG dropped into [`src/icons`](src/icons).

Bug reports, translations and new moods are welcome. Mention the browser you used and what the face was doing.

## Licence

MIT, see [LICENSE](LICENSE). The typefaces are Bagel Fat One (with adjusted vertical metrics), Gabarito and Geist Mono, all under the SIL Open Font License. Icons come from [Phosphor](https://phosphoricons.com), MIT. The full notices are in [THIRD-PARTY.md](THIRD-PARTY.md).

<p align="center">
  <img src="docs/assets/readme/face-shy.webp" width="84" alt="">
</p>
<p align="center">
  If it made you smile, leave a star.<br>They will pretend not to look.
</p>
