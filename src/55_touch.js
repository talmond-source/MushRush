// Touch controls (APP BUILD ONLY: build.py leaves this file out of the student build).
// A GBA-style D-pad + A/B + START/SELECT drawn as HTML over/under the game, shown only on touch devices.
MR.Touch = (() => {
  function mount() {
    if (!MR.BUILD.touch) return;
    const coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (!coarse && !/[?&]touch/.test(location.search)) return;
    document.body.classList.add("touch");
    const pad = document.createElement("div"); pad.id = "touchpad";
    pad.innerHTML = `<div id="dpad"><div class="knob"></div></div>
      <div id="ab"><button data-b="b" class="round">B</button><button data-b="a" class="round">A</button></div>
      <div id="ss"><button data-b="select" class="pill">SELECT</button><button data-b="start" class="pill">START</button></div>`;
    document.body.appendChild(pad);
    // buttons
    pad.querySelectorAll("button[data-b]").forEach((el) => {
      const b = el.dataset.b, on = (e) => { e.preventDefault(); el.classList.add("on"); MR.Input.touch(b, el.dataset.b, true); if (b === "a") MR.Input._touchA = true; if (navigator.vibrate) navigator.vibrate(8); };
      const off = (e) => { e.preventDefault(); el.classList.remove("on"); MR.Input.touch(b, el.dataset.b, false); if (b === "a") setTimeout(() => (MR.Input._touchA = false), 50); };
      el.addEventListener("pointerdown", on); ["pointerup", "pointercancel", "pointerleave"].forEach((ev) => el.addEventListener(ev, off));
    });
    // d-pad: slide your thumb between directions
    const dp = pad.querySelector("#dpad"), knob = dp.querySelector(".knob"); let cur = null, pid = null;
    const set = (d) => { if (d === cur) return; if (cur) MR.Input.touch(cur, "dpad", false); cur = d; if (d) MR.Input.touch(d, "dpad", true); knob.dataset.d = d || ""; };
    const from = (e) => { const r = dp.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); if (Math.hypot(x, y) < r.width * 0.12) return null; return Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : (y > 0 ? "down" : "up"); };
    dp.addEventListener("pointerdown", (e) => { e.preventDefault(); pid = e.pointerId; dp.setPointerCapture(pid); set(from(e)); });
    dp.addEventListener("pointermove", (e) => { if (e.pointerId === pid) set(from(e)); });
    ["pointerup", "pointercancel"].forEach((ev) => dp.addEventListener(ev, (e) => { if (e.pointerId === pid) { pid = null; set(null); } }));
    document.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  return { mount };
})();
