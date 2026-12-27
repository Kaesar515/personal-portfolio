# Deployment Guide

## Vercel Configuration

Connect the intended repository and configure the production branch deliberately. The build command is `npm run build`; the frontend output directory is `dist`. The serverless endpoint is `api/send-message.js`, which imports the shared server-only contact handler. Use Node.js 24.x consistently with the package requirements.

Set your own values for the variables in the [README](../ReadMe.md#configure-contact-delivery). Configure the correct Preview and Production scopes, including any branch overrides. Server-only values must not become browser-exposed `VITE_*` variables. Set an allowed sender on a verified Resend domain.

The public hCaptcha site key is substituted at build time. Server keys are runtime configuration. Create a new deployment after configuration changes; changing a dashboard value does not alter an already compiled frontend.

## Static routes

Vercel clean URLs serve built pages such as `/projects/isearch` and `/de/projects/isearch`. Keep the API route independent. Avoid a catch-all rewrite to the homepage. On a hosted preview check direct visits, refresh, a nonexistent project (404), both language roots, the sitemap, robots.txt and the contact API with safe test inputs. Confirm preview indexing protection separately from the production domain. Verify the canonical host and metadata before submission to any search service.

## Preview and Production

A branch deployment can be Preview even if its commit also exists on `main`. A successful build or GitHub status does not establish which deployment serves the custom domain. Inspect the actual environment/state and intended domains in Vercel before promotion.

Promotion to Production uses Production settings. Verify those scopes and permitted hCaptcha hostnames rather than assuming Preview success proves Production delivery. See Vercel's [environment documentation](https://vercel.com/docs/deployments/environments) and [promotion instructions](https://vercel.com/docs/deployments/promoting-a-deployment).

The existing `vercel.json` supplies frontend route fallback. The serverless contact API must still resolve as an API endpoint. Check both after deploying, including direct URL refreshes.

## Keep Private Inputs Out

`.vercelignore` excludes local environment files, private project/audit records, deployment linkage, backups and generated dependency/build folders from CLI upload inputs. Git ignores do not erase history and should not be treated as the only deployment boundary.

Never put credentials, personal mailbox details, private reports or backup files in `public/`; assets there are served directly. Inspect the actual deployment inputs and compiled output. Use your own identity, providers and legal information when adapting the portfolio.

## Acceptance Checklist

- Confirm the deployed SHA, environment, runtime and intended custom domain.
- Directly open and refresh `/impressum`, `/privacy`, `/quick-contact` and a project route; confirm the rendered content, not just an HTTP 200 fallback.
- Verify English/German navigation, footer discovery, keyboard controls, mobile layout and reduced motion.
- Check missing-configuration behavior safely. With authorized real credentials, complete a challenge and submit one nonsensitive owner-controlled test message.
- Verify receipt and reply destination. Do not infer delivery from the widget or a frontend-only test.
- Check browser/network errors and ensure no server secrets are present in source maps, browser assets or responses.
- Confirm provider settings and disclosures accurately reflect the actual service; local checks do not certify legal completeness.

Avoid publishing private incident details or credentials in CI/deployment logs. Record operational evidence privately and use [Security](../Security.md) for reporting.
