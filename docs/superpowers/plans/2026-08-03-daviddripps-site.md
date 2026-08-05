# daviddripps.com Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild this EmDash SaaS template into David Dripps's AI-first consulting site (two practices: AI Transformation, AI Visibility/AEO+GEO), per `docs/superpowers/specs/2026-08-03-daviddripps-site-design.md`.

**Architecture:** EmDash CMS on Astro (server-rendered, Cloudflare adapter, D1/R2). Content lives in `seed/seed.json` as Portable Text marketing blocks rendered by a template-local plugin. A second local plugin stores contact-form submissions. Theme is token overrides in `theme.css`. SEO is a code-owned per-route map + JSON-LD graph in the base layout.

**Tech Stack:** Astro 6, EmDash CMS, `@astrojs/cloudflare`, astro-iconset (Phosphor), Playwright (screenshots only, devDependency).

## Global Constraints

Every task implicitly includes these. Copied from the spec and `CLAUDE.md`:

- All content pages are server-rendered (`output: "server"` already set). No `getStaticPaths()` for CMS content.
- Every page that queries content calls `if (Astro.cache?.enabled) Astro.cache.set(cacheHint);` (the `contact.astro` POST-safe try/catch variant where the route handles POST).
- `entry.id` is the slug (URLs). `entry.data.id` is the database ULID (for `getEntryTerms` etc.).
- Taxonomy name in queries is exactly `"track"` (matches seed `"name"`).
- Image fields are objects, never strings.
- Visual changes ONLY via `src/styles/theme.css` overrides and `astro.config.mjs` fonts. Never edit `src/styles/tokens.css` or restyle inside `Base.astro`'s token definitions (adding/removing markup in Base.astro is fine).
- All page copy comes from `docs/blueprint.md` **verbatim** where the blueprint provides production copy. FAQ answers and short connective copy are drafted in this plan (already voice-checked) — use them as written, do not improvise new marketing copy. Never write stock SaaS copy.
- No fabricated testimonials, metrics, logos, or article cards.
- The CTA gradient appears once per page (the `marketing.cta` band + the small header button). Do not add gradients to other elements.
- Canonical base URL: `https://daviddripps.com` (constant `SITE_URL`).
- Feature-block icons only from: `zap, shield, users, chart, code, globe, heart, star, check, lock, clock, cloud`.
- Commit after every task with the message given in the task. All implementation commits go on branch `build/daviddripps-site`.
- There is no unit-test framework in this template. The test cycle per task is: boot/HTTP verification (`npx emdash dev` + `curl`) and, where stated, `npx astro build`. Run the checks exactly as written.
- Dev server: `npx emdash dev` (listens on `http://localhost:4321`). It runs migrations, applies the seed (only when the local DB is empty), and regenerates `emdash-env.d.ts`. Local DB state lives in `.wrangler/` — deleting that directory resets the local database so a changed seed re-applies. `.wrangler/` must be in `.gitignore` (it is).
- The dev server keeps running between checks. Start it in the background, wait for "ready"/port 4321 to respond, and kill it when the task's verification is done.

---

### Task 1: GitHub remote + build branch

**Files:** none (git only)

**Interfaces:**
- Produces: private GitHub repo `daviddripps-com` as `origin`; branch `build/daviddripps-site` — ALL later tasks commit to this branch.

- [ ] **Step 1: Create the private repo and push main**

```bash
cd /Users/david/Desktop/DavidDripps/daviddripps-com
gh repo create daviddripps-com --private --source=. --push
```

Expected: repo created under the authenticated account, `origin` remote added, `main` pushed. If `gh` is not authenticated, run `gh auth status` and report the failure — do not try interactive login (note it for David instead and continue with local-only git).

- [ ] **Step 2: Create the build branch**

```bash
git checkout -b build/daviddripps-site
git push -u origin build/daviddripps-site
```

- [ ] **Step 3: Verify**

```bash
git branch --show-current   # build/daviddripps-site
git remote -v               # origin github.com/<user>/daviddripps-com
```

---

### Task 2: Extend the marketing-blocks plugin (eyebrow, anchor, phases, cta) + renderers

**Files:**
- Modify: `src/plugins/marketing-blocks/index.ts`
- Modify: `src/components/blocks/Hero.astro`
- Modify: `src/components/blocks/Features.astro`
- Create: `src/components/blocks/Phases.astro`
- Create: `src/components/blocks/Cta.astro`
- Modify: `src/components/blocks/index.ts`
- Modify: `src/components/MarketingBlocks.astro`

**Interfaces:**
- Produces block types consumed by the seed (Task 3):
  - `marketing.hero` gains optional `eyebrow: string`
  - `marketing.features` gains optional `anchor: string` (rendered as the section's `id` attribute)
  - `marketing.phases`: `{ headline?: string; subheadline?: string; phases: Array<{ label: string; title: string; duration?: string; items: string }> }` — `items` is newline-separated
  - `marketing.cta`: `{ headline: string; body?: string; ctaLabel: string; ctaUrl: string }`

- [ ] **Step 1: Add fields/blocks to the plugin definition**

In `src/plugins/marketing-blocks/index.ts`:

a) In the `marketing.hero` block's `fields`, insert as the FIRST field:

```ts
{ type: "text_input", action_id: "eyebrow", label: "Eyebrow (small line above headline)" },
```

b) In the `marketing.features` block's `fields`, insert after `subheadline`:

```ts
{ type: "text_input", action_id: "anchor", label: "Anchor ID (for #links)" },
```

c) Append two new block objects to `portableTextBlocks` (after `marketing.faq`):

```ts
{
	type: "marketing.phases",
	label: "Phases",
	category: "Sections",
	description: "Numbered program phases with deliverables",
	fields: [
		{ type: "text_input", action_id: "headline", label: "Headline" },
		{
			type: "text_input",
			action_id: "subheadline",
			label: "Subheadline",
			multiline: true,
		},
		{
			type: "repeater",
			action_id: "phases",
			label: "Phases",
			item_label: "Phase",
			min_items: 1,
			max_items: 6,
			fields: [
				{ type: "text_input", action_id: "label", label: "Label", placeholder: "Phase 1" },
				{ type: "text_input", action_id: "title", label: "Title" },
				{
					type: "text_input",
					action_id: "duration",
					label: "Duration or subtitle",
					placeholder: "About 60 days",
				},
				{
					type: "text_input",
					action_id: "items",
					label: "Deliverables (one per line)",
					multiline: true,
				},
			],
		},
	],
},

{
	type: "marketing.cta",
	label: "CTA band",
	category: "Sections",
	description: "Full-width closing call-to-action band",
	fields: [
		{ type: "text_input", action_id: "headline", label: "Headline" },
		{ type: "text_input", action_id: "body", label: "Body", multiline: true },
		{ type: "text_input", action_id: "ctaLabel", label: "CTA label" },
		{ type: "text_input", action_id: "ctaUrl", label: "CTA URL" },
	],
},
```

- [ ] **Step 2: Render eyebrow in Hero.astro**

Add `eyebrow?: string;` to the `node` Props interface and destructure it. Insert directly above `<h1 class="hero-headline">`:

```astro
{eyebrow && <p class="hero-eyebrow">{eyebrow}</p>}
```

Add to the component `<style>`:

```css
.hero-eyebrow {
	font-family: var(--font-body);
	font-size: var(--font-size-sm);
	font-weight: 600;
	letter-spacing: 0.08em;
	text-transform: uppercase;
	color: var(--color-brand);
}
```

- [ ] **Step 3: Render anchor in Features.astro**

Read `Features.astro` first. Add `anchor?: string;` to its `node` Props interface and put `id={node.anchor || undefined}` on the outermost `<section>` element.

- [ ] **Step 4: Create Phases.astro**

```astro
---
interface Props {
	node: {
		headline?: string;
		subheadline?: string;
		phases?: Array<{
			label?: string;
			title?: string;
			duration?: string;
			items?: string;
		}>;
	};
}

const { node } = Astro.props;
const phases = (node.phases ?? []).map((p) => ({
	...p,
	list: (p.items ?? "")
		.split("\n")
		.map((s) => s.trim())
		.filter(Boolean),
}));
---

<section class="phases section">
	<div class="container">
		{
			(node.headline || node.subheadline) && (
				<div class="section-header">
					{node.headline && <h2 class="section-headline">{node.headline}</h2>}
					{node.subheadline && <p class="section-subheadline">{node.subheadline}</p>}
				</div>
			)
		}
		<ol class="phase-list">
			{
				phases.map((phase) => (
					<li class="phase">
						<div class="phase-marker" aria-hidden="true" />
						<div class="phase-body">
							<div class="phase-meta">
								{phase.label && <span class="phase-label">{phase.label}</span>}
								{phase.duration && <span class="phase-duration">{phase.duration}</span>}
							</div>
							{phase.title && <h3 class="phase-title">{phase.title}</h3>}
							{phase.list.length > 0 && (
								<ul class="phase-items">
									{phase.list.map((item) => (
										<li>{item}</li>
									))}
								</ul>
							)}
						</div>
					</li>
				))
			}
		</ol>
	</div>
</section>

<style>
	.phase-list {
		list-style: none;
		max-width: var(--max-width);
		margin: 0 auto;
		display: flex;
		flex-direction: column;
	}

	.phase {
		position: relative;
		display: flex;
		gap: var(--spacing-lg);
		padding-bottom: var(--spacing-2xl);
	}

	.phase:last-child {
		padding-bottom: 0;
	}

	/* vertical connector */
	.phase:not(:last-child)::before {
		content: "";
		position: absolute;
		left: 7px;
		top: 20px;
		bottom: 0;
		width: 2px;
		background: var(--color-border);
	}

	.phase-marker {
		flex-shrink: 0;
		width: 16px;
		height: 16px;
		margin-top: 4px;
		border-radius: var(--radius-full);
		background: var(--color-brand);
		border: 3px solid var(--color-bg);
		box-shadow: 0 0 0 2px var(--color-brand);
	}

	.phase-meta {
		display: flex;
		align-items: baseline;
		gap: var(--spacing-md);
		margin-bottom: var(--spacing-xs);
	}

	.phase-label {
		font-size: var(--font-size-sm);
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--color-brand);
	}

	.phase-duration {
		font-size: var(--font-size-sm);
		color: var(--color-muted);
	}

	.phase-title {
		font-size: var(--font-size-xl);
		margin-bottom: var(--spacing-md);
	}

	.phase-items {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: var(--spacing-sm);
	}

	.phase-items li {
		position: relative;
		padding-left: var(--spacing-lg);
		color: var(--color-muted);
		line-height: var(--leading-relaxed);
	}

	.phase-items li::before {
		content: "";
		position: absolute;
		left: 0;
		top: 0.6em;
		width: 8px;
		height: 2px;
		background: var(--color-accent);
	}
</style>
```

- [ ] **Step 5: Create Cta.astro**

The one gradient-heavy element per page:

```astro
---
interface Props {
	node: {
		headline?: string;
		body?: string;
		ctaLabel?: string;
		ctaUrl?: string;
	};
}

const { node } = Astro.props;
---

<section class="cta-band">
	<div class="cta-inner">
		{node.headline && <h2 class="cta-headline">{node.headline}</h2>}
		{node.body && <p class="cta-body">{node.body}</p>}
		{
			node.ctaLabel && node.ctaUrl && (
				<a href={node.ctaUrl} class="btn btn-lg cta-btn">
					{node.ctaLabel}
				</a>
			)
		}
	</div>
</section>

<style>
	.cta-band {
		background: var(--gradient-brand-strong);
		color: var(--color-on-brand);
		padding: var(--spacing-4xl) var(--spacing-lg);
		text-align: center;
	}

	.cta-inner {
		max-width: var(--max-width);
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-lg);
	}

	.cta-headline {
		color: var(--color-on-brand);
		font-size: var(--font-size-3xl);
		font-weight: var(--font-weight-display);
	}

	.cta-body {
		font-size: var(--font-size-lg);
		max-width: 560px;
		opacity: 0.9;
	}

	.cta-btn {
		background: var(--color-bg);
		color: var(--color-text);
		border: none;
	}

	.cta-btn:hover {
		box-shadow: var(--shadow-lg);
	}
</style>
```

- [ ] **Step 6: Register the renderers**

`src/components/blocks/index.ts` — add:

```ts
export { default as Phases } from "./Phases.astro";
export { default as Cta } from "./Cta.astro";
```

