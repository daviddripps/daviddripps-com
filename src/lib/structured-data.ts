import { SITE_URL } from "../config";

export const PERSON_ID = `${SITE_URL}/#person`;
export const ORG_ID = `${SITE_URL}/#organization`;

/** Reference node pointing at the sitewide Person. */
export const personRef = { "@id": PERSON_ID };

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
