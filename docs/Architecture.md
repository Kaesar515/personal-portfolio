# Architecture

## Browser Application

`src/main.jsx` mounts the React application and initializes translation loading. `src/App.jsx` provides the shared background, navigation, footer, route titles and route table.

| Path | Content |
| --- | --- |
| `/` | Home, About, Projects and Contact sections |
| `/projects/:slug` | Project detail and gallery |
| `/impressum` | Legal Notice |
| `/privacy` | Privacy information |
| `/quick-contact` | Direct social-profile and email links |
| Other paths | Not-found view |

Home sections use hash links such as `/#about` and `/#contact`. They are not separate page routes. Project metadata lives in `src/data/projectsData.js`; translated content is served from `public/locales/en/translation.json` and its German equivalent.

The canvas background owns its animation/listeners and removes them on cleanup. Reduced-motion preference selects a static rendering path. Gallery content is portalled outside inert background content so keyboard focus can stay in the dialog.

## Contact Boundary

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

Translations and project HTML descriptions are trusted maintainer-controlled content. A new content source would require a separate trust/validation review. Existing legal pages describe this portfolio's operator/providers and must be replaced with accurate information by anyone adapting the site.

Quick Contact and social links are ordinary public navigation. They do not embed social feeds or provide access control. External email hosting/provider retention, account settings and contractual arrangements are not enforced by this application.

## Styling Build

Tailwind CSS 4 runs through `@tailwindcss/vite`. The CSS entry explicitly scans only `src/` and `index.html` and loads the existing custom animation/blur configuration. A small compatibility theme preserves the prior palette, fonts, absolute line heights and base controls; this avoids changing the portfolio layout as a dependency update. The canvas background remains an independent React component and retains its existing motion and pointer handling.
