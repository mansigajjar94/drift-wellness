# Drift — marketing site

A single-page marketing site for *Drift*, a fictional meditation app whose
pitch is the opposite of most wellness software: it doesn't ask you to do
more. Tagline — **"Stillness, in small doses."**

The design language is *editorial wellness* — warm paper grain, a high-contrast
serif (Fraunces) set mostly in its light and italic weights, generous
unhurried spacing, and one dark "spread" for rhythm, the way a printed journal
(Kinfolk / Cereal) alternates light and dark pages. The signature element is a
**live breathing guide** in the hero: the site performs the thing the product
promises.

Built with HTML5, Tailwind CSS, vanilla JavaScript, and jQuery 3.7. No build
tools, no framework, no animation libraries. Just static files.

## How to run

It's a static site, so any local server works:

```bash
python3 -m http.server 8000      # built in on macOS
# or:  npx serve .
```

Then open <http://localhost:8000>. A server is recommended (over `file://`) so
the Google Fonts and remote images load with the right headers.

## Tailwind: production build

Tailwind is **prebuilt and purged by the CLI**, not loaded from the Play CDN —
so there's no runtime "should not be used in production" warning, no
in-browser compile, and no flash before utilities apply. The committed
`css/tailwind.css` is **~8 KB minified** (it scans `index.html` and ships only
the handful of layout utilities actually used, plus preflight).

To rebuild after changing markup or the theme:

```bash
npx tailwindcss@3.4.17 -i css/tailwind-input.css -o css/tailwind.css --minify
```

Inputs: `tailwind.config.js` (theme + content paths) and
`css/tailwind-input.css` (the `@tailwind` directives). Because the build is
committed, the site is still **clone-and-serve** — you only need the CLI if you
edit the markup or theme.

> Division of styling: Tailwind handles raw layout (grid / flex / spacing /
> responsive visibility) only. Everything that defines the *brand* — grain,
> gradient meshes, typography scale, breathing motion, buttons, cards, the dark
> spread — is hand-written CSS under `css/`. So the look doesn't depend on
> Tailwind, and the utility footprint stays tiny.

## What's where

```
drift-marketing/
├── index.html            the whole single-page site
├── tailwind.config.js    Tailwind theme + content paths (build input)
├── css/
│   ├── tailwind-input.css @tailwind directives (build input)
│   ├── tailwind.css      committed, purged + minified Tailwind output (~8 KB)
│   ├── style.css         brand system: tokens, type, grain, meshes, components, dark spread
│   └── animations.css    keyframes + reveal/breathe/mask utilities (all reduced-motion gated)
├── js/
│   ├── main.js           jQuery interactions + the breathing engine, cursor glow, scroll progress
│   ├── reveal.js         Intersection Observer scroll reveals (vanilla)
│   ├── parallax.js       one rAF-throttled scroll handler (vanilla), disabled < 768px
│   └── counters.js       gentle count-up util (vanilla) — see note below
├── build-icons.cjs       dev-only: regenerates rasters from the SVG marks
└── assets/
    ├── og.svg / og-image.jpg          social share card (source + render)
    └── icons/                         favicon.svg, icon-master.svg + PNG fallbacks
```

### jQuery vs vanilla

- **jQuery** handles ergonomic DOM work where its terseness helps and
  performance doesn't matter: nav scroll-state, the mobile menu, smooth anchor
  scrolling, the pricing toggle.
- **Vanilla JS** handles everything performance- or animation-loop-critical:
  the Intersection Observer reveals, the parallax scroll loop, the scroll
  progress bar, the cursor glow, and the breathing engine. Scroll work is
  throttled through `requestAnimationFrame` and listeners are `{ passive: true }`.

> `counters.js` is included and wired (it animates any `.count` element into
> view) but currently drives nothing — Drift is deliberately anti-metrics
> ("no streaks, ever"), so a vanity-number stat band would have fought the
> brand. The util is left in place as the obvious home for a future figure.

## Design decisions

**1. The hero breathes — the site does what the product promises.**
The centrepiece is a live breathing guide: an orb that scales on a real
inhale / hold / exhale / hold cycle (`js/main.js`), with a label that tracks the
phase. The exhale (6s) is deliberately longer than the inhale (4s), because a
longer out-breath is what actually settles the nervous system — so even the
timing is doing real work, not just decorating. It's driven by `rAF` writing a
single CSS custom property (`--breath-scale`), so it's GPU-cheap and pauses
automatically in background tabs. The orb is a real `<button>`: tap or press it
to pause/resume (it eases to rest and resumes with a fresh inhale), which
doubles as a manual "stop the motion" control for anyone who wants stillness on
demand. Under `prefers-reduced-motion` it's a static, disabled, decorative orb.

**2. Motion is opt-in, and copy is never stranded.**
Every transform-based animation is wrapped in
`@media (prefers-reduced-motion: no-preference)`, and each script re-checks the
same query — motion-sensitive visitors get the full layout and typography with
zero movement (the breathing guide settles to a calm static state rather than
vanishing). One subtlety worth calling out: the on-load reveals are triggered
by `rAF` *with a `setTimeout` fallback*, because `rAF` is paused in background
tabs — without the fallback, a page opened in a background tab could strand its
hero copy at `opacity: 0`.

