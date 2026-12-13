/* The Forest: a dark wood of tall trees and mist where spirits of light wander and the air is full of slow motes. */
(function () {
  "use strict";

  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a === undefined ? 1 : a})`;
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Smooth 1D value noise for hills, sway and drift.
  function noise1(x, seed) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const h = (n) => { const v = Math.sin((n + seed * 131.7) * 127.1) * 43758.5453; return v - Math.floor(v); };
    return mix(h(i), h(i + 1), u) * 2 - 1;
  }

  const params = new URLSearchParams(location.search);

  const canvas = document.getElementById("forest");
  // The wood is drawn with WebGL, a few batched draws on the graphics card a frame. Without a graphics
  // card (or with ?gl=0) it falls back to the 2D canvas, which draws the same picture one shape at a time.
  // ?gl=1 forces WebGL even when it runs in software.
  let gl = null;
  if (params.get("gl") !== "0") {
    // A throwaway canvas first: WebGL that runs in software (no usable graphics card) is slower than the 2D canvas.
    try {
      const probe = document.createElement("canvas").getContext("webgl");
      const info = probe && probe.getExtension("WEBGL_debug_renderer_info");
      const name = probe ? String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER)) : "";
      if (probe && (params.get("gl") === "1" || !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name))) {
        gl = canvas.getContext("webgl", { alpha: false, antialias: true, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "high-performance" });
      }
      const lose = probe && probe.getExtension("WEBGL_lose_context");
      if (lose) lose.loseContext();
    } catch (e) { gl = null; }
  }
  const ctx = gl ? null : canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1, U = 1;

  /* ── light through the day ────────────────────────────────────────── */

  // [hour, sky high, sky low, tree, fog, shaft light, spirit strength]
  // Twilight borrows Koi Valley's sky (astronomical dawn, blue hour, first light, sunset, dusk violet), seen through the deep green wood.
  const KEYS = [
    [0, [6, 12, 28], [22, 40, 64], [5, 12, 18], [38, 70, 92], [150, 190, 230], 1],
    [3.9, [6, 12, 28], [22, 40, 64], [5, 12, 18], [38, 70, 92], [150, 190, 230], 1],
    [4.9, [12, 18, 40], [44, 46, 88], [6, 12, 18], [46, 60, 90], [170, 172, 230], 1],
    [5.5, [26, 38, 74], [86, 100, 136], [7, 13, 18], [54, 70, 92], [196, 190, 226], 0.95],
    [6.1, [44, 54, 72], [150, 118, 112], [8, 15, 14], [58, 70, 62], [255, 200, 170], 0.88],
    [7.1, [24, 44, 36], [76, 100, 72], [8, 17, 12], [48, 72, 56], [255, 222, 176], 0.78],
    [8.5, [22, 48, 36], [60, 96, 68], [8, 18, 12], [44, 74, 54], [240, 236, 180], 0.72],
    [13, [26, 56, 40], [70, 110, 76], [9, 20, 13], [50, 84, 60], [240, 244, 196], 0.68],
    [16.4, [24, 50, 36], [84, 104, 66], [8, 18, 12], [52, 78, 54], [255, 222, 160], 0.72],
    [17.8, [28, 46, 46], [140, 112, 74], [9, 18, 12], [58, 76, 52], [255, 206, 140], 0.78],
    [18.55, [38, 38, 70], [164, 98, 80], [8, 14, 13], [60, 62, 58], [255, 176, 130], 0.86],
    [19.25, [22, 24, 56], [98, 62, 98], [7, 12, 17], [52, 54, 76], [220, 164, 190], 0.9],
    [20.1, [12, 18, 44], [38, 44, 80], [6, 12, 18], [44, 62, 86], [170, 182, 230], 1],
    [21.4, [6, 12, 28], [22, 40, 64], [5, 12, 18], [38, 70, 92], [150, 190, 230], 1],
    [24, [6, 12, 28], [22, 40, 64], [5, 12, 18], [38, 70, 92], [150, 190, 230], 1],
  ];
  function lightAt(h) {
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = smooth(0, 1, (h - a[0]) / (b[0] - a[0]));
    return { skyHi: mixc(a[1], b[1], t), skyLo: mixc(a[2], b[2], t), tree: mixc(a[3], b[3], t), fog: mixc(a[4], b[4], t), shaft: mixc(a[5], b[5], t), spirit: mix(a[6], b[6], t), night: mix(a[6], b[6], t) > 0.9 };
  }
  const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
  const hourParam = parseFloat(params.get("hour"));
  let live = !(hourParam >= 0 && hourParam < 24);
  let hour = live ? nowHour() : hourParam;
  let L = lightAt(hour);

  /* ── the wood: five layers of trees from the far mist to the trunks in front ─ */

  const NL = 5;
  const PAD = 60;
  const GROUND = [0.6, 0.64, 0.69, 0.77, 0.9];
  const HILL = [0.012, 0.016, 0.02, 0.022, 0.03];
  const layers = [];
  const groundY = (i, x) => H * (GROUND[i] + HILL[i] * noise1(x / (W * 0.28) + i * 3.1, i + 7));
  // How far a layer sits into the mist, 1 far .. 0 near.
  const depthOf = (i) => (NL - 1 - i) / (NL - 1);

  function makeLayer(i) {
    const w = W + PAD * 2;
    const base = document.createElement("canvas"), rim = document.createElement("canvas");
    base.width = rim.width = Math.ceil(w * DPR);
    base.height = rim.height = Math.ceil(H * DPR);
    const b = base.getContext("2d"), r = rim.getContext("2d");
    b.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0);
    r.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0);
    b.fillStyle = r.fillStyle = "#fff";
    const R = rng(1000 + i * 77 + Math.round(W / 50));
    const d = depthOf(i);
    // Ground
    b.beginPath();
    b.moveTo(-PAD, H + 2);
    for (let x = -PAD; x <= W + PAD; x += 8) b.lineTo(x, groundY(i, x));
    b.lineTo(W + PAD, H + 2);
    b.closePath();
    b.fill();
    // The ground on its own, for the snow in winter.
    const snow = document.createElement("canvas");
    snow.width = base.width;
    snow.height = base.height;
    const sn = snow.getContext("2d");
    sn.setTransform(DPR, 0, 0, DPR, PAD * DPR, 0);
    sn.fillStyle = "#fff";
    sn.fill(new Path2D(`M${-PAD} ${H + 2}` + Array.from({ length: Math.ceil((W + PAD * 2) / 8) + 1 }, (_, k) => { const x = -PAD + k * 8; return `L${x} ${groundY(i, x)}`; }).join("") + `L${W + PAD} ${H + 2}Z`));
    // Trees
    const count = [16, 11, 7, 5, 2][i];
    const tw = U * [0.012, 0.02, 0.034, 0.056, 0.11][i];
    const trees = [];
    for (let k = 0; k < count; k++) {
      let x;
      if (i === NL - 1) x = [W * 0.03, W * 0.95][k];
      else x = (k + 0.15 + R() * 0.7) / count * (W + PAD) - PAD / 2;
      trees.push({ x, w: tw * (0.7 + R() * 0.6), lean: (R() - 0.5) * 0.06, seed: R() * 100 });
    }
    for (const t of trees) {
      const gy = groundY(i, t.x) + 4;
      const top = -20;
      const steps = 24;
      const left = [], right = [];
      for (let s = 0; s <= steps; s++) {
        const v = s / steps; // 0 at the roots, 1 at the top
        const y = mix(gy, top, v);
        const wob = noise1(v * 3 + t.seed, 3) * t.w * 0.35;
        const cx = t.x + t.lean * (gy - y) + wob;
        const flare = 1 + 1.4 * Math.pow(1 - v, 6);
        const hw = t.w * 0.5 * mix(1, 0.6, v) * flare;
        left.push([cx - hw, y]);
        right.push([cx + hw, y]);
      }
      b.beginPath();
      b.moveTo(left[0][0], left[0][1]);
      for (const p of left) b.lineTo(p[0], p[1]);
      for (let s = right.length - 1; s >= 0; s--) b.lineTo(right[s][0], right[s][1]);
      b.closePath();
      b.fill();
      // Moonlit edge on the left side of the trunk, for roundness.
      r.beginPath();
      r.moveTo(left[0][0], left[0][1]);
      for (const p of left) r.lineTo(p[0], p[1]);
      for (let s = left.length - 1; s >= 0; s--) r.lineTo(mix(left[s][0], right[s][0], 0.22), left[s][1]);
      r.closePath();
      r.fill();
      // A few branches reaching out of the upper trunk.
      const nb = i === NL - 1 ? 0 : 2 + Math.floor(R() * 3);
      for (let k = 0; k < nb; k++) {
        const v = 0.45 + R() * 0.45, s = Math.round(v * steps);
        const side = R() < 0.5 ? -1 : 1;
        const p0 = side < 0 ? left[s] : right[s];
        const len = t.w * (2 + R() * 2.2), ang = -0.6 - R() * 0.6;
        const p1 = [p0[0] + side * Math.cos(ang) * len, p0[1] + Math.sin(ang) * len];
        const bw = t.w * 0.12;
        b.beginPath();
        b.moveTo(p0[0], p0[1] - bw * 1.6);
        b.quadraticCurveTo(mix(p0[0], p1[0], 0.5), mix(p0[1], p1[1], 0.5) + bw, p1[0], p1[1]);
        b.quadraticCurveTo(mix(p0[0], p1[0], 0.5), mix(p0[1], p1[1], 0.5) + bw * 2.5, p0[0], p0[1] + bw * 1.6);
        b.fill();
      }
      // Canopy: soft clumps of leaves high up, thicker on the near trees.
      const nc = 6 + Math.floor(R() * 5);
      for (let k = 0; k < nc; k++) {
        const rr = U * (0.025 + R() * 0.04) * (1 + (1 - d) * 1.2);
        const cy = H * mix(0.1, -0.02, 1 - d) - rr * 0.3 + R() * rr * 0.8;
        const cx = t.x + t.lean * (gy - cy) + (R() - 0.5) * U * 0.16 * (1 + (1 - d));
        b.beginPath();
        b.arc(cx, cy, rr, 0, TAU);
        b.fill();
      }
    }
    // Ferns and grass along the near grounds.
    if (i >= 2) {
      const n = [0, 0, 26, 40, 34][i];
      for (let k = 0; k < n; k++) {
        const x = R() * (W + PAD) - PAD / 2, gy = groundY(i, x) + 2;
        const size = U * [0, 0, 0.03, 0.05, 0.09][i] * (0.6 + R() * 0.7);
        const fronds = 4 + Math.floor(R() * 4);
        for (let f = 0; f < fronds; f++) {
          const a = -Math.PI / 2 + (f / (fronds - 1) - 0.5) * 2.2 + (R() - 0.5) * 0.2;
          const ex = x + Math.cos(a) * size, ey = gy + Math.sin(a) * size * 0.9;
          b.beginPath();
          b.moveTo(x - size * 0.03, gy);
          b.quadraticCurveTo(x + Math.cos(a) * size * 0.4, gy + Math.sin(a) * size * 0.9 - size * 0.2, ex, ey);
          b.quadraticCurveTo(x + Math.cos(a) * size * 0.5, gy + Math.sin(a) * size * 0.6, x + size * 0.03, gy);
          b.fill();
        }
      }
    }
    const tint = document.createElement("canvas");
    tint.width = base.width;
    tint.height = base.height;
    return { base, rim, snow, tint, trees, key: "" };
  }

  // Colour a layer's masks for the current light. Cheap enough to redo while the day is scrubbed.
  function tintLayer(i) {
    const ly = layers[i], d = depthOf(i);
    const col = mixc(L.tree, L.fog, d * 0.78);
    const rimCol = mixc(col, L.shaft, 0.1 + 0.12 * (1 - d) * (L.night ? 0.6 : 1));
    const key = col.map(Math.round).join() + rimCol.map(Math.round).join() + season;
    if (ly.key === key) return;
    ly.key = key;
    const W2 = ly.tint.width, H2 = ly.tint.height;
    const c = ly.tint.getContext("2d");
    c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, W2, H2);
    c.drawImage(ly.base, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = rgba(col);
    c.fillRect(0, 0, W2, H2);
    // Mist settles near the ground of each layer, so the feet of the trees fade.
    c.globalCompositeOperation = "source-atop";
    const g = c.createLinearGradient(0, H2 * (GROUND[i] - 0.2), 0, H2 * (GROUND[i] + 0.02));
    g.addColorStop(0, rgba(L.fog, 0));
    g.addColorStop(1, rgba(L.fog, 0.16 + 0.12 * d));
    c.fillStyle = g;
    c.fillRect(0, 0, W2, H2);
    // The lit edge of each trunk goes on top.
    const tmp = tintLayer.tmp || (tintLayer.tmp = document.createElement("canvas"));
    if (tmp.width !== W2 || tmp.height !== H2) { tmp.width = W2; tmp.height = H2; }
    const r = tmp.getContext("2d");
    r.globalCompositeOperation = "source-over";
    r.clearRect(0, 0, W2, H2);
    r.drawImage(ly.rim, 0, 0);
    r.globalCompositeOperation = "source-in";
    r.fillStyle = rgba(rimCol);
    r.fillRect(0, 0, W2, H2);
    c.globalCompositeOperation = "source-over";
    c.drawImage(tmp, 0, 0);
    if (season === "winter") {
      r.globalCompositeOperation = "source-over";
      r.clearRect(0, 0, W2, H2);
      r.drawImage(ly.snow, 0, 0);
      r.globalCompositeOperation = "source-in";
      r.fillStyle = rgba(mixc(col, L.night ? [150, 170, 200] : [236, 242, 250], 0.55 - d * 0.25));
      r.fillRect(0, 0, W2, H2);
      c.drawImage(tmp, 0, 0);
    }
  }

  /* ── glow sprites ─────────────────────────────────────────────────── */

  const sprites = new Map();
  function glow(col) {
    const key = col.map((v) => Math.round(v / 8)).join();
    let s = sprites.get(key);
    if (s) return s;
    s = document.createElement("canvas");
    s.width = s.height = 64;
    const c = s.getContext("2d"), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, rgba(col, 1));
    g.addColorStop(0.25, rgba(col, 0.45));
    g.addColorStop(0.6, rgba(col, 0.1));
    g.addColorStop(1, rgba(col, 0));
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
    sprites.set(key, s);
    return s;
  }
  function dot(x, y, r, col, a) {
    ctx.globalAlpha = a;
    ctx.drawImage(glow(col), x - r, y - r, r * 2, r * 2);
  }

  /* ── spirits: bodies built from capsules so the light can follow the limbs ─ */

  // A part runs from a to b with radius ra..rb, in body units (ground at y = 0, facing +x).
  const part = (ax, ay, bx, by, ra, rb, k) => ({ ax, ay, bx, by, ra, rb, k: k === undefined ? 1 : k });
  // A fine line of light drawn over the body: markings, feather edges, the line of a back.
  const line = (ax, ay, bx, by, k) => ({ ax, ay, bx, by, ra: 0.012, rb: 0.012, k: k === undefined ? 1 : k, d: 1 });
  const rot = (x, y, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
  function leg(out, hx, hy, ph, len, far, thick) {
    const sw = Math.sin(ph) * 0.32, lift = Math.max(0, Math.cos(ph)) * 0.08;
    const kx = hx + Math.sin(sw) * len * 0.5, ky = hy + Math.cos(sw) * len * 0.5 - lift;
    const fx = kx + Math.sin(sw * 0.4) * len * 0.5, fy = Math.min(0, ky + len * 0.5 - lift * 0.5);
    const k = far ? 0.55 : 1;
    out.push(part(hx, hy, kx, ky, thick, thick * 0.7, k), part(kx, ky, fx, fy, thick * 0.7, thick * 0.45, k));
  }
  const BODY = {
    stag(ph, look, graze) {
      const p = [];
      const bob = Math.sin(ph * 2) * 0.012;
      leg(p, 0.24, -0.66 + bob, ph + Math.PI, 0.66, true, 0.05);
      leg(p, -0.32, -0.68 + bob, ph, 0.68, true, 0.055);
      p.push(part(-0.36, -0.8 + bob, 0.3, -0.84 + bob, 0.19, 0.21));
      leg(p, 0.26, -0.66 + bob, ph, 0.66, false, 0.05);
      leg(p, -0.3, -0.68 + bob, ph + Math.PI, 0.68, false, 0.055);
      p.push(part(-0.52, -0.92 + bob, -0.6, -0.84 + bob, 0.05, 0.03));
      // A pale rump patch.
      p.push(part(-0.5, -0.86 + bob, -0.44, -0.74 + bob, 0.06, 0.05, 0.8));
      // Neck and head turn down together to graze.
      const g = graze * 1.15, nx = 0.3, ny = -0.86 + bob;
      const R = (x, y) => rot(x, y + bob, nx, ny, g);
      let [a, b] = R(0.32, -0.9), [c, d] = R(0.46, -1.24);
      p.push(part(a, b, c, d, 0.12, 0.075));
      const [h1, h2] = R(0.46, -1.27), [s1, s2] = R(0.66 - look * 0.06, -1.2);
      p.push(part(h1, h2, s1, s2, 0.085, 0.045));
      // A ruff of longer hair on the throat, the line of the neck and jaw, and a dark-tipped nose.
      const [r1, r2] = R(0.36, -0.98), [r3, r4] = R(0.48, -1.16);
      p.push(part(r1, r2, r3, r4, 0.07, 0.04, 0.8));
      const [j1, j2] = R(0.47, -1.2), [j3, j4] = R(0.66 - look * 0.06, -1.17);
      p.push(line(j1, j2, j3, j4));
      const [e1, e2] = R(0.45, -1.32), [e3, e4] = R(0.33, -1.44);
      p.push(part(e1, e2, e3, e4, 0.035, 0.012));
      const [f1, f2] = R(0.47, -1.33), [f3, f4] = R(0.42, -1.47);
      p.push(part(f1, f2, f3, f4, 0.03, 0.01, 0.6));
      // Antlers: two beams sweeping up and back, each with a brow tine and tines reaching forward.
      for (const [dx, dy, k] of [[0, 0, 1], [-0.07, 0.02, 0.6]]) {
        const pts = [[0.47, -1.34], [0.41, -1.5], [0.32, -1.65], [0.26, -1.8]].map(([x, y]) => [x + dx, y + dy]);
        for (let q = 0; q < pts.length - 1; q++) {
          const [x0, y0] = R(...pts[q]), [x1, y1] = R(...pts[q + 1]);
          p.push(part(x0, y0, x1, y1, 0.024 - q * 0.004, 0.02 - q * 0.004, k));
        }
        for (const [q, tx, ty] of [[0, 0.6, -1.42], [1, 0.53, -1.6], [2, 0.45, -1.77], [3, 0.34, -1.92], [3, 0.15, -1.9]]) {
          const [x0, y0] = R(...pts[q]), [x1, y1] = R(tx + dx, ty + dy);
          p.push(part(x0, y0, x1, y1, 0.014, 0.007, k));
        }
      }
      const [ex, ey] = R(0.54, -1.27);
      return { parts: p, eyes: [[ex, ey]] };
    },
    doe(ph, look, graze) {
      const s = BODY.stag(ph, look, graze);
      return { parts: s.parts.filter((q) => q.d || q.ra > 0.02 || q.rb > 0.015).map((q) => ({ ...q, ax: q.ax * 0.92, ay: q.ay * 0.92, bx: q.bx * 0.92, by: q.by * 0.92 })), eyes: s.eyes.map(([x, y]) => [x * 0.92, y * 0.92]) };
    },
    fox(ph, look) {
      const p = [];
      const bob = Math.sin(ph * 2) * 0.01;
      leg(p, 0.2, -0.38 + bob, ph + Math.PI, 0.4, true, 0.035);
      leg(p, -0.24, -0.4 + bob, ph, 0.4, true, 0.04);
      p.push(part(-0.3, -0.45 + bob, 0.22, -0.46 + bob, 0.12, 0.13));
      leg(p, 0.22, -0.38 + bob, ph, 0.4, false, 0.035);
      leg(p, -0.22, -0.4 + bob, ph + Math.PI, 0.4, false, 0.04);
      const sw = Math.sin(ph) * 0.04;
      p.push(part(-0.34, -0.48 + bob, -0.62, -0.52 + sw, 0.07, 0.12), part(-0.62, -0.52 + sw, -0.86, -0.42 + sw, 0.12, 0.03));
      p.push(part(0.28, -0.5 + bob, 0.4, -0.62 + bob, 0.08, 0.09));
      p.push(part(0.4, -0.62 + bob, 0.6 - look * 0.04, -0.57 + bob, 0.08, 0.022));
      p.push(part(0.36, -0.68 + bob, 0.33, -0.84 + bob, 0.04, 0.006), part(0.44, -0.68 + bob, 0.46, -0.83 + bob, 0.04, 0.006, 0.7));
      return { parts: p, eyes: [[0.48, -0.65 + bob]] };
    },
    // A hop in four beats: crouch, push off with the long hind feet, reach forward in the air, land on the front paws.
    rabbit(ph) {
      const u = (((ph / TAU) % 1) + 1) % 1;
      let y = 0, tilt = 0, back = 0, front = 0, squash = 0;
      if (u < 0.15) squash = Math.sin((u / 0.15) * Math.PI) * 0.6;
      else if (u < 0.6) {
        const a = (u - 0.15) / 0.45;
        y = 4 * a * (1 - a) * 0.2;
        back = 1 - smooth(0.2, 0.8, a);
        front = smooth(0.35, 0.9, a);
        tilt = mix(-0.32, 0.26, smooth(0, 1, a));
      } else if (u < 0.78) {
        const a = (u - 0.6) / 0.18;
        front = 1 - smooth(0.2, 1, a);
        tilt = mix(0.26, 0, smooth(0, 1, a));
        squash = Math.sin(a * Math.PI) * 0.4;
      }
      const cx = -0.04, cy = -0.22;
      const T = (x, z) => { const [rx, ry] = rot(x, z + squash * 0.03 * (z < -0.1 ? 1 : 0), cx, cy, tilt); return [rx, ry - y]; };
      const pp = (ax, ay, bx, by, ra, rb, k) => { const [x0, y0] = T(ax, ay), [x1, y1] = T(bx, by); return part(x0, y0, x1, y1, ra, rb, k); };
      const ln = (ax, ay, bx, by, k) => { const [x0, y0] = T(ax, ay), [x1, y1] = T(bx, by); return line(x0, y0, x1, y1, k); };
      const p = [];
      const ear = back * 0.1 + y * 0.3;
      // far legs first, dimmer
      p.push(pp(0.1, -0.18, mix(0.12, 0.26, front), mix(-0.02, -0.1, front), 0.028, 0.022, 0.55));
      p.push(pp(-0.16, -0.18, mix(-0.07, -0.3, back), mix(-0.06, -0.08, back), 0.085, 0.05, 0.55));
      p.push(pp(-0.16, -0.2, 0.08, -0.27, 0.16, 0.12));
      p.push(pp(0.17, -0.37, 0.27, -0.35, 0.1, 0.06));
      p.push(pp(0.27, -0.35, 0.29, -0.34, 0.02, 0.02, 0.9));
      p.push(pp(0.14, -0.45, 0.06 - ear, -0.78 + ear * 0.3, 0.04, 0.024, 0.7), pp(0.19, -0.45, 0.15 - ear, -0.8 + ear * 0.3, 0.045, 0.026));
      p.push(ln(0.175, -0.5, 0.155 - ear, -0.74 + ear * 0.3, 0.8));
      // near legs: the long hind foot pushes back on take-off, the front paws reach for the ground on landing
      const hx = mix(-0.06, -0.3, back), hy = mix(-0.05, -0.1, back);
      p.push(pp(-0.13, -0.2, hx, hy, 0.09, 0.05));
      p.push(pp(hx, hy, hx + mix(0.15, -0.12, back), mix(-0.01, -0.05, back), 0.035, 0.025));
      p.push(pp(0.12, -0.18, mix(0.14, 0.3, front), mix(-0.02, -0.1, front), 0.03, 0.024));
      p.push(pp(-0.32, -0.26, -0.34, -0.28, 0.06, 0.05));
      return { parts: p, eyes: [T(0.21, -0.4)] };
    },
    owl(ph, look) {
      const p = [], lx = look * 0.035;
      // folded wings with their feather edges, an egg-shaped body with a speckled chest, then the round head
      p.push(part(-0.16, -0.48, -0.15, -0.1, 0.075, 0.045, 0.75), part(0.16, -0.48, 0.15, -0.1, 0.075, 0.045, 0.75));
      p.push(part(0, -0.2, 0, -0.24, 0.19, 0.19));
      p.push(part(0, -0.34, 0, -0.46, 0.16, 0.14));
      for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) p.push(line(sx * 0.21, -0.42 + k * 0.11, sx * 0.15, -0.36 + k * 0.11, 0.45));
      for (let k = 0; k < 3; k++) for (const ox of [-0.06, 0.06]) { const yy = -0.38 + k * 0.08 + (ox > 0 ? 0.04 : 0); p.push(line(ox - 0.025, yy - 0.015, ox, yy, 0.45), line(ox, yy, ox + 0.025, yy - 0.015, 0.45)); }
      p.push(part(0.02, -0.08, 0.02, 0.06, 0.035, 0.02, 0.7));
      p.push(part(lx, -0.62, lx, -0.64, 0.16, 0.16));
      // the V of the facial disc, a small beak and the ear tufts
      p.push(line(-0.13 + lx, -0.73, lx, -0.61, 0.4), line(lx, -0.61, 0.13 + lx, -0.73, 0.4));
      p.push(part(lx, -0.6, lx, -0.55, 0.018, 0.006));
      for (const sx of [-1, 1]) p.push(part(sx * 0.09 + lx, -0.74, sx * 0.14 + lx, -0.85, 0.035, 0.006));
      p.push(part(-0.05, -0.02, 0.05, -0.02, 0.025, 0.025, 0.75));
      return { parts: p, eyes: [[-0.065 + lx, -0.64], [0.065 + lx, -0.64]] };
    },
  };

  // Each spirit glows in a family of colours, mixed through its body.
  const SPIRIT_COLS = {
    stag: [[170, 236, 255], [120, 190, 255], [196, 160, 255], [120, 255, 214], [255, 255, 255], [255, 210, 240]],
    doe: [[255, 200, 230], [214, 196, 255], [255, 226, 200], [255, 255, 255]],
    fox: [[255, 196, 120], [255, 160, 100], [255, 226, 160], [255, 140, 150]],
    rabbit: [[180, 255, 214], [255, 210, 236], [220, 220, 255], [255, 255, 255]],
    owl: [[190, 176, 255], [160, 206, 255], [255, 200, 250], [230, 226, 255]],
  };
  const NAMES = { stag: "Stag spirit", doe: "Doe spirit", fox: "Fox spirit", rabbit: "Rabbit spirit", owl: "Owl spirit" };

  const spirits = [];
  function placeSpirits() {
    spirits.length = 0;
    const phone = W < 700;
    const add = (kind, layer, x, size, speed, dir) => spirits.push({ kind, layer, x, size, speed, dir, ph: Math.random() * TAU, state: "walk", timer: 4 + Math.random() * 8, look: 0, graze: 0, stir: 0, particles: null, perch: null });
    add("stag", 3, W * (phone ? 0.42 : 0.38), 1, 0.06, 1);
    add("doe", 2, W * 0.7, 0.62, 0.05, -1);
    add("fox", 3, W * 0.78, 0.7, 0.09, -1);
    add("rabbit", 3, W * 0.2, 0.42, 0.05, 1);
    if (!phone) add("rabbit", 2, W * 0.12, 0.3, 0.04, 1);
    // The owl sits on a short branch off a trunk on the left of the clearing.
    const ly = layers[3], tree = ly.trees.reduce((a, b) => (Math.abs(b.x - W * 0.3) < Math.abs(a.x - W * 0.3) ? b : a));
    const perch = H * 0.4;
    spirits.push({ kind: "owl", layer: 3, x: tree.x + tree.lean * (groundY(3, tree.x) - perch) + tree.w * 1.6, size: 0.5, speed: 0, dir: -1, ph: 0, state: "perch", timer: 5, look: 0, graze: 0, stir: 0, particles: null, perch, tree });
  }
  const unitOf = (s) => Math.min(H * 0.2, W * (H > W * 1.3 ? 0.34 : 0.24)) * s.size * (s.layer === 2 ? 0.75 : 1);
  function spiritY(s) { return s.perch !== null ? s.perch : groundY(s.layer, s.x) + unitOf(s) * 0.02; }

  function stepSpirit(s, dt) {
    s.timer -= dt;
    if (s.kind === "owl") {
      if (s.timer < 0) { s.timer = 3 + Math.random() * 6; s.lookTo = Math.round(Math.random() * 2 - 1); }
      s.look += ((s.lookTo || 0) - s.look) * Math.min(1, dt * 2);
      return;
    }
    const u = unitOf(s);
    if (s.state === "walk") {
      const air = s.kind === "rabbit" ? ((((s.ph / TAU) % 1) + 1) % 1 > 0.15 && (((s.ph / TAU) % 1) + 1) % 1 < 0.7 ? 2.4 : 0) : 1;
      s.x += s.dir * s.speed * u * dt * 2.2 * air;
      s.ph += dt * (s.kind === "rabbit" ? 4.2 : 2.4);
      if (W < 700) {
        // On a narrow phone screen the spirits wander off the edge and come back a while later.
        if ((s.x < -u * 1.2 && s.dir < 0) || (s.x > W + u * 1.2 && s.dir > 0)) { s.state = "away"; s.timer = 5 + Math.random() * 9; }
      } else {
        if (s.x < W * 0.06 && s.dir < 0) s.dir = 1;
        if (s.x > W * 0.94 && s.dir > 0) s.dir = -1;
      }
      // Spirits on the same ground give each other room instead of walking through one another.
      for (const o of spirits) {
        if (o === s || o.layer !== s.layer || o.perch !== null || o.state === "away") continue;
        const gap = (o.x - s.x) * s.dir;
        if (gap > 0 && gap < (u + unitOf(o)) * 0.75) { s.dir *= -1; break; }
      }
      if (s.timer < 0) { s.state = "rest"; s.timer = 3 + Math.random() * 5; s.grazes = s.kind !== "rabbit" && Math.random() < 0.6; }
    } else if (s.state === "away") {
      // Back in from either side, walking toward the middle.
      if (s.timer < 0) { s.dir = Math.random() < 0.5 ? 1 : -1; s.x = s.dir > 0 ? -u * 1.1 : W + u * 1.1; s.state = "walk"; s.timer = 8 + Math.random() * 10; }
      return;
    } else {
      // A rabbit finishes the hop it is in and sits until it moves on.
      if (s.kind === "rabbit" && ((((s.ph / TAU) % 1) + 1) % 1) < 0.85) s.ph += dt * 4.2;
      if (s.timer < 0) { s.state = "walk"; s.timer = 6 + Math.random() * 10; if (Math.random() < 0.35) s.dir *= -1; }
    }
    const wantGraze = s.state === "rest" && s.grazes ? 1 : 0;
    s.graze += (wantGraze - s.graze) * Math.min(1, dt * 1.2);
    s.stir = Math.max(0, s.stir - dt * 0.5);
  }

  // Screen-space capsules for a spirit this frame.
  function shapeOf(s) {
    const f = BODY[s.kind](s.ph, s.look, s.graze);
    const u = unitOf(s), X = s.x, Y = spiritY(s), dir = s.dir;
    const P = (x, y) => [X + dir * x * u, Y + y * u];
    return {
      u,
      parts: f.parts.map((q) => { const [ax, ay] = P(q.ax, q.ay), [bx, by] = P(q.bx, q.by); return { ax, ay, bx, by, ra: q.ra * u, rb: q.rb * u, k: q.k }; }),
      eyes: f.eyes.map(([x, y]) => P(x, y)),
    };
  }
  function capsulePath(c, q, grow) {
    const dx = q.bx - q.ax, dy = q.by - q.ay, len = Math.hypot(dx, dy) || 1e-6;
    const nx = -dy / len, ny = dx / len, ra = q.ra + grow, rb = q.rb + grow;
    const a = Math.atan2(dy, dx);
    c.moveTo(q.ax + nx * ra, q.ay + ny * ra);
    c.arc(q.ax, q.ay, ra, a + Math.PI / 2, a + Math.PI * 1.5);
    c.lineTo(q.bx - nx * rb, q.by - ny * rb);
    c.arc(q.bx, q.by, rb, a - Math.PI / 2, a + Math.PI / 2);
    c.closePath();
  }

  // Each spirit is a cloud of motes pinned to its limbs, which scatter at a touch and drift home.
  function drawSpiritParticles(s, sh, t, dt) {
    const cols = SPIRIT_COLS[s.kind], str = L.spirit;
    if (!s.particles) {
      s.particles = [];
      const f = BODY[s.kind](0, 0, 0), dens = W < 700 ? 900 : 1500;
      for (let pi = 0; pi < f.parts.length; pi++) {
        const q = f.parts[pi], len = Math.hypot(q.bx - q.ax, q.by - q.ay), area = len * (q.ra + q.rb) + q.ra * q.ra * 3;
        // Lines get a row of points along them; bodies a cloud filling them.
        const n = q.d ? Math.max(3, Math.round(len * dens * 0.045)) : Math.max(3, Math.round(area * dens));
        for (let k = 0; k < n; k++) {
          const col = mixc(cols[(Math.random() * cols.length) | 0], [255, 255, 255], q.d ? 0.35 : 0.05);
          const a = Math.random() * TAU, rho = q.d ? Math.random() * 0.3 : (Math.random() + Math.random()) * 0.55;
          s.particles.push({ pi, v: q.d ? (k + Math.random()) / n : Math.random(), s: Math.cos(a) * rho, e: Math.sin(a) * rho, ox: 0, oy: 0, vx: 0, vy: 0, tw: Math.random() * TAU, sz: q.d ? 0.5 + Math.random() * 0.3 : 0.6 + Math.random(), col, d: q.d });
        }
      }
    }
    const blend = L.night ? "lighter" : "screen";
    const r0 = Math.max(1.6, sh.u * 0.02);
    for (const p of s.particles) {
      const q = sh.parts[p.pi];
      if (!q) continue;
      const dx = q.bx - q.ax, dy = q.by - q.ay, len = Math.hypot(dx, dy) || 1;
      // A point inside the capsule: along the bone, then out to the side and along it by up to the radius,
      // so round ends (a head, a rump) fill as discs rather than flat bars.
      const rr = p.d ? Math.max(q.ra, sh.u * 0.008) : mix(q.ra, q.rb, p.v), ux = dx / len, uy = dy / len;
      const x0 = q.ax + dx * p.v + (-uy * p.s + ux * p.e) * rr, y0 = q.ay + dy * p.v + (ux * p.s + uy * p.e) * rr;
      p.vx += -p.ox * 2 * dt - p.vx * 1.6 * dt;
      p.vy += -p.oy * 2 * dt - p.vy * 1.6 * dt - 4 * dt;
      p.ox += p.vx * dt;
      p.oy += p.vy * dt;
      const tw = 0.55 + 0.45 * Math.sin(t * 0.002 + p.tw);
      D.glow(x0 + p.ox, y0 + p.oy, r0 * p.sz, p.col, (p.d ? 0.5 : 0.55) * tw * q.k * str, blend);
    }
    for (const [x, y] of sh.eyes) D.glow(x, y, sh.u * (s.kind === "owl" ? 0.04 : 0.035), s.kind === "owl" ? [255, 214, 130] : [255, 255, 255], 0.8 * str, blend);
  }
  function scatter(s, x, y) {
    if (!s.particles) return;
    for (const p of s.particles) {
      const a = Math.random() * TAU, v = 30 + Math.random() * 80;
      p.vx += Math.cos(a) * v;
      p.vy += Math.sin(a) * v - 20;
    }
  }

  /* ── motes, flowers, mushrooms, mist ──────────────────────────────── */

  const motes = [];
  // The specks of light come in several colours after dark.
  const MOTE_COLS = [[210, 255, 200], [170, 226, 255], [255, 200, 236], [255, 230, 160], [206, 186, 255]];
  const MOTE_SUMMER = [[236, 255, 150], [210, 255, 180], [255, 236, 150], [170, 255, 220]];
  const MOTE_WINTER = [[210, 228, 255], [190, 210, 255], [230, 214, 255], [200, 240, 255]];
  function placeMotes() {
    motes.length = 0;
    const n = (W < 700 ? 46 : 80) * (season === "summer" ? 1.5 : 1);
    for (let k = 0; k < n; k++) motes.push({ x: Math.random() * W, y: H * (0.2 + Math.random() * 0.7), z: 0.4 + Math.random() * 0.6, ph: Math.random() * TAU, vx: 0, vy: 0, seed: Math.random() * 50, c: (Math.random() * 20) | 0 });
  }
  const flowers = [];
  const mushrooms = [];
  function placeMushrooms() {
    mushrooms.length = 0;
    const R = rng(91);
    for (let k = 0; k < (W < 700 ? 9 : 16); k++) {
      const layer = R() < 0.5 ? 3 : 2, x = R() * W;
      const col = [[120, 255, 210], [170, 190, 255], [255, 170, 230], [255, 214, 130]][(R() * 4) | 0];
      const n = 1 + ((R() * 3) | 0);
      for (let c = 0; c < n; c++) mushrooms.push({ layer, x: x + (c - (n - 1) / 2) * U * 0.012 * (0.8 + R() * 0.4), s: U * (layer === 3 ? 0.013 : 0.009) * (c === 0 ? 1 : 0.55 + R() * 0.3), ph: R() * TAU, col });
    }
  }
  const mists = [];
  function placeMist() {
    mists.length = 0;
    const R = rng(5);
    for (let k = 0; k < 14; k++) mists.push({ layer: k % 4, x: R() * W, w: W * (0.3 + R() * 0.4), h: H * (0.05 + R() * 0.05), v: (R() - 0.5) * 6 });
  }

  function bloom(x, y) {
    // Find the nearest ground line under the tap and grow a small tight cluster of flowers of light there.
    // A tap above the farthest ground is in the air, so it only stirs the motes.
    let layer = 3;
    const inAir = y < groundY(1, x) - H * 0.02;
    for (let i = 1; i < NL - 1; i++) if (y < groundY(i, x) + H * 0.04) { layer = i; break; }
    const n = inAir ? 0 : 7;
    for (let k = 0; k < n; k++) {
      const fx = x + (k - (n - 1) / 2) * U * 0.011 * (0.7 + Math.random() * 0.6);
      flowers.push({ x: fx, layer, born: performance.now() + k * 90, h: U * (0.04 + Math.random() * 0.04) * (layer === 3 ? 1 : 0.7), col: [[255, 214, 230], [200, 240, 255], [255, 236, 170]][k % 3], petals: 5 + (k % 2) });
    }
    for (const m of motes) {
      const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy);
      if (d < U * 0.3) { m.vx += (dx / (d || 1)) * 40; m.vy += (dy / (d || 1)) * 40; }
    }
  }

  function drawFlowers(layer, t) {
    for (const f of flowers) {
      if (f.layer !== layer) continue;
      const age = (t - f.born) / 1000;
      if (age < 0) continue;
      const grow = smooth(0, 1.6, age), fade = 1 - smooth(6, 9, age);
      const gy = groundY(layer, f.x) + 2, top = gy - f.h * grow;
      D.stem(f.x, gy, f.x + f.h * 0.15, mix(gy, top, 0.5), f.x, top, mixc(f.col, [140, 255, 200], 0.5), 0.5 * fade);
      const open = smooth(1, 2.4, age), pr = f.h * 0.22 * open;
      for (let k = 0; k < f.petals; k++) {
        const a = (k / f.petals) * TAU + age * 0.1;
        D.glow(f.x + Math.cos(a) * pr, top + Math.sin(a) * pr * 0.7, Math.max(2, f.h * 0.15), f.col, 0.8 * fade, "over");
      }
      D.glow(f.x, top, Math.max(2, f.h * 0.22 * open), [255, 250, 230], 0.8 * fade, "over");
    }
  }

  /* ── season extras ────────────────────────────────────────────────── */

  const SEASONS = ["spring", "summer", "autumn", "winter"];
  // Seasons follow the visitor's date the same way Koi Valley does (southern-hemisphere time zones are flipped).
  function seasonFromDate(d) {
    let m = d.getMonth();
    try { if (/^(Australia|Pacific\/Auckland|America\/(Argentina|Santiago|Sao_Paulo|Montevideo)|Africa\/Johannesburg)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) m = (m + 6) % 12; } catch (e) {}
    return ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
  }
  let season = SEASONS.includes(params.get("season")) ? params.get("season") : seasonFromDate(new Date());
  const fall = [];
  function placeFall() {
    fall.length = 0;
    const n = season === "summer" ? 0 : W < 700 ? 18 : 30;
    for (let k = 0; k < n; k++) fall.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * TAU, v: 8 + Math.random() * 14, s: 0.6 + Math.random() * 0.8 });
  }

  /* ── drawing: the same picture on WebGL or on the 2D canvas ──────── */

  const OPS = { over: "source-over", lighter: "lighter", screen: "screen" };

  // The 2D canvas, one shape at a time (the original renderer, kept for devices without WebGL).
  function canvas2D() {
    return {
      begin() {
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
      },
      sky(hi, lo, fog) {
        const g = ctx.createLinearGradient(0, 0, 0, H);
        g.addColorStop(0, rgba(hi));
        g.addColorStop(0.62, rgba(lo));
        g.addColorStop(1, rgba(fog));
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      },
      layer(i, off) {
        tintLayer(i);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.drawImage(layers[i].tint, off, 0, W + PAD * 2, H);
      },
      glow(x, y, r, col, a, blend) {
        ctx.globalCompositeOperation = OPS[blend];
        dot(x, y, r, col, a);
      },
      mist(x, y, w, h, col, a) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(w / h, 1);
        const mg = ctx.createRadialGradient(0, 0, 0, 0, 0, h);
        mg.addColorStop(0, rgba(col, a));
        mg.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = mg;
        ctx.fillRect(-h, -h, h * 2, h * 2);
        ctx.restore();
      },
      shaft(x0, w, a, col) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 1;
        const sg = ctx.createLinearGradient(0, 0, 0, H * 0.85);
        sg.addColorStop(0, rgba(col, a));
        sg.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(x0, 0);
        ctx.lineTo(x0 + w, 0);
        ctx.lineTo(x0 - W * 0.12 + w * 2.4, H * 0.85);
        ctx.lineTo(x0 - W * 0.12, H * 0.85);
        ctx.closePath();
        ctx.fill();
      },
      rect(x, y, w, h, col) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = rgba(col);
        ctx.fillRect(x, y, w, h);
      },
      cap(x, y, rx, ry, col) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = rgba(col);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, Math.PI, TAU);
        ctx.fill();
      },
      stem(x0, y0, cx, cy, x1, y1, col, a) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.strokeStyle = rgba(col, a);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx, cy, x1, y1);
        ctx.stroke();
      },
      perch(x0, y, sx, u, col) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = rgba(col);
        ctx.beginPath();
        ctx.moveTo(x0, y - u * 0.06);
        ctx.quadraticCurveTo(sx, y - u * 0.02, sx + u * 0.45, y - u * 0.05);
        ctx.lineTo(sx + u * 0.45, y - u * 0.02);
        ctx.quadraticCurveTo(sx, y + u * 0.05, x0, y + u * 0.08);
        ctx.fill();
      },
      disc(x, y, r, col, a) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = a;
        ctx.fillStyle = rgba(col);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, TAU);
        ctx.fill();
      },
      leaf(x, y, rot, sx, s, col, a) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = a;
        ctx.fillStyle = rgba(col);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.scale(sx, 1);
        ctx.beginPath();
        for (let k = 0; k < 10; k++) { const an = (k / 10) * TAU, r = k % 2 ? s * 0.45 : s; ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
        ctx.fill();
        ctx.restore();
      },
      end() { ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; },
      setLayers() {},
    };
  }

  // WebGL: every glow, mote, mist bank and leaf of a frame goes into one vertex buffer and is drawn
  // in a handful of batches (a new batch only where the blend changes); the tree layers are masks
  // uploaded once and coloured for the time of day on the graphics card.
  function canvasGL() {
    const hp = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? "highp" : "mediump";
    function program(vs, fs) {
      const pr = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, "precision " + hp + " float;\n" + fs]]) {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        gl.attachShader(pr, sh);
      }
      ["p", "uv", "c", "m"].forEach((name, k) => gl.bindAttribLocation(pr, k, name));
      gl.linkProgram(pr);
      const u = {};
      const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
      for (let k = 0; k < n; k++) { const name = gl.getActiveUniform(pr, k).name; u[name] = gl.getUniformLocation(pr, name); }
      return { pr, u };
    }
    const VS = `attribute vec2 p; attribute vec2 uv; attribute vec4 c; attribute vec2 m;
      uniform vec2 view; varying vec2 vUv; varying vec4 vC; varying vec2 vM;
      void main() { gl_Position = vec4(p.x / view.x * 2.0 - 1.0, 1.0 - p.y / view.y * 2.0, 0.0, 1.0); vUv = uv; vC = c; vM = m; }`;
    // Shapes: m.x picks the look. 0 solid, 1 glow (the sprite's gradient stops), 2 round dot with a soft
    // edge m.y pixels wide, 3 mist (fading straight out from the middle).
    const shapes = program(VS, `varying vec2 vUv; varying vec4 vC; varying vec2 vM;
      void main() {
        float d = length(vUv), a = vC.a;
        if (vM.x > 0.5 && vM.x < 1.5) a *= d < 0.25 ? mix(1.0, 0.45, d / 0.25) : d < 0.6 ? mix(0.45, 0.1, (d - 0.25) / 0.35) : mix(0.1, 0.0, clamp((d - 0.6) / 0.4, 0.0, 1.0));
        else if (vM.x > 1.5 && vM.x < 2.5) a *= clamp((1.0 - d) * vM.y + 0.5, 0.0, 1.0);
        else if (vM.x > 2.5) a *= max(0.0, 1.0 - d);
        gl_FragColor = vec4(vC.rgb * a, a);
      }`);
    // A tree layer: red is the trees and ground, green the lit edge of the trunks, blue the ground for snow.
    const layerP = program(VS, `uniform sampler2D tex; uniform vec3 col, fog, rim, snow; uniform float fogA, g0, g1, winter;
      varying vec2 vUv;
      void main() {
        vec3 k = texture2D(tex, vUv).rgb;
        float ga = clamp((vUv.y - g0) / (g1 - g0), 0.0, 1.0) * fogA;
        vec4 o = vec4(mix(col, fog, ga) * k.r, k.r);
        o = vec4(rim * k.g, k.g) + o * (1.0 - k.g);
        if (winter > 0.5) o = vec4(snow * k.b, k.b) + o * (1.0 - k.b);
        gl_FragColor = o;
      }`);
    // Sky: three stops like the 2D gradient, with a whisper of noise so the dark blues don't band.
    const skyP = program(VS, `uniform vec3 hi, lo, fog; varying vec2 vUv;
      void main() {
        float t = vUv.y;
        vec3 c = t < 0.62 ? mix(hi, lo, t / 0.62) : mix(lo, fog, (t - 0.62) / 0.38);
        float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        gl_FragColor = vec4(c + (n - 0.5) / 255.0, 1.0);
      }`);

    const MAXQ = 16000, FL = 10;
    const data = new Float32Array(MAXQ * 4 * FL);
    const idx = new Uint16Array(MAXQ * 6);
    for (let q = 0; q < MAXQ; q++) idx.set([q * 4, q * 4 + 1, q * 4 + 2, q * 4, q * 4 + 2, q * 4 + 3], q * 6);
    const vbuf = gl.createBuffer(), ibuf = gl.createBuffer(), qbuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
    const quad = new Float32Array(16);
    let nq = 0, blend = "over", tex = [];
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);

    function setBlend(b) {
      if (b === "lighter") gl.blendFunc(gl.ONE, gl.ONE);
      else if (b === "screen") gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    function use(P, buf, stride, n) {
      gl.useProgram(P.pr);
      gl.uniform2f(P.u.view, W, H);
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const sizes = [2, 2, 4, 2];
      let off = 0;
      for (let k = 0; k < 4; k++) {
        if (k < n) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, sizes[k], gl.FLOAT, false, stride, off); off += sizes[k] * 4; }
        else gl.disableVertexAttribArray(k);
      }
    }
    function flush() {
      if (!nq) return;
      use(shapes, vbuf, FL * 4, 4);
      setBlend(blend);
      gl.bufferData(gl.ARRAY_BUFFER, data.subarray(0, nq * 4 * FL), gl.STREAM_DRAW);
      gl.drawElements(gl.TRIANGLES, nq * 6, gl.UNSIGNED_SHORT, 0);
      nq = 0;
    }
    function want(b) {
      if (b !== blend) { flush(); blend = b; }
      if (nq >= MAXQ) flush();
    }
    // One corner: position, shape coordinates, colour (0..255) and alpha, look.
    function v(o, x, y, u, w, col, a, mode, edge) {
      data[o] = x; data[o + 1] = y; data[o + 2] = u; data[o + 3] = w;
      data[o + 4] = col[0] / 255; data[o + 5] = col[1] / 255; data[o + 6] = col[2] / 255; data[o + 7] = a;
      data[o + 8] = mode; data[o + 9] = edge;
    }
    // Four corners in order round the shape; alphas per corner (a0..a3) so gradients can ride along.
    function q4(x0, y0, x1, y1, x2, y2, x3, y3, col, a0, a1, a2, a3, mode, edge, blendMode) {
      want(blendMode);
      const o = nq * 4 * FL;
      v(o, x0, y0, -1, -1, col, a0, mode, edge);
      v(o + FL, x1, y1, 1, -1, col, a1, mode, edge);
      v(o + FL * 2, x2, y2, 1, 1, col, a2, mode, edge);
      v(o + FL * 3, x3, y3, -1, 1, col, a3, mode, edge);
      nq++;
    }
    function box(x, y, rx, ry, col, a, mode, edge, b) { q4(x - rx, y - ry, x + rx, y - ry, x + rx, y + ry, x - rx, y + ry, col, a, a, a, a, mode, edge, b); }
    function fullQuad(P, x0, x1) {
      quad.set([x0, 0, 0, 0, x1, 0, 1, 0, x1, H, 1, 1, x0, H, 0, 1]);
      use(P, qbuf, 16, 2);
      gl.bufferData(gl.ARRAY_BUFFER, quad, gl.STREAM_DRAW);
    }
    // Triangles between two lines of points (a curved branch, a flower stem).
    function strip(top, bot, col, a) {
      for (let k = 0; k + 1 < top.length; k++) q4(top[k][0], top[k][1], top[k + 1][0], top[k + 1][1], bot[k + 1][0], bot[k + 1][1], bot[k][0], bot[k][1], col, a, a, a, a, 0, 0, "over");
    }
    const qc = (x0, y0, cx, cy, x1, y1, t) => [mix(mix(x0, cx, t), mix(cx, x1, t), t), mix(mix(y0, cy, t), mix(cy, y1, t), t)];
    const unit = (c) => [c[0] / 255, c[1] / 255, c[2] / 255];
    const quadIdx = (P) => { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); };

    return {
      begin() {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
        nq = 0;
      },
      sky(hi, lo, fog) {
        flush();
        fullQuad(skyP, 0, W);
        gl.uniform3fv(skyP.u.hi, unit(hi));
        gl.uniform3fv(skyP.u.lo, unit(lo));
        gl.uniform3fv(skyP.u.fog, unit(fog));
        gl.disable(gl.BLEND);
        quadIdx();
        gl.enable(gl.BLEND);
      },
      layer(i, off) {
        flush();
        if (!tex[i]) return;
        const d = depthOf(i);
        const col = mixc(L.tree, L.fog, d * 0.78);
        const rimCol = mixc(col, L.shaft, 0.1 + 0.12 * (1 - d) * (L.night ? 0.6 : 1));
        fullQuad(layerP, off, off + W + PAD * 2);
        const U2 = layerP.u;
        gl.uniform3fv(U2.col, unit(col));
        gl.uniform3fv(U2.fog, unit(L.fog));
        gl.uniform3fv(U2.rim, unit(rimCol));
        gl.uniform3fv(U2.snow, unit(mixc(col, L.night ? [150, 170, 200] : [236, 242, 250], 0.55 - d * 0.25)));
        gl.uniform1f(U2.fogA, 0.16 + 0.12 * d);
        gl.uniform1f(U2.g0, GROUND[i] - 0.2);
        gl.uniform1f(U2.g1, GROUND[i] + 0.02);
        gl.uniform1f(U2.winter, season === "winter" ? 1 : 0);
        gl.uniform1i(U2.tex, 0);
        gl.bindTexture(gl.TEXTURE_2D, tex[i]);
        setBlend("over");
        quadIdx();
      },
      glow(x, y, r, col, a, b) { if (a > 0.001) box(x, y, r, r, col, a, 1, 0, b); },
      mist(x, y, w, h, col, a) { box(x, y, w, h, col, a, 3, 0, "over"); },
      shaft(x0, w, a, col) { q4(x0, 0, x0 + w, 0, x0 - W * 0.12 + w * 2.4, H * 0.85, x0 - W * 0.12, H * 0.85, col, a, a, 0, 0, 0, 0, "lighter"); },
      rect(x, y, w, h, col) { q4(x, y, x + w, y, x + w, y + h, x, y + h, col, 1, 1, 1, 1, 0, 0, "over"); },
      // The top half of an ellipse: the corners' shape coordinates run -1..1 across and -1..0 down.
      cap(x, y, rx, ry, col) {
        want("over");
        const o = nq * 4 * FL, e = Math.min(rx, ry) * DPR;
        v(o, x - rx, y - ry, -1, -1, col, 1, 2, e);
        v(o + FL, x + rx, y - ry, 1, -1, col, 1, 2, e);
        v(o + FL * 2, x + rx, y, 1, 0, col, 1, 2, e);
        v(o + FL * 3, x - rx, y, -1, 0, col, 1, 2, e);
        nq++;
      },
      stem(x0, y0, cx, cy, x1, y1, col, a) {
        const top = [], bot = [], N = 8;
        for (let k = 0; k <= N; k++) {
          const [px, py] = qc(x0, y0, cx, cy, x1, y1, k / N), [nx2, ny2] = qc(x0, y0, cx, cy, x1, y1, Math.min(1, k / N + 0.01)), [bx2, by2] = qc(x0, y0, cx, cy, x1, y1, Math.max(0, k / N - 0.01));
          const tx = nx2 - bx2, ty = ny2 - by2, l = Math.hypot(tx, ty) || 1, nx = -ty / l * 0.5, ny = tx / l * 0.5;
          top.push([px + nx, py + ny]); bot.push([px - nx, py - ny]);
        }
        strip(top, bot, col, a);
      },
      perch(x0, y, sx, u, col) {
        const top = [], bot = [], N = 12;
        for (let k = 0; k <= N; k++) {
          const t = k / N;
          top.push(qc(x0, y - u * 0.06, sx, y - u * 0.02, sx + u * 0.45, y - u * 0.05, t));
          bot.push(qc(x0, y + u * 0.08, sx, y + u * 0.05, sx + u * 0.45, y - u * 0.02, t));
        }
        strip(top, bot, col, 1);
      },
      disc(x, y, r, col, a) { box(x, y, r, r, col, a, 2, r * DPR, "over"); },
      leaf(x, y, rot, sx, s, col, a) {
        const c = Math.cos(rot), sn = Math.sin(rot), P = [];
        for (let k = 0; k < 10; k++) { const an = (k / 10) * TAU, r = k % 2 ? s * 0.45 : s, px = Math.cos(an) * r * sx, py = Math.sin(an) * r; P.push([x + px * c - py * sn, y + px * sn + py * c]); }
        for (let k = 0; k < 10; k++) { const p0 = P[k], p1 = P[(k + 1) % 10]; q4(x, y, p0[0], p0[1], p1[0], p1[1], p1[0], p1[1], col, a, a, a, a, 0, 0, "over"); }
      },
      end() { flush(); },
      // Pack each layer's three masks into one texture (red, green, blue) and let the 2D copies go.
      setLayers(list) {
        for (const t of tex) if (t) gl.deleteTexture(t);
        tex = [];
        const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
        const comp = document.createElement("canvas"), tmp = document.createElement("canvas");
        for (const ly of list) {
          const k = Math.min(1, max / ly.base.width, max / ly.base.height);
          comp.width = tmp.width = Math.floor(ly.base.width * k);
          comp.height = tmp.height = Math.floor(ly.base.height * k);
          const c = comp.getContext("2d"), r = tmp.getContext("2d");
          c.globalCompositeOperation = "lighter";
          for (const [mask, fill] of [[ly.base, "#f00"], [ly.rim, "#0f0"], [ly.snow, "#00f"]]) {
            r.globalCompositeOperation = "source-over";
            r.clearRect(0, 0, tmp.width, tmp.height);
            r.drawImage(mask, 0, 0, tmp.width, tmp.height);
            r.globalCompositeOperation = "source-in";
            r.fillStyle = fill;
            r.fillRect(0, 0, tmp.width, tmp.height);
            c.drawImage(tmp, 0, 0);
          }
          const t = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, comp);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          tex.push(t);
          for (const cv of [ly.base, ly.rim, ly.snow, ly.tint]) cv.width = cv.height = 0;
        }
        comp.width = comp.height = tmp.width = tmp.height = 0;
      },
    };
  }
  let D = gl ? canvasGL() : canvas2D();
  if (gl) {
    // If the graphics card resets, wait for it and rebuild.
    canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
    canvas.addEventListener("webglcontextrestored", () => { D = canvasGL(); resize(); });
  }

  /* ── frame ────────────────────────────────────────────────────────── */

  const pointer = { x: -1e4, y: -1e4, active: false, px: 0 };
  let last = performance.now();
  // The vignette that pulls the eye to the middle of the clearing is a fixed CSS layer over the canvas.
  const vignette = document.getElementById("fo-vignette");
  let vigKey = "";
  function setVignette() {
    const a = L.night ? 0.5 : 0.18, key = a + "," + W + "," + H;
    if (!vignette || key === vigKey) return;
    vigKey = key;
    const r = Math.max(W, H) * 0.8;
    vignette.style.background = `radial-gradient(circle ${r}px at ${W / 2}px ${H * 0.55}px, rgba(0,0,0,0) ${U * 0.3}px, rgba(0,0,0,${a}) ${r}px)`;
  }

  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    stepClock(t, dt);
    L = lightAt(hour);
    // Winter mist is colder and paler; summer air a touch greener.
    if (season === "winter") { L.fog = mixc(L.fog, L.night ? [70, 90, 120] : [214, 224, 236], 0.4); L.skyLo = mixc(L.skyLo, L.fog, 0.3); }
    else if (season === "summer") L.fog = mixc(L.fog, [120, 170, 120], L.night ? 0.08 : 0.15);
    D.begin();
    // Sky between the trunks.
    D.sky(L.skyHi, L.skyLo, L.fog);
    // Moon or sun behind the far trees.
    const sx = W * 0.66, sy = H * 0.2;
    D.glow(sx, sy, U * 0.22, L.shaft, L.night ? 0.12 : 0.25, "over");
    if (L.night) D.glow(sx, sy, U * 0.03, [235, 240, 255], 0.7, "over");

    pointer.px += ((pointer.active ? (pointer.x / W - 0.5) : 0) - pointer.px) * Math.min(1, dt * 1.5);
    for (const s of spirits) stepSpirit(s, dt);

    for (let i = 0; i < NL; i++) {
      const off = -PAD - pointer.px * PAD * 0.8 * (1 - depthOf(i));
      D.layer(i, off);
      // Mist drifting just in front of this layer.
      if (i < NL - 1) {
        for (const m of mists) {
          if (m.layer !== i) continue;
          m.x += m.v * dt;
          if (m.x - m.w > W) m.x = -m.w;
          if (m.x + m.w < 0) m.x = W + m.w;
          D.mist(m.x, groundY(i, m.x) - m.h * 0.3, m.w, m.h, L.fog, L.night ? 0.16 : 0.22);
        }
      }
      if (i === 1) drawShafts(t);
      // Glowing mushrooms on this ground.
      for (const m of mushrooms) {
        if (m.layer !== i) continue;
        const gy = groundY(i, m.x) + 2, pulse = 0.7 + 0.3 * Math.sin(t * 0.0009 + m.ph);
        D.rect(m.x - m.s * 0.12, gy - m.s, m.s * 0.24, m.s, mixc(L.tree, m.col, 0.25));
        D.cap(m.x, gy - m.s, m.s * 0.55, m.s * 0.32, mixc(L.tree, m.col, L.night ? 0.95 : 0.35));
        // After dark the caps light up: a bright cap, a soft halo and a glow on the ground below.
        if (L.night || L.spirit > 0.7) {
          const k = L.night ? 1 : 0.5;
          D.glow(m.x, gy, m.s * 2.4, m.col, 0.2 * pulse * k, "lighter");
          D.glow(m.x, gy - m.s, m.s * 2.2, m.col, 0.4 * pulse * k, "lighter");
          D.glow(m.x, gy - m.s * 1.05, m.s * 0.7, mixc(m.col, [255, 255, 255], 0.5), 0.9 * pulse * k, "lighter");
        }
      }
      drawFlowers(i, t);
      for (const s of spirits) {
        if (s.layer !== i || s.state === "away") continue;
        const sh = shapeOf(s);
        if (s.tree) drawPerch(s, sh);
        drawSpiritParticles(s, sh, t, dt);
      }
    }
    drawMotes(t, dt);
    drawFall(dt);
    D.end();
    setVignette();
    for (let k = flowers.length - 1; k >= 0; k--) if (t - flowers[k].born > 9500) flowers.splice(k, 1);
    requestAnimationFrame(frame);
  }

  function drawPerch(s, sh) {
    const col = mixc(L.tree, L.fog, depthOf(s.layer) * 0.78), y = s.perch, x0 = s.tree.x + s.tree.lean * (groundY(s.layer, s.tree.x) - y);
    D.perch(x0, y, s.x, sh.u, col);
  }

  function drawShafts(t) {
    for (let k = 0; k < 4; k++) {
      const x0 = W * (0.42 + k * 0.12), w = W * (0.03 + 0.02 * (k % 2));
      const a = (L.night ? 0.035 : 0.06) * (0.7 + 0.3 * Math.sin(t * 0.0003 + k * 2));
      D.shaft(x0, w, a, L.shaft);
    }
  }

  function drawMotes(t, dt) {
    const blend = L.night ? "lighter" : "screen";
    const night = L.night ? (season === "summer" ? MOTE_SUMMER : season === "winter" ? MOTE_WINTER : MOTE_COLS) : null;
    for (const m of motes) {
      const n = m.seed;
      m.vx += noise1(t * 0.0002 + n, 1) * 6 * dt;
      m.vy += noise1(t * 0.0002 + n + 9, 2) * 6 * dt;
      // Motes lean toward a finger or the cursor and circle it, without crowding it.
      if (pointer.active) {
        const dx = pointer.x - m.x, dy = pointer.y - m.y, d = Math.hypot(dx, dy) || 1;
        if (d < U * 0.35) {
          const pull = d > U * 0.06 ? 10 : -10;
          m.vx += (dx / d) * pull * dt + (-dy / d) * 8 * dt;
          m.vy += (dy / d) * pull * dt + (dx / d) * 8 * dt;
        }
      }
      m.vx *= 1 - dt * 0.8;
      m.vy *= 1 - dt * 0.8;
      m.x += m.vx * dt * m.z;
      m.y += (m.vy * dt - 2 * dt) * m.z;
      if (m.x < -20) m.x = W + 20; if (m.x > W + 20) m.x = -20;
      if (m.y < H * 0.1) m.y = H * 0.95; if (m.y > H * 0.98) m.y = H * 0.12;
      const tw = 0.5 + 0.5 * Math.sin(t * 0.0015 + m.ph);
      D.glow(m.x, m.y, (2 + 3 * m.z) * (W < 700 ? 0.9 : 1), night ? night[m.c % night.length] : [255, 250, 225], (L.night ? 0.55 : 0.3) * tw, blend);
    }
  }

  const SNOW_DAY = [255, 255, 255], SNOW_NIGHT = [223, 232, 255], FLUFF = [255, 251, 232];
  function drawFall(dt) {
    for (const f of fall) {
      f.y += f.v * dt * f.s;
      f.x += Math.sin(f.y * 0.01 + f.r) * 10 * dt;
      f.r += dt * 0.8;
      if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
      if (season === "winter") D.disc(f.x, f.y, 1.2 + f.s, L.night ? SNOW_NIGHT : SNOW_DAY, 0.75);
      // Maple leaves that carry a little light of their own after dark.
      else if (season === "autumn") D.leaf(f.x, f.y, f.r, Math.cos(f.r * 1.7), 4 * f.s, L.night ? [255, 170, 90] : [214, 96, 40], L.night ? 0.55 : 0.85);
      // Spring: floating seed fluff.
      else D.disc(f.x, f.y, 1.4 * f.s, FLUFF, 0.6);
    }
  }

  /* ── the panel: same clock, scrubber and seasons as Koi Valley and The Pond ─ */

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const timeEl = document.getElementById("fo-time"), phaseEl = document.getElementById("fo-phase"), slider = document.getElementById("fo-hour");
  function phaseOf(h) {
    if (h < 5) return "Deep night"; if (h < 6.3) return "Before dawn"; if (h < 8) return "Sunrise";
    if (h < 11.5) return "Morning"; if (h < 14.5) return "Midday"; if (h < 17.3) return "Afternoon";
    if (h < 18.9) return "Golden hour"; if (h < 20.2) return "Dusk"; return "Night";
  }
  // The day follows the clock until someone scrubs; 50 seconds after the last scrub it time-lapses
  // forward to the real time and follows the clock again.
  let lastScrub = performance.now(), tween = null, clockTick = 0;
  function setHour(h, fromSlider) {
    hour = ((h % 24) + 24) % 24;
    const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
    if (timeEl) timeEl.textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
    if (phaseEl) phaseEl.textContent = phaseOf(hour);
    if (slider && !fromSlider) slider.value = hour.toFixed(2);
    document.documentElement.dataset.night = lightAt(hour).spirit > 0.6 ? "1" : "0";
  }
  function scrubTo(h) { live = false; tween = null; lastScrub = performance.now(); setHour(h); }
  function stepClock(now, dt) {
    if (tween) {
      const p = clamp((now - tween.t0) / tween.dur, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      setHour(tween.from + tween.d * e);
      if (p >= 1) { tween = null; live = true; }
    } else if (live && (clockTick += dt) > 20) { clockTick = 0; setHour(nowHour()); }
    else if (!live && now - lastScrub > 50000) {
      const ahead = (((nowHour() - hour) % 24) + 24) % 24;
      tween = { from: hour, d: ahead, t0: now, dur: reduced.matches ? 1 : clamp(ahead * 450, 2500, 9000) };
    }
  }
  setHour(hour);
  if (slider) {
    slider.addEventListener("input", () => scrubTo(+slider.value));
    // Endless scrub: dragging past either end wraps around and keeps going.
    let drag = null;
    slider.addEventListener("pointerdown", (e) => {
      e.preventDefault(); slider.focus(); slider.setPointerCapture(e.pointerId);
      const r = slider.getBoundingClientRect();
      drag = { id: e.pointerId, x: e.clientX, w: r.width, h: clamp((e.clientX - r.left) / r.width, 0, 1) * 24 };
      scrubTo(drag.h);
    });
    slider.addEventListener("pointermove", (e) => { if (drag && e.pointerId === drag.id) scrubTo(drag.h + ((e.clientX - drag.x) / drag.w) * 24); });
    const end = (e) => { if (drag && e.pointerId === drag.id) drag = null; };
    slider.addEventListener("pointerup", end); slider.addEventListener("pointercancel", end);
    slider.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 1 : 0.25;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); scrubTo(hour + step); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); scrubTo(hour - step); }
    });
  }
  const seasonChips = [...document.querySelectorAll("[data-season]")];
  function syncSeason() {
    for (const b of seasonChips) b.setAttribute("aria-pressed", b.dataset.season === season ? "true" : "false");
    document.documentElement.dataset.season = season;
    if (seasonNow) seasonNow.textContent = season[0].toUpperCase() + season.slice(1);
  }
  // On phones the panel folds into a pill showing the time and season, like Koi Valley's clock.
  const panel = document.querySelector(".fo-panel"), toggle = document.getElementById("fo-toggle"), seasonNow = document.getElementById("fo-season");
  if (panel && toggle) toggle.addEventListener("click", () => {
    if (innerWidth > 600) return;
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open));
  });
  for (const b of seasonChips) b.addEventListener("click", () => { season = b.dataset.season; syncSeason(); placeFall(); placeMotes(); });
  syncSeason();

  /* ── setup ────────────────────────────────────────────────────────── */

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    U = Math.min(W, H * 1.2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    layers.length = 0;
    for (let i = 0; i < NL; i++) layers.push(makeLayer(i));
    D.setLayers(layers);
    vigKey = "";
    placeSpirits();
    placeMotes();
    placeMushrooms();
    placeMist();
    placeFall();
  }
  resize();
  let rt = 0;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });

  canvas.addEventListener("pointermove", (e) => { pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true; });
  canvas.addEventListener("pointerleave", () => { pointer.active = false; });
  // A lifted finger leaves the motes to drift on their own again.
  canvas.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") pointer.active = false; });
  canvas.addEventListener("pointerdown", (e) => {
    pointer.x = e.clientX; pointer.y = e.clientY; pointer.active = true;
    let hitSpirit = null;
    for (const s of spirits) {
      if (s.state === "away") continue;
      const sh = shapeOf(s);
      for (const q of sh.parts) if (Math.hypot((q.ax + q.bx) / 2 - e.clientX, (q.ay + q.by) / 2 - e.clientY) < q.ra + sh.u * 0.08) hitSpirit = s;
    }
    if (hitSpirit) {
      scatter(hitSpirit, e.clientX, e.clientY);
      hitSpirit.state = "rest";
      hitSpirit.timer = 2.5;
      hitSpirit.grazes = false;
      const cap = document.getElementById("fo-caption");
      if (cap) { cap.textContent = NAMES[hitSpirit.kind]; cap.style.left = e.clientX + "px"; cap.style.top = e.clientY + "px"; cap.classList.add("on"); clearTimeout(cap.t); cap.t = setTimeout(() => cap.classList.remove("on"), 2200); }
    } else bloom(e.clientX, e.clientY);
  });

  requestAnimationFrame(frame);
})();
