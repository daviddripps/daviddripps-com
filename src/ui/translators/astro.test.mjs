import test from "node:test";
import assert from "node:assert/strict";
import tokens from "../tokens/site.tokens.json" with { type: "json" };
import { translateAstro } from "./astro.mjs";

test("Astro owns font loading and CSS references its variables", () => {
	const { css, fonts } = translateAstro(tokens);
	assert.deepEqual(fonts.map(f => [f.name, f.cssVariable]), [
		["Geist", "--font-body"], ["Chivo Mono", "--font-mono"],
	]);
	assert.match(css, /--font-heading: var\(--font-body\)/);
	assert.doesNotMatch(css, /--font-body:/);
});

test("emits fallback colors, theme pairs and fixed actions", () => {
	const { css } = translateAstro(tokens);
	assert.ok(css.includes("--color-bg: var(--color-bg-light);"));
	assert.ok(css.includes("--color-bg: light-dark(var(--color-bg-light), var(--color-bg-dark));"));
	assert.ok(css.includes("--action-fill: var(--color-brand-light);"));
	assert.ok(css.includes("--tracking-tight: -0.045em;"));
	assert.ok(css.includes("--transition-fast: 150ms ease;"));
});

test("rejects incomplete pairs and broken aliases", () => {
	const alias = name => ({ $type: "number", $value: `{${name}}` });
	assert.throws(() => translateAstro({ "x-light": tokens["color-bg-light"] }), /Missing dark/);
	assert.throws(() => translateAstro({ x: alias("y") }), /Invalid alias/);
	assert.throws(() => translateAstro({ x: alias("y"), y: alias("x") }), /Circular/);
});
