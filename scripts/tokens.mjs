import { readFileSync, writeFileSync } from "node:fs";
import { translateAstro } from "../src/ui/translators/astro.mjs";
import tokens from "../src/ui/tokens/site.tokens.json" with { type: "json" };

const output = new URL("../src/ui/tokens/generated.css", import.meta.url);
const { css } = translateAstro(tokens);

if (process.argv.includes("--check")) {
	if (readFileSync(output, "utf8") !== css) throw new Error("Run npm run tokens to refresh generated.css");
} else {
	writeFileSync(output, css);
}
