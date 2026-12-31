# Design system v2 — density, prose, and structure

Status: Historical audit of the retired consulting site. See [the current component library](component-library.md) for the redesign.
Audited: 2026-08-05, against `main` @ `ce03678`
Supersedes the theme section of `docs/superpowers/specs/2026-08-03-daviddripps-site-design.md`

---

## 1. How this was audited

- Read every stylesheet, layout, block renderer, and page: `src/styles/{tokens,theme}.css`,
  `src/layouts/Base.astro`, `src/components/MarketingBlocks.astro`,
  `src/components/blocks/*.astro`, `src/pages/**`.
- Captured 36 full-page screenshots (9 routes × 1440/390 px × light/dark) from a running
  dev server via `scripts/screenshots.mjs`.
- Computed WCAG contrast ratios for every token pair the design actually relies on, rather
  than eyeballing them. All numbers in this document are measured, not estimated.

One caveat on the screenshots: the dev server available during the audit was another
session's `home-page` worktree. Its `src/` differs from `main` in exactly two files
(`blocks/Hero.astro` and `plugins/marketing-blocks/index.ts` — a hero image field), and
its database carries newer copy. Every stylesheet, token, layout, and other block renderer
is byte-identical to `main`, so the design findings hold. Where a finding depends on that
worktree's content rather than on `main`'s code, it says so.

---

## 2. Diagnosis

The copy on this site is excellent — specific, senior, and free of hype. The design does
not match it. Three problems, in order of how much they cost:

1. **The page is far emptier than the argument it carries.** Sections are padded 128 px top
   *and* bottom, section headers sit 96 px above their own content, and body copy is set at
   14 px in the lowest-contrast colour on the page. The home page is 4,608 px tall for
   roughly 900 words. Density is not decoration — sparse layout reads as *not much to say*,
   which is the opposite of the claim being made.

2. **Nothing structural is load-bearing.** Hairline borders measure **1.20:1** against the
   background in light mode and card surfaces measure **1.09:1** in dark mode, so the boxes
   that organise the page are nearly invisible. Meanwhile the gradient — which the project's
   own guidance reserves as *the* signal — appears on the logo, every icon tile, every
   primary button, the pricing badge, and the CTA band. The elements meant to carry
   structure are invisible; the element meant to carry emphasis is everywhere.

3. **The look is the current default for AI-generated design.** Warm cream ground (`#F7F3EA`),
   high-contrast serif display, terracotta accent (`#E66B2D`) is the single most common
   output of a design model asked for "editorial and premium" right now. That is an active
   liability for a consultant whose pitch is *I will tell you the truth about AI instead of
   selling you the hype*. This was a deliberate choice in the earlier spec, so §5 treats
   changing it as a decision for you rather than a foregone conclusion.

The fix is one coherent system: a real spacing and type scale, a shared alignment spine,
prose that is set for reading, structural colour that can actually be seen, and one accent
used once.

---

## 3. Audit findings

Severity: **P1** breaks something measurable (accessibility, correctness). **P2** is the
density/craft work the design lives or dies on. **P3** is cleanup.

### 3.1 Density and rhythm — P2

| # | Finding | Where |
|---|---------|-------|
| D1 | `.section { padding: 8rem 0 }` — 128 px top and bottom. Adjacent sections stack to 256 px of dead space, at every viewport width, with no fluid scaling. | `Base.astro:345` |
| D2 | `.section-header { margin-bottom: 6rem }` — 96 px between a headline and the grid it introduces. More space than most sites put between unrelated sections. | `Base.astro:349` |
| D3 | Spacing scale skips the band that dense UI needs: `1 → 1.5 → 2 → 3 → 4 → 6 → 8 rem`. No 0.75, no 1.25, no 2.5, no 5. Anything wanting "slightly tighter than 16 px" collapses to 8 px. | `tokens.css:91-99` |
| D4 | `--max-width: 720px` is used as the prose measure. At 16 px Inter that is **95–105 characters per line**; comfortable reading is 60–75. Confirmed on `/privacy` and `/terms`. | `tokens.css:102` |
| D5 | Card padding is a flat 32 px on every card at every size — feature cards, pricing cards, contact wrapper. On `/approach`, six cards are 210 px tall to hold two lines of text each. | `Features.astro:67`, `Pricing.astro:96` |
| D6 | The contact page's left column is empty for ~800 px beside a 900 px form (`1fr 1.5fr` with `align-items: start` and three lines of content). The single worst density failure on the site. | `contact.astro:257-262` |
| D7 | No section-banding system. `.testimonials` hardcodes its own background; every other block sits on the same flat ivory. Seven blocks, one surface, 128 px gaps — the page reads as an endless scroll of centred text. | `Testimonials.astro:59` |
| D8 | `main { min-height: calc(100vh - 200px) }` — a magic number standing in for a layout rule. | `Base.astro:509` |

### 3.2 Alignment — P2

| # | Finding | Where |
|---|---------|-------|
| A1 | **The page has no consistent left edge.** At 1440 px: header/footer content starts at x=144, feature grids at x=144, hero copy at x=60, prose at x=384, the phases ledger at x=360. Five different left margins on one page. The eye has no spine to follow, and this is the root cause of the "floating column" feel on `/privacy`, `/insights`, and the phases block. | `Base.astro:339`, `MarketingBlocks.astro:73`, `Phases.astro:64` |
| A2 | `.section-header` centres every block intro, and every grid beneath it is left-aligned. Four consecutive centred headlines over left-aligned content on the home page. | `Base.astro:349` |
| A3 | Narrow blocks (FAQ, phases, prose) are centred inside a 1200 px container, so they float mid-page with large asymmetric margins instead of aligning to anything. | `FAQ.astro:43`, `Phases.astro:64` |

### 3.3 Typography and prose — P2

