# Adding a project or article

Copy the appropriate template to a private folder under `content-drafts/`. Pick a stable lowercase, hyphenated slug. Only move a completed folder into `src/content/projects/` or `src/content/writing/` with status set to `published`. This includes the entry in the local build. Deployment is separate.

## Projects

1. Fill in the title, summary and individual contribution under both `copy.en` and `copy.de`. Use `personal` or `university` as the category. The first four technologies appear on the card.
2. **Pin a project on Home** by adding `"featuredOrder": 1` at the top level of its project.json. Use unique positive integers. Lower numbers appear first. To replace a pin, remove that field from the outgoing entry and reuse its number. No admin interface is needed.
3. Put images beside the metadata. Set `image` to a cover filename and list gallery filenames in `images`. Supply a matching caption for each image in each language, in order. For tall screenshots, use `"galleryShape": "portrait"` and omit the cover to show the first three screenshots side by side. Use lowercase filenames. Optional local MP4 playback uses `video`. Supply project-specific alternative text and playback labels when adding another recording.
4. Only set `githubUrl` for a public repository. Optional `links` items have `href`, `en` and `de` fields. Choose HTTPS or an internal project route. Test the actual destinations.
5. Write En.md and De.md with three level-two headings for motivation, approach and results. These enable the project section navigation when a gallery exists. State the practical goal and learning question before the gallery. Use the contribution on the card to distinguish overall ownership from a specific team role. The iSearch comparison uses its own benchmark data and scope text. Only reuse that chart for matching test conditions.

Before adding another project, read the opening and closing paragraphs together. The first should explain the goal and what the author wanted to learn. The last should show what happened, with enough context to judge the result. In between, use a real decision and the constraint behind it. Give solo work its full scope and separate a team outcome from individual contributions. Check that the same person did the same work in both languages.

The project category is displayed diagonally across the upper-right corner of card images. Check that the main evidence remains visible in both languages.

If a project has an original icon, put it beside project.json and set `"icon": "icon.png"`. A shared file in public can be referenced as `"/portfolio-favicon.png"`. The same icon appears beside the title on cards and detail pages. Omit the field for projects without a mark.

## Search and link previews

Add an entry under `titles` in `src/data/search.json`. The English path is the key for both titles. For a hypothetical project called Trail Log, that entry would look like this.

```json
"/projects/trail-log": {
  "en": "Trail Log – Offline Hiking Maps – Ali Ajib",
  "de": "Trail Log – Offline-Wanderkarten – Ali Ajib"
}
```

Use a concise, accurate topic that readers might search for. The card summaries supply the two search descriptions. Add relevant tools by their actual names where they explain the work. The German URL, alternate links, canonical addresses, site map and project markup are generated automatically. Keep descriptions consistent with the visible story and preserve team credit.

For an approved cover, check a wide crop for private details, then add the slug to the reviewed covers in `src/lib/metadata.js`. Use a matching caption. If a cover would crop badly, leave it out or use an approved square icon. Check the source language list there if the project uses a new programming language.

## Articles

Use the Blog template and the published second-screen article as examples. Keep drafts outside src/content. Add both En.md and De.md. Use the actual publication date (YYYY-MM-DD) at release, and set modified only for a later revision. Preserve /writing/<slug> and /de/writing/<slug>.

Start with a short introduction and use ## headings for the remaining sections. Give each section, including the introduction, a stable ID in sections. Supply matching desktop and short mobile labels per language. Use [photo 1], [photo 2] and so on as standalone blocks in order. Add dimensions, descriptive alt text and captions. Place reviewed WebP copies in public/blog/<slug>/, remove identifiers and metadata, and select a zero-based cover index. Check the actual wide sharing crop. For a safety notice, prefix the heading and following paragraph with > on consecutive lines. Keep hazardous work descriptive and direct readers to qualified help.

Use natural terms that describe the problem and the tools. Add localized titles and descriptions under /writing/<slug> in src/data/search.json. Check the archive description when the mix of topics changes. Verify the headline, author, dates and image in BlogPosting, social cards, sitemap, canonical URLs and reciprocal alternates. Confirm both language files survive deployment filtering. Review a direct visit without JavaScript and a visit from the homepage.

## Preview

Separate blocks with blank lines. The renderer supports paragraphs, level-two and level-three headings and unordered lists. Blog paragraphs support inline HTTPS links. Project paragraphs remain plain text. Run `npm run build` (includes `npm run check:search`) and preview the card, detail page, galleries and both languages. Confirm that every image and recording is appropriate for public display.
