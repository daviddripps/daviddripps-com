/** Canonical production origin (no trailing slash). */
export const SITE_URL = "https://daviddripps.com";

/**
 * HubSpot meetings scheduler URL. When empty, the scheduler section on
 * /contact does not render and the form is the primary action.
 * Example: "https://meetings.hubspot.com/david-dripps"
 */
export const HUBSPOT_MEETING_URL = "";

/** Verified public profiles, used for JSON-LD sameAs. */
export const SOCIAL_PROFILES = {
	linkedin: "https://www.linkedin.com/in/ddripps/",
	x: "https://x.com/daviddripps",
};

/**
 * Launch SEO meta per route, from the blueprint keyword map. Keys are
 * page slugs ("home", "ai-transformation", ...) plus the bespoke routes
 * "insights" and "contact".
 */
export const PAGE_SEO: Record<string, { title: string; description: string }> = {
	home: {
		title: "AI Business Consultant — David Dripps",
		description:
			"David Dripps helps companies operate, compete, and get found in an AI-first world: AI transformation inside the business, AEO and GEO visibility outside it.",
	},
	"ai-transformation": {
		title: "AI Transformation Consulting — David Dripps",
		description:
			"AI transformation fails when people do not trust the transformation. A three-phase program that builds adoption, proves value in real workflows, and leaves an internal capability behind.",
	},
	"ai-visibility": {
		title: "AEO & GEO Consulting (AI Visibility) — David Dripps",
		description:
			"SEO helps people find you. GEO helps AI understand why it should recommend you. AEO foundations from $2,000/month; full GEO programs typically from $5,000/month.",
	},
	approach: {
		title: "AI Consulting Approach — David Dripps",
		description:
			"Six principles that decide what I recommend—and what I refuse to. I will not recommend an AI program simply because you asked for one.",
	},
	about: {
		title: "About David Dripps — AI Consultant",
		description:
			"Nine years at Meta, more than a decade building machine learning systems, and a seven-figure digital marketing agency with a 27-year operating history.",
	},
	insights: {
		title: "Insights — AI-First Business Strategy — David Dripps",
		description:
			"Essays on the AI business ecosystem and the shape of work, plus field notes on AEO, GEO, AI search, and platform changes.",
	},
	contact: {
		title: "Book a Conversation — AI Strategy Consultation — David Dripps",
		description:
			"A 30-minute fit and framing call about AI transformation or AI visibility. No long assessment between you and the calendar.",
	},
	privacy: {
		title: "Privacy Policy — David Dripps",
		description: "How this site handles the information you provide and the data it collects.",
	},
	terms: {
		title: "Terms of Use — David Dripps",
		description: "The terms that govern use of daviddripps.com.",
	},
};
