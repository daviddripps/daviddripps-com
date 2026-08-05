This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Content lives in the database, never in seed.json

`seed/seed.json` is **frozen**. It is the historical record of the original
bootstrap and is no longer a channel for changing anything. Do not edit it,
and do not regenerate it. Site copy is edited in the admin UI, so the file is
already stale in places -- treat it as history, not as a description of the
live site.

Source of truth by change type:

| Change                                    | Where it happens                                                    |
| ----------------------------------------- | ------------------------------------------------------------------- |
| Copy, entries, settings, media            | Admin UI, or `emdash content` / the docs MCP tools against the site |
| Schema (collections, fields, taxonomies)  | Admin UI, or `emdash schema ... --url https://daviddripps.com`      |
| Templates, blocks, styles, plugins, tokens | Code in this repo, shipped by PR and deploy                        |

A PR that changes site copy is a mistake -- copy changes go through the CMS.
Code PRs that add a *field* to a block's editor schema are normal; filling
that field with content is not.

To change content on the live site, read the entry, then write it back with
the `_rev` token from that read so a concurrent admin edit fails loudly
instead of being silently overwritten:

```bash
npx emdash content get pages home --url https://daviddripps.com --raw
npx emdash content update pages <id> --rev <_rev> --file payload.json \
  --url https://daviddripps.com
```

Authentication is `EMDASH_TOKEN` in `.env` (created in the admin under
Settings → API Tokens). `.env` is gitignored.

### Production database access

`CLOUDFLARE_API_TOKEN` in `.env` (account-scoped, D1 Read) covers reads:

```bash
npx wrangler d1 execute daviddripps-com --remote --json --command "SELECT ..."
```

Two things to know before reaching for the obvious commands:

- **`wrangler d1 export` does not work on this database.** The search index
  uses FTS5 virtual tables, and D1's export refuses them outright. Dump what
  you need with read-only `d1 execute` queries instead.
- **Rollback is D1 Time Travel, not a file backup.** Capture a bookmark with
  `wrangler d1 time-travel info daviddripps-com --json` before any write, and
  restore with `time-travel restore --bookmark <id>`. EmDash revisions cover
  single-entry mistakes (`revisions` table, `live_revision_id`).

Entry content lives in per-collection tables: `ec_pages`, `ec_insights`.

### Local dev content is a fixture, not production

A fresh local database still bootstraps from the frozen seed, so local copy is
whatever was true at launch. That is fine for working on templates and styles.
It is *not* fine as evidence about production copy: screenshots of local dev
show the fixture. When copy fidelity matters, read the live entry with
`emdash content get --url https://daviddripps.com` and compare, or screenshot
the deployed site.

## Screenshots branch — NEVER DELETE

The `screenshots` branch is the permanent UI-review record (orphan branch,
one directory per capture session). After UI changes, run the dev server and
`node scripts/screenshots.mjs <dir>`, commit the output to the `screenshots`
branch, and link it from the PR. **Never delete, rebase, or force-push the
`screenshots` branch.**

## Commands

```bash
npx emdash dev        # Start dev server (runs migrations, seeds, generates types)
npx emdash types      # Regenerate TypeScript types from schema
```

The admin UI is at `http://localhost:4321/_emdash/admin`.

## Key Files

