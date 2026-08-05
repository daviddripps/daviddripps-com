# daviddripps.com — AI-First Consulting Site — Design Spec

**Date:** 2026-08-03
**Source:** `David_Dripps_AI_First_Consulting_Website_Blueprint.docx` (brand platform, sitemap, production copy, SEO strategy)
**Platform:** EmDash CMS on Astro (this repo — SaaS landing template as starting point)

## Summary

Rebuild this EmDash SaaS template into David Dripps's personal authority / consulting site. Two commercial practices — **AI Transformation** (how the company works) and **AI Visibility, AEO + GEO** (how the company is found and represented by AI) — under the umbrella promise *"Helping companies operate, compete, and get found in an AI-first world."* Organizing homepage idea: **"Your company needs two AI strategies."**

All page copy comes from the blueprint verbatim (it is production copy). Voice: calm authority — plain language, short declarative headings, first person for David's views.

## Scope

**In scope (phase one):**

- Pages: Home, AI Transformation, AI Visibility, Approach, Insights (listing), About, Contact, plus Privacy and Terms (generic drafts flagged for legal review).
- New `insights` collection with `track` taxonomy (Essays / Field Notes), seeded **empty** — David authors essays in the admin.
- Marketing-blocks plugin extension (two new block types).
- Full retheme to "Editorial Intelligence."
- Contact page with HubSpot meetings embed + qualification form.
- SEO/structured data, robots.txt (all AI crawlers allowed), sitemap.
- Screenshots of every page pushed to a `screenshots` branch for PR review.

**Out of scope:**

- Phase-two pages: AI Readiness Assessment, AI Workflow Redesign, AI Infrastructure and Governance, AEO Technical Audit, GEO Strategy and Authority Building, Case Studies.
- The automated AI-visibility scan conversion asset.
- Essay/article content (structure only).
- Testimonials content (blueprint forbids fabricated testimonials, metrics, logos).
- Professional portrait / social sharing image (placeholder noted in launch checklist).
- Search Console, Bing Webmaster Tools, analytics account configuration (launch checklist items).

## Content model (seed)

### Settings

- Title: `David Dripps`
- Tagline: `Helping companies operate, compete, and get found in an AI-first world.`

### Collections

**`pages`** (existing shape unchanged: `title` + `content` Portable Text; drafts, revisions, seo). Entries:

| Slug | Route | Primary SEO phrase |
| --- | --- | --- |
| `home` | `/` | AI business consultant |
| `ai-transformation` | `/ai-transformation` | AI transformation consulting |
| `ai-visibility` | `/ai-visibility` | GEO consultant; AEO consultant |
| `approach` | `/approach` | AI consulting approach |
| `about` | `/about` | David Dripps AI consultant |
| `privacy` | `/privacy` | — (noindex not needed; plain page) |
| `terms` | `/terms` | — |

Contact (`/contact`, SEO phrase "AI strategy consultation") and Insights listing (`/insights`, "AI-first business strategy") are bespoke Astro routes, not `pages` entries.

**`insights`** (new): fields `title` (string, required, searchable), `excerpt` (text, searchable), `content` (portableText, searchable), `featuredImage` (image, optional). Supports drafts, revisions, seo, search. Taxonomy **`track`** with terms `essays` ("Essays" — deep original thought leadership) and `field-notes` ("Field Notes" — short timely updates on AEO/GEO/AI search). No seeded entries.

### Menus

- `primary`: Home, AI Transformation, AI Visibility, Approach, Insights, About, Contact.
- `footer_product` → relabeled **Services**: AI Transformation, AI Visibility, Approach.
- `footer_company` → **Company**: About, Insights, Contact.
- `footer_support` → **Legal**: Privacy Policy, Terms.

## Marketing blocks

Existing blocks kept: `marketing.hero`, `marketing.features`, `marketing.pricing`, `marketing.faq`. `marketing.testimonials` stays registered but unused at launch.

New block types (added to `src/plugins/marketing-blocks/`, rendered from `src/components/blocks/`):

1. **`marketing.phases`** — `headline`, `subheadline`, repeater of `{ label, title, duration, items }` where `items` is a newline-separated multiline string (Block Kit repeater sub-fields are scalar only). Renders a vertical phase timeline. Used for the three-phase programs on both practice pages.
2. **`marketing.cta`** — `headline`, `body`, `ctaLabel`, `ctaUrl`. Full-width closing band; this is the one gradient/accent-heavy element per page ("the CTA gradient is the signal").

