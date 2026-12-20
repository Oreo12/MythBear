export const CHANNEL = "com.mythbear.dice/roll";
export const LOG_KEY = "mythbear-log";

// Drop the log saved under the name older versions used.
try { localStorage.removeItem("mw-dice-log"); } catch (e) {}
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
  const str = (v, max) => typeof v === "string" && v.length <= max;
  return !!r && typeof r === "object" && str(r.label, 80) && str(r.character, 60) &&
    (r.player === undefined || str(r.player, 60)) && (r.note === undefined || str(r.note, 120)) &&
    Array.isArray(r.parts) && r.parts.length > 0 && r.parts.length <= 8 &&
    r.parts.every((p) => p && typeof p.total === "number" && Number.isFinite(p.total) &&
      str(p.formula, 60) && (p.label === undefined || str(p.label, 30)) &&
      (p.critText === undefined || str(p.critText, 12)) &&
      Array.isArray(p.dice) && p.dice.length <= 100 && p.dice.every((d) => typeof d === "number") &&
      (p.dropped === undefined || (Array.isArray(p.dropped) && p.dropped.length <= 10 && p.dropped.every((d) => typeof d === "number"))));
}

export function summary(r) {
  const parts = r.parts.map((p) => {
    let s = String(p.total);
    if (p.crit) s += ` (${(p.critText || "threat").toLowerCase()}!)`;
    if (p.fumble) s += " (nat 1)";
    return (p.label ? p.label + " " : "") + s;
  });
  return `${r.character}: ${r.label} — ${parts.join(", ")}`;
}
