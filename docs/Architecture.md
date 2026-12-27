# Architecture

## Browser Application

`src/main.jsx` hydrates the HTML produced by `src/prerender.jsx` and mounts React directly during development. Both use the same components and translations. `src/App.jsx` provides the shared background, navigation, footer, route titles and route table.

| Path | Content |
| --- | --- |
| `/` | Home with selected work, About, Blog and Contact |
| `/projects` | Filterable project collection |
| `/about`, `/contact` | Biography and contact form |
| `/writing`, `/writing/:slug` | Blog index and bilingual article |
| `/projects/:slug` | Project detail and gallery |
| `/impressum` | Legal Notice |
| `/privacy` | Privacy information |
| `/quick-contact` | AJ contact card with a QR code and links to LinkedIn, GitHub, email and Home |
| Other paths | Not-found view |

The table lists base paths. German pages use the same paths under `/de/`, except for the two German-only legal pages which retain their original URLs. The address controls the language. The language switch preserves the query string and section hash. Internal links use `SiteLink.jsx`. The existing QR destination remains valid and opens in English. Navigation on shared legal pages can use the language of the current routing history entry. Language selection never reads or writes cookies or local storage.

`scripts/generate-pages.mjs` builds both targets with Vite. It writes one HTML document per route, a 404 page, robots.txt and sitemap.xml. `src/lib/metadata.js` shares title, description, canonical, language, social and JSON-LD logic across first load and navigation. `src/data/search.json` holds titles and non-project summaries. Project summaries come from project.json. The Blog archive and published articles are indexed as language pairs. Posts identify the author via BlogPosting. Quick Contact and the empty archive use noindex. Drafts stay outside the build. The two legal pages stay outside the curated sitemap.

Home and project sections use hash links. Each folder in `src/content/projects` supplies metadata, localized card copy, English and German Markdown, and local media. `src/data/projectsData.js` resolves the assets and sorts pinned work by featuredOrder. The detail page places motivation before the gallery and approach and results after it. Bottom navigation follows the full collection order. The iSearch chart reads paired lookup times from the project metadata. Shared interface text comes from `public/locales`.

The canvas background owns its animation/listeners and removes them on cleanup. The reduced-motion setting slows the fabric, shortens text and card movement and keeps long anchor jumps instant. Both builds use the same heading reveals, scroll cues and page fades. Gallery content is portalled outside inert background content so keyboard focus can stay in the dialog.

## Contact Boundary

Quick Contact displays a static local asset, `public/quick-contact-qr.svg`. It encodes `https://aliajib.com/quick-contact` directly. If the destination changes, regenerate the symbol and verify the decoded URL on desktop and phone layouts. Editing its SVG title alone does not change the encoded destination.

`ContactPage.jsx` collects fields and a challenge token. It sends JSON to `/api/send-message`. `src/lib/contact-validation.js` defines limits shared with the form and normalizes server input before any provider call.

The runtime adapters are small:

- `server.js` loads local configuration, configures loopback-only Express listening and JSON body parsing and handles malformed JSON.
- `api/send-message.js` loads environment-specific configuration for the Vercel adapter.
- `server/contact-handler.js` handles method/input/configuration checks, hCaptcha verification, escaped email construction, Resend delivery and generic error mapping for both adapters.

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as Contact API
    participant H as hCaptcha
    participant R as Resend
    B->>A: Fields and challenge token
    A->>A: Validate input and server configuration
    A->>H: Verify token with server secret
    H-->>A: Verification result
    A->>R: Escaped message and reply address
    R-->>A: Delivery API result
    A-->>B: Success or generic error code
```

Only a literal successful verification result permits email sending. Each provider request has a ten-second application deadline; the browser recovers from a stalled connection after thirty seconds. Failure to verify or deliver produces a controlled error; raw provider details and secret values are not returned to visitors. The application does not store contact messages in a database.

## Configuration, Content and Trust

Only public `VITE_*` settings belong in the frontend. Server secrets are read at request time and remain server-only. Both adapters must preserve the same input/escaping/reply-address invariants; backend regressions exercise both with intercepted providers.

The project renderer displays localized text, headings and lists without interpreting HTML. The build checks media filenames, matching caption counts and project link formats. A new content source would require a separate trust/validation review. Existing legal pages describe this portfolio's operator/providers and must be replaced with accurate information by anyone adapting the site.

Quick Contact and social links are ordinary public navigation. They do not embed social feeds or provide access control. External email hosting/provider retention, account settings and contractual arrangements are not enforced by this application.

## Styling Build

Tailwind CSS 4 runs through `@tailwindcss/vite`. The CSS entry explicitly scans only `src/` and `index.html` and loads the existing custom animation/blur configuration. A small compatibility theme preserves the prior palette, fonts, absolute line heights and base controls; this avoids changing the portfolio layout as a dependency update. The canvas background remains an independent React component and retains its existing motion and pointer handling.

## Contact consent

The contact page renders a local choice before loading the provider. SpamProtection mounts the hCaptcha widget and script inside a disposable same-origin frame only after activation. The frame separates the script lifetime from the rest of the app. It is not a security sandbox. React removes it on withdrawal, expiry, failure, submission completion or page exit. A current-attempt guard ignores obsolete callbacks. Consent is not persisted across visits. The existing server verification remains mandatory. Direct email is independent of the form.
