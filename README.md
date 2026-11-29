# Khod Balak

An Arabic-first second opinion before you act on a suspicious message or link. Local message checks, optional AI analysis and live domain metadata checks, with short screens and practical next steps.

**[Open the website](https://khod-balak.haaamza639.workers.dev/site/)** · **[Use the app](https://khod-balak.haaamza639.workers.dev/)** · **[Download Android v0.9.2](https://khod-balak.haaamza639.workers.dev/khod-balak.apk)**

The free hosted app needs no account. Its interface is Arabic; the source documentation is English.

## Official website

The official `/site/` landing now uses the Ronin character, scroll scenes and the video-ball loop. All media, fonts and scripts are self-hosted. The browser app at `/` and Android download remain separate and unchanged. See [landing deployment](docs/LANDING.md) and [asset provenance](docs/ASSET-PROVENANCE.md). The visual assets are not covered by the project MIT grant.

## Features

- **Message:** on-device rule checks, plus optional deeper AI analysis with consent for each submission.
- **Website:** URL structure checks, live DNS lookup and domain registration dates from RDAP when available.
- **Tips:** short guidance about verification codes, transfers and account security.
- **About:** privacy and check scope, with no account or stored message history.
- Arabic RTL, self-hosted Cairo font, fixed bottom tabs, a white/light-blue interface and red warnings.
- Reviewed action templates. AI findings must match exact input evidence internally. Results do not repeat private evidence or invent contact details.
- Android WebView shell with an exact-host allowlist and bundled local fallback.

| Message | Website | Tips | About |
|---|---|---|---|
| ![Message screen](docs/screenshots/check.png) | ![Domain check](docs/screenshots/link.png) | ![Tips](docs/screenshots/tips.png) | ![About](docs/screenshots/about.png) |

## Privacy

Local checks run in the page. Optional deeper analysis sends the submitted text through the service to Groq after consent. Website checks send the URL to the service and only the domain name to DNS and registration sources. Remove personal details and verification codes before submitting anything.

The app database stores release metadata and aggregate time-based usage counters, not submitted messages, URLs, results, user identifiers or IP addresses. There are no frontend ads or third-party analytics. Hosting and inference providers process connection and operational data under their own policies. Provider retention settings are an operator responsibility, not a guarantee made by this code.

## Free use and scope

Local checks have no daily count limit, with an 8,000-character input cap. Optional AI accepts up to 3,000 characters. The hosted service enforces shared budgets of 100 AI attempts/day, 20/minute and 100 website checks/hour, plus approximate per-IP limits. Budgets renew; local checks remain independent. There is no paid fallback.

Results describe signals, not a probability of fraud or a safety certificate. Domain age, DNS and HTTPS do not prove ownership. The service does not visit submitted websites, follow their redirects, scan files, verify senders or query reputation feeds. Confirm through an independent official channel before sending money or credentials.

## Development

Node.js 22 or newer is recommended.

```sh
npm ci
npm test
cp wrangler.example.jsonc wrangler.jsonc
# Create your own D1 database and configure its ID and rate-limit bindings.
npx wrangler d1 create khod-balak-metadata
npx wrangler d1 execute khod-balak-metadata --local --file server/schema.sql
npx wrangler dev
```

Use a local static server for local-only checks. API features need the Worker. The example disables AI and APK downloads and uses public access. An optional private-preview gate is available, but a public build must not include any access capability. Add provider keys only through server secret configuration. See [deployment](docs/DEPLOYMENT.md), [security](SECURITY.md) and [testing](docs/TESTING.md).

## Android v0.9.2

The hosted APK is developer-signed, versionCode 6, 230,861 bytes. Its SHA-256 is:

```text
e2b28d365ee5eaab7dceb6d646b7649ecff67612a3b807c910f487cb61c30a51
```

The public APK contains no preview capability. Previous private access links have been revoked. The former preview landing page redirects to the new address; its app root/API stay available for older installs. The `android/` source uses a placeholder host for reuse and contains no signing key. Its manual build outline is not a complete reproducible build script. See [Android notes](android/README.md).

## Verification status

98 automated tests pass for this release. Hosted checks cover consent, origin rejection, local message rules, live DNS/RDAP, release metadata, APK download integrity and revoked access paths. APK signature verification passed separately. Physical-device installation, startup and offline fallback still need testing on the owner's phone. The bundled fallback uses the current local assets at build time.

No independent security audit or real-world detection accuracy is claimed. Small synthetic evaluation results and failures are documented in [evaluation](evaluation/README.md).

## Credits and license

MIT for original code. Cairo fonts use SIL Open Font License, included alongside the fonts. The bundled public-suffix parser is from `tldts`, MIT, with its license in `server/TLDTS-LICENSE.txt`. RDAP endpoint mapping comes from the IANA bootstrap registry snapshot and should be refreshed by maintainers. No endorsement from data or inference providers is implied.
