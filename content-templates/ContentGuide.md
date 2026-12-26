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

## Articles

Set a publication date as YYYY-MM-DD. Supply an English title, summary and En.md. Add German copy and De.md for a translated article. The reader falls back to English if German is missing. Check the displayed language before release.

## Preview

Separate blocks with blank lines. The renderer supports paragraphs, level-two and level-three headings and unordered lists. Inline Markdown links are plain text. Run `npm run build` and preview the card, detail page, galleries and both languages. Confirm that every image and recording is appropriate for public display.
