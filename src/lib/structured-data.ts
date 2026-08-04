import type { PortableTextBlock } from "emdash";
import { SITE_URL } from "../config";

export const PERSON_ID = `${SITE_URL}/#person`;
export const ORG_ID = `${SITE_URL}/#organization`;

/** Reference node pointing at the sitewide Person. */
export const personRef = { "@id": PERSON_ID };

/** Service schema for the two practice pages. */
export function serviceLd(name: string, description: string, path: string) {
	return {
		"@type": "Service",
		"@id": `${SITE_URL}${path}#service`,
		name,
		description,
		url: `${SITE_URL}${path}`,
		serviceType: name,
		provider: personRef,
	};
}

/**
 * Build FAQPage schema from the marketing.faq blocks in a Portable Text
 * document. Returns null when the page has no FAQ block — FAQPage may
 * only appear where FAQ content is visible.
 */
export function faqLd(content: PortableTextBlock[] | undefined | null) {
	const faqBlocks = (content ?? []).filter(
		(block) => (block as { _type?: string })._type === "marketing.faq",
	) as Array<{ items?: Array<{ question?: string; answer?: string }> }>;
	const items = faqBlocks.flatMap((block) => block.items ?? []);
	const mainEntity = items
		.filter((item) => item.question && item.answer)
		.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: { "@type": "Answer", text: item.answer },
		}));
	if (mainEntity.length === 0) return null;
	return {
		"@type": "FAQPage",
		mainEntity,
	};
}

/** Article schema for insight posts. */
export function articleLd(args: {
	title: string;
	description?: string | null;
	path: string;
	datePublished?: string | null;
	dateModified?: string | null;
	image?: string | null;
}) {
	return {
		"@type": "Article",
		"@id": `${SITE_URL}${args.path}#article`,
		headline: args.title,
		...(args.description ? { description: args.description } : {}),
		url: `${SITE_URL}${args.path}`,
		mainEntityOfPage: `${SITE_URL}${args.path}`,
		...(args.datePublished ? { datePublished: args.datePublished } : {}),
		...(args.dateModified ? { dateModified: args.dateModified } : {}),
		...(args.image ? { image: args.image } : {}),
		author: personRef,
		publisher: personRef,
	};
}

/** BreadcrumbList schema. items are in order from root. */
export function breadcrumbLd(items: Array<{ name: string; path: string }>) {
	return {
		"@type": "BreadcrumbList",
		itemListElement: items.map((item, i) => ({
			"@type": "ListItem",
			position: i + 1,
			name: item.name,
			item: `${SITE_URL}${item.path}`,
		})),
	};
}
