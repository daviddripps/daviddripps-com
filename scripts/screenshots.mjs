/**
 * Full-page screenshots of every route for PR review.
 * Usage: node scripts/screenshots.mjs <output-dir> [base-url]
 * Requires the dev server running (default http://localhost:4321).
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const outDir = process.argv[2];
const baseUrl = process.argv[3] ?? "http://localhost:4321";
if (!outDir) {
	console.error("Usage: node scripts/screenshots.mjs <output-dir> [base-url]");
	process.exit(1);
}
mkdirSync(outDir, { recursive: true });

const routes = [
	["/", "home"],
	["/ai-transformation", "ai-transformation"],
	["/ai-visibility", "ai-visibility"],
	["/approach", "approach"],
	["/insights", "insights"],
	["/about", "about"],
	["/contact", "contact"],
	["/privacy", "privacy"],
	["/terms", "terms"],
];
const widths = [1440, 390];
const modes = ["light", "dark"];

const browser = await chromium.launch();
try {
	for (const width of widths) {
		for (const mode of modes) {
			const context = await browser.newContext({
				viewport: { width, height: 900 },
				colorScheme: mode,
			});
			try {
				const page = await context.newPage();
				for (const [route, name] of routes) {
					await page.goto(`${baseUrl}${route}`, { waitUntil: "networkidle" });
					const file = join(outDir, `${name}-${width}-${mode}.png`);
					await page.screenshot({ path: file, fullPage: true });
					console.log(file);
				}
			} finally {
				await context.close();
			}
		}
	}
} finally {
	await browser.close();
}
