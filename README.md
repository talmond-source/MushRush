# MushRush

A DS-era, Pokémon-style creature collector where every creature is a real New England / Northeast mushroom (plus one slime mold and one lichen). Built on **Phaser 3**. Zanmann Studios.

**Status: version 1.0.2 (TestFlight).** The full story, start to finish: Johnston (start, Professor Almond, Fern), Qingyuan (Lan Ying), then four arenas reached through the mycelium network:

| Stop | Quest | Leader / badge |
|---|---|---|
| Cypress Landing, Florida | clear six logs of invasive golden oysters; clone lab (gift Pink Oyster), spore-print quiz, lagoon mycofiltration | Marisol, Native Badge |
| Boston | moldy donut shop, hospital antifungal delivery, Genetitech tour, Fern rematch | Dr. Vale, Helix Badge |
| Ötztal village, about 3300 BCE | walk Ötzi home, the village's story of fungi through deep time, Tinder Polypore legendary | Chief Arak, Ember Badge |
| Qingyuan Mycelium Cellars | (three badges open the cellar) | Lan Ying, Balance Badge |
| Cape Canaveral, then the Moon | four badges open the gate; last Fern battle; rocket; Dr. Reyes's film logs; the Radiotroph | ending, credits, Mushdex certificate |

After the Moon (story order since Dec 30, 2026): Chornobyl (Shield Badge) and the Blue Mountains of Oregon (Rhizomorph Badge); then the Spore Gate in the BioLab opens five more towns, each with a gym: the Valley of the Kings in 1922, Alba, Paris, Tokyo and Transylvania (Lv. 68-89). With all eleven badges, Dr. Bondar calls you to Reactor 4 for the Lv. 91 E.F. Radiotroph, the only mushroom that can grow past Lv. 100 (to Lv. 110). Catching it opens the Battle Isles (Triple Threat and champion, Lv. 93-99), and the champion's win sends you to the Lv. 100 double battle with Professor Almond in Memorial Park, then the credits. `node test/story_order.test.js` plays that order through the real story scripts.

75 species, 49 maps. Side stories: Fern's arc, Lan Ying's visits, the Moon signal, Dr. Reyes's notebook pages, leader rematches after the Moon. Autosave, with a native backup on iPhone. 45 painted maps plus the original trail/forest maps. `node test/play.js dev story` runs every quest script; `node test/play.js dev marisol` plays a real leader battle.

## Play
Open `dist/student/index.html` (no touch controls, for the student GitHub site) or `dist/app/index.html` (touch controls, for the App Store build). On Chromebooks these must be opened from a hosted link (GitHub Pages), not a downloaded file. The student site is https://talmond-source.github.io/MushRush/ : the root index.html forwards to docs/index.html, so after a build copy dist/student/index.html to docs/index.html and push.

| | Keyboard | Controller | Touch (app build) |
|---|---|---|---|
| Move | Arrows / WASD | D-pad / stick | D-pad |
| A (talk, confirm) | Z / Space / J | A | A |
| B (cancel; hold to run) | X / Esc / K / Shift | B or X | B |
| Menu | Enter | Menu / Y | START |

Menus also accept mouse clicks and taps.

## Build
```
npm install                     # Phaser + Playwright (first time only)
python3 tools/build.py          # -> dist/student/index.html and dist/app/index.html
python3 tools/build.py dev      # -> dist/dev/index.html with MR.debug helpers in the console
```
Each build is a single self-contained HTML file (Phaser, code, fonts and art all inlined).

## Test
```
node test/logic.test.js         # validates all data + simulates 3,000 battles
node test/music.test.js         # soundtrack player: map themes, battle music, loop points, fallback
node test/pc.test.js            # Specimen Cabinet boxes: old saves keep every mushroom, MOVE keeps the team legal
node test/reach.test.js         # walks every map from a new save: every door, warp, person and object must be reachable
node test/push.test.js          # Chornobyl shelter tray room: pushes every tray onto its hot spot with the real overworld code
node test/exits.test.js         # walks out of (and back into) every Dec 25 themed room, mid-puzzle and solved too, with sprites that break like Phaser's once destroyed
node test/story_order.test.js    # the post-Moon story order: Oregon gym, the five expansion towns, Reactor 4, the Battle Isles, then the finale
node test/foe_heals.test.js     # wild and trainer mushrooms never have self-healing moves; caught ones get theirs back
node test/skin_eyes.test.js     # every skin tone keeps the same eyes on both protagonists, clear of the skin
node test/globe.test.js         # node-tree globe: land map, a pin per town, same unlocks as the old node menu, every pin reachable with the arrow keys
node test/globe.js              # node-tree globe in Chrome: travels to every town and the Moon by keys (wide) and by taps (phone upright and sideways)
node test/play.js dev opening   # headless playthrough: intro, name, starter, rival battle (screenshots in /tmp/shots)
node test/play.js dev explore   # wild battle + catch, trainer, menus
node test/play.js dev leader    # heal station, trial hall, blackout
node test/play.js dev badge     # beating the Trial Captain
node test/phone.js              # touch controls on portrait/landscape phone viewports
node test/battlepanel.js        # portrait touch battle panel: FIGHT/BAG/TEAM/RUN, moves, double-battle targets, YES/NO, taps only
```

