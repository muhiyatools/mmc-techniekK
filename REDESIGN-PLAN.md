# MMC Techniek — Calm polish pass (Dec 2026)

Goal: keep MMC's **blue identity**, but take the *mood* of the competitor reference (ABGTGREEN):
calm, relaxed, soft tinted surfaces, humanist type at sane sizes, generous but not wasteful space,
image-beside-text heroes, one soft accent panel, subtle motion. Remove the "AI-built" tells:
giant expanded headlines, mono uppercase tags everywhere, spec-tag stickers on photos.

Do NOT copy their colours (green/lime) or their copy. Translate the *grading*: their palette is
one deep tone + one soft tint of the same hue + a warm-tinted off-white. Ours becomes deep navy +
soft sky tint + cool-tinted off-white.

---

## 1. Design tokens (`app/globals.css`, `app/[lang]/layout.tsx`)

**Fonts**
- Replace `Archivo` (wdth axis) + `IBM_Plex_Mono` with **one humanist sans: `Figtree`** via `next/font/google`
  (weights 400/500/600/700), exposed as `--font-sans`. Drop `--font-mono` usage on the public site
  (admin may keep a system mono for IDs if needed: `ui-monospace`).
- Remove every `font-stretch` from utilities and inline classes (`[font-stretch:…]`).

**Type scale** (rewrite the utilities, keep their names so call sites keep working)
| utility | size | weight | tracking | line-height |
|---|---|---|---|---|
| `t-display` | `clamp(40px, 5.2vw, 84px)` | 600 | -0.03em | 1.02 |
| `t-h1` | `clamp(36px, 4.2vw, 68px)` | 600 | -0.028em | 1.05 |
| `t-h2` | `clamp(28px, 3vw, 48px)` | 600 | -0.022em | 1.1 |
| `t-h3` | inherit size | 600 | -0.01em | 1.25 |
| `t-lead` | `clamp(17px, 1.2vw, 20px)` | 400 | 0 | 1.65, colour slate |
| `t-num` | 600, tabular-nums, no stretch |
- Replace `t-mono` with **`t-eyebrow`**: 12px, 600, `letter-spacing: 0.14em`, uppercase, sans (NOT mono),
  preceded by a 6px blue dot (`::before`). Then sweep every `t-mono` in `app/[lang]/**` and
  `components/site/**`:
  - section overlines → `t-eyebrow`
  - breadcrumbs, captions, meta, review authors, form labels, counts → plain `text-[13px] text-graphite` (no uppercase)
  - remove the ones that add nothing.
- Remove all hard-coded giant overrides at call sites (e.g. `text-[clamp(46px,9.3vw,200px)]` on the home H1,
  `text-[clamp(36px,5vw,104px)]` on the quote H2). Nothing on the site should exceed ~84px at 2560px wide.

**Colour grading** (keep hue family, soften contrast)
- `--color-ink` → deep navy `#0e2236` (warmer, less black). Dark sections use this.
- Page background → `--color-base: #f6f8fa` (cool off-white) instead of pure white; cards/panels → white.
  Keep `--color-paper` as a slightly deeper step `#eef3f7` for alternating sections.
