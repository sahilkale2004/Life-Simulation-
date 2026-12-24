// Central configuration for the Crease & Crown APK Launcher.
// Replace updateUrl / gameUrl with your hosted GitHub Pages URL when packaging inside an Android WebView APK!
window.LAUNCHER_CONFIG = {
  appName: "Crease & Crown",
  // Fallback installed version shown before status.json or remote check finishes.
  build: "1.2.0",
  storageBytes: 365000,
  // Optional native endpoint served by Android MainActivity: { version, local }
  // Falls back gracefully to localStorage version when running in browser/PWA.
  statusUrl: "status.json",
  // Remote update manifest URL on GitHub (every push to main triggers an update check!)
  updateUrl: "https://raw.githubusercontent.com/sahilkale2004/Life-Simulation-/main/update.json",
  // Hosted game page on GitHub Pages (keeps localStorage saves on one consistent origin).
  gameUrl: "https://sahilkale2004.github.io/Life-Simulation-/index.html",
  changelog: [
    "BitLife-inspired light UI with red-orange header, teal dock, giant + Age button & bottom stat bars.",
    "8 official cricket boards (BCCI, CA, ECB, PCB, CSA, NZC, CWI, SLC), real teams & realistic contract bands.",
    "Unlimited multi-generation dynasty play with Will, Estate Trust, liabilities & multi-slot Save Manager.",
    "Franchise Ownership, 18 real league buyouts & Global Streaming Network + IPO.",
    "Dynamic per-brand-post Social Media (4 platforms, comments, Play Buttons, DMs), Media, Paparazzi & Affairs.",
    "32 cars, 17 villas/palaces, 7 private jets, 6 superyachts, 12 businesses with staff & God Mode Mod Menu.",
  ],
};
