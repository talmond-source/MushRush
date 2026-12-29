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
    dex: "Rhode Island's biggest mushroom, with trillions of spores. Look-alike: always slice it in half. A deadly Amanita 'egg' shows a cap and stem inside; a puffball is solid white.",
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
    dex: "A honeycomb-pitted spring mushroom that is completely hollow inside. Must be cooked. Look-alike: false morels have wrinkly, brain-like caps and are stuffed with cottony fibers inside.",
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
      { name: "Blue-Green Mold", types: ["SPORE", "TOXIN"], base: [50, 45, 55, 75, 70, 60], art: { shape: "slime", cap: "#5f9c8a" } },
    ],
    learn: [[1, "spore_puff"], [1, "engulf"], [8, "dust_screen"], [14, "toxic_spores"], [20, "spore_cloud"], [27, "slime_trail"]] },

  { id: "birch_polypore", name: "Birch Polypore", sci: "Fomitopsis betulina", catchRate: 120, xp: [150], time: "any",
    habitat: "Only on birch trees, living or dead.", season: "Year-round", edible: "inedible",
    dex: "Otzi the Iceman carried pieces of it threaded on leather strips about 5,300 years ago, possibly as medicine.",
    stages: [
      { name: "Birch Polypore", types: ["SHELF"], base: [70, 65, 85, 65, 80, 45], art: { shape: "hoof", cap: "#d8c7a6", pore: "#f2ead8", bands: ["#c8b48e", "#e8dcc4"] } },
    ],
    learn: [[1, "conk_bash"], [1, "harden_cap"], [9, "pore_wall"], [15, "brown_rot"], [22, "conk_shield"], [30, "bracket_slam"]] },

  { id: "tinder_polypore", name: "Tinder Polypore", sci: "Fomes fomentarius", catchRate: 45, xp: [250], time: "any",
    habitat: "Beech and birch in the forests of Europe and Asia.", season: "Year-round", edible: "inedible",
    dex: "Its dried inner layer, amadou, catches a spark and smolders for hours. Otzi carried it in his belt pouch with flint so he could carry fire from camp to camp.",
    stages: [
      { name: "Tinder Polypore", types: ["EMBER", "SHELF"], base: [95, 100, 115, 105, 95, 70], art: { shape: "hoof", cap: "#7a6d60", pore: "#d07a2a", bands: ["#5a5048", "#e8903a"] } },
    ],
    learn: [[1, "smolder"], [1, "conk_bash"], [20, "tinder_flare"], [30, "pore_wall"], [38, "dry_spell"], [45, "wildfire"], [50, "ember_hurricane"], [52, "heartwood_crush"]] },

  { id: "black_mold", name: "Radiotroph", sci: "Cladosporium sphaerospermum", catchRate: 25, xp: [220], time: "any",
    habitat: "Reactor ruins, and a test dish on the International Space Station.", season: "Year-round", edible: "inedible",
    dex: "A black, melanin-rich mold. Fungi like it grow inside the Chernobyl ruins and may use radiation for energy; a sample on the ISS was tested as a radiation shield.",
    stages: [
      { name: "Radiotroph", types: ["MOLD", "GLOW"], base: [100, 90, 95, 115, 100, 80], art: { shape: "slime", cap: "#2a2430" } },
    ],
    learn: [[1, "mold_spot"], [1, "night_glow"], [24, "spoil"], [30, "bioluminate"], [38, "melanin_shield"], [44, "luciferin_beam"], [50, "conidia_blast"], [52, "nuclear_redirect"]] },

];

