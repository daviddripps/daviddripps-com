import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { homeSections } from "../src/lib/home-content.ts";

const seed = JSON.parse(readFileSync(new URL("../seed/seed.json", import.meta.url), "utf8"));
const home = seed.content.pages.find(page => page.slug === "home").data;

test("Home uses the shared Content field without a parallel Layout", () => {
	const pages = seed.collections.find(collection => collection.slug === "pages");
	assert.ok(!pages.fields.some(field => field.slug === "layout"));
	assert.ok(!("layout" in home));
	const sections = homeSections(home.content);
	assert.deepEqual(sections.map(section => section.kind), ["intro", "projects", "writing", "profile"]);
	assert.equal(sections[0].body[0].style, "h1");
	assert.ok(sections[3].body.length > 0);
});

test("editing, moving or deleting Content blocks controls what renders", () => {
	const [title, intro, projects, writing, profile, ...bio] = structuredClone(home.content);
	title.children[0].text = "Edited heading";
	const sections = homeSections([title, intro, writing, projects, profile, ...bio]);
	assert.equal(sections[0].body[0].children[0].text, "Edited heading");
	assert.deepEqual(sections.map(section => section.id), ["intro", "writing", "projects", "about"]);
	assert.deepEqual(sections[3].body, bio);
	assert.deepEqual(homeSections([intro]).map(section => section.body), [[intro]]);
});
