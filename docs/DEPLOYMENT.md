# Deployment

1. Install Node 22+, run `npm ci` and `npm test`.
2. Copy `wrangler.example.jsonc` to the ignored `wrangler.jsonc`. Choose your own account and D1 database. Replace the placeholder database ID, and allocate your own rate-limit namespace IDs.
3. Initialize `server/schema.sql` locally and remotely using Wrangler. The seed release is a draft with no APK URL. Only enable a release after verifying the exact signed artifact and its SHA-256.
4. Set `GROQ_API_KEY` and `PREVIEW_ACCESS_TOKEN` using Wrangler's secret command. Do not put their values in files committed to git. Keep AI off until rate limiting, quota counters and processing consent are tested.
5. `PREVIEW_REQUIRED=true` gates every route. Visit `/access/` followed by your private access token to establish the access cookie. That link is a shareable capability, not identity-bound authentication. Do not include it in a public APK.
6. `wrangler deploy --dry-run` checks packaging. A real deployment changes external state. Review data-provider terms, free limits, privacy copy, retention settings and current Android distribution requirements first.
7. Test unauthorized access, consent, origin checks, source timeouts, budget exhaustion, downloads and an actual Android device. Disable or remove preview capabilities before public distribution, using a separate reviewed public-access design.

## Layout

- `public/`: app assets; `public/site/`: marketing/privacy/scope pages.
- `server/worker.mjs`: gated routes, consent, D1 budgets, optional inference.
- `server/link-check.mjs`: DNS/RDAP/URL signals, fixed-source fetches only.
- `server/schema.sql`: release metadata and aggregate quota counters.
- `android/`: configurable Android shell and offline assets, no signing material.

The repository has no connection to the author's private deployment. The example is fail-closed until configured. No paid upgrade, retries or automatic fallback to another paid provider is included.
