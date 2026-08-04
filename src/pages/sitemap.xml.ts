import type { APIRoute } from "astro";
import { getEmDashCollection } from "emdash";
import { SITE_URL } from "../config";

const STATIC_PATHS = [
	"/",
	"/ai-transformation",
	"/ai-visibility",
	"/approach",
	"/insights",
	"/about",
	"/contact",
	"/privacy",
	"/terms",
];

export const GET: APIRoute = async () => {
	const { entries, error } = await getEmDashCollection("insights", { status: "published" });

	if (error) {
		return new Response("Server error", { status: 500 });
	}

	const paths = [...STATIC_PATHS, ...(entries ?? []).map((entry) => `/insights/${entry.id}`)];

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
