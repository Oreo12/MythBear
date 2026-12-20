import OBR from "./obr-sdk.js?v=150";
import { CHANNEL, LOG_KEY, readLog, clearLog } from "./shared.js?v=150";

const logEl = document.getElementById("log");

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text; // textContent: never inject other players' text as HTML
  return e;
}

function render() {
  const log = readLog();
  logEl.replaceChildren();
  if (!log.length) {
    logEl.append(el("li", "empty", "No rolls yet. Click a 🎲 on your Myth-Weavers sheet."));
    return;
  }
  for (const r of log) {
    const li = el("li");
    if (typeof r.color === "string" && /^#[0-9a-f]{3,8}$/i.test(r.color)) li.style.borderLeftColor = r.color;
    const when = new Date(r.time || Date.now()).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    li.append(el("div", "who", `${r.character}${r.player ? " (" + r.player + ")" : ""} · ${when}`));
    li.append(el("div", "label", r.label + (r.via === "dice+" ? "  · Dice+" : "")));
    if (r.note) li.append(el("div", "who", r.note));
    for (const p of r.parts) {
      const row = el("div", "part");
      row.append(el("span", "total", (p.label ? p.label + ": " : "") + p.total));
      const dropped = Array.isArray(p.dropped) && p.dropped.length ? `, dropped ${p.dropped.join(", ")}` : "";
      row.append(el("span", "detail", `${p.formula} → [${p.dice.join(", ")}]${dropped}`));
      if (p.crit) row.append(el("span", "crit", p.critText || "THREAT"));
      if (p.fumble) row.append(el("span", "fumble", "NAT 1"));
      li.append(row);
    }
    logEl.append(li);
  }
}

OBR.onReady(() => {
  render();
  // The background page writes new rolls to localStorage; refresh when it does.
  window.addEventListener("storage", (e) => { if (e.key === LOG_KEY || e.key === null) render(); });
  // Fallback in case a storage event is missed.
  OBR.broadcast.onMessage(CHANNEL, () => setTimeout(render, 50));

  document.getElementById("clear").onclick = () => { clearLog(); render(); };
  document.getElementById("test").onclick = async () => {
    const d = Math.floor(Math.random() * 20) + 1;
    OBR.broadcast.sendMessage(CHANNEL, {
      character: "Test", label: "Plain d20", time: Date.now(),
      player: await OBR.player.getName(), color: await OBR.player.getColor(),
      parts: [{ formula: "1d20", dice: [d], total: d, crit: d === 20, critText: "NAT 20", fumble: d === 1 }],
    }, { destination: "ALL" });
  };
});
