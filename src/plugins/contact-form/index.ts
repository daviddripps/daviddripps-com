/**
 * Contact form plugin (inline, template-local).
 *
 * Stores contact-form submissions in plugin storage and exposes them in
 * an admin page. The public site posts to the `submit` route from the
 * /contact page's server-side POST handler.
 */

import { definePlugin, PluginRouteError } from "emdash";
import type { PluginDefinition } from "emdash";
import { z } from "astro/zod";

const listQuery = z.object({
	limit: z.coerce.number().min(1).max(100).default(50),
	cursor: z.string().optional(),
});

const submissionInput = z.object({
	name: z.string().min(1).max(200),
	email: z.string().email().max(200),
	company: z.string().max(200).optional().default(""),
	website: z.string().max(300).optional().default(""),
	role: z.string().max(200).optional().default(""),
	problem: z.string().min(1).max(5000),
	focus: z.enum(["transformation", "visibility", "both", "unsure"]),
	companySize: z.string().max(100).optional().default(""),
	timeline: z.string().max(500).optional().default(""),
});

// Only resolvable at build time. The deployed Worker has no import.meta.url,
// and the admin bundle is already built by then, so "" is safe there.
let adminEntry = "";
try {
	adminEntry = new URL("./admin.tsx", import.meta.url).href;
} catch {}

const definition: PluginDefinition = {
	id: "contact-form",
	version: "0.1.0",

	storage: {
		submissions: {
			indexes: ["createdAt", "status"],
		},
	},

	routes: {
		submit: {
			// Plugin routes require an admin session by default; site visitors
			// have none. `list` stays private -- only the admin page reads it.
			public: true,
			input: submissionInput,
			handler: async (ctx) => {
				if (ctx.request.method !== "POST") {
					// PluginRouteHandler.invoke() only catches PluginRouteError;
					// anything else surfaces as a 500.
					throw new PluginRouteError("METHOD_NOT_ALLOWED", "Method not allowed", 405);
				}
				const id = `sub_${crypto.randomUUID()}`;
				await ctx.storage.submissions!.put(id, {
					...submissionInput.parse(ctx.input),
					status: "new",
					createdAt: new Date().toISOString(),
				});
				return { ok: true };
			},
		},

		list: {
			// No `input` schema: the native-plugin dispatcher fills ctx.input
			// from the JSON body only, never the query string, so a schema here
			// would reject every GET.
			handler: async (ctx) => {
				const url = new URL(ctx.request.url);
				const parsed = listQuery.safeParse({
					limit: url.searchParams.get("limit") ?? undefined,
					cursor: url.searchParams.get("cursor") ?? undefined,
				});
				if (!parsed.success) {
					throw PluginRouteError.badRequest("Invalid query parameters", parsed.error.format());
				}
				const { limit, cursor } = parsed.data;
				const result = await ctx.storage.submissions!.query({
					orderBy: { createdAt: "desc" },
					limit,
					cursor,
				});
				return {
					items: result.items.map((item) => ({ id: item.id, ...(item.data as object) })),
					cursor: result.cursor,
					hasMore: result.hasMore,
				};
			},
		},
	},

	admin: {
		entry: adminEntry,
		pages: [{ path: "/submissions", label: "Form Submissions", icon: "inbox" }],
	},
};

export function createPlugin() {
	return definePlugin(definition);
}

export default createPlugin;
