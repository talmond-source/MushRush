// Writes docs/ART_PROMPTS.md: one ChatGPT image prompt per species stage, character, trainer and tile family.
// usage: node tools/make_prompts.js
const fs = require("fs"), path = require("path");
const MR = require("../test/load")((f) => /^(00|1\d|20)_/.test(f));

// Field-ID features the art must show so students can actually identify the species.
const ID = {
  king_bolete: ["a small, fat button: tiny dark-brown cap barely wider than a swollen club-shaped white stem; stem shows a fine white net pattern (reticulation)", "a young bolete: rounded chestnut-brown cap, thick bulbous pale stem with net pattern, pale whitish-yellow pores (sponge, NO gills) under the cap", "a big mature king bolete: broad bun-like reddish-brown cap, massive pale stem with a raised white net pattern near the top, yellow-olive sponge-like pores underneath (NO gills)"],
  chicken_woods: ["a young knobby cluster of bright orange lumps with sulfur-yellow edges bursting from a split in oak bark", "overlapping fan-shaped shelves, bright orange on top, sulfur-yellow pore surface underneath, growing on an oak trunk", "a large tiered rosette of many overlapping orange shelves with wavy sulfur-yellow margins, pores (not gills) underneath, on an oak log"],
  honey_mushroom: ["black, shiny, branching bootlace-like rhizomorph strands spreading over wood and under loose bark, with a few pale growing tips", "a small cluster of 3 young honey-yellow mushrooms with tiny dark hairs on the caps and a whitish ring on each stem, joined at the base", "a dense cluster of honey-brown capped mushrooms with fine dark hair-like scales near the cap centers, whitish rings on the stems, growing from the base of a stump; faint green glow (foxfire) on the wood"],
  fly_agaric: ["an egg-like white button with a cracked surface showing a yellow-orange cap peeking through, covered in white veil patches", "Amanita muscaria var. guessowii: YELLOW-ORANGE (not red) cap covered in raised white-cream warts, white gills, a skirt-like ring, and a bulbous base with concentric rings of veil tissue"],
  destroying_angel: ["a pure white egg-shaped button emerging from a white sac-like cup (volva) in the soil", "Amanita bisporigera: an elegant PURE WHITE mushroom, smooth cap, white gills, a thin skirt-like ring on a slender white stem, and a white sac-like cup (volva) at the base"],
  oyster: ["a cluster of tiny gray-brown pins and baby fan-shaped caps on a dead log", "overlapping gray to tan oyster-shaped fan caps with white gills running down a short off-center stem, shelving on a dead hardwood log"],
  turkey_tail: ["thin, leathery, overlapping brackets with many concentric fuzzy bands of brown, tan, gray and bluish color (like a fanned turkey tail) and a white pore surface underneath, on a dead log"],
  hemlock_reishi: ["a young white-tipped knob or antler of reddish lacquered fungus growing from a hemlock stump", "Ganoderma tsugae: a shiny, varnished-looking red-brown kidney-shaped shelf with a yellow-white growing margin, white pore surface, on hemlock wood"],
  tinder_conk: ["a gray, hoof-shaped woody conk with concentric ridges, growing on a white birch trunk with black birch markings; brown pore surface underneath"],
  lions_mane: ["a small white puffball-like knob covered in short soft spines", "Hericium erinaceus: a single white mound with long cascading icicle-like spines hanging down (no cap, no gills), growing from a wound on a hardwood trunk"],
  shaggy_mane: ["Coprinus comatus: a tall white cylindrical cap covered with shaggy upturned brownish scales, on a slender white stem, in grass", "the same shaggy mane, its lower cap edge dissolving into dripping black ink (deliquescing), with black drops falling"],
  giant_puffball: ["a smooth, pure white, round young puffball sitting in meadow grass", "a huge mature puffball, cracked and turning tan-brown on the surface, releasing a faint cloud of olive-brown spores"],
  earthstar: ["a small onion-shaped tan bulb with a pointed tip half-buried in leaf litter", "Geastrum saccatum: a tan outer skin split into 6-8 pointed rays opening like a star, cradling a round spore sac with a small pointed opening on top"],
  jack_o_lantern: ["a cluster of young bright orange mushrooms at the base of an oak stump", "Omphalotus illudens: a dense cluster of bright pumpkin-orange mushrooms with true gills running down the stems; the gills glow a faint green in the dark"],
  bitter_oyster: ["Panellus stipticus: many tiny tan-orange kidney-shaped fan caps crowded on a dead branch, gills glowing soft green"],
  lobster: ["Hypomyces lactifluorum: a firm, twisted, bright red-orange mushroom with a bumpy pimpled surface and the gills reduced to blunt ridges, half-buried in moss"],
  caterpillar_club: ["Cordyceps militaris: 2-3 bright orange club-shaped stalks with bumpy tops rising out of moss and soil (the buried moth pupa hinted at the base)"],
  witchs_butter: ["Tremella mesenterica: a bright golden-yellow wobbly, brain-like jelly fungus with glossy folded lobes on a dead branch"],
  dog_vomit_slime: ["Fuligo septica plasmodium: a bright yellow spreading net of veins and blobs flowing over wood-chip mulch", "the hardened form: a lumpy, spongy cream-yellow crusty mass (aethalium) on mulch"],
  british_soldiers: ["Cladonia cristatella: tiny gray-green branching lichen stalks with bright red caps on top, over a mat of gray-green lichen scales on rotting wood"],
  stinkhorn: ["a white-pinkish jelly-filled egg with pink cord-like strands at the base, half-buried in mulch", "Phallus ravenelii: a white spongy hollow stalk with a dark olive-brown slimy cap on top and a white cup at the base; a few flies"],
  black_trumpet: ["Craterellus fallax: three dark gray-black hollow, vase- or trumpet-shaped mushrooms with wavy rims, among oak leaves and moss"],
  indigo_milkcap: ["Lactarius indigo: an entirely indigo-blue mushroom with a slightly sunken cap showing darker concentric zones, blue gills, and a drop of blue milk (latex) at a broken edge"],
  morel: ["Morchella americana: a honeycomb-pitted, cone-shaped yellow-tan cap with deep pits and ridges, on a white hollow stem"],
  sickener: ["Russula emetica: a bright scarlet-red smooth cap, pure white brittle gills and a pure white stem, in green moss"],
};
const STYLE = "Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background.";
const BACK = "Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background.";