`src/components/MarketingBlocks.astro` — import `Phases` and `Cta` from `./blocks/` and add to `marketingTypes`:

```ts
"marketing.phases": Phases,
"marketing.cta": Cta,
```

- [ ] **Step 7: Verify dev boots with the extended plugin**

```bash
rm -rf .wrangler
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
curl -s -o /dev/null -w "%{http_code}" http://localhost:4321/
```

Expected: `200`. Check `/tmp/emdash-dev.log` for plugin/type errors. Kill the dev server afterwards (`pkill -f "emdash dev" || pkill -f astro`).

- [ ] **Step 8: Commit**

```bash
git add src/plugins/marketing-blocks/index.ts src/components/blocks/ src/components/MarketingBlocks.astro
git commit -m "feat: add phases + cta blocks, hero eyebrow, features anchor"
```

---

### Task 3: Rewrite the seed (schema, menus, all page content)

**Files:**
- Modify: `seed/seed.json` (full rewrite)

**Interfaces:**
- Consumes: block types from Task 2.
- Produces: collections `pages` (7 entries) and `insights` (empty), taxonomy `track` (terms `essays`, `field-notes`), menus `primary`, `footer_product`, `footer_company`, `footer_support`, settings title/tagline. Page slugs: `home`, `ai-transformation`, `ai-visibility`, `approach`, `about`, `contact`, `privacy`, `terms` — consumed by Tasks 4–8.

- [ ] **Step 1: Replace seed/seed.json entirely with the following**

Copy is from `docs/blueprint.md` (verbatim where the blueprint provides it; FAQ answers and CTA bands as drafted here). Write this exact JSON:

