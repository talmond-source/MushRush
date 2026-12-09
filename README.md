# MushRush

A DS-era, Pokémon-style creature collector where every creature is a real New England / Northeast mushroom (plus one slime mold and one lichen). Built on **Phaser 3**. Zanmann Studios.

**Status: engine build 0.1.** Every core system works with placeholder art and a placeholder story: 25 species, 42 life stages, 69 moves, 13 types, and 11 maps (2 towns, 1 trail, 1 forest, 7 interiors).

## Play
Open `dist/student/index.html` (no touch controls, for the student GitHub site) or `dist/app/index.html` (touch controls, for the App Store build). On Chromebooks these must be opened from a hosted link (GitHub Pages), not a downloaded file.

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
node test/play.js dev opening   # headless playthrough: intro, name, starter, rival battle (screenshots in /tmp/shots)
node test/play.js dev explore   # wild battle + catch, trainer, menus
node test/play.js dev leader    # heal station, trial hall, blackout
node test/play.js dev badge     # beating the Trial Captain
node test/phone.js              # touch controls on portrait/landscape phone viewports
```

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
| `src/50–53_*.js` | Boot/title, overworld, battle scenes |
| `src/54_scripts.js` | Story events (placeholder story) |
| `src/55_touch.js` | Touch controls; **left out of the student build** |
| `tools/` | build, font baker, art prep, prompt generator |

## Adding content
- **Species:** add an entry to `MR.SPECIES` (stages, base stats `[HP, Atk, Def, SpA, SpD, Spe]`, `evolve` level, learnset, text), put it in an encounter table, run `node test/logic.test.js`, then `node tools/make_prompts.js` for its art prompt.
- **Map:** draw rows with the legend in `14_data_tiles.js` (trees must be 2×2 blocks on even coordinates), add warps both ways, then run the logic test (it checks every warp is reachable and lands on open ground).
- **Story:** `npcs[].script` names a function in `MR.Scripts`; flags (`MR.setFlag`, `showIf`/`hideIf`) gate events.

## Mechanics (Gen 3-lite)
6 stats with physical/special set per move, STAB, a 13-type chart, crits, ±6 stat stages, accuracy, priority, 5 status conditions plus confusion, flinch, leech and protect, 3 weathers, Gen 3 catch formula (bag tiers ×1 / ×1.5 / ×2, Spore Jar never fails), Gen 3 escape formula, medium-fast XP shared among participants, move learning with forget-a-move, and life-stage evolution (cancel with B). No abilities, EVs, IVs, natures or held items, as chosen.

## Importing Tom's ChatGPT art in bulk
`tools/sheets.json` maps each uploaded sheet to a game name (walking sheets, 4-character standing lineups, rooms).
`python3 tools/import_sheets.py` cuts them all into `art/chars/` (40x58 frames, scaled to match Professor Almond) and `art/rooms/` (32 px per tile).
ChatGPT draws the same walking step twice, so the importer mirrors the front/back step for the other foot and reuses the side stride.
Rooms are background images: the map's `rows` still define walls, counters, mats and stairs, and the tile layer is hidden.
