// Always-loaded hidden page. Receives rolls from the browser extension.
// If Dice+ is in the room, it rolls real 3D dice through Dice+'s extension API.
// Otherwise it shares the roll the sheet already made.
import OBR from "./obr-sdk.js?v=155";
import { CHANNEL, appendLog, isValidRoll, summary } from "./shared.js?v=155";

const SOURCE = "com.mythbear.dice";          // our id for Dice+ replies
const DP_READY = "dice-plus/isReady";
const DP_REQUEST = "dice-plus/roll-request";
const DP_RESULT = `${SOURCE}/roll-result`;
const DP_ERROR = `${SOURCE}/roll-error`;
const READY_WAIT_MS = 1200;
const RESULT_WAIT_MS = 25000;                // physics dice take a few seconds to settle

function isOwlbearOrigin(origin) {
  try {
    const u = new URL(origin);
    const h = u.hostname;
    return u.protocol === "https:" && (h === "owlbear.rodeo" || h.endsWith(".owlbear.rodeo") ||
      h === "owlbear.app" || h.endsWith(".owlbear.app"));
  } catch (e) { return false; }
}

// Dice+ notation we're willing to send for the whole room to roll:
// short, only dice/numbers/+/- (and kh1/kl1 for 5e advantage), at most 40 dice, d2..d100.
function safeNotation(n) {
  if (typeof n !== "string" || n.length > 40 || !/^(\d*d\d+(k[hl]1)?|\d+)([+-](\d*d\d+|\d+))*$/i.test(n)) return false;
  let dice = 0;
  for (const m of n.matchAll(/(\d*)d(\d+)/gi)) {
    const count = parseInt(m[1] || "1", 10), sides = parseInt(m[2], 10);
    if (sides < 2 || sides > 100) return false;
    dice += count;
  }
  return dice >= 1 && dice <= 40;
}

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random());
const pendingReady = new Map();  // requestId -> resolve
const pendingRolls = new Map();  // rollId -> { resolve, reject }

function diceReady() {
  return new Promise((resolve) => {
    const requestId = uid();
    const timer = setTimeout(() => { pendingReady.delete(requestId); resolve(false); }, READY_WAIT_MS);
    pendingReady.set(requestId, () => { clearTimeout(timer); resolve(true); });
    OBR.broadcast.sendMessage(DP_READY, { requestId, timestamp: Date.now() }, { destination: "ALL" });
  });
}

function rollWithDicePlus(notation, rollAs, me) {
  return new Promise((resolve, reject) => {
    const rollId = uid();
    const timer = setTimeout(() => { pendingRolls.delete(rollId); reject(new Error("Dice+ timed out")); }, RESULT_WAIT_MS);
    pendingRolls.set(rollId, {
      resolve: (r) => { clearTimeout(timer); resolve(r); },
      reject: (e) => { clearTimeout(timer); reject(e); },
    });
    OBR.broadcast.sendMessage(DP_REQUEST, {
      rollId,
      playerId: me.id,
      playerName: me.name,
      rollTarget: "everyone",
      diceNotation: notation,
      showResults: true,
      timestamp: Date.now(),
      source: SOURCE,
      rollAs: rollAs.slice(0, 40),
    }, { destination: "ALL" });
  });
}