Block usage per page (copy from blueprint):

- **Home:** hero ("Your company needs two AI strategies." / CTAs: Book a conversation → `/contact`, See the two strategies → anchor) · features ×2 (two-strategy section as 2-item feature row; point-of-view as 3-item row) · rich-text credibility section · faq (subset of target questions) · cta.
- **AI Transformation:** hero ("AI transformation fails when people do not trust the transformation.") · rich text (central idea + core promise) · phases (3 phases: Mobilize ~60d, Operationalize ~60d, Governed self-service ~90d) · features (executive dashboards: Cost / Productivity / Optimization) · faq (What does an AI transformation consultant do? Why do programs fail? How long does it take? How to measure productivity and cost?) · cta.
- **AI Visibility:** hero ("SEO helps people find you. GEO helps AI understand why it should recommend you.") · phases (Presence / Trust / Authority) · features (measurement: Technical readiness / Platform visibility / Answer share) · pricing (2 tiers: AEO foundation from $2,000/mo; Full GEO program from $5,000/mo; scope caveat in description) · faq (AEO vs GEO? How do companies get found in ChatGPT? Can GEO guarantee citations? — answer: no, and say why) · cta.
- **Approach:** features block for the six principles (Do not start with the tool / Solve something real / Transfer ownership / Measure the system / Use the boring solution when it wins / Be honest about uncertainty) · signature line pull quote ("I will not recommend an AI program simply because you asked for one.") · cta.
- **About:** rich text (H1 "I help business leaders make sensible decisions about consequential technology." + bio + role line) · cta.
- **Privacy / Terms:** plain rich text.

## Routes

| Route | File | Notes |
| --- | --- | --- |
| `/` | `src/pages/index.astro` | Renders `home` entry |
| `/[slug]` | `src/pages/[slug].astro` | All other `pages` entries; 404 on miss |
| `/insights` | `src/pages/insights/index.astro` | Listing grouped/filterable by track (Essays, Field Notes); empty state copy for launch |
| `/insights/[slug]` | `src/pages/insights/[slug].astro` | Article template: serif display title, byline, date, Portable Text body, Article JSON-LD, breadcrumbs |
| `/contact` | `src/pages/contact.astro` | Bespoke (below) |
| `/404` | existing | Restyled by theme automatically |

The existing `src/pages/pricing.astro` route is removed (no pricing page in the sitemap; investment lives on AI Visibility). All content routes are server-rendered and call `Astro.cache.set(cacheHint)`.

## Theme — "Editorial Intelligence"

All visual changes via token overrides in `src/styles/theme.css` (never `tokens.css` or `Base.astro`), fonts via `astro.config.mjs`.

