# Ali Ajib — Personal Portfolio

A bilingual portfolio built with React, Vite and Tailwind CSS. It presents projects and background in English and German, with a contact form and a Quick Contact page.

[Website](https://aliajib.com) · [Build guide](docs/BuildGuide.md) · [Architecture](docs/Architecture.md) · [Deployment](docs/DeploymentGuide.md)

## Features

- Responsive home, biography and project views.
- English and German translations with saved language selection.
- Interactive canvas background and a reduced-motion alternative.
- Contact form with server-side hCaptcha verification and Resend email delivery.
- Legal Notice, privacy and Quick Contact routes.

## Requirements

- Node.js **24.x** and npm.
- Git, if cloning the repository.
- A modern browser: Safari 16.4+, Chrome 111+, or Firefox 128+, matching [Tailwind CSS 4 requirements](https://tailwindcss.com/docs/upgrade-guide#browser-requirements).
- Your own hCaptcha and Resend configuration for real contact delivery. The portfolio can be viewed without these credentials.

The application uses React 18, React Router, i18next, Vite and Tailwind CSS. Exact versions are recorded in `package-lock.json`.

## Run Locally

```bash
git clone https://github.com/Kaesar515/personal-portfolio.git
cd personal-portfolio
npm ci
npm run dev
```

Open the frontend address printed by Vite. `npm run dev` starts Vite and the local Express contact API together; the API defaults to port 3001.

Without a configured public hCaptcha site key, the form shows email fallback guidance. Without the required backend settings, submissions receive a controlled service-unavailable response. No provider credentials are included in this repository.

### Configure Contact Delivery

Copy `.env.example` to the ignored `.env.development.local` file, then enter your own values:

```bash
cp .env.example .env.development.local
```

PowerShell:

```powershell
Copy-Item .env.example .env.development.local
```

| Variable | Purpose | Visibility |
| --- | --- | --- |
| `VITE_HCAPTCHA_SITE_KEY` | Identifies your hCaptcha site; configure permitted hostnames | Public, compiled into the browser bundle |
| `HCAPTCHA_SECRET_KEY` | Verifies challenge tokens | Server only |
| `RESEND_API_KEY` | Authorizes email delivery | Server only |
| `TO_EMAIL_ADDRESS` | Your receiving mailbox | Server only |
| `FROM_EMAIL_ADDRESS` | Sender on a domain verified with your Resend account | Server only |

Restart development after changing configuration. Never put a private key in a `VITE_` variable. hCaptcha has local-hostname restrictions; see the [build guide](docs/BuildGuide.md) before testing real verification locally. A configured hosted preview is often easier.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Frontend and local contact API |
| `npm run dev:vite` | Frontend only, bound to loopback |
| `npm run dev:server` | Local Express API |
| `npm test` | API regression tests with dummy configuration and intercepted providers |
| `npm run lint` | Source lint checks |
| `npm run build` | Production frontend bundle in `dist/` |
| `npm run preview -- --host 127.0.0.1` | Preview the built frontend; does not provide the contact API |
| `npm audit --omit=dev` | Check runtime dependency advisories |
| `npm audit` | Check runtime and development dependency advisories |

Automated API tests send no real email and do not solve CAPTCHA challenges. Real delivery needs separate account configuration and an owner-controlled test.

## Project Map

```text
api/                  Vercel contact endpoint adapter
server/               Shared server-only contact processing
public/locales/       English and German translation data
src/components/       Portfolio, navigation, project and legal views
src/data/             Project metadata and image references
src/lib/              Shared contact input validation
tests/                Contact API regression tests
docs/                 Public setup, architecture and licensing guides
server.js             Local Express API adapter
```

Edit project entries in `src/data/projectsData.js` and corresponding text in both translation files. If adapting the site, replace the identity, images, social links, contact configuration and legal/provider details with your own accurate information. The author's address service and provider accounts do not transfer to a fork.

## Deployment

The project supports a Vercel frontend and serverless contact endpoint. Configure server secrets in the correct Preview/Production environments and redeploy after changes. A successful frontend build alone does not prove email delivery. Follow the [deployment checklist](docs/DeploymentGuide.md).

## Contributing and Security

See [Contributing](Contributing.md) for the development workflow and [Security](Security.md) for private vulnerability reporting. Do not post credentials or private messages in issues or pull requests.

## License and Assets

Original project code is available under **PolyForm Noncommercial License 1.0.0**, copyright Ali Ajib. See the full [LICENSE](LICENSE), including the required notice. This is source-available software. The license defines permitted purposes, including its personal-use and listed noncommercial-organization provisions; it does not require users to publish modifications.

Uses outside that grant require separate permission from the relevant rights holder. Contact **contact@aliajib.com** to discuss written commercial permission; no price or agreement is implied. Personal artwork/assets and third-party materials have separate terms in the [asset guide](docs/AssetLicensing.md). Older versions remain subject to the licenses validly granted for them. Use `main` for the current implementation; retained historical branches and tags represent earlier versions.

Dependency licenses and third-party rights remain their own. Review [asset and attribution information](docs/AssetLicensing.md) before copying images, screenshots, icons or branding. Do not assume that the author's personal identity or a third party's trademark may be used to imply endorsement.
