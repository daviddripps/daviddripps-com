This is an EmDash site -- a CMS built on Astro with a full admin UI.

## Before making any changes

Always read the relevant Notion project and notes before editing any file in this repository, including documentation. Start with [Personal Website Redesign Jan 2027](https://app.notion.com/p/4457771f61e181df8023ee32b156410f) and the [DavidDripps.com note](https://app.notion.com/p/4467771f61e1812ebf66d35923dd050d). Follow links to any projects, tasks and notes that cover the requested change. Read their full descriptions and check the planned changes against them.

If you cannot access the relevant pages, ask the user for the missing context before editing.

## UI rules

- Never write custom HTML in pages, CMS content or Markdown. Compose pages exclusively from the shared components and layouts in [src/ui](src/ui/README.md). Keep implementation markup and styles inside the UI library.
- Check [EmDash’s built-in components](docs/component-library.md#emdash-first) and the installed package before proposing custom UI. Use a matching EmDash renderer directly or through an existing shared component. Then check `src/ui` for remaining needs. Create a component only for a documented gap in both. Do not copy markup, add inline styles or bypass the library with raw HTML.
- **Every new component requires human review and approval before merge or release.** Document its purpose, usage and states. Provide a preview for review. Agents cannot approve their own work.
- Use semantic tokens. Edit [site.tokens.json](src/ui/tokens/site.tokens.json), run `pnpm run tokens` and include the regenerated CSS. Never hand-edit the generated file.

## Review screenshots

Capture UI changes outside the repository and attach images directly to the GitHub PR. Never commit screenshots or create a branch for them.

1. Start the dev server. Run `shots=$(mktemp -d)` and `node scripts/screenshots.mjs "$shots" http://localhost:4321` using the actual server URL. Inspect desktop and mobile in both themes. Check for private data and capture any affected detail pages separately.
2. Use GitHub CLI with push access. Pass `--attach` once per image to `gh pr create`, `gh pr edit` or `gh pr comment`. For example, `gh pr comment "$pr" --body 'Homepage review' --attach "$shots/home-1440-light.png#Desktop homepage" --attach "$shots/home-390-dark.png#Mobile homepage"`. If a wrapper lacks this flag, use `gh` directly.
3. Reopen the saved description or comment. Confirm that each image renders from a native GitHub attachment URL and that no local paths remain. Keep the local captures until verified. Check existing attachments before retrying to avoid duplicates.

See [GitHub’s attachment documentation](https://docs.github.com/en/github-cli/github-cli/attaching-files-with-github-cli).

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
| `seed/seed.json`         | Schema definition + demo content (collections, fields, taxonomies, menus, widgets) |
| `emdash-env.d.ts`        | Generated types for collections (auto-regenerated on dev server start)             |
| `src/ui/layouts/Base.astro` | Base layout with EmDash wiring (menus, search, page contributions)                 |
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

## Public pages

Home (`/`) includes About and featured projects. Projects (`/projects`) and Writing (`/writing`) list published entries. Only posts with `is_writing` checked appear in Writing, Recent writing and Related writing. Keep published permalinks in the sitemap and eligible for indexing even when omitted from navigation. Keep drafts and development examples out of the public listings.

See [the seed guide](seed/README.md) for the distinction between local fixtures and live CMS content.

The sitemap and screenshot script use [the public page list](src/lib/public-pages.mjs). Keep that list aligned with the page files and navigation.

## Schema

- The `projects` and `writing` collections supply EntryList and EditorialEntry. Both have a title, excerpt, Portable Text content and featured image. Projects also have a featured flag and repository URL.
- The `pages` and `insights` collections retain historical records. They do not supply the current site.

## Design system

Use the [UI guide](src/ui/README.md) for the DTCG source, Astro translator and component catalog. Geist is the reading and heading face. Reserve Chivo Mono for metadata. Check Light, Dark and System, keyboard focus and narrow screens.
