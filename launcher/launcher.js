// Crease & Crown APK Launcher Logic
// Checks native status.json (inside Android APK) or localStorage version,
// compares against update.json (local or GitHub raw URL), updates Service Worker cache,
// preserves all multi-slot localStorage saves, and launches index.html.
(() => {
  "use strict";
  const CFG = window.LAUNCHER_CONFIG || {};
  const VERSION_KEY = "crease_crown_installed_version";
  const SLOTS_KEY = "crease_and_crown_slots_v1";
  const $ = (id) => document.getElementById(id);

  let latestRemote = null;

  function formatBytes(n) {
    if (!Number.isFinite(n) || n <= 0) return "—";
    if (n >= 1e6) return (n / 1e6).toFixed(2) + " MB";
    if (n >= 1e3) return Math.round(n / 1e3) + " KB";
    return n + " B";
  }

  function setBadge(el, state, text) {
    if (!el) return;
    el.dataset.state = state;
    el.textContent = text;
  }

  function renderChanges(items) {
    const ul = $("changesList");
    if (!ul) return;
    ul.innerHTML = "";
    (items || []).forEach((t) => {
      const li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    });
  }

  function readSavesCount() {
    let count = 0;
    try {
      const raw = localStorage.getItem(SLOTS_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) count = arr.length;
      }
      if (!count && localStorage.getItem("crease_and_crown_save_v1")) count = 1;
    } catch {
      count = 0;
    }
    const el = $("savesState");
    if (el) el.textContent = `${count} slot${count === 1 ? "" : "s"}`;
  }

  async function fetchJson(url, ms = 6000) {
    const ctrl = typeof AbortController === "function" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : 0;
    try {
      const res = await fetch(url + (url.includes("?") ? "&" : "?") + "t=" + Date.now(), {
        cache: "no-store",
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!res || !res.ok) throw new Error(`HTTP ${res ? res.status : "?"}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  async function getInstalledVersion() {
    try {
      const st = await fetchJson(CFG.statusUrl || "status.json", 2000);
      if (st && st.version) return String(st.version).trim();
    } catch {
      // Browser / PWA fallback
    }
    return localStorage.getItem(VERSION_KEY) || String(CFG.build || "1.0.0");
  }

  async function checkUpdates() {
    const upEl = $("updateState");
    const upNote = $("updateNote");
    const buildEl = $("buildState");
    const storNote = $("storageNote");
    const box = $("updateActionBox");
    setBadge(upEl, "checking", "CHECKING…");
    if (box) box.classList.add("hidden");

    const installed = await getInstalledVersion();
    setBadge(buildEl, "ok", `v${installed}`);
    storNote.textContent = `Compact bundle: ${formatBytes(Number(CFG.storageBytes) || 245000)} (offline cached).`;

    try {
      const remote = await fetchJson(CFG.updateUrl || "../update.json", 6500);
      latestRemote = remote;
      if (Array.isArray(remote.changelog) && remote.changelog.length) {
        renderChanges(remote.changelog);
      }
      if (remote.storageBytes) {
        storNote.textContent = `Bundle size: ${formatBytes(Number(remote.storageBytes))} (offline cached).`;
      }
      if (String(remote.version) === installed) {
        setBadge(upEl, "ok", "UP TO DATE");
        upNote.textContent = `Build v${installed} matches the latest release.`;
      } else {
        setBadge(upEl, "update", "UPDATE READY");
        upNote.textContent = `New version v${remote.version} found (installed v${installed}).`;
        if (box) {
          box.classList.remove("hidden");
          $("updateBoxTitle").textContent = `Update to v${remote.version}`;
          $("updateBoxSub").textContent = "Downloads fresh files into offline cache without deleting your saves.";
        }
      }
    } catch {
      setBadge(upEl, "ok", "OFFLINE READY");
      upNote.textContent = "Update server unreachable — ready to play offline!";
    }
  }

  async function applyUpdate() {
    const btn = $("applyUpdateBtn");
    if (btn) { btn.disabled = true; btn.textContent = "Updating…"; }
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }
      if (latestRemote && latestRemote.version) {
        localStorage.setItem(VERSION_KEY, String(latestRemote.version));
      }
      setBadge($("updateState"), "ok", "UPDATED ✓");
      $("updateNote").textContent = "Latest build cached. Launching fresh version…";
      setTimeout(() => location.reload(), 600);
    } catch {
      if (btn) { btn.disabled = false; btn.textContent = "Retry Update"; }
    }
  }

  function registerSw() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("../sw.js").catch(() => {});
    }
  }

  function enterGame() {
    const btn = $("enterBtn");
    const label = $("enterLabel");
    if (btn) btn.disabled = true;
    if (label) label.textContent = "LAUNCHING…";
    const isApkLocal = location.hostname === "creaseandcrown.local";
    const target = isApkLocal
      ? "../index.html"
      : (latestRemote && latestRemote.gameUrl) || CFG.gameUrl || "../index.html";
    location.href = target;
  }

  function boot() {
    renderChanges(CFG.changelog);
    readSavesCount();
    registerSw();
    checkUpdates();

    $("checkBtn").addEventListener("click", checkUpdates);
    $("applyUpdateBtn").addEventListener("click", applyUpdate);
    $("enterBtn").addEventListener("click", enterGame);
    document.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.repeat) {
        e.preventDefault();
        enterGame();
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
