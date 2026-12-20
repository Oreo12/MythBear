# Myth-Weavers → Owlbear Rodeo Dice

Click a 🎲 next to any value on a Myth-Weavers sheet for **Pathfinder 1e, Pathfinder 2e, D&D 5e (also used for 5.5e/2024), D&D 3.5e or Starfinder**. The roll shows up in your Owlbear Rodeo room as a pop-up for everyone, plus a shared roll log.

There are two parts:

| Folder | What it is | Who sets it up |
|---|---|---|
| `owlbear-extension/` | The Owlbear Rodeo extension that shows rolls to the room | One person hosts it once; the GM adds it to the room |
| `chrome-extension/` | The Chrome extension that adds 🎲 buttons to the sheet and sends rolls to Owlbear | Every player installs it |

---

## 1. Host the Owlbear extension (one time, one person)

Owlbear loads extensions from a web address, so the `owlbear-extension` files need to be online. GitHub Pages is free:

1. On GitHub, create a new **public** repository, for example `mw-owlbear-dice`.
2. Upload **the contents** of the `owlbear-extension` folder (not the folder itself) to the root of the repo: `manifest.json`, `icon.svg`, `background.html`, `background.js`, `popover.html`, `popover.js`, `shared.js`, `obr-sdk.js`.
3. In the repo, go to **Settings → Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. After a minute your manifest is at:
   `https://YOUR-GITHUB-NAME.github.io/mw-owlbear-dice/manifest.json`
   Open that link in your browser to make sure it shows the JSON.

## 2. Add it to Owlbear Rodeo (GM)

1. On owlbear.rodeo, open your **profile → Extensions → Add Custom Extension**, paste the manifest link, and click **Add**.
2. Open the room. In the room's extension menu, turn **MythBear** on.
3. A dice icon appears in the top-left toolbar. Clicking it opens the roll log. Press **Test d20** to check that rolls reach everyone.

If the extension doesn't show up for a player, they can add the same manifest link to their own profile.

## 3. Install the Chrome extension (every player)

1. Unzip the download and keep the `chrome-extension` folder somewhere permanent (Chrome loads it from that folder).
2. Go to `chrome://extensions`, turn on **Developer mode** (top right), click **Load unpacked**, and pick the `chrome-extension` folder.
3. **Reload** any Myth-Weavers or Owlbear tabs that were already open.

This also works in Edge, Brave, Opera and other Chromium browsers.

## 4. Play

1. Have your Owlbear room open in one tab and your Myth-Weavers sheet in another.
2. Click a 🎲 on the sheet:
   - **Ability modifiers**: ability check. Uses the temporary modifier if you filled one in.
   - **Initiative, Fort/Reflex/Will, melee/ranged attack bonus, CMB**
   - **Every skill**
   - **Weapon attack bonus**: attack roll. Marks a crit threat using the weapon's crit range (for example 19–20 for the dagger). If the bonus is written as iterative attacks like `+6/+1`, it rolls each attack.
   - **Weapon damage** (red 🎲): rolls the dice written in the damage box (`1d8+2`, `2d4 vs undead`, and so on).
3. The small panel in the corner of the sheet shows the result and whether it reached Owlbear. Put a number in **Situational bonus** for flanking, buffs and the like. It's added to every roll until you set it back to 0.

## 3D dice with Dice+ (optional)

If the **Dice+** extension (from the Owlbear extension store) is turned on in the room, every 🎲 click rolls real 3D dice through Dice+ for the whole table:

- The dice tumble on screen and the **physics decides the result**. The sheet only says what to roll (for example `1d20+8`).
- Dice+ shows its own result popup, labeled with your character and roll, like "Mordecai: Perception".
- Crit threats and natural 1s still get a MythBear notification, and every roll still goes in the MythBear log, marked "· Dice+".
- If Dice+ isn't in the room, or fails, MythBear quietly uses the roll the sheet made instead.

The GM turns Dice+ on in the room the same way as MythBear. Nothing else to set up.

## Per-system notes

| System | What gets a 🎲 | Extras |
|---|---|---|
| Pathfinder 1e / D&D 3.5e | Ability mods, initiative, saves, melee/ranged, CMB (PF) or grapple (3.5), every skill, weapon attack and damage | Iterative attacks (`+8/+3`) roll each attack; crit threat range from the Crit box |
| D&D 5e (and 5.5e) | Ability checks, saves, all 18 skills, initiative, weapon attack and damage | **Normal / Adv / Dis** toggle in the panel (rolls 2d20 and keeps one); natural 20 flagged |
| Pathfinder 2e | Perception, Fortitude/Reflex/Will, every skill, strikes, strike damage | Three buttons per strike: **🎲1 / 2 / 3** for the 1st, 2nd and 3rd attack (−5/−10, or −4/−8 if the traits say *agile*); damage adds the strike's ability mod |
| Starfinder | Ability checks, initiative, saves, melee/ranged/thrown, every skill, weapon attack and damage | Crits on a natural 20 |

Built and tested against each system's default "Anvil" layout. The "Classic" layouts may use different fields; if a Classic sheet gets no buttons, tell me. Other systems get no buttons yet: add a profile to `chrome-extension/profiles.js`.

## Troubleshooting

| The panel says… | Fix |
|---|---|
| "No Owlbear Rodeo tab is open" | Open your room (owlbear.app or owlbear.rodeo), then reload it. |
| "Reload your Owlbear tab" | The Owlbear tab was open before you installed the extension. Reload it. |
| "Couldn't reach the extension" | Reload the Myth-Weavers page (this happens after updating the extension). |
| Sent ✓, but nothing appears in Owlbear | Make sure the GM turned **MythBear** on in the room, then try **Test d20**. |

## Notes and limits

- Built for the Myth-Weavers **Pathfinder** (1e) template. It reads the sheet's named fields (`Skill27Mod`, `Weapon1AB`, and so on), so other templates won't get buttons.
- It rolls the numbers that are on the sheet. Keep your sheet up to date.
- Dice are rolled in each player's browser with a cryptographically fair random generator. Like Owl20, it runs on trust: it's meant for friends, not for stopping cheaters.
- The roll log is kept separately on each person's computer (last 60 rolls). **Clear** only clears your own copy.
