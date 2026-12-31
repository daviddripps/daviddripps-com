import type { APIRoute } from "astro";
import { publicPages } from "../lib/public-pages.mjs";
import { listEntries } from "../lib/editorial";
import { SITE_URL } from "../config";

export const GET: APIRoute = async ({ cache }) => {
	const sections = await Promise.all([listEntries("projects"), listEntries("writing"), listEntries("essays")]);
	if (cache?.enabled) cache.set({ tags: sections.flatMap(section => section.cacheHint.tags) });
	const paths = [...publicPages.map(page => page.path), ...sections.flatMap(section => section.rows.map(row => row.href))];

	const escapeXml = (value: string) =>
		value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

	const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${escapeXml(`${SITE_URL}${p}`)}</loc></url>`).join("\n")}
</urlset>`;

	return new Response(xml, {
		headers: {
			"Content-Type": "application/xml; charset=utf-8",
			"Cache-Control": "public, max-age=3600",
		},
	});
};
