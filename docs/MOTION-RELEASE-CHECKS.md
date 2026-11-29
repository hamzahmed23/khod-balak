# Motion landing release checks, 2026-11-29

The official page at https://khod-balak.haaamza639.workers.dev/site/ was deployed first, then checked before source publication.

## Results

- 98 automated tests pass, including scoped landing policy and unchanged stricter root-app policy.
- Chromium at 390 and 1280 pixels: no JavaScript/console errors, no horizontal overflow, video decoded and played, live links use the production app/APK/privacy/scope and GitHub destinations. No Vercel links remain.
- Reduced-motion: video hidden and all example scenes visible statically.
- All observed page requests are same-origin. No third-party script/font/media requests, forms, inline scripts or user-input parsing were added to the landing.
- Inline hero script extracted to `hero.js`. Inline JavaScript remains blocked. Inline styles are permitted only under `/site/` for animations. Video and fonts are same-origin only. Root/API policy is unchanged.
- Headers checked: CSP, frame denial, nosniff, no-referrer and disabled camera/microphone/geolocation permissions. CORS wildcard absent. Cross-origin API POST rejected with 403; missing consent rejected with 400. Loopback target rejected with 400. Existing quota tests fail closed; no live load test was performed.
- Sensitive-path probes (`/.env`, `/.git/config`, `/wrangler.public.jsonc`) return 404. Exact live-secret and credential-pattern source scan: zero findings.
- `npm audit` for the project and a separate pinned GSAP 3.12.5 / Lenis 1.1.14 audit returned zero known advisories. This is advisory coverage, not proof of safety; vendored script versions were inspected separately because the main package lock does not include them.
- Root app, release metadata and signed APK still work. Download SHA-256 remains `e2b28d365ee5eaab7dceb6d646b7649ecff67612a3b807c910f487cb61c30a51` (v0.9.2).
- Privacy/scope HTML paths preserve the hosting platform's clean-URL redirects and resolve to the existing pages.

## Fixes during integration

Extracted inline script, scoped animation/video policy rather than loosening the whole app, added the missing GitHub link, made previously inert hero feature icons link to the real app, removed a tracking query from the FTC reading link, added third-party rights notes and font/Lenis license files.

## Limits

This is a targeted source/configuration and live smoke check, not an independent audit or full penetration test. No exhaustive fuzzing, denial-of-service test, provider-infrastructure audit, Safari/iPhone test or physical Android-device test was performed. Public API quotas reduce abuse but do not authenticate browsers. Character artwork and source-video ownership/redistribution rights remain unverified and are excluded from the project MIT grant. See asset provenance notes.
