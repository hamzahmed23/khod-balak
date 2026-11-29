# Android shell

The source uses Android WebView with an HTTPS exact-host allowlist and bundled local fallback. No signing material, access capability or APK is included. `MainActivity.java` has `your-app.example` as a deliberately non-working placeholder; replace with your own reviewed deployment before building. Do not inject a private access token into a public build.

Build prerequisites: JDK, Android SDK platform 34, build-tools containing aapt2/d8/zipalign/apksigner. The source archive used a manual build; `build.sh` is a step outline, not a complete reproducible build script. Compile resources/manifest with aapt2, Java with javac against android.jar, convert classes with d8, package resources/assets/classes.dex, zipalign, and sign with your own private key outside the repository. Verify with `apksigner verify --verbose`.

The separate public v0.9.2 APK was built and signature-verified. It uses the public HTTPS root and contains no preview capability. Its bundled local fallback was refreshed from the current local assets. Physical-device installation, startup, offline asset loading and compatibility still need testing. Bundled local checks work without inference; network-only actions should clearly show offline availability.
