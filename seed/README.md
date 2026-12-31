# EmDash seed and live content

EmDash uses `seed.json` to initialize an empty database. Keep local schema definitions and example entries here for fresh installs. Updating a fixture does not update the live site.

Manage production entries and fields in the EmDash admin or through an authenticated EmDash client targeting `https://daviddripps.com`. Read the latest entry and use its revision when editing to avoid overwriting changes from another editor. Check the status in the live collection before assuming a local example is published.

## Page inventory

The active seed supplies Home and the artwork entries for Projects, Writing and 404. The Projects and Writing collections supply detail pages. The About section lives on Home.

[The consulting archive](archive/consulting.json) preserves the original menu definitions and five retired page fixtures outside the active seed. Their statuses describe the snapshot. To recover a page, copy its record into `content.pages` as a draft and review its links before publishing. AI Visibility, Insights and Contact had menu links only in this seed.