```json
{
	"$schema": "https://emdashcms.com/seed.schema.json",
	"version": "1",
	"meta": {
		"name": "David Dripps — AI-First Consulting",
		"description": "Personal authority site: AI Transformation and AI Visibility (AEO + GEO)",
		"author": "David Dripps"
	},
	"settings": {
		"title": "David Dripps",
		"tagline": "Helping companies operate, compete, and get found in an AI-first world."
	},
	"collections": [
		{
			"slug": "pages",
			"label": "Pages",
			"labelSingular": "Page",
			"supports": ["drafts", "revisions", "seo"],
			"fields": [
				{ "slug": "title", "label": "Title", "type": "string", "required": true },
				{ "slug": "content", "label": "Content", "type": "portableText" }
			]
		},
		{
			"slug": "insights",
			"label": "Insights",
			"labelSingular": "Insight",
			"supports": ["drafts", "revisions", "seo", "search"],
			"fields": [
				{ "slug": "title", "label": "Title", "type": "string", "required": true, "searchable": true },
				{ "slug": "excerpt", "label": "Excerpt", "type": "text", "searchable": true },
				{ "slug": "content", "label": "Content", "type": "portableText", "searchable": true },
				{ "slug": "featured_image", "label": "Featured Image", "type": "image" }
			]
		}
	],
	"taxonomies": [
		{
			"name": "track",
			"label": "Tracks",
			"labelSingular": "Track",
			"hierarchical": false,
			"collections": ["insights"],
			"terms": [
				{ "slug": "essays", "label": "Essays" },
				{ "slug": "field-notes", "label": "Field Notes" }
			]
		}
	],
	"menus": [
		{
			"name": "primary",
			"label": "Primary Navigation",
			"items": [
				{ "type": "custom", "label": "Home", "url": "/" },
				{ "type": "custom", "label": "AI Transformation", "url": "/ai-transformation" },
				{ "type": "custom", "label": "AI Visibility", "url": "/ai-visibility" },
				{ "type": "custom", "label": "Approach", "url": "/approach" },
				{ "type": "custom", "label": "Insights", "url": "/insights" },
				{ "type": "custom", "label": "About", "url": "/about" }
			]
		},
		{
			"name": "footer_product",
			"label": "Footer: Services",
			"items": [
				{ "type": "custom", "label": "AI Transformation", "url": "/ai-transformation" },
				{ "type": "custom", "label": "AI Visibility — AEO + GEO", "url": "/ai-visibility" },
				{ "type": "custom", "label": "Approach", "url": "/approach" }
			]
		},
		{
			"name": "footer_company",
			"label": "Footer: Company",
			"items": [
				{ "type": "custom", "label": "About", "url": "/about" },
				{ "type": "custom", "label": "Insights", "url": "/insights" },
				{ "type": "custom", "label": "Contact", "url": "/contact" }
			]
		},
		{
			"name": "footer_support",
			"label": "Footer: Legal",
			"items": [
				{ "type": "custom", "label": "Privacy Policy", "url": "/privacy" },
				{ "type": "custom", "label": "Terms", "url": "/terms" }
			]
		}
	],
	"content": {
		"pages": [
			{
				"id": "home",
				"slug": "home",
				"status": "published",
				"data": {
					"title": "Home",
					"content": [
						{
							"_type": "marketing.hero",
							"_key": "hero",
							"eyebrow": "AI transformation + AI visibility",
							"headline": "Your company needs two AI strategies.",
							"subheadline": "One changes how your business works. The other changes how customers find and understand it. I help companies do both—without the hype.",
							"primaryCtaLabel": "Book a conversation",
							"primaryCtaUrl": "/contact",
							"secondaryCtaLabel": "See the two strategies",
							"secondaryCtaUrl": "#two-strategies"
						},
						{
							"_type": "marketing.features",
							"_key": "two-strategies",
							"anchor": "two-strategies",
							"headline": "The two strategies",
							"features": [
								{
									"icon": "users",
									"title": "Operate better with AI",
									"description": "Turn AI from a collection of tools into a practical operating capability. Start with people, prove value in real workflows, build the infrastructure, and train the organization to keep improving without permanent dependence on consultants."
								},
								{
									"icon": "globe",
									"title": "Get found and represented by AI",
									"description": "Make sure search engines and generative systems can discover, understand, trust, and cite your business. AEO creates the foundation. GEO expands your presence, trust, and authority across the broader information ecosystem."
								}
							]
						},
						{
							"_type": "marketing.features",
							"_key": "point-of-view",
							"headline": "AI is a huge platform shift. It is not magic, and it is not the end of work.",
							"features": [
								{
									"icon": "users",
									"title": "Jobs will change",
									"description": "Some roles will disappear. More will be redesigned, and entirely new categories of work will emerge—just as they did with computers, the internet, and mobile."
								},
								{
									"icon": "zap",
									"title": "The mystery will fade",
									"description": "As people understand the technology, AI will feel less intimidating and more like infrastructure: enormously important, increasingly ordinary."
								},
								{
									"icon": "check",
									"title": "Adoption is the real work",
									"description": "Buying tools is easy. Helping people trust them, use them well, and redesign the organization around them is where value is created."
								}
							]
						},
						{
							"_type": "block",
							"_key": "cred-1",
							"style": "normal",
							"children": [
								{
									"_type": "span",
									"text": "I spent nine years at Meta working on core technologies that power the internet. I have built and applied machine learning systems for more than a decade. And I own a seven-figure digital marketing agency with a 27-year operating history."
								}
							]
						},
						{
							"_type": "block",
							"_key": "cred-2",
							"style": "normal",
							"children": [
								{
									"_type": "span",
									"text": "That combination matters. AI transformation cannot be separated from people, process, software, economics, and adoption. AI visibility cannot be separated from technical SEO, content, authority, reputation, and the way information moves across the web."
								}
							]
						},
						{
							"_type": "marketing.faq",
							"_key": "faq",
							"headline": "Questions worth asking",
							"items": [
								{
									"question": "What is the difference between AEO and GEO?",
									"answer": "AEO—answer engine optimization—is the technical and content foundation: making sure AI systems can access your site, understand what you do, and find answer-ready pages that match real customer questions. GEO—generative engine optimization—is the larger system built on that foundation: presence, trust, and authority across the broader information ecosystem, so generative systems understand why they should recommend you, not just that you exist."
								},
								{
									"question": "What does an AI transformation consultant do?",
									"answer": "I help companies turn AI from a collection of tools into a practical operating capability: building workforce confidence, implementing real workflows with a champion cohort, creating executive dashboards for cost and productivity, and training internal owners so the capability keeps improving after the consultants leave."
								},
								{
									"question": "Why do AI transformation programs fail?",
									"answer": "Because they start with tools instead of people. You cannot mandate curiosity, trust, or meaningful adoption from the executive floor. Programs that skip firsthand evidence—real problems solved by trusted peers—produce shelfware and quiet resistance instead of adoption."
								},
								{
									"question": "How do companies get found in ChatGPT?",
									"answer": "Start by allowing OAI-SearchBot so ChatGPT search can crawl your site, then make the site technically accessible and answer-ready. Beyond your own site, generative systems weigh what the rest of the web says: consistent entity information, authoritative profiles, reviews, and credible third-party references. Inclusion can never be guaranteed—but discoverability, clarity, and authority can be built deliberately."
								}
							]
						},
						{
							"_type": "marketing.cta",
							"_key": "cta",
							"headline": "Book a conversation.",
							"body": "A 30-minute fit and framing call. No long assessment between you and the calendar—direct access is part of the offer.",
							"ctaLabel": "Book a conversation",
							"ctaUrl": "/contact"
						}
					]
				}
			},
			{
				"id": "ai-transformation",
				"slug": "ai-transformation",
				"status": "published",
				"data": {
					"title": "AI Transformation",
					"content": [
						{
							"_type": "marketing.hero",
							"_key": "hero",
							"eyebrow": "AI Transformation",
							"headline": "AI transformation fails when people do not trust the transformation.",
							"subheadline": "The tools matter. Adoption matters more. I help companies build confidence, prove value in real work, and create an internal capability that keeps improving after the consultants leave.",
							"primaryCtaLabel": "Book a conversation",
							"primaryCtaUrl": "/contact",
							"centered": true
						},
						{
							"_type": "block",
							"_key": "idea-h",
							"style": "h2",
							"children": [{ "_type": "span", "text": "Start with people. Then build the system around them." }]
						},
						{
							"_type": "block",
							"_key": "idea-p",
							"style": "normal",
							"children": [
								{
									"_type": "span",
									"text": "You cannot mandate curiosity, trust, or meaningful adoption from the executive floor. The first phase replaces suspicion with firsthand evidence, using a representative champion cohort that solves real problems and becomes a trusted peer network."
								}
							]
						},
						{
							"_type": "block",
							"_key": "promise",
							"style": "blockquote",
							"children": [
								{
									"_type": "span",
									"text": "The goal is not to make your company dependent on an outside AI team. The goal is to teach your people how to run the playbook themselves."
								}
							]
						},
						{
							"_type": "marketing.phases",
							"_key": "phases",
							"headline": "The program",
							"phases": [
								{
									"label": "Phase 1",
									"title": "Mobilize the people",
									"duration": "About 60 days",
									"items": "Workforce readiness and confidence baseline\nInternal champion cohort across one or two organizations\nOne or two fully implemented workflows\nRapid frontline and manager feedback\nInitial value and adoption measurement"
								},
								{
									"label": "Phase 2",
									"title": "Operationalize and scale",
									"duration": "About 60 days",
									"items": "Repeatable rollout playbook\nWorkflows embedded in existing systems\nExecutive dashboards for cost, productivity, adoption, and optimization\nEngineering discipline for expensive, high-use workflows\nTraining for internal technical and program owners"
								},
								{
									"label": "Phase 3",
									"title": "Enable governed self-service",
									"duration": "About 90 days",
									"items": "Reusable application and workflow framework\nSecurity, privacy, permissions, and human-review standards\nSelf-service creation for frontline employees\nTechnical visibility without a ticket for every idea\nOngoing cost, usage, performance, and risk monitoring"
								}
							]
						},
						{
							"_type": "marketing.features",
							"_key": "dashboards",
							"headline": "Executive dashboards",
							"features": [
								{
									"icon": "chart",
									"title": "Cost",
									"description": "Usage and model expense in context—not simply who spends the most."
								},
								{
									"icon": "clock",
									"title": "Productivity",
									"description": "Time returned, throughput, cycle time, quality, capacity, and cost-to-serve."
								},
								{
									"icon": "zap",
									"title": "Optimization",
									"description": "Opportunities to replace expensive model usage with conventional software, routing, caching, or smaller models."
								}
							]
						},
						{
							"_type": "marketing.faq",
							"_key": "faq",
							"headline": "Common questions",
							"items": [
								{
									"question": "What does an AI transformation consultant do?",
									"answer": "I help companies turn AI from a collection of tools into a practical operating capability: building workforce confidence, implementing real workflows with a champion cohort, creating executive dashboards for cost and productivity, and training internal owners so the capability keeps improving after the consultants leave."
								},
								{
									"question": "Why do AI transformation programs fail?",
									"answer": "Because they start with tools instead of people. You cannot mandate curiosity, trust, or meaningful adoption from the executive floor. Programs that skip firsthand evidence—real problems solved by trusted peers—produce shelfware and quiet resistance instead of adoption."
								},
								{
									"question": "How long does AI transformation take?",
									"answer": "The core program runs about seven months across three phases: roughly 60 days to mobilize the people, 60 days to operationalize and scale, and 90 days to enable governed self-service. The pace depends on organizational readiness more than on the technology."
								},
								{
									"question": "How should a company measure AI productivity and cost?",
									"answer": "Three dashboards. Cost: usage and model expense in context—not simply who spends the most. Productivity: time returned, throughput, cycle time, quality, capacity, and cost-to-serve. Optimization: opportunities to replace expensive model usage with conventional software, routing, caching, or smaller models."
								}
							]
						},
						{
							"_type": "marketing.cta",
							"_key": "cta",
							"headline": "Talk through your transformation.",
							"body": "A 30-minute fit and framing call about how your company works today—and where adoption is actually stuck.",
							"ctaLabel": "Book a conversation",
							"ctaUrl": "/contact"
						}
					]
				}
			},
			{
				"id": "ai-visibility",
				"slug": "ai-visibility",
				"status": "published",
				"data": {
					"title": "AI Visibility — AEO + GEO",
					"content": [
						{
							"_type": "marketing.hero",
							"_key": "hero",
							"eyebrow": "AI Visibility — AEO + GEO",
							"headline": "SEO helps people find you. GEO helps AI understand why it should recommend you.",
							"subheadline": "AEO is the foundation. GEO is the larger system: making your company discoverable, understandable, trustworthy, and authoritative wherever AI systems look for answers.",
							"primaryCtaLabel": "Book a conversation",
							"primaryCtaUrl": "/contact",
							"centered": true
						},
						{
							"_type": "marketing.phases",
							"_key": "phases",
							"headline": "Presence. Trust. Authority.",
							"phases": [
								{
									"label": "Phase 1",
									"title": "Presence",
									"duration": "Can AI access and understand the company?",
									"items": "Technical SEO and AI-crawler accessibility\nIndexation, rendering, architecture, internal linking, and page experience\nClear organization, service, product, location, and expert information\nStructured data that matches visible content\nAnswer-ready pages based on real customer questions\nMonthly technical audits and change tracking"
								},
								{
									"label": "Phase 2",
									"title": "Trust",
									"duration": "Is the rest of the web telling a consistent, credible story?",
									"items": "Entity consistency and reputation hygiene\nAuthoritative profiles and industry sources\nReviews and customer evidence\nRelevant community participation and third-party references\nContent distribution beyond the company website\nMonitoring for incorrect or inconsistent representation"
								},
								{
									"label": "Phase 3",
									"title": "Authority",
									"duration": "Why should AI cite this company instead of a competitor?",
									"items": "Executive and subject-matter-expert positioning\nOriginal research, data, analysis, and points of view\nInterview-led thought leadership\nDigital PR and reputable contributed content\nExpert author pages and durable topic ownership\nVisibility measurement across target questions and buying journeys"
								}
							]
						},
						{
							"_type": "marketing.features",
							"_key": "measurement",
							"headline": "Measurement",
							"features": [
								{
									"icon": "code",
									"title": "Technical readiness",
									"description": "Monthly crawl, indexation, architecture, structured-data, and content-quality audits."
								},
								{
									"icon": "globe",
									"title": "Platform visibility",
									"description": "Generative-search impressions, citations, referenced pages, and referral traffic where the platforms make those metrics available."
								},
								{
									"icon": "chart",
									"title": "Answer share",
									"description": "A repeatable benchmark of whether the company appears for priority questions, how it is described, and which sources are cited."
								}
							]
						},
						{
							"_type": "marketing.pricing",
							"_key": "investment",
							"headline": "Starting investment",
							"plans": [
								{
									"name": "AEO foundation",
									"price": "From $2,000",
									"period": "/month",
									"description": "The technical and content foundation. Scope varies by site size, market competition, implementation requirements, and available internal resources.",
									"features": "Technical SEO and AI-crawler accessibility\nStructured data that matches visible content\nAnswer-ready pages based on real customer questions\nMonthly technical audits and change tracking",
									"ctaLabel": "Book a conversation",
									"ctaUrl": "/contact"
								},
								{
									"name": "Full GEO program",
									"price": "Typically from $5,000",
									"period": "/month",
									"description": "The larger system: presence, trust, and authority across the information ecosystem. Scope varies by site size, market competition, implementation requirements, and available internal resources.",
									"features": "Everything in the AEO foundation\nEntity consistency and reputation hygiene\nExecutive and subject-matter-expert positioning\nOriginal research and interview-led thought leadership\nVisibility measurement across target questions and buying journeys",
									"ctaLabel": "Book a conversation",
									"ctaUrl": "/contact",
									"highlighted": true
								}
							]
						},
						{
							"_type": "marketing.faq",
							"_key": "faq",
							"headline": "Common questions",
							"items": [
								{
									"question": "What is the difference between AEO and GEO?",
									"answer": "AEO—answer engine optimization—is the technical and content foundation: making sure AI systems can access your site, understand what you do, and find answer-ready pages that match real customer questions. GEO—generative engine optimization—is the larger system built on that foundation: presence, trust, and authority across the broader information ecosystem, so generative systems understand why they should recommend you, not just that you exist."
								},
								{
									"question": "How do companies get found in ChatGPT?",
									"answer": "Start by allowing OAI-SearchBot so ChatGPT search can crawl your site, then make the site technically accessible and answer-ready. Beyond your own site, generative systems weigh what the rest of the web says: consistent entity information, authoritative profiles, reviews, and credible third-party references. Inclusion can never be guaranteed—but discoverability, clarity, and authority can be built deliberately."
								},
								{
									"question": "Can GEO guarantee AI citations or recommendations?",
									"answer": "No—and you should be skeptical of anyone who says otherwise. Models, search systems, and platform reporting change constantly. What GEO can do is systematically improve the inputs those systems rely on: technical accessibility, consistent entity information, credible third-party evidence, and genuine authority. I measure answer share across your priority questions so progress is visible, but placement is never guaranteed."
								}
							]
						},
						{
							"_type": "marketing.cta",
							"_key": "cta",
							"headline": "Find out how AI sees your company.",
							"body": "A 30-minute fit and framing call. We will look at where you stand and whether this is worth doing.",
							"ctaLabel": "Book a conversation",
							"ctaUrl": "/contact"
						}
					]
				}
			},
			{
				"id": "approach",
				"slug": "approach",
				"status": "published",
				"data": {
					"title": "Approach",
					"content": [
						{
							"_type": "marketing.hero",
							"_key": "hero",
							"eyebrow": "Approach",
							"headline": "Clear thinking first. Evidence second. Scale third.",
							"subheadline": "Six principles that decide what I recommend—and what I refuse to.",
							"centered": true
						},
						{
							"_type": "marketing.features",
							"_key": "principles",
							"features": [
								{
									"icon": "lock",
									"title": "Do not start with the tool",
									"description": "Start with the business outcome, people, current process, economics, and constraints."
								},
								{
									"icon": "check",
									"title": "Solve something real",
									"description": "Early work should produce evidence through a solved workflow, measurable baseline, or decision-ready roadmap."
								},
								{
									"icon": "users",
									"title": "Transfer ownership",
									"description": "The client should become more capable during the engagement."
								},
								{
									"icon": "chart",
									"title": "Measure the system",
									"description": "Track cost, adoption, productivity, visibility, quality, and risk."
								},
								{
									"icon": "code",
									"title": "Use the boring solution when it wins",
									"description": "AI is not automatically better than conventional software, a process change, or clear content."
								},
								{
									"icon": "shield",
									"title": "Be honest about uncertainty",
									"description": "Models, search systems, and platform reporting change; recommendations must evolve with evidence."
								}
							]
						},
						{
							"_type": "block",
							"_key": "signature",
							"style": "blockquote",
							"children": [
								{ "_type": "span", "text": "I will not recommend an AI program simply because you asked for one." }
							]
						},
						{
							"_type": "marketing.cta",
							"_key": "cta",
							"headline": "Sound like the right approach?",
							"body": "A 30-minute fit and framing call. If the boring solution wins, I will tell you.",
							"ctaLabel": "Book a conversation",
							"ctaUrl": "/contact"
						}
					]
				}
			},
			{
				"id": "about",
				"slug": "about",
				"status": "published",
				"data": {
					"title": "About",
					"content": [
						{
							"_type": "block",
							"_key": "h1",
							"style": "h1",
							"children": [
								{ "_type": "span", "text": "I help business leaders make sensible decisions about consequential technology." }
							]
						},
						{
							"_type": "block",
							"_key": "bio-1",
							"style": "normal",
							"children": [
								{
									"_type": "span",
									"text": "I spent nine years at Meta working on core technologies that power the internet. I have built and applied machine learning systems for more than a decade—well before the current LLM cycle made AI a board-level topic. I also own a seven-figure digital marketing agency with a 27-year operating history."
								}
							]
						},
						{
							"_type": "block",
							"_key": "bio-2",
							"style": "normal",
							"children": [
								{
									"_type": "span",
									"text": "Today, I advise companies on two connected questions: how they should use AI inside the business, and how they should be found and represented outside it."
								}
							]
						},
						{
							"_type": "block",
							"_key": "role",
							"style": "blockquote",
							"children": [
								{
									"_type": "span",
									"text": "Part strategist, part technical translator, part operator—and allergic to unnecessary theater."
								}
							]
						},
						{
							"_type": "marketing.cta",
							"_key": "cta",
							"headline": "Book a conversation.",
							"body": "A 30-minute fit and framing call. No long assessment between you and the calendar—direct access is part of the offer.",
							"ctaLabel": "Book a conversation",
							"ctaUrl": "/contact"
						}
					]
				}
			},
			{
				"id": "contact",
				"slug": "contact",
				"status": "published",
				"data": {
					"title": "Contact",
					"content": [
						{
							"_type": "marketing.hero",
							"_key": "hero",
							"eyebrow": "Contact",
							"headline": "Book a conversation.",
							"subheadline": "A 30-minute fit and framing call. Tell me what you are trying to do, and I will tell you honestly whether I can help.",
							"centered": true
						}
					]
				}
			},
			{
				"id": "privacy",
				"slug": "privacy",
				"status": "published",
				"data": {
					"title": "Privacy Policy",
					"content": [
						{ "_type": "block", "_key": "h1", "style": "h1", "children": [{ "_type": "span", "text": "Privacy Policy" }] },
						{ "_type": "block", "_key": "note", "style": "blockquote", "children": [{ "_type": "span", "text": "Draft for legal review. This policy has not yet been reviewed by counsel." }] },
						{ "_type": "block", "_key": "p1", "style": "normal", "children": [{ "_type": "span", "text": "This website is operated by David Dripps (\"I\", \"me\"). This policy describes what information the site collects and how it is used." }] },
						{ "_type": "block", "_key": "h2a", "style": "h2", "children": [{ "_type": "span", "text": "Information you provide" }] },
						{ "_type": "block", "_key": "p2", "style": "normal", "children": [{ "_type": "span", "text": "When you submit the contact form or book a call, you provide information such as your name, email address, company, role, and a description of your business problem. I use this information solely to respond to your inquiry and prepare for our conversation. It is not sold, rented, or shared with third parties for their own marketing." }] },
						{ "_type": "block", "_key": "h2b", "style": "h2", "children": [{ "_type": "span", "text": "Information collected automatically" }] },
						{ "_type": "block", "_key": "p3", "style": "normal", "children": [{ "_type": "span", "text": "Standard server logs (IP address, user agent, pages requested) may be retained for security and troubleshooting. If analytics are enabled, aggregate usage statistics are collected to understand which content is useful; no analytics profile is used to identify you personally." }] },
						{ "_type": "block", "_key": "h2c", "style": "h2", "children": [{ "_type": "span", "text": "Cookies" }] },
						{ "_type": "block", "_key": "p4", "style": "normal", "children": [{ "_type": "span", "text": "The site uses a single functional cookie to remember your light/dark theme preference. Embedded scheduling tools (for booking a call) may set their own cookies, governed by their providers' policies." }] },
						{ "_type": "block", "_key": "h2d", "style": "h2", "children": [{ "_type": "span", "text": "Data retention and your rights" }] },
						{ "_type": "block", "_key": "p5", "style": "normal", "children": [{ "_type": "span", "text": "Contact submissions are retained while relevant to an active or prospective engagement. You may request a copy of the information I hold about you, or ask me to delete it, by emailing the address on the contact page." }] },
						{ "_type": "block", "_key": "h2e", "style": "h2", "children": [{ "_type": "span", "text": "Changes" }] },
						{ "_type": "block", "_key": "p6", "style": "normal", "children": [{ "_type": "span", "text": "Material changes to this policy will be posted on this page with an updated effective date." }] }
					]
				}
			},
			{
				"id": "terms",
				"slug": "terms",
				"status": "published",
				"data": {
					"title": "Terms of Use",
					"content": [
						{ "_type": "block", "_key": "h1", "style": "h1", "children": [{ "_type": "span", "text": "Terms of Use" }] },
						{ "_type": "block", "_key": "note", "style": "blockquote", "children": [{ "_type": "span", "text": "Draft for legal review. These terms have not yet been reviewed by counsel." }] },
						{ "_type": "block", "_key": "p1", "style": "normal", "children": [{ "_type": "span", "text": "By using this website you agree to these terms. If you do not agree, do not use the site." }] },
						{ "_type": "block", "_key": "h2a", "style": "h2", "children": [{ "_type": "span", "text": "Content" }] },
						{ "_type": "block", "_key": "p2", "style": "normal", "children": [{ "_type": "span", "text": "The content on this site is provided for general information. It reflects my professional views at the time of writing and is not legal, financial, or investment advice. Technology platforms change quickly; details may become outdated." }] },
						{ "_type": "block", "_key": "h2b", "style": "h2", "children": [{ "_type": "span", "text": "No engagement without agreement" }] },
						{ "_type": "block", "_key": "p3", "style": "normal", "children": [{ "_type": "span", "text": "Reading this site, submitting the contact form, or booking an introductory call does not create a consulting engagement. Engagements begin only under a separately signed agreement." }] },
						{ "_type": "block", "_key": "h2c", "style": "h2", "children": [{ "_type": "span", "text": "Intellectual property" }] },
						{ "_type": "block", "_key": "p4", "style": "normal", "children": [{ "_type": "span", "text": "Site content is © David Dripps unless otherwise noted. You may quote brief excerpts with attribution and a link; wholesale reproduction requires permission." }] },
						{ "_type": "block", "_key": "h2d", "style": "h2", "children": [{ "_type": "span", "text": "Limitation of liability" }] },
						{ "_type": "block", "_key": "p5", "style": "normal", "children": [{ "_type": "span", "text": "The site is provided \"as is\" without warranties of any kind. To the maximum extent permitted by law, I am not liable for damages arising from use of the site or reliance on its content." }] },
						{ "_type": "block", "_key": "h2e", "style": "h2", "children": [{ "_type": "span", "text": "Changes" }] },
						{ "_type": "block", "_key": "p6", "style": "normal", "children": [{ "_type": "span", "text": "These terms may be updated from time to time; the current version is always posted on this page." }] }
					]
				}
			}
		]
	}
}
```

