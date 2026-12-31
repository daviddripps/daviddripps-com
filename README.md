# DavidDripps.com

## UI rules

- Never write custom HTML in pages, CMS content or Markdown. Compose pages exclusively from the shared components and layouts in [src/ui](src/ui/README.md). Keep implementation markup and styles inside the UI library.
- Check [EmDash’s built-in components](docs/component-library.md#emdash-first) and the installed package before proposing custom UI. Use a matching EmDash renderer directly or through an existing shared component. Then check `src/ui` for remaining needs. Create a component only for a documented gap in both. Do not copy markup, add inline styles or bypass the library with raw HTML.
- **Every new component requires human review and approval before merge or release.** Document its purpose, usage and states. Provide a preview for review. Agents cannot approve their own work.
- Use semantic tokens. Edit [site.tokens.json](src/ui/tokens/site.tokens.json), run `pnpm run tokens` and include the regenerated CSS. Never hand-edit the generated file.

See the [screenshot workflow](AGENTS.md#review-screenshots) for native GitHub PR attachments and verification.

## Public pages

Home (`/`) includes About and featured projects. Projects (`/projects`) and Writing (`/writing`) list published entries. Only posts with `is_writing` checked appear in Writing, Recent writing and Related writing. Published essays remain at `/essays/<slug>` and in the sitemap. The `/essays` index redirects permanently to `/writing`. Keep drafts and development examples out of the public listings.

See [the seed guide](seed/README.md) for the distinction between local fixtures and live CMS content.

The sitemap and screenshot script use [the public page list](src/lib/public-pages.mjs). Keep that list aligned with the page files and navigation.

## Infrastructure

- **Runtime:** Cloudflare Workers
- **Database:** D1
- **Storage:** R2
- **Framework:** Astro with `@astrojs/cloudflare`

## Local Development

The supported setup is the devcontainer — it keeps this project's Claude,
Cloudflare, and GitHub logins isolated from whatever the host machine is signed
into. `Dev Containers: Reopen in Container`, then see
[`.devcontainer/README.md`](.devcontainer/README.md) for the one-time logins.

Outside a container:

```bash
pnpm install
pnpm dev
```

## Deploying

```bash
pnpm deploy
```


## See Also

- [EmDash documentation](https://github.com/emdash-cms/emdash/tree/main/docs)
