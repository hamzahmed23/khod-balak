# Landing design deployment

The official landing is served at `/site/`. The browser app stays at `/`, the signed APK at `/khod-balak.apk`, and the API under `/api/`. The landing is a static page with self-hosted scripts, fonts, images and a looping video. It needs no build step.

The hero's reveal script is extracted into `hero.js`, so inline JavaScript remains blocked. Landing paths allow inline style changes for animation and same-origin video/fonts. The root app retains its stricter policy. Privacy and scope pages remain at their existing paths.

Consult the asset provenance notes before reusing the artwork or video. The repository MIT license is not a license for third-party visual assets.