- [ ] **Step 2: Reset local DB and verify the seed applies**

```bash
rm -rf .wrangler
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
curl -s http://localhost:4321/ | grep -o "Your company needs two AI strategies" | head -1
grep -i "seed" /tmp/emdash-dev.log | head -20
```

Expected: headline found; no seed validation errors in the log. If validation fails, the log names the offending field — fix and re-run (delete `.wrangler` again first).

- [ ] **Step 3: Verify generated types include insights**

```bash
grep -c "insights" emdash-env.d.ts
```

Expected: ≥ 1. Kill the dev server.

- [ ] **Step 4: Commit**

```bash
git add seed/seed.json emdash-env.d.ts
git commit -m "feat: seed daviddripps.com schema, menus, and page content"
```

---

### Task 4: Config, SEO map, and structured-data helpers

> Spec deviation, intentional: the spec said "per-entry EmDash SEO fields populated in the seed"; the seed format has no per-entry SEO fields (verified against the seed docs). Launch SEO therefore lives in the code-owned `PAGE_SEO` map (deterministic, version-controlled). `getSeoMeta` is still used on insight articles, where David authors SEO in the admin. Report this in the PR/final summary.

**Files:**
- Create: `src/config.ts`
- Create: `src/lib/structured-data.ts`

**Interfaces:**
- Produces (consumed by Tasks 5–9):
  - `src/config.ts`: `SITE_URL: string`, `HUBSPOT_MEETING_URL: string`, `SOCIAL_PROFILES: { linkedin: string; x: string }`, `PAGE_SEO: Record<string, { title: string; description: string }>` keyed by page slug plus `"insights"` and `"contact"`.
  - `src/lib/structured-data.ts`: `personRef`, `serviceLd(name, description, path)`, `faqLd(content)` (returns object or null), `articleLd(args)`, `breadcrumbLd(items)` — all return plain JSON-LD node objects to be passed to Base's `structuredData` prop (Task 7).

- [ ] **Step 1: Create src/config.ts**

```ts
/** Canonical production origin (no trailing slash). */
export const SITE_URL = "https://daviddripps.com";

/**
 * HubSpot meetings scheduler URL. When empty, the scheduler section on
 * /contact does not render and the form is the primary action.
 * Example: "https://meetings.hubspot.com/david-dripps"
 */
export const HUBSPOT_MEETING_URL = "";

/** Verified public profiles, used for JSON-LD sameAs. */
export const SOCIAL_PROFILES = {
	linkedin: "https://www.linkedin.com/in/ddripps/",
	x: "https://x.com/daviddripps",
};

/**
 * Launch SEO meta per route, from the blueprint keyword map. Keys are
 * page slugs ("home", "ai-transformation", ...) plus the bespoke routes
 * "insights" and "contact".
 */
export const PAGE_SEO: Record<string, { title: string; description: string }> = {
	home: {
		title: "AI Business Consultant — David Dripps",
		description:
			"David Dripps helps companies operate, compete, and get found in an AI-first world: AI transformation inside the business, AEO and GEO visibility outside it.",
	},
	"ai-transformation": {
		title: "AI Transformation Consulting — David Dripps",
		description:
			"AI transformation fails when people do not trust the transformation. A three-phase program that builds adoption, proves value in real workflows, and leaves an internal capability behind.",
	},
	"ai-visibility": {
		title: "AEO & GEO Consulting (AI Visibility) — David Dripps",
		description:
			"SEO helps people find you. GEO helps AI understand why it should recommend you. AEO foundations from $2,000/month; full GEO programs typically from $5,000/month.",
	},
	approach: {
		title: "AI Consulting Approach — David Dripps",
		description:
			"Six principles that decide what I recommend—and what I refuse to. I will not recommend an AI program simply because you asked for one.",
	},
	about: {
		title: "About David Dripps — AI Consultant",
		description:
			"Nine years at Meta, more than a decade building machine learning systems, and a seven-figure digital marketing agency with a 27-year operating history.",
	},
	insights: {
		title: "Insights — AI-First Business Strategy — David Dripps",
		description:
			"Essays on the AI business ecosystem and the shape of work, plus field notes on AEO, GEO, AI search, and platform changes.",
	},
	contact: {
		title: "Book a Conversation — AI Strategy Consultation — David Dripps",
		description:
			"A 30-minute fit and framing call about AI transformation or AI visibility. No long assessment between you and the calendar.",
	},
	privacy: {
		title: "Privacy Policy — David Dripps",
		description: "How this site handles the information you provide and the data it collects.",
	},
	terms: {
		title: "Terms of Use — David Dripps",
		description: "The terms that govern use of daviddripps.com.",
	},
};
```

- [ ] **Step 2: Create src/lib/structured-data.ts**

```ts
import type { PortableTextBlock } from "emdash";
import { SITE_URL } from "../config";

export const PERSON_ID = `${SITE_URL}/#person`;
export const ORG_ID = `${SITE_URL}/#organization`;

/** Reference node pointing at the sitewide Person. */
export const personRef = { "@id": PERSON_ID };

/** Service schema for the two practice pages. */
export function serviceLd(name: string, description: string, path: string) {
	return {
		"@type": "Service",
		"@id": `${SITE_URL}${path}#service`,
		name,
		description,
		url: `${SITE_URL}${path}`,
		serviceType: name,
		provider: personRef,
	};
}

/**
 * Build FAQPage schema from the marketing.faq blocks in a Portable Text
 * document. Returns null when the page has no FAQ block — FAQPage may
 * only appear where FAQ content is visible.
 */
export function faqLd(content: PortableTextBlock[] | undefined | null) {
	const faqBlocks = (content ?? []).filter(
		(block) => (block as { _type?: string })._type === "marketing.faq",
	) as Array<{ items?: Array<{ question?: string; answer?: string }> }>;
	const items = faqBlocks.flatMap((block) => block.items ?? []);
	if (items.length === 0) return null;
	return {
		"@type": "FAQPage",
		mainEntity: items
			.filter((item) => item.question && item.answer)
			.map((item) => ({
				"@type": "Question",
				name: item.question,
				acceptedAnswer: { "@type": "Answer", text: item.answer },
			})),
	};
}

/** Article schema for insight posts. */
export function articleLd(args: {
	title: string;
	description?: string | null;
	path: string;
	datePublished?: string | null;
	dateModified?: string | null;
	image?: string | null;
}) {
	return {
		"@type": "Article",
		"@id": `${SITE_URL}${args.path}#article`,
		headline: args.title,
		...(args.description ? { description: args.description } : {}),
		url: `${SITE_URL}${args.path}`,
		mainEntityOfPage: `${SITE_URL}${args.path}`,
		...(args.datePublished ? { datePublished: args.datePublished } : {}),
		...(args.dateModified ? { dateModified: args.dateModified } : {}),
		...(args.image ? { image: args.image } : {}),
		author: personRef,
		publisher: personRef,
	};
}

