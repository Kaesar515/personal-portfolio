# Adding a project or article

1. Copy `project` or `article` from this folder into `content-drafts/` for editing. Rename the copy to the intended URL slug, for example `my-project`. Keep the slug stable after publishing.
2. Fill the English title and summary in the JSON file. For a project, include what you contributed and the relevant technologies. Put the body in `En.md`. Add German copy under `copy.de` and optionally a `De.md` body. English is the fallback when a German translation is absent.
3. For a project with screenshots, put the image files beside the JSON. Add an optional `image` cover filename and list additional gallery filenames under `images`. The detail and card show a standalone cover when the gallery is empty. An optional `githubUrl` adds the source link. To feature the project on Home, add a unique positive `featuredOrder`.
4. For an article, add the publication date as `YYYY-MM-DD`.
5. When the entry is ready, set `status` to `published` and copy the folder into `src/content/projects/` or `src/content/writing/`. The collection and detail route come from the folder automatically.
6. Run `npm run build`. Preview the card, detail page and images. The build checks filenames, required text, links, dates and publish status. Keep other working drafts in `content-drafts/`.

Bodies support paragraphs, `##` and `###` headings, and unordered lists. Keep the first item short enough to scan in a listing.