**3. Editorial rhythm: grain + a single dark spread.**
Flat cream reads as a template. A fixed, ~5%-opacity SVG noise layer
(`.grain`, multiplied into the palette) gives the whole page the warmth of
printed paper, and the testimonial is set as one dark spread (`--ink-surface`)
among the light sections — the light/light/dark/light cadence of a magazine.
That single inversion does more for the "designed, not assembled" feel than any
amount of extra colour would.

**4. Masked line reveals as the typographic signature.**
Headlines don't just fade in — each line rises from behind an overflow mask
(`.mask-line`), the hallmark of high-end editorial sites. The mask carries
vertical padding (with a cancelling negative margin) so Fraunces' italic
ascenders and descenders are never shaved by the clip.

**5. One easing curve.**
`cubic-bezier(0.16, 1, 0.3, 1)` (a strong ease-out) is the single curve for
reveals, hovers, the nav blur, and the button fill — stored as `--ease-out`.
Consistent deceleration is what makes interactions feel authored by one hand.

## A note on imagery (please read)

The five Unsplash photo IDs supplied in the brief were checked against a
contact sheet, and **none matched their descriptions** — several were the exact
"beach sunset / bright corporate-wellness" imagery the brief explicitly rules
out:

| Brief said | Photo ID | Actually shows |
| --- | --- | --- |
| woman by window | `1545239351-1141bd82e8a6` | hands on a laptop in bed |
| cup of tea | `1499209974431-9dddcece7f88` | sunset silhouette, arms raised |
| candle and book | `1518609878373-06d740f60d8b` | woman on a bright-yellow background |
| linen sheets | `1499002238440-d264edd596ec` | a lavender field at sunset |
| plant in soft light | `1531176175280-33e81c2d8631` | did not load |

Per the brief's own fallback instruction ("if any of these don't load, search
Unsplash for warm minimalist wellness"), they were replaced with verified,
people-free, soft-light still lifes:

| Slot | New photo ID |
| --- | --- |
| full-bleed moment | `1523181349018-de4228d5e009` (daylight through sheer curtains) |
| morning | `1543773407-ebc74e2bc7ff` (teapot still life) |
| midday | `1563693998336-93c10e5d8f91` (plant in a sunlit room) |
| evening | `1705290304455-35ffb433f560` (warm rumpled linen) |

Swap any of these in `index.html` if you have preferred shots — they're plain
`<img>` `src` URLs.

## Icons & social image

The favicon, apple-touch icon, and Open Graph image all use a single "breath
orb" mark (a sage core inside soft rings — the hero motif at small scale). The
**SVG sources** are the editable originals:

- `assets/icons/favicon.svg` — the live favicon (vector; modern browsers)
- `assets/icons/icon-master.svg` — source for the PNG app icons
- `assets/og.svg` — source for the 1200×630 share card

The raster fallbacks (`favicon-32.png`, `apple-touch-icon.png`, `icon-512.png`,
`og-image.jpg`) are generated from those SVGs with `sharp`:

```bash
npm i sharp --no-save && node build-icons.cjs   # regenerates all rasters from the SVGs
```

> Two notes: (1) the OG card's serif is the rasteriser's system fallback, not
> Fraunces (the font isn't installed in the image pipeline) — fine for a share
> card, but swap in a path-outlined wordmark if you want exact brand type.
> (2) `og:image` is a **relative** path; set it to the full `https://…` URL on
> deploy, since most social crawlers require absolute image URLs.

## Accessibility

- **Skip link** to `#main-content` (focusable `<main>`), visible on focus.
- **Mobile menu** is a focus-managed dialog: focus moves into it on open, Tab
  is trapped within the toggle + links, Escape closes it, and focus returns to
  the toggle on close (`aria-modal`, `aria-expanded`).
- **Visible focus rings** (`:focus-visible`) on every interactive element, with
  a lightened ring on the dark spread for contrast.
- **Colour contrast** meets WCAG AA — the muted text token was darkened from
  `#9a9285` (~2.6:1, failing) to `#6e6559` (≥4.5:1 on both cream and beige).
- The **breathing guide** is a labelled toggle button (`aria-pressed`), and all
  motion respects `prefers-reduced-motion`.

## Performance notes

- Animations only ever touch `transform`, `opacity`, and `clip-path` — never
  layout properties — and `will-change` is dropped after each reveal finishes.
- Remote images use `decoding="async"`; on this 4-image page they load eagerly
  for reliability (the full-bleed visual also gets `fetchpriority="high"`).
  Lazy-loading is the right call for image-heavy builds, but here the perf delta
  is negligible and eager loading guarantees nothing renders blank if a
  scroll-reveal observer is ever throttled.
- Scroll reveals (`js/reveal.js`) use IntersectionObserver with a manual
  `getBoundingClientRect` sweep as a safety net, so `.reveal` / `.img-reveal`
  content can never get stuck hidden if IO callbacks aren't delivered.
- Local CSS/JS are cache-busted with `?v=` query strings.
- Parallax uses a single `rAF`-throttled listener, disables under 768px (touch
  jank), and re-evaluates on resize.