- **Palette:** `--color-bg` warm ivory `#F7F3EA`; `--color-text` near-black `#171714`; `--color-brand` signal blue `#2F59D9`; `--color-brand-strong` deep blue `#17328E`; `--color-accent` warm orange `#E66B2D`. Each override uses `light-dark()` with a tuned dark counterpart (deep warm charcoal bg, ivory text, lightened blues).
- **Gradients:** flattened to restrained blue → deep blue (`--gradient-brand*`); no purple, no pink. `--gradient-headline` becomes near-solid so hero headlines read as ink, not neon.
- **Type:** Newsreader (or Source Serif 4 fallback) for `--font-heading` display; Inter stays for `--font-body`. `--font-weight-display: 700` (editorial, not 800). Tight tracking retained.
- **Imagery:** replace `public/hero-visual.svg` with a custom editorial system-diagram SVG — two converging paths (inside: operate; outside: get found) in the palette. No robots, glowing brains, or cyberpunk. No stock photography at launch (blueprint wants real portraits, which don't exist yet — checklist item).

## Contact & conversion

- Every primary CTA site-wide is **"Book a conversation"** → `/contact`.
- Contact page top: HubSpot meetings scheduler embed. Meeting URL lives in one config constant (`src/config.ts`, `HUBSPOT_MEETING_URL`), when the constant is empty, the embed section simply does not render and the form is the primary action — no broken iframe, no "coming soon" placeholder.
- Form fields (blueprint's recommended booking fields): name, email, company, website, role, business problem (textarea), focus (select: Transformation / Visibility / Both / Unsure), company size (select), timeline or triggering event. Submissions are stored via EmDash's native form handling and viewable in the admin UI (David's decision 2026-08-03) — no external email/CRM dependency at launch.
- No long assessment gating the calendar — direct access is part of the offer.

## SEO & AI discovery

- **Meta:** per-entry EmDash SEO fields populated in the seed with unique titles/descriptions from the blueprint keyword map; rendered via `getSeoMeta` in the layout. Canonical base `https://daviddripps.com`.
- **Structured data** (JSON-LD component in layout, only where supported by visible content): `Person` (David Dripps, `sameAs`: `https://www.linkedin.com/in/ddripps/` and `https://x.com/daviddripps` — confirmed by David 2026-08-03) + `ProfessionalService`/`Organization` sitewide; `Service` on the two practice pages; `Article` on insight articles; `FAQPage` only on pages with a visible FAQ block; `BreadcrumbList` on insight articles.
- **robots.txt:** allow all crawlers, with explicit allow entries for `OAI-SearchBot`, `GPTBot`, `Google-Extended`, `PerplexityBot`, `ClaudeBot`, `anthropic-ai`, `CCBot`; sitemap reference.
- **Sitemap:** XML sitemap covering all public routes — use EmDash's built-in sitemap support if the docs confirm one exists; otherwise implement a `sitemap.xml.ts` endpoint that enumerates `pages` + published `insights` entries plus the bespoke routes.
- **Content requirements honored:** server-rendered pages, clean URLs, unique titles/descriptions, breadcrumbs on articles, no fabricated testimonials/metrics/logos, no inauthentic-mention tactics.

## Screenshot review workflow

So the UI can be reviewed in PRs without running the site:

1. After the pages are built and rendering, capture full-page screenshots of every route (`/`, `/ai-transformation`, `/ai-visibility`, `/approach`, `/insights`, `/about`, `/contact`, `/privacy`, `/terms`) at desktop (1440px) and mobile (390px) widths, light and dark mode, against the local dev server.
2. Commit them to a dedicated **orphan `screenshots` branch** (so image blobs never bloat `main` history), organized as `<YYYY-MM-DD>-<branch-or-pr>/<route>-<width>-<mode>.png` (e.g. `2026-08-03-initial-build/ai-visibility-1440-light.png`), and push it.
3. The `screenshots` branch **must never be deleted**. This is recorded in three places: a `README.md` at the root of the `screenshots` branch itself, a note in `AGENTS.md`/`CLAUDE.md` on `main`, and the PR description linking to the screenshots.

The repo is under git on `main`. A **private GitHub repo** is created via the `gh` CLI (David's decision 2026-08-03) as the remote for `main`, feature branches/PRs, and the `screenshots` branch.

## Verification

- `npx emdash dev` boots clean: migrations run, seed loads without validation errors, types regenerate (`emdash-env.d.ts` includes `insights`).
- Every route returns 200 and renders the correct blueprint copy (spot-check headlines per page).
- View-source checks: unique `<title>`/description per page, JSON-LD present and valid (Person/ProfessionalService on all pages; Service, FAQPage, Article where specified), robots.txt and sitemap reachable.
- Insights listing renders a sensible empty state; creating a draft post in the admin and publishing it renders at `/insights/<slug>` with Article JSON-LD and breadcrumbs.
- Contact form submits successfully with the new fields; HubSpot embed renders when `HUBSPOT_MEETING_URL` is set and degrades gracefully when unset.
- Screenshots captured and pushed to the `screenshots` branch.
- Production build (`astro build`) passes.

## Launch checklist (manual, post-implementation — for David)

- Confirm domain + canonical URL (assumed `daviddripps.com`).
- Supply HubSpot meeting URL (set `HUBSPOT_MEETING_URL` in `src/config.ts`).
- Commission professional portrait + social sharing image; replace OG default.
- Verify biographical/company claims as rendered.
- Legal review of Privacy and Terms drafts; analytics consent + accessibility review.
- Configure Search Console, Bing Webmaster Tools, analytics, conversion events.
- Write the first three flagship essays before public launch.
- Add Turnstile or rate limiting to the public contact-form submit route before go-live (unauthenticated endpoint).
- Publish a real contact email (privacy policy data-requests) or keep the form-only wording.
- `pnpm add -D @types/react` + tsconfig paths mapping for `@emdash-cms/admin` so `astro check` can gate cleanly.