| # | Finding | Where |
|---|---------|-------|
| T1 | Body copy is 16 px / 1.6. The substance of the site — feature descriptions, FAQ answers, phase deliverables — is set at **14 px in `--color-muted`**, the smallest and lowest-contrast type on the page. These are 40-word arguments, not captions. | `Features.astro:94`, `FAQ.astro:100`, `Phases.astro:138` |
| T2 | No fluid type anywhere. **Zero uses of `clamp()` in `src/`** (verified by grep). The hero size is redefined in three separate places: the token, `Base.astro`'s 768 px block, and `Hero.astro`'s 1024 px block. | `tokens.css:69-78`, `Base.astro:632`, `Hero.astro:170` |
| T3 | Prose CSS is **duplicated** between `MarketingBlocks.astro` and `insights/[slug].astro` — paragraph margins, h2/h3 margins, blockquote, list indents, all written twice. Two copies that will drift. | `MarketingBlocks.astro:79-109`, `insights/[slug].astro:129-153` |
| T4 | Prose heading rhythm is nearly symmetrical: 32 px above an h2, 24 px below. A heading needs roughly 4:1 above-to-below so it visibly *groups with* the text it introduces. This is why `/privacy` reads as a flat list of equal-weight blocks. | `MarketingBlocks.astro:89-95` |
| T5 | Paragraph spacing uses a fixed token (`--spacing-lg`) rather than an em-relative value, so it does not scale with the type it separates. | `MarketingBlocks.astro:80` |
| T6 | Newsreader loads **six files** — 500/600/700 in normal *and italic*. Italic is never used anywhere in `src/`. Two families are `preload`ed, competing for the critical path. | `astro.config.mjs:81-88`, `Base.astro:97-98` |
| T7 | `--gradient-headline` is defined as `linear-gradient(var(--color-text), var(--color-text))` — a no-op gradient. The hero headline still pays for it with `-webkit-text-fill-color: transparent`, which breaks selection colour and has no fallback if the clip fails. Same pattern on the logo. | `theme.css:55`, `Hero.astro:110-113`, `Base.astro:460-463` |
| T8 | No `text-wrap: balance` on headlines, no `text-wrap: pretty` on paragraphs, no `font-variant-numeric` on prices or durations, no optical-size handling on a 56 px serif. | throughout |
| T9 | Blockquote does double duty as both pull quote ("Part strategist, part technical translator…") and editorial aside ("Draft for legal review") with one identical treatment. | `MarketingBlocks.astro:97` |

### 3.4 Colour and contrast — P1

Measured ratios against the current theme:

| Pair | Ratio | Verdict |
|---|---|---|
| `--color-border` vs `--color-bg` (light) | **1.20:1** | Hairlines effectively invisible. This is why cards read as faint floating rectangles instead of structure. |
| `--color-surface` vs `--color-bg` (dark) | **1.09:1** | Cards vanish in dark mode. Confirmed in the dark screenshots. |
| `--color-border` vs `--color-surface` (dark) | **1.36:1** | Card borders also invisible in dark mode. |
| `.nav-admin` (muted at `opacity: .5`) | **≈2.0:1** | An unreadable link in the public header. |
| `--color-accent` vs `--color-bg` | **2.91:1** | Fails for text. Currently decoration-only, which is correct — but undocumented, so it will get misused. |
| `--color-muted` vs `--color-bg` | 5.17:1 | Passes, but it carries the bulk of body copy at 14 px, right at the edge. |
| `--color-text` vs `--color-bg` | 16.22:1 | Fine. |

Also: the CTA band's `--gradient-brand-strong` renders *brighter and more saturated in dark
mode than in light* (`#2F59D9 → #4A6BD6`), so the loudest element on the page gets louder
exactly where the eye is most sensitive. The same 370 px blue band closes five consecutive
pages.

### 3.5 Accessibility — P1

Verified by grep across all of `src/`: **zero occurrences of `:focus-visible`, zero of
`scroll-margin`, zero of `prefers-reduced-motion`.**

| # | Finding | Where |
|---|---------|-------|
| X1 | **No visible focus indicator anywhere.** `.btn`, nav links, `<summary>`, `.theme-btn`, and post links rely on the UA default outline, which is nearly invisible on the dark gradient buttons. Form fields explicitly `outline: none` and substitute a box-shadow (acceptable for inputs, but nothing else is covered). | `Base.astro:379`, `contact.astro:319-325` |
| X2 | **In-page anchors land under the sticky header.** `html { scroll-behavior: smooth }` plus `position: sticky` header plus no `scroll-margin-top` on any target. Affects `#two-strategies` on the home page, `#book` on contact, and every heading in a long essay. | `Base.astro:278`, `Base.astro:438` |
| X3 | No `prefers-reduced-motion` block. Smooth scroll, `translateY` hovers on every button and card, and the FAQ chevron rotation all run unconditionally. | throughout |
| X4 | No skip-to-content link. | `Base.astro:112` |
| X5 | `<select>` has `appearance: none` with **no custom chevron**, so both dropdowns on the contact form look exactly like text inputs. Visible in the contact screenshot. | `contact.astro:337` |
| X6 | Contact form: no `aria-live`/`role="alert"` on the error banner, no focus move to it after a failed POST, no per-field errors, and required fields are marked only by a literal `*` inside the label text (announced as "Name asterisk"). | `contact.astro:126-130`, `:134` |
| X7 | Form inputs use `--color-surface` on a wrapper that is *also* `--color-surface`, separated only by a 1.2:1 border — fields have almost no affordance. Worse in dark mode. | `contact.astro:311`, `:275` |
| X8 | `.btn` is 34 px tall (14 px text, 8 px padding) — under the 44 px touch-target minimum. Used for the header CTA and every non-`btn-lg` button. | `Base.astro:379-388` |
| X9 | Theme switcher exposes state only as a `.active` CSS class — no `aria-pressed`, no `role="group"`, and `aria-label`s that merely repeat the visible text. | `Base.astro:175-194` |
| X10 | No mobile navigation. At ≤540 px the header wraps to three rows: logo + CTA, then six nav links across two more rows. Confirmed in the 390 px screenshot. | `Base.astro:640-653` |

### 3.6 Component-level — P2

