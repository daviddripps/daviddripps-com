import { getEmDashEntry } from "emdash";
import type { Page } from "../../emdash-env";

export type PageArtwork = Page["featured_image"];

export async function pageArtwork(slug: "home" | "projects" | "writing" | "essays" | "404") {
	const { entry, error, cacheHint } = await getEmDashEntry("pages", slug);
	if (error && error.name !== "LiveEntryNotFoundError") throw error;
	return { artwork: entry?.data.featured_image, cacheHint };
}
