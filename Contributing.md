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

## Rights and Reporting

Only contribute work you are entitled to share. Proposed original code contributions must be offered under the project's PolyForm Noncommercial 1.0.0 terms; read [LICENSE](LICENSE) and the separate [asset guide](docs/AssetLicensing.md). Submitting a change does not assign your copyright or automatically grant commercial relicensing rights beyond those terms. Any additional commercial permission needs explicit agreement with the relevant contributors.

Report suspected vulnerabilities privately through [Security](Security.md). Keep credentials and personal data out of public issues and reproduction examples.
