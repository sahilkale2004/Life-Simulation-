# Crease & Crown — APK Launcher & Auto-Update Guide

Your project now includes a **NaBlooLife-style APK Launcher** in `launcher/`, an offline-first **Service Worker** (`sw.js`), a **PWA manifest** (`manifest.webmanifest`), and a central **`update.json`** manifest.

## 1. Test the Launcher Locally Right Now
With the local server running at `http://127.0.0.1:8000`, open:
- **Launcher:** `http://127.0.0.1:8000/launcher/index.html`
- **Direct Game:** `http://127.0.0.1:8000/index.html`

## 2. Host for Free Auto-Updates (GitHub Pages)
1. Push `d:\vscode projects\nablolife` to a public GitHub repo (e.g. `yourname/crease-and-crown`).
2. Enable **GitHub Pages** (`Settings → Pages → Deploy from main branch / root`).
3. Edit `launcher/launcher-config.js`:
   ```js
   updateUrl: "https://raw.githubusercontent.com/<YOUR_USER>/<YOUR_REPO>/main/update.json",
   gameUrl: "https://<YOUR_USER>.github.io/<YOUR_REPO>/index.html?local=1",
   ```

## 3. Drop Into Your Android WebView APK
Copy the `launcher/` folder into your Android project at:
```
app/src/main/assets/launcher/
```
(Same layout as your original `Nabloolife_(1).apk`!)
- Point your `WebView` at `file:///android_asset/launcher/index.html` (or intercept it from your custom origin like NaBlooLife's `MainActivity`).
- Make sure `domStorageEnabled = true` and `javaScriptEnabled = true` on `WebView.settings` so **multi-slot saves & dynasties persist across every update**.

## 4. Shipping Future Updates (No APK Rebuild Needed!)
Whenever you edit the game:
1. Bump `"version"` in `update.json` (e.g. `"1.0.0"` → `"1.0.1"`) and add notes to `"changelog"`.
2. Bump `CACHE_NAME` in `sw.js` (e.g. `"crease-crown-v1.0.1"`).
3. Push to GitHub — **every APK immediately sees `UPDATE READY`, downloads the new build into offline cache, and keeps all player saves safe!**

## 5. No APK Build? Install Directly on Android Chrome
Open your hosted URL in Chrome on Android and tap **Add to Home Screen** — `manifest.webmanifest` + `sw.js` installs it as a standalone full-screen portrait app with full offline play!
