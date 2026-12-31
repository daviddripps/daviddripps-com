# Component library decision

Use built-in EmDash renderers wherever they cover the requirement. Keep shared Astro components for the site's layout, visual design and interactions.

[Task](https://app.notion.com/p/4467771f61e180ffbdf0e54791c8fbe0) · [Editorial design system, sections 05–06](https://app.notion.com/p/4467771f61e1809481c9cd9af079f165)

## EmDash first

Reviewed against EmDash 1.8.0. Before adding UI, search the [official documentation](https://docs.emdashcms.com/) and check the installed package’s public exports and prop types. Start with `emdash/ui`. Use a matching renderer directly inside shared UI or through a component that already uses it. Style with existing design tokens. Check the local catalog next. Document any remaining gap and obtain human approval for every new component before merge or release.

### Coverage of the 19 design responsibilities

| Responsibility | Use first | Site-specific work |
| --- | --- | --- |
| Site layout, header, copyright footer | [EmDashHead and optional body hooks](https://docs.emdashcms.com/plugins/creating-plugins/hooks/) for plugin contributions | Keep these in Base.astro. Body hooks are only needed for plugins that contribute body fragments. The layout owns navigation and copyright. |
| Container, section, section heading, divider | Existing layout, spacing tokens and border styles | Reuse layout styles inside shared components. A decorative rule needs no separate component. |
| Page title, introduction | PageTitle with [EmDash Image](https://docs.emdashcms.com/guides/media-library/) for featured art. Use PortableText for CMS rich text introductions. | Keep title composition and plain summaries in existing components. |
| Prose, inline links | [PortableText](https://docs.emdashcms.com/guides/querying-content/) handles headings, paragraphs, lists, quotations, links, images, galleries, video, code and tables. | EditorialEntry already uses it. Preserve default renderers. Add mappings only for unsupported content types. The exported Link expects a Portable Text mark definition. Use the layout’s native anchors for navigation. |
| Figure | Image for structured image fields and the default PortableText renderer for embedded images | Use EmDash’s built-in rendering for embedded figures and captions. |
| Metadata, entry list, writing entry, project entry, empty state | [EmDash content queries](https://docs.emdashcms.com/guides/querying-content/) supply records. EntryList already renders both collections, dates, optional details and empty messages. | Keep one list implementation. EditorialEntry handles individual records. |
| Button | Existing button styles and native controls inside shared UI | Use buttons for actions and links for destinations. |

For a structured blocks field, check [Blocks and defineBlockComponents](https://docs.emdashcms.com/guides/blocks/) before building a dispatcher. Keep PortableText for rich text fields. For [widget areas](https://docs.emdashcms.com/guides/widgets/), search or comments, check WidgetArea, `emdash/ui/search` or `emdash/ui/comments` when those features are requested. Availability does not authorize raw HTML or new site features.

## How we chose

Give the most weight to how much work a library saves on the nine specified patterns. Require server-rendered content and links, keyboard access, visible focus and an accessible selected theme. Prefer direct use of Geist, Chivo Mono and the existing light and dark tokens, with minimal client JavaScript and maintenance. Keep component styles consuming semantic CSS properties from the [DTCG source and Astro translator](../src/ui/README.md).

| Option | What it saves | What remains |
| --- | --- | --- |
| Existing Astro and EmDash code | Reuses the shell, theme persistence, button styles, CMS rendering and post markup. No new dependencies. | Extract shared editorial patterns and close accessibility gaps below. |
| [Accessible Astro Components](https://github.com/incluud/accessible-astro-components) | Closest external fit. Provides Astro buttons, validated inputs, breadcrumbs and pagination. | The main gaps are editorial rows and artwork composition. Its strongest immediate benefit is form controls, which have limited use in the proposed pages. Revisit for a complex form or dialog. |
| [shadcn/ui](https://ui.shadcn.com/docs/installation/astro) | Editable controls and rich interactive widgets. React is already installed. | The documented Astro setup adds Tailwind here. We would maintain the copied controls and still build the editorial patterns. |
| [daisyUI](https://daisyui.com/docs/install/astro/) | CSS classes for common controls work with Astro markup. | The documented integration adds Tailwind and requires reconciling global styles, including the existing .btn class. The site already has these basic styles. |

## Using the components

| Pattern | Implementation | Usage |
| --- | --- | --- |
| Site header | src/ui/layouts/Base.astro | Site navigation wraps on small screens. The current link uses aria-current. |
| Page title | src/ui/components/editorial/PageTitle.astro | Pass the title and optional EmDash image. A missing image leaves a plain heading. Pass edit attributes for CMS titles. |
| Writing row | src/ui/components/editorial/EntryList.astro | Supply entries with title and href. Add description, date and readingTime when available. Use level 3 below an H2. |
| Project row | EntryList.astro | Add a separate repository URL. Entries sort newest first. Supply a project-specific empty message. |
| Article body | src/ui/components/editorial/EditorialEntry.astro and src/ui/styles/theme.css | Keep prose in the reading column. Portable Text retains its native image renderer. |
| Buttons and links | src/ui/layouts/Base.astro and src/ui/styles/theme.css | Use btn with btn-primary or btn-secondary on native links for navigation or buttons for actions. |
| Theme | src/ui/layouts/Base.astro | Light is the default. Light, Dark and System buttons expose the selected state with aria-pressed and persist it in a cookie. |

### EditorialEntry

Renders a single EmDash Project or Writing entry with its archive link, title, publication date and rich text. Pass the entry’s `data` and its `section` (`projects` or `writing`). The image and project repository link are optional. An empty body falls back to the excerpt. Tab reaches the archive, source and inline links in reading order. On narrow screens text wraps and code scrolls inside the reading column.

Preview a published entry at `/projects/<slug>` or `/writing/<slug>`. Human review pending before release.

### Page layouts and templates

Astro routes fetch live EmDash records, forward cache tags and handle redirects and status codes. EmDash supplies content renderers but does not choose the site’s page width. Templates in `src/ui/templates` compose the shared UI and select the layout.

- `Base` provides the default 1200px maximum for main content and navigation. The archive option controls spacing only. Home takes the Home page entry plus project and writing listings, ProjectIndex takes project rows, and NotFound supplies recovery links.
- `EditorialIndex` takes a writing or essays section and entry rows. Preview at /writing and /essays. Both use the same illustrated heading, list and section-specific empty message.
- `ProjectDetail` takes a project and related articles. It keeps the default width. `EditorialDetail` takes a writing record, canonical section and optional project. It uses `Reading`, which wraps the page content in a centered 720px column inside Base. Both delegate body rendering to EditorialEntry.
- Both widths include the page gutters and shrink to the viewport on mobile. Layouts add no keyboard controls. Tab follows the existing navigation, content links and recovery links in document order.

Review the homepage, indexes, detail pages and 404 in both themes at desktop and mobile sizes before approving the templates.

### Page artwork

The homepage uses a plain heading. Choose an image in EmDash under Pages → Page artwork for each slug (`projects`, `writing`, `essays`, `404`). Create a missing page with that slug and publish it. Project, article and essay details use their own Featured Image. Use a distinct image with a strong central band that can be cropped for desktop and mobile. Title images are decorative and the heading remains real text.

The route fetches the record and the template passes its media object to PageTitle. No layout selects artwork. Keep originals in EmDash Media, including for fresh installations. Seed data defines fields and records only.

### Home layout (approved by David on 2026-12-31)

Edit **Pages → Home → Content**. Keep the slug `home`. The heading, introductory paragraph and biography are ordinary rich text. The SEO panel controls the browser title and description. Page artwork is unused on Home.

The editor’s Homepage slash commands insert three Portable Text objects. Use them on Home, where the template has the live card data and profile design.

- **Recent projects** and **Recent writing** hold the heading, archive link label and empty message. Clear the label to hide the archive link. The lists use up to three published entries each. Writing excludes essays.
- **Author profile** holds the heading, optional portrait, alt text and social URLs. Clear a URL to hide its icon. Leave the photo empty for the silhouette. Write the biography in paragraphs immediately after the profile block.

The route retains the three query cache hints. Home renders the Content document in order. It passes consecutive prose to EmDash PortableText together to preserve marks and lists. In inline edit mode it hands the entire document to EmDash. The admin plugin supplies the three block forms. No additional fields are needed on Pages.

### Existing installations

Changing the seed does not migrate a live database. Before deploying, back up Home and any draft separately. Confirm the published Content contains the current heading, prose and all three objects. Keep the old Layout field until the previous template is out of service. After deployment, check the Home editor, public page and other Pages records before removing Layout. Removing a collection field deletes its values across the collection.
