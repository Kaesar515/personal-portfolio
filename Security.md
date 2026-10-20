# Security

## Report a Vulnerability

Send a private report to **contact@aliajib.com**. Use a descriptive subject, affected revision or URL, reproduction steps and the expected impact. Share only the minimum information needed to understand the issue.

Do not publish API keys, private messages, personal mailbox details or sensitive screenshots in issues or pull requests. If you encounter a credential, identify its location without copying its full value into the report. Do not use another person's account or send bulk contact-form requests to demonstrate impact.

No response-time guarantee or paid bounty is offered by this document. Please allow an opportunity to investigate before publishing exploit details.

## Scope and Expected Controls

The application serves static portfolio content and a public contact endpoint through Vercel; a local Express adapter supports development. There are no visitor accounts or application database.

Contact input is untrusted. Both server entry points must validate fields before provider calls, reject header line breaks, escape text inserted into HTML email, verify CAPTCHA and keep server credentials out of the browser bundle. Failure responses must not expose provider secrets or request contents. Provider requests have application deadlines; those deadlines do not replace hosting quotas or abuse controls.

Static translations and project descriptions are maintainer-controlled content. Do not load untrusted HTML into those sources or treat a proposed repository contribution as safe without review. A discreet Quick Contact link is public navigation, not access control.

## Testing and Limitations

API tests use dummy settings and intercept provider traffic. They verify application behavior, not live hCaptcha protection, email delivery or provider account security. Review current dependency advisories and account settings separately.

Only deliberately public settings, such as the hCaptcha site identifier, may be compiled into the frontend. Keep private keys in server configuration. An ignored file placed in `public/` can still become a served asset, so do not store private material there.

This document does not grant permission to attack production services, exclude otherwise valid security reports or certify that the site is legally or technically free of risk.
