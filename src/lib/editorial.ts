import { getEmDashCollection } from "emdash";
import type { Project, Writing } from "../../emdash-env";

type Section = "projects" | "writing" | "essays";

// Historical launches predate the CMS. Use the first public launch for a grouped project.
const projectLaunches = new Map([
	// https://www.kickstarter.com/projects/joltteam/brik-case
	["brik", new Date("2015-03-26")],
]);

export function postSection(data: Pick<Writing, "is_writing">) {
	return data.is_writing ? "writing" : "essays";
}

function opening(content: Writing["content"]) {
	for (const block of content ?? []) {
		if (block._type !== "block" || !Array.isArray(block.children)) continue;
		const text = block.children.map(span => span?.text ?? "").join("").trim();
		if (/^Read the original on Substack[.!]?$/i.test(text)) continue;
		if (text) return text.length > 160 ? text.slice(0, 160).replace(/\s+\S*$/, "") + "…" : text;
	}
}

export async function listEntries(section: Section, home = false) {
	const rows = [];
	// A recently imported project may fall outside the latest three after dating it.
	const limitInQuery = home && section === "writing";
	const tags = new Set<string>();
	let cursor: string | undefined;
	do {
		const result = await getEmDashCollection<Section, Project | Writing>(section === "essays" ? "writing" : section, {
			status: "published",
			orderBy: { published_at: "desc" },
			limit: limitInQuery ? 3 : 100,
			where: section === "writing" ? { is_writing: "1" }
				: undefined,
			cursor,
		});
		if (result.error) throw result.error;
		for (const tag of result.cacheHint.tags ?? []) tags.add(tag);
		for (const { id, data } of result.entries ?? []) {
			// Older posts can have a null checkbox as well as an explicit false.
			if (section === "essays" && "is_writing" in data && data.is_writing) continue;
			rows.push({
				title: data.title,
				href: `/${section}/${id}`,
				description: home && section === "writing" ? opening(data.content) || data.excerpt : data.excerpt,
				image: home ? data.featured_image : undefined,
				date: section === "projects" ? projectLaunches.get(id) ?? data.publishedAt : data.publishedAt,
				showDate: section !== "projects",
				repository: "repository" in data && /^https?:\/\//i.test(data.repository ?? "")
					? data.repository : undefined,
			});
		}
		cursor = result.nextCursor;
	} while (cursor && !limitInQuery);
	if (section === "projects") {
		rows.sort((a, b) => (b.date?.getTime() ?? 0) - (a.date?.getTime() ?? 0));
	}
	if (home) rows.splice(3);
	return { rows, cacheHint: { tags: [...tags] } };
}
