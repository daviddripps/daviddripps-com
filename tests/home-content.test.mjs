import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { homeSections, introText } from "../src/lib/home-content.ts";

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

test("metadata fallbacks use only the introduction and preserve formatted text", () => {
	const [title, paragraph, ...rest] = structuredClone(home.content);
	title.children = [{ text: "Keep " }, { text: "learning.", marks: ["strong"] }];
	const intro = homeSections([title, paragraph, ...rest])[0].body;
	assert.equal(introText(intro, "h1"), "Keep learning.");
	assert.equal(introText(intro, "normal"), paragraph.children[0].text);
	assert.equal(introText(homeSections(rest)[0].body, "normal"), undefined);
});
