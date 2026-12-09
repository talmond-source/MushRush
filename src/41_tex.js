// Texture manager: real art from art/ (inlined by build.py as MR.ASSETS) wins; otherwise placeholders are painted on demand.
// Keys: tiles | chars/<sprite> | species/<id>_<stage>_front|back|icon | trainers/<sprite> | trainers/player_back | items/<id> | ui/emote
MR.Tex = (() => {
  const charFrames = (tex) => { const src = tex.getSourceImage(), fw = src.width / 3, fh = src.height / 4; for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) tex.add(r * 3 + c, 0, c * fw, r * fh, fw, fh); };
  const tileFrames = (tex) => { const src = tex.getSourceImage(), cols = Math.floor(src.width / 16); MR.TILES.forEach((t, i) => { if (!tex.has(i)) tex.add(i, 0, (i % cols) * 16, Math.floor(i / cols) * 16, 16, 16); }); };
  const done = new Set();
  function ensure(scene, key) {
    const T = scene.textures;
    if (done.has(key) && T.exists(key)) return key;
    if (T.exists(key)) { // real art already loaded: make sure frames exist
      if (key.startsWith("chars/")) charFrames(T.get(key));
      if (key === "tiles") tileFrames(T.get(key));
      done.add(key); return key;
    }
    let cv = null;
    if (key === "tiles") cv = MR.ArtWorld.tilesCanvas();
    else if (key.startsWith("chars/")) cv = MR.ArtWorld.charSheet(key.slice(6));
    else if (key === "trainers/player_back" && T.exists("trainers/" + MR.playerSprite() + "_back")) return "trainers/" + MR.playerSprite() + "_back";
    else if (key === "trainers/player_back") { const pk = "chars/" + MR.playerSprite(); cv = MR.ASSETS && MR.ASSETS[pk] ? fromChar(T, pk, 1) : MR.ArtWorld.playerBack(); }
    else if (key.startsWith("trainers/")) { const ck = "chars/" + key.slice(9); cv = MR.ASSETS && MR.ASSETS[ck] && T.exists(ck) ? fromChar(T, ck, 0) : MR.ArtWorld.trainerFront(key.slice(9)); }
    else if (key.startsWith("items/")) cv = MR.ArtWorld.itemIcon(key.slice(6));
    else if (key.startsWith("props/")) cv = propPlaceholder(MR.PROPS[key.slice(6)]);
    else if (key === "ui/emote") cv = MR.ArtWorld.emote();
    else if (key.startsWith("species/")) {
      const m = key.match(/^species\/(.+)_(\d)_(front|back|icon)$/); if (!m) return null;
      const [, id, st, kind] = m, sp = MR.SP[id]; if (!sp) return null;
      if (kind === "front") cv = MR.ArtMush.paint(sp.stages[+st].art, id, +st).canvas(1);
      else if (kind === "back") {
        const fk = `species/${id}_${st}_front`;
        if (T.exists(fk) && MR.ASSETS && MR.ASSETS[fk]) { cv = flipCanvas(T.get(fk).getSourceImage()); }  // real front art, no back yet: mirror it
        else cv = MR.ArtMush.back(MR.ArtMush.paint(sp.stages[+st].art, id, +st)).canvas(1);
      } else {
        const fk = ensure(scene, `species/${id}_${st}_front`); cv = iconFrom(T.get(fk).getSourceImage());
      }
    }
    if (!cv) return null;
    const tex = T.addCanvas(key, cv);
    if (key.startsWith("chars/")) charFrames(tex);
    if (key === "tiles") tileFrames(tex);
    done.add(key); return key;
  }
  // Battle portrait from real overworld art: the standing frame of a row, doubled with nearest-neighbour.
  function fromChar(T, ck, row) {
    const img = T.get(ck).getSourceImage(), fw = img.width / 3, fh = img.height / 4;
    const c = document.createElement("canvas"); c.width = fw * 2; c.height = fh * 2; const x = c.getContext("2d"); x.imageSmoothingEnabled = false;
    x.drawImage(img, 0, row * fh, fw, fh, 0, 0, fw * 2, fh * 2); return c;
  }
  // Placeholder for a separately drawn prop until Tom's art exists: a shaded 3/4 box at 32 px per tile.
  function propPlaceholder(p) {
    if (!p) return null;
    const W = p.w * 32, top = Math.round(p.ht * 32), H = p.d * 32 + top, c = document.createElement("canvas"); c.width = W; c.height = H;
    const x = c.getContext("2d"), col = parseInt(p.color.slice(1), 16), r = col >> 16, g = (col >> 8) & 255, b = col & 255;
    const sh = (k) => `rgb(${Math.min(255, r * k) | 0},${Math.min(255, g * k) | 0},${Math.min(255, b * k) | 0})`;
    const face = Math.max(12, Math.min(top, H - 10));
    x.fillStyle = sh(1.15); x.fillRect(2, 2, W - 4, H - face - 2);            // top surface
    x.fillStyle = sh(0.8); x.fillRect(2, H - face, W - 4, face - 2);          // front face
    x.fillStyle = sh(0.6); x.fillRect(2, H - 6, W - 4, 4);
    x.strokeStyle = "#1a1418"; x.lineWidth = 3; x.strokeRect(1.5, 1.5, W - 3, H - 3);
    x.strokeStyle = sh(1.35); x.lineWidth = 2; x.beginPath(); x.moveTo(4, H - face); x.lineTo(W - 4, H - face); x.stroke();
    return c;
  }
  function flipCanvas(img) { const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.translate(img.width, 0); x.scale(-1, 1); x.drawImage(img, 0, 0); return c; }
  function iconFrom(img) { // 32x32 icon: trim the sprite, fit it, nearest-neighbour
    const c = document.createElement("canvas"); c.width = img.width; c.height = img.height; const x = c.getContext("2d"); x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) if (d[(y * c.width + xx) * 4 + 3] > 20) { x0 = Math.min(x0, xx); x1 = Math.max(x1, xx); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const w = x1 - x0 + 1, h = y1 - y0 + 1, s = Math.min(30 / w, 30 / h);
    const o = document.createElement("canvas"); o.width = 32; o.height = 32; const ox = o.getContext("2d"); ox.imageSmoothingEnabled = s < 1;
    ox.drawImage(c, x0, y0, w, h, 16 - (w * s) / 2, 31 - h * s, w * s, h * s); return o;
  }
  const species = (scene, m, kind) => ensure(scene, `species/${m.sp}_${m.stage}_${kind}`);
  return { ensure, species };
})();
