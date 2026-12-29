// Moves. cat: P = physical (Atk vs Def), S = special (SpA vs SpD), X = status.
// acc: null never misses. eff: see MR.Battle.applyEffects for every supported key.
MR.MOVES = {
  // ---- Dad's HM Set (Mom's secret gift): any mushroom can learn these ----
  haunted_spores:{ name: "Haunted Spores", type: "SPORE", cat: "X", acc: null, pp: 10, eff: { haunt: 3 }, desc: "A ghostly spore cloud puts the foe to sleep for 3 turns. It loses half its HP each turn." },
  hyphae_hammer: { name: "Hyphae Hammer",  type: "ROOT",  cat: "P", pow: 1, acc: null, pp: 1, eff: { toOne: true }, desc: "Swings a giant hammer of woven hyphae. Knocks the foe down to 1 HP." },
  biosynthesis:  { name: "Biosynthesis",   type: null,    cat: "X", acc: null, pp: 10, eff: { healMissing: 0.9 }, desc: "Builds new cells from stored sugars. Restores 90% of its missing HP." },

  // ---- typeless basics ----
  tumble:      { name: "Tumble",       type: null, cat: "P", pow: 40, acc: 100, pp: 35, desc: "Topples into the foe." },
  bristle:     { name: "Bristle",      type: null, cat: "X", acc: 100, pp: 40, eff: { stat: { target: "foe", atk: -1 } }, desc: "Bristles its surface to lower the foe's Attack." },
  harden_cap:  { name: "Harden Cap",   type: null, cat: "X", acc: null, pp: 30, eff: { stat: { target: "self", def: 1 } }, desc: "Toughens its outer skin. Raises Defense." },
  rainfall:    { name: "Rainfall",     type: null, cat: "X", acc: null, pp: 5, eff: { weather: "RAIN" }, desc: "Calls rain for 5 turns. Boosts Jelly and Slime moves." },
  struggle:    { name: "Struggle",     type: null, cat: "P", pow: 50, acc: null, pp: 1, eff: { recoil: 0.25 }, desc: "Used only when out of PP." },

  // ---- ROT ----
  decay:       { name: "Decay",        type: "ROT", cat: "P", pow: 40, acc: 100, pp: 35, desc: "Softens the foe like rotting wood." },
  white_rot:   { name: "White Rot",    type: "ROT", cat: "S", pow: 60, acc: 100, pp: 20, eff: { stat: { target: "foe", spd: -1, chance: 20 } }, desc: "Enzymes bleach and digest lignin. May lower Sp. Def." },
  brown_rot:   { name: "Brown Rot",    type: "ROT", cat: "P", pow: 75, acc: 95, pp: 15, eff: { stat: { target: "foe", def: -1, chance: 20 } }, desc: "Cracks the foe into brittle cubes. May lower Defense." },
  enzyme_spray:{ name: "Enzyme Spray", type: "ROT", cat: "S", pow: 85, acc: 100, pp: 10, desc: "Sprays powerful wood-digesting enzymes." },
  heartrot:    { name: "Heartrot",     type: "ROT", cat: "P", pow: 110, acc: 85, pp: 5, desc: "Hollows the foe from the inside out." },
  nematode_trap:{ name: "Nematode Trap", type: "ROT", cat: "P", pow: 60, acc: 100, pp: 15, eff: { status: "PAR", chance: 30 }, desc: "Toxin droplets that paralyze roundworms. May paralyze." },

  // ---- SOIL ----
  litter_toss: { name: "Litter Toss",  type: "SOIL", cat: "P", pow: 40, acc: 100, pp: 35, desc: "Flings damp leaf litter." },
  humus_blast: { name: "Humus Blast",  type: "SOIL", cat: "S", pow: 65, acc: 100, pp: 20, eff: { stat: { target: "foe", acc: -1, chance: 20 } }, desc: "A blast of dark humus. May lower accuracy." },
  decompose:   { name: "Decompose",    type: "SOIL", cat: "P", pow: 80, acc: 100, pp: 15, desc: "Breaks the foe down into nutrients." },
  ink_drip:    { name: "Ink Drip",     type: "SOIL", cat: "S", pow: 90, acc: 95, pp: 10, eff: { stat: { target: "foe", spe: -1, chance: 30 } }, desc: "The cap digests itself into spore ink. May lower Speed." },
  topsoil_slam:{ name: "Topsoil Slam", type: "SOIL", cat: "P", pow: 100, acc: 85, pp: 5, desc: "Slams down a load of rich topsoil." },

  // ---- ROOT ----
  hyphal_grip: { name: "Hyphal Grip",  type: "ROOT", cat: "P", pow: 40, acc: 100, pp: 35, desc: "Wraps the foe in fine hyphae." },
  nutrient_swap:{ name: "Nutrient Swap", type: "ROOT", cat: "S", pow: 60, acc: 100, pp: 15, eff: { drain: 0.5 }, desc: "Trades minerals for sugars. Restores half the damage dealt." },
  myco_web:    { name: "Mycorrhizal Web", type: "ROOT", cat: "X", acc: null, pp: 10, eff: { heal: 0.5 }, desc: "Draws sugars from its tree partner. Restores half max HP." },
  root_network:{ name: "Root Network", type: "ROOT", cat: "S", pow: 85, acc: 100, pp: 10, desc: "Strikes through the underground fungal network." },
  taproot_surge:{ name: "Taproot Surge", type: "ROOT", cat: "P", pow: 95, acc: 90, pp: 10, desc: "Surges up from beneath the roots." },

  // ---- PARASITE ----
  hyphal_leech:{ name: "Hyphal Leech", type: "PARASITE", cat: "X", acc: 90, pp: 10, eff: { leech: true }, desc: "Threads hyphae into the foe. Steals HP every turn." },
  pathogen_bite:{ name: "Pathogen Bite", type: "PARASITE", cat: "P", pow: 50, acc: 100, pp: 25, eff: { drain: 0.5 }, desc: "Feeds on the living foe. Restores half the damage dealt." },
  rhizomorph_lash:{ name: "Rhizomorph Lash", type: "PARASITE", cat: "P", pow: 70, acc: 100, pp: 15, eff: { flinch: 20 }, desc: "Whips black bootlace strands. May make the foe flinch." },
  zombify:     { name: "Zombify",      type: "PARASITE", cat: "S", pow: 75, acc: 100, pp: 10, eff: { confuse: 30 }, desc: "Hijacks the host's behavior. May confuse." },
  host_takeover:{ name: "Host Takeover", type: "PARASITE", cat: "P", pow: 95, acc: 90, pp: 10, desc: "Overruns the foe's tissue completely." },

  // ---- TOXIN ----
  toxic_spores:{ name: "Toxic Spores", type: "TOXIN", cat: "X", acc: 75, pp: 35, eff: { status: "PSN" }, desc: "Scatters poisonous spores. Poisons the foe." },
  amatoxin:    { name: "Amatoxin",     type: "TOXIN", cat: "X", acc: 85, pp: 10, eff: { status: "TOX" }, desc: "A slow, deadly toxin. Badly poisons the foe." },
  ibotenic_mist:{ name: "Ibotenic Mist", type: "TOXIN", cat: "X", acc: 90, pp: 10, eff: { confuse: 100 }, desc: "A disorienting chemical mist. Confuses the foe." },
  poison_cap:  { name: "Poison Cap",   type: "TOXIN", cat: "P", pow: 60, acc: 100, pp: 20, eff: { status: "PSN", chance: 30 }, desc: "Bashes with a toxic cap. May poison." },
  toxin_wave:  { name: "Toxin Wave",   type: "TOXIN", cat: "S", pow: 85, acc: 100, pp: 10, eff: { status: "PSN", chance: 20 }, desc: "A wave of toxic compounds. May poison." },
  angels_toll: { name: "Angel's Toll", type: "TOXIN", cat: "S", pow: 110, acc: 90, pp: 5, eff: { status: "TOX", chance: 20 }, desc: "The destroying angel's deadly strike. May badly poison." },

  // ---- GLOW ----
  foxfire:     { name: "Foxfire",      type: "GLOW", cat: "S", pow: 40, acc: 100, pp: 30, desc: "The eerie green glow of fungus-infested wood." },
  lure_light:  { name: "Lure Light",   type: "GLOW", cat: "X", acc: 100, pp: 20, eff: { stat: { target: "foe", acc: -1 } }, desc: "A hypnotic glow. Lowers the foe's accuracy." },
  night_glow:  { name: "Night Glow",   type: "GLOW", cat: "X", acc: null, pp: 20, eff: { stat: { target: "self", spa: 1, spd: 1 } }, desc: "Glows brighter. Raises Sp. Atk and Sp. Def." },
  bioluminate: { name: "Bioluminate",  type: "GLOW", cat: "S", pow: 75, acc: 100, pp: 15, eff: { status: "PAR", chance: 10 }, desc: "A pulse of cold light. May paralyze." },
  luciferin_beam:{ name: "Luciferin Beam", type: "GLOW", cat: "S", pow: 95, acc: 100, pp: 10, desc: "Fires a beam powered by fungal luciferin." },
  // The three legendary signature moves: each mushroom's own move (Radiotroph Lv 52, Tinder Polypore Lv 50,
  // Humongous Fungus Lv 65). One-hit KO that never misses and ignores types; 3 PP. Trainers never get them.
  nuclear_redirect:{ name: "Nuclear Redirect", type: "GLOW", cat: "S", pow: 150, acc: null, pp: 3, sig: true, eff: { ohko: true }, desc: "Radiotroph's own move. It drinks in radiation and sends it all back at once. Knocks out any foe in one hit." },
  ember_hurricane:{ name: "Ember Hurricane", type: "EMBER", cat: "S", pow: 150, acc: null, pp: 3, sig: true, eff: { ohko: true }, desc: "Tinder Polypore's own move. An ember becomes a flame tornado, then a burning log falls. Knocks out any foe in one hit." },
  mycorrhizal_menace:{ name: "Mycorrhizal Menace", type: "PARASITE", cat: "P", pow: 150, acc: null, pp: 3, sig: true, eff: { ohko: true }, desc: "Humongous Fungus's own move. It bounces the foe through the forest's fungal network. Knocks out any foe in one hit." },

  // ---- SPORE ----
  spore_puff:  { name: "Spore Puff",   type: "SPORE", cat: "S", pow: 40, acc: 100, pp: 35, desc: "Puffs a small cloud of spores." },
  spore_cloud: { name: "Spore Cloud",  type: "SPORE", cat: "X", acc: 75, pp: 15, eff: { status: "SLP" }, desc: "A dense, drowsy spore cloud. Puts the foe to sleep." },
  dust_screen: { name: "Dust Screen",  type: "SPORE", cat: "X", acc: 100, pp: 15, eff: { stat: { target: "foe", acc: -1 } }, desc: "Spore dust in the eyes. Lowers accuracy." },
  raindrop_puff:{ name: "Raindrop Puff", type: "SPORE", cat: "S", pow: 65, acc: 100, pp: 15, eff: { rainBoost: 2 }, desc: "Spores burst out when struck by rain. Doubles in rain." },
  spore_storm: { name: "Spore Storm",  type: "SPORE", cat: "S", pow: 110, acc: 80, pp: 5, desc: "Trillions of spores at once." },

  // ---- JELLY ----
  jelly_slap:  { name: "Jelly Slap",   type: "JELLY", cat: "P", pow: 40, acc: 100, pp: 35, desc: "A wet, wobbling slap." },
  rehydrate:   { name: "Rehydrate",    type: "JELLY", cat: "X", acc: null, pp: 10, eff: { heal: 0.5, healRain: 0.67 }, desc: "Soaks up water to swell back. Heals more in rain." },
  gel_shield:  { name: "Gel Shield",   type: "JELLY", cat: "X", acc: null, pp: 20, eff: { stat: { target: "self", def: 2 } }, desc: "Turns to firm jelly. Sharply raises Defense." },
  wobble_crash:{ name: "Wobble Crash", type: "JELLY", cat: "P", pow: 80, acc: 100, pp: 10, eff: { flinch: 20 }, desc: "Crashes into the foe. May make it flinch." },

  // ---- SLIME ----
  engulf:      { name: "Engulf",       type: "SLIME", cat: "P", pow: 40, acc: 100, pp: 35, desc: "Flows over the foe like an amoeba." },
  plasmodial_stream:{ name: "Plasmodial Stream", type: "SLIME", cat: "X", acc: null, pp: 20, eff: { stat: { target: "self", spe: 2 } }, desc: "Cytoplasm streams forward. Sharply raises Speed." },
  slime_trail: { name: "Slime Trail",  type: "SLIME", cat: "S", pow: 60, acc: 100, pp: 20, eff: { stat: { target: "foe", spe: -1, chance: 50 } }, desc: "A sticky slime trail. May lower Speed." },
  aethalium_burst:{ name: "Aethalium Burst", type: "SLIME", cat: "S", pow: 100, acc: 90, pp: 5, desc: "The plasmodium hardens and bursts into spores." },

  // ---- LICHEN ----
  lichen_acid: { name: "Lichen Acid",  type: "LICHEN", cat: "S", pow: 55, acc: 100, pp: 25, eff: { stat: { target: "foe", def: -1, chance: 20 } }, desc: "Acids that etch bark and rock. May lower Defense." },
  crust_guard: { name: "Crust Guard",  type: "LICHEN", cat: "X", acc: null, pp: 20, eff: { stat: { target: "self", def: 1, spd: 1 } }, desc: "A tough crust forms. Raises Defense and Sp. Def." },
  algal_boost: { name: "Algal Boost",  type: "LICHEN", cat: "X", acc: null, pp: 10, eff: { heal: 0.5 }, desc: "Its algae photosynthesize. Restores half max HP." },
  hard_frost:  { name: "Hard Frost",   type: "LICHEN", cat: "X", acc: null, pp: 5, eff: { weather: "FROST" }, desc: "Brings frost for 5 turns. Hurts all but hardy types." },
  usnic_volley:{ name: "Usnic Volley", type: "LICHEN", cat: "S", pow: 90, acc: 100, pp: 10, desc: "A volley of bitter usnic acid." },

  // ---- STINK ----
  carrion_stench:{ name: "Carrion Stench", type: "STINK", cat: "X", acc: 100, pp: 20, eff: { stat: { target: "foe", atk: -2 } }, desc: "A rotting-meat stench. Sharply lowers Attack." },
  fly_swarm:   { name: "Fly Swarm",    type: "STINK", cat: "P", pow: 20, acc: 100, pp: 20, eff: { multi: [2, 5] }, desc: "Spore-carrying flies attack 2 to 5 times." },
  gleba_splash:{ name: "Gleba Splash", type: "STINK", cat: "S", pow: 70, acc: 100, pp: 15, eff: { stat: { target: "foe", acc: -1, chance: 30 } }, desc: "Flings slimy spore goo. May lower accuracy." },
  egg_burst:   { name: "Egg Burst",    type: "STINK", cat: "P", pow: 95, acc: 90, pp: 10, desc: "Erupts out of its egg in an instant." },

  // ---- SHELF ----
  conk_bash:   { name: "Conk Bash",    type: "SHELF", cat: "P", pow: 50, acc: 100, pp: 30, desc: "Bashes with a hard woody bracket." },
  pore_wall:   { name: "Pore Wall",    type: "SHELF", cat: "X", acc: null, pp: 15, eff: { stat: { target: "self", def: 2 } }, desc: "Thickens its woody layers. Sharply raises Defense." },
  conk_shield: { name: "Conk Shield",  type: "SHELF", cat: "X", acc: null, pp: 10, pri: 4, eff: { protect: true }, desc: "Hides behind its bracket. Blocks attacks this turn." },
  bracket_slam:{ name: "Bracket Slam", type: "SHELF", cat: "P", pow: 80, acc: 100, pp: 15, desc: "Slams down a heavy bracket." },
  heartwood_crush:{ name: "Heartwood Crush", type: "SHELF", cat: "P", pow: 100, acc: 85, pp: 5, desc: "Crushes with years of woody growth." },

  // ---- EMBER ----
  smolder:     { name: "Smolder",      type: "EMBER", cat: "S", pow: 40, acc: 100, pp: 25, eff: { status: "DRY", chance: 10 }, desc: "A slow smolder. May dry out the foe." },
  tinder_flare:{ name: "Tinder Flare", type: "EMBER", cat: "S", pow: 70, acc: 100, pp: 15, eff: { status: "DRY", chance: 10 }, desc: "Amadou catches a spark. May dry out the foe." },
  dry_spell:   { name: "Dry Spell",    type: "EMBER", cat: "X", acc: null, pp: 5, eff: { weather: "DRY" }, desc: "Brings a dry spell for 5 turns. Boosts Ember moves." },
  wildfire:    { name: "Wildfire",     type: "EMBER", cat: "S", pow: 110, acc: 85, pp: 5, eff: { status: "DRY", chance: 10 }, desc: "A roaring forest fire. May dry out the foe." },

  // ---- MOLD: molds and yeasts ----
  mold_spot:   { name: "Mold Spot",    type: "MOLD", cat: "S", pow: 40, acc: 100, pp: 35, desc: "Fuzzy mold spots creep over the foe." },
  spoil:       { name: "Spoil",        type: "MOLD", cat: "P", pow: 65, acc: 100, pp: 20, eff: { status: "PSN", chance: 20 }, desc: "Fuzz covers the foe like week-old bread. Its mycotoxins may poison." },
  ferment:     { name: "Ferment",      type: "MOLD", cat: "X", acc: null, pp: 20, eff: { stat: { target: "self", atk: 1, spa: 1 } }, desc: "Yeasts turn sugar into alcohol and carbon dioxide. Raises Attack and Sp. Atk." },
  melanin_shield:{ name: "Melanin Shield", type: "MOLD", cat: "X", acc: null, pp: 15, eff: { stat: { target: "self", spd: 2 } }, desc: "Dark melanin in its cell walls soaks up harmful rays. Sharply raises Sp. Def." },
  mold_bloom:  { name: "Mold Bloom",   type: "MOLD", cat: "S", pow: 90, acc: 100, pp: 10, desc: "The colony doubles again and again until it covers the foe." },
  conidia_blast:{ name: "Conidia Blast", type: "MOLD", cat: "S", pow: 110, acc: 85, pp: 5, desc: "Bursts long chains of dry conidia, the spores molds send out on the air." },

  // ---- quick attacks ----
  quick_sprout:{ name: "Quick Sprout", type: null, cat: "P", pow: 40, acc: 100, pp: 30, pri: 1, desc: "Sprouts up fast. Always strikes first." },
};
for (const [id, m] of Object.entries(MR.MOVES)) { m.id = id; if (m.pri === undefined) m.pri = 0; m.eff = m.eff || {}; }
