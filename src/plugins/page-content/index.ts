import { definePlugin } from "emdash";

const text = (action_id: string, label: string) => ({ type: "text_input" as const, action_id, label });
const listFields = [
	text("heading", "Heading"),
	text("link_label", "Archive link label"),
	text("empty", "Empty message"),
];

export function createPlugin() {
	return definePlugin({
		id: "page-content",
		version: "1.0.0",
		admin: {
			portableTextBlocks: [
				{ type: "recentProjects", label: "Recent projects", category: "Homepage", fields: listFields },
				{ type: "recentWriting", label: "Recent writing", category: "Homepage", fields: listFields },
				{
					type: "authorProfile",
					label: "Author profile",
					category: "Homepage",
					description: "Write the biography in the paragraphs following this block.",
					fields: [
						text("heading", "Heading"),
						{ type: "media_picker", action_id: "portrait", label: "Profile photo", mime_type_filter: "image/" },
						text("portrait_alt", "Photo description"),
						text("x_url", "X URL"),
						text("youtube_url", "YouTube URL"),
						text("instagram_url", "Instagram URL"),
						text("linkedin_url", "LinkedIn URL"),
					],
				},
			],
		},
	});
}