| # | Finding | Where |
|---|---------|-------|
| C1 | **Feature and pricing grids orphan their last row.** Fixed `repeat(3, 1fr)` means the home page's two-item "two strategies" block renders as two cards and a hole, and the AI Visibility page's two pricing tiers render at one-third width, left of centre, with a gap on the right. Both confirmed in screenshots. | `Features.astro:61`, `Pricing.astro:89` |
| C2 | Feature icons are arbitrary. `users` is used for both "Operate better with AI" and "Jobs will change" in adjacent sections; `lock` for "Do not start with the tool"; `code` for "Use the boring solution"; `shield` for "Be honest about uncertainty". Twelve generic glyphs standing in for meaning they do not carry. | `Features.astro:21-34`, seed content |
| C3 | The pricing block applies SaaS tics to two bespoke consulting engagements: a "Most popular" badge, `transform: scale(1.02)`, and `--shadow-xl`. "Most popular" is meaningless for two scoped engagements. `Typically from $5,000` wraps to two lines at display weight and looks broken. | `Pricing.astro:50`, `:106-111` |
| C4 | The phases block buries its most valuable field. `duration` — which on the AI Visibility page holds real qualifying questions ("Can AI access and understand the company?") — is set at 14 px muted beside the label, while a six-item bullet list dominates. The timeline dot-and-line is generic, and the 8×2 px orange dashes before each item read as dust. | `Phases.astro:41-52`, `:142-150` |
| C5 | `.hero-image::before` uses `z-index: -1` inside a `position: relative` parent that is not a stacking context. It works by accident and can paint behind the section background. | `Hero.astro:139-148` |
| C6 | On mobile the hero visual is ordered `-1`, so the first thing a phone visitor sees is the illustration, above the eyebrow and headline. | `Hero.astro:186-189` |
| C7 | Four hand-rolled variants of surface + border + radius (features, pricing, FAQ, contact wrapper) with no shared `.card` primitive. | four files |
| C8 | Eyebrow styling is duplicated verbatim — same six declarations in `.hero-eyebrow` and `.phase-label`. | `Hero.astro:63-70`, `Phases.astro:110-116` |
| C9 | The FAQ uses `<details name="faq">`, an exclusive accordion. For a consultant optimising for answer engines, forcing one-answer-at-a-time works against readers who want to scan all four. | `FAQ.astro:26` |
| C10 | `id={_key}` puts an internal CMS key ("faq") into the public DOM as an anchor target. | `FAQ.astro:17` |

### 3.7 Insights — P2

This is the authority engine for an AEO/GEO practice, and it is the least designed part of
the site.

| # | Finding | Where |
|---|---------|-------|
| I1 | The listing shows title + excerpt only. **No dates**, no track badge on items, no reading time, no ordering signal. For an essay collection the date is core metadata, and `publishedAt` is already available on the entry type. | `insights/index.astro:71-79` |
| I2 | The detail page has no lede treatment, no styled pull quotes, no table of contents, no prev/next, no back link, no author card, no reading time. The breadcrumb is the only furniture. | `insights/[slug].astro:64-92` |
| I3 | Post body sits at the same 720 px / ~100-character measure — worst here, because these are the longest texts on the site. | `insights/[slug].astro:96` |
| I4 | Headings have no `scroll-margin-top`, so shared deep links land under the sticky header. | `insights/[slug].astro:134-140` |

### 3.8 Cleanup — P3

- Dead tokens: `--font-size-6xl`, `--color-warning`, `--gradient-brand-soft` (used once, on a
  broken glow), `--gradient-headline` (no-op).
- Newsreader italics: 3 unused font files.
- `z-index: 100` hardcoded; no z-index scale. `Base.astro:441`
- `--shadow-sm` and `--shadow` are effectively unused; `--shadow-xl` appears only on the two
  places this spec removes.
- The testimonials block has no content in the seed or the live database. Its avatar field is
  a hand-entered URL string with no media picker.
- The `radius-full` pill is used for the pricing badge and phase markers, both of which this
  spec removes.
- No print stylesheet, despite `/privacy`, `/terms`, and essays being the pages people print.

---

## 4. Direction

### The subject, stated plainly

A solo advisor selling judgement to executives at 50–1,000 person companies who have already
been pitched AI by everyone. The page's one job: make a sceptical operator believe this
person will tell them the truth, then book a 30-minute call. The credibility is specific —
nine years at Meta on infrastructure, a decade of applied ML, a 27-year agency with a real
P&L — and it is currently buried in a mid-page paragraph run.

The artefacts of that world are not marketing pages. They are the **operating review**: the
one-page memo, the phased plan with real durations, the measurement dashboard, the crawl
report. That is the register to design in — exacting, quiet, and numerate, where every
number is legible as a number.

### What this deliberately is not

Three looks dominate machine-generated design right now: cream ground + high-contrast serif +
terracotta; near-black + one acid accent; and broadsheet pastiche with hairlines and zero
radius. The current theme is the first of those almost exactly. The direction below avoids all
three: the ground moves off cream to a low-chroma grey-green paper, the accent becomes a
single deep petrol with no warm partner, and surfaces keep a small radius and a real
elevation step so it reads as a well-made instrument rather than a reproduction newspaper.

### Colour — "Operating Review"

One accent. Not a brand/accent pair, not a gradient family — one hue, plus semantic colours
reserved exclusively for form state. Every value below is measured; the table in §5.1 gives
the ratios.

```
Light                                Dark
paper       #E9EAE4  ground          #141817
surface     #FBFCF9  raised          #222724
sunk        #D9DBD3  banding         #080A09
ink         #16191A  headings        #E8EBE6
ink-2       #3C4245  body copy       #B7BEB8
ink-3       #585F63  metadata only   #8C958E
rule        #B5BAB2  hairlines       #3E4641
rule-strong #7C827A  structure       #6A736C
signal      #0E5C63  petrol          #63B8BA
signal-deep #093F45  press / band    #8AD0D0
wash        #C9DDDC  tinted surface  #16302F
```

Petrol earns its place three ways: it is not on any of the three default palettes, it holds
6.36:1 on paper so it can be used for links and small marks rather than decoration only, and
it reads as measured rather than energetic — which is the brand.

