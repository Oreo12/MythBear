export const CHANNEL = "com.mythweavers-dice/roll";
export const LOG_KEY = "mw-dice-log";
const LOG_MAX = 60;

export function readLog() {
  try { return JSON.parse(localStorage.getItem(LOG_KEY) || "[]"); } catch (e) { return []; }
}

export function appendLog(entry) {
  try {
    const log = readLog();
    log.unshift(entry);
    localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(0, LOG_MAX)));
  } catch (e) {}
}

export function clearLog() {
  try { localStorage.removeItem(LOG_KEY); } catch (e) {}
}

// Basic shape check, since rolls arrive from other players' browsers.
export function isValidRoll(r) {
  return r && typeof r === "object" && typeof r.label === "string" &&
    typeof r.character === "string" && Array.isArray(r.parts) && r.parts.length > 0 &&
    r.parts.length <= 8 && r.parts.every((p) => p && typeof p.total === "number" &&
      typeof p.formula === "string" && Array.isArray(p.dice));
}

export function summary(r) {
  const parts = r.parts.map((p) => {
    let s = String(p.total);
    if (p.crit) s += " (threat!)";
    if (p.fumble) s += " (nat 1)";
    return (p.label ? p.label + " " : "") + s;
  });
  return `${r.character}: ${r.label} — ${parts.join(", ")}`;
}