let md = `# MushRush art prompts for ChatGPT

How to use these:
1. Paste one prompt into ChatGPT image generation. Keep **one chat per batch** so the style stays consistent, and start with:
   *"For every image in this chat, use this exact style: ${STYLE}"*
2. Download the image and run it through the prep tool (it removes the magenta, trims, and snaps to the game's pixel size):
   \`python3 tools/prep_art.py species <image.png> <species_id> <stage>\`  (add \`--back\` for back sprites)
3. Rebuild (\`python3 tools/build.py\`). Anything you haven't replaced yet keeps its placeholder.

Back sprites are optional: if a stage has no \`_back.png\`, the game mirrors the front art.
Sizes the tool produces: battle sprites 96×96, overworld characters 32×32 frames (3×4 sheet), trainer portraits 96×96, items 16×16, tiles 16×16.

---

## Species (${MR.SPECIES.length} species, ${MR.SPECIES.reduce((a, s) => a + s.stages.length, 0)} life stages)
`;
for (const s of MR.SPECIES) {
  md += `\n### ${String(s.dexNo).padStart(3, "0")} ${s.name} (*${s.sci}*) - id \`${s.id}\`\n`;
  s.stages.forEach((st, i) => {
    const feat = (ID[s.id] || [])[i] || st.name;
    md += `\n**Stage ${i}: ${st.name}** (${st.types.join("/")})  \n\`prep_art.py species IMG ${s.id} ${i}\`\n\n> ${STYLE} Subject: ${s.name} (${s.sci}), ${feat}. Habitat details at the base only (a little moss, soil or wood), no full scene.\n\n`;
    md += `Back view (optional, \`--back\`): \n\n> ${BACK} Subject: ${feat}.\n`;
  });
}
md += `
---

## Overworld characters (3 columns × 4 rows sheet)
Rows top to bottom: walking DOWN (toward viewer), UP (away), LEFT, RIGHT. Columns: standing, left foot forward, right foot forward.
\`prep_art.py chars IMG <sprite>\`

> Pixel art overworld sprite sheet in the style of Nintendo DS Pokémon (HeartGold/Platinum) overworld characters: a small chibi character with a big head, about 16×24 pixels per frame, crisp 1-pixel outline, no anti-aliasing. Arrange exactly 12 frames in a 3-column by 4-row grid with equal spacing: row 1 walking toward the viewer, row 2 walking away, row 3 walking left, row 4 walking right; columns are standing, left step, right step. Flat solid magenta (#FF00FF) background. Character: CHARACTER

| sprite | CHARACTER description (placeholder story; rename freely) |
|---|---|
| player | young forager with a tan bucket hat with a brown band, red shirt, navy pants, brown satchel |
| rival | Fern: green hair, blue jacket, dark pants, tan backpack |
| prof | Dr. Briar: gray-haired mycologist in a white lab coat over a blue shirt |
| mom | friendly mom, auburn hair, pink top |
| ranger | park ranger in a green uniform and brown campaign hat |
| clerk | outfitters shop clerk in a blue apron |
| kid | small kid in a yellow shirt |
| oldman | old man in a tan cardigan |
| lass | girl with blonde hair and a pink top |
| camper | camper with a green bucket hat and orange shirt |
| hiker | bearded hiker with a big green backpack |
| scientist | scientist in a lab coat with glasses |
| captain | Captain Birch: trial captain in a gray coat with a dark red cap |

## Trainer battle portraits (96×96)
\`prep_art.py trainer IMG <sprite>\`

> Pixel art trainer battle sprite in the style of Nintendo DS Pokémon trainer portraits: full body, facing the viewer, confident pose, crisp outline, cel shading, no anti-aliasing, no text. Flat solid magenta (#FF00FF) background. Character: CHARACTER

Also make \`player_back\`: the player seen from behind, waist up, as in the DS "throwing a Poké Ball" battle intro (\`prep_art.py trainer IMG player_back\`).

## Items (16×16)
\`prep_art.py item IMG <id>\` with ids: ${Object.keys(MR.ITEMS).join(", ")}, basket (starter basket on the lab table)

> A single tiny pixel art item icon in the style of Nintendo DS Pokémon bag icons, crisp outline, no text, centered, flat solid magenta (#FF00FF) background: ITEM

## Tiles (16×16, top-down, DS Pokémon overworld style)
\`prep_art.py tile IMG <tile_key>\`; for trees use \`tile IMG tree\` with one 2×2-tile tree image.

> A single seamless top-down pixel art map tile in the style of Nintendo DS Pokémon HeartGold overworld tiles, viewed from above at a slight angle, crisp pixels, no anti-aliasing, no outline around the tile edge, fills the whole square: TILE

Tile keys: ${MR.TILES.map((t) => t.key).join(", ")}.
Notes: \`litter\` is the encounter "tall grass" (deep autumn leaf litter with fern fronds); \`moss\` is the forest encounter ground (mossy mounds with tiny mushrooms). Roofs come in four colors (R red-brown houses, G green Ranger Station, B blue Outfitters, P slate gray lab/trial hall), each as top / mid / eave rows.
`;
fs.mkdirSync(path.join(__dirname, "..", "docs"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "..", "docs", "ART_PROMPTS.md"), md);
console.log("wrote docs/ART_PROMPTS.md", md.length, "chars");
