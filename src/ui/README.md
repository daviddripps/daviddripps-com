# Website UI

**Never write custom HTML in pages or content.** Compose each page from shared components. Keep semantic markup inside the library. Use existing props, slots and CMS blocks before adding a component. Do not paste HTML into Portable Text or duplicate a component in a route.

**Every new component needs human review and approval before merge or release.** Describe the missing use case, props, states, keyboard behavior and mobile layout. Provide a preview on the relevant page and record the human decision in the review. Automated checks and agent review do not count as human approval.

## Before creating a component

1. Check the [EmDash component map](../../docs/component-library.md#emdash-first), live EmDash docs and installed exports. Prefer built-in rendering with the site's tokens. Keep existing components that already delegate rendering to EmDash.
2. Check the shared layout, components and their props for any remaining behavior.
3. If both leave a gap, document the specific limitation and propose the smallest addition for human review. A named design pattern alone does not justify a new component.

## Where to work

- [Layout](layouts/Base.astro) loads the theme, fonts, navigation and copyright.
- [Editorial components](components/editorial) render titles, entry lists and individual entries.
- [Component catalog](../../docs/component-library.md) describes usage.
- [Styles](styles) apply the tokens to shared UI. Use role names such as `--color-text`, `--action-fill`, `--focus-outline` and `--reading-size`.

## Translating tokens for Astro

Edit [site.tokens.json](tokens/site.tokens.json) to change a value or alias. The [Astro translator](translators/astro.mjs) reads the site's subset of the [DTCG format](https://www.designtokens.org/tr/2025.10/format/). It returns CSS and font configuration. [Astro](../../astro.config.mjs) uses that configuration to load Geist and Chivo Mono. The layout imports [generated.css](tokens/generated.css). No translator code runs in the browser.

1. Define a flat token with `$type` and `$value`. Reference another token of the same type with an alias such as `{font-size-lg}`.
2. Use opaque sRGB colors with normalized components. If you include hex, keep it in sync. Pair mode-dependent names with `-light` and `-dark`. The translator emits a light fallback and a `light-dark()` role without the suffix. Keep action fills fixed so white labels remain readable.
3. Use px or rem dimensions, ms or s durations, numeric weights, unitless leading and fractional tracking. Astro converts tracking to em and adds ease to transitions.
4. Run `pnpm run tokens` and commit the JSON and generated CSS together. Run `pnpm run tokens:check` to detect drift and `node --test src/ui/translators/astro.test.mjs` to test translation. Check the preview in both color schemes, with keyboard focus and at mobile and desktop widths.
