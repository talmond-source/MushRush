// Portrait battle panel (APP BUILD ONLY: "touch" in the file name keeps it out of the student build).
// Phone upright, in a battle: the painted handheld under the game gives way to a big touch panel, like the bottom
// screen of a DS-era handheld. FIGHT / BAG / TEAM / RUN as large pixel-art buttons; FIGHT opens the four moves
// (type, PP and how well each would land); battle text is repeated in large type, and a tap anywhere continues.
// Nothing here runs the battle: every battle menu is still MR.UI.menu, which asks this panel to show it (o.panel)
// and takes the panel's tap as its answer, so the keyboard, a controller and taps on the game all keep working.
// Bag, team and Mushdex screens are full-screen menus on the game itself, so the handheld comes back while one is open.
MR.BattlePanel = (() => {
  let el = null, body = null, stack = [], shown = false, screens = 0, lastMsg = null, lastMode = "";
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const portrait = () => document.body.classList.contains("touch") && window.matchMedia && window.matchMedia("(orientation: portrait)").matches;
  const battleScene = () => { const g = MR.game; if (!g || !g.scene) return null; for (const k of ["Battle2", "Battle"]) if (g.scene.isActive(k)) return g.scene.getScene(k); return null; };
  // the panel is up in portrait during a battle, except while a full-screen menu (bag, team, Mushdex) is open on the game
  const wants = () => !!(el && portrait() && battleScene() && screens === 0);

  function mount() {
    if (!MR.BUILD.touch || !document.body.classList.contains("touch")) return;
    const pad = document.getElementById("touchpad"); if (!pad) return;
    // the game's own pixel font for the panel (Fusion Pixel 12, already inlined for the fungi film)
    try { if (MR.FungiFilm && window.FontFace) { const f = new FontFace("MRPixel", `url(${MR.FungiFilm.fontData})`); f.load().then((ff) => document.fonts.add(ff)).catch(() => {}); } } catch (e) {}
    el = document.createElement("div"); el.id = "battlePanel";
    el.innerHTML = `<div class="bpStripe"><i></i><b></b><i></i></div><div class="bpScreen"><div class="bpBody"></div></div>`;
    pad.appendChild(el); body = el.querySelector(".bpBody");
    // count open full-screen menus: each MR.Screens function returns a promise that settles when it closes
    for (const k of Object.keys(MR.Screens)) {
      const f = MR.Screens[k]; if (typeof f !== "function") continue;
      MR.Screens[k] = new Proxy(f, { apply(t, self, args) { const r = Reflect.apply(t, self, args); if (r && typeof r.then === "function") { screens++; return r.finally(() => { screens--; }); } return r; } });
    }
    // taps: menu buttons answer the open menu; anywhere else on the panel is the A button (continue the text)
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      const btn = e.target.closest("[data-i],[data-k]");
      if (btn) { btn.classList.add("on"); return; }
      if (!stack.length) press("a", true);   // with a menu up, only its buttons answer, so a stray tap never picks for you
    });
    const up = (e) => {
      const btn = e.target.closest && e.target.closest("[data-i],[data-k]");
      el.querySelectorAll(".on").forEach((b) => b.classList.remove("on"));
      press("a", false); press("b", false);
      if (!btn || e.type !== "pointerup") return;
      const top = stack[stack.length - 1];
      if (btn.dataset.k === "stop") { press("b", true); setTimeout(() => press("b", false), 120); return; }
      if (!top) return;
      if (performance.now() - (top.shownAt || 0) < 300) return;   // a tap meant for the text that lands as the menu appears doesn't pick anything
      MR.haptic();
      if (btn.dataset.k === "back") top.answer = -1;
      else if (btn.dataset.i !== undefined) top.answer = +btn.dataset.i;
    };
    ["pointerup", "pointercancel"].forEach((ev) => el.addEventListener(ev, up));
    requestAnimationFrame(tick);
  }
  function press(b, on) { MR.Input.touch(b, "bpanel", on); if (b === "a") { if (on) MR.Input._touchA = true; else setTimeout(() => (MR.Input._touchA = false), 50); } if (on) MR.haptic(); }

  function tick() {
    requestAnimationFrame(tick);
    const on = wants();
    if (on !== shown) { shown = on; document.body.classList.toggle("bpanel", on); lastMode = ""; lastMsg = null; if (!on) { press("a", false); press("b", false); } }
    if (!on) return;
    const top = stack[stack.length - 1], sc = battleScene();
    if (top) { if (lastMode !== top.id) { lastMode = top.id; render(top); } return; }
    // no menu open: repeat the battle text big (or offer STOP while a mushroom is growing up)
    const tb = sc.tb, msg = tb && tb.c.visible ? [tb.l1.str, tb.l2.str].filter(Boolean).join(" ") : "";
    const key = "msg|" + (sc.evolving ? 1 : 0), arrow = !!(tb && tb.arrow.visible);
    if (lastMode !== key) { lastMode = key; lastMsg = null;
      body.className = "bpBody msg";
      body.innerHTML = `<div class="bpWin bpText"><span class="t"></span><span class="arrow">▼</span></div>` + (sc.evolving ? `<button class="bpBtn stop" data-k="stop"><span>STOP (B)</span></button>` : `<div class="bpHint">Tap to continue</div>`); }
    if (msg !== lastMsg) { lastMsg = msg; body.querySelector(".t").textContent = msg; }
    body.querySelector(".arrow").classList.toggle("show", arrow);
    body.querySelector(".bpHint") && body.querySelector(".bpHint").classList.toggle("show", arrow);
  }

  // ---------- art for the main buttons, taken from the game's own pictures ----------
  // FIGHT shows your mushroom, TEAM your whole team, RUN you mid-stride; BAG a forager's satchel (pixel art below).
  const artCache = {};
  function dataOf(sc, key, crop) {
    const id = key + (crop ? "|" + crop.join(",") : "");
    if (artCache[id]) return artCache[id];
    try {
      const T = sc.textures; if (!T.exists(key)) return "";
      const src = T.get(key).getSourceImage(), [x, y, w, h] = crop || [0, 0, src.width, src.height];
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h; cv.getContext("2d").drawImage(src, x, y, w, h, 0, 0, w, h);
      return (artCache[id] = cv.toDataURL());
    } catch (e) { return ""; }
  }
  const monArt = (sc, m) => { try { return dataOf(sc, MR.Tex.species(sc, m, "front")); } catch (e) { return ""; } };
  function runnerArt(sc) {   // the player's overworld sprite, facing right, mid-step (row 4, middle frame of the 3x4 sheet)
    try { const key = MR.Tex.ensure(sc, "chars/" + MR.playerSprite()), src = sc.textures.get(key).getSourceImage(), fw = src.width / 3, fh = src.height / 4;
      return dataOf(sc, key, [fw, fh * 3, fw, fh]); } catch (e) { return ""; }
  }
  // a leather forager's satchel with a fly agaric peeking out, 22x20, outlined and shaded
  const SATCHEL = [
    "......rRRRr...........",
    ".....rRWRRRr..........",
    "....rRRRRWRRr.........",
    "....kkkkkkkkk.........",
    ".....ccfcc...oooooo...",
    "......cfc...osssssso..",
    ".oooooooooooosoooooso.",
    "oLLLLLLLLLLLLLLLLLLLLo",
    "oLHHHHHHHHHHHHHHHHHLMo",
    "oLLLLLLLLLLLLLLLLLLLMo",
    "oMMMMMMMMoBBBoMMMMMMMo",
    "oDDDDDDDDoBYBoDDDDDDDo",
    "oMMMMMMMMMoBoMMMMMMMMo",
    "oMLMMMMMMMMMMMMMMMMMDo",
    "oMLMMMMMMMMMMMMMMMMMDo",
    "oMMMMMMMMMMMMMMMMMMMDo",
    "oMMMMMMMMMMMMMMMMMMDDo",
    "oDDDDDDDDDDDDDDDDDDDDo",
    ".oooooooooooooooooooo.",
    "......................",
  ];
  const PAL = { o: "#2e1c10", L: "#c8935a", H: "#e9c48c", M: "#9a6436", D: "#6b4423", s: "#5a3a1c", B: "#7a5a20", Y: "#f0d060",
    r: "#6a1810", R: "#d8392b", W: "#fff6e8", k: "#6a1810", c: "#e8dcc0", f: "#b8ab90" };
  let satchel = null;
  function satchelArt() {
    if (satchel) return satchel;
    const cv = document.createElement("canvas"); cv.width = SATCHEL[0].length; cv.height = SATCHEL.length; const x = cv.getContext("2d");
    SATCHEL.forEach((row, y) => [...row].forEach((ch, i) => { if (PAL[ch]) { x.fillStyle = PAL[ch]; x.fillRect(i, y, 1, 1); } }));
    return (satchel = cv.toDataURL());
  }
  const img = (src, cls = "") => src ? `<img class="px ${cls}" src="${src}" alt="">` : "";
  function cmdButton(i, it, s, sc) {
    const k = it.label === "FIGHT" ? "fight" : it.label === "BAG" ? "bag" : it.label === "TEAM" ? "team" : "run";
    let pic = "";
    if (k === "fight" && s.mon) pic = img(monArt(sc, s.mon), "mon");
    else if (k === "bag") pic = img(satchelArt(), "sat");
    else if (k === "team") pic = `<span class="party n${Math.min(MR.G.party.length, 6)}">${MR.G.party.map((m) => img(monArt(sc, m), m.hp > 0 ? "" : "out")).join("")}</span>`;
    else if (it.label === "RUN") pic = img(runnerArt(sc), "runner");
    else pic = `<span class="arrowBack">◀</span>`;   // BACK (the second mushroom's turn in the double battle)
    return `<button class="bpBtn cmd ${k}" data-i="${i}"><span class="pic">${pic}</span><span class="lb">${esc(it.label)}</span></button>`;
  }
  function render(m) {
    const s = m.spec, items = m.items, cancel = m.cancel;
    let h = "";
    if (s.prompt) h += `<div class="bpWin bpPrompt">${esc(s.prompt)}</div>`;
    if (s.kind === "cmd") {
      body.className = "bpBody cmd";
      const sc = battleScene(), btn = (i) => (items[i] ? cmdButton(i, items[i], s, sc) : "");
      h += `<div class="bpCmd">${btn(0)}<div class="row">${btn(1)}${btn(2)}${btn(3)}</div></div>`;
    } else if (s.kind === "moves") {
      body.className = "bpBody moves";
      h += `<div class="bpMoves">` + items.map((it, i) => {
        const mv = s.moves[i];
        if (!mv) return `<div class="bpBtn move empty"><span class="nm">-</span></div>`;
        const low = mv.pp === 0 ? "out" : mv.pp <= mv.max / 4 ? "low" : "";
        return `<button class="bpBtn move" data-i="${i}" style="--tc:${mv.color}">
          <span class="nm">${esc(mv.name)}</span>
          <span class="ln"><span class="ty">${esc(mv.type)}</span><span class="pp ${low}">PP ${mv.pp}/${mv.max}</span></span>
          <span class="ef" style="--ec:${mv.hintColor}">${esc(mv.hint)}</span></button>`; }).join("") + `</div>`;
      h += `<button class="bpBtn back" data-k="back"><span>BACK</span></button>`;
    } else {   // a plain list: YES / NO, which move to forget, which foe to aim at
      body.className = "bpBody list";
      const pair = items.length === 2 && items.every((it) => it.label.length <= 5);   // YES / NO sit side by side; longer choices stack
      h += `<div class="bpList${pair ? " pair" : ""}">` + items.map((it, i) => `<button class="bpBtn item${it.disabled ? " dis" : ""}" data-i="${i}"><span>${esc(it.label)}</span>${it.right ? `<em>${esc(it.right)}</em>` : ""}</button>`).join("") + `</div>`;
      if (cancel && !pair) h += `<button class="bpBtn back" data-k="back"><span>BACK</span></button>`;   // NO already says it for YES / NO
    }
    body.innerHTML = h; m.shownAt = performance.now();
    cursor(m, m.idx);
  }
  function cursor(m, i) { m.idx = i; if (stack[stack.length - 1] !== m || !shown) return; body.querySelectorAll("[data-i]").forEach((b) => b.classList.toggle("sel", +b.dataset.i === i)); }

  let seq = 0;
  // called by MR.UI.menu when its options carry `panel`. Returns a handle the menu polls every frame.
  function open(spec, items, o = {}) {
    if (!el) return null;
    const m = { id: "m" + ++seq, spec: typeof spec === "string" ? { kind: spec } : spec, items, cancel: o.cancel !== false, idx: o.start || 0, answer: null };
    stack.push(m); lastMode = "";
    return {
      on: () => shown && stack[stack.length - 1] === m,
      take: () => { const a = m.answer; m.answer = null; return a; },
      cursor: (i) => cursor(m, i),
      close: () => { stack = stack.filter((x) => x !== m); lastMode = ""; },
    };
  }
  return { mount, open, wants, get shown() { return shown; } };
})();
