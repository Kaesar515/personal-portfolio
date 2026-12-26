# Ali Ajib · Personal portfolio

[Visit aliajib.com](https://aliajib.com/) · [Architecture](docs/Architecture.md) · [Build guide](docs/BuildGuide.md) · [Deployment](docs/DeploymentGuide.md)

I built this portfolio to share my software projects in English and German and to learn how to deploy a website myself.

A demo can show iSearch opening the right PDF. How often does it find the right page? That’s the kind of question I wanted the project pages to answer. Alongside the screenshots, I explain what I tried, how I checked the results and what still needs work.

<p align="center">
  <a href="src/content/projects/personal-portfolio/desktop.webp"><img src="src/content/projects/personal-portfolio/desktop.webp" width="75%" alt="Desktop homepage with the interactive background, introduction and portrait side by side"></a>
  <a href="src/content/projects/personal-portfolio/phone.webp"><img src="src/content/projects/personal-portfolio/phone.webp" width="21.66%" alt="Phone homepage with the portrait above the project and contact links"></a>
</p>

## Project stories

| Project | A decision or result | Read |
| --- | --- | --- |
| iSearch | I changed how the Windows app combines text and visual matches. When I replayed 27 queries, the right page made the top three in 15 cases, up from 12. [Watch the demo](src/content/projects/isearch/search.mp4). | [English](src/content/projects/isearch/En.md) · [Deutsch](src/content/projects/isearch/De.md) |
| QtO | An on-device language model can finish processing a note after I’ve edited it. The Android app checks which version the model read before showing a suggestion. | [English](src/content/projects/qto/En.md) · [Deutsch](src/content/projects/qto/De.md) |
| SUMO Live Simulation | I integrated the Java simulation wrapper with our team’s interface. We used one snapshot per step so the map and traffic statistics describe the same moment. | [English](src/content/projects/traffic-simulation/En.md) · [Deutsch](src/content/projects/traffic-simulation/De.md) |
| RTS-Schedule | I replaced a spreadsheet with a browser exercise that lets students draw a CPU schedule and find the first point where it differs from the computed answer. | [English](src/content/projects/rts-schedule/En.md) · [Deutsch](src/content/projects/rts-schedule/De.md) |
| QtO website | I used one interactive note to explain the app in four languages. The Arabic version made me rethink how the steps read from right to left. | [English](src/content/projects/qtoapp-web/En.md) · [Deutsch](src/content/projects/qtoapp-web/De.md) |
| Personal portfolio | I tested what happens when someone presses Send and the email provider never replies. | [English](src/content/projects/personal-portfolio/En.md) · [Deutsch](src/content/projects/personal-portfolio/De.md) |

## How the site works

I built the interface with React, Vite and Tailwind CSS.

- **Keep the text readable over motion.** The [canvas background](src/components/layout/background/PortfolioFabric.jsx) uses a mask that softens the lines behind the text. With reduced motion enabled, the background moves more slowly and text travels a shorter distance.
- **Give long pages a visible reading order.** About and the project pages share a [section timeline](src/components/layout/SectionRail.jsx). It tracks the current section and moves from the left margin to below the header on smaller screens.
- **Keep each project in one place.** A [project folder](src/content/projects/isearch/) holds the English and German stories, screenshots and metadata. The same data supplies the project card and detail page. Setting `featuredOrder` pins the card to the homepage.

To add a project, start with the [project template](content-templates/project/) and [content guide](content-templates/ContentGuide.md). The [build checks](scripts/verify-content.mjs) catch missing translations, mismatched captions and duplicate pin positions.

## Run locally

Use **Node.js 24.x** and npm. From the repository root, run

```sh
npm ci
npm run dev:vite
```

Open the address Vite prints in the terminal. You can browse both languages, the project galleries and the Quick Contact card without setting up any external services.

## Configure contact delivery

Email delivery is optional for local development. To enable it, copy [`.env.example`](.env.example) to `.env.development.local` and supply your own values. Keep the local file out of Git.

| Variable | Where it is used | Purpose |
| --- | --- | --- |
| `VITE_HCAPTCHA_SITE_KEY` | Browser | Public site key for the hCaptcha widget |
| `HCAPTCHA_SECRET_KEY` | Server | Verify the challenge response |
| `RESEND_API_KEY` | Server | Authorize email delivery |
| `FROM_EMAIL_ADDRESS` | Server | Sender on your verified Resend domain |
| `TO_EMAIL_ADDRESS` | Server | Inbox that receives messages |

Use `npm run dev` to start Vite and the Express API together. See the [local testing guide](docs/BuildGuide.md#captcha-and-contact-testing) for hCaptcha hostname requirements. Only the public site key belongs in the browser bundle.

Both Express and the Vercel function call the same [contact handler](server/contact-handler.js). It validates the fields, verifies the CAPTCHA and escapes visitor text before formatting the email. Each provider request has a ten-second timeout. If delivery cannot be confirmed, the form reports an error.

## Checks

```sh
npm run lint
npm test
npm run build
```

The [contact tests](tests/contact-api.test.mjs) simulate provider responses, including stalled requests, against both server entry points. They send no email. The build validates the content and writes the frontend to `dist/`. Before release, check both languages on desktop and phone and confirm that a test message reaches the intended inbox.

[Contributing](Contributing.md) · [Report a security issue privately](Security.md)

## License and assets

Original code is available under [PolyForm Noncommercial 1.0.0](LICENSE), copyright Ali Ajib. See the license for the required notice and permitted uses. For commercial permission, contact [Ali Ajib](mailto:contact@aliajib.com).

Personal artwork, project screenshots, recordings, third-party marks and dependencies have separate terms. See [asset licensing](docs/AssetLicensing.md) and [third-party notices](docs/ThirdPartyNotices.md). Earlier versions retain the terms under which they were granted.
