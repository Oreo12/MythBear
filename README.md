# MythBear: Myth-Weavers → Owlbear Rodeo dice

Click a 🎲 next to a value on a Myth-Weavers character sheet, and the roll shows up in your Owlbear Rodeo room for everyone: a pop-up plus a shared roll log. If the **Dice+** extension is in the room, real 3D dice roll on the table.

Supported Myth-Weavers systems: **Pathfinder 1e, Pathfinder 2e, D&D 5e (also used for 5.5e/2024), D&D 3.5e and Starfinder.**

This is a fan project. It isn't affiliated with Myth-Weavers, Owlbear Rodeo or Dice+.

| Folder | What it is | Who sets it up |
|---|---|---|
| `owlbear-extension/` | The Owlbear Rodeo extension that shows rolls to the room | One person hosts it once; the GM adds it to the room |
| `chrome-extension/` | The Chrome extension that adds 🎲 buttons to the sheet and sends rolls to Owlbear | Every player installs it |

---

## 1. Host the Owlbear extension (one time, one person)

Owlbear loads extensions from a web address, so the `owlbear-extension` files need to be online. GitHub Pages is free.

1. On GitHub, create a **public** repository named **`MythBear`**. The manifest's file paths start with `/MythBear/`. If you use another name, change those four paths in `manifest.json` to match.
2. Upload **the contents** of the `owlbear-extension` folder (not the folder itself) to the root of the repo: `manifest.json`, `icon.svg`, `background.html`, `background.js`, `popover.html`, `popover.js`, `shared.js`, `obr-sdk.js`.
3. In the repo, go to **Settings → Pages**, choose **Deploy from a branch**, branch **main**, folder **/ (root)**, and click **Save**.
4. After a minute, the manifest is at `https://YOUR-GITHUB-NAME.github.io/MythBear/manifest.json`. Open it in your browser to check that it shows the JSON.
5. Open `chrome-extension/obr-content.js` and set `MYTHBEAR_ORIGIN` to `https://YOUR-GITHUB-NAME.github.io`. The Chrome extension only talks to the Owlbear extension at that address.

## 2. Add it to Owlbear Rodeo (GM)

1. In Owlbear, open your **profile → Extensions → Add Custom Extension**, paste the manifest link, and click **Add**.
2. Open the room and turn **MythBear** on in the room's extension menu.
3. A character-sheet icon appears in the top-left toolbar. It opens the roll log. Press **Test d20** to check that rolls reach everyone.

If a player doesn't get the extension, they can add the same manifest link to their own profile.

**After an update:** Owlbear and the browser keep copies of old files. Remove the extension and add it back with a new number on the end of the link, like `.../manifest.json?v=12`.

## 3. Install the Chrome extension (every player)

1. Keep the `chrome-extension` folder somewhere permanent, because Chrome loads it from there.
2. Go to `chrome://extensions`, turn on **Developer mode** (top right), click **Load unpacked**, and pick the `chrome-extension` folder.
3. Reload any Myth-Weavers or Owlbear tabs that were already open.

This also works in Edge, Brave, Opera and other Chromium browsers. After updating the files, click reload ↻ on the extension, then reload the Owlbear tab first and the Myth-Weavers tab second.

## 4. Play

Have your Owlbear room open in one tab and your Myth-Weavers sheet in another, then click a 🎲 on the sheet. Damage buttons are red.

The **MythBear panel** in the corner of the sheet shows each roll and whether it reached Owlbear. The **Situational bonus** box is added to every roll until you set it back to 0. On 5e sheets, the panel also has a **Normal / Adv / Dis** switch; it goes back to Normal after each roll. While a roll is in Owlbear, the panel shows "Rolling…" and then the final result.

| System | What gets a 🎲 | Extras |
|---|---|---|
| Pathfinder 1e (both layouts) / D&D 3.5e | Ability checks (uses the temporary modifier if filled in), initiative, saves, melee/ranged, CMB (PF) or grapple (3.5), every skill, weapon attack and damage | Iterative attacks (`+8/+3`) roll each attack; crit threats use the weapon's Crit range |
| D&D 5e (and 5.5e) | Ability checks, saves, all 18 skills, initiative, weapon attack and damage | Advantage/disadvantage rolls 2d20 and keeps one; natural 20s are flagged |
| Pathfinder 2e | Perception, saves, every skill, strikes, strike damage | Three buttons per strike (🎲1 / 2 / 3) for the 1st, 2nd and 3rd attack: −5/−10, or −4/−8 if the traits say *agile*. Damage adds the strike's ability mod |
| Starfinder | Ability checks, initiative, saves, melee/ranged/thrown, every skill, weapon attack and damage | Crits on a natural 20 |

Damage boxes are read up to the first word, so `2d4 vs undead` rolls 2d4. To keep the table from freezing, a damage roll can have at most 40 dice, from d2 to d100.

Pathfinder 1e works in both its classic layout and the newer "Pathfinder [Experimental]" layout. The other systems were built and tested on their default "Anvil" layout; their "Classic" layouts may use different fields, so a Classic sheet that gets no buttons is why. Blank skill rows don't get a button. Other systems get no buttons yet. To add one, write a profile in `chrome-extension/profiles.js`.

## 3D dice with Dice+ (optional)

If the GM also turns on **Dice+** (from the Owlbear extension store) in the room:

- Every 🎲 click rolls real 3D dice through Dice+ for the whole table, and the physics decides the result. The sheet only says what to roll, for example `1d20+8`.
- Dice+ shows its own result pop-up, labeled with your character and the roll, like "Mordecai: Perception". Crit threats and natural 1s still get a MythBear notification.
- The MythBear panel on your sheet updates to the Dice+ result. Every roll goes in the MythBear log, marked "· Dice+".
- If Dice+ isn't in the room or can't roll something, MythBear uses the sheet's own roll instead, and the log says so.

## Troubleshooting

| The panel says… | Fix |
|---|---|
| "No Owlbear Rodeo tab is open" | Open your room (owlbear.app or owlbear.rodeo), then roll again. |
| "Reload your Owlbear tab, then roll again" | The Owlbear tab was open before you installed or updated the extension. |
| "Couldn't reach the extension" / "Extension was updated" | Reload the Myth-Weavers page. |
| "Sent, but no result came back" | The Owlbear side is out of date, turned off in the room, or `MYTHBEAR_ORIGIN` doesn't match your GitHub Pages address. |
| No 🎲 buttons at all | The sheet's system or layout isn't supported yet. |

## Notes

- It rolls the numbers on the sheet, so keep your sheet up to date.
- Without Dice+, dice are rolled in each player's browser with a cryptographically fair random generator. Like other browser dice tools, it runs on trust: it's meant for friends, not for stopping cheaters.
- The roll log is stored separately on each person's computer (the last 60 rolls). **Clear** only clears your own copy.
