# MMC Techniek design system

Calm, relaxed, blue. One deep navy, one soft sky tint, a cool off-white. All tokens live in `app/globals.css` (`@theme`).

## Fonts
- **Figtree** (humanist sans) via `next/font/google`, weights 400/500/600/700, exposed as `--font-sans` (`--font-figtree`).
- No monospace on the public site. `--font-mono` (system mono) exists for the admin only (`t-mono`).
- No `font-stretch` anywhere.

## Type scale (utilities)
| utility | size | weight | tracking | line-height |
|---|---|---|---|---|
| `t-display` | clamp(40px, 5.2vw, 84px) | 600 | -0.03em | 1.02 |
| `t-h1` | clamp(36px, 4.2vw, 68px) | 600 | -0.028em | 1.05 |
| `t-h2` | clamp(28px, 3vw, 48px) | 600 | -0.022em | 1.1 |
| `t-h3` | inherits | 600 | -0.01em | 1.25 |
| `t-lead` | clamp(17px, 1.2vw, 20px) | 400 | 0 | 1.65 (slate) |
| `t-num` | tabular, 600 | | | |

`t-label`: 14px, 600, `blue-deep`. Small group labels (filter groups, trust strip, brand grid). There are no uppercase eyebrows or tag lines above headings; headings stand on their own.
Captions, meta, counts and breadcrumbs are plain `text-[13px] text-graphite`. From 1920px the display, h1, h2 and lead sizes scale up fluidly (display tops out at 108px).

## Colour
Everything is derived from the logo blue `#41a7f2` (hue ~205). No other blue hue is used.
- `action` #1f78c1 (hover `action-hover` #17639f): the ONE fill colour for buttons and interactive icons. White text and icons on it (4.7:1). Primary buttons, icon buttons on hover, selected chips, filter dots, gallery arrows, service card icons on hover. On dark bands, buttons turn white with an action knob.
- `signal` #41a7f2: the EXACT logo blue. Accents only: lines, dots, progress, focus rings, slider fill. Never a button fill with text on it.
- `blue` #2d76ac / `blue-deep` #1e527a: the logo blue deepened, only for text-size blue on light backgrounds (links, accent headline line), where the logo blue itself would be unreadable.
- Tints of the logo blue for surfaces: `base` #f8fbfd page, `paper` #f0f7fd alternate sections, `sky` #e8f4fd selection/halo, `mist` #e1f1fd soft panels (quote, CTA, business card, process lines via `mist-deep` #c4e2fb), `signal-soft` #8dcaf7 rings.
- Neutrals are blue-tinted: `ink` #0c253a headings + footer + mobile menu, `slate` #455a6c body, `graphite` #647a8d meta, `line` #e2ecf4, `line-strong` #cbdbe8.
- Dark navy-to-blue (`.band-ocean`, with `.aurora-ocean`) is used for the reviews band, `CtaPanel` and the footer (`.site-footer`); text on it is white. Process / how-it-works sections are light.
- Alternate sections are never plain grey: use `.band-sky` (full-bleed light-blue gradient). Inner-page heroes get `.page-hero`, a blue gradient band that runs behind the transparent header.
- `.text-gradient`: logo-blue gradient text, used for the second line of the home H1 and the 404 number.
- `tide` #b3dbfa: stronger tint for active nav pills, step rings, swipe dots. `ink-2` #123552: base under photo cards.
- Gradients (`:root`): `--grad-signal` (header accent line), `--grad-wash` (`.site-wash`, top of every page), `--grad-band` (`.band-sky` full-bleed feature sections, with a faded dot grid), `--grad-scrim` (photo card text scrim).
- Shadows: `--shadow-glow` (logo-blue glow on primary buttons and the advice tile), `--shadow-card` / `--shadow-card-hover` for photo cards.

## Shape
Cards 22-28px radius. `--radius-organic: 32px 120px 32px 32px` (`.organic`) for hero images and one feature image per page.

## Components
- `.btn-primary`: action blue pill, white label, white knob with action arrow. `.btn-secondary`: white with mist ring, knob fills action on hover. `.btn-white` / `.btn-on-dark` (same look): white pill on dark bands. `.icon-btn`: white circle, action icon, fills action on hover.
- Inner-page hero bands fade out below their section (no hard edge). Catalog: full-width search above everything, frameless filter column (no sticky, no inner scroll), category rows with icon dots.
- `.chip` single-select pill (selected = mist). `.pill-chip` static outlined tag.
- `.panel-mist` soft accent panel.
- `PageIntro` takes `media` for the image-beside-text hero (two columns from 1024px), `compact` for list pages.
- `.card-soft` (with `border`): the standard content card. White, `mist-deep` edge, soft blue shadow. Do not use `border-line bg-white` for cards.
- Product cards: white card with `mist-deep` edge, radial white-to-mist image area, lift + blue ring on hover, arrow knob turns on hover.
- Product gallery: prev/next `.gallery-arrow` buttons (always on touch, on hover from 1024px), `i / n` counter, arrow keys, swipe, scrolling thumbnail strip.
- Brand logos: mono logos in `public/brand/logos`, colour versions on the same canvas in `public/brand/logos-colour` (found by `colourLogo()` in `lib/logo-size.ts`). They crossfade to colour on hover (home brand grid, catalog brand filter; selected brand tiles stay in colour).
- Catalog: `.filter-card` sidebar with the search box (`.search-box`, URL param `q`) on top, then category, brand and price range. Below 1024px the search box sits above the toolbar.
- `Accordion`: separate `.acc-item` cards; the open card gets a light-blue gradient and ring.
- `.contact-pill`: phone and WhatsApp pills next to the primary button in the home hero.
- `ServiceCards` (home): 4:5 photo cards (`.svc-card`) with icon chip, arrow, accent bar, kicker, title, summary; closing `.svc-cta` advice tile in logo blue. Desaturated photo comes to full colour on hover (hover devices only). Services without a photo get `.svc-noimg`, a blue tile with the icon as watermark. Swipe row with dots below 640px (`SnapRow`), 2 columns to 1023px, 4 from 1024px.
- Header: transparent over the page wash at the top, white glass once scrolled, 3px animated logo-blue line on top, `.nav-pill` links (mist pill when hovered or active).

## Motion
Subtle and reduced-motion safe (one block at the bottom of `globals.css`).
- `[data-reveal]`: 16px rise, 600ms, stagger with `--i`.
- Hero H1: mask-line rise. Hero image: `.hero-media` scale-in 1.04 to 1 over 900ms.
- Cards lift 2px with a soft shadow; buttons nudge the knob.
- `.aurora`: three slow-drifting blurred logo-blue blobs behind the hero and in the quote panel.
- Primary button: light sweep + blue glow on hover. Process line draws in on reveal, step dots pop in sequence.
- No scroll-driven parallax.

## Layout
`wrap` caps at 2400px. The gutter is fluid: 16px below 640px, 24px to 1023px, then `clamp(40px, 3.2vw, 88px)`, so on wide monitors the logo and content sit near the edges instead of in a narrow centre column. Section spacing grows at 1600px and 2200px; the header grows at 1920px. The mobile action bar is fixed below `lg`; `body` has matching bottom padding so it never covers content. Verified without horizontal scroll from 360 to 2560px.