**The gradient question.** The project guidance says not to strip the gradients entirely, and
that is right for the template's default SaaS look. It is wrong here: the gradient is
currently the generic element, it appears on five kinds of thing at once, and blue→blue reads
as a slightly dirty flat fill rather than as a gradient. The resolution keeps exactly one and
moves it: the closing CTA band becomes an **ink** band — near-black warm ground, paper text,
one petrol-adjacent button — carrying a barely perceptible tonal shift across it. A dark rule
under the argument closes a page far better than a bright blue rectangle, and it stops five
pages ending in the same box. Everything else becomes a solid.

### Type

Three roles, three faces, six files — five *fewer* than today.

| Role | Face | Weights | Used for |
|---|---|---|---|
| Display | **Source Serif 4** (variable, `opsz`) | 400, 600 | Hero headline, section headlines, post h1–h3, pull quotes. Nothing else. |
| Text | **IBM Plex Sans** | 400, 500, 600 | Body, nav, buttons, labels, fields. |
| Data | **IBM Plex Mono** | 500 | Eyebrows, section labels, phase durations, prices, dates, metrics, breadcrumbs. |

Why not Newsreader: its high stroke contrast on a cream ground *is* the default look. Source
Serif 4 comes out of Adobe's documentation lineage — lower contrast, sturdier, reads as
"report" rather than "boutique." The earlier spec already names it as the acceptable
alternate, so this is a narrowing rather than a reversal.

Why not Inter: it is the most-defaulted UI face of the last decade. Plex Sans was commissioned
as an engineering-corporate face, is slightly narrower and squarer, holds up better at
17–19 px, and — the actual reason — has a true mono sibling, so the three roles are one
designed system instead of a lucky pairing.

**The mono is the one risk in this spec, and it is the point.** Everywhere the site states a
real quantity — *about 60 days*, *from $2,000/month*, *monthly crawl*, *answer share*,
*Phase 1* — it currently sets that quantity in the same soft grey sans as the surrounding
prose, so nothing reads as measured. A mono label voice makes the instrumentation legible as
instrumentation. It is the cheapest available move that is both distinctive and *true* to a
career spent on infrastructure and measurement. Note that this contradicts the template's
"there is no mono font" description; that describes the template's defaults, and this is a
deliberate departure.

Scale, fluid, one definition per step (replacing the token plus two media-query overrides):

```
--text-2xs   0.75rem                                     mono labels, legal
--text-xs    0.8125rem                                    captions, footer meta
--text-sm    0.9375rem                                    UI, buttons, form labels
--text-base  1.0625rem            (17px, was 16)          body
--text-lg    1.1875rem            (19px)                  lede, prose, feature copy
--text-xl    clamp(1.375rem,  1.10rem + 0.8vw, 1.625rem)  card and phase titles
--text-2xl   clamp(1.625rem,  1.30rem + 1.2vw, 2rem)      h3
--text-3xl   clamp(2rem,      1.50rem + 2.0vw, 2.75rem)   section headlines, post h1
--text-4xl   clamp(2.5rem,    1.80rem + 3.2vw, 4rem)      hero headline
```

### Layout

**One spine.** Every section — wide grid, narrow prose, ledger, footer — aligns its content
to the same left edge as the header wordmark. Narrow columns are left-aligned to that spine,
not centred in a wide container. This single change fixes A1, A2, and A3 together and is the
structural half of the density fix.

```
--measure         64ch     prose column (~640px at 17px)
--width-text      44rem    single-column blocks: FAQ, phases, prose
--width-content   60rem    two-column content, insights list
--width-wide      75rem    grids, hero, footer
--gutter          clamp(1.25rem, 4vw, 2.5rem)
--header-h        4rem     drives scroll-margin-top
```

### Signature

**The spine, made visible.** A 1 px petrol hairline, appearing in exactly four places, always
marking a real division or a real sequence — never decoration:

1. **Section labels** — a short horizontal rule plus a mono label above each section
   headline, replacing the centred eyebrow-and-headline stack.
2. **The phases ledger** — one continuous vertical rule down the left, with mono durations
   hanging in the left margin. Replaces the dot-and-line timeline; the duration becomes the
   thing you read first, which is what it deserves to be.
3. **The home page diptych** — "operate with AI" versus "get found by AI" is a genuine
   dichotomy, so it gets a two-column contrast layout split by a vertical rule, rather than
   two orphan cards in a three-column grid.
4. **The insights list** — a vertical rule between the mono date and the title.

That one device lets us delete the gradient icon tiles, the timeline dots, the orange dashes,
the pricing badge, and the centred section headers — all at once.

Numbered markers are used **only** in the phases block, where the sequence is real and the
order carries information the reader needs. They are explicitly not used on the Approach
page's six principles, which are unordered.

---

## 5. Token specification

All of this goes in `src/styles/theme.css` (unlayered, so it beats `tokens.css`), except the
scale additions noted in §5.6, which belong in `tokens.css` because they are new names rather
than overrides. Existing token names are kept as aliases so nothing breaks in a single pass.

### 5.1 Verified contrast

Every pair the design depends on, measured. Text targets AA (4.5:1) with body copy at AAA
(7:1); hairlines target ≥1.5:1 so they are visible; UI boundaries target 3:1.

| Pair | Light | Dark | Target |
|---|---|---|---|
| ink / paper | 14.61 | 14.89 | 7 |
| ink-2 / paper (body) | 8.44 | 9.44 | 7 |
| ink-3 / paper (metadata) | 5.37 | 5.80 | 4.5 |
| ink-2 / surface | 9.91 | 8.00 | 7 |
| ink-3 / surface | 6.31 | 4.92 | 4.5 |
| signal / paper (links) | 6.36 | 7.76 | 4.5 |
| signal / surface | 7.47 | 6.57 | 4.5 |
| rule / paper (hairline) | 1.63 | 1.84 | 1.5 |
| rule / surface | 1.92 | 1.56 | 1.5 |
| rule-strong / paper | 3.26 | 3.65 | 3 |
| rule-strong / surface | 3.83 | 3.09 | 3 |
| surface / paper (card step) | 1.18 | 1.18 | 1.15 |
| sunk / paper (band step) | 1.16 | **1.11** | 1.15 |
| wash / paper | 1.17 | 1.28 | 1.12 |
| paper text on signal-deep button | 11.28 | — | 4.5 |
| ink text on signal button (dark) | — | 7.66 | 4.5 |
| paper text on ink CTA band | 14.69 | 14.69 | 7 |

