# Build and Development Guide

## Prerequisites

Use Node.js 24.x, npm and the root `package-lock.json`. Run `npm ci` for a reproducible installation. Do not copy `node_modules` between Windows and Linux; the bundler installs the appropriate native packages for each system.

The styling build uses Tailwind CSS 4 through its Vite plugin. Browser minimums are Safari 16.4, Chrome 111 and Firefox 128; see the [upstream requirements](https://tailwindcss.com/docs/upgrade-guide#browser-requirements). Older browsers are outside this styling version's supported range.

No database, visitor account, global Vercel CLI or paid service is needed to view the frontend locally. Real contact delivery requires your own provider accounts and verified sender.

## Development Modes

- `npm run dev` starts Vite and the local Express API together.
- `npm run dev:vite` starts only Vite on loopback. Its `/api` proxy expects the local API on port 3001.
- `npm run dev:server` starts the Express API on `127.0.0.1`, with `PORT` optionally changing its listener port. If changing the port, update the Vite proxy intentionally.
- `npm run build` builds the browser assets and a temporary renderer in `dist-ssr/`, writes static English and German pages to `dist/` and verifies search metadata. Publish only `dist/` as the frontend.
- `npm run check:search` repeats the sitemap, canonical URL, alternate language, structured data, asset and internal link checks on the latest build. Rebuild after edits. Use the preview command for a real initial HTML response, since development mode renders on the client.
- `npm run preview -- --host 127.0.0.1` serves the built frontend and does not create a serverless contact function.

For a local phone review, run `npm run build -- --mode review` followed by `npm run preview -- --mode review --host <private-ip> --port 4180 --strictPort`. Open the printed address from a phone on the same local network. Review and release builds use the same project cards and published articles.

Use the address printed by the running server. A free frontend port may differ from Vite's usual default; do not assume a previously started preview is still running.

Use the [content templates and publishing guide](../content-templates/ContentGuide.md) to add a project or article. The build validates the published collections.

## Environment Files

The [README table](../ReadMe.md#configure-contact-delivery) lists required names and visibility. Use `.env.development.local` for the combined development workflow. Express also reads `.env`; the Vercel adapter reads the environment-specific local file when present, while hosted settings normally come from the platform.

Do not commit local environment files. `.env.example` contains placeholders, not working credentials. The sender must belong to your verified Resend domain. Set `FROM_EMAIL_ADDRESS` explicitly when adapting the project; the existing source fallback belongs to the original portfolio.

Vite substitutes `VITE_*` variables during development/build. Restart development or rebuild after changing the public site key. Never expose the hCaptcha verification secret or Resend key through that prefix.

## CAPTCHA and Contact Testing

Before activation, test both contact pages in fresh browser profiles. The email link must work without loading hCaptcha. No CAPTCHA scripts, frames or provider requests should appear before the explicit choice. With a configured site key, activation opens the verification dialog. Verify that withdrawal clears the token and removes the frame without losing form text. Try expiry, retry, navigation and Escape. Check EN/DE switching, reload and QR entry without language cookie or local storage.

Without the public site key, activating the control shows an unavailable notice and leaves the direct email option accessible. With missing backend settings, the API returns `SERVICE_UNAVAILABLE` before contacting providers. These are intentional fail-closed states.

hCaptcha restricts local hostnames. Consult its [local development guidance](https://docs.hcaptcha.com/#local-development). A permitted hostname mapped to loopback and appropriate provider configuration may be necessary; alternatively use a configured hosted preview. Do not disable server verification or deploy an always-passing test key to make production appear functional.

Run `npm test` for controlled application checks. For an authorized live test, use a sender you control and nonsensitive text; confirm UI feedback, receipt and reply destination. A checked CAPTCHA alone proves neither server configuration nor delivery. Do not use someone else's address or send unsolicited test mail.

## Checks and Common Problems

```bash
npm test
npm run lint
npm run build
npm audit --omit=dev
npm audit
```

- A working static preview with failed sending usually needs the correct API runtime/configuration, not a frontend-only rebuild alone.
- `SERVICE_UNAVAILABLE` means missing required server configuration. Do not debug it by posting secret values.
- `CAPTCHA_FAILED` means unsuccessful or malformed verification. `CAPTCHA_UNAVAILABLE` covers provider/network failure, including deadline expiry.
- `EMAIL_UNAVAILABLE` means delivery could not be confirmed by the email provider. Avoid blindly repeating a real submission if its final delivery state is uncertain.
- Native bundler errors after moving installations between systems usually need a clean install on the target platform, preserving the lockfile.

Use [DeploymentGuide](DeploymentGuide.md) for hosted environment scopes and direct-route verification. Use [Security](../Security.md) for private reporting.

## Styling Compatibility

`src/index.css` retains the established palette, font stack, absolute line heights, gradient interpolation, gallery-icon shadow and base control styles during the Tailwind 4 migration. `tailwind.config.js` supplies the existing custom animations and blur settings. Source discovery is restricted to `src/` and `index.html`; private records are not styling inputs. Keep those compatibility values when changing dependencies, and compare English/German routes at mobile, tablet and desktop widths.