- Add a soft accent tint `--color-mist: #dcecf9` (blue's equivalent of their lime panel) and
  `--color-mist-deep: #c7e0f5` for borders on it. Used for: the closing quote/contact panel,
  floating info cards, selected chips.
- Body copy `--color-slate` stays; hairlines a touch softer.
- Primary buttons: navy-on-light (`bg-ink text-white`) is the default primary like their dark pill;
  blue (`--color-blue`) is the accent for links, dots, focus, active states. Keep `.btn-primary`
  class name but restyle; keep the knob but make it 32–36px and subtle.
- Shadows: one soft card shadow `0 24px 48px -28px rgb(14 34 54 / 0.25)` for floating cards only.

**Radius**: introduce `--radius-organic: 32px 120px 32px 32px` (one big rounded corner, like the reference
hero image) for hero/feature images. Use sparingly: page hero images and one feature image per page.

---

## 2. Landing page (`app/[lang]/page.tsx`) — priority

1. **Hero**: two columns on ≥1024px. Left: eyebrow, H1 (`t-display`, two lines, second line blue),
   lead, primary button, phone/WhatsApp line, 3 small outline chips (e.g. founded year, certified, own fitters —
   reuse existing settings data, no invented claims). Right: ONE hero photo with `--radius-organic`
   and the existing hero review as a small white floating card overlapping the bottom-left edge
   (desktop only, must not cover faces / must not overflow viewport). Drop the 3-tile parallax strip.
   On mobile: text first, photo below at 4/3, review card below photo (not overlaid).
2. **Remove the SERVICES section entirely** ("Alles voor uw energie, door één installateur." +
   the ServicesLoop circle). Delete the section from the page. Leave `ServicesLoop.tsx` file in place
   only if still imported elsewhere; otherwise delete it and its CSS (`.flow`, loop-only rules).
   Services stay reachable via header nav, footer and `/aanbod`.
3. Trust + brands strip: smaller, calmer, grey logos to colour on hover; no mono labels.
4. Audience cards: remove `spec-tag` sticker on photos; title in `t-h3` ~26px; keep dark card but in new navy.
5. Process (dark section): numbers in a plain sans circle, softer line; heading at `t-h2`.
6. Reviews, FAQ: just inherit the new type; tidy spacing.
7. Closing quote section: switch from saturated blue block to the **soft `--color-mist` panel**
   with navy text (like their lime "Persoonlijk advies" panel). Contact rows become two/three small
   white-ish cards. Remove the decorative dashed circles SVG. Check `QuoteStart` still reads well on mist.

## 3. Service pages (`app/[lang]/diensten/[slug]/page.tsx`, `components/site/Page.tsx`)

- **Kill the full-width 21/9 hero image.** New hero = two columns on ≥1024px:
  left = breadcrumbs, eyebrow (service kicker), H1, lead, CTA + call link;
  right = the hero photo at aspect 4/5 or 1/1, max ~560px tall, `--radius-organic`, subtle scale-in on load.
  Mobile: text then photo at 4/3. No `spec-tag` on the photo.
  When there is no photo, show the existing `ServiceDiagram` in that right slot on a mist card.
- Add an optional `media` prop to `PageIntro` so this layout is shared (don't fork a second intro).
- Body + aside: tags list loses mono → small outline chips in sans. Brand logos row stays.
- "How it works" dark section: same treatment as landing process.
- Apply to every service (solar is the one the user complained about, but all share the template).

## 4. Products page (`app/[lang]/aanbod/page.tsx`, `components/site/CatalogGrid.tsx`, `ProductCard` in `Page.tsx`)

- Header is "annoying": make it compact. Breadcrumbs + H1 at `t-h1` *small end* (cap ~56px) + one-line lead,
  in a row with the result count on the right. Total intro height ≤ ~220px on desktop.
- CatalogGrid: remove mono counts/labels (use sans `text-graphite`), chips use mist for selected
  instead of solid black, sidebar headings plain 14px/600. Sort select styled like inputs.
- Product cards: white card on base bg, 1px hairline, image on soft paper bg with contain fit and padding,
  name 17px/600, price line, brand small. Hover: lift 2px + soft shadow + image scale 1.03. Equal heights.
- Product detail (`app/[lang]/aanbod/[slug]/page.tsx`, `ProductView.tsx`): same type sweep; image beside text,
  no mono tags.

## 5. Every other page

`over-ons`, `zakelijk`, `contact`, `offerte`, `veelgestelde-vragen`, `[page]` (legal), `not-found`:
- Type + eyebrow sweep, remove spec-tags and mono stickers.
- Where a page has a big full-bleed image, convert to image-beside-text or a contained image with
  `--radius-organic`.
- Footer: navy background, calmer columns, sans labels (no mono), CTA panel above it in mist where it
  exists (`CtaPanel` → mist panel, navy text).
- Header: off-white background matching page, 1px hairline when scrolled, nav links 15px/500,
  primary CTA as navy pill. Keep hide-on-scroll behaviour.

## 6. Motion (subtle, everywhere, reduced-motion safe)

- Keep the existing `[data-reveal]` system; make it 16px rise + 600ms, stagger via `--i`. Make sure every
  section heading/grid on every page actually has `data-reveal`.
- Hero H1 keeps the mask-line rise. Hero image: `clip-path`/scale-in from 1.04 → 1 over 900ms.
- Cards: hover lift (`translateY(-2px)`) + shadow + image zoom; buttons: knob nudge stays.
- Header: smooth background/shadow transition (already there).
- Remove scroll-driven `.parallax` (cause of jank + overlap) unless something still uses it after the hero change.
- All new animation must be neutralised by the existing `prefers-reduced-motion` block.

## 7. Overlaps & every-monitor check ("thing over it")

Audit and fix anything that sits on top of content:
- floating review card on hero image (must not cover content or overflow at 1024–1280px),
- mobile action bar (`MobileActionBar`) covering the last content / footer → ensure body has bottom
  padding `calc(var(--bar-h) + var(--safe-bottom))` below `lg`,
- sticky header covering anchor targets (scroll-padding already set — verify),
- sticky catalogue sidebar / FAQ sidebar overlapping footer,
- any absolutely positioned tags on images.

Check at widths **360, 390, 768, 1024, 1280, 1440, 1920, 2560**: no horizontal scroll, no text > ~84px,
content max-width sensible on 2560 (container caps), nothing clipped.

## 8. Docs

Update `DESIGN.md` to describe the new system (fonts, scale, palette, eyebrow, organic radius, motion).
It currently describes an obsolete Barlow setup. `POLISH-PLAN.md` and `plan.md` can stay.

## 9. Done when

- `npm run lint`, `npm run typecheck`, `npm run build` all pass.
- No `t-mono`, `spec-tag`, `font-stretch`, `Archivo`, `IBM_Plex_Mono` left in public-site code
  (admin may keep its own styles if they still render fine).
- Home has no services-loop section; service pages have image-beside-text heroes; catalogue header compact.
- Screenshots of home, a service page (zonnepanelen), /aanbod at 390 and 1440 look calm and consistent.
- Nothing committed — leave changes in the working tree for review.
