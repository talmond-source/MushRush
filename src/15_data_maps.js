// World maps. Rows use MR.LEGEND characters. Trees must sit in 2x2 blocks on even x/y.
// warps: stepping onto (x,y) moves you to map `to` at (tx,ty) facing `face`.
// npcs: sprite = character art key. trainer: {name, cls, team:[[speciesId, level]], sight, money, before, after}.
// Placeholder names/story: Tom will rewrite the story; the engine only cares about ids and flags.
MR.MAPS = {







  // Memorial Park (trail1) and Hemlock Hollow (hollow) are painted routes now: see tools/layouts/routes.py

  birchfield: {
    name: "Birchfield", music: "town", outdoor: true,
    rows: [
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TTTTTTTTTTTTTTTTTTTTTTTTTTTT",
      "TT........................TT",
      "TT..GGGGG.....BBBBB.......TT",
      "TT..GGGGG.....BBBBB.......TT",
      "TT..GGGGG.....BBBBB.......TT",
      "TT..WwWwW.....WwWwW.......TT",
      "TT..WWDWW.....WWDWW.......TT",
      "TT....,.........,.........TT",
      "TT....,,,,,,,,,,,,,,,,,,,,TT",
      "TT..........,,............TT",
      "TT..ff..S...,,....PPPPPP..TT",
      "TT..ff......,,....PPPPPP..TT",
      "TT..........,,....PPPPPP..TT",
      "TT..RRRRR...,,....WwWWwW..TT",
      "TT..RRRRR...,,....WWWDWW..TT",
      "TT..RRRRR...,,.......,....TT",
      "TT..WwWwW...,,,,,,,,,,....TT",
      "TT..WWDWW...,,............TT",
      "TT..........,,..f..f......TT",
      "TTTTTTTTTTTT,,TTTTTTTTTTTTTT",
      "TTTTTTTTTTTT,,TTTTTTTTTTTTTT",
    ],
    warps: [
      { x: 12, y: 21, to: "hollow", tx: 15, ty: 1, face: "down" }, { x: 13, y: 21, to: "hollow", tx: 16, ty: 1, face: "down" },
      { x: 6, y: 7, to: "station", tx: 5, ty: 6, face: "up" },
      { x: 16, y: 7, to: "shop", tx: 5, ty: 6, face: "up" },
      { x: 21, y: 15, to: "trial_hall", tx: 6, ty: 10, face: "up" },
      { x: 6, y: 18, to: "birch_house", tx: 4, ty: 6, face: "up" },
    ],
    signs: [{ x: 8, y: 11, text: "BIRCHFIELD\nHome of the Birchfield Trial Hall" }],
    npcs: [
      { id: "bkid", x: 18, y: 10, sprite: "kid", dir: "down", move: "wander", talk: ["The green roof is the Ranger Station. They'll heal your team for free!"] },
      { id: "bgirl", x: 22, y: 19, sprite: "lass", dir: "left", move: "wander", talk: ["Captain Birch's team is all about tough, woody conks."] },
    ],
  },

  station: {
    name: "Ranger Station", music: "station", outdoor: false, heal: { map: "station", x: 2, y: 4 },
    rows: [
      "XXxXXXXXXxXX",
      "XXXXXXXXXXXX",
      "_H___p_____Q",
      "CCCCC_______",
      "____________",
      "__b_____b___",
      "____________",
      "_____EE_____",
    ],
    warps: [{ x: 5, y: 7, to: "birchfield", tx: 6, ty: 8, face: "down" }, { x: 6, y: 7, to: "birchfield", tx: 6, ty: 8, face: "down" }],
    npcs: [
      { id: "ranger", x: 2, y: 2, sprite: "ranger", dir: "down", move: "still", script: "heal" },
      { id: "st_hiker", x: 9, y: 5, sprite: "hiker", dir: "left", move: "still", talk: ["The cabinet over there stores extra specimens.", "You can carry six mushrooms. The rest go into storage."] },
    ],
    objects: [{ id: "pc", x: 11, y: 2, sprite: null, script: "pc" }],
  },

  shop: {
    name: "Outfitters", music: "station", outdoor: false,
    rows: [
      "XXxXXXXXXxXX",
      "XXXXXXXXXXXX",
      "_gg___gg____",
      "____________",
      "CCC_________",
      "____________",
      "___gg__gg___",
      "_____EE_____",
    ],
    warps: [{ x: 5, y: 7, to: "birchfield", tx: 16, ty: 8, face: "down" }, { x: 6, y: 7, to: "birchfield", tx: 16, ty: 8, face: "down" }],
    npcs: [
      { id: "clerk", x: 1, y: 3, sprite: "clerk", dir: "down", move: "still", script: "shop", arg: ["paper_bag", "wax_bag", "trail_mix", "energy_bar", "antidote", "mister", "wake_bell", "stim", "rain_drop"] },
      { id: "shopper", x: 9, y: 4, sprite: "oldman", dir: "left", move: "still", talk: ["A wicker basket lets spores fall out as you walk.", "Foragers say it helps spread the mushrooms around."] },
    ],
  },

  birch_house: {
    name: "House", music: "town", outdoor: false,
    rows: [
      "XXXxXXxXXX",
      "XXXXXXXXXX",
      "K_____bb_z",
      "K_________",
      "____uu____",
      "____uu____",
      "__p____p__",
      "____EE____",
    ],
    warps: [{ x: 4, y: 7, to: "birchfield", tx: 6, ty: 19, face: "down" }, { x: 5, y: 7, to: "birchfield", tx: 6, ty: 19, face: "down" }],
    npcs: [{ id: "gift_lady", x: 6, y: 3, sprite: "mom", dir: "down", move: "still", script: "gift", arg: { flag: "gift_wicker", item: "wicker", n: 3, text: ["You're a forager? Then take these. Every forager needs a good basket!"] } }],
  },

  trial_hall: {
    name: "Birchfield Trial Hall", music: "town", outdoor: false,
    rows: [
      "XXxXXXXXXXXxXX",
      "XXXXXXXXXXXXXX",
      "_p____uu____p_",
      "______uu______",
      "______uu______",
      "KK____uu____KK",
      "______uu______",
      "______uu______",
      "KK____uu____KK",
      "______uu______",
      "_p____uu____p_",
      "______EE______",
    ],
    warps: [{ x: 6, y: 11, to: "birchfield", tx: 21, ty: 16, face: "down" }, { x: 7, y: 11, to: "birchfield", tx: 21, ty: 16, face: "down" }],
    npcs: [
      { id: "trial1", x: 9, y: 7, sprite: "ranger", dir: "left", move: "still",
        trainer: { name: "Cody", cls: "Ranger", team: [["hemlock_reishi", 11], ["turkey_tail", 11]], sight: 3, money: 260,
          before: ["You want to face the Captain? Get past me first!"], after: ["Solid work."], defeated: ["The Captain's conks are hard as wood. Try Lichen or Ember moves!"] } },
      { id: "captain", x: 6, y: 3, sprite: "captain", dir: "down", move: "still",
        trainer: { name: "Birch", cls: "Captain", team: [["witchs_butter", 12], ["tinder_conk", 13], ["hemlock_reishi", 14]], sight: 0, money: 1000,
          before: ["Welcome to the Birchfield Trial!", "My team grew slow and strong, like the oldest trees. Show me what you've got!"],
          after: ["Ha! You're ready for the real arenas."], defeated: ["Badges are earned in the arenas out across the mycelium network.", "Find the glowing roots of a great tree and see where they take you!"] } },
    ],
  },
};
for (const [id, m] of Object.entries(MR.MAPS)) { m.id = id; m.warps = m.warps || []; m.npcs = m.npcs || []; m.signs = m.signs || []; m.triggers = m.triggers || []; m.objects = m.objects || []; }
