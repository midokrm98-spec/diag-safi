# Diag Safi — Android app (Capacitor)
The web app is in `web/` (unchanged). `src/native.js` adds the Android behaviour, `build.mjs` packs everything into the APK.
Build: repository Actions tab → "Build APK" → Run workflow, or publish a release.
Secrets needed (Settings → Secrets and variables → Actions): KEYSTORE_B64, KEYSTORE_PASSWORD.
Download link: https://github.com/midokrm98-spec/diag-safi/releases/latest/download/diag-safi.apk
Update the app: replace web/index.html, then run the workflow again. Never change the appId or the signing key.
