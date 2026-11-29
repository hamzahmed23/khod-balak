# Security

## Design

- Provider credentials stay on the server. The repository contains no signed APK, private deployment access capability or signing key.
- Optional message analysis and site-data checks require explicit per-request consent and same-origin JSON POSTs.
- Input/body limits, timeout limits, reviewed output templates, exact evidence validation and no-store responses.
- Fixed-source DNS/RDAP calls only. No request to the submitted host, no site-page scripts, no cookies, no redirect following. DNS rebinds of a submitted host cannot redirect the checker into an internal target because it never connects to that host.
- D1 stores release/policy versions and time-bucket aggregate budget counters, not submitted text, URLs, outputs or visitor identifiers.
- Public deployment needs no cookie; old private access paths return 404. The optional preview access gate uses Secure/HttpOnly/SameSite=Lax host-only cookie. Lax supports first-open navigation from messaging links. Gate links are shareable capabilities, not identity authentication.
- Android shell disables debugging, cleartext, mixed content, third-party cookies, content access and JavaScript bridges, with exact-host request restrictions.

## Coverage and limits

This is not an independently audited security product. Cloudflare per-IP rate-limit bindings are approximate, so atomic D1 counters enforce shared AI/domain budgets. Providers can be unavailable; source errors remain unavailable, never successful safety verdicts. A no-signal result does not authenticate a sender or website. Physical Android device tests remain outstanding.

An access token embedded in any private preview APK is extractable. That APK must not be published or treated as an identity-private credential. Public deployment requires removing/rotating private capabilities and reviewing abuse controls. Do not disable Play Protect to install a build.

## Reporting an issue

Do not post secrets, private messages, exploit payloads against live services, or private access URLs in public issues. Reproduce locally with fictional data, describe the affected component and expected behavior, and keep real credentials out of screenshots and logs. Rotate exposed secrets before sharing evidence.
