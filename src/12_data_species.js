// MushRush species: real New England / Northeast fungi (and one slime mold, one lichen).
// Each species has 1-3 real life stages; a stage "evolves" at `evolve` level.
// base = [HP, Atk, Def, SpA, SpD, Spe].  art = placeholder-painter params (ignored once real art exists).
// edible: choice | edible | caution | inedible | poison | deadly. The Mushdex always shows MR.EDIBLE_WARNING.
MR.EDIBLE_WARNING = "Never eat a wild mushroom unless an expert has identified it.";
MR.EDIBLE_LABEL = { choice: "Choice edible*", edible: "Edible*", caution: "Edible with caution*", inedible: "Inedible", poison: "Poisonous", deadly: "DEADLY" };

MR.SPECIES = [
  { id: "king_bolete", name: "King Bolete", sci: "Boletus edulis (group)", catchRate: 45, xp: [62, 142, 236], time: "day",
    habitat: "Mycorrhizal with spruce, pine and hemlock; also some hardwoods.", season: "Summer – fall", edible: "choice",
    dex: "A thick-stemmed bolete with a spongy layer of pores instead of gills. Its mycelium wraps tree roots, trading water and minerals for sugars.",
    stages: [
      { name: "Bolete Button", types: ["ROOT"], base: [50, 55, 60, 40, 50, 40], evolve: 16, art: { shape: "cap", cap: "#9a5f34", stem: "#efe3c8", w: 0.55, h: 0.36, flat: 0.1, stemH: 0.34, stemW: 0.42, pores: "#e9d98f", reticulate: true } },
      { name: "Young Bolete", types: ["ROOT"], base: [65, 75, 80, 55, 65, 50], evolve: 32, art: { shape: "cap", cap: "#8e542c", stem: "#eadcbc", w: 0.72, h: 0.34, flat: 0.25, stemH: 0.42, stemW: 0.38, pores: "#e2cf6c", reticulate: true } },
      { name: "King Bolete", types: ["ROOT"], base: [85, 100, 100, 70, 85, 65], art: { shape: "cap", cap: "#7c4724", stem: "#e4d2ac", w: 0.92, h: 0.36, flat: 0.35, stemH: 0.46, stemW: 0.36, pores: "#c9b44c", reticulate: true } },
    ],
    learn: [[1, "tumble"], [1, "bristle"], [6, "hyphal_grip"], [9, "harden_cap"], [13, "nutrient_swap"], [17, "quick_sprout"], [21, "myco_web"], [26, "brown_rot"], [30, "root_network"], [36, "pore_wall"], [42, "taproot_surge"], [50, "topsoil_slam"]] },

  { id: "chicken_woods", name: "Chicken of the Woods", sci: "Laetiporus sulphureus", catchRate: 45, xp: [62, 142, 236], time: "day",
    habitat: "On living or dead oaks and other hardwoods.", season: "Summer – fall", edible: "caution",
    dex: "Bright orange shelves with sulfur-yellow pores. It causes brown rot, cracking a tree's heartwood into brittle cubes.",
    stages: [
      { name: "Sulphur Knob", types: ["ROT"], base: [45, 50, 45, 55, 45, 50], evolve: 16, art: { shape: "knob", cap: "#f39a1e", pore: "#ffe14d" } },
      { name: "Sulphur Shelf", types: ["ROT"], base: [60, 65, 60, 75, 60, 65], evolve: 32, art: { shape: "shelf", cap: "#f2861a", pore: "#ffe04a", tiers: 2, bands: ["#f7a531", "#ffd23d"] } },
      { name: "Chicken of the Woods", types: ["ROT", "SHELF"], base: [78, 85, 80, 100, 80, 82], art: { shape: "shelf", cap: "#ef7a14", pore: "#ffdc3c", tiers: 4, bands: ["#f59a2a", "#ffcf38"] } },
    ],
    learn: [[1, "tumble"], [1, "bristle"], [6, "decay"], [9, "harden_cap"], [13, "white_rot"], [17, "conk_bash"], [21, "brown_rot"], [26, "enzyme_spray"], [33, "bracket_slam"], [38, "pore_wall"], [44, "heartrot"], [50, "heartwood_crush"]] },

  { id: "honey_mushroom", name: "Honey Mushroom", sci: "Armillaria mellea", catchRate: 45, xp: [62, 142, 236], time: "any",
    habitat: "Parasitic on hardwood roots; spreads under bark by black bootlace rhizomorphs.", season: "Late summer – fall", edible: "caution",
    dex: "Its relatives include an Oregon Armillaria colony that is one of the largest living things on Earth. Its mycelium makes infected wood glow faintly at night: foxfire.",
    stages: [
      { name: "Bootlace", types: ["PARASITE"], base: [45, 55, 40, 45, 40, 60], evolve: 16, art: { shape: "strands", cap: "#2b1d16", tip: "#e7c36a" } },
      { name: "Honey Button", types: ["PARASITE"], base: [60, 75, 55, 60, 55, 80], evolve: 32, art: { shape: "cluster", cap: "#d6a03d", stem: "#efdcb0", n: 3, scale: 0.75, ring: true } },
      { name: "Honey Mushroom", types: ["PARASITE", "GLOW"], base: [75, 100, 70, 80, 70, 105], art: { shape: "cluster", cap: "#c98c2e", stem: "#e9d2a0", n: 5, scale: 0.9, ring: true, glow: "#a8ff7a" } },
    ],
    learn: [[1, "tumble"], [1, "bristle"], [6, "pathogen_bite"], [9, "quick_sprout"], [13, "hyphal_leech"], [17, "rhizomorph_lash"], [22, "foxfire"], [26, "zombify"], [32, "bioluminate"], [38, "host_takeover"], [45, "luciferin_beam"]] },

  { id: "fly_agaric", name: "Fly Agaric", sci: "Amanita muscaria var. guessowii", catchRate: 120, xp: [64, 170], time: "day",
    habitat: "Mycorrhizal with pine, spruce and birch.", season: "Summer – fall", edible: "poison",
    dex: "New England's yellow-orange fly agaric. The white warts are scraps of the universal veil that once wrapped the whole button like an egg.",
    stages: [
      { name: "Agaric Button", types: ["TOXIN", "ROOT"], base: [45, 40, 45, 60, 55, 50], evolve: 24, art: { shape: "egg", cap: "#f3b13a", veil: "#fbf5e6" } },
      { name: "Fly Agaric", types: ["TOXIN", "ROOT"], base: [70, 60, 65, 95, 85, 70], art: { shape: "cap", cap: "#f2a12b", stem: "#fbf3df", w: 0.9, h: 0.3, flat: 0.55, stemH: 0.5, stemW: 0.2, warts: "#fff8e6", ring: true, volva: true, gills: "#fbf3df" } },
    ],
    learn: [[1, "tumble"], [1, "toxic_spores"], [7, "hyphal_grip"], [11, "poison_cap"], [15, "ibotenic_mist"], [20, "nutrient_swap"], [25, "toxin_wave"], [31, "root_network"], [38, "amatoxin"]] },

  { id: "destroying_angel", name: "Destroying Angel", sci: "Amanita bisporigera", catchRate: 15, xp: [90, 220], time: "any",
    habitat: "Mycorrhizal with oaks, birch and pines in mixed woods.", season: "Summer – fall", edible: "deadly",
    dex: "Pure white, with a skirt-like ring and a cup-shaped volva hidden in the soil. Its amatoxins make it one of the deadliest mushrooms in North America.",
    stages: [
      { name: "Angel Egg", types: ["TOXIN", "ROOT"], base: [55, 50, 50, 75, 65, 60], evolve: 36, art: { shape: "egg", cap: "#f6f4ee", veil: "#ffffff" } },
      { name: "Destroying Angel", types: ["TOXIN", "ROOT"], base: [80, 70, 75, 120, 100, 85], art: { shape: "cap", cap: "#fbfaf6", stem: "#ffffff", w: 0.72, h: 0.36, flat: 0.3, stemH: 0.56, stemW: 0.16, ring: true, volva: true, gills: "#ffffff" } },
    ],
    learn: [[1, "toxic_spores"], [1, "nutrient_swap"], [10, "poison_cap"], [18, "amatoxin"], [26, "toxin_wave"], [34, "root_network"], [40, "angels_toll"]] },

  { id: "oyster", name: "Oyster Mushroom", sci: "Pleurotus ostreatus", catchRate: 190, xp: [56, 150], time: "any",
    habitat: "Shelving clusters on dead hardwood logs.", season: "Fall – spring, in cool weather", edible: "choice",
    dex: "A meat-eating mushroom! Its hyphae release toxin droplets that paralyze roundworms, then grow into them for nitrogen.",
    stages: [
      { name: "Oyster Pins", types: ["ROT"], base: [50, 55, 50, 45, 45, 45], evolve: 20, art: { shape: "oyster", cap: "#9aa3ad", n: 3, scale: 0.6 } },
      { name: "Oyster Mushroom", types: ["ROT"], base: [75, 85, 70, 65, 65, 70], art: { shape: "oyster", cap: "#8d96a1", n: 4, scale: 1 } },
    ],
    learn: [[1, "tumble"], [1, "decay"], [6, "harden_cap"], [10, "nematode_trap"], [15, "white_rot"], [21, "brown_rot"], [28, "enzyme_spray"], [36, "heartrot"]] },

  { id: "turkey_tail", name: "Turkey Tail", sci: "Trametes versicolor", catchRate: 190, xp: [140], time: "any",
    habitat: "Overlapping brackets on dead hardwood stumps and logs.", season: "Year-round", edible: "inedible",
    dex: "Thin, leathery brackets banded like a turkey's fanned tail. One of the most common wood-decay fungi on Earth.",
    stages: [
      { name: "Turkey Tail", types: ["ROT", "SHELF"], base: [65, 60, 90, 60, 90, 55], art: { shape: "shelf", cap: "#6d5a4a", pore: "#efe6d6", tiers: 4, thin: true, bands: ["#3b4a63", "#9a8a72", "#c9b58f", "#5a4636"] } },
    ],
    learn: [[1, "decay"], [1, "harden_cap"], [8, "conk_bash"], [14, "white_rot"], [20, "pore_wall"], [27, "bracket_slam"], [34, "enzyme_spray"]] },

  { id: "hemlock_reishi", name: "Hemlock Reishi", sci: "Ganoderma tsugae", catchRate: 90, xp: [70, 175], time: "day",
    habitat: "On dead and dying eastern hemlock.", season: "Late spring – summer (conks last all year)", edible: "inedible",
    dex: "A shiny, lacquered red shelf on hemlock. Young knobs start white-tipped and grow outward into a fan.",
    stages: [
      { name: "Reishi Knob", types: ["SHELF"], base: [60, 50, 70, 50, 65, 35], evolve: 28, art: { shape: "knob", cap: "#9a2a1a", pore: "#f4efe2", tip: "#f4efe2", glossy: true } },
      { name: "Hemlock Reishi", types: ["SHELF", "ROT"], base: [90, 75, 105, 70, 95, 45], art: { shape: "shelf", cap: "#8a2516", pore: "#efe6d0", tiers: 1, glossy: true, bands: ["#b8401f", "#e2a23a"] } },
    ],
    learn: [[1, "conk_bash"], [1, "harden_cap"], [9, "decay"], [15, "pore_wall"], [21, "white_rot"], [29, "bracket_slam"], [35, "conk_shield"], [42, "heartwood_crush"]] },

  { id: "tinder_conk", name: "Tinder Conk", sci: "Fomes excavatus", catchRate: 75, xp: [150], time: "any",
    habitat: "Hoof-shaped conks on birch and beech.", season: "Year-round", edible: "inedible",
    dex: "People once dried its inner layer, amadou, to catch sparks and carry fire. Long known as Fomes fomentarius; the North American species was renamed.",
    stages: [
      { name: "Tinder Conk", types: ["SHELF", "EMBER"], base: [70, 80, 100, 75, 70, 35], art: { shape: "hoof", cap: "#8b8681", pore: "#b89a74", bands: ["#6e6a66", "#a9a49e"] } },
    ],
    learn: [[1, "conk_bash"], [1, "smolder"], [10, "pore_wall"], [16, "tinder_flare"], [23, "bracket_slam"], [30, "dry_spell"], [37, "wildfire"]] },

  { id: "lions_mane", name: "Lion's Mane", sci: "Hericium erinaceus", catchRate: 90, xp: [66, 172], time: "day",
    habitat: "On wounds of living or dead hardwoods like oak, beech and maple.", season: "Late summer – fall", edible: "choice",
    dex: "A cascade of white icicle-like spines. Its spores form on the surface of every single spine.",
    stages: [
      { name: "Mane Puff", types: ["ROT"], base: [55, 40, 50, 60, 60, 45], evolve: 22, art: { shape: "tooth", cap: "#f7f2e6", len: 0.5 } },
      { name: "Lion's Mane", types: ["ROT"], base: [85, 60, 75, 95, 95, 65], art: { shape: "tooth", cap: "#f4ecd9", len: 1 } },
    ],
    learn: [[1, "decay"], [1, "bristle"], [8, "white_rot"], [14, "harden_cap"], [19, "enzyme_spray"], [26, "night_glow"], [33, "heartrot"]] },

  { id: "shaggy_mane", name: "Shaggy Mane", sci: "Coprinus comatus", catchRate: 150, xp: [64, 168], time: "day",
    habitat: "Lawns, roadsides and disturbed ground.", season: "Late summer – fall (also spring)", edible: "caution",
    dex: "A tall, shaggy, cylinder-shaped cap. As it matures it digests itself from the bottom up, dripping black spore ink.",
    stages: [
      { name: "Shaggy Mane", types: ["SOIL"], base: [55, 65, 50, 50, 45, 55], evolve: 25, art: { shape: "shaggy", cap: "#f2ece0", scales: "#b48a5a", stem: "#fbf8f0" } },
      { name: "Inky Mane", types: ["SOIL"], base: [70, 90, 60, 95, 60, 75], art: { shape: "shaggy", cap: "#efe7d6", scales: "#9c7347", stem: "#fbf8f0", inky: true } },
    ],
    learn: [[1, "tumble"], [1, "litter_toss"], [7, "bristle"], [12, "humus_blast"], [18, "quick_sprout"], [24, "decompose"], [28, "ink_drip"], [36, "topsoil_slam"]] },

  { id: "giant_puffball", name: "Giant Puffball", sci: "Calvatia gigantea", catchRate: 120, xp: [60, 165], time: "day",
    habitat: "Meadows, field edges and open woods.", season: "Late summer – fall", edible: "caution",
    dex: "Rhode Island's biggest mushroom. It can grow wider than a meter across and release trillions of spores.",
    stages: [
      { name: "Young Puffball", types: ["SPORE"], base: [80, 40, 50, 55, 50, 25], evolve: 30, art: { shape: "puff", cap: "#f8f6ef", size: 0.7 } },
      { name: "Giant Puffball", types: ["SPORE"], base: [130, 55, 70, 90, 75, 35], art: { shape: "puff", cap: "#c8b48a", size: 1, cracked: true } },
    ],
    learn: [[1, "tumble"], [1, "spore_puff"], [8, "harden_cap"], [13, "dust_screen"], [19, "raindrop_puff"], [26, "rainfall"], [33, "spore_cloud"], [40, "spore_storm"]] },

  { id: "earthstar", name: "Earthstar", sci: "Geastrum saccatum", catchRate: 150, xp: [58, 152], time: "any",
    habitat: "Leaf litter in hardwood and mixed forests.", season: "Summer – fall", edible: "inedible",
    dex: "Its outer skin splits into star-shaped rays that peel back and lift the spore sac. Raindrops puff spores out of the hole on top.",
    stages: [
      { name: "Earthstar Bulb", types: ["SPORE"], base: [45, 40, 55, 55, 55, 45], evolve: 20, art: { shape: "puff", cap: "#a58a66", size: 0.5, pointed: true } },
      { name: "Earthstar", types: ["SPORE"], base: [65, 55, 80, 85, 80, 65], art: { shape: "star", cap: "#9c8462", sac: "#c9b892" } },
    ],
    learn: [[1, "spore_puff"], [1, "harden_cap"], [7, "dust_screen"], [12, "raindrop_puff"], [18, "spore_cloud"], [25, "rainfall"], [32, "spore_storm"]] },

  { id: "jack_o_lantern", name: "Jack-o'-Lantern", sci: "Omphalotus illudens", catchRate: 120, xp: [64, 168], time: "night",
    habitat: "Clusters at the bases of oak stumps and over buried roots.", season: "Late summer – fall", edible: "poison",
    dex: "Bright orange clusters with true gills that can glow faint green in the dark. Often mistaken for chanterelles, but poisonous.",
    stages: [
      { name: "Lantern Buds", types: ["GLOW", "TOXIN"], base: [50, 45, 45, 65, 50, 55], evolve: 26, art: { shape: "cluster", cap: "#f07a12", stem: "#e86f10", n: 3, scale: 0.7, glow: "#9dff7a", funnel: true } },
      { name: "Jack-o'-Lantern", types: ["GLOW", "TOXIN"], base: [75, 60, 65, 100, 75, 85], art: { shape: "cluster", cap: "#ee6c0c", stem: "#e2640c", n: 5, scale: 0.95, glow: "#9dff7a", funnel: true } },
    ],
    learn: [[1, "foxfire"], [1, "toxic_spores"], [9, "lure_light"], [14, "poison_cap"], [20, "bioluminate"], [27, "toxin_wave"], [34, "night_glow"], [40, "luciferin_beam"]] },

  { id: "bitter_oyster", name: "Bitter Oyster", sci: "Panellus stipticus", catchRate: 150, xp: [148], time: "night",
    habitat: "Crowded shelves on dead hardwood branches and logs.", season: "Year-round, mostly fall", edible: "inedible",
    dex: "Tiny tan fans on dead wood. In eastern North America its gills glow green at night.",
    stages: [
      { name: "Bitter Oyster", types: ["GLOW", "ROT"], base: [55, 45, 60, 80, 70, 90], art: { shape: "oyster", cap: "#c49a64", n: 6, scale: 0.55, glow: "#a6ff6e" } },
    ],
    learn: [[1, "foxfire"], [1, "decay"], [8, "lure_light"], [14, "white_rot"], [20, "night_glow"], [27, "bioluminate"], [35, "luciferin_beam"]] },

  { id: "lobster", name: "Lobster Mushroom", sci: "Hypomyces lactifluorum", catchRate: 90, xp: [158], time: "day",
    habitat: "Grows on Russula and Lactarius mushrooms in mixed woods.", season: "Summer – fall", edible: "caution",
    dex: "Not a mushroom on its own. It's a mold that infects Russula and Lactarius mushrooms, turning them red-orange and smoothing their gills into ridges.",
    stages: [
      { name: "Lobster Mushroom", types: ["PARASITE", "ROOT"], base: [75, 90, 80, 55, 65, 55], art: { shape: "lobster", cap: "#e0461f" } },
    ],
    learn: [[1, "pathogen_bite"], [1, "harden_cap"], [9, "hyphal_grip"], [15, "rhizomorph_lash"], [22, "taproot_surge"], [29, "host_takeover"]] },

  { id: "caterpillar_club", name: "Scarlet Caterpillarclub", sci: "Cordyceps militaris", catchRate: 90, xp: [152], time: "any",
    habitat: "Grows from moth pupae buried in soil and moss.", season: "Summer – fall", edible: "inedible",
    dex: "An orange club rising from a buried moth pupa. The fungus fills its insect host and then sends up this spore-making stalk.",
    stages: [
      { name: "Caterpillarclub", types: ["PARASITE"], base: [50, 65, 50, 95, 60, 90], art: { shape: "club", cap: "#f2621c", stem: "#f58a3c", n: 3 } },
    ],
    learn: [[1, "pathogen_bite"], [1, "quick_sprout"], [8, "hyphal_leech"], [14, "zombify"], [21, "toxic_spores"], [28, "host_takeover"]] },

  { id: "witchs_butter", name: "Witch's Butter", sci: "Tremella mesenterica", catchRate: 150, xp: [145], time: "any",
    habitat: "On dead hardwood branches, feeding on crust fungi.", season: "Year-round after rain", edible: "edible",
    dex: "A bright yellow jelly fungus that parasitizes crust fungi on dead wood. It shrivels in dry weather and swells back after rain.",
    stages: [
      { name: "Witch's Butter", types: ["JELLY"], base: [80, 50, 70, 60, 95, 45], art: { shape: "jelly", cap: "#f2b70f" } },
    ],
    learn: [[1, "jelly_slap"], [1, "harden_cap"], [8, "rehydrate"], [13, "rainfall"], [19, "gel_shield"], [25, "wobble_crash"], [33, "decay"]] },

  { id: "dog_vomit_slime", name: "Dog Vomit Slime Mold", sci: "Fuligo septica", catchRate: 150, xp: [60, 160], time: "any",
    habitat: "Wood-chip mulch, rotting logs and lawns.", season: "Summer, after rain", edible: "inedible",
    dex: "Not a fungus at all: a slime mold. Its yellow plasmodium creeps along eating bacteria, then hardens into a crusty spore mass.",
    stages: [
      { name: "Plasmodium", types: ["SLIME"], base: [50, 40, 45, 55, 50, 70], evolve: 22, art: { shape: "slime", cap: "#f1dc2a" } },
      { name: "Dog Vomit Slime", types: ["SLIME"], base: [80, 55, 65, 90, 80, 85], art: { shape: "slime", cap: "#e6c84a", mound: true } },
    ],
    learn: [[1, "engulf"], [1, "bristle"], [7, "slime_trail"], [12, "plasmodial_stream"], [18, "rainfall"], [24, "spore_puff"], [30, "aethalium_burst"]] },

  { id: "british_soldiers", name: "British Soldiers", sci: "Cladonia cristatella", catchRate: 150, xp: [145], time: "any",
    habitat: "Rotting stumps, old fence posts and bare soil.", season: "Year-round", edible: "inedible",
    dex: "A lichen: a fungus partnered with green algae. Its bright red caps hold the fungal spores. It grows only a few millimeters a year.",
    stages: [
      { name: "British Soldiers", types: ["LICHEN"], base: [60, 55, 85, 70, 85, 50], art: { shape: "lichen", cap: "#9fb79a", tip: "#d9261c" } },
    ],
    learn: [[1, "lichen_acid"], [1, "harden_cap"], [8, "crust_guard"], [14, "algal_boost"], [20, "hard_frost"], [27, "usnic_volley"]] },

  { id: "stinkhorn", name: "Ravenel's Stinkhorn", sci: "Phallus ravenelii", catchRate: 120, xp: [62, 166], time: "any",
    habitat: "Wood chips, mulch and rotting wood.", season: "Summer – fall", edible: "inedible",
    dex: "Hatches from a jelly-filled egg in just a few hours. Its slimy olive-brown spore goo smells like rot, drawing flies that carry the spores away.",
    stages: [
      { name: "Stinkhorn Egg", types: ["STINK"], base: [55, 50, 60, 50, 55, 45], evolve: 24, art: { shape: "egg", cap: "#efe3d4", veil: "#f3e9dc", pink: true } },
      { name: "Ravenel's Stinkhorn", types: ["STINK"], base: [80, 90, 70, 80, 65, 75], art: { shape: "stinkhorn", cap: "#4d4a22", stem: "#f2e8da" } },
    ],
    learn: [[1, "tumble"], [1, "harden_cap"], [8, "carrion_stench"], [13, "fly_swarm"], [19, "gleba_splash"], [25, "egg_burst"], [32, "quick_sprout"]] },

  { id: "black_trumpet", name: "Black Trumpet", sci: "Craterellus fallax", catchRate: 90, xp: [150], time: "day",
    habitat: "Mossy ground under oaks and beech.", season: "Summer – early fall", edible: "choice",
    dex: "Dark, hollow funnels that vanish among oak leaves. Its spooky look hides a prized edible.",
    stages: [
      { name: "Black Trumpet", types: ["ROOT"], base: [60, 70, 60, 70, 70, 80], art: { shape: "trumpet", cap: "#2a2528", inner: "#45393c", n: 3 } },
    ],
    learn: [[1, "hyphal_grip"], [1, "bristle"], [9, "quick_sprout"], [15, "nutrient_swap"], [22, "root_network"], [30, "taproot_surge"]] },

  { id: "indigo_milkcap", name: "Indigo Milk Cap", sci: "Lactarius indigo", catchRate: 90, xp: [150], time: "day",
    habitat: "Mycorrhizal with oaks and pines.", season: "Summer – fall", edible: "edible",
    dex: "Blue all over, and it bleeds blue latex when cut. The latex slowly turns green in the air.",
    stages: [
      { name: "Indigo Milk Cap", types: ["ROOT"], base: [65, 75, 65, 75, 65, 65], art: { shape: "cap", cap: "#4c74a6", stem: "#5a82b0", w: 0.8, h: 0.34, flat: 0.6, stemH: 0.38, stemW: 0.26, gills: "#3f6aa0", dip: true, zones: "#6f97c6" } },
    ],
    learn: [[1, "hyphal_grip"], [1, "harden_cap"], [9, "nutrient_swap"], [16, "slime_trail"], [23, "root_network"], [31, "myco_web"]] },

  { id: "morel", name: "Yellow Morel", sci: "Morchella americana", catchRate: 60, xp: [155], time: "day",
    habitat: "Near dying elms and ash, old apple orchards and disturbed ground.", season: "Spring", edible: "caution",
    dex: "A honeycomb-pitted spring mushroom that is completely hollow inside. Must be cooked; beware false morels.",
    stages: [
      { name: "Yellow Morel", types: ["SOIL"], base: [60, 85, 60, 70, 60, 85], art: { shape: "morel", cap: "#c9a35e", pit: "#7a5a2e", stem: "#f1e7cf" } },
    ],
    learn: [[1, "litter_toss"], [1, "quick_sprout"], [9, "humus_blast"], [16, "decompose"], [24, "harden_cap"], [32, "topsoil_slam"]] },

  { id: "sickener", name: "The Sickener", sci: "Russula emetica (group)", catchRate: 150, xp: [148], time: "day",
    habitat: "Mycorrhizal with conifers in mossy, wet woods.", season: "Summer – fall", edible: "poison",
    dex: "A scarlet cap over brittle white gills that snap like chalk. True to its name, eating it causes vomiting.",
    stages: [
      { name: "The Sickener", types: ["ROOT", "TOXIN"], base: [55, 70, 50, 80, 55, 95], art: { shape: "cap", cap: "#d8202a", stem: "#fbfaf5", w: 0.8, h: 0.32, flat: 0.55, stemH: 0.42, stemW: 0.24, gills: "#fbf7ea", dip: true } },
    ],
    learn: [[1, "hyphal_grip"], [1, "toxic_spores"], [8, "quick_sprout"], [13, "poison_cap"], [19, "nutrient_swap"], [26, "toxin_wave"]] },
  // ---------- Build 1: species from the four towns and the Moon ----------
  { id: "golden_oyster", name: "Golden Oyster", sci: "Pleurotus citrinopileatus", catchRate: 190, xp: [56, 150], time: "any",
    habitat: "Native to East Asia. In North America it has escaped from home grow kits onto dead hardwood logs.", season: "Summer – fall", edible: "choice",
    dex: "Bright yellow clusters sold in grow kits. Escaped into US forests, it competes with native wood-decay fungi. Grow natives, not imports!",
    stages: [
      { name: "Golden Pins", types: ["ROT"], base: [45, 55, 45, 50, 45, 60], evolve: 18, art: { shape: "oyster", cap: "#f2cf2a", n: 4, scale: 0.6 } },
      { name: "Golden Oyster", types: ["ROT"], base: [65, 80, 60, 70, 60, 85], art: { shape: "oyster", cap: "#f6d22e", n: 6, scale: 1 } },
    ],
    learn: [[1, "tumble"], [1, "decay"], [6, "quick_sprout"], [10, "white_rot"], [15, "spore_puff"], [21, "enzyme_spray"], [28, "spore_cloud"], [36, "heartrot"]] },

  { id: "pink_oyster", name: "Pink Oyster", sci: "Pleurotus djamor", catchRate: 120, xp: [60, 160], time: "any",
    habitat: "A tropical oyster mushroom that grows wild on dead wood in Florida.", season: "Warm months", edible: "choice",
    dex: "Flamingo-pink shelves that fade as they age. A Florida native, so growing it does no harm to local forests.",
    stages: [
      { name: "Pink Pins", types: ["ROT"], base: [50, 50, 50, 55, 55, 50], evolve: 20, art: { shape: "oyster", cap: "#f08aa8", n: 3, scale: 0.6 } },
      { name: "Pink Oyster", types: ["ROT", "SPORE"], base: [75, 75, 70, 85, 75, 75], art: { shape: "oyster", cap: "#ee7fa0", n: 5, scale: 1 } },
    ],
    learn: [[1, "tumble"], [1, "decay"], [6, "spore_puff"], [11, "white_rot"], [16, "rehydrate"], [22, "spore_cloud"], [29, "enzyme_spray"], [37, "spore_storm"]] },

  { id: "titan_mushroom", name: "Titan Mushroom", sci: "Macrocybe titans", catchRate: 45, xp: [160], time: "any",
    habitat: "Lawns, mulch and grassy ground in Florida and the tropics.", season: "Warm, rainy months", edible: "inedible",
    dex: "The largest gilled mushroom in the Americas. Its cap can grow wider than a car tire.",
    stages: [
      { name: "Titan Mushroom", types: ["SOIL"], base: [110, 95, 90, 60, 80, 35], art: { shape: "cap", cap: "#e8dcc4", stem: "#f2ead8", w: 1.0, h: 0.3, flat: 0.5, stemH: 0.4, stemW: 0.5 } },
    ],
    learn: [[1, "tumble"], [1, "litter_toss"], [9, "harden_cap"], [15, "humus_blast"], [22, "decompose"], [30, "topsoil_slam"]] },

  { id: "green_mold", name: "Blue-Green Mold", sci: "Penicillium (genus)", catchRate: 200, xp: [140], time: "any",
    habitat: "Old fruit, bread and damp buildings.", season: "Year-round", edible: "inedible",
    dex: "In 1928 Alexander Fleming saw a Penicillium mold killing bacteria. That led to penicillin, which saved many thousands of wounded soldiers in WWII.",
    stages: [
      { name: "Blue-Green Mold", types: ["SPORE", "SLIME"], base: [50, 45, 55, 75, 70, 60], art: { shape: "slime", cap: "#5f9c8a" } },
    ],
    learn: [[1, "spore_puff"], [1, "engulf"], [8, "dust_screen"], [14, "toxic_spores"], [20, "spore_cloud"], [27, "slime_trail"]] },

  { id: "birch_polypore", name: "Birch Polypore", sci: "Fomitopsis betulina", catchRate: 120, xp: [150], time: "any",
    habitat: "Only on birch trees, living or dead.", season: "Year-round", edible: "inedible",
    dex: "Otzi the Iceman carried pieces of it threaded on leather strips about 5,300 years ago, possibly as medicine.",
    stages: [
      { name: "Birch Polypore", types: ["SHELF"], base: [70, 65, 85, 65, 80, 45], art: { shape: "hoof", cap: "#d8c7a6", pore: "#f2ead8", bands: ["#c8b48e", "#e8dcc4"] } },
    ],
    learn: [[1, "conk_bash"], [1, "harden_cap"], [9, "pore_wall"], [15, "brown_rot"], [22, "conk_shield"], [30, "bracket_slam"]] },

  { id: "tinder_polypore", name: "Tinder Polypore", sci: "Fomes fomentarius", catchRate: 3, xp: [250], time: "any",
    habitat: "Beech and birch in the forests of Europe and Asia.", season: "Year-round", edible: "inedible",
    dex: "Its dried inner layer, amadou, catches a spark and smolders for hours. Otzi carried it in his belt pouch with flint so he could carry fire from camp to camp.",
    stages: [
      { name: "Tinder Polypore", types: ["EMBER", "SHELF"], base: [95, 100, 115, 105, 95, 70], art: { shape: "hoof", cap: "#7a6d60", pore: "#d07a2a", bands: ["#5a5048", "#e8903a"] } },
    ],
    learn: [[1, "smolder"], [1, "conk_bash"], [20, "tinder_flare"], [30, "pore_wall"], [38, "dry_spell"], [45, "wildfire"], [52, "heartwood_crush"]] },

  { id: "black_mold", name: "Radiotroph", sci: "Cladosporium sphaerospermum", catchRate: 25, xp: [220], time: "any",
    habitat: "Reactor ruins, and a test dish on the International Space Station.", season: "Year-round", edible: "inedible",
    dex: "A black, melanin-rich mold. Fungi like it grow inside the Chernobyl ruins and may use radiation for energy; a sample on the ISS was tested as a radiation shield.",
    stages: [
      { name: "Radiotroph", types: ["GLOW", "SPORE"], base: [100, 90, 95, 115, 100, 80], art: { shape: "slime", cap: "#2a2430" } },
    ],
    learn: [[1, "spore_cloud"], [1, "night_glow"], [30, "bioluminate"], [38, "dust_screen"], [44, "luciferin_beam"], [50, "spore_storm"]] },

];

// index + dex numbers (dex = species order; stages share an entry)
MR.SP = {};
MR.SPECIES.forEach((s, i) => { s.dexNo = i + 1; MR.SP[s.id] = s; });
MR.STARTERS = ["king_bolete", "chicken_woods", "honey_mushroom"];
