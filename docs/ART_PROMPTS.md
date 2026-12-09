# MushRush art prompts for ChatGPT

How to use these:
1. Paste one prompt into ChatGPT image generation. Keep **one chat per batch** so the style stays consistent, and start with:
   *"For every image in this chat, use this exact style: Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background."*
2. Download the image and run it through the prep tool (it removes the magenta, trims, and snaps to the game's pixel size):
   `python3 tools/prep_art.py species <image.png> <species_id> <stage>`  (add `--back` for back sprites)
3. Rebuild (`python3 tools/build.py`). Anything you haven't replaced yet keeps its placeholder.

Back sprites are optional: if a stage has no `_back.png`, the game mirrors the front art.
Sizes the tool produces: battle sprites 96×96, overworld characters 32×32 frames (3×4 sheet), trainer portraits 96×96, items 16×16, tiles 16×16.

---

## Species (25 species, 42 life stages)

### 001 King Bolete (*Boletus edulis (group)*) - id `king_bolete`

**Stage 0: Bolete Button** (ROOT)  
`prep_art.py species IMG king_bolete 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: King Bolete (Boletus edulis (group)), a small, fat button: tiny dark-brown cap barely wider than a swollen club-shaped white stem; stem shows a fine white net pattern (reticulation). Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a small, fat button: tiny dark-brown cap barely wider than a swollen club-shaped white stem; stem shows a fine white net pattern (reticulation).

**Stage 1: Young Bolete** (ROOT)  
`prep_art.py species IMG king_bolete 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: King Bolete (Boletus edulis (group)), a young bolete: rounded chestnut-brown cap, thick bulbous pale stem with net pattern, pale whitish-yellow pores (sponge, NO gills) under the cap. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a young bolete: rounded chestnut-brown cap, thick bulbous pale stem with net pattern, pale whitish-yellow pores (sponge, NO gills) under the cap.

**Stage 2: King Bolete** (ROOT)  
`prep_art.py species IMG king_bolete 2`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: King Bolete (Boletus edulis (group)), a big mature king bolete: broad bun-like reddish-brown cap, massive pale stem with a raised white net pattern near the top, yellow-olive sponge-like pores underneath (NO gills). Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a big mature king bolete: broad bun-like reddish-brown cap, massive pale stem with a raised white net pattern near the top, yellow-olive sponge-like pores underneath (NO gills).

### 002 Chicken of the Woods (*Laetiporus sulphureus*) - id `chicken_woods`

**Stage 0: Sulphur Knob** (ROT)  
`prep_art.py species IMG chicken_woods 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Chicken of the Woods (Laetiporus sulphureus), a young knobby cluster of bright orange lumps with sulfur-yellow edges bursting from a split in oak bark. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a young knobby cluster of bright orange lumps with sulfur-yellow edges bursting from a split in oak bark.

**Stage 1: Sulphur Shelf** (ROT)  
`prep_art.py species IMG chicken_woods 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Chicken of the Woods (Laetiporus sulphureus), overlapping fan-shaped shelves, bright orange on top, sulfur-yellow pore surface underneath, growing on an oak trunk. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: overlapping fan-shaped shelves, bright orange on top, sulfur-yellow pore surface underneath, growing on an oak trunk.

**Stage 2: Chicken of the Woods** (ROT/SHELF)  
`prep_art.py species IMG chicken_woods 2`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Chicken of the Woods (Laetiporus sulphureus), a large tiered rosette of many overlapping orange shelves with wavy sulfur-yellow margins, pores (not gills) underneath, on an oak log. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a large tiered rosette of many overlapping orange shelves with wavy sulfur-yellow margins, pores (not gills) underneath, on an oak log.

### 003 Honey Mushroom (*Armillaria mellea*) - id `honey_mushroom`

**Stage 0: Bootlace** (PARASITE)  
`prep_art.py species IMG honey_mushroom 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Honey Mushroom (Armillaria mellea), black, shiny, branching bootlace-like rhizomorph strands spreading over wood and under loose bark, with a few pale growing tips. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: black, shiny, branching bootlace-like rhizomorph strands spreading over wood and under loose bark, with a few pale growing tips.

**Stage 1: Honey Button** (PARASITE)  
`prep_art.py species IMG honey_mushroom 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Honey Mushroom (Armillaria mellea), a small cluster of 3 young honey-yellow mushrooms with tiny dark hairs on the caps and a whitish ring on each stem, joined at the base. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a small cluster of 3 young honey-yellow mushrooms with tiny dark hairs on the caps and a whitish ring on each stem, joined at the base.

**Stage 2: Honey Mushroom** (PARASITE/GLOW)  
`prep_art.py species IMG honey_mushroom 2`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Honey Mushroom (Armillaria mellea), a dense cluster of honey-brown capped mushrooms with fine dark hair-like scales near the cap centers, whitish rings on the stems, growing from the base of a stump; faint green glow (foxfire) on the wood. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a dense cluster of honey-brown capped mushrooms with fine dark hair-like scales near the cap centers, whitish rings on the stems, growing from the base of a stump; faint green glow (foxfire) on the wood.

### 004 Fly Agaric (*Amanita muscaria var. guessowii*) - id `fly_agaric`

**Stage 0: Agaric Button** (TOXIN/ROOT)  
`prep_art.py species IMG fly_agaric 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Fly Agaric (Amanita muscaria var. guessowii), an egg-like white button with a cracked surface showing a yellow-orange cap peeking through, covered in white veil patches. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: an egg-like white button with a cracked surface showing a yellow-orange cap peeking through, covered in white veil patches.

**Stage 1: Fly Agaric** (TOXIN/ROOT)  
`prep_art.py species IMG fly_agaric 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Fly Agaric (Amanita muscaria var. guessowii), Amanita muscaria var. guessowii: YELLOW-ORANGE (not red) cap covered in raised white-cream warts, white gills, a skirt-like ring, and a bulbous base with concentric rings of veil tissue. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Amanita muscaria var. guessowii: YELLOW-ORANGE (not red) cap covered in raised white-cream warts, white gills, a skirt-like ring, and a bulbous base with concentric rings of veil tissue.

### 005 Destroying Angel (*Amanita bisporigera*) - id `destroying_angel`

**Stage 0: Angel Egg** (TOXIN/ROOT)  
`prep_art.py species IMG destroying_angel 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Destroying Angel (Amanita bisporigera), a pure white egg-shaped button emerging from a white sac-like cup (volva) in the soil. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a pure white egg-shaped button emerging from a white sac-like cup (volva) in the soil.

**Stage 1: Destroying Angel** (TOXIN/ROOT)  
`prep_art.py species IMG destroying_angel 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Destroying Angel (Amanita bisporigera), Amanita bisporigera: an elegant PURE WHITE mushroom, smooth cap, white gills, a thin skirt-like ring on a slender white stem, and a white sac-like cup (volva) at the base. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Amanita bisporigera: an elegant PURE WHITE mushroom, smooth cap, white gills, a thin skirt-like ring on a slender white stem, and a white sac-like cup (volva) at the base.

### 006 Oyster Mushroom (*Pleurotus ostreatus*) - id `oyster`

**Stage 0: Oyster Pins** (ROT)  
`prep_art.py species IMG oyster 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Oyster Mushroom (Pleurotus ostreatus), a cluster of tiny gray-brown pins and baby fan-shaped caps on a dead log. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a cluster of tiny gray-brown pins and baby fan-shaped caps on a dead log.

**Stage 1: Oyster Mushroom** (ROT)  
`prep_art.py species IMG oyster 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Oyster Mushroom (Pleurotus ostreatus), overlapping gray to tan oyster-shaped fan caps with white gills running down a short off-center stem, shelving on a dead hardwood log. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: overlapping gray to tan oyster-shaped fan caps with white gills running down a short off-center stem, shelving on a dead hardwood log.

### 007 Turkey Tail (*Trametes versicolor*) - id `turkey_tail`

**Stage 0: Turkey Tail** (ROT/SHELF)  
`prep_art.py species IMG turkey_tail 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Turkey Tail (Trametes versicolor), thin, leathery, overlapping brackets with many concentric fuzzy bands of brown, tan, gray and bluish color (like a fanned turkey tail) and a white pore surface underneath, on a dead log. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: thin, leathery, overlapping brackets with many concentric fuzzy bands of brown, tan, gray and bluish color (like a fanned turkey tail) and a white pore surface underneath, on a dead log.

### 008 Hemlock Reishi (*Ganoderma tsugae*) - id `hemlock_reishi`

**Stage 0: Reishi Knob** (SHELF)  
`prep_art.py species IMG hemlock_reishi 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Hemlock Reishi (Ganoderma tsugae), a young white-tipped knob or antler of reddish lacquered fungus growing from a hemlock stump. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a young white-tipped knob or antler of reddish lacquered fungus growing from a hemlock stump.

**Stage 1: Hemlock Reishi** (SHELF/ROT)  
`prep_art.py species IMG hemlock_reishi 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Hemlock Reishi (Ganoderma tsugae), Ganoderma tsugae: a shiny, varnished-looking red-brown kidney-shaped shelf with a yellow-white growing margin, white pore surface, on hemlock wood. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Ganoderma tsugae: a shiny, varnished-looking red-brown kidney-shaped shelf with a yellow-white growing margin, white pore surface, on hemlock wood.

### 009 Tinder Conk (*Fomes excavatus*) - id `tinder_conk`

**Stage 0: Tinder Conk** (SHELF/EMBER)  
`prep_art.py species IMG tinder_conk 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Tinder Conk (Fomes excavatus), a gray, hoof-shaped woody conk with concentric ridges, growing on a white birch trunk with black birch markings; brown pore surface underneath. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a gray, hoof-shaped woody conk with concentric ridges, growing on a white birch trunk with black birch markings; brown pore surface underneath.

### 010 Lion's Mane (*Hericium erinaceus*) - id `lions_mane`

**Stage 0: Mane Puff** (ROT)  
`prep_art.py species IMG lions_mane 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Lion's Mane (Hericium erinaceus), a small white puffball-like knob covered in short soft spines. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a small white puffball-like knob covered in short soft spines.

**Stage 1: Lion's Mane** (ROT)  
`prep_art.py species IMG lions_mane 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Lion's Mane (Hericium erinaceus), Hericium erinaceus: a single white mound with long cascading icicle-like spines hanging down (no cap, no gills), growing from a wound on a hardwood trunk. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Hericium erinaceus: a single white mound with long cascading icicle-like spines hanging down (no cap, no gills), growing from a wound on a hardwood trunk.

### 011 Shaggy Mane (*Coprinus comatus*) - id `shaggy_mane`

**Stage 0: Shaggy Mane** (SOIL)  
`prep_art.py species IMG shaggy_mane 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Shaggy Mane (Coprinus comatus), Coprinus comatus: a tall white cylindrical cap covered with shaggy upturned brownish scales, on a slender white stem, in grass. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Coprinus comatus: a tall white cylindrical cap covered with shaggy upturned brownish scales, on a slender white stem, in grass.

**Stage 1: Inky Mane** (SOIL)  
`prep_art.py species IMG shaggy_mane 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Shaggy Mane (Coprinus comatus), the same shaggy mane, its lower cap edge dissolving into dripping black ink (deliquescing), with black drops falling. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: the same shaggy mane, its lower cap edge dissolving into dripping black ink (deliquescing), with black drops falling.

### 012 Giant Puffball (*Calvatia gigantea*) - id `giant_puffball`

**Stage 0: Young Puffball** (SPORE)  
`prep_art.py species IMG giant_puffball 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Giant Puffball (Calvatia gigantea), a smooth, pure white, round young puffball sitting in meadow grass. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a smooth, pure white, round young puffball sitting in meadow grass.

**Stage 1: Giant Puffball** (SPORE)  
`prep_art.py species IMG giant_puffball 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Giant Puffball (Calvatia gigantea), a huge mature puffball, cracked and turning tan-brown on the surface, releasing a faint cloud of olive-brown spores. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a huge mature puffball, cracked and turning tan-brown on the surface, releasing a faint cloud of olive-brown spores.

### 013 Earthstar (*Geastrum saccatum*) - id `earthstar`

**Stage 0: Earthstar Bulb** (SPORE)  
`prep_art.py species IMG earthstar 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Earthstar (Geastrum saccatum), a small onion-shaped tan bulb with a pointed tip half-buried in leaf litter. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a small onion-shaped tan bulb with a pointed tip half-buried in leaf litter.

**Stage 1: Earthstar** (SPORE)  
`prep_art.py species IMG earthstar 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Earthstar (Geastrum saccatum), Geastrum saccatum: a tan outer skin split into 6-8 pointed rays opening like a star, cradling a round spore sac with a small pointed opening on top. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Geastrum saccatum: a tan outer skin split into 6-8 pointed rays opening like a star, cradling a round spore sac with a small pointed opening on top.

### 014 Jack-o'-Lantern (*Omphalotus illudens*) - id `jack_o_lantern`

**Stage 0: Lantern Buds** (GLOW/TOXIN)  
`prep_art.py species IMG jack_o_lantern 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Jack-o'-Lantern (Omphalotus illudens), a cluster of young bright orange mushrooms at the base of an oak stump. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a cluster of young bright orange mushrooms at the base of an oak stump.

**Stage 1: Jack-o'-Lantern** (GLOW/TOXIN)  
`prep_art.py species IMG jack_o_lantern 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Jack-o'-Lantern (Omphalotus illudens), Omphalotus illudens: a dense cluster of bright pumpkin-orange mushrooms with true gills running down the stems; the gills glow a faint green in the dark. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Omphalotus illudens: a dense cluster of bright pumpkin-orange mushrooms with true gills running down the stems; the gills glow a faint green in the dark.

### 015 Bitter Oyster (*Panellus stipticus*) - id `bitter_oyster`

**Stage 0: Bitter Oyster** (GLOW/ROT)  
`prep_art.py species IMG bitter_oyster 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Bitter Oyster (Panellus stipticus), Panellus stipticus: many tiny tan-orange kidney-shaped fan caps crowded on a dead branch, gills glowing soft green. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Panellus stipticus: many tiny tan-orange kidney-shaped fan caps crowded on a dead branch, gills glowing soft green.

### 016 Lobster Mushroom (*Hypomyces lactifluorum*) - id `lobster`

**Stage 0: Lobster Mushroom** (PARASITE/ROOT)  
`prep_art.py species IMG lobster 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Lobster Mushroom (Hypomyces lactifluorum), Hypomyces lactifluorum: a firm, twisted, bright red-orange mushroom with a bumpy pimpled surface and the gills reduced to blunt ridges, half-buried in moss. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Hypomyces lactifluorum: a firm, twisted, bright red-orange mushroom with a bumpy pimpled surface and the gills reduced to blunt ridges, half-buried in moss.

### 017 Scarlet Caterpillarclub (*Cordyceps militaris*) - id `caterpillar_club`

**Stage 0: Caterpillarclub** (PARASITE)  
`prep_art.py species IMG caterpillar_club 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Scarlet Caterpillarclub (Cordyceps militaris), Cordyceps militaris: 2-3 bright orange club-shaped stalks with bumpy tops rising out of moss and soil (the buried moth pupa hinted at the base). Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Cordyceps militaris: 2-3 bright orange club-shaped stalks with bumpy tops rising out of moss and soil (the buried moth pupa hinted at the base).

### 018 Witch's Butter (*Tremella mesenterica*) - id `witchs_butter`

**Stage 0: Witch's Butter** (JELLY)  
`prep_art.py species IMG witchs_butter 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Witch's Butter (Tremella mesenterica), Tremella mesenterica: a bright golden-yellow wobbly, brain-like jelly fungus with glossy folded lobes on a dead branch. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Tremella mesenterica: a bright golden-yellow wobbly, brain-like jelly fungus with glossy folded lobes on a dead branch.

### 019 Dog Vomit Slime Mold (*Fuligo septica*) - id `dog_vomit_slime`

**Stage 0: Plasmodium** (SLIME)  
`prep_art.py species IMG dog_vomit_slime 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Dog Vomit Slime Mold (Fuligo septica), Fuligo septica plasmodium: a bright yellow spreading net of veins and blobs flowing over wood-chip mulch. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Fuligo septica plasmodium: a bright yellow spreading net of veins and blobs flowing over wood-chip mulch.

**Stage 1: Dog Vomit Slime** (SLIME)  
`prep_art.py species IMG dog_vomit_slime 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Dog Vomit Slime Mold (Fuligo septica), the hardened form: a lumpy, spongy cream-yellow crusty mass (aethalium) on mulch. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: the hardened form: a lumpy, spongy cream-yellow crusty mass (aethalium) on mulch.

### 020 British Soldiers (*Cladonia cristatella*) - id `british_soldiers`

**Stage 0: British Soldiers** (LICHEN)  
`prep_art.py species IMG british_soldiers 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: British Soldiers (Cladonia cristatella), Cladonia cristatella: tiny gray-green branching lichen stalks with bright red caps on top, over a mat of gray-green lichen scales on rotting wood. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Cladonia cristatella: tiny gray-green branching lichen stalks with bright red caps on top, over a mat of gray-green lichen scales on rotting wood.

### 021 Ravenel's Stinkhorn (*Phallus ravenelii*) - id `stinkhorn`

**Stage 0: Stinkhorn Egg** (STINK)  
`prep_art.py species IMG stinkhorn 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Ravenel's Stinkhorn (Phallus ravenelii), a white-pinkish jelly-filled egg with pink cord-like strands at the base, half-buried in mulch. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: a white-pinkish jelly-filled egg with pink cord-like strands at the base, half-buried in mulch.

**Stage 1: Ravenel's Stinkhorn** (STINK)  
`prep_art.py species IMG stinkhorn 1`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Ravenel's Stinkhorn (Phallus ravenelii), Phallus ravenelii: a white spongy hollow stalk with a dark olive-brown slimy cap on top and a white cup at the base; a few flies. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Phallus ravenelii: a white spongy hollow stalk with a dark olive-brown slimy cap on top and a white cup at the base; a few flies.

### 022 Black Trumpet (*Craterellus fallax*) - id `black_trumpet`

**Stage 0: Black Trumpet** (ROOT)  
`prep_art.py species IMG black_trumpet 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Black Trumpet (Craterellus fallax), Craterellus fallax: three dark gray-black hollow, vase- or trumpet-shaped mushrooms with wavy rims, among oak leaves and moss. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Craterellus fallax: three dark gray-black hollow, vase- or trumpet-shaped mushrooms with wavy rims, among oak leaves and moss.

### 023 Indigo Milk Cap (*Lactarius indigo*) - id `indigo_milkcap`

**Stage 0: Indigo Milk Cap** (ROOT)  
`prep_art.py species IMG indigo_milkcap 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Indigo Milk Cap (Lactarius indigo), Lactarius indigo: an entirely indigo-blue mushroom with a slightly sunken cap showing darker concentric zones, blue gills, and a drop of blue milk (latex) at a broken edge. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Lactarius indigo: an entirely indigo-blue mushroom with a slightly sunken cap showing darker concentric zones, blue gills, and a drop of blue milk (latex) at a broken edge.

### 024 Yellow Morel (*Morchella americana*) - id `morel`

**Stage 0: Yellow Morel** (SOIL)  
`prep_art.py species IMG morel 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: Yellow Morel (Morchella americana), Morchella americana: a honeycomb-pitted, cone-shaped yellow-tan cap with deep pits and ridges, on a white hollow stem. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Morchella americana: a honeycomb-pitted, cone-shaped yellow-tan cap with deep pits and ridges, on a white hollow stem.

### 025 The Sickener (*Russula emetica (group)*) - id `sickener`

**Stage 0: The Sickener** (ROOT/TOXIN)  
`prep_art.py species IMG sickener 0`

> Pixel art battle sprite in the style of Nintendo DS Pokémon games (Platinum / HeartGold): crisp hard-edged pixels, clean 1-pixel dark outline, 2–3 tone cel shading lit from the upper left, limited palette, NO anti-aliasing, NO text, NO face or eyes (it's a real organism, drawn accurately). One single subject, centered, filling most of the frame, viewed from a slight front angle. Flat solid magenta (#FF00FF) background. Subject: The Sickener (Russula emetica (group)), Russula emetica: a bright scarlet-red smooth cap, pure white brittle gills and a pure white stem, in green moss. Habitat details at the base only (a little moss, soil or wood), no full scene.

Back view (optional, `--back`): 

> Same mushroom seen from BEHIND and slightly above, as the player's own creature in a DS Pokémon battle (back view), larger and cropped at the bottom edge. Same style, colors and outline. Flat solid magenta (#FF00FF) background. Subject: Russula emetica: a bright scarlet-red smooth cap, pure white brittle gills and a pure white stem, in green moss.

---

## Overworld characters (3 columns × 4 rows sheet)
Rows top to bottom: walking DOWN (toward viewer), UP (away), LEFT, RIGHT. Columns: standing, left foot forward, right foot forward.
`prep_art.py chars IMG <sprite>`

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
`prep_art.py trainer IMG <sprite>`

> Pixel art trainer battle sprite in the style of Nintendo DS Pokémon trainer portraits: full body, facing the viewer, confident pose, crisp outline, cel shading, no anti-aliasing, no text. Flat solid magenta (#FF00FF) background. Character: CHARACTER

Also make `player_back`: the player seen from behind, waist up, as in the DS "throwing a Poké Ball" battle intro (`prep_art.py trainer IMG player_back`).

## Items (16×16)
`prep_art.py item IMG <id>` with ids: paper_bag, wax_bag, wicker, spore_jar, trail_mix, energy_bar, first_aid, antidote, mister, wake_bell, warm_pack, stim, field_kit, rain_drop, basket (starter basket on the lab table)

> A single tiny pixel art item icon in the style of Nintendo DS Pokémon bag icons, crisp outline, no text, centered, flat solid magenta (#FF00FF) background: ITEM

## Tiles (16×16, top-down, DS Pokémon overworld style)
`prep_art.py tile IMG <tile_key>`; for trees use `tile IMG tree` with one 2×2-tile tree image.

> A single seamless top-down pixel art map tile in the style of Nintendo DS Pokémon HeartGold overworld tiles, viewed from above at a slight angle, crisp pixels, no anti-aliasing, no outline around the tile edge, fills the whole square: TILE

Tile keys: grass, grass2, path, litter, flowers, tree_tl, tree_tr, tree_bl, tree_br, water, water_top, fence, sign, log, rock, ledge, roofR_top, roofR_mid, roofR_eave, wall, window, door, roofG_top, roofG_mid, roofG_eave, roofB_top, roofB_mid, roofB_eave, roofP_top, roofP_mid, roofP_eave, floor, wall_in, counter, table, bookshelf, rug, mat, heal_machine, pc, plant, moss, stump, bridge, bed, window_in, dark, shelf_goods.
Notes: `litter` is the encounter "tall grass" (deep autumn leaf litter with fern fronds); `moss` is the forest encounter ground (mossy mounds with tiny mushrooms). Roofs come in four colors (R red-brown houses, G green Ranger Station, B blue Outfitters, P slate gray lab/trial hall), each as top / mid / eave rows.
