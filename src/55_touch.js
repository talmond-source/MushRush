// Touch controls (APP BUILD ONLY: build.py leaves this file out of the student build).
// Phone upright: the painted MushRush handheld (art/ui/pad) fills the space under the game, with invisible hit zones over its
// D-pad, A, B, SELECT and START. Sideways (widescreen): a wide Micro-style handheld drawn in CSS (index.template.html),
// the game in a glass screen in the middle, D-pad left, A/B right with SELECT and START under them.
MR.Touch = (() => {
  // hit zones on the pad painting (1024x1326, cropped from ChatGPT's 1024x1536), in percent: [left, top, width, height]
  const Z = { dpad: [2.5, 19.6, 44.9, 34.8], a: [73.3, 21.7, 22.5, 17.4], b: [53, 34.8, 22.5, 17.4], select: [29, 63.2, 20, 9.3], start: [47.7, 63.2, 20, 9.3] };
  const LBL = { select: [39, 73.5, "SELECT"], start: [57.7, 73.5, "START"] };
  // red A and B caps drawn over the painted mushroom buttons (centre x, centre y, width; measured on the painting)
  const CAP = { a: [84.4, 29.6, 21.4], b: [64.3, 42.8, 21.4] };
  const pct = ([l, t, w, h]) => `left:${l}%;top:${t}%;width:${w}%;height:${h}%`;
  function mount() {
    if (!MR.BUILD.touch) return;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (!coarse && !/[?&]touch/.test(location.search)) return;
    document.body.classList.add("touch");
    const pad = document.createElement("div"); pad.id = "touchpad";
    const art = MR.ASSETS && MR.ASSETS["ui/pad"];
    pad.innerHTML = `<div id="padArea"><div id="padArt" style="background-image:url(${art})">
        <div class="dz" style="${pct(Z.dpad)}"></div>
        ${["a", "b", "select", "start"].map((k) => `<button data-b="${k}" class="hz ${k}" style="${pct(Z[k])}"></button>`).join("")}
        ${Object.entries(CAP).map(([k, [x, y, w]]) => `<span class="cap ${k}" style="left:${x}%;top:${y}%;width:${w}%">${k.toUpperCase()}</span>`).join("")}
        ${Object.values(LBL).map(([x, y, t]) => `<span class="lbl" style="left:${x}%;top:${y}%">${t}</span>`).join("")}
      </div></div>
      <div id="padMicro">
        <div class="wing l"><div class="dwell"></div><div class="dz"><i class="h"></i><i class="v"></i><div class="knob"></div></div>
          <div class="grill">${"<s></s>".repeat(5)}</div></div>
        <div class="wing r"><div class="ab"><button data-b="b">B</button><button data-b="a">A</button></div>
          <div class="ss"><div><button data-b="select"></button><span>SELECT</span></div><div><button data-b="start"></button><span>START</span></div></div></div>
      </div>`;
    document.body.appendChild(pad);
    // the sideways handheld's faceplate and screen glass sit behind the game; only its buttons are in #touchpad, above it
    const shell = document.createElement("div"); shell.id = "microShell";
    shell.innerHTML = `<div class="face"></div><div class="glass"></div><div class="band"><i></i><b>MUSHRUSH</b><i></i></div><div class="led"></div><div class="word">POWER</div>`;
    document.body.insertBefore(shell, document.body.firstChild);
    // buttons
    pad.querySelectorAll("button[data-b]").forEach((el, i) => {
      const b = el.dataset.b, id = b + i;
      const cap = el.closest("#padArt") && pad.querySelector(".cap." + b);
      const on = (e) => { e.preventDefault(); el.classList.add("on"); if (cap) cap.classList.add("on"); MR.Input.touch(b, id, true); if (b === "a") MR.Input._touchA = true; MR.haptic(); };
      const off = (e) => { e.preventDefault(); el.classList.remove("on"); if (cap) cap.classList.remove("on"); MR.Input.touch(b, id, false); if (b === "a") setTimeout(() => (MR.Input._touchA = false), 50); };
      el.addEventListener("pointerdown", on); ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => el.addEventListener(ev, off));
    });
    // d-pads: slide your thumb between directions
    pad.querySelectorAll(".dz").forEach((dp, i) => {
      let cur = null, pid = null; const id = "dpad" + i;
      const set = (d) => { if (d === cur) return; if (cur) MR.Input.touch(cur, id, false); cur = d; if (d) MR.Input.touch(d, id, true); dp.dataset.d = d || ""; const k = dp.querySelector(".knob"); if (k) k.dataset.d = d || ""; };
      const from = (e) => { const r = dp.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); if (Math.hypot(x / r.width, y / r.height) < 0.1) return null; return Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : (y > 0 ? "down" : "up"); };
      dp.addEventListener("pointerdown", (e) => { e.preventDefault(); pid = e.pointerId; dp.setPointerCapture(pid); set(from(e)); MR.haptic(); });
      dp.addEventListener("pointermove", (e) => { if (e.pointerId === pid) set(from(e)); });
      ["pointerup", "pointercancel"].forEach((ev) => dp.addEventListener(ev, (e) => { if (e.pointerId === pid) { pid = null; set(null); } }));
    });
    document.addEventListener("contextmenu", (e) => e.preventDefault());
    // Phaser sizes the canvas from #game: tell it when the phone turns
    const refit = () => setTimeout(() => { MR.game && MR.game.scale && MR.game.scale.refresh(); fitPad(); }, 60);
    window.addEventListener("orientationchange", refit); window.addEventListener("resize", refit);
    // and whenever #game itself changes size (the sideways layout sizes it from the screen, which Phaser can miss at start-up)
    const gEl = document.getElementById("game");
    if (gEl && window.ResizeObserver) new ResizeObserver(refit).observe(gEl);
    [300, 1500].forEach((ms) => setTimeout(refit, ms));
    fitPad(); const pa = document.getElementById("padArea"); if (pa && window.ResizeObserver) new ResizeObserver(fitPad).observe(pa);
  }
  // Upright: size the painted handheld to the full width of the screen. The painting is taller than most phones have room
  // for, so trim it: first the speaker grille at the bottom, then the top of the band, never the buttons (they sit
  // between SHOW_TOP and SHOW_BOT of its height). Only when even that won't fit (an iPad) is it drawn narrower, centred
  // on the cream faceplate, which then runs on to the screen edges.
  const ART = 1326 / 1024, SHOW_TOP = 0.165, SHOW_BOT = 0.8;
  function fitPad() {
    const area = document.getElementById("padArea"), art = document.getElementById("padArt");
    if (!area || !art || !area.clientHeight) return;
    const W = area.clientWidth, H = area.clientHeight;
    const w = Math.min(W, H / ((SHOW_BOT - SHOW_TOP) * ART)), h = w * ART;
    const top = h <= H ? 0 : -Math.min(SHOW_TOP * h, Math.max(0, SHOW_BOT * h - H));
    Object.assign(art.style, { width: w + "px", height: h + "px", left: (W - w) / 2 + "px", top: top + "px" });
    art.classList.toggle("narrow", w < W - 1);
  }
  return { mount, fitPad };
})();
