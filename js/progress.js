// Saves quiz scores in the browser only (localStorage). Nothing leaves the device.
const KEY = "kartys-circuit-lab.progress.v1";

function store() {
  try { return window.localStorage; } catch { return null; }
}

export function loadProgress() {
  const s = store();
  if (!s) return {};
  try { return JSON.parse(s.getItem(KEY)) || {}; } catch { return {}; }
}

export function saveScore(labId, score, total) {
  const all = loadProgress();
  const best = Math.max(all[labId]?.best ?? 0, score);
  all[labId] = { best, total };
  const s = store();
  if (s) s.setItem(KEY, JSON.stringify(all));
  return all;
}

export function resetProgress() {
  const s = store();
  if (s) s.removeItem(KEY);
}
