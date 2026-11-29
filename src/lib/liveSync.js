/* Live menu sync: every open page (visitors AND admin) checks the Google Sheet every few seconds,
   so stock In/Out changes from the admin show on the website within seconds, with no refresh.
   - never overwrites unsaved admin edits (loadFromCloud already refuses when there are any)
   - waits while the admin is still saving, so a half-saved menu is never shown
   - pauses when the tab is hidden, runs at once when the tab is opened again or internet comes back */
import { loadFromCloud, cloudEnabled, publishState } from "./menuStore.js";

const EVERY = 6000;
let started = false, timer = 0, running = false;

async function tick() {
  if (running || document.visibilityState !== "visible") return;
  const s = publishState?.().state;
  if (s === "pending" || s === "saving") return;
  running = true;
  try { await loadFromCloud(); } catch { /* try again next time */ }
  running = false;
}

function loop() {
  clearTimeout(timer);
  timer = setTimeout(async () => { await tick(); loop(); }, EVERY + Math.round(Math.random() * 1500));
}

export function startLiveSync() {
  if (started || typeof window === "undefined" || !cloudEnabled()) return;
  started = true;
  document.addEventListener("visibilitychange", tick);
  window.addEventListener("focus", tick);
  window.addEventListener("online", tick);
  loop();
}

startLiveSync();