One accepted deviation: dark `sunk / paper` lands at 1.11 against a 1.15 target. At that
luminance there is no room left before pure black, and in dark mode the banding is carried by
the rule (1.84:1) rather than the fill step. Documented rather than papered over.

### 5.2 Colour tokens

```css
:root {
  /* Ground and ink */
  --color-bg:            light-dark(#E9EAE4, #141817);
  --color-surface:       light-dark(#FBFCF9, #222724);
  --color-surface-sunk:  light-dark(#D9DBD3, #080A09);
  --color-text:          light-dark(#16191A, #E8EBE6);
  --color-text-2:        light-dark(#3C4245, #B7BEB8);   /* NEW — body copy */
  --color-muted:         light-dark(#585F63, #8C958E);   /* metadata only */
  --color-border:        light-dark(#B5BAB2, #3E4641);
  --color-border-strong: light-dark(#7C827A, #6A736C);   /* NEW */

  /* The one accent */
  --color-brand:         light-dark(#0E5C63, #63B8BA);
  --color-brand-strong:  light-dark(#093F45, #8AD0D0);
  --color-brand-wash:    light-dark(#C9DDDC, #16302F);   /* NEW */
  --color-on-brand:      light-dark(#FBFCF9, #16191A);
  --color-brand-ring:    color-mix(in srgb, var(--color-brand) 35%, transparent);

  /* Form state only — never decoration */
  --color-success:       light-dark(#1C6640, #6FCB92);
  --color-warning:       light-dark(#7E520A, #E0B061);
  --color-danger:        light-dark(#9E2B14, #F0917C);

  /* Focus */
  --focus-ring:          2px solid var(--color-brand);
  --focus-offset:        2px;
}
```

Removed: `--color-accent`, `--color-accent-soft`, `--color-brand-soft`, and all four
`--gradient-*` tokens. Anything that referenced a gradient becomes a solid; the CTA band gets
its own local tonal fill (§6.7). Keeping `--color-accent` as a legacy alias mapped to
`--color-brand` is acceptable for one migration pass, but it should not survive — a second hue
is the thing being removed.

Contrast rule to write into the file as a comment: **`--color-muted` is for metadata only.**
Any run of prose longer than a line uses `--color-text-2`. Finding T1 exists because there was
no such rule.

### 5.3 Type tokens

```css
:root {
  --font-display: "Source Serif 4", Georgia, serif;   /* via astro.config.mjs */
  --font-body:    "IBM Plex Sans", system-ui, sans-serif;
  --font-mono:    "IBM Plex Mono", ui-monospace, monospace;
  --font-heading: var(--font-display);   /* alias, existing consumers */

  --weight-body: 400;
  --weight-medium: 500;
  --weight-strong: 600;
  --font-weight-heading: 600;   /* alias */
  --font-weight-display: 600;   /* alias — 600, not 700 */

  /* Fluid scale, one definition each. Old --font-size-* names alias onto these. */
  --text-2xs: 0.75rem;
  --text-xs: 0.8125rem;
  --text-sm: 0.9375rem;
  --text-base: 1.0625rem;
  --text-lg: 1.1875rem;
  --text-xl:  clamp(1.375rem, 1.10rem + 0.8vw, 1.625rem);
  --text-2xl: clamp(1.625rem, 1.30rem + 1.2vw, 2rem);
  --text-3xl: clamp(2rem,     1.50rem + 2.0vw, 2.75rem);
  --text-4xl: clamp(2.5rem,   1.80rem + 3.2vw, 4rem);

  --leading-display: 1.05;
  --leading-tight: 1.15;
  --leading-snug: 1.3;
  --leading-body: 1.55;
  --leading-prose: 1.65;

  --tracking-display: -0.022em;
  --tracking-tight: -0.014em;
  --tracking-label: 0.09em;   /* mono labels only */
}
```

`--font-size-6xl` is deleted. The three separate hero-size declarations collapse into
`--text-4xl`; both media-query overrides (`Base.astro:632-637`, `Hero.astro:170-176`) are
removed.

### 5.4 Spacing

Numeric names matching their px value at a 16 px root, filling the gaps identified in D3.
Old `--spacing-*` names alias on.

```css
--space-1: 0.25rem;   --space-2: 0.5rem;    --space-3: 0.75rem;   /* NEW */
--space-4: 1rem;      --space-5: 1.25rem;   /* NEW */
--space-6: 1.5rem;    --space-8: 2rem;      --space-10: 2.5rem;   /* NEW */
--space-12: 3rem;     --space-16: 4rem;     --space-20: 5rem;     /* NEW */
--space-24: 6rem;
```

### 5.5 Section rhythm — the density fix

```css
--section-y:       clamp(3.5rem, 6vw, 5.5rem);   /* 56 → 88px, was 128 fixed */
--section-y-tight: clamp(2.5rem, 4vw, 3.5rem);
--block-gap:       var(--space-10);              /* headline → content, was 96px */
```

Plus the rule that makes it work — consecutive sections must not stack their padding:

```css
.section + .section { padding-top: 0; }
.section + .section[data-surface] { padding-top: var(--section-y); }
```

Estimated effect on the home page with identical content: **4,608 px → ~2,900 px.** The
Approach page drops from 2,171 px to roughly 1,500 px.

### 5.6 Shape, elevation, layering

Radii come down; 16 px on cards is what reads as 2021 SaaS. Shadows get tinted with the ink
hue instead of neutral black, which goes muddy on a warm-neutral ground.

