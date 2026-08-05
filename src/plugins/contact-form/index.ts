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

// The admin entry URL is read once at build time (Node), where
// import.meta.url is a file:// URL. In the deployed Worker bundle
// import.meta.url is unavailable and the admin UI is already bundled,
// so evaluate lazily and fall back to "" instead of throwing at
// module scope (which fails Cloudflare's script validation).
let adminEntry = "";
try {
	adminEntry = new URL("./admin.tsx", import.meta.url).href;
} catch {
	// Worker runtime — entry is unused after the admin bundle is built.
}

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
			// Plugin routes are session-authenticated by default (see EmDash
			// docs: API Routes > Authentication and CSRF). The /contact page's
			// server-side POST handler calls this route without an admin
			// session, and real site visitors have none either, so it must
			// opt out of auth to accept that traffic. `list` stays private —
			// it's only read by the authenticated admin submissions page.
			public: true,
			input: submissionInput,
			handler: async (ctx) => {
				if (ctx.request.method !== "POST") {
					// A plain `throw new Response(...)` isn't special-cased by
					// PluginRouteHandler.invoke(): only PluginRouteError is caught
					// there, so anything else falls into the generic catch and
					// comes back as a 500 INTERNAL_ERROR with a spurious "Route
					// handler failed" log line. Throw PluginRouteError instead so
					// the real 405 status and message reach the client.
					throw new PluginRouteError("METHOD_NOT_ALLOWED", "Method not allowed", 405);
				}
				const id = `sub_${crypto.randomUUID()}`;
				await ctx.storage.submissions!.put(id, {
					...ctx.input,
					status: "new",
					createdAt: new Date().toISOString(),
				});
				return { ok: true };
			},
		},

		list: {
			// No `input` schema here: this runtime's native-plugin dispatcher
			// (emdash 0.30.0) only parses a JSON request body into `ctx.input`
			// -- it never reads the query string, even for GET/DELETE, despite
			// the sandboxed-plugin docs describing query-string parsing for
			// those methods. A declared `input` schema would run against that
			// always-undefined body and reject every GET before the handler
			// runs. Parse `?limit=&cursor=` from the request URL instead.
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
