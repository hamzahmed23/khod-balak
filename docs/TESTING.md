# Verification, 2026-11-29

96 automated tests pass: `npm test`. Includes local rules, consent, input/body limits, output evidence validation, origin checks, fail-closed errors, private gate, release handling, quota handling, DNS/RDAP source restrictions, source redirects, size caps, malformed/local/IP URLs and public suffixes.

Hosted Chromium checks: fresh cross-site access-link navigation; site and APK download; four app tabs at 390/1280 widths, exactly one visible screen, no horizontal overflow or JavaScript errors; local message analysis; optional real provider inference; DNS/registration checks. Downloaded APK byte count and SHA-256 matched the signed artifact. The public v0.9.2 APK contains no access capability. Public release checks also cover anonymous access, denied old access paths and strict AI quotas with the gate disabled.

Live domain cases: example.com registered 1995-08-14; google.com registered 1997-09-15; both public DNS. A synthetic phishing-shaped hostname displayed its real base domain, HTTP warning and current NXDOMAIN. Loopback IP rejected. No live phishing target visited.

Atomic SQL concurrency test: 40 attempts competed for 20 slots; exactly 20 accepted. Cloudflare per-IP binding was observed to be approximate, so aggregate D1 budgets are used.

Android packaging and apksigner verification passed in the separate build. Manifest: INTERNET only, minimum API 24, target API 34, backup/debug/cleartext disabled. Physical-device install/startup/offline fallback is not yet verified. Browser results do not count as Android device testing.

Synthetic model evaluation files are development evidence, not population accuracy. Source errors/invalid responses count as failed analyses, never correct classifications. No independent audit or guarantee of zero vulnerabilities.