// ---------------- Build 3: the rest of the 75-species roster ----------------
// Compact form: X(id, name, sci, catchRate, time, edible, habitat, season, dex, stages, learn)
// stages: [name, types, base, evolveLevel?]. xp is set from stage count and stat total. art is a stub: sprites are drawn per species in 31_art_mushrooms.js.
(() => {
  const X = (id, name, sci, catchRate, time, edible, habitat, season, dex, stages, learn) => MR.SPECIES.push({ id, name, sci, catchRate, time, edible, habitat, season, dex,
    xp: stages.map((st, i) => Math.round(st[2].reduce((a, b) => a + b) * (i === stages.length - 1 ? 0.36 : 0.2))),
    stages: stages.map(([n, types, base, evolve]) => Object.assign({ name: n, types, base, art: {} }, evolve ? { evolve } : {})), learn });
  const L = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };

  // ===== Qingyuan, Zhejiang (subtropical forest, log farms) =====
  X("shiitake", "Shiitake", "Lentinula edodes", 120, "day", "choice", "Dead hardwood logs, especially oaks and chinquapins; farmed on cut oak logs.", "Spring and fall",
    "Farmers in Qingyuan learned to grow it about 800 years ago by cutting notches in fallen logs. Its cap cracks into a pale pattern in cold, dry air.",
    [["Shiitake Pin", ["ROT"], [50, 55, 50, 50, 50, 45], 22], ["Shiitake", ["ROT"], [75, 85, 75, 75, 75, 65]]],
    L(1, "tumble", 1, "decay", 7, "harden_cap", 12, "white_rot", 17, "quick_sprout", 23, "nutrient_swap", 29, "brown_rot", 36, "enzyme_spray", 44, "heartrot"));
  X("lingzhi", "Lingzhi", "Ganoderma lingzhi", 60, "day", "inedible", "Dead and dying broadleaf trees in East Asian forests; also grown on logs.", "Summer – fall",
    "Shown in Chinese art for over 2,000 years as a symbol of long life. Its glossy red crust is so hard and bitter it's brewed as tea, not eaten.",
    [["Lingzhi Knob", ["SHELF"], [55, 50, 70, 55, 65, 35], 28], ["Lingzhi", ["SHELF", "ROT"], [80, 70, 100, 85, 95, 55]]],
    L(1, "tumble", 1, "harden_cap", 8, "conk_bash", 14, "decay", 20, "pore_wall", 27, "white_rot", 34, "conk_shield", 41, "bracket_slam", 48, "heartwood_crush"));
  X("wood_ear", "Wood Ear", "Auricularia heimuer", 150, "any", "edible", "Dead branches of broadleaf trees after rain.", "Year-round in wet weather",
    "A thin, rubbery, ear-shaped jelly fungus. Dried wood ear is one of China's most-grown mushrooms; it swells back to life in water.",
    [["Wood Ear", ["JELLY"], [70, 60, 80, 55, 80, 55]]],
    L(1, "jelly_slap", 1, "rainfall", 10, "rehydrate", 18, "decay", 26, "gel_shield", 34, "wobble_crash", 42, "white_rot"));
  X("snow_fungus", "Snow Fungus", "Tremella fuciformis", 120, "any", "edible", "Dead hardwood, where it parasitizes another fungus (Annulohypoxylon) growing in the wood.", "Warm, wet months",
    "A frilly white jelly fungus that looks like seaweed. It can't feed on wood itself: it steals from another fungus living in the log.",
    [["Snow Fungus", ["JELLY", "PARASITE"], [70, 55, 70, 75, 80, 60]]],
    L(1, "jelly_slap", 1, "hyphal_leech", 10, "rehydrate", 18, "pathogen_bite", 26, "gel_shield", 33, "zombify", 41, "wobble_crash"));
  X("fu_ling", "Fu Ling", "Wolfiporia cocos", 60, "any", "edible", "Buried on the roots of pine trees, where its mycelium causes brown rot.", "Year-round (underground)",
    "A coconut-sized underground lump (a sclerotium) that grows on pine roots. Diggers find it by probing the soil with iron rods.",
    [["Fu Ling", ["ROT", "SOIL"], [100, 70, 95, 50, 85, 25]]],
    L(1, "tumble", 1, "litter_toss", 12, "brown_rot", 20, "harden_cap", 28, "decompose", 36, "topsoil_slam", 44, "heartrot"));
  X("velvet_foot", "Velvet Foot", "Flammulina velutipes", 150, "any", "edible", "Dead hardwood stumps, even in winter. The long white enoki sold in stores is its close East Asian cousin, Flammulina filiformis, grown in the dark.", "Late fall – early spring",
    "Wild ones have sticky orange caps and dark velvety stems. It can thaw out and keep growing after freezing solid.",
    [["Velvet Foot", ["ROT"], [60, 70, 60, 65, 60, 70]]],
    L(1, "tumble", 1, "decay", 9, "hard_frost", 16, "white_rot", 24, "quick_sprout", 31, "brown_rot", 39, "enzyme_spray"));
  X("bamboo_fungus", "Bamboo Fungus", "Phallus indusiatus", 75, "any", "edible", "Bamboo groves and rich forest soil in southern China and the tropics.", "Rainy season",
    "A stinkhorn wearing a lacy white skirt (the indusium). It can rise out of its egg in a few hours, and its smelly tip draws flies that spread its spores.",
    [["Veiled Egg", ["STINK"], [50, 45, 60, 55, 55, 40], 26], ["Bamboo Fungus", ["STINK", "SOIL"], [70, 70, 75, 90, 80, 70]]],
    L(1, "tumble", 1, "carrion_stench", 8, "litter_toss", 14, "fly_swarm", 20, "humus_blast", 27, "gleba_splash", 35, "decompose", 43, "egg_burst"));
  X("straw_mushroom", "Straw Mushroom", "Volvariella volvacea", 170, "day", "choice", "Piles of rice straw and other plant waste in warm, humid places.", "Hot, wet months",
    "Grown on rice straw in southern China for centuries. It's picked as an egg still wrapped in its cup-like volva, before the cap opens and the gills turn pink.",
    [["Straw Mushroom", ["SOIL"], [60, 65, 65, 55, 55, 65]]],
    L(1, "tumble", 1, "litter_toss", 9, "quick_sprout", 16, "humus_blast", 23, "harden_cap", 31, "decompose", 40, "topsoil_slam"));
  X("matsutake", "Matsutake", "Tricholoma matsutake", 30, "day", "choice", "Mycorrhizal with pines on poor, rocky soil.", "Fall",
    "Famous for a spicy pine scent. It has never been farmed because it needs living pine roots, so wild ones can sell for hundreds of dollars.",
    [["Matsutake", ["ROOT"], [80, 95, 85, 65, 75, 70]]],
    L(1, "tumble", 1, "hyphal_grip", 12, "harden_cap", 20, "nutrient_swap", 28, "myco_web", 36, "root_network", 44, "taproot_surge"));
  X("green_pepe", "Green Pepe", "Mycena chlorophos", 90, "night", "inedible", "Fallen twigs and leaf litter in warm, humid forests of East and Southeast Asia.", "Rainy season",
    "A tiny, sticky-capped mushroom whose whole body glows green at night. Its glow follows a daily clock, brightest after dark.",
    [["Green Pepe", ["GLOW"], [45, 40, 45, 90, 70, 100]]],
    L(1, "foxfire", 1, "lure_light", 10, "quick_sprout", 18, "night_glow", 26, "bioluminate", 34, "spore_puff", 42, "luciferin_beam"));

  // ===== Cypress Landing, Florida =====
  X("column_stinkhorn", "Column Stinkhorn", "Clathrus columnatus", 90, "any", "inedible", "Mulch beds, lawns and sandy soil in Florida and the Gulf states.", "Warm, rainy months",
    "Two to five spongy orange-red columns joined at the top, rising from a white egg. Dark slime on the inside of the arms reeks of rot and draws flies.",
    [["Column Egg", ["STINK"], [55, 50, 55, 50, 55, 40], 24], ["Column Stinkhorn", ["STINK"], [70, 85, 75, 85, 75, 70]]],
    L(1, "tumble", 1, "carrion_stench", 8, "fly_swarm", 15, "litter_toss", 22, "gleba_splash", 30, "decompose", 38, "egg_burst"));
  X("american_caesars", "American Caesar's", "Amanita jacksonii", 45, "day", "caution", "Mycorrhizal with oaks and pines in eastern North America.", "Summer – fall",
    "A bright orange-red Amanita that hatches from a white egg-like sac. Even experts check it carefully: its relatives include the deadliest mushrooms on Earth.",
    [["Caesar's Egg", ["ROOT"], [50, 55, 60, 50, 55, 45], 26], ["American Caesar's", ["ROOT"], [75, 90, 80, 75, 80, 70]]],
    L(1, "tumble", 1, "hyphal_grip", 9, "harden_cap", 16, "nutrient_swap", 23, "quick_sprout", 30, "myco_web", 37, "root_network", 45, "taproot_surge"));
  X("zombie_ant", "Zombie-Ant Fungus", "Ophiocordyceps unilateralis (complex)", 45, "any", "inedible", "Inside carpenter ants in humid forests, including Florida.", "Warm months",
    "It takes over an ant, makes it climb and bite a leaf or twig, then grows a stalk out of its head to rain spores on ants below.",
    [["Zombie-Ant Fungus", ["PARASITE"], [55, 95, 60, 85, 65, 80]]],
    L(1, "pathogen_bite", 1, "hyphal_leech", 12, "zombify", 20, "rhizomorph_lash", 28, "spore_puff", 35, "host_takeover", 43, "spore_cloud"));
  X("green_parasol", "Green-Spored Parasol", "Chlorophyllum molybdites", 150, "day", "poison", "Lawns, parks and golf courses, often in big fairy rings.", "Summer – fall",
    "The mushroom that poisons the most people in North America, because it looks like an edible parasol. Its gills turn green as its spores ripen.",
    [["Green-Spored Parasol", ["TOXIN", "SOIL"], [70, 80, 70, 80, 70, 70]]],
    L(1, "tumble", 1, "toxic_spores", 10, "litter_toss", 18, "poison_cap", 26, "humus_blast", 34, "toxin_wave", 42, "decompose"));
  X("cinnabar_polypore", "Tropical Cinnabar Polypore", "Trametes sanguinea", 150, "day", "inedible", "Dead branches and logs in sunny spots across the tropics and Florida.", "Year-round",
    "A thin, blazing red-orange bracket. The color comes from cinnabarin, a pigment that also helps it fight bacteria.",
    [["Cinnabar Polypore", ["SHELF", "ROT"], [55, 70, 75, 80, 65, 70]]],
    L(1, "conk_bash", 1, "decay", 10, "harden_cap", 18, "white_rot", 26, "pore_wall", 34, "bracket_slam", 42, "enzyme_spray"));
  X("earthball", "Common Earthball", "Scleroderma citrinum", 170, "any", "poison", "Sandy and mossy soil under oaks and pines.", "Summer – fall",
    "A tough, warty, yellow-brown ball filled with purple-black spores. It's often mistaken for a puffball, but it's poisonous.",
    [["Common Earthball", ["SPORE", "TOXIN"], [70, 55, 85, 70, 70, 45]]],
    L(1, "spore_puff", 1, "toxic_spores", 10, "harden_cap", 18, "poison_cap", 26, "dust_screen", 34, "raindrop_puff", 42, "toxin_wave"));

  // ===== Boston =====
  X("stachybotrys", "Black Mold", "Stachybotrys chartarum", 150, "any", "inedible", "Water-damaged drywall, paper and wood that stay wet for days.", "Year-round indoors",
    "A slimy, sooty black-green mold that grows only where buildings stay soaking wet. Cleanup crews remove it and fix the leak that fed it.",
    [["Black Mold", ["TOXIN", "SOIL"], [65, 60, 70, 85, 75, 45]]],
    L(1, "toxic_spores", 1, "litter_toss", 10, "decompose", 18, "poison_cap", 26, "humus_blast", 34, "toxin_wave", 42, "ink_drip"));
  X("citric_mold", "Citric Mold", "Aspergillus niger", 170, "any", "inedible", "Soil, compost and spoiled fruit and onions; grown in huge factory tanks.", "Year-round",
    "Its black pinhead spore balls sit on tiny stalks. Factories feed it sugar to make most of the world's citric acid, the sour in soda and candy.",
    [["Citric Mold", ["SPORE"], [60, 55, 60, 85, 70, 70]]],
    L(1, "spore_puff", 1, "spore_cloud", 10, "decompose", 18, "raindrop_puff", 26, "enzyme_spray", 34, "dust_screen", 42, "spore_storm"));
  X("plastic_eater", "Plastic Eater", "Pestalotiopsis microspora", 90, "any", "inedible", "Lives inside plant stems in the Amazon; studied in labs for breaking down plastic.", "Year-round (lab)",
    "In 2011 Yale students found it could digest polyurethane plastic, even with no oxygen. Scientists hope fungi like it can help clean up plastic waste.",
    [["Plastic Eater", ["ROT", "SOIL"], [65, 75, 70, 80, 70, 60]]],
    L(1, "decay", 1, "litter_toss", 12, "enzyme_spray", 20, "white_rot", 28, "decompose", 36, "brown_rot", 44, "topsoil_slam"));
  X("brewers_yeast", "Brewer's Yeast", "Saccharomyces cerevisiae", 200, "any", "edible", "Ripe fruit, tree sap and every bakery and brewery.", "Year-round",
    "A single-celled fungus that buds off daughter cells. It turns sugar into carbon dioxide (bread's bubbles) and alcohol, and was the first organism with a nucleus to have its genome read.",
    [["Brewer's Yeast", ["SPORE"], [55, 50, 55, 70, 60, 85]]],
    L(1, "engulf", 1, "spore_puff", 9, "rehydrate", 16, "slime_trail", 24, "plasmodial_stream", 32, "raindrop_puff", 40, "aethalium_burst"));
  X("inky_cap", "Common Inky Cap", "Coprinopsis atramentaria", 150, "day", "caution", "Lawns, buried wood and city sidewalks after rain.", "Spring – fall",
    "A grey cap that melts into black ink within a day. It contains coprine, which makes people sick if they drink alcohol days after eating it.",
    [["Common Inky Cap", ["SOIL", "TOXIN"], [60, 65, 60, 85, 70, 65]]],
    L(1, "tumble", 1, "litter_toss", 10, "ink_drip", 18, "poison_cap", 26, "humus_blast", 34, "decompose", 42, "toxin_wave"));
  X("fairy_ring", "Fairy Ring Mushroom", "Marasmius oreades", 190, "day", "edible", "Lawns and grassy parks, in rings that grow outward every year.", "Spring – fall",
    "Its mycelium spreads outward in a ring, leaving a band of dark green grass. Dried caps can revive and drop spores again when it rains.",
    [["Fairy Ring Mushroom", ["SOIL"], [60, 60, 65, 60, 70, 70]]],
    L(1, "tumble", 1, "litter_toss", 9, "rainfall", 16, "rehydrate", 23, "humus_blast", 31, "decompose", 39, "topsoil_slam"));
  X("dryads_saddle", "Dryad's Saddle", "Cerioporus squamosus", 150, "day", "edible", "Living and dead elms, maples and box elders, often on city trees.", "Spring",
    "A big fan-shaped bracket covered in brown scales like a pheasant's back. Its underside pores are large and smell like cut watermelon rind.",
    [["Dryad's Saddle", ["SHELF", "ROT"], [75, 80, 75, 55, 70, 55]]],
    L(1, "conk_bash", 1, "decay", 10, "white_rot", 18, "harden_cap", 26, "bracket_slam", 34, "pore_wall", 42, "heartrot"));
  X("artists_conk", "Artist's Conk", "Ganoderma applanatum", 90, "any", "inedible", "Dead and dying hardwoods; one conk can live for decades.", "Year-round",
    "Scratch its white pore surface and the mark turns brown and stays, so people draw on it. A big one can release trillions of spores a year.",
    [["Artist's Conk", ["SHELF"], [80, 65, 105, 70, 95, 30]]],
    L(1, "conk_bash", 1, "harden_cap", 12, "pore_wall", 20, "white_rot", 28, "conk_shield", 36, "bracket_slam", 44, "heartwood_crush"));

  // ===== Otztal, Copper Age Alps =====
  X("red_fly_agaric", "Red Fly Agaric", "Amanita muscaria var. muscaria", 120, "day", "poison", "Mycorrhizal with birch, spruce and pine in Europe and Asia.", "Summer – fall",
    "The classic scarlet toadstool with white warts. In Europe it was set out in milk to stun flies, which gave it its name.",
    [["Red Agaric Button", ["TOXIN", "ROOT"], [50, 55, 55, 65, 60, 45], 26], ["Red Fly Agaric", ["TOXIN", "ROOT"], [70, 80, 75, 90, 80, 65]]],
    L(1, "tumble", 1, "toxic_spores", 8, "hyphal_grip", 15, "ibotenic_mist", 22, "poison_cap", 30, "nutrient_swap", 38, "toxin_wave", 46, "root_network"));
  X("chaga", "Chaga", "Inonotus obliquus", 60, "any", "inedible", "Living birch trees in cold northern forests.", "Year-round",
    "Not a fruiting body at all: a black, cracked lump of mycelium bursting from a wounded birch, rusty orange inside. Its dried core catches sparks like tinder.",
    [["Chaga", ["PARASITE", "EMBER"], [85, 75, 95, 70, 85, 30]]],
    L(1, "pathogen_bite", 1, "smolder", 12, "hyphal_leech", 20, "harden_cap", 28, "tinder_flare", 36, "host_takeover", 44, "wildfire"));
  X("larch_bolete", "Larch Bolete", "Suillus grevillei", 150, "day", "edible", "Only under larch trees, which it partners with.", "Summer – fall",
    "A slimy golden-orange bolete with yellow pores and a ring on its stem. It grows only with larch, the conifer that drops its needles every fall.",
    [["Larch Button", ["ROOT"], [50, 50, 55, 50, 55, 50], 24], ["Larch Bolete", ["ROOT"], [70, 70, 75, 75, 80, 70]]],
    L(1, "tumble", 1, "hyphal_grip", 9, "slime_trail", 16, "nutrient_swap", 23, "harden_cap", 30, "myco_web", 38, "root_network"));
  X("amethyst_deceiver", "Amethyst Deceiver", "Laccaria amethystina", 150, "day", "edible", "Mycorrhizal with beech, oak and conifers in Europe and Asia.", "Summer – fall",
    "Deep violet when wet, it fades to dull grey-tan as it dries, which is how it 'deceives' foragers. It soaks up arsenic from polluted soil.",
    [["Amethyst Deceiver", ["ROOT"], [55, 60, 55, 80, 70, 80]]],
    L(1, "tumble", 1, "hyphal_grip", 10, "rainfall", 17, "nutrient_swap", 24, "dust_screen", 32, "myco_web", 40, "root_network"));
  X("saffron_milkcap", "Saffron Milk Cap", "Lactarius deliciosus", 120, "day", "edible", "Mycorrhizal with pines in Europe.", "Late summer – fall",
    "Cut it and it bleeds bright carrot-orange latex that slowly stains green. Painted in Roman frescoes found at Herculaneum.",
    [["Saffron Milk Cap", ["ROOT"], [70, 70, 75, 70, 75, 60]]],
    L(1, "tumble", 1, "hyphal_grip", 10, "harden_cap", 17, "nutrient_swap", 24, "gel_shield", 32, "root_network", 40, "taproot_surge"));
  X("parasol", "Parasol Mushroom", "Macrolepiota procera", 120, "day", "choice", "Meadows, pastures and woodland edges in Europe.", "Summer – fall",
    "Starts as a 'drumstick' and opens into a cap as wide as a dinner plate, with a snakeskin-patterned stem and a ring that slides up and down.",
    [["Drumstick", ["SOIL"], [50, 55, 50, 50, 50, 60], 25], ["Parasol Mushroom", ["SOIL"], [70, 80, 65, 70, 70, 90]]],
    L(1, "tumble", 1, "litter_toss", 9, "quick_sprout", 16, "humus_blast", 23, "harden_cap", 30, "decompose", 38, "topsoil_slam"));
  X("ergot", "Ergot", "Claviceps purpurea", 60, "any", "deadly", "The seed heads of rye and wild grasses.", "Summer",
    "Hard purple-black 'spurs' that replace grass seeds. Ergot in rye bread caused 'St. Anthony's fire' for centuries; chemists later made medicines from its alkaloids.",
    [["Ergot", ["PARASITE", "TOXIN"], [55, 85, 70, 85, 65, 70]]],
    L(1, "pathogen_bite", 1, "toxic_spores", 12, "hyphal_leech", 20, "poison_cap", 28, "zombify", 36, "toxin_wave", 44, "angels_toll"));
  X("charcoal_cup", "Charcoal Loving Elf Cup", "Geopyxis carbonaria", 150, "any", "inedible", "Burned ground in conifer forests, a few weeks after a fire.", "Spring – summer after fires",
    "A tiny orange cup that appears by the thousands on fresh burn scars. It's one of the first living things to return after a forest fire.",
    [["Charcoal Cup", ["EMBER", "SOIL"], [55, 60, 55, 75, 65, 80]]],
    L(1, "smolder", 1, "litter_toss", 10, "dry_spell", 17, "humus_blast", 24, "tinder_flare", 32, "decompose", 40, "wildfire"));

  // ===== Johnston, Memorial Park and Hemlock Hollow (New England) =====
  X("chanterelle", "Golden Chanterelle", "Cantharellus flavus", 90, "day", "choice", "Mycorrhizal with oaks and hemlocks in mossy woods.", "Summer",
    "An egg-yolk-yellow trumpet with blunt, forking false gills that run down the stem. It smells faintly of apricots. Look-alike: the poisonous Jack-o'-Lantern has true, knife-edged gills and grows in clusters on wood.",
    [["Golden Chanterelle", ["ROOT"], [70, 75, 70, 75, 70, 70]]],
    L(1, "tumble", 1, "hyphal_grip", 8, "quick_sprout", 14, "nutrient_swap", 21, "harden_cap", 28, "myco_web", 36, "root_network", 44, "taproot_surge"));
  X("hen_of_the_woods", "Hen of the Woods", "Grifola frondosa", 60, "day", "choice", "At the base of old oaks, returning to the same tree year after year.", "Fall",
    "A big grey-brown rosette of overlapping spoon-shaped caps, like a fluffed-up hen. One cluster can weigh over 20 kilograms.",
    [["Hen of the Woods", ["PARASITE", "ROT"], [90, 80, 85, 65, 70, 45]]],
    L(1, "tumble", 1, "pathogen_bite", 10, "decay", 17, "hyphal_leech", 24, "white_rot", 32, "rhizomorph_lash", 40, "host_takeover"));
  X("cauliflower", "Cauliflower Mushroom", "Sparassis spathulata", 75, "day", "choice", "At the base of oaks and other hardwoods.", "Late summer – fall",
    "A huge, creamy, ruffled ball of flat wavy lobes, like a sea sponge or egg noodles. It slowly rots the roots of its tree.",
    [["Cauliflower Mushroom", ["PARASITE", "ROT"], [85, 70, 80, 70, 80, 45]]],
    L(1, "tumble", 1, "pathogen_bite", 10, "decay", 18, "brown_rot", 26, "hyphal_leech", 34, "rhizomorph_lash", 42, "heartrot"));
  X("bleeding_tooth", "Bleeding Tooth", "Hydnellum peckii", 60, "day", "inedible", "Mycorrhizal with conifers on mossy ground.", "Summer – fall",
    "Young caps ooze drops of bright red liquid like blood. Underneath are spines instead of gills, and the flesh is tough and corky.",
    [["Bleeding Tooth", ["ROOT", "TOXIN"], [65, 70, 80, 80, 80, 45]]],
    L(1, "tumble", 1, "hyphal_grip", 10, "bristle", 17, "poison_cap", 24, "nutrient_swap", 32, "toxin_wave", 40, "root_network"));
  X("scarlet_cup", "Scarlet Cup", "Sarcoscypha austriaca", 150, "day", "inedible", "Fallen sticks buried in moss and leaves in early spring.", "Early spring",
    "A bright red cup on a dead twig, one of the first mushrooms of spring. When ripe it puffs out spores with a faint hiss.",
    [["Scarlet Cup", ["SOIL", "SPORE"], [55, 55, 55, 75, 65, 75]]],
    L(1, "spore_puff", 1, "litter_toss", 9, "rainfall", 16, "humus_blast", 23, "raindrop_puff", 31, "decompose", 39, "spore_storm"));
  X("old_man_woods", "Old Man of the Woods", "Strobilomyces strobilaceus", 120, "day", "edible", "Mycorrhizal with oaks and other hardwoods.", "Summer – fall",
    "A bolete covered in shaggy black-and-white scales like a pinecone. Its whitish pores and flesh bruise red, then black.",
    [["Old Man of the Woods", ["ROOT"], [70, 70, 85, 60, 80, 45]]],
    L(1, "tumble", 1, "hyphal_grip", 10, "harden_cap", 17, "nutrient_swap", 24, "bristle", 32, "root_network", 40, "taproot_surge"));
  X("birds_nest", "Bird's Nest Fungus", "Crucibulum laeve", 170, "any", "inedible", "Wood chips, mulch and dead twigs.", "Summer – fall",
    "Tiny cups holding 'eggs' full of spores. A raindrop that hits the cup splashes the eggs out up to a meter away.",
    [["Bird's Nest Fungus", ["SPORE"], [50, 55, 60, 80, 70, 75]]],
    L(1, "spore_puff", 1, "rainfall", 10, "raindrop_puff", 18, "dust_screen", 26, "decay", 34, "spore_cloud", 42, "spore_storm"));
  X("bolete_eater", "Bolete Eater", "Hypomyces chrysospermus", 120, "any", "poison", "On boletes in summer woods.", "Summer – fall",
    "A mold that attacks boletes, turning them white, then golden yellow, then brown as it fills them with its own spores.",
    [["Bolete Eater", ["PARASITE", "SPORE"], [60, 65, 60, 80, 65, 70]]],
    L(1, "hyphal_leech", 1, "spore_puff", 10, "pathogen_bite", 18, "spore_cloud", 26, "zombify", 34, "raindrop_puff", 42, "host_takeover"));
  X("usnea", "Old Man's Beard", "Usnea", 120, "any", "inedible", "Hanging from branches of trees in clean, damp air.", "Year-round",
    "A pale green beard of a lichen. Pull a strand and an elastic white cord stretches inside. It grows only where the air is clean.",
    [["Old Man's Beard", ["LICHEN"], [65, 55, 75, 75, 85, 50]]],
    L(1, "lichen_acid", 1, "crust_guard", 12, "algal_boost", 20, "hard_frost", 28, "usnic_volley", 36, "rainfall"));
  X("wolfs_milk", "Wolf's Milk", "Lycogala epidendrum", 170, "any", "inedible", "Rotting logs and stumps.", "Summer – fall",
    "A slime mold that forms pink-orange beads on logs. Pop a young one and pink paste squirts out; old ones are full of brown spore dust.",
    [["Wolf's Milk", ["SLIME"], [60, 55, 60, 75, 70, 70]]],
    L(1, "engulf", 1, "slime_trail", 10, "plasmodial_stream", 18, "spore_puff", 26, "rehydrate", 34, "aethalium_burst"));
  X("chocolate_tube", "Chocolate Tube Slime", "Stemonitis", 150, "any", "inedible", "Rotting wood in damp forests.", "Summer – fall",
    "Clusters of brown fuzzy rods on thin black stalks, made overnight by a slime mold. Each rod is a net filled with spores.",
    [["Chocolate Tube Slime", ["SLIME", "SPORE"], [55, 50, 60, 85, 70, 70]]],
    L(1, "engulf", 1, "spore_puff", 10, "slime_trail", 18, "plasmodial_stream", 26, "raindrop_puff", 34, "aethalium_burst"));
})();

// index + dex numbers (dex = species order; stages share an entry)
MR.SP = {};
MR.SPECIES.forEach((s, i) => { s.dexNo = i + 1; MR.SP[s.id] = s; });
MR.STARTERS = ["king_bolete", "chicken_woods", "honey_mushroom"];