## iPhone app (TestFlight)
`.github/workflows/ios.yml` builds `dist/app`, wraps it with Capacitor (`mobile/`, bundle ID `com.zanmannstudios.mushrush`) and uploads to TestFlight. It runs on pushes to `main` that touch the game, or by hand. It needs the repository secret `ASC_KEY_P8` (the App Store Connect API key file). `TestFlight setup` (run by hand) registers the bundle ID and, once the App Store Connect app record exists, adds the internal tester group.

Touch controls (app build only): upright phones show the painted MushRush handheld (`art/ui/pad.webp`, hit zones in `src/55_touch.js`). Turned sideways (iPhone or iPad), the game sits in the screen of a wide Micro-style handheld drawn in CSS (`#microShell` and `#padMicro` in `src/index.template.html`): D-pad on the left, A and B on the right with SELECT and START under them. `node test/phone.js` and `node test/padmove.js` check them. In a battle with the phone upright, the handheld gives way to a touch battle panel (`src/55b_touch_battle.js`): big mushroom-cap FIGHT, BAG, TEAM and RUN buttons, the four moves as type-coloured buttons with PP, and the battle text in large type (tap to continue). Battle menus still run through `MR.UI.menu` (its `panel` option), so keys and controllers work the same; the handheld comes back for the bag and team screens. `node test/battlepanel.js` checks it.

## Music
The soundtrack is in `music/` (one looping mp3 per area and battle type, composed in code; see `music/README.md`). The build copies it to `dist/<flavor>/music/`, and the game loads each track when it's first needed. After a build, also copy `dist/student/music/` to `docs/music/` with the index.html. Each track loads into Web Audio for seamless loops; if a device can't load or decode it that way (or the game is opened from a file), the browser's own audio player plays the same file instead. There is no chiptune music any more. MUSIC in Options sets the volume (OFF, LOW, MID, HIGH), and the box under the Options menu says which player is in use and, if the main one failed, why.

## Art (ChatGPT)
`docs/ART_PROMPTS.md` has a ready prompt for every species stage, character, trainer, item and tile, including the field-ID features each sprite must show.
Run each image through `tools/prep_art.py` (it removes the magenta background, trims, and snaps to pixel size), then rebuild. Missing art falls back to placeholders automatically, so you can replace art one sprite at a time.

## Project layout
| File | What's in it |
|---|---|
| `src/10_data_types.js` | Types, type chart, weather, status (see `docs/TYPE_CHART.md`) |
| `src/11_data_moves.js` | Every move |
| `src/12_data_species.js` | Species: life stages, stats, learnsets, field-guide text, edibility, placeholder art params |
| `src/13_data_items.js` | Items (catch bags/baskets, healing, status cures, Rain Drop revive) |
| `src/14_data_tiles.js` / `15_data_maps.js` | Tileset layout; maps drawn as text, with warps, NPCs, trainers, signs, encounter tables |
| `src/20_state.js` | Mushroom model, stats, XP, save/load (localStorage) |
| `src/21_battle_logic.js` | Gen 3-lite battle rules (pure logic, tested in Node) |
| `src/30–32_*.js` | Placeholder pixel-art painter |
| `src/40_ui.js`, `42_screens.js` | Text boxes, menus, Team/Summary/Bag/Mushdex/Shop/Storage/Name entry |
| `src/02_audio.js` | Sound effects and the music player (map to theme, battle music, looping, backup audio player, status for Options) |
| `src/50–53_*.js` | Boot/title, overworld, battle scenes |
| `src/54_scripts.js` | Story events (placeholder story) |
| `src/55_touch.js` | Touch controls; **left out of the student build** |
| `tools/` | build, font baker, art prep, prompt generator |

## Adding content
- **Species:** add an entry to `MR.SPECIES` (stages, base stats `[HP, Atk, Def, SpA, SpD, Spe]`, `evolve` level, learnset, text), put it in an encounter table, run `node test/logic.test.js`, then `node tools/make_prompts.js` for its art prompt.
- **Map:** draw rows with the legend in `14_data_tiles.js` (trees must be 2×2 blocks on even coordinates), add warps both ways, then run the logic test (it checks every warp is reachable and lands on open ground).
- **Story:** `npcs[].script` names a function in `MR.Scripts`; flags (`MR.setFlag`, `showIf`/`hideIf`) gate events.

## Mechanics (Gen 3-lite)
6 stats with physical/special set per move, STAB, a 14-type chart, crits, ±6 stat stages, accuracy, priority, 5 status conditions plus confusion, flinch, leech and protect, 3 weathers, Gen 3 catch formula (bag tiers ×1 / ×1.5 / ×2, Spore Jar never fails), Gen 3 escape formula, medium-fast XP shared among participants, move learning with forget-a-move, and life-stage evolution (cancel with B). No abilities, EVs, IVs, natures or held items, as chosen.

## Importing Tom's ChatGPT art in bulk
`tools/sheets.json` maps each uploaded sheet to a game name (walking sheets, 4-character standing lineups, rooms).
`python3 tools/import_sheets.py` cuts them all into `art/chars/` (40x58 frames, scaled to match Professor Almond) and `art/rooms/` (32 px per tile).
ChatGPT draws the same walking step twice, so the importer mirrors the front/back step for the other foot and reuses the side stride.
Rooms are background images: the map's `rows` still define walls, counters, mats and stairs, and the tile layer is hidden.