| File                     | Purpose                                                                            |
| ------------------------ | ---------------------------------------------------------------------------------- |
| `astro.config.mjs`       | Astro config with `emdash()` integration, database, and storage                    |
| `src/live.config.ts`     | EmDash loader registration (boilerplate -- don't modify)                           |
| `seed/seed.json`         | **Frozen.** Original bootstrap record -- not the live site, not to be edited     |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/layouts/Base.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
| `src/pages/`             | Astro pages -- all server-rendered                                                 |

## Skills

Agent skills are in `.agents/skills/`. Load them when working on specific tasks:

- **building-emdash-site** -- Querying content, rendering Portable Text, schema design, seed files, site features (menus, widgets, search, SEO, comments, bylines). Start here.
- **creating-plugins** -- Building EmDash plugins with hooks, storage, admin UI, API routes, and Portable Text block types.
- **emdash-cli** -- CLI commands for content management, seeding, type generation, and visual editing flow.

## Documentation

The EmDash docs are available as an MCP server at `https://docs.emdashcms.com/mcp`. When you need to verify an API, hook, config option, field type, or pattern, call `search_docs` against the live documentation rather than relying on training-data recall. The docs reflect current behaviour; assumptions may not.

This template ships with `.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json` so Claude Code, Cursor, and VS Code auto-discover the docs server. Other tools (OpenCode, Windsurf, etc.) need a manual one-time setup -- see [docs.emdashcms.com/docs-mcp](https://docs.emdashcms.com/docs-mcp).

## Code comments

Keep comments short. One or two lines is almost always enough; a paragraph is
almost always too much.

**Comments are for whoever reads the code next -- never a record of the change
that introduced them.** Write for someone who has never seen the previous
version and does not care that one existed. Do not narrate what the code used
to do, what was broken, what you tried first, why you switched approaches, or
what a review turned up. That belongs in the commit message and the PR, which
is where people go looking for it.

Some tells that a comment is capturing old state rather than explaining code:
"previously", "used to", "this was", "now", "instead of", "the old", "we
changed", "turns out", "note that this fixes", a bug description, an error
message that no longer occurs, or a version number explaining why something
was swapped.

Comment when the *current* code is genuinely surprising -- a non-obvious
constraint, an upstream quirk being worked around, an invariant a reader would
otherwise violate. State the constraint itself, not its history:

```js
// Block Kit repeater sub-fields are scalar only; split on newline at render.
// Bad: "Repeaters used to nest objects, but that broke in 0.29, so now we..."
```

If the code is clear on its own, write no comment.

## Rules

- All content pages must be server-rendered (`output: "server"`). No `getStaticPaths()` for CMS content.
- Image fields are objects (`{ src, alt }`), not strings. Use `<Image image={...} />` from `"emdash/ui"`.
- `entry.id` is the slug (for URLs). `entry.data.id` is the database ULID (for API calls like `getEntryTerms`).
- Always call `Astro.cache.set(cacheHint)` on pages that query content.
- Taxonomy names in queries must match the seed's `"name"` field exactly (e.g., `"category"` not `"categories"`).

## This Template

The consulting site for David Dripps -- AI transformation (helping companies operate with AI internally) and AI visibility (AEO/GEO -- helping companies get found and represented by AI). Pages are built from the same block-driven marketing system the template started from, extended with two blocks: `marketing.phases` (numbered program phases, each with a duration/subtitle and a newline-separated list of deliverables) and `marketing.cta` (a full-width closing call-to-action band, distinct from the hero's inline CTAs). `marketing.hero` also carries an `eyebrow` field (small line above the headline) and `marketing.features` carries an `anchor` field (id target for in-page `#links`).

There is no dedicated pricing page -- engagements are scoped on a call, not sold off a price grid. The `marketing.pricing` block is still used inline (e.g. on the AI Visibility page, as a "starting investment" section), just not as its own route.

The voice is direct and consultative: specific claims about what AI transformation and AI visibility work actually involves, not stock SaaS copy. The home page leads with David himself -- portrait, background, how he works -- and only then names the two service lines; the service pages carry the detail.

## Pages

| Page              | Path                 | What it shows                                                                                                                    |
| ----------------- | -------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Home              | `/`                  | Personal introduction: portrait hero, background copy, "How I work" features, point-of-view copy, the two strategies, FAQ, CTA band |
| AI Transformation | `/ai-transformation` | Hero, freeform copy, `marketing.phases` program rollout, features, FAQ, CTA band                                                  |
| AI Visibility     | `/ai-visibility`     | Hero, `marketing.phases`, features, `marketing.pricing` ("starting investment"), FAQ, CTA band                                    |
| Approach          | `/approach`          | Hero, features, freeform copy, CTA band                                                                                           |
| Insights          | `/insights`          | Listing + detail pages for the `insights` collection (essays / field notes) -- not marketing blocks, a real posts collection      |
| About             | `/about`             | Freeform copy blocks plus a closing CTA band                                                                                      |
| Contact           | `/contact`           | Hero intro plus a contact form; submissions are stored by the `contact-form` plugin and viewable at Admin → Plugins → Form Submissions |
| Privacy           | `/privacy`           | Freeform copy blocks -- privacy policy                                                                                            |
| Terms             | `/terms`             | Freeform copy blocks -- terms of use                                                                                              |

The table above describes the live site, which is edited in the admin -- it
will drift from `seed/seed.json`, and the database wins.

Content on the `pages` collection is authored as marketing blocks (plus plain Portable Text `block` paragraphs for freeform copy). `insights` is a separate collection of long-form posts with its own taxonomy (`track`: Essays / Field Notes) -- it is not part of the marketing-blocks system.

## Schema

- `pages` collection: `title`, `content` (Portable Text containing marketing blocks and freeform copy).
- `insights` collection: `title`, `excerpt`, `content`, `featured_image` -- plus the standard drafts/revisions/seo/search behaviour.
- Taxonomy `track` (`Essays`, `Field Notes`) applies to `insights` entries.
- Four menus: `primary`, `footer_product`, `footer_company`, `footer_support`.

Site settings have `title` and `tagline`. Title renders in the header; tagline is used in the footer / metadata.

## Marketing blocks

This template ships a local plugin at `src/plugins/marketing-blocks/` that registers seven Portable Text block types. Editors insert them in the admin's Portable Text editor; they render via `src/components/blocks/{Hero,Features,Testimonials,Pricing,FAQ,Phases,Cta}.astro` (dispatched from `MarketingBlocks.astro`). Plain Portable Text blocks (paragraphs, headings, blockquotes) authored alongside these are also supported -- `MarketingBlocks.astro` wraps consecutive runs of them in a `.prose-section > .prose` container so freeform copy gets a max-width and typographic styling instead of rendering full-bleed.

| Block                    | Fields                                                                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `marketing.hero`         | `eyebrow`, `headline`, `subheadline`, `primaryCtaLabel`, `primaryCtaUrl`, `secondaryCtaLabel`, `secondaryCtaUrl`, `imageUrl`, `imageAlt`, `centered` (toggle) |
| `marketing.features`     | `headline`, `subheadline`, `anchor` (id target for in-page `#links`), repeater of `{ icon, title, description }`                   |
| `marketing.testimonials` | `headline`, repeater of `{ quote, author, role, company, avatar (URL) }`                                                           |
| `marketing.pricing`      | `headline`, repeater of `{ name, price, period, description, features (newline-separated string), ctaLabel, ctaUrl, highlighted }` |
| `marketing.faq`          | `headline`, repeater of `{ question, answer }`                                                                                     |
| `marketing.phases`       | `headline`, `subheadline`, repeater of `{ label, title, duration, items }` (`items` is a newline-separated deliverables list)      |
| `marketing.cta`          | `headline`, `body`, `ctaLabel`, `ctaUrl` -- a full-width closing call-to-action band, the one gradient-heavy element per page      |

Constraints worth remembering:

- Block Kit has no nested object element, so a CTA's `{ label, url }` is flattened to sibling fields like `primaryCtaLabel` + `primaryCtaUrl`. The renderer reads the flat keys -- don't try to nest them.
- Repeater sub-fields are scalar only. Lists-of-strings (e.g. pricing features, phases `items`) are a single multiline text field, split on newline at render time.
- There is no media-picker element in the plugin block modal yet, so where image fields exist they are URL strings entered by hand (testimonial `avatar`). Use real URLs, not placeholders.
- `marketing.hero`'s image is a hand-entered URL (`imageUrl`) plus `imageAlt`. When set, the hero renders it in a muted portrait treatment -- soft border, restrained shadow, slightly desaturated, no gradient glow -- sized narrower than the headline column and stacked *after* the copy on small screens. When unset, the hero falls back to the bundled `/hero-visual.svg` illustration, which stacks *before* the copy. The home page uses `/portrait-david.svg`: a placeholder duotone scanline profile bust in the site palette, to be replaced by a real photograph at the same 4:5 aspect.
- Icons in the Features block come from a fixed set: `zap, shield, users, chart, code, globe, heart, star, check, lock, clock, cloud`. Pick from that list.
- `marketing.hero`'s `eyebrow` is a small line rendered above the headline (optional -- omit for a plainer hero). `marketing.features`' `anchor` sets an `id` on the section so nav/CTA links can deep-link to it with `#anchor-value`.
- `marketing.cta` is meant to be used once per page, as the closing band -- it carries the loudest gradient treatment; don't also apply `gradient-brand-strong` styling elsewhere on the same page or it stops signalling (see "What not to do").

## Visual character

Typography is **Inter** on `--font-body` with weights up to 800 for headline emphasis (`--font-weight-display: 800` on hero and section headlines, `--font-weight-heading: 700` on other headings). There is no mono font, no serif. Headline tracking is tight (`--tracking-tight`).

Colour is the loudest of any template here. The default palette is:

- `--color-brand: #6366f1` (indigo) -- main brand colour, used in buttons and links, with `--color-brand-strong` / `--color-brand-soft` shades
- `--color-accent: #f472b6` (pink) -- the gradient partner to brand
- `--color-success`, `--color-warning`, `--color-danger` -- semantic colours (pricing checkmarks, form errors)

Gradients are part of the look and are tokens themselves: `--gradient-brand` (logo, icon tiles, pricing badge, CTA hover), `--gradient-brand-strong` (CTA resting state), `--gradient-brand-soft` (hero image glow), and `--gradient-headline` (hero headline text fill). They follow the brand/accent colours automatically, so a rebrand usually only needs new `--color-brand-*` / `--color-accent-*` values. Don't strip the gradients entirely -- the template will look generic without them -- but a flat brand can set the `--gradient-*` tokens to solid colours.

Shared utility classes keep the blocks consistent: `.section-header` / `.section-headline` / `.section-subheadline` for centred block intros, and `.icon-tile` for the 48px gradient icon squares. Use them in new blocks rather than restyling per block.

Roundness is generous: `--radius` is 10px, `--radius-lg` 16px, plus a `--radius-full` for pills. Shadows are layered (`--shadow-sm` through `--shadow-xl`).

The description above is the template's tokens.css defaults. The live site overrides them with the "Editorial Intelligence" palette in `src/styles/theme.css` -- ivory/ink/signal-blue, with Newsreader as the display face -- so what actually renders looks distinct from the default SaaS look described here.

## Customisation

Design tokens live in `src/styles/tokens.css` with their default values. To restyle the site, override tokens in `src/styles/theme.css` -- declarations there are unlayered, so they always beat the `@layer base` defaults. Don't edit `tokens.css` or `Base.astro` for visual changes.

Colours are defined with `light-dark(<light>, <dark>)`, so each token carries both modes. Overriding with a plain colour changes light and dark at once; use `light-dark()` in the override to keep them distinct. There is no separate dark palette to maintain.

Webfonts are configured in `astro.config.mjs` under `fonts:`. To swap the typeface, change the `name:` for the entry bound to `cssVariable: "--font-body"`. Inter has 5 weights loaded (400-800) for hero impact -- if you swap, ensure the replacement has comparable weight range. Geist, Plus Jakarta Sans, Manrope, and DM Sans all work well as replacements. For a system font, or a separate heading face, override `--font-body` / `--font-heading` in `theme.css`. A softer voice (editorial, luxury) usually also wants `--font-weight-display: 700` or lower.

CSS variables worth knowing (see `tokens.css` for the full list):

- `--color-brand`, `--color-brand-strong`, `--color-brand-soft`, `--color-on-brand`, `--color-brand-ring`
- `--color-accent`, `--color-accent-soft`
- `--gradient-brand`, `--gradient-brand-strong`, `--gradient-brand-soft`, `--gradient-headline`
- `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-border`
- `--color-success`, `--color-warning`, `--color-danger`
- `--font-body`, `--font-heading`, `--font-weight-heading` (700), `--font-weight-display` (800)
- `--font-size-{xs,sm,base,lg,xl,2xl,3xl,4xl,5xl,6xl}` -- type scale up to 4.5rem for the largest hero
- `--radius-sm` (6px), `--radius` (10px), `--radius-lg` (16px), `--radius-full`
- `--shadow-sm`, `--shadow`, `--shadow-lg`, `--shadow-xl`

To re-brand, the highest-leverage moves are:

1. Change `--color-brand` (and its `-strong` / `-soft` shades) and `--color-accent` to the brand pair -- the gradients follow.
2. Update the site title (logo wordmark) and tagline.
3. Replace the hero illustration URL.
4. Edit hero `headline` and `subheadline` blocks to specific, concrete copy.

## What not to do

- Don't write stock SaaS copy: "Build products people actually want", "Elevate your workflow", "The all-in-one platform for modern teams". These are placeholder. Write what the product actually does, for whom, with one specific outcome.
- Don't ship more than three pricing tiers. Three is the default for a reason -- more makes choice harder, not easier.
- Don't use icon and stock photo combos that fight each other. Pick illustration _or_ photography, not both.
- Don't enable the gradient on every interactive element. The CTA gradient is the signal; if it's on every button, it stops signalling.
- Don't add a hero block followed immediately by another hero block. One hero, then features / testimonials / pricing / FAQ in some order.
- Don't replace the `marketing.pricing` block with a hand-coded table. The block is the data shape downstream renderers expect.