```css
--radius-sm: 3px;   --radius: 5px;   --radius-lg: 8px;   --radius-full: 9999px;

--shadow-sm: 0 1px 2px color-mix(in srgb, #16191A 6%, transparent);
--shadow:    0 2px 4px color-mix(in srgb, #16191A 7%, transparent),
             0 1px 2px color-mix(in srgb, #16191A 5%, transparent);
--shadow-lg: 0 8px 20px color-mix(in srgb, #16191A 9%, transparent);
/* --shadow-xl deleted — its only two consumers are removed */

--z-base: 0;  --z-sticky: 50;  --z-overlay: 100;
```

`--radius-full` survives only for avatars.

---

## 6. Component specification

### 6.1 `.prose` — one primitive, defined once

Extracted to a shared stylesheet (`src/styles/prose.css`) and imported by both
`MarketingBlocks.astro` and `insights/[slug].astro`, killing the duplication in T3.

- `max-width: var(--measure)`; left-aligned to the spine, not centred.
- Body: `--text-lg` / `--leading-prose` / `--color-text-2`. Headings: `--color-text`,
  `--font-display`.
- Paragraph spacing em-relative: `p + p { margin-top: 1.1em }` — scales with the type (fixes T5).
- Heading grouping at roughly 4:1 (fixes T4):
  `h2 { margin-top: 2.2em; margin-bottom: 0.5em }`, `h3 { margin-top: 1.6em; margin-bottom: 0.4em }`.