/** BreadcrumbList schema. items are in order from root. */
export function breadcrumbLd(items: Array<{ name: string; path: string }>) {
	return {
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: item.name,
			item: `${SITE_URL}${item.path}`,
		})),
	};
}
```

- [ ] **Step 3: Verify it typechecks**

```bash
npx tsc --noEmit -p . 2>/dev/null || npx astro check 2>&1 | tail -5
```

If neither command is configured in this template, skip (the dev-boot check in Task 5 covers compile errors). Do not add new type tooling.

- [ ] **Step 4: Commit**

```bash
git add src/config.ts src/lib/structured-data.ts
git commit -m "feat: site config, SEO map, and JSON-LD helpers"
```

---

### Task 5: Base layout — nav, footer, meta, sitewide JSON-LD

**Files:**
- Modify: `src/layouts/Base.astro`

**Interfaces:**
- Consumes: `SITE_URL`, `SOCIAL_PROFILES` from `src/config.ts`; helpers' node objects.
- Produces: Base props used by every route:
  ```ts
  interface Props {
  	title?: string;        // full <title> text used verbatim when given
  	description?: string;
  	image?: string;
  	structuredData?: object[]; // extra JSON-LD nodes appended to the sitewide @graph
  }
  ```
  NOTE the semantics change: when `title` is provided it is used **as-is** (no `— ${siteTitle}` suffix appended), because PAGE_SEO titles already include the name. When omitted, fall back to `siteTitle`.

- [ ] **Step 1: Update the frontmatter**

In `src/layouts/Base.astro`:

a) Add imports:

```ts
import { SITE_URL, SOCIAL_PROFILES } from "../config";
import { PERSON_ID, ORG_ID } from "../lib/structured-data";
```

b) Add `structuredData` to Props and destructure: `const { title, description, image, structuredData } = Astro.props;`

c) Replace the `fullTitle` line with:

```ts
const fullTitle = title || siteTitle;
```

d) Replace `canonical: Astro.url.href` in `createPublicPageContext` with:

```ts
canonical: `${SITE_URL}${Astro.url.pathname === "/" ? "/" : Astro.url.pathname.replace(/\/$/, "")}`,
```

Store that value in a `const canonical = ...` above the pageCtx call and reuse it.

e) Build the JSON-LD graph after pageCtx:

```ts
const jsonLd = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "Person",
			"@id": PERSON_ID,
			name: "David Dripps",
			url: SITE_URL,
			jobTitle: "AI Consultant",
			description:
				"Advises business leaders on how to use AI inside the company and improve how the company is found and represented outside it.",
			knowsAbout: [
				"AI transformation",
				"Answer engine optimization (AEO)",
				"Generative engine optimization (GEO)",
				"Machine learning",
				"Digital marketing",
			],
			sameAs: [SOCIAL_PROFILES.linkedin, SOCIAL_PROFILES.x].filter(Boolean),
		},
		{
			"@type": "ProfessionalService",
			"@id": ORG_ID,
			name: "David Dripps — AI Consulting",
			url: SITE_URL,
			description: siteDescription,
			founder: { "@id": PERSON_ID },
		},
		...(structuredData ?? []),
	],
};
```

- [ ] **Step 2: Update the head**

Inside `<head>`, after `<title>{fullTitle}</title>` add:

```astro
{description && <meta name="description" content={description} />}
<link rel="canonical" href={canonical} />
<script type="application/ld+json" set:html={JSON.stringify(jsonLd)} />
```

(Leave `<EmDashHead page={pageCtx} />` in place — it contributes OG tags etc. If it also emits a canonical/description and view-source shows duplicates, keep ours and pass `description`/`canonical` only via pageCtx instead — one source of truth; verify in Step 5.)

- [ ] **Step 3: Nav changes**

- Replace the `.nav-actions` signup CTA line `<a href="/signup" class="btn btn-primary nav-cta">Get Started</a>` with `<a href="/contact" class="btn btn-primary nav-cta">Book a conversation</a>`.
- Keep the low-key Admin link.
- The logo stays the settings title text (gradient wordmark now renders in the blue palette after Task 9).

- [ ] **Step 4: Footer changes**

Replace the `footerColumns` headings:

```ts
const footerColumns = [
	{ heading: "Services", menu: footerProduct },
	{ heading: "Company", menu: footerCompany },
	{ heading: "Legal", menu: footerSupport },
].filter((col) => col.menu && col.menu.items.length > 0);
```

- [ ] **Step 5: Verify**

```bash
rm -rf .wrangler
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
curl -s http://localhost:4321/ | grep -c 'application/ld+json'      # expect 1
curl -s http://localhost:4321/ | grep -o 'Book a conversation' | head -2
curl -s http://localhost:4321/ | grep -o '<link rel="canonical" href="https://daviddripps.com/"'
curl -s http://localhost:4321/ | grep -c 'rel="canonical"'          # expect exactly 1 (no duplicate from EmDashHead)
```

All greps non-empty; canonical count exactly 1. Kill the dev server.

- [ ] **Step 6: Commit**

```bash
git add src/layouts/Base.astro
git commit -m "feat: layout nav/footer for consulting site, canonical + sitewide JSON-LD"
```

---

### Task 6: Page routes — index, [slug], remove pricing, 404 copy

**Files:**
- Modify: `src/pages/index.astro`
- Create: `src/pages/[slug].astro`
- Delete: `src/pages/pricing.astro`
- Modify: `src/pages/404.astro`

**Interfaces:**
- Consumes: `PAGE_SEO` (Task 4), `faqLd`, `serviceLd` (Task 4), Base props (Task 5), seed slugs (Task 3).

- [ ] **Step 1: Rewrite src/pages/index.astro frontmatter + Base call**

Keep the existing structure (MarketingBlocks + empty-state fallback); replace frontmatter and `<Base ...>` opening tag with:

```astro
---
import { getEmDashEntry } from "emdash";
import Base from "../layouts/Base.astro";
import MarketingBlocks from "../components/MarketingBlocks.astro";
import { PAGE_SEO } from "../config";
import { faqLd } from "../lib/structured-data";

const { entry: page, cacheHint } = await getEmDashEntry("pages", "home");

if (Astro.cache?.enabled) Astro.cache.set(cacheHint);

const pageContent = page?.data.content;
const seo = PAGE_SEO.home;
const faq = faqLd(pageContent);
---

<Base
	title={seo.title}
	description={seo.description}
	structuredData={faq ? [faq] : []}
>
```

Also update the empty-state copy: heading `Welcome` → `David Dripps`, paragraph `Edit the home page content in the admin to get started.` (keep the admin button).

- [ ] **Step 2: Create src/pages/[slug].astro**

```astro
---
import { getEmDashEntry } from "emdash";
import Base from "../layouts/Base.astro";
import MarketingBlocks from "../components/MarketingBlocks.astro";
import { PAGE_SEO } from "../config";
import { faqLd, serviceLd } from "../lib/structured-data";

const { slug } = Astro.params;

// Slugs with dedicated routes never reach this file (Astro prefers
// static routes), except "home", which must live at "/" only.
if (!slug || slug === "home") {
	return Astro.redirect("/", 301);
}

const { entry: page, error, cacheHint } = await getEmDashEntry("pages", slug);

if (Astro.cache?.enabled) Astro.cache.set(cacheHint);

if (error) {
	return new Response("Server error", { status: 500 });
}

if (!page) {
	return new Response(null, { status: 404 });
}

const seo = PAGE_SEO[slug] ?? { title: page.data.title, description: "" };

const structuredData: object[] = [];
const faq = faqLd(page.data.content);
if (faq) structuredData.push(faq);
if (slug === "ai-transformation") {
	structuredData.push(
		serviceLd("AI transformation consulting", PAGE_SEO["ai-transformation"].description, "/ai-transformation"),
	);
}
if (slug === "ai-visibility") {
	structuredData.push(
		serviceLd("AI visibility consulting (AEO and GEO)", PAGE_SEO["ai-visibility"].description, "/ai-visibility"),
	);
}
---

<Base title={seo.title} description={seo.description} structuredData={structuredData}>
	{page.data.content && <MarketingBlocks value={page.data.content} />}
</Base>
```

Note: a bare 404 Response renders Astro's `404.astro` automatically in Astro 4+ — verify; if the body is blank instead, use `return Astro.rewrite("/404");`.

- [ ] **Step 3: Delete the pricing route**

```bash
git rm src/pages/pricing.astro
```

- [ ] **Step 4: 404 copy**

In `src/pages/404.astro`, change the secondary action label from `Contact us` to `Contact me`. Leave everything else.

- [ ] **Step 5: Verify all page routes**

```bash
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
for p in ai-transformation ai-visibility approach about privacy terms; do
  echo -n "$p: "; curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/$p;
done
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/nope       # 404
curl -s -o /dev/null -w "%{http_code} %{redirect_url}\n" http://localhost:4321/home  # 301 → /
curl -s http://localhost:4321/ai-transformation | grep -o "AI transformation fails when people do not trust the transformation" | head -1
curl -s http://localhost:4321/ai-visibility | grep -o "From \$2,000" | head -1
curl -s http://localhost:4321/approach | grep -o "I will not recommend an AI program simply because you asked for one" | head -1
```

Expected: all 200; /nope 404; /home 301 to /; all greps non-empty. Kill the dev server.

- [ ] **Step 6: Commit**

```bash
git add src/pages/index.astro src/pages/[slug].astro src/pages/404.astro
git commit -m "feat: page routes with per-route SEO and service/FAQ JSON-LD; remove pricing route"
```

---

### Task 7: Insights routes (listing + article)

**Files:**
- Create: `src/pages/insights/index.astro`
- Create: `src/pages/insights/[slug].astro`

**Interfaces:**
- Consumes: `insights` collection + `track` taxonomy (Task 3), `PAGE_SEO.insights`, `articleLd`, `breadcrumbLd`, `getSeoMeta` from `"emdash"`.
- Note: `getEntryTerms("insights", entry.data.id, "track")` — database ULID, not slug. Taxonomy name exactly `"track"`.

- [ ] **Step 1: Create src/pages/insights/index.astro**

```astro
---
import { getEmDashCollection, getEntryTerms } from "emdash";
import Base from "../../layouts/Base.astro";
import { PAGE_SEO } from "../../config";

const { entries, error, cacheHint } = await getEmDashCollection("insights", {
	status: "published",
});

if (Astro.cache?.enabled) Astro.cache.set(cacheHint);

if (error) {
	return new Response("Server error", { status: 500 });
}

const posts = await Promise.all(
	(entries ?? []).map(async (entry) => {
		const terms = await getEntryTerms("insights", entry.data.id, "track");
		return { entry, track: terms[0] ?? null };
	}),
);

const essays = posts.filter((p) => p.track?.slug === "essays");
const fieldNotes = posts.filter((p) => p.track?.slug === "field-notes");
const untracked = posts.filter((p) => !p.track);

const groups = [
	{
		heading: "Essays",
		blurb: "Deep original thought leadership on the AI business ecosystem, the shape of work, adoption, operating models, economics, agents, infrastructure, governance, and executive decision-making.",
		posts: essays,
	},
	{
		heading: "Field Notes",
		blurb: "Short, timely updates on AEO, GEO, AI search, crawler behavior, analytics, and platform announcements.",
		posts: fieldNotes,
	},
];

const seo = PAGE_SEO.insights;
---

<Base title={seo.title} description={seo.description}>
	<section class="insights section">
		<div class="container">
			<header class="insights-header">
				<h1>Insights</h1>
				<p class="insights-intro">
					Deep essays on the AI business ecosystem—and short field notes on AEO, GEO, and AI search.
				</p>
			</header>

			{
				posts.length === 0 ? (
					<div class="insights-empty">
						<p>The first essays are being written.</p>
						<p>
							In the meantime, read about <a href="/approach">the approach</a> or{" "}
							<a href="/contact">book a conversation</a>.
						</p>
					</div>
				) : (
					<div class="insights-groups">
						{groups
							.filter((g) => g.posts.length > 0)
							.map((group) => (
								<section class="insights-group">
									<h2>{group.heading}</h2>
									<p class="group-blurb">{group.blurb}</p>
									<ul class="post-list">
										{group.posts.map(({ entry }) => (
											<li class="post-item">
												<a href={`/insights/${entry.id}`}>
													<h3>{entry.data.title}</h3>
													{entry.data.excerpt && <p>{entry.data.excerpt}</p>}
												</a>
											</li>
										))}
									</ul>
								</section>
							))}
						{untracked.length > 0 && (
							<ul class="post-list">
								{untracked.map(({ entry }) => (
									<li class="post-item">
										<a href={`/insights/${entry.id}`}>
											<h3>{entry.data.title}</h3>
											{entry.data.excerpt && <p>{entry.data.excerpt}</p>}
										</a>
									</li>
								))}
							</ul>
						)}
					</div>
				)
			}
		</div>
	</section>
</Base>

<style>
	.insights-header {
		max-width: var(--max-width);
		margin: 0 auto var(--spacing-3xl);
	}

	.insights-header h1 {
		font-size: var(--font-size-4xl);
		margin-bottom: var(--spacing-md);
	}

	.insights-intro {
		font-size: var(--font-size-lg);
		color: var(--color-muted);
	}

	.insights-empty {
		max-width: var(--max-width);
		margin: 0 auto;
		padding: var(--spacing-2xl);
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-lg);
	}

	.insights-empty p {
		color: var(--color-muted);
	}

	.insights-empty p:first-child {
		font-size: var(--font-size-lg);
		color: var(--color-text);
		margin-bottom: var(--spacing-sm);
	}

	.insights-empty a {
		color: var(--color-brand);
		text-decoration: underline;
		text-underline-offset: 2px;
	}

	.insights-groups {
		max-width: var(--max-width);
		margin: 0 auto;
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3xl);
	}

	.insights-group h2 {
		margin-bottom: var(--spacing-sm);
	}

	.group-blurb {
		color: var(--color-muted);
		margin-bottom: var(--spacing-lg);
	}

	.post-list {
		list-style: none;
		display: flex;
		flex-direction: column;
	}

	.post-item a {
		display: block;
		padding: var(--spacing-lg) 0;
		border-top: 1px solid var(--color-border);
	}

	.post-item h3 {
		font-size: var(--font-size-xl);
		margin-bottom: var(--spacing-xs);
	}

	.post-item p {
		color: var(--color-muted);
	}

	.post-item a:hover h3 {
		color: var(--color-brand);
	}
