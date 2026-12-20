// Always-loaded hidden page. Receives rolls from the browser extension and
// shares them with everyone in the room.
import OBR from "./obr-sdk.js";
import { CHANNEL, appendLog, isValidRoll, summary } from "./shared.js";

function isOwlbearOrigin(origin) {
  try {
    const u = new URL(origin);
    const h = u.hostname;
    return u.protocol === "https:" && (h === "owlbear.rodeo" || h.endsWith(".owlbear.rodeo") ||
      h === "owlbear.app" || h.endsWith(".owlbear.app"));
  } catch (e) { return false; }
}

OBR.onReady(async () => {
  // A roll from this player's own Myth-Weavers tab (relayed by the browser extension).
  window.addEventListener("message", async (event) => {
    if (!isOwlbearOrigin(event.origin)) return;
    const data = event.data;
    if (!data || data.type !== "mw-owlbear-roll" || !isValidRoll(data.roll)) return;

    const roll = { ...data.roll };
    try { roll.player = await OBR.player.getName(); } catch (e) {}
    try { roll.color = await OBR.player.getColor(); } catch (e) {}

    // "ALL" delivers to everyone in the room, including this player.
    OBR.broadcast.sendMessage(CHANNEL, roll, { destination: "ALL" });
  });

  // A roll from anyone in the room.
  OBR.broadcast.onMessage(CHANNEL, (event) => {
    const roll = event.data;
    if (!isValidRoll(roll)) return;
    appendLog(roll);
    const anyCrit = roll.parts.some((p) => p.crit);
    const anyFumble = roll.parts.some((p) => p.fumble);
    OBR.notification.show(summary(roll), anyCrit ? "SUCCESS" : anyFumble ? "ERROR" : "INFO");
  });
});
