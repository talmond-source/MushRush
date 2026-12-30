// Fungal ecology types. Chart reasons live in docs/TYPE_CHART.md (edit both together).
MR.TYPES = {
  ROT:      { name: "Rot",      color: "#a0703c", desc: "Wood-decay fungi that break down dead and dying trees." },
  SOIL:     { name: "Soil",     color: "#7b5a3a", desc: "Leaf-litter and soil decomposers that recycle the forest floor." },
  ROOT:     { name: "Root",     color: "#5f9e3f", desc: "Mycorrhizal fungi that partner with tree roots." },
  PARASITE: { name: "Parasite", color: "#b4426d", desc: "Fungi that feed on living hosts: trees, insects, even other mushrooms." },
  TOXIN:    { name: "Toxin",    color: "#8a49b8", desc: "Mushrooms armed with dangerous chemical toxins." },
  GLOW:     { name: "Glow",     color: "#7ed957", desc: "Bioluminescent fungi that glow in the dark." },
  SPORE:    { name: "Spore",    color: "#c9b27a", desc: "Puffballs and earthstars that release clouds of spores." },
  JELLY:    { name: "Jelly",    color: "#e9b21c", desc: "Gelatinous jelly fungi that shrivel dry and revive with rain." },
  SLIME:    { name: "Slime",    color: "#d6c33a", desc: "Slime molds: not fungi at all, but amoeba-like protists." },
  LICHEN:   { name: "Lichen",   color: "#8fb39a", desc: "A fungus and a photosynthetic partner living as one." },
  STINK:    { name: "Stink",    color: "#7a7a2e", desc: "Stinkhorns that use foul smells to recruit insects." },
  SHELF:    { name: "Shelf",    color: "#8a8f99", desc: "Tough, woody brackets and conks." },
  EMBER:    { name: "Ember",    color: "#e0582b", desc: "Fire-linked fungi: tinder conks and fire-loving species." },
  MOLD:     { name: "Mold",     color: "#4a8a99", desc: "Molds and yeasts: tiny fungi that spoil food, ferment drinks and cause infections." },
};
MR.TYPE_ORDER = Object.keys(MR.TYPES);

// attacker -> defender -> multiplier (missing = 1)
MR.CHART = {
  ROT:      { PARASITE: 2, LICHEN: 2, ROOT: 0.5, SHELF: 0.5, EMBER: 0.5, ROT: 0.5 },
  SOIL:     { SPORE: 2, TOXIN: 2, EMBER: 2, ROOT: 0.5, SLIME: 0.5, SOIL: 0.5 },
  ROOT:     { ROT: 2, SOIL: 2, PARASITE: 0.5, TOXIN: 0.5, ROOT: 0.5 },
  PARASITE: { ROOT: 2, STINK: 2, SHELF: 0.5, LICHEN: 0.5, PARASITE: 0.5, SLIME: 0 },
  TOXIN:    { LICHEN: 2, SLIME: 2, TOXIN: 0.5, SHELF: 0.5, SOIL: 0.5 },
  GLOW:     { STINK: 2, GLOW: 0.5, EMBER: 0.5 },
  SPORE:    { GLOW: 2, SPORE: 0.5, LICHEN: 0.5, SHELF: 0.5 },
  JELLY:    { ROT: 2, EMBER: 2, JELLY: 0.5, SLIME: 0.5 },
  SLIME:    { SPORE: 2, SOIL: 2, SHELF: 0.5, LICHEN: 0.5, TOXIN: 0.5 },
  LICHEN:   { SHELF: 2, GLOW: 2, MOLD: 2, ROOT: 0.5, SOIL: 0.5 },
  STINK:    { GLOW: 2, STINK: 0.5, SHELF: 0.5 },
  SHELF:    { JELLY: 2, SPORE: 2, SHELF: 0.5, EMBER: 0.5 },
  EMBER:    { SOIL: 2, LICHEN: 2, SHELF: 2, MOLD: 2, JELLY: 0.5, EMBER: 0.5, ROT: 0.5 },
  MOLD:     { JELLY: 2, SLIME: 2, SHELF: 0.5, MOLD: 0.5 },
};
MR.typeEff = (atk, defTypes) => {
  if (!atk) return 1;
  let m = 1;
  for (const d of defTypes) { const r = MR.CHART[atk] && MR.CHART[atk][d]; if (r !== undefined) m *= r; }
  return m;
};

// Weather (field conditions)
MR.WEATHER = {
  RAIN:  { name: "Rain",      start: "Rain began to fall!",      tick: "Rain keeps falling.",      end: "The rain stopped.",
           boost: { JELLY: 1.5, SLIME: 1.5, SPORE: 1.2 }, nerf: { EMBER: 0.5 } },
  DRY:   { name: "Dry spell", start: "A dry spell set in!",       tick: "The air is bone dry.",     end: "The dry spell broke.",
           boost: { EMBER: 1.5, LICHEN: 1.2 }, nerf: { JELLY: 0.5, SLIME: 0.5 } },
  FROST: { name: "Frost",     start: "A hard frost settled in!",  tick: "Frost coats the ground.",  end: "The frost melted.",
           boost: {}, nerf: {}, chipImmune: ["LICHEN", "SHELF", "JELLY"] },
};

// Status conditions (non-volatile)
MR.STATUS = {
  PSN: { name: "PSN", long: "poisoned", color: "#a04cc0" },
  TOX: { name: "PSN", long: "badly poisoned", color: "#7a2f99" },
  PAR: { name: "PAR", long: "paralyzed", color: "#c9a81c" },
  SLP: { name: "SLP", long: "asleep", color: "#8a8a8a" },
  DRY: { name: "DRY", long: "dried out", color: "#d0662f" },  // burn analogue: halves physical attack, chip damage
  FRZ: { name: "FRZ", long: "frozen", color: "#5fb6d9" },
};
