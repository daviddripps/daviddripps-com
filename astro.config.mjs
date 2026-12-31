import { translateAstro } from "./src/ui/translators/astro.mjs";
import tokens from "./src/ui/tokens/site.tokens.json" with { type: "json" };
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import { d1, r2 } from "@emdash-cms/cloudflare";
import { defineConfig, fontProviders } from "astro/config";
import emdash from "emdash/astro";

export default defineConfig({
	output: "server",
	adapter: cloudflare(),
	image: {
		layout: "constrained",
		responsiveStyles: true,
	},
	integrations: [
		react(),
		emdash({
			database: d1({ binding: "DB", session: "auto" }),
			storage: r2({ binding: "MEDIA" }),
			plugins: [
				{
					id: "page-content",
					version: "1.0.0",
					entrypoint: new URL("./src/plugins/page-content/index.ts", import.meta.url).href,
				},
				{
					id: "contact-form",
					version: "0.1.0",
					entrypoint: new URL("./src/plugins/contact-form/index.ts", import.meta.url).href,
					adminEntry: new URL("./src/plugins/contact-form/admin.tsx", import.meta.url).href,
				},
			],
		}),
	],
	fonts: translateAstro(tokens).fonts.map(font => ({ ...font, provider: fontProviders.google() })),
	devToolbar: { enabled: false },
});
