// Unified input: keyboard, gamepad (Xbox/PlayStation/Switch pads), and touch buttons (app build).
// Game code only reads MR.Input.held / pressed / repeat for: up down left right a b start select.
MR.Input = (() => {
  const BTN = ["up", "down", "left", "right", "a", "b", "start", "select"];
  const raw = {};          // keyboard + touch sources, button -> Set of source ids
  const held = {}, prev = {}, pressed = {}, repeatT = {}, latch = {};
  BTN.forEach((b) => { raw[b] = new Set(); held[b] = false; prev[b] = false; pressed[b] = false; repeatT[b] = 0; });

  const KEYMAP = {
    ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right",
    KeyZ: "a", Space: "a", KeyJ: "a", Enter: "start", KeyX: "b", Escape: "b", KeyK: "b", Backspace: "b", ShiftLeft: "b", ShiftRight: "b",
    KeyC: "select", Tab: "select",
  };
  // Enter doubles as A when not on the overworld (handled by scenes via `confirm`)
  if (typeof window !== "undefined") {
    window.addEventListener("keydown", (e) => {
      const b = KEYMAP[e.code]; if (!b) return;
      raw[b].add("k:" + e.code); latch[b] = true; e.preventDefault();
    });
    window.addEventListener("keyup", (e) => { const b = KEYMAP[e.code]; if (b) raw[b].delete("k:" + e.code); });
    window.addEventListener("blur", () => BTN.forEach((b) => raw[b].clear()));
  }

  function padState() {
    const out = {};
    const pads = (navigator.getGamepads && navigator.getGamepads()) || [];
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const B = (i) => p.buttons[i] && p.buttons[i].pressed;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (B(12) || ay < -0.5) out.up = true;
      if (B(13) || ay > 0.5) out.down = true;
      if (B(14) || ax < -0.5) out.left = true;
      if (B(15) || ax > 0.5) out.right = true;
      if (B(0)) out.a = true;            // A (Xbox) / Cross
      if (B(1) || B(2)) out.b = true;    // B / X also cancels-runs (Pokemon style)
      if (B(9) || B(3)) out.start = true; // Menu / Y opens menu
      if (B(8)) out.select = true;       // View
    }
    return out;
  }

  const api = {
    held, pressed, BTN,
    touch(btn, id, on) { if (!raw[btn]) return; if (on) { raw[btn].add("t:" + id); latch[btn] = true; } else raw[btn].delete("t:" + id); },
    poll(now) {
      const pad = padState();
      for (const b of BTN) {
        prev[b] = held[b];
        held[b] = raw[b].size > 0 || !!pad[b] || !!latch[b]; latch[b] = false;
        pressed[b] = held[b] && !prev[b];
        if (pressed[b]) repeatT[b] = now + 320;
      }
      api.now = now;
    },
    // true on first press, then every 90ms while held (menus)
    repeat(b) {
      if (pressed[b]) return true;
      if (held[b] && api.now >= repeatT[b]) { repeatT[b] = api.now + 90; return true; }
      return false;
    },
    clear() { for (const b of BTN) { pressed[b] = false; } },
    // the current held direction (last-pressed wins is overkill; priority order is fine)
    dir() { return held.up ? "up" : held.down ? "down" : held.left ? "left" : held.right ? "right" : null; },
    anyConfirm() { return pressed.a || pressed.start; },
  };
  return api;
})();