- `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs, `hanging-punctuation: first`.
- Lists: `li + li { margin-top: 0.4em }`, `::marker { color: var(--color-muted) }`, markers
  hung in the left margin.
- `scroll-margin-top: calc(var(--header-h) + var(--space-6))` on every heading (fixes X2, I4).
- First paragraph after an `h1` gets lede treatment: `--text-xl`, `--color-text-2`.
- Two blockquote treatments, resolving T9:
  - **Pull quote** — `--font-display` at 1.35em, no italic, petrol hairline above and below,
    optional mono attribution. For "Part strategist, part technical translator…"
  - **Aside** — `--color-surface-sunk` panel, `--text-sm`, mono label. For "Draft for legal
    review." Distinguishing them needs a content decision; §8 tracks it.

### 6.2 Section header

Replaces the centred stack (fixes A2). Left-aligned, with the signature rule and a mono label:

```
──── WHAT I WORK ON
Two connected problems.
Most companies need both, usually in this order.
```

- Label: `--font-mono`, `--text-2xs`, `--tracking-label`, uppercase, `--color-brand`, preceded
  by a 2rem petrol rule.
- Headline: `--font-display`, `--text-3xl`, `--color-text`, `text-wrap: balance`.
- Subheadline: `--text-lg`, `--color-text-2`, `max-width: 48ch`.
- `margin-bottom: var(--block-gap)` — 40 px, not 96 px.

A shared `.label` utility carries the mono-label style, replacing the duplicated eyebrow CSS
in `Hero.astro` and `Phases.astro` (fixes C8).

### 6.3 Hero

- Copy left-aligned on the spine. Headline `--font-display` / `--text-4xl` /
  `--leading-display`, plain `--color-text` — the `background-clip: text` machinery and the
  no-op `--gradient-headline` are removed (fixes T7).
- Eyebrow uses the shared `.label`.
- Under the subheadline, a mono credential line separated by a hairline — *Nine years at Meta ·
  A decade of applied ML · A 27-year agency P&L*. This is the strongest thing on the site and
  it is currently buried in a mid-page paragraph run.
- Image column: 5/7 split rather than 50/50, no glow. `.hero-image::before` is deleted (fixes
  C5). On mobile the visual moves *below* the copy — remove `order: -1` (fixes C6).
- Centred variant retained for the interior pages, but its measure is capped at 26ch for the
  headline so it stops setting four full-width centred lines.

### 6.4 Features

- Grid: `repeat(auto-fit, minmax(min(18rem, 100%), 1fr))` — two items fill as two columns,
  three as three, six as 3×2. Fixes the orphan hole (C1).
- **Icon tiles removed.** The icons are arbitrary (C2), the gradient tiles are the loudest
  thing above the fold, and the project guidance warns against mixing icon and illustration
  systems. Each card instead gets a petrol hairline along its top edge — the signature device
  doing the job the tile was pretending to do.
- Descriptions move from `--text-sm`/`--color-muted` to `--text-base`/`--color-text-2` (fixes
  T1). Titles: `--font-display`, `--text-xl`.
- Padding `var(--space-6)`, radius `--radius`, visible `--color-border`.
- Hover changes the top rule's colour. No `translateY` (fixes X3 in part). Confident UI does
  not bounce.
- The `icon` field stays in the plugin schema for content compatibility but stops rendering.
  Removing the field, and the 16 Phosphor glyphs from `astro.config.mjs`, is a follow-up
  tracked in §8.
- Home page "two strategies" gets a `data-layout="diptych"` variant: two columns split by a
  vertical petrol rule, each with a mono label ("INSIDE THE COMPANY" / "OUTSIDE THE COMPANY").
  Signature use #3.

### 6.5 Phases — the ledger

The largest single redesign, and the one that most improves the two practice pages.

```
│  ABOUT 60 DAYS      Phase 1
│  ────────────       Mobilize the people
│                     Workforce readiness and confidence
│                     A champion cohort with real workflows
│                     …
│
│  ABOUT 90 DAYS      Phase 2
```

- One continuous petrol hairline down the left (signature use #2). Dots, `border-radius`
  markers, and `box-shadow` rings all removed.
- `duration` is promoted to the primary read: `--font-mono`, `--text-sm`,
  `--color-text`, hanging in the left margin. It is the most informative field in the block
  and is currently 14 px muted (fixes C4). On the AI Visibility page it holds qualifying
  questions rather than durations, so the column must not assume a time format.
- `label` ("Phase 1") sits above the title as a mono index. This is the one place ordinal
  markers are used, because the sequence is real.
- Items: `--text-base` / `--color-text-2`, `li + li { margin-top: var(--space-2) }`, markers
  as `--color-border-strong` hairlines rather than orange dashes.
- Width `--width-content`, left-aligned on the spine (fixes A3).

### 6.6 Pricing — a rate table

Two bespoke engagements are not a SaaS tier grid.

- Rows, not cards: name, starting price, and inclusions separated by hairlines, left-aligned
  on the spine.
- Price: `--font-mono`, `--text-2xl`, `font-variant-numeric: tabular-nums`, with `period` as a
  mono suffix on the same baseline. Fixes the two-line "Typically from $5,000" wrap.
- Removed: the "Most popular" badge, `transform: scale(1.02)`, `--shadow-xl` (fixes C3).
  `highlighted` maps to a petrol left rule and a `--color-surface` fill instead.
- Checkmarks become `--color-border-strong` hairline ticks, not `--color-success` green — the
  list is not a status readout.
- **The block's data shape is unchanged.** Per project rules, the renderer changes, not the block.

### 6.7 CTA band

- `--color-text` ground (the ink band) with a barely perceptible tonal shift — the single
  surviving gradient. Paper text at 14.69:1.
- In dark mode the band uses `--color-surface-sunk`, which sits only 1.11:1 above the ground
  (see §5.1), so it needs a `1px solid var(--color-border)` edge to stay delineated. Apply the
  border in both modes for consistency.
- Button: `--color-surface` fill, `--color-text` label, petrol on hover.
- Height comes down from ~370 px to `--section-y` padding.
- Headline `--font-display` / `--text-3xl`; body `--text-lg` at full opacity, not `opacity: .9`
  (opacity on text is a contrast hazard).
- Needs a light-on-dark focus ring variant.

### 6.8 FAQ

- `<details>` stays, but `name="faq"` is removed so readers can open several at once (fixes C9)
  — the answers are the AEO payload.
- `id={_key}` replaced with a slug derived from the headline (fixes C10).
- Answers at `--text-base` / `--color-text-2` / `--leading-prose`, capped at `--measure`.
- Rows separated by hairlines rather than boxed as individual cards; the open row gets a petrol
  left rule.
- Chevron rotation wrapped in `prefers-reduced-motion`.
- `summary { display: block }` for Safari, `::-webkit-details-marker { display: none }` retained.

### 6.9 Header

- Height `--header-h: 4rem`, driving every `scroll-margin-top`.
- Wordmark: "David Dripps" in `--font-display` 600, `--color-text`, with a single petrol full
  stop as the mark. The `background-clip: text` gradient is removed (T7).
- **Admin link removed from the public header.** At 2:1 contrast it is unreadable anyway, and
  it leaks CMS chrome into the client-facing site. `/_emdash/admin` remains directly reachable.
- "Home" removed from the primary menu — the wordmark does that job, and it takes the nav from
  six items to five. Requires a seed/menu change.
- Nav links `--text-sm` / `--color-text-2`; current page gets a petrol underline
  (`aria-current="page"`), which the site has no indicator for today.
- Translucent ground: `color-mix(in srgb, var(--color-bg) 88%, transparent)` +
  `backdrop-filter: blur(10px)`, hairline always present.
- **Mobile nav** below 780 px: a `<details>`-based disclosure panel, no JavaScript. Fixes X10.

### 6.10 Buttons

- `min-height: 2.75rem` (44 px), `--text-sm`, `--radius-sm` (fixes X8).
- `.btn-primary`: solid `--color-brand-strong`, hover `--color-brand`, no shadow, no
  `translateY`. `:active { translateY(1px) }`.
- `.btn-secondary`: `--color-border-strong` outline, hover fills `--color-surface`.
- New `.btn-ghost` for tertiary actions; `:disabled`; `[aria-busy="true"]` for the contact
  submit, which currently gives no feedback across a full POST round-trip.
- Global `:focus-visible { outline: var(--focus-ring); outline-offset: var(--focus-offset) }`
  plus an on-dark variant for the ink band (fixes X1).

### 6.11 Contact

- Two-column grid becomes `--width-content` with the intro *above* the form rather than beside
  it, or the left column carries real content — what happens on the call, what you get, response
  time. The 800 px void (D6) is not fixable by spacing alone; it needs either content or a
  layout change. Recommend: single column at `--width-text`, intro above, form below.
- Fields: `--color-bg` fill inside a `--color-surface` wrapper, so they read as inset rather
  than invisible (fixes X7). Border `--color-border-strong` for a 3:1 boundary.
- Custom `<select>` chevron via an inline SVG background (fixes X5).
- Required fields: `<label>Name <span class="req" aria-hidden="true">*</span></label>` with
  `required` on the input and one "Required" legend at the top of the form (fixes X6).
- Error banner: `role="alert"`, `aria-live="polite"`, `tabindex="-1"`, focused after a failed
  POST. Per-field errors via `[aria-invalid]` and `:user-invalid`.
- Submit shows `aria-busy` state.
- Success panel: petrol tick at `--radius-sm`, not a 64 px green circle.

### 6.12 Insights

Listing:
- Rows: mono date, a vertical petrol rule (signature use #4), then display-serif title at
  `--text-xl`, excerpt at `--text-base` / `--color-text-2`.
- Add the date from `publishedAt` (already on the entry type), the track as a mono badge, and
  computed reading time (fixes I1).
- Group headings use the §6.2 section header; blurbs capped at `--measure`.
- Hover turns the row rule petrol.

Detail:
- Mono kicker: `TRACK · DATE · N MIN READ`.
- `h1` in `--font-display` / `--text-3xl`; first paragraph as lede.
- Body uses shared `.prose` at `--measure` (fixes I3).
- Add prev/next at the foot, a back link to `/insights`, and a compact bio + single CTA — not
  the full ink band, which is too heavy to close an essay.
- A sticky table of contents at `--width-wide` for posts with three or more `h2`s is worth
  doing but is additive; §8 tracks it.
- Breadcrumbs in `--font-mono` / `--text-2xs`.

### 6.13 Testimonials

Restyle minimally to match (hairline separation, display-serif quote, mono attribution) and
leave it at that. There is no testimonial content in the seed or the live database, and the
avatar field is a hand-entered URL with no media picker. Do not invest further until there is
real content.

---

## 7. Accessibility and quality floor

Every item here is currently absent, and each is small.

1. **Focus ring.** `:focus-visible` on every interactive element, using `--focus-ring`, plus an
   on-dark variant for the ink band. (X1)
2. **Skip link.** First child of `<body>`, visible on focus, targeting `<main id="main">`. (X4)
3. **Reduced motion.**
   ```css
   @media (prefers-reduced-motion: reduce) {
     html { scroll-behavior: auto; }
     *, *::before, *::after {
       animation-duration: 0.01ms !important; animation-iteration-count: 1 !important;
       transition-duration: 0.01ms !important; scroll-behavior: auto !important;
     }
   }
   ```
   (X3)
4. **Anchor offset.** `:where(h1,h2,h3,h4,[id]) { scroll-margin-top: calc(var(--header-h) + var(--space-6)) }`. (X2)
5. **Theme switcher.** `role="group"` with an accessible name, `aria-pressed` on each button
   reflecting state, and the redundant `aria-label`s dropped. (X9)
6. **Form semantics.** Per §6.11. (X5, X6)
7. **Touch targets.** 44 px minimum on all controls, including the header CTA. (X8)
8. **Text colour discipline.** `--color-muted` for metadata only; prose uses `--color-text-2`
   at 8.44:1. Written into `theme.css` as a comment so it survives. (T1)
9. **Selection style.** `::selection { background: var(--color-brand-wash); color: var(--color-text) }`
   — currently unstyled, and the hero's `-webkit-text-fill-color: transparent` makes selection
   invisible there today.
10. **`aria-current="page"`** on the active nav link, with a visible petrol underline.
11. **Print stylesheet** for prose routes: hide header/footer/CTA, ink on white, show link
    URLs, avoid heading page-breaks.
12. **`--color-accent`'s successor is documented as decoration-only if reintroduced** — the
    old value measured 2.91:1 and would fail as text.

---

## 8. Sequencing

Phases 1–3 are entirely independent of the palette decision in §4 — they are structure, scale,
and accessibility, and they are worth doing whichever way you go on colour.

| Phase | Work | Files | Depends on palette? |
|---|---|---|---|
| **1. Quality floor** | Focus rings, skip link, reduced motion, `scroll-margin-top`, select chevron, form semantics, touch targets, `aria-current`, theme-switcher state, selection style | `Base.astro`, `contact.astro` | No |
| **2. Scale and density** | Spacing scale + aliases, fluid type scale, section rhythm, `.section + .section` collapse, delete the three hero-size overrides and the two media queries, remove `main`'s magic number | `tokens.css`, `Base.astro`, `Hero.astro` | No |
| **3. Prose and spine** | Extract `src/styles/prose.css`, wire into both consumers, width tokens, left-align every block to the spine, new section header, `.label` and `.card` primitives | `MarketingBlocks.astro`, `insights/[slug].astro`, `Base.astro`, all blocks | No |
| **4. Colour** | Palette, remove gradients, structural contrast fixes, ink CTA band, radii and tinted shadows | `theme.css`, `Cta.astro`, `Base.astro` | **Yes — decision needed** |
| **5. Type** | Swap the three faces in `astro.config.mjs`, drop Newsreader italics, preload text + display only, remove `background-clip: text` from logo and hero | `astro.config.mjs`, `theme.css`, `Base.astro`, `Hero.astro` | Partly |
| **6. Components** | Features grid + icon removal + diptych, phases ledger, pricing rate table, FAQ, header incl. mobile nav, contact layout, insights listing and detail | all blocks, `insights/*`, `contact.astro`, `Base.astro` | Follows 3–5 |
| **7. Content follow-ups** | Remove "Home" from the primary menu, distinguish pull quote from aside, hero credential line, replace the hero portrait, retire the unused `icon` field and the 16 Phosphor glyphs | `seed/seed.json`, admin content, `plugins/marketing-blocks` | No |

Each phase should end with `node scripts/screenshots.mjs <dir>` committed to the `screenshots`
branch and linked from the PR, per the project's UI-review rule.

---

## 9. Decisions needed

1. **Palette.** Move to petrol-on-grey-green as specified, or keep "Editorial Intelligence"
   (ivory / signal blue / terracotta) and take only the structural contrast fixes? The earlier
   spec chose the current palette deliberately, so this is yours to make. My recommendation is
   to move — the current combination is the recognisable default output of a design model,
   which is a poor fit for this particular pitch. Phases 1–3 deliver most of the improvement
   either way.

2. **Typefaces.** Three families as specified (Source Serif 4 / IBM Plex Sans / IBM Plex Mono,
   six files, five fewer than today), or keep Inter + Newsreader and add only the mono? The
   mono utility face is the highest-value single change here and works with either serif.

3. **Feature icons.** Stop rendering them, as specified — or keep them, in which case they need
   a content pass, because several are currently arbitrary or duplicated across adjacent
   sections.

4. **Contact layout.** Single column with the intro above the form (my recommendation), or keep
   two columns and write real content for the left rail?

5. **Coordination.** Another session is actively working `src/components/blocks/Hero.astro` and
   `src/plugins/marketing-blocks/index.ts` on the `home-page` worktree, adding a hero image
   field. Phases 5 and 6 touch `Hero.astro`. That work should land first, or the hero changes
   should be sequenced after it.

## 10. Explicitly out of scope

- The admin UI (`/_emdash/admin`) — EmDash ships its own design system.
- Copy rewrites. The prose on this site is strong; §7 of the sequencing table only touches
  content where the design change requires it (menu items, blockquote classification, the
  credential line).
- The hero illustration asset itself. `public/hero-visual.svg` is a decent system diagram; the
  live site currently overrides it with a portrait illustration via a hero image field. Art
  direction for that image is a separate decision from the design system.
- Analytics, performance budgets, and the Cloudflare deployment path.
