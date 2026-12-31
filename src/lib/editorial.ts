import { getEmDashCollection } from "emdash";
import type { Project, Writing } from "../../emdash-env";

type Section = "projects" | "writing" | "essays";

export function postSection(data: Pick<Writing, "is_writing">) {
	return data.is_writing ? "writing" : "essays";
}

export async function listEntries(section: Section, home = false) {
	const rows = [];
	const tags = new Set<string>();
	let cursor: string | undefined;
	do {
		const result = await getEmDashCollection<Section, Project | Writing>(section === "essays" ? "writing" : section, {
			status: "published",
			orderBy: { published_at: "desc" },
			limit: home && section === "writing" ? 3 : 100,
			where: section === "writing" ? { is_writing: "1" }
				: home && section === "projects" ? { featured: "1" } : undefined,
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
				description: data.excerpt,
				date: section === "projects" ? null : data.publishedAt,
				repository: "repository" in data && /^https?:\/\//i.test(data.repository ?? "")
					? data.repository : undefined,
			});
		}
		cursor = result.nextCursor;
	} while (cursor && !(home && section === "writing"));
	return { rows, cacheHint: { tags: [...tags] } };
}
