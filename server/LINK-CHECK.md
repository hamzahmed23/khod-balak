# Link data check
Live consented DNS + IANA registry RDAP + URL structure checks. Fixed trusted-source fetches only. Never connects to submitted host or follows source/target redirects, runs scripts, or sends cookies. No submitted URL or response persisted. Registration contact fields never returned. Public suffix parser bundled from tldts (MIT license included), with private suffixes supported; IANA HTTPS bootstrap snapshot retrieved November 29, 2026. Registration lookup unavailable where no HTTPS bootstrap exists or private suffix applies.

Not a page/reputation/ownership/redirect scanner. No claim of safe domains. No lookalike-brand database, only visible IDN/name structure signals and displayed registrable domain. Age <90 days is a review signal, not proof of fraud.

7s deadline, 100KB/source, no source redirects, 2048-char input cap. 100 checks/hour aggregate D1 counter plus approximate IP limit. Counter cleanup after seven days during later calls. No public launch.

Live results: example.com public DNS, registered 1995-08-14; google.com public DNS, registered 1997-09-15. Synthetic phishing-shaped paypal.com.attacker-example.com displayed base attacker-example.com, HTTP and NXDOMAIN signals; 127.0.0.1 rejected. No live phishing site accessed.

90 regression/security tests: node --test engine.test.cjs server/*.test.mjs. UI 390/1280, all four tabs, no overflow/JS errors. Provider rate limits can temporarily deny tests. Phone runtime remains separately unverified.

Verified sources:
https://developers.cloudflare.com/1.1.1.1/encryption/dns-over-https/make-api-requests/
https://data.iana.org/rdap/dns.json
https://about.rdap.org/
https://urlhaus.abuse.ch/api/ (requires key, not integrated)
https://developers.cloudflare.com/workers/runtime-apis/fetch/
