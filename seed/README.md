# Frozen

`seed.json` is the record of the original bootstrap of daviddripps.com. It is
no longer maintained, and nothing here describes the live site.

Do not edit it. Do not regenerate it. EmDash applies a seed only to an empty
database, so changes here reach production never — they reach a fresh local
database, and nothing else.

Content and schema live in the database and are edited in the admin UI or via
`emdash content` / `emdash schema` against the running site. See
"Content lives in the database, never in seed.json" in `AGENTS.md`.

Known drift, as of 2026-08-05:

- `pages/home` was replaced in production (personal introduction, portrait
  hero). This file still holds that same copy, which is a coincidence of when
  it was frozen, not a guarantee.
- `pages/ai-visibility` was edited in the admin: the hero headline starts
  "AEO helps people find you" in production versus "SEO helps people find you"
  here, block keys were regenerated, and a trailing empty paragraph exists in
  production.

Anything edited in the admin after that date is not reflected here at all.
