# Contributing

This repository contains a personal portfolio. Keep contributions focused, explain the problem they solve and preserve the existing appearance unless a design change has been agreed in advance.

## Development

Use Node.js 24.x and the root npm lockfile. Follow [ReadMe](ReadMe.md) for setup and [BuildGuide](docs/BuildGuide.md) for contact configuration.

1. Create a branch for one clearly scoped change.
2. Read the relevant component and its callers before editing.
3. Update English and German translations together when a text change is needed.
4. Add a regression test for a real bug or security-sensitive behavior change. Avoid tests that merely repeat implementation details.
5. Run `npm test`, `npm run lint` and `npm run build`.
6. If a UI change is approved, check mobile, tablet and desktop layouts, keyboard use and reduced motion.

Keep comments short and explain non-obvious reasons or safety requirements. Avoid unrelated formatting, speculative abstractions and new dependencies for small tasks.

## Pull Requests

Describe the problem, resulting behavior and validation. Explain limitations or tests you could not run. Keep changes to dependencies and their lockfile together. Do not claim live email delivery from mocked API tests.

Never commit `.env` values, private mailbox addresses, account screenshots, deployment linkage, generated build/dependency folders or private project/audit records. Public CI must use dummy/intercepted provider tests, without access to production secrets. Do not import an older branch's history to work around a secret-scan failure.

## Public Repository Release Checklist

Treat every commit, branch, tag, issue, workflow log and uploaded artifact as potentially public, even while repository visibility is private.

1. Start from the current cleaned remote history. Keep old clones and backups private; do not merge their old ancestry into this repository. Transfer any needed old work as an inspected patch on a fresh branch.
2. Use a public GitHub noreply commit email. Review the exact staged changes and new files before committing. Add explicit paths; never force-add ignored private records.
3. Keep private development notes, task plans, audit evidence and backups out of the repository. `.gitignore` does not remove previously committed content, and private files must never be placed in `public/`.
4. Run the tests, lint, build and dependency checks. Scan the intended commit history and release files for secrets and private data; redact scanner output. Before changing visibility, review every retained branch and tag as well as GitHub account records.
5. Preserve the original background movement, pointer interaction, reduced-motion behavior and existing icons/layout unless an explicit change is approved. Verify actual browser behavior when changing animation, styles or related dependencies.
6. Push a focused branch first and inspect CI and the Vercel Preview. Updating `main` can deploy Production; promote only the verified revision and check the actual deployed routes, interaction and contact behavior.
7. Treat history rewrites, branch/tag deletion, account-record deletion and public visibility changes as separate maintainer decisions. Refresh remote refs before any approved rewrite and use exact expected-old-value protection. Never publish a raw backup or use a blanket mirror push.

Record release evidence privately. Do not publish credentials or incident details to explain a failed check. A clean scan or successful build is not proof of email delivery, provider configuration or complete removal of older GitHub copies.

The network canvas intentionally retains its original animation and pointer feedback even when the device requests reduced motion. Check that text and page fades still play with reduced motion, with less movement for headings, cards and the scroll cue. Verify native browser settings as well as explicit media modes; forcing normal motion alone does not prove the default experience works.

## Rights and Reporting

Only contribute work you are entitled to share. Proposed original code contributions must be offered under the project's PolyForm Noncommercial 1.0.0 terms; read [LICENSE](LICENSE) and the separate [asset guide](docs/AssetLicensing.md). Submitting a change does not assign your copyright or automatically grant commercial relicensing rights beyond those terms. Any additional commercial permission needs explicit agreement with the relevant contributors.

Report suspected vulnerabilities privately through [Security](Security.md). Keep credentials and personal data out of public issues and reproduction examples.