</style>
```

- [ ] **Step 2: Create src/pages/insights/[slug].astro**

First inspect `emdash-env.d.ts` for the insights entry type — find the publish-date field the query layer exposes (commonly `publishedAt` or `published_at` on `entry.data`; it may also be absent). Use whatever exists; if none exists, omit dates (`datePublished` too).

```astro
---
import { getEmDashEntry, getSeoMeta } from "emdash";
import Base from "../../layouts/Base.astro";
import MarketingBlocks from "../../components/MarketingBlocks.astro";
import { PAGE_SEO, SITE_URL } from "../../config";
import { articleLd, breadcrumbLd } from "../../lib/structured-data";

const { slug } = Astro.params;
const { entry: post, error, cacheHint } = await getEmDashEntry("insights", slug!);

if (Astro.cache?.enabled) Astro.cache.set(cacheHint);

if (error) {
	return new Response("Server error", { status: 500 });
}

if (!post) {
	return new Response(null, { status: 404 });
}

const path = `/insights/${post.id}`;
const seo = getSeoMeta(post, {
	siteTitle: "David Dripps",
	siteUrl: SITE_URL,
	path,
});
const title = seo.title || `${post.data.title} — David Dripps`;
const description = seo.description || post.data.excerpt || PAGE_SEO.insights.description;

// Adjust the field name to whatever emdash-env.d.ts exposes (see task note).
const published = (post.data as { publishedAt?: string | Date }).publishedAt ?? null;
const publishedIso = published ? new Date(published).toISOString() : null;
const publishedDisplay = published
	? new Date(published).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
	: null;

const authorName =
	(post.data as { byline?: { displayName?: string } }).byline?.displayName ?? "David Dripps";

const structuredData = [
	articleLd({
		title: post.data.title,
		description: post.data.excerpt,
		path,
		datePublished: publishedIso,
		image: post.data.featured_image?.src ?? null,
	}),
	breadcrumbLd([
		{ name: "Home", path: "/" },
		{ name: "Insights", path: "/insights" },
		{ name: post.data.title, path },
	]),
];
---

<Base title={title} description={description} structuredData={structuredData}>
	<article class="post section">
		<div class="container post-container">
			<nav class="breadcrumbs" aria-label="Breadcrumb">
				<a href="/">Home</a>
				<span aria-hidden="true">/</span>
				<a href="/insights">Insights</a>
				<span aria-hidden="true">/</span>
				<span aria-current="page">{post.data.title}</span>
			</nav>

			<header class="post-header">
				<h1 {...post.edit.title}>{post.data.title}</h1>
				<p class="post-meta">
					By {authorName}
					{publishedDisplay && <> · <time datetime={publishedIso}>{publishedDisplay}</time></>}
				</p>
			</header>

			{
				post.data.content && (
					<div class="post-body" {...post.edit.content}>
						<MarketingBlocks value={post.data.content} />
					</div>
				)
			}
		</div>
	</article>
</Base>

<style>
	.post-container {
		max-width: var(--max-width);
	}

	.breadcrumbs {
		display: flex;
		gap: var(--spacing-sm);
		font-size: var(--font-size-sm);
		color: var(--color-muted);
		margin-bottom: var(--spacing-2xl);
	}

	.breadcrumbs a {
		color: var(--color-muted);
	}

	.breadcrumbs a:hover {
		color: var(--color-brand);
	}

	.post-header {
		margin-bottom: var(--spacing-2xl);
	}

	.post-header h1 {
		font-size: var(--font-size-4xl);
		margin-bottom: var(--spacing-md);
	}

	.post-meta {
		color: var(--color-muted);
		font-size: var(--font-size-sm);
	}

	.post-body :global(p) {
		margin-bottom: var(--spacing-lg);
		line-height: var(--leading-relaxed);
	}

	.post-body :global(h2) {
		margin: var(--spacing-2xl) 0 var(--spacing-md);
	}

	.post-body :global(h3) {
		margin: var(--spacing-xl) 0 var(--spacing-md);
	}

	.post-body :global(blockquote) {
		border-left: 3px solid var(--color-accent);
		padding-left: var(--spacing-lg);
		margin: var(--spacing-xl) 0;
		font-style: italic;
		color: var(--color-muted);
	}

	.post-body :global(ul),
	.post-body :global(ol) {
		margin: 0 0 var(--spacing-lg) var(--spacing-lg);
	}
</style>
```

- [ ] **Step 3: Verify**

```bash
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
curl -s http://localhost:4321/insights | grep -o "The first essays are being written" | head -1
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/insights/does-not-exist   # 404
```

Kill the dev server. (Publishing a real post is exercised in final verification, Task 11.)

- [ ] **Step 4: Commit**

```bash
git add src/pages/insights/
git commit -m "feat: insights listing (tracks, empty state) and article template with Article/Breadcrumb JSON-LD"
```

---

### Task 8: Contact-form plugin + contact page

**Files:**
- Create: `src/plugins/contact-form/index.ts`
- Create: `src/plugins/contact-form/admin.tsx`
- Modify: `astro.config.mjs` (register plugin)
- Modify: `src/pages/contact.astro` (full rewrite of frontmatter + form markup; keep style patterns)

**Interfaces:**
- Consumes: `HUBSPOT_MEETING_URL`, `PAGE_SEO.contact` (Task 4).
- Produces:
  - POST `/_emdash/api/plugins/contact-form/submit` — JSON body `{ name, email, company?, website?, role?, problem, focus, companySize?, timeline? }`, focus ∈ `transformation|visibility|both|unsure`; responds `{ ok: true }`.
  - GET `/_emdash/api/plugins/contact-form/list?limit=50` — `{ items, cursor, hasMore }`.
  - Admin page at `/_emdash/admin/plugins/contact-form/submissions`.

- [ ] **Step 1: Create src/plugins/contact-form/index.ts**

```ts
/**
 * Contact form plugin (inline, template-local).
 *
 * Stores contact-form submissions in plugin storage and exposes them in
 * an admin page. The public site posts to the `submit` route from the
 * /contact page's server-side POST handler.
 */

import { definePlugin } from "emdash";
import type { PluginDefinition } from "emdash";
import { z } from "astro/zod";

const submissionInput = z.object({
	name: z.string().min(1).max(200),
	email: z.string().email().max(200),
	company: z.string().max(200).optional().default(""),
	website: z.string().max(300).optional().default(""),
	role: z.string().max(200).optional().default(""),
	problem: z.string().min(1).max(5000),
	focus: z.enum(["transformation", "visibility", "both", "unsure"]),
	companySize: z.string().max(100).optional().default(""),
	timeline: z.string().max(500).optional().default(""),
});

const definition: PluginDefinition = {
	id: "contact-form",
	version: "0.1.0",

	storage: {
		submissions: {
			indexes: ["createdAt", "status"],
		},
	},

	routes: {
		submit: {
			input: submissionInput,
			handler: async (ctx) => {
				if (ctx.request.method !== "POST") {
					throw new Response("Method not allowed", { status: 405 });
				}
				const id = `sub_${crypto.randomUUID()}`;
				await ctx.storage.submissions!.put(id, {
					...ctx.input,
					status: "new",
					createdAt: new Date().toISOString(),
				});
				return { ok: true };
			},
		},

		list: {
			input: z.object({
				limit: z.coerce.number().min(1).max(100).default(50),
				cursor: z.string().optional(),
			}),
			handler: async (ctx) => {
				const { limit, cursor } = ctx.input;
				const result = await ctx.storage.submissions!.query({
					orderBy: { createdAt: "desc" },
					limit,
					cursor,
				});
				return {
					items: result.items.map((item) => ({ id: item.id, ...(item.data as object) })),
					cursor: result.cursor,
					hasMore: result.hasMore,
				};
			},
		},
	},

	admin: {
		entry: new URL("./admin.tsx", import.meta.url).href,
		pages: [{ path: "/submissions", label: "Form Submissions", icon: "inbox" }],
	},
};

export function createPlugin() {
	return definePlugin(definition);
}

export default createPlugin;
```

FALLBACK: if the dev server fails to resolve `admin.entry` as a file URL (error mentions the admin entry or virtual plugin-admins module), remove the `admin` block from the definition and delete `admin.tsx`; submissions remain reachable at the `list` route URL. Note the fallback in the commit message and final report.

- [ ] **Step 2: Create src/plugins/contact-form/admin.tsx**

```tsx
import { useEffect, useState } from "react";
import { usePluginAPI } from "@emdash-cms/admin";

interface Submission {
	id: string;
	name: string;
	email: string;
	company?: string;
	website?: string;
	role?: string;
	problem: string;
	focus: string;
	companySize?: string;
	timeline?: string;
	createdAt: string;
}

