# Ali Ajib · Personal portfolio

[Visit aliajib.com](https://aliajib.com) · [Build guide](docs/BuildGuide.md) · [Architecture](docs/Architecture.md) · [Deployment](docs/DeploymentGuide.md)

I built this site to show how my projects work and why I made particular decisions. Each project has an English and a German version, with screenshots, implementation notes and a section on what still needs work.

[![Desktop homepage with interactive fabric and links to the projects](src/content/projects/personal-portfolio/desktop.webp)](https://aliajib.com)

## Explore the projects

- [iSearch](src/content/projects/isearch/En.md) follows a Windows search from a remembered fragment to a page in a document. The case study includes a two-minute recording and a comparison of search results.
- [QtO](src/content/projects/qto/En.md) covers running a language model on Android, handling heat and checking that a suggestion still belongs to the current note.
- [SUMO Live Simulation](src/content/projects/traffic-simulation/En.md) shows how our university team passed a consistent frame of traffic data to JavaFX.

## How the site works

React and Vite serve a bilingual portfolio with a canvas background, responsive navigation and a reduced-motion mode. Each project lives in a folder with its own metadata, localized Markdown and media. The same card appears in the collection and, when pinned, on the homepage. See [the content guide](content-templates/ContentGuide.md) to add a project or article.

The contact form uses a server endpoint shared by local Express and Vercel. The handler validates input and verifies hCaptcha before requesting delivery through Resend. Credentials stay on the server.

## Run locally

Use Node.js 24 and npm. From the repository root, run

```sh
npm ci
npm run dev:vite
```

Open the loopback address printed by Vite. To test real contact delivery, follow the [environment setup](docs/BuildGuide.md) and use `npm run dev` to start the API as well. Keep local credentials out of Git.

## Checks

```sh
npm run lint
npm test
npm run build
```

The tests cover the contact API. The build validates content and writes the frontend to `dist/`. Check both languages, the phone layout, media and contact delivery separately before release.

[Contributing](Contributing.md) · [Report a security issue privately](Security.md)

## License and assets

Original code is available under [PolyForm Noncommercial 1.0.0](LICENSE), copyright Ali Ajib. See the license for the required notice and permitted uses. For commercial permission, contact [Ali Ajib](mailto:contact@aliajib.com).

Personal artwork, project screenshots, recordings, third-party marks and dependencies have separate terms. See [asset licensing](docs/AssetLicensing.md) and [third-party notices](docs/ThirdPartyNotices.md). Earlier versions retain the terms under which they were granted.