// Turn a Dice+ result into the same "part" shape the sheet uses. Any extension in the room
// can see a roll's id, so a reply that doesn't look like a real Dice+ result throws, and the
// caller falls back to the sheet's own roll.
function partFromDicePlus(sheetPart, res) {
  const groups = (res && res.result && res.result.groups) || [];
  const dice = [], dropped = [];
  let natD20 = null;
  for (const g of groups) {
    for (const d of g.dice || []) {
      const value = typeof d === "number" ? d : d && d.value;
      if (!Number.isFinite(value)) continue;
      if (d && d.kept === false) { dropped.push(value); continue; }   // e.g. the low die on advantage
      dice.push(value);
      if (natD20 === null && ((d && d.diceType) || g.diceType) === "d20") natD20 = value;
    }
  }
  const total = Number(res.result.totalValue);
  if (!Number.isFinite(total) || dice.length < 1 || dice.length > 40 || dropped.length > 10) {
    throw new Error("Unexpected Dice+ result");
  }
  const part = {
    formula: sheetPart.formula,   // same wording the sheet shows, e.g. 1d20+3+2
    dice,
    total,
  };
  if (dropped.length) part.dropped = dropped;
  if (sheetPart.label) part.label = sheetPart.label;
  if (sheetPart.critText) part.critText = sheetPart.critText;
  if (natD20 !== null) {
    part.crit = natD20 >= (sheetPart.threat || 20);
    part.fumble = natD20 === 1;
  }
  return part;
}

OBR.onReady(async () => {
  OBR.broadcast.onMessage(DP_READY, (e) => {
    const d = e.data;
    if (d && d.ready === true && pendingReady.has(d.requestId)) {
      const done = pendingReady.get(d.requestId);
      pendingReady.delete(d.requestId);
      done();
    }
  });
  OBR.broadcast.onMessage(DP_RESULT, (e) => {
    const p = e.data && pendingRolls.get(e.data.rollId);
    if (p) { pendingRolls.delete(e.data.rollId); p.resolve(e.data); }
  });
  OBR.broadcast.onMessage(DP_ERROR, (e) => {
    const p = e.data && pendingRolls.get(e.data.rollId);
    if (p) { pendingRolls.delete(e.data.rollId); p.reject(new Error(e.data.error || "Dice+ error")); }
  });

  // A roll from this player's own Myth-Weavers tab (relayed by the browser extension).
  window.addEventListener("message", async (event) => {
    if (!isOwlbearOrigin(event.origin)) return;
    const data = event.data;
    if (!data || data.type !== "mw-owlbear-roll" || !isValidRoll(data.roll)) return;

    const roll = { ...data.roll, via: "sheet" };
    const me = { id: "", name: "" };
    try { me.id = await OBR.player.getId(); } catch (e) {}
    try { me.name = await OBR.player.getName(); roll.player = me.name; } catch (e) {}
    try { roll.color = await OBR.player.getColor(); } catch (e) {}

    if (roll.parts.every((p) => safeNotation(p.notation)) && await diceReady()) {
      try {
        const parts = [];
        for (const p of roll.parts) {   // one at a time, so iterative attacks roll in order
          const label = `${roll.character}: ${roll.label}${p.label ? " " + p.label.replace("Attack ", "#") : ""}`;
          const res = await rollWithDicePlus(p.notation, label, me);
          parts.push(partFromDicePlus(p, res));
        }
        roll.parts = parts;
        roll.via = "dice+";
      } catch (e) {
        roll.via = "sheet";            // Dice+ failed or timed out: fall back to the sheet's roll
        roll.note = "Dice+ couldn't roll this, so it's the sheet's roll.";
      }
    }

    // "ALL" delivers to everyone in the room, including this player.
    OBR.broadcast.sendMessage(CHANNEL, roll, { destination: "ALL" });

    // Tell this player's sheet the final numbers (the browser extension listens on the Owlbear page).
    if (roll.rollId) {
      try { window.top.postMessage({ type: "mw-owlbear-result", roll }, "*"); } catch (e) {}
    }
  });

  // A roll from anyone in the room: log it, and pop up a notification.
  OBR.broadcast.onMessage(CHANNEL, (event) => {
    const roll = event.data;
    if (!isValidRoll(roll)) return;
    appendLog(roll);
    const anyCrit = roll.parts.some((p) => p.crit);
    const anyFumble = roll.parts.some((p) => p.fumble);
    // Dice+ already shows its own result popup, so only add ours for threats and nat 1s.
    if (roll.via === "dice+" && !anyCrit && !anyFumble) return;
    OBR.notification.show(summary(roll), anyCrit ? "SUCCESS" : anyFumble ? "ERROR" : "INFO");
  });
});
