// Tileset layout. Index = position in the 16-column tileset image (art/tiles.png when real art exists).
// solid: blocks movement. enc: encounter table key. ledge: one-way jump direction. over: drawn over the player's feet.
MR.TILES = [
  /* 0*/ { key: "grass" }, /* 1*/ { key: "grass2" }, /* 2*/ { key: "path" }, /* 3*/ { key: "litter", enc: "litter", over: true },
  /* 4*/ { key: "flowers" }, /* 5*/ { key: "tree_tl", solid: true }, /* 6*/ { key: "tree_tr", solid: true }, /* 7*/ { key: "tree_bl", solid: true },
  /* 8*/ { key: "tree_br", solid: true }, /* 9*/ { key: "water", solid: true, water: true }, /*10*/ { key: "water_top", solid: true, water: true }, /*11*/ { key: "fence", solid: true },
  /*12*/ { key: "sign", solid: true }, /*13*/ { key: "log", solid: true }, /*14*/ { key: "rock", solid: true }, /*15*/ { key: "ledge", ledge: "down" },
  /*16*/ { key: "roofR_top", solid: true }, /*17*/ { key: "roofR_mid", solid: true }, /*18*/ { key: "roofR_eave", solid: true }, /*19*/ { key: "wall", solid: true },
  /*20*/ { key: "window", solid: true }, /*21*/ { key: "door" }, /*22*/ { key: "roofG_top", solid: true }, /*23*/ { key: "roofG_mid", solid: true },
  /*24*/ { key: "roofG_eave", solid: true }, /*25*/ { key: "roofB_top", solid: true }, /*26*/ { key: "roofB_mid", solid: true }, /*27*/ { key: "roofB_eave", solid: true },
  /*28*/ { key: "roofP_top", solid: true }, /*29*/ { key: "roofP_mid", solid: true }, /*30*/ { key: "roofP_eave", solid: true }, /*31*/ { key: "floor" },
  /*32*/ { key: "wall_in", solid: true }, /*33*/ { key: "counter", solid: true, counter: true }, /*34*/ { key: "table", solid: true, counter: true }, /*35*/ { key: "bookshelf", solid: true },
  /*36*/ { key: "rug" }, /*37*/ { key: "mat" }, /*38*/ { key: "heal_machine", solid: true }, /*39*/ { key: "pc", solid: true },
  /*40*/ { key: "plant", solid: true }, /*41*/ { key: "moss", enc: "moss", over: true }, /*42*/ { key: "stump", solid: true }, /*43*/ { key: "bridge" },
  /*44*/ { key: "bed", solid: true }, /*45*/ { key: "window_in", solid: true }, /*46*/ { key: "dark" , solid: true }, /*47*/ { key: "shelf_goods", solid: true },
];
MR.TILE_INDEX = {}; MR.TILES.forEach((t, i) => (MR.TILE_INDEX[t.key] = i));

// Map-legend characters -> tile family (auto-tiling picks the exact tile).
MR.LEGEND = {
  ".": "grass", ",": "path", '"': "litter", m: "moss", f: "flowers", T: "tree", "~": "water", "#": "fence", S: "sign", L: "log",
  o: "rock", v: "ledge", "=": "bridge", t: "stump", R: "roofR", G: "roofG", B: "roofB", P: "roofP", W: "wall", w: "window", D: "door",
  _: "floor", X: "wall_in", x: "window_in", C: "counter", b: "table", K: "bookshelf", u: "rug", E: "mat", H: "heal_machine",
  Q: "pc", p: "plant", z: "bed", g: "shelf_goods", " ": "dark",
};

// Resolve a map's rows into a 2D array of tile indices (auto-tiling trees, roofs, water edges, grass variety).
MR.buildTileGrid = (rows) => {
  const h = rows.length, w = rows[0].length, I = MR.TILE_INDEX;
  const at = (x, y) => (y >= 0 && y < h && x >= 0 && x < w ? rows[y][x] : null);
  const grid = [];
  for (let y = 0; y < h; y++) {
    const row = [];
    for (let x = 0; x < w; x++) {
      const c = rows[y][x], fam = MR.LEGEND[c];
      if (fam === undefined) throw new Error(`Unknown map char '${c}' at ${x},${y}`);
      let t;
      if (fam === "tree") t = I[["tree_tl", "tree_tr", "tree_bl", "tree_br"][(y & 1) * 2 + (x & 1)]];
      else if (fam.startsWith("roof")) {
        const up = at(x, y - 1) === c, down = at(x, y + 1) === c;
        t = I[fam + (!up ? "_top" : !down ? "_eave" : "_mid")];
      } else if (fam === "water") t = at(x, y - 1) === "~" ? I.water : I.water_top;
      else if (fam === "grass") t = ((x * 7 + y * 13) % 5 === 0) ? I.grass2 : I.grass;
      else t = I[fam];
      row.push(t);
    }
    grid.push(row);
  }
  return grid;
};
