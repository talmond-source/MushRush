// Pixel painter used for placeholder art: crisp 1px shapes, cel shading, inner outlines.
MR.Pix = (() => {
  const hex = (h) => { h = h.replace("#", ""); if (h.length === 3) h = h.split("").map((c) => c + c).join(""); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (c, k) => c.map((v) => MR.clamp(Math.round(k >= 1 ? v + (255 - v) * (k - 1) : v * k), 0, 255)); // k<1 darken, k>1 lighten
  const toHex = (c) => "#" + c.map((v) => v.toString(16).padStart(2, "0")).join("");
  // deterministic noise
  const hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

  class P {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); this.tag = new Int16Array(w * h).fill(-1); }
    set(x, y, c, a = 255, tag = 0) {
      x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      const i = (y * this.w + x) * 4;
      if (a < 255 && this.d[i + 3]) { const t = a / 255; this.d[i] = this.d[i] * (1 - t) + c[0] * t; this.d[i + 1] = this.d[i + 1] * (1 - t) + c[1] * t; this.d[i + 2] = this.d[i + 2] * (1 - t) + c[2] * t; this.d[i + 3] = Math.max(this.d[i + 3], a); }
      else { this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2]; this.d[i + 3] = a; }
      this.tag[y * this.w + x] = tag;
    }
    get(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return null; const i = (y * this.w + x) * 4; return this.d[i + 3] ? [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]] : null; }
    filled(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[(y * this.w + x) * 4 + 3] > 0; }
    // cel-shaded color for a surface normal estimate (nx, ny in -1..1); light from upper-left
    shadeOf(col, nx, ny, x, y, opts = {}) {
      const c = typeof col === "string" ? hex(col) : col;
      let l = -nx * 0.55 - ny * 0.75;
      if (opts.flat) l *= 0.4;
      const dither = (hash(x, y) - 0.5) * 0.12;
      l += dither;
      if (l > 0.55) return mix(c, 1.28);
      if (l > 0.12) return mix(c, 1.1);
      if (l > -0.35) return c;
      if (l > -0.7) return mix(c, 0.8);
      return mix(c, 0.65);
    }
    ellipse(cx, cy, rx, ry, col, o = {}) {
      const c = typeof col === "string" ? hex(col) : col;
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry, r = nx * nx + ny * ny;
        if (r > 1) continue;
        if (o.half === "top" && y + 0.5 > cy) continue;
        if (o.half === "bottom" && y + 0.5 < cy) continue;
        if (o.clip && !o.clip(x, y)) continue;
        const col2 = o.noShade ? c : this.shadeOf(c, nx, o.half === "top" ? ny * 0.8 - 0.1 : ny, x, y, o);
        this.set(x, y, col2, o.alpha || 255, o.tag || 0);
      }
    }
    // tapered column (stems): w1 at top y1, w2 at bottom y2, centered on cx (can lean)
    column(cx, y1, y2, w1, w2, col, o = {}) {
      const c = typeof col === "string" ? hex(col) : col;
      for (let y = Math.floor(y1); y <= Math.ceil(y2); y++) {
        const t = (y - y1) / Math.max(1, y2 - y1), w = w1 + (w2 - w1) * t, x0 = cx + (o.lean || 0) * t - w / 2;
        for (let x = Math.floor(x0); x <= Math.ceil(x0 + w); x++) {
          const nx = ((x + 0.5) - (x0 + w / 2)) / (w / 2 + 0.01);
          if (Math.abs(nx) > 1.05) continue;
          this.set(x, y, o.noShade ? c : this.shadeOf(c, nx, 0, x, y), 255, o.tag || 0);
        }
      }
    }
    poly(pts, col, o = {}) {
      const c = typeof col === "string" ? hex(col) : col;
      const ys = pts.map((p) => p[1]), minY = Math.floor(Math.min(...ys)), maxY = Math.ceil(Math.max(...ys));
      const xs = pts.map((p) => p[0]), cxp = (Math.min(...xs) + Math.max(...xs)) / 2, cyp = (minY + maxY) / 2, hw = (Math.max(...xs) - Math.min(...xs)) / 2 + 0.01, hh = (maxY - minY) / 2 + 0.01;
      for (let y = minY; y <= maxY; y++) {
        const nodes = [];
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const [xi, yi] = pts[i], [xj, yj] = pts[j];
          if ((yi < y + 0.5 && yj >= y + 0.5) || (yj < y + 0.5 && yi >= y + 0.5)) nodes.push(xi + ((y + 0.5 - yi) / (yj - yi)) * (xj - xi));
        }
        nodes.sort((a, b) => a - b);
        for (let k = 0; k < nodes.length; k += 2) for (let x = Math.ceil(nodes[k] - 0.5); x < nodes[k + 1] - 0.5; x++) {
          this.set(x, y, o.noShade ? c : this.shadeOf(c, (x - cxp) / hw, (y - cyp) / hh, x, y), o.alpha || 255, o.tag || 0);
        }
      }
    }
    line(x0, y0, x1, y1, col, o = {}) {
      const c = typeof col === "string" ? hex(col) : col; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; const w = o.w || 1;
        for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) { if (o.only && !this.filled(Math.round(x) + a, Math.round(y) + b)) continue; this.set(Math.round(x) + a, Math.round(y) + b, c, o.alpha || 255); } }
    }
    rect(x, y, w, h, col, a = 255) { const c = typeof col === "string" ? hex(col) : col; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, c, a); }
    // inner outline: edge pixels get a darker version of their own color
    outline(k = 0.42, outerCol = null) {
      const edge = [];
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        if (!this.filled(x, y)) continue;
        if (!this.filled(x - 1, y) || !this.filled(x + 1, y) || !this.filled(x, y - 1) || !this.filled(x, y + 1)) edge.push([x, y]);
      }
      for (const [x, y] of edge) { const c = this.get(x, y); this.set(x, y, outerCol ? hex(outerCol) : mix([c[0], c[1], c[2]], k)); }
    }
    glow(col, radius = 3, alpha = 70) {
      const c = hex(col), src = this.d.slice(); const fill = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h && src[(y * this.w + x) * 4 + 3] > 0;
      for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
        if (fill(x, y)) continue; let near = 99;
        for (let dy = -radius; dy <= radius; dy++) for (let dx = -radius; dx <= radius; dx++) if (fill(x + dx, y + dy)) near = Math.min(near, Math.hypot(dx, dy));
        if (near <= radius) this.set(x, y, c, Math.round(alpha * (1 - near / (radius + 1))));
      }
    }
    // flip / darken helpers return new P
    flipped() { const o = new P(this.w, this.h); for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = this.get(x, y); if (c) o.set(this.w - 1 - x, y, c, c[3]); } return o; }
    scaled(f, offX = 0, offY = 0, w = this.w, h = this.h) { const o = new P(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = this.get(Math.floor((x - offX) / f), Math.floor((y - offY) / f)); if (c) o.set(x, y, c, c[3]); } return o; }
    shrink(n) { // box-filter downscale by integer n, then re-outline
      const w = Math.floor(this.w / n), h = Math.floor(this.h / n), o = new P(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, cnt = 0;
        for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const c = this.get(x * n + i, y * n + j); if (c) { r += c[0]; g += c[1]; b += c[2]; cnt++; } }
        if (cnt * 2 >= n * n * 0.8) o.set(x, y, [r / cnt, g / cnt, b / cnt]);
      }
      o.outline(0.5); return o;
    }
    tint(k) { for (let i = 0; i < this.d.length; i += 4) if (this.d[i + 3]) { this.d[i] *= k; this.d[i + 1] *= k; this.d[i + 2] *= k; } return this; }
    bounds() { let x0 = this.w, y0 = this.h, x1 = -1, y1 = -1; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.filled(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { x0, y0, x1, y1 }; }
    canvas(scale = 1) {
      const cv = document.createElement("canvas"); cv.width = this.w * scale; cv.height = this.h * scale;
      const cx = cv.getContext("2d"), img = cx.createImageData(this.w, this.h); img.data.set(this.d);
      if (scale === 1) { cx.putImageData(img, 0, 0); return cv; }
      const tmp = document.createElement("canvas"); tmp.width = this.w; tmp.height = this.h; tmp.getContext("2d").putImageData(img, 0, 0);
      cx.imageSmoothingEnabled = false; cx.drawImage(tmp, 0, 0, cv.width, cv.height); return cv;
    }
    blit(src, dx, dy) { for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const c = src.get(x, y); if (c) this.set(dx + x, dy + y, c, c[3]); } }
  }
  return { P, hex, mix, toHex, hash };
})();
