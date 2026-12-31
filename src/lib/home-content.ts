import type { PortableTextBlock } from "emdash";

type Section = {
	kind: "intro" | "projects" | "writing" | "profile";
	id: string;
	fields: Record<string, unknown>;
	body: PortableTextBlock[];
};

export function text(fields: Section["fields"], key: string) {
	const value = fields[key];
	return typeof value === "string" ? value.trim() : "";
}

// Keep consecutive rich text together so lists, quotes and inline marks survive.
export function homeSections(content: PortableTextBlock[]) {
	const sections: Section[] = [{ kind: "intro", id: "intro", fields: {}, body: [] }];
	for (const block of content) {
		const kind = block._type === "recentProjects" ? "projects"
			: block._type === "recentWriting" ? "writing"
			: block._type === "authorProfile" ? "profile" : null;
		if (kind) {
			const anchor = kind === "profile" ? "about" : kind;
			const id = sections.some(section => section.kind === kind) ? `${anchor}-${block._key}` : anchor;
			sections.push({ kind, id, fields: { ...block }, body: [] });
		} else {
			sections[sections.length - 1].body.push(block);
		}
	}
	return sections;
}

// Preserve the homepage metadata defaults when an editor clears the SEO panel.
export function introText(blocks: PortableTextBlock[], style: "h1" | "normal") {
	for (const block of blocks) {
		if (block._type !== "block" || (block.style ?? "normal") !== style || !Array.isArray(block.children)) continue;
		const value = block.children.map(span => span.text ?? "").join("").trim();
		if (value) return value;
	}
}