function SubmissionsPage() {
	const api = usePluginAPI();
	const [items, setItems] = useState<Submission[]>([]);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		api
			.get("list?limit=100")
			.then((res: { items: Submission[] }) => setItems(res.items))
			.finally(() => setLoading(false));
	}, []);

	if (loading) return <p>Loading…</p>;
	if (items.length === 0) return <p>No submissions yet.</p>;

	return (
		<div>
			<h1>Form Submissions</h1>
			<table style={{ width: "100%", borderCollapse: "collapse" }}>
				<thead>
					<tr>
						{["When", "Name", "Email", "Company", "Focus", "Problem", "Timeline"].map((h) => (
							<th key={h} style={{ textAlign: "left", padding: "8px", borderBottom: "1px solid #ccc" }}>
								{h}
							</th>
						))}
					</tr>
				</thead>
				<tbody>
					{items.map((s) => (
						<tr key={s.id}>
							<td style={{ padding: "8px", whiteSpace: "nowrap", verticalAlign: "top" }}>
								{new Date(s.createdAt).toLocaleString()}
							</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>{s.name}</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>
								<a href={`mailto:${s.email}`}>{s.email}</a>
							</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>
								{s.company}
								{s.website ? (
									<>
										<br />
										<a href={s.website} target="_blank" rel="noopener noreferrer">
											{s.website}
										</a>
									</>
								) : null}
							</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>{s.focus}</td>
							<td style={{ padding: "8px", verticalAlign: "top", maxWidth: 360 }}>{s.problem}</td>
							<td style={{ padding: "8px", verticalAlign: "top" }}>{s.timeline}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}

export const pages = {
	"/submissions": SubmissionsPage,
};
```

- [ ] **Step 3: Register the plugin in astro.config.mjs**

In the `emdash({ plugins: [...] })` array, after the marketing-blocks entry add:

```js
{
	id: "contact-form",
	version: "0.1.0",
	entrypoint: new URL("./src/plugins/contact-form/index.ts", import.meta.url).href,
},
```

- [ ] **Step 4: Rewrite src/pages/contact.astro**

Replace the whole file. Keep the existing `<style>` block's form/contact styles as the base but adjust selectors for the new structure; drop the three `contact-method` email cards entirely (no fake acme emails; the scheduler + form are the contact methods).

```astro
---
import { getEmDashEntry } from "emdash";
import Base from "../layouts/Base.astro";
import MarketingBlocks from "../components/MarketingBlocks.astro";
import { HUBSPOT_MEETING_URL, PAGE_SEO } from "../config";

const { entry: page, cacheHint } = await getEmDashEntry("pages", "contact");

// cache.set only applies to GET; this route also handles POST.
try {
	Astro.cache.set(cacheHint);
} catch {}

let formStatus: "idle" | "success" | "error" = "idle";
let formMessage = "";

if (Astro.request.method === "POST") {
	try {
		const formData = await Astro.request.formData();
		const field = (name: string) => formData.get(name)?.toString().trim() ?? "";

		// Honeypot: real users never fill this hidden field.
		if (field("fax")) {
			formStatus = "success";
			formMessage = "Thanks — I read every submission and will reply within one business day.";
		} else {
			const payload = {
				name: field("name"),
				email: field("email"),
				company: field("company"),
				website: field("website"),
				role: field("role"),
				problem: field("problem"),
				focus: field("focus") || "unsure",
				companySize: field("companySize"),
				timeline: field("timeline"),
			};

			if (!payload.name || !payload.email || !payload.problem) {
				formStatus = "error";
				formMessage = "Please fill in your name, email, and what you are trying to solve.";
			} else if (!payload.email.includes("@")) {
				formStatus = "error";
				formMessage = "Please enter a valid email address.";
			} else {
				const res = await fetch(
					new URL("/_emdash/api/plugins/contact-form/submit", Astro.url),
					{
						method: "POST",
						headers: { "Content-Type": "application/json" },
						body: JSON.stringify(payload),
					},
				);
				if (!res.ok) throw new Error(`submit failed: ${res.status}`);
				formStatus = "success";
				formMessage = "Thanks — I read every submission and will reply within one business day.";
			}
		}
	} catch {
		formStatus = "error";
		formMessage = "Something went wrong. Please try again, or reach out on LinkedIn.";
	}
}

const pageContent = page?.data.content;
const seo = PAGE_SEO.contact;
---

<Base title={seo.title} description={seo.description}>
	{pageContent && <MarketingBlocks value={pageContent} />}

	{
		HUBSPOT_MEETING_URL && (
			<section class="scheduler section" id="book">
				<div class="container">
					<div class="section-header">
						<h2 class="section-headline">Pick a time</h2>
					</div>
					<iframe
						src={HUBSPOT_MEETING_URL}
						title="Book a conversation with David Dripps"
						class="scheduler-frame"
						loading="lazy"
					/>
				</div>
			</section>
		)
	}

	<section class="contact-form-section section">
		<div class="container">
			<div class="contact-grid">
				<div class="contact-info">
					<h2>{HUBSPOT_MEETING_URL ? "Prefer to write first?" : "Tell me what you're working on"}</h2>
					<p>
						A few details help me make the call useful from the first minute. No long assessment —
						this takes about two minutes.
					</p>
				</div>

				<div class="contact-form-wrapper">
					{
						formStatus === "success" ? (
							<div class="form-success">
								<div class="success-icon">✓</div>
								<h3>Received.</h3>
								<p>{formMessage}</p>
								<a href="/" class="btn btn-secondary">Back to the site</a>
							</div>
						) : (
							<form method="POST" class="contact-form">
								{formStatus === "error" && (
									<div class="form-error">
										<p>{formMessage}</p>
									</div>
								)}

								<div class="form-row">
									<div class="form-field">
										<label for="name">Name *</label>
										<input type="text" id="name" name="name" required autocomplete="name" />
									</div>
									<div class="form-field">
										<label for="email">Email *</label>
										<input type="email" id="email" name="email" required autocomplete="email" />
									</div>
								</div>

								<div class="form-row">
									<div class="form-field">
										<label for="company">Company</label>
										<input type="text" id="company" name="company" autocomplete="organization" />
									</div>
									<div class="form-field">
										<label for="website">Company website</label>
										<input type="url" id="website" name="website" placeholder="https://" autocomplete="url" />
									</div>
								</div>

								<div class="form-field">
									<label for="role">Your role</label>
									<input type="text" id="role" name="role" autocomplete="organization-title" />
								</div>

								<div class="form-field">
									<label for="problem">What are you trying to solve? *</label>
									<textarea id="problem" name="problem" required rows="5" />
								</div>

								<div class="form-row">
									<div class="form-field">
										<label for="focus">Where's the focus?</label>
										<select id="focus" name="focus">
											<option value="unsure">Not sure yet</option>
											<option value="transformation">AI Transformation (how we operate)</option>
											<option value="visibility">AI Visibility (how we're found)</option>
											<option value="both">Both</option>
										</select>
									</div>
									<div class="form-field">
										<label for="companySize">Company size</label>
										<select id="companySize" name="companySize">
											<option value="">Select…</option>
											<option value="1-10">1–10</option>
											<option value="11-50">11–50</option>
											<option value="51-200">51–200</option>
											<option value="201-1000">201–1,000</option>
											<option value="1000+">1,000+</option>
										</select>
									</div>
								</div>

								<div class="form-field">
									<label for="timeline">Timeline or triggering event</label>
									<input
										type="text"
										id="timeline"
										name="timeline"
										placeholder="e.g. board asked for an AI plan by Q1"
									/>
								</div>

								<div class="form-field honeypot" aria-hidden="true">
									<label for="fax">Fax</label>
									<input type="text" id="fax" name="fax" tabindex="-1" autocomplete="off" />
								</div>

								<button type="submit" class="btn btn-primary btn-lg">Send</button>
							</form>
						)
					}
				</div>
			</div>
		</div>
	</section>
</Base>
```

Styles: reuse the existing file's `<style>` rules for `.contact-form-section`, `.contact-grid`, `.contact-info`, `.contact-form-wrapper`, `.contact-form`, `.form-row`, `.form-field` (extend the input selector list to include `select`), `.form-error`, `.form-success`, `.success-icon`, and the responsive rules. Add:

```css
.honeypot {
	position: absolute;
	left: -9999px;
	width: 1px;
	height: 1px;
	overflow: hidden;
}

.scheduler-frame {
	width: 100%;
	min-height: 680px;
	border: 1px solid var(--color-border);
	border-radius: var(--radius-lg);
	background: var(--color-surface);
}

.form-field select {
	appearance: none;
	padding: var(--spacing-md);
	font-family: inherit;
	font-size: var(--font-size-base);
	color: var(--color-text);
	background: var(--color-bg);
	border: 1px solid var(--color-border);
	border-radius: var(--radius-sm);
}
```

- [ ] **Step 5: Verify plugin + form end-to-end**

```bash
rm -rf .wrangler
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
# Route works:
curl -s -X POST http://localhost:4321/_emdash/api/plugins/contact-form/submit \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","problem":"Testing the pipeline","focus":"both"}'
# Expected: {"ok":true}
curl -s "http://localhost:4321/_emdash/api/plugins/contact-form/list?limit=10" | grep -o "Test User"
# Form POST through the page:
curl -s -X POST http://localhost:4321/contact \
  --data-urlencode "name=Form User" \
  --data-urlencode "email=form@example.com" \
  --data-urlencode "problem=Via the HTML form" \
  --data-urlencode "focus=unsure" | grep -o "Received."
curl -s "http://localhost:4321/_emdash/api/plugins/contact-form/list?limit=10" | grep -o "Form User"
curl -s -o /dev/null -w "%{http_code}\n" http://localhost:4321/contact   # 200
```

All greps non-empty. Check `/tmp/emdash-dev.log` for the admin-entry fallback condition (Step 1). Kill the dev server.

- [ ] **Step 6: Commit**

```bash
git add src/plugins/contact-form/ astro.config.mjs src/pages/contact.astro
git commit -m "feat: contact-form plugin (storage + admin page) and rebuilt contact page with HubSpot slot"
```

---

### Task 9: robots.txt + sitemap endpoint

**Files:**
- Create: `public/robots.txt`
- Create: `src/pages/sitemap.xml.ts`

**Interfaces:**
- Consumes: `SITE_URL` (Task 4), `insights` collection.

- [ ] **Step 1: Create public/robots.txt**

```
# daviddripps.com — all crawlers welcome, including AI crawlers.
# Being discoverable, understandable, and citable by AI systems is the point.

User-agent: *
Allow: /
Disallow: /_emdash/

User-agent: OAI-SearchBot
Allow: /

User-agent: GPTBot
Allow: /

User-agent: Google-Extended
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: anthropic-ai
Allow: /

User-agent: CCBot
Allow: /

Sitemap: https://daviddripps.com/sitemap.xml
```

- [ ] **Step 2: Create src/pages/sitemap.xml.ts**

```ts
import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";
import { SITE_URL } from "../config";

const STATIC_PATHS = [
	"/",
	"/ai-transformation",
	"/ai-visibility",
	"/approach",
	"/insights",
	"/about",
	"/contact",
	"/privacy",
	"/terms",
];

export const GET: APIRoute = async () => {
	const { entries } = await getEmDashCollection("insights", { status: "published" });
	const paths = [...STATIC_PATHS, ...(entries ?? []).map((entry) => `/insights/${entry.id}`)];

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${SITE_URL}${p === "/" ? "/" : p}</loc></url>`).join("\n")}
</urlset>`;

	return new Response(xml, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
```

- [ ] **Step 3: Verify**

```bash
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
curl -s http://localhost:4321/robots.txt | grep -o "OAI-SearchBot"
curl -s http://localhost:4321/sitemap.xml | grep -c "<loc>"   # expect 9
```

Kill the dev server.

- [ ] **Step 4: Commit**

```bash
git add public/robots.txt src/pages/sitemap.xml.ts
git commit -m "feat: robots.txt with AI crawler allowances and XML sitemap endpoint"
```

---

### Task 10: Editorial Intelligence theme (tokens, fonts, hero SVG)

**Files:**
- Modify: `src/styles/theme.css` (add overrides — the sanctioned file)
- Modify: `astro.config.mjs` (add Newsreader font)
- Modify: `src/layouts/Base.astro` (preload heading font — one line)
- Replace: `public/hero-visual.svg`

**Interfaces:**
- Consumes: token names from `src/styles/tokens.css` (do not edit that file).

- [ ] **Step 1: Add Newsreader to astro.config.mjs fonts**

Append to the `fonts:` array:

```js
{
	provider: fontProviders.google(),
	name: "Newsreader",
	cssVariable: "--font-heading",
	weights: [500, 600, 700],
	styles: ["normal", "italic"],
	fallbacks: ["Georgia", "serif"],
},
```

- [ ] **Step 2: Preload it in Base.astro**

Next to the existing `<Font cssVariable="--font-body" preload />` add:

```astro
<Font cssVariable="--font-heading" preload />
```

- [ ] **Step 3: Write the theme overrides in src/styles/theme.css**

Replace the empty `:root {}` at the bottom of the file with:

```css
/* ——— Editorial Intelligence ——— */

:root {
	/* Palette: warm ivory, near-black ink, signal blue, deep blue, warm accent */
	--color-bg: light-dark(#f7f3ea, #1b1a17);
	--color-text: light-dark(#171714, #f3efe6);
	--color-muted: light-dark(#6b6659, #a8a294);
	--color-border: light-dark(#e5dfcf, #3a382f);
	--color-surface: light-dark(#fffdf7, #242219);
	--color-brand: light-dark(#2f59d9, #7b96e8);
	--color-brand-strong: light-dark(#17328e, #2f59d9);
	--color-brand-soft: light-dark(#7b96e8, #a9bcf0);
	--color-accent: #e66b2d;
	--color-accent-soft: #f0a075;
	--color-brand-ring: color-mix(in srgb, var(--color-brand) 15%, transparent);

	/* Restrained blue gradients — no purple, no pink. Headline reads as ink. */
	--gradient-brand: linear-gradient(135deg, var(--color-brand), var(--color-brand-strong));
	--gradient-brand-strong: linear-gradient(135deg, var(--color-brand-strong), var(--color-brand));
	--gradient-brand-soft: linear-gradient(135deg, var(--color-brand-soft), var(--color-brand-soft));
	--gradient-headline: linear-gradient(135deg, var(--color-text), var(--color-text));

	/* Editorial type: serif display over Inter body; 700 not 800 */
	--font-weight-display: 700;
	--font-weight-heading: 600;
}

/* Mirror the light values for browsers without light-dark() support,
   matching the fallback pattern tokens.css uses. */
@supports not (color: light-dark(#000, #fff)) {
	:root {
		--color-bg: #f7f3ea;
		--color-text: #171714;
		--color-muted: #6b6659;
		--color-border: #e5dfcf;
		--color-surface: #fffdf7;
		--color-brand: #2f59d9;
		--color-brand-strong: #17328e;
		--color-brand-soft: #7b96e8;
	}
}
```

Note: `--font-heading` is now supplied by the font pipeline (Step 1); do NOT override it here or the webfont variable gets clobbered.

- [ ] **Step 4: Replace public/hero-visual.svg**

Overwrite with an editorial system diagram — two labeled paths (inside: operate; outside: get found) converging on one node. Write exactly:

```svg
<svg viewBox="0 0 800 800" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Two strategies converging: operate with AI inside the company, get found by AI outside it">
  <defs>
    <marker id="dot" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6">
      <circle cx="5" cy="5" r="4" fill="#2F59D9"/>
    </marker>
  </defs>

  <!-- grid hints -->
  <g stroke="#17328E" stroke-opacity="0.08" stroke-width="1">
    <path d="M100 100H700"/><path d="M100 250H700"/><path d="M100 400H700"/>
    <path d="M100 550H700"/><path d="M100 700H700"/>
    <path d="M100 100V700"/><path d="M250 100V700"/><path d="M400 100V700"/>
    <path d="M550 100V700"/><path d="M700 100V700"/>
  </g>

  <!-- top path: operate (inside) -->
  <path d="M110 220 C 260 220, 300 300, 396 384" stroke="#2F59D9" stroke-width="4" stroke-linecap="round"/>
  <circle cx="110" cy="220" r="10" fill="#F7F3EA" stroke="#2F59D9" stroke-width="4"/>
  <circle cx="235" cy="228" r="6" fill="#2F59D9"/>
  <circle cx="322" cy="292" r="6" fill="#2F59D9"/>

  <!-- bottom path: get found (outside) -->
  <path d="M110 580 C 260 580, 300 500, 396 416" stroke="#17328E" stroke-width="4" stroke-linecap="round"/>
  <circle cx="110" cy="580" r="10" fill="#F7F3EA" stroke="#17328E" stroke-width="4"/>
  <circle cx="235" cy="572" r="6" fill="#17328E"/>
  <circle cx="322" cy="508" r="6" fill="#17328E"/>

  <!-- convergence node -->
  <circle cx="410" cy="400" r="26" fill="#E66B2D"/>
  <circle cx="410" cy="400" r="38" stroke="#E66B2D" stroke-opacity="0.35" stroke-width="3"/>

  <!-- outcome line -->
  <path d="M448 400 H 690" stroke="#171714" stroke-opacity="0.75" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 14" marker-end="url(#dot)"/>

  <!-- labels -->
  <g font-family="Inter, system-ui, sans-serif" font-size="22" font-weight="600">
    <text x="110" y="186" fill="#2F59D9">Operate with AI</text>
    <text x="110" y="626" fill="#17328E">Get found by AI</text>
    <text x="480" y="368" fill="#E66B2D">One strategy pair</text>
  </g>
  <g font-family="Inter, system-ui, sans-serif" font-size="16" font-weight="400" fill="#171714" fill-opacity="0.55">
    <text x="110" y="160">inside the company</text>
    <text x="110" y="652">outside the company</text>
  </g>
</svg>
```

Also delete `public/hero-visual-alt.svg` (unused Acme leftover): `git rm public/hero-visual-alt.svg`.

- [ ] **Step 5: Verify**

```bash
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
curl -s http://localhost:4321/ | grep -o "hero-visual.svg" | head -1
curl -s http://localhost:4321/hero-visual.svg | grep -o "Operate with AI"
curl -s http://localhost:4321/ | grep -io "newsreader" | head -1
```

All non-empty. Kill the dev server. (Visual QA happens via Task 11 screenshots.)

- [ ] **Step 6: Commit**

```bash
git add src/styles/theme.css astro.config.mjs src/layouts/Base.astro public/hero-visual.svg
git commit -m "feat: Editorial Intelligence theme — ivory/ink/blue palette, Newsreader display, editorial hero diagram"
```

---

### Task 11: Screenshots workflow + screenshots branch

**Files:**
- Create: `scripts/screenshots.mjs`
- Modify: `package.json` (devDependency + script)
- Modify: `CLAUDE.md` (screenshots-branch rule + template description refresh)
- Create (on `screenshots` branch only): `README.md`, `2026-08-03-build-daviddripps-site/*.png`

**Interfaces:**
- Consumes: all routes from Tasks 6–10, running dev server.
- Produces: orphan branch `screenshots` pushed to origin; PNGs named `<route>-<width>-<mode>.png` under `2026-08-03-build-daviddripps-site/`.

- [ ] **Step 1: Install Playwright (dev only)**

```bash
npm install -D playwright
npx playwright install chromium
```

- [ ] **Step 2: Create scripts/screenshots.mjs**

```js
/**
 * Full-page screenshots of every route for PR review.
 * Usage: node scripts/screenshots.mjs <output-dir> [base-url]
 * Requires the dev server running (default http://localhost:4321).
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const outDir = process.argv[2];
const baseUrl = process.argv[3] ?? "http://localhost:4321";
if (!outDir) {
	console.error("Usage: node scripts/screenshots.mjs <output-dir> [base-url]");
	process.exit(1);
}
mkdirSync(outDir, { recursive: true });

const routes = [
	["/", "home"],
	["/ai-transformation", "ai-transformation"],
	["/ai-visibility", "ai-visibility"],
	["/approach", "approach"],
	["/insights", "insights"],
	["/about", "about"],
	["/contact", "contact"],
	["/privacy", "privacy"],
	["/terms", "terms"],
];
const widths = [1440, 390];
const modes = ["light", "dark"];

const browser = await chromium.launch();
for (const width of widths) {
	for (const mode of modes) {
		const context = await browser.newContext({
			viewport: { width, height: 900 },
			colorScheme: mode,
		});
		const page = await context.newPage();
		for (const [route, name] of routes) {
			await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
			const file = join(outDir, `${name}-${width}-${mode}.png`);
			await page.screenshot({ path: file, fullPage: true });
			console.log(file);
		}
		await context.close();
	}
}
await browser.close();
```

Add to `package.json` scripts: `"screenshots": "node scripts/screenshots.mjs"`.

- [ ] **Step 3: Capture**

```bash
rm -rf .wrangler
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
node scripts/screenshots.mjs /tmp/site-shots
ls /tmp/site-shots | wc -l   # expect 36 (9 routes × 2 widths × 2 modes)
```

Kill the dev server. **Look at several of the screenshots** (Read tool on the PNGs — at minimum home, ai-visibility, contact at 1440-light and 390-light, and home at 1440-dark). If anything is visually broken (overlapping text, unreadable dark mode, broken layout), fix the CSS before proceeding — that is part of this task.

- [ ] **Step 4: Create the orphan screenshots branch**

```bash
cd /Users/david/Desktop/DavidDripps/daviddripps-com
git worktree add --detach /tmp/screenshots-wt
cd /tmp/screenshots-wt
git checkout --orphan screenshots
git rm -rf . 2>/dev/null || true
cat > README.md <<'EOF'
# Screenshots — daviddripps.com

Full-page UI screenshots for PR review, captured with `scripts/screenshots.mjs`
against the local dev server. One directory per capture session:
`<YYYY-MM-DD>-<branch-or-pr>/<route>-<width>-<mode>.png`
(widths: 1440 desktop / 390 mobile; modes: light / dark).

## ⚠️ NEVER DELETE THIS BRANCH

This branch is the permanent UI review record for this repository. It is an
orphan branch so image blobs never bloat `main` history. Do not delete it,
do not rebase it, do not force-push over it.
EOF
mkdir -p 2026-08-03-build-daviddripps-site
cp /tmp/site-shots/*.png 2026-08-03-build-daviddripps-site/
git add -A
git commit -m "screenshots: 2026-08-03 initial build (build/daviddripps-site)"
git push -u origin screenshots
cd /Users/david/Desktop/DavidDripps/daviddripps-com
git worktree remove /tmp/screenshots-wt
```

- [ ] **Step 5: Record the never-delete rule on main's CLAUDE.md (via the build branch)**

In `CLAUDE.md`, directly under the first line (`This is an EmDash site...` paragraph), add:

```markdown
## Screenshots branch — NEVER DELETE

The `screenshots` branch is the permanent UI-review record (orphan branch,
one directory per capture session). After UI changes, run the dev server and
`node scripts/screenshots.mjs <dir>`, commit the output to the `screenshots`
branch, and link it from the PR. **Never delete, rebase, or force-push the
`screenshots` branch.**
```

Also in `CLAUDE.md`: replace the `## This Template` section text and the `## Pages` table so they describe this site (David Dripps consulting site; pages Home, AI Transformation, AI Visibility, Approach, Insights, About, Contact, Privacy, Terms; no pricing page; blocks now include `marketing.phases` and `marketing.cta`; hero has `eyebrow`, features has `anchor`; contact submissions stored by the `contact-form` plugin, viewable at Admin → Plugins → Form Submissions). Keep the rest of the file (commands, key files, skills, rules) intact.

- [ ] **Step 6: Commit**

```bash
git add scripts/screenshots.mjs package.json package-lock.json CLAUDE.md
git commit -m "feat: screenshot capture script + screenshots-branch policy in CLAUDE.md"
```

---

### Task 12: Final verification, build, PR

**Files:** none new (fixes only if verification fails)

- [ ] **Step 1: Full route + SEO sweep**

```bash
rm -rf .wrangler
(npx emdash dev &> /tmp/emdash-dev.log &) && sleep 25
for p in "" ai-transformation ai-visibility approach insights about contact privacy terms sitemap.xml robots.txt; do
  echo -n "/$p → "; curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:4321/$p";
done
# Unique titles:
for p in "" ai-transformation ai-visibility approach insights about contact; do
  curl -s "http://localhost:4321/$p" | grep -o "<title>[^<]*" | head -1;
done | sort | uniq -d   # expect NO output (no duplicate titles)
# JSON-LD spot checks:
curl -s http://localhost:4321/ | python3 -c "import sys,json,re; m=re.search(r'<script type=\"application/ld\+json\">(.*?)</script>', sys.stdin.read(), re.S); d=json.loads(m.group(1)); print([n['@type'] for n in d['@graph']])"
# expect ['Person', 'ProfessionalService', 'FAQPage'] on home
curl -s http://localhost:4321/ai-visibility | python3 -c "import sys,json,re; m=re.search(r'<script type=\"application/ld\+json\">(.*?)</script>', sys.stdin.read(), re.S); d=json.loads(m.group(1)); print([n['@type'] for n in d['@graph']])"
# expect Person, ProfessionalService, FAQPage, Service
```

- [ ] **Step 2: Insights render flow (temporary seeded post)**

The admin publish flow needs an authenticated session and can't be scripted; verify the render path with a temporary seeded post instead:

1. Temporarily add to `seed/seed.json` under `content.insights` (create the key):

```json
"insights": [
	{
		"id": "smoke-test",
		"slug": "smoke-test",
		"status": "published",
		"data": {
			"title": "Smoke Test Post",
			"excerpt": "Temporary verification post.",
			"content": [
				{ "_type": "block", "_key": "p", "style": "normal", "children": [{ "_type": "span", "text": "Body text." }] }
			]
		},
		"taxonomies": { "track": ["essays"] }
	}
]
```

2. `rm -rf .wrangler`, start dev, then:

```bash
curl -s http://localhost:4321/insights | grep -o "Smoke Test Post"                    # listing shows it under Essays
curl -s http://localhost:4321/insights/smoke-test | grep -o "Smoke Test Post"        # article renders
curl -s http://localhost:4321/insights/smoke-test | grep -o '"@type":"Article"'      # Article JSON-LD
curl -s http://localhost:4321/insights/smoke-test | grep -o '"@type":"BreadcrumbList"'
curl -s http://localhost:4321/sitemap.xml | grep -o "insights/smoke-test"            # in sitemap
```

3. Remove the temporary entry from the seed (restore `content` to pages-only), `rm -rf .wrangler`, restart dev once, and confirm `/insights` shows the empty state again. Do NOT commit the temporary entry.

- [ ] **Step 3: Production build**

```bash
npx astro build 2>&1 | tail -20
```

Expected: build completes without errors. Kill any dev server first.

- [ ] **Step 4: Push and open the PR (leave it open for David)**

```bash
git push origin build/daviddripps-site
gh pr create --base main --head build/daviddripps-site \
  --title "Build daviddripps.com — AI-first consulting site" \
  --body "$(cat <<'EOF'
Rebuilds the EmDash SaaS template into daviddripps.com per the approved spec
(docs/superpowers/specs/2026-08-03-daviddripps-site-design.md).

## What's here
- Seed: 7 pages of blueprint copy + privacy/terms drafts, empty `insights` collection with Essays/Field Notes tracks, consulting menus
- Marketing-blocks plugin: new `marketing.phases` + `marketing.cta` blocks, hero `eyebrow`, features `anchor`
- Routes: `/[slug]`, `/insights` (+ article template with Article/Breadcrumb JSON-LD), rebuilt `/contact`; pricing route removed
- Contact-form plugin: submissions stored in plugin storage, admin page at Plugins → Form Submissions; HubSpot embed renders once `HUBSPOT_MEETING_URL` is set in `src/config.ts`
- SEO: per-route titles/descriptions, canonical, Person/ProfessionalService/Service/FAQPage JSON-LD, robots.txt (AI crawlers allowed), sitemap.xml
- Theme: Editorial Intelligence (ivory/ink/signal-blue, Newsreader display, editorial hero diagram)

## Screenshots
Full-page captures (9 routes × 1440/390 × light/dark) are on the `screenshots`
branch under `2026-08-03-build-daviddripps-site/`. **The `screenshots` branch
must never be deleted.**

🤖 Generated with [Claude Code](https://claude.com/claude-code)
EOF
)"
```

- [ ] **Step 5: Confirm clean tree**

```bash
git status --short   # expect empty
```
