# Deployment

1. Install Node 22+, run `npm ci` and `npm test`.
2. Copy `wrangler.example.jsonc` to ignored `wrangler.jsonc`. Configure your own account, D1 database and rate-limit namespace IDs.
3. Initialize `server/schema.sql` locally and remotely. The seed release is a draft with no APK URL.
4. Add `GROQ_API_KEY` using Wrangler's secret command. Keep AI off until consent, rate limiting and D1 quota counters are tested. The strict shared AI budget is enforced regardless of preview/public mode and fails closed without D1.
5. The example uses `PREVIEW_REQUIRED=false` and `DOWNLOADS_ENABLED=false`. To use a private preview, set `PREVIEW_REQUIRED=true` and add a `PREVIEW_ACCESS_TOKEN` server secret. Its `/access/` route establishes a Secure/HttpOnly/SameSite=Lax cookie. This is a shareable capability, not identity authentication. Never include a capability in a public APK.
6. For public release, remove the preview secret, set `PREVIEW_REQUIRED=false` and verify that old access paths return 404 without setting a cookie. The old `/khod-balak-preview.apk` path is always denied. Stage a verified token-free APK as `public/khod-balak.apk`, store its version and SHA-256 in an approved release row, then enable `DOWNLOADS_ENABLED=true`. Both the download route and release metadata fail closed while downloads are disabled.
7. Run `wrangler deploy --dry-run` before deployment. Review provider terms, free quotas, privacy copy, retention settings and current Android requirements. No paid fallback is included.
8. Test anonymous access, consent, origin checks, source timeouts, budget exhaustion, exact download integrity and an Android device. Keep signing keys outside git.

## Layout

- `public/`: app assets; `public/site/`: landing/privacy/scope pages.
- `server/worker.mjs`: public/optional-preview routes, consent, strict budgets, optional inference.
- `server/link-check.mjs`: DNS/RDAP/URL signals, fixed-source fetches only.
- `server/schema.sql`: release metadata and aggregate quota counters.
- `android/`: configurable shell and offline assets, no signing material.

The example has no credentials or account/database identifiers for the hosted service. Its AI and downloads remain disabled until configured. The hosted service still sends noindex headers; public access does not promise search-engine indexing.
