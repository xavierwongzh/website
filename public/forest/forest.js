/* The Forest: a dark wood by still water where spirits made of flowers, leaves or light come out one by one and wander. */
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
  // Where the sun or moon stands behind the far trees, across and down the screen.
  const SUN = [0.57, 0.17];
  const GROUND = [0.6, 0.64, 0.69, 0.77, 0.9];
  const HILL = [0.012, 0.016, 0.02, 0.022, 0.03];
  const layers = [];
  // The near bank is a shallow bowl, high at the sides under the front trees and low in the middle, where the water comes in.
  const groundY = (i, x) => i === 4
    ? H * (0.985 - 0.09 * Math.pow(Math.min(1.2, Math.abs((x / W) * 2 - 1)), 2.4) + 0.006 * noise1(x / (W * 0.1), 31))
    : H * (GROUND[i] + HILL[i] * noise1(x / (W * 0.28) + i * 3.1, i + 7));
  // Where the flowering bank meets the water.
  const shoreY = (x) => groundY(3, x) + H * (0.052 + 0.007 * noise1(x / (W * 0.13) + 5, 21));
  const inWater = (x, y) => y > shoreY(x) + 2 && y < groundY(4, x);
  // How far a layer sits into the mist, 1 far .. 0 near.
  const depthOf = (i) => (NL - 1 - i) / (NL - 1);

  function makeLayer(i) {
    const w = W + PAD * 2, winter = season === "winter";
    const sheet = (k) => {
      const cv = document.createElement("canvas"), c = cv.getContext("2d");
      cv.width = Math.ceil(w * k); cv.height = Math.ceil(H * k);
      c.setTransform(k, 0, 0, k, PAD * k, 0);
      return [cv, c];
    };
    // Masks: the shape of the layer, the lit edge of the trunks, and what snow lies on.
    const [base, b] = sheet(DPR), [rim, r] = sheet(DPR), [snow, sn] = sheet(DPR);
    // The light and shade inside the layer, for the graphics card: red is how lit a spot is (the middle
    // value leaves it as it was), green is leaves that take the season's colour, blue is moss, or on
    // leaves which of the season's two colours they lean to.
    const [detail, dc] = sheet(Math.max(1, DPR * 0.5));
    // The coloured leaves on their own, for the 2D canvas, which has no use for the detail sheet.
    const [hue, hc] = gl ? [null, null] : sheet(DPR);
    b.fillStyle = r.fillStyle = sn.fillStyle = "#fff";
    if (hc) hc.fillStyle = "#fff";
    dc.fillStyle = "rgb(128,0,0)"; dc.fillRect(-PAD, 0, w, H + 2);
    const R = rng(1000 + i * 77 + Math.round(W / 50)), R2 = rng(500 + i * 31);
    const d = depthOf(i), near = 1 - d, sunX = W * SUN[0];
    const soft = (x, y, rx, ry, col, a) => {
      dc.save(); dc.translate(x, y); dc.scale(1, ry / rx);
      const g = dc.createRadialGradient(0, 0, 0, 0, 0, rx);
      g.addColorStop(0, rgba(col, a)); g.addColorStop(0.5, rgba(col, a * 0.5)); g.addColorStop(1, rgba(col, 0));
      dc.fillStyle = g; dc.fillRect(-rx, -rx, rx * 2, rx * 2); dc.restore();
    };
    // A spray of leaves hung round a point, thin at its edge so light comes through it.
    // col: how much of the season's colour they take, 0 .. 1.
    function spray(cx, cy, rx, ry, z, n, col) {
      const lean = R2();
      b.beginPath(); if (hc) hc.beginPath();
      for (let q = 0; q < n; q++) {
        const a = R2() * TAU, rho = Math.pow(R2(), 0.62), ox = Math.cos(a) * rho * rx, oy = Math.sin(a) * rho * ry + (ox / rx) * (ox / rx) * ry * 0.5;
        const x = cx + ox, y = cy + oy, l = z * (0.6 + R2() * 0.8), ang = Math.PI / 2 + (ox / rx) * 0.9 + (R2() - 0.5) * 1.5;
        b.moveTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); b.ellipse(x, y, l, l * 0.42, ang, 0, TAU);
        if (hc && col > 0.3) { hc.moveTo(x + Math.cos(ang) * l, y + Math.sin(ang) * l); hc.ellipse(x, y, l, l * 0.42, ang, 0, TAU); }
        const up = clamp(0.5 - (oy / ry) * 0.4 + ((sunX - cx) / W) * (ox / rx) * 0.5 + (R2() - 0.5) * 0.6, 0, 1);
        dc.fillStyle = rgba([60 + up * 170, 255 * col, 255 * clamp(lean + (R2() - 0.5) * 0.5, 0, 1) * (col > 0.3 ? 1 : 0.3)], 0.95);
        dc.beginPath(); dc.ellipse(x, y, l + 0.4, l * 0.42 + 0.4, ang, 0, TAU); dc.fill();
        if (winter && up > 0.55 && R2() < 0.5) { sn.globalAlpha = 0.55; sn.beginPath(); sn.ellipse(x, y - l * 0.15, l * 0.8, l * 0.3, ang, 0, TAU); sn.fill(); sn.globalAlpha = 1; }
      }
      b.fill(); if (hc) hc.fill();
    }
    // A limb that thins and bends as it goes and carries smaller ones; the ends are collected for leaves.
    function limb(x, y, a, len, wd, lv, tips) {
      const N = 7, bend = (R2() - 0.5) * 0.16, L1 = [], L2 = [];
      const kids = [];
      for (let k = 0; k <= N; k++) {
        const t = k / N, hw = wd * 0.5 * (1 - t * 0.75), nx = -Math.sin(a), ny = Math.cos(a);
        L1.push([x + nx * hw, y + ny * hw]); L2.push([x - nx * hw, y - ny * hw]);
        if (lv > 0 && (k === 3 || k === 5 || (k === 2 && lv > 1))) kids.push([x, y, a + (R2() < 0.5 ? -1 : 1) * (0.45 + R2() * 0.5), len * (0.45 + R2() * 0.2), wd * (1 - t * 0.75) * 0.6]);
        x += Math.cos(a) * len / N; y += Math.sin(a) * len / N; a += bend + (R2() - 0.5) * 0.18;
      }
      const path = (c) => { c.beginPath(); L1.forEach((p) => c.lineTo(p[0], p[1])); for (let k = N; k >= 0; k--) c.lineTo(L2[k][0], L2[k][1]); c.closePath(); c.fill(); };
      path(b); dc.fillStyle = "rgb(96,0,0)"; path(dc);
      const topSide = L1[3][1] < L2[3][1] ? L1 : L2;
      dc.strokeStyle = "rgba(190,0,0,0.6)"; dc.lineWidth = Math.max(0.7, wd * 0.18); dc.beginPath(); topSide.forEach((p) => dc.lineTo(p[0], p[1])); dc.stroke();
      if (winter) { sn.strokeStyle = "#fff"; sn.lineCap = "round"; sn.lineWidth = Math.max(0.9, wd * 0.3); sn.beginPath(); topSide.forEach((p) => sn.lineTo(p[0], p[1])); sn.stroke(); }
      tips.push([x, y, lv]);
      for (const k of kids) limb(k[0], k[1], k[2], k[3], k[4], lv - 1, tips);
    }

    // the floor of the wood: pools of light, low tussocks and fallen leaves, lit along the brow of each rise
    for (let k = 0; k < 9; k++) { const x = R2() * W; soft(x, groundY(i, x) + H * (0.01 + R2() * 0.08) * (0.4 + near), U * (0.05 + R2() * 0.09), U * (0.008 + R2() * 0.012) * (0.6 + near), [215, 0, 40], 0.5); }
    const litter = season === "autumn" ? 0.5 : season === "spring" ? 0.18 : 0;
    for (let k = 0; k < 1500; k++) {
      const x = R2() * w - PAD, v = R2(), y = groundY(i, x) + v * H * (0.05 + 0.1 * near), s = U * (0.0016 + 0.003 * near) * (0.6 + v);
      const leaf = R2() < litter;
      dc.fillStyle = leaf ? rgba([110 + R2() * 90, 220, R2() * 255], 0.85) : R2() < 0.5 ? rgba([176, 0, 60], 0.5) : rgba([80, 0, 0], 0.5);
      dc.beginPath(); dc.ellipse(x, y, s * (1 + R2() * 1.2), s * 0.45, (R2() - 0.5) * 0.6, 0, TAU); dc.fill();
      if (leaf && hc) { hc.beginPath(); hc.ellipse(x, y, s * 1.4, s * 0.45, 0, 0, TAU); hc.fill(); }
    }
    const floor = (c) => { c.beginPath(); c.moveTo(-PAD, H + 2); for (let x = -PAD; x <= W + PAD + 8; x += 8) c.lineTo(x, groundY(i, x)); c.lineTo(W + PAD + 8, H + 2); c.closePath(); c.fill(); };
    floor(b); if (winter) floor(sn);

    // Brush along the foot of the far trees, and lace of far leaves between the trunks where the light comes through.
    const z0 = U * (0.0033 + 0.0027 * near);
    if (i === 0) {
      for (let k = 0; k < (winter ? 26 : 120); k++) {
        const x = sunX + (R2() + R2() + R2() - 1.5) * W * 0.62, y = H * (0.03 + R2() * 0.5);
        const close = Math.exp(-(((x - sunX) / (W * 0.3)) ** 2));
        if (winter) limb(x, y, R2() * TAU, U * 0.09, U * 0.003, 2, []);
        else spray(x, y * (0.65 + 0.35 * close), U * (0.03 + R2() * 0.05), U * (0.02 + R2() * 0.03), z0, 70, 1);
      }
    }
    if (i < 3) for (let k = 0; k < 24 - i * 5; k++) {
      const x = R2() * w - PAD, rx = U * (0.03 + R2() * 0.045) * (1 + near), gy = groundY(i, x);
      if (winter) { for (let q = 0; q < 4; q++) limb(x + (q - 1.5) * rx * 0.2, gy + 2, -Math.PI / 2 + (q - 1.5) * 0.4, rx * 0.8, rx * 0.035, 2, []); }
      else spray(x, gy - rx * 0.22, rx, rx * 0.42, z0 * 1.1, 110, 0.55);
    }

    // Trees: straight dark trunks, a few with coloured leaves of the season among the evergreens.
    const count = [24, 13, 8, 5, 2][i];
    const tw = U * [0.011, 0.02, 0.036, 0.062, 0.12][i];
    const coloured = [[], [1, 4, 8, 11], [0, 3, 6], [1, 4], []][i];
    const trees = [];
    for (let k = 0; k < count; k++) {
      let x;
      if (i === NL - 1) x = [W * 0.015, W * 0.955][k];
      else x = (k + 0.15 + R() * 0.7) / count * (W + PAD) - PAD / 2;
      trees.push({ x, w: tw * (0.7 + R() * 0.6), lean: (R() - 0.5) * 0.05, seed: R() * 100, hue: coloured.includes(k) });
    }
    // the light stands behind the trees, so each trunk throws a long soft shadow toward us, darkest at its foot
    for (const t of trees) {
      const gy = groundY(i, t.x), len = H * (0.05 + 0.16 * near), lean = (t.x - sunX) * 0.3 * (0.4 + near), hw = t.w * 0.75;
      for (let k = 0; k < 4; k++) {
        const g = dc.createLinearGradient(0, gy, 0, gy + len), e = hw * (0.7 + k * 0.2);
        g.addColorStop(0, rgba([20, 0, 0], 0.26)); g.addColorStop(1, rgba([20, 0, 0], 0));
        dc.fillStyle = g; dc.beginPath(); dc.moveTo(t.x - e, gy - 2); dc.lineTo(t.x + e, gy - 2);
        dc.lineTo(t.x + lean + e * 1.5, gy + len); dc.lineTo(t.x + lean - e * 1.5, gy + len); dc.closePath(); dc.fill();
      }
      soft(t.x, gy + 2, t.w * 1.9, t.w * 0.3, [10, 0, 0], 0.7);
    }
    for (const t of trees) {
      // on the sloping near bank the foot goes down to the lowest ground under it
      const gy = Math.max(groundY(i, t.x - t.w), groundY(i, t.x), groundY(i, t.x + t.w)) + 4, top = -20, steps = 36, left = [], right = [];
      for (let s = 0; s <= steps; s++) {
        const v = s / steps; // 0 at the roots, 1 at the top
        const y = mix(gy, top, v);
        const cx = t.x + t.lean * (gy - y) + noise1(v * 3 + t.seed, 3) * t.w * 0.25;
        const hw = t.w * 0.5 * mix(1, 0.66, v) * (1 + 0.9 * Math.pow(1 - v, 9) + 0.25 * Math.pow(1 - v, 3)) * (1 + 0.03 * noise1(v * 22 + t.seed, 5));
        left.push([cx - hw, y]);
        right.push([cx + hw, y]);
      }
      t.left = left; t.right = right;
      // Limbs from the upper trunk; the coloured trees carry theirs low enough to see.
      const tips = [];
      if (i < NL - 1) for (let k = 0, n = i === 0 ? 1 : t.hue ? 5 : 3; k < n; k++) {
        const v = (t.hue ? 0.5 : 0.56) + R2() * 0.4, s = Math.round(v * steps), side = (k + (t.seed | 0)) % 2 ? 1 : -1;
        const p = side < 0 ? left[s] : right[s], a = side > 0 ? -0.25 - R2() * 0.6 : Math.PI + 0.25 + R2() * 0.6;
        limb(p[0] - side * t.w * 0.12, p[1], a, U * (0.06 + 0.07 * near) * (0.8 + R2() * 0.6) * (t.hue ? 1.3 : 1), t.w * 0.2, i > 1 ? 2 : 1, tips);
      }
      const body = (c) => { c.beginPath(); for (const p of left) c.lineTo(p[0], p[1]); for (let s = steps; s >= 0; s--) c.lineTo(right[s][0], right[s][1]); c.closePath(); };
      body(b); b.fill();
      // Roots spreading into the ground.
      if (i > 1) for (let k = 0; k < 5; k++) {
        const side = (k / 4 - 0.5) * 2, len = t.w * (0.7 + R2() * 0.6), x0 = t.x + side * t.w * 0.55, hw = t.w * 0.13;
        for (const c of [b, dc]) {
          if (c === dc) c.fillStyle = side * (sunX - t.x) > 0 ? "rgb(128,0,60)" : "rgb(74,0,20)";
          c.beginPath(); c.moveTo(x0 - hw, gy - t.w * 0.3); c.quadraticCurveTo(x0 + side * len * 0.4, gy - hw * 0.4, x0 + side * len, groundY(i, x0 + side * len) + t.w * 0.06);
          c.quadraticCurveTo(x0 + side * len * 0.3, gy + hw, x0 + hw - side * hw, gy + hw * 0.8); c.closePath(); c.fill();
        }
      }
      // The side toward the light is lit and the rest falls quickly into the dark.
      const flip = sunX < t.x ? 0 : 1, F = (f) => (flip ? 1 - f : f);
      const band = (c, f0, f1) => {
        c.beginPath();
        for (let s = 0; s <= steps; s++) c.lineTo(mix(left[s][0], right[s][0], F(f0)), left[s][1]);
        for (let s = steps; s >= 0; s--) c.lineTo(mix(left[s][0], right[s][0], F(f1)), left[s][1]);
        c.closePath(); c.fill();
      };
      for (let k = 0; k < 6; k++) { r.fillStyle = `rgba(255,255,255,${0.1 - k * 0.008})`; band(r, 0, 0.03 + 0.03 * k); }
      const shade = (f) => 34 + 150 * Math.pow(1 - f, 2.2) + (f > 0.93 ? 26 : 0);
      for (let k = 0; k < 14; k++) { const f = k / 14; dc.fillStyle = rgba([shade(f), 0, 0]); band(dc, f, f + 0.085); }
      // Bark: long plates that split and join, brightest where the light rakes across them.
      if (i > 0) {
        dc.save(); body(dc); dc.clip();
        const cols = [0, 6, 11, 16, 24][i], ph = t.w * [0, 0.8, 0.62, 0.5, 0.36][i];
        for (let k = 0; k < cols; k++) {
          const f0 = (1 - Math.cos((k / cols) * Math.PI)) / 2, f1 = (1 - Math.cos(((k + 1) / cols) * Math.PI)) / 2;
          for (let y = gy - R2() * ph; y > top; ) {
            const h = ph * (0.6 + R2() * 0.9), s0 = clamp((gy - y) / (gy - top) * steps, 0, steps - 0.01), s = Math.floor(s0), fr = s0 - s;
            const xl = mix(left[s][0], left[s + 1][0], fr), xr = mix(right[s][0], right[s + 1][0], fr), wv = noise1(y / ph * 0.55 + t.seed + k * 0.2, 13) * 0.05;
            const xa = mix(xl, xr, F(clamp(f0 + wv, 0, 1))), xb = mix(xl, xr, F(clamp(f1 + wv, 0, 1))), m = (xa + xb) / 2, hw = Math.abs(xb - xa) * 0.5;
            const f = (f0 + f1) / 2, lum = shade(f);
            dc.fillStyle = rgba([lum * 0.45, 0, 0], 0.75);
            dc.beginPath(); dc.ellipse(m, y - h * 0.5, hw * 1.08, h * 0.56, 0, 0, TAU); dc.fill();
            dc.fillStyle = rgba([Math.min(250, lum * (1.05 + R2() * 0.45)), 0, R2() < 0.25 ? 60 : 0], 0.85);
            const j = () => (R2() - 0.5) * hw * 0.6;
            dc.beginPath(); dc.moveTo(m + j(), y - h * 0.02); dc.lineTo(m + hw * 0.72 + j() * 0.5, y - h * 0.28); dc.lineTo(m + hw * 0.66 + j() * 0.5, y - h * 0.72);
            dc.lineTo(m + j(), y - h * 0.98); dc.lineTo(m - hw * 0.7 + j() * 0.5, y - h * 0.7); dc.lineTo(m - hw * 0.68 + j() * 0.5, y - h * 0.26); dc.closePath(); dc.fill();
            y -= h * 0.93;
          }
        }
        // moss low down
        for (let k = 0; k < 70; k++) {
          const v = R2() * R2() * 0.3, s = Math.min(steps, Math.round(v * steps)), f = R2(), z = t.w * (0.02 + R2() * 0.05);
          dc.fillStyle = rgba([40 + shade(f) * 0.7, 0, 200], 0.45 * (1 - v * 3));
          dc.beginPath(); dc.ellipse(mix(left[s][0], right[s][0], F(f)), mix(gy, top, v) + (R2() - 0.5) * 12, z, z * 0.7, 0, 0, TAU); dc.fill();
        }
        dc.restore();
      }
      if (winter && i > 1) {
        // Snow drifted against its foot, higher on the side of the light, and plastered in ragged patches up the bark.
        const cake = (pts, sh) => {
          for (const c of [b, sn, dc]) { if (c === dc) c.fillStyle = sh; c.beginPath(); pts.forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fill(); }
        };
        const drift = [], n = 40, sd = flip ? 1 : -1, x0 = t.x - sd * t.w * 1.5, x1 = t.x + sd * t.w * 1.9, lie = (x) => groundY(i, x) + 3;
        for (let k = 0; k <= n; k++) { const v = k / n, x = mix(x0, x1, v); drift.push([x, lie(x) - t.w * Math.pow(Math.sin(Math.PI * v), 1.5) * (0.1 + 0.34 * Math.exp(-(((v - 0.66) / 0.17) ** 2)) + 0.16 * Math.exp(-(((v - 0.3) / 0.15) ** 2))) * (1 + 0.14 * noise1(v * 7 + t.seed, 23))]); }
        const ridge = drift.slice(4, -4); for (let k = n; k >= 0; k--) { const x = mix(x0, x1, k / n); drift.push([x, lie(x) + 2]); }
        cake(drift, "rgb(150,0,0)");
        dc.lineWidth = t.w * 0.07; dc.lineJoin = "round"; dc.strokeStyle = "rgba(235,0,0,0.75)"; dc.beginPath(); ridge.forEach((p) => dc.lineTo(p[0], p[1] + t.w * 0.03)); dc.stroke();
        for (let k = 0; k < 8; k++) soft(mix(x0, x1, 0.2 + R2() * 0.7), gy - R2() * t.w * 0.16, t.w * 0.2, t.w * 0.1, R2() < 0.5 ? [70, 0, 0] : [230, 0, 0], 0.4);
        for (let q = 0; q < 2; q++) {
          const s0 = 6 + Math.floor(R2() * 15), m = 5 + Math.floor(R2() * 5), pts = [], back = [];
          for (let k = 0; k <= m * 5; k++) {
            const v = k / (m * 5), sf = Math.min(steps - 0.01, s0 + v * m), si = Math.floor(sf), fr = sf - si, xl = mix(left[si][0], left[si + 1][0], fr), xr = mix(right[si][0], right[si + 1][0], fr), y = mix(left[si][1], left[si + 1][1], fr);
            const wide = Math.pow(Math.sin(Math.PI * v), 0.6) * (0.17 + 0.08 * noise1(v * 4 + q * 9 + t.seed, 23) + 0.05 * noise1(v * 13 + t.seed, 29) + 0.02 * noise1(v * 40 + t.seed, 37));
            pts.push([mix(xl, xr, F(-0.02 * Math.sin(Math.PI * v))), y]); back.unshift([mix(xl, xr, F(Math.max(0.005, wide))), y]);
          }
          cake(pts.concat(back), "rgb(214,0,0)");
          dc.lineWidth = t.w * 0.05; dc.strokeStyle = "rgba(86,0,0,0.6)"; dc.beginPath(); back.forEach((p) => dc.lineTo(p[0], p[1])); dc.stroke();
        }
      }
      // Leaves at the ends of the limbs.
      if (!winter || !t.hue) for (const [x, y, lv] of tips) {
        const q = U * (0.018 + 0.026 * near) * (0.8 + R2() * 0.5) * (t.hue ? 1.15 : 0.9);
        spray(x, y, q * 1.7, q * 0.8, z0 * (t.hue ? 1.05 : 0.95), Math.round((t.hue ? 80 : 46) + 20 * lv), t.hue ? 1 : 0.35);
      }
      // The roof of the wood, dark and close at the sides, opening round the light.
      const nc = i === 0 ? 3 : 7;
      for (let k = 0; k < nc; k++) {
        const rr = U * (0.03 + R() * 0.045) * (1 + near), cx = t.x + (R() - 0.5) * U * 0.2 * (1 + near);
        const open = Math.exp(-(((cx - sunX) / (W * 0.17)) ** 2)), cy = H * (0.07 - 0.15 * open) + (R2() - 0.5) * rr;
        if (winter && R2() < 0.4) continue;
        soft(cx, cy, rr * 1.3, rr, [60, 0, 0], 0.7);
        if (open < 0.5) { b.beginPath(); b.ellipse(cx, cy - rr * 0.3, rr * 0.9, rr * 0.6, 0, 0, TAU); b.fill(); }
        spray(cx, cy, rr * 1.35, rr * 0.8, z0 * 1.15, 90 + 70 * near, 0.28);
      }
    }
    // Ferns: arching fronds of paired leaflets.
    const nf = Math.round([0, 0, 15, 16, 22][i] * (winter ? 0.35 : 1));
    for (let k = 0; k < nf; k++) {
      const x = i === 4 ? (k % 2 ? W * (0.8 + R() * 0.25) : W * (R() * 0.22 - 0.05)) : R() * (W + PAD) - PAD / 2;
      const gy = groundY(i, x) + 3 + (i === 4 ? R2() * H * 0.05 : 0), size = U * [0, 0, 0.04, 0.055, 0.1][i] * (0.6 + R() * 0.7), fronds = 6 + Math.floor(R() * 4);
      for (let f = 0; f < fronds; f++) {
        const a = (f / (fronds - 1) - 0.5) * 2.5 + (R2() - 0.5) * 0.25, len = size * (1.1 - Math.abs(a) * 0.12), N = 13;
        const ex = x + Math.sin(a) * len, ey = gy - Math.cos(a) * len * 0.75 + Math.abs(a) * len * 0.22, mx = x + Math.sin(a) * len * 0.42, my = gy - len * 0.72;
        const lit = clamp(0.5 + Math.sin(a) * Math.sign(sunX - x) * 0.35 + (R2() - 0.5) * 0.3, 0, 1);
        b.lineWidth = Math.max(0.7, size * 0.014); b.strokeStyle = "#fff"; b.beginPath(); b.moveTo(x, gy); b.quadraticCurveTo(mx, my, ex, ey); b.stroke();
        if (winter) { sn.strokeStyle = "#fff"; sn.lineCap = "round"; sn.lineWidth = size * 0.05; sn.beginPath(); sn.moveTo(mix(x, mx, 0.6), mix(gy, my, 0.75)); sn.quadraticCurveTo(mx, my, mix(mx, ex, 0.7), mix(my, ey, 0.7)); sn.stroke(); }
        for (let s = 2; s <= N; s++) {
          const v = s / N, px = mix(mix(x, mx, v), mix(mx, ex, v), v), py = mix(mix(gy, my, v), mix(my, ey, v), v);
          const tx = mix(mx - x, ex - mx, v), ty = mix(my - gy, ey - my, v), ta = Math.atan2(ty, tx), l = size * 0.17 * Math.sin(Math.PI * Math.min(0.97, 0.18 + v * 0.8));
          for (const sd of [-1, 1]) {
            const la = ta + sd * 1.1, lx = px + Math.cos(la) * l * 0.85, ly = py + Math.sin(la) * l * 0.85;
            b.beginPath(); b.ellipse(lx, ly, l, size * 0.022, la, 0, TAU); b.fill();
            dc.fillStyle = rgba([54 + lit * 80 + v * 60 + (Math.sin(la) < 0 ? 26 : 0), winter ? 0 : 70, winter ? 30 : 110], 1);
            dc.beginPath(); dc.ellipse(lx, ly, l + 0.3, size * 0.022 + 0.3, la, 0, TAU); dc.fill();
          }
        }
      }
    }
    // Mossy stones along the water.
    if (i === 3 || i === 4) for (let k = 0; k < (i === 3 ? 9 : 5); k++) {
      const x = i === 3 ? (k + R2()) / 9 * W : W * [0.2, 0.27, 0.72, 0.79, 0.68][k], rx = U * (i === 3 ? 0.012 + R2() * 0.022 : 0.03 + R2() * 0.025), ry = rx * (0.5 + R2() * 0.2), y = i === 3 ? shoreY(x) - ry * 0.1 : groundY(4, x) + ry * 0.4;
      const blob = (c, s, dy) => { c.beginPath(); for (let q = 0; q <= 18; q++) { const a = (q / 18) * TAU, j = 1 + 0.12 * noise1(q * 0.9 % 16 + k * 5, 19); c.lineTo(x + Math.cos(a) * rx * j * s, y + dy + Math.sin(a) * ry * j * s * (Math.sin(a) > 0 ? 0.6 : 1)); } c.closePath(); c.fill(); };
      blob(b, 1, 0);
      dc.fillStyle = "rgb(52,0,0)"; blob(dc, 1.02, 0); dc.fillStyle = "rgb(110,0,60)"; blob(dc, 0.86, -ry * 0.14); dc.fillStyle = "rgb(168,0,150)"; blob(dc, 0.6, -ry * 0.34);
      if (winter) blob(sn, 0.8, -ry * 0.3);
    }
    const tint = document.createElement("canvas");
    tint.width = base.width;
    tint.height = base.height;
    return { base, rim, snow, detail, hue, tint, trees, key: "" };
  }

  // Trunks stay dark all the way back, only sinking a little into the mist.
  const layerCol = (d) => mixc(L.tree.map((v) => v * 0.6), L.fog, d * d * 0.5);
  // Colour a layer's masks for the current light. Cheap enough to redo while the day is scrubbed.
  function tintLayer(i) {
    const ly = layers[i], d = depthOf(i);
    const col = layerCol(d);
    const rimCol = mixc(col, L.shaft, 0.3);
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
    // The season's leaves take their colour.
    if (ly.hue) {
      const lt = tintLayer.leaf || (tintLayer.leaf = document.createElement("canvas")), lc = lt.getContext("2d");
      lt.width = W2; lt.height = H2; lc.drawImage(ly.hue, 0, 0); lc.globalCompositeOperation = "source-in";
      const lg = lc.createRadialGradient(W2 * SUN[0], H2 * SUN[1], 0, W2 * SUN[0], H2 * SUN[1], W2 * 0.5), lf = mixc(LEAF[season][0], LEAF[season][1], 0.4);
      lg.addColorStop(0, rgba(mixc(col, lf, L.night ? 0.4 : 0.95))); lg.addColorStop(1, rgba(mixc(col, lf, L.night ? 0.12 : 0.3)));
      lc.fillStyle = lg; lc.fillRect(0, 0, W2, H2); c.globalCompositeOperation = "source-over"; c.drawImage(lt, 0, 0);
    }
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

  /* ── flowers, plants and wings: one sheet of small pictures ───────── */

  const ART_CELL = 256, ART_N = 8;
  const ART = { rose: 0, violet: 1, orange: 2, daisy: 3, star: 4, pink: 5, sprig: 6, blue: 7, lilyA: 8, lilyB: 9, violetPlant: 10, rosePlant: 11, grassA: 12, grassB: 13, goldPlant: 14, wing: 15, maple: 16, petal: 17, mum: 18, camellia: 19, white: 20, pinkPlant: 21, blade: 22, frond: 23, streak: 24, snowPlant: 25, dryA: 26, dryB: 27, ring: 28, frost: 29, lotus: 30, pad: 31, shroom: 32, flame: 33, fernlet: 34, daisies: 35, sapling: 36, seed: 37, feather: 38, vine: 39, vineEnd: 40, bough: 41, snowBough: 42, bigFern: 43 };
  function makeArt() {
    const cv = document.createElement("canvas"), c = cv.getContext("2d"), R = rng(4242);
    cv.width = cv.height = ART_CELL * ART_N;
    const cell = (k, fn) => { c.save(); c.translate((k % ART_N) * ART_CELL + ART_CELL / 2, Math.floor(k / ART_N) * ART_CELL + ART_CELL / 2); fn(); c.restore(); };
    // Rings of petals from the outside in, each petal shaded from its base to its lip.
    function flower(x, y, rad, rings, n, col, lip, heart, wide, point) {
      c.save(); c.translate(x, y);
      for (let g = 0; g < rings; g++) {
        const r = rad * (1 - g / rings * 0.78), m = Math.max(3, n - g), off = g * 0.55 + R() * 0.4;
        for (let k = 0; k < m; k++) {
          c.save(); c.rotate((k / m) * TAU + off + (R() - 0.5) * 0.12);
          const hw = r * wide * (0.92 + R() * 0.16), len = r * (0.92 + R() * 0.12), gr = c.createLinearGradient(0, 0, len, 0), sh = 0.8 + 0.2 * R() + g * 0.05;
          gr.addColorStop(0, rgba(col.map((v) => v * 0.42))); gr.addColorStop(0.5, rgba(col.map((v) => v * sh))); gr.addColorStop(1, rgba(lip.map((v) => Math.min(255, v * sh))));
          c.fillStyle = gr; c.strokeStyle = rgba(col.map((v) => v * 0.35), 0.55); c.lineWidth = rad * 0.02;
          c.beginPath(); c.moveTo(0, 0);
          if (point) { c.quadraticCurveTo(len * 0.45, -hw, len, 0); c.quadraticCurveTo(len * 0.45, hw, 0, 0); }
          else { c.bezierCurveTo(len * 0.35, -hw * 1.1, len * 1.02, -hw, len, 0); c.bezierCurveTo(len * 1.02, hw, len * 0.35, hw * 1.1, 0, 0); }
          c.fill(); c.stroke(); c.restore();
        }
      }
      if (heart) for (let k = 0; k < 16; k++) { const a = R() * TAU, q = Math.sqrt(R()) * rad * 0.17; c.fillStyle = rgba(mixc(heart, [255, 255, 255], R() * 0.4)); c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q, rad * 0.045, 0, TAU); c.fill(); }
      c.restore();
    }
    function leaf(x, y, a, len, wd, col) {
      c.save(); c.translate(x, y); c.rotate(a);
      const g = c.createLinearGradient(0, -wd, 0, wd); g.addColorStop(0, rgba(mixc(col, [220, 240, 150], 0.35))); g.addColorStop(1, rgba(col.map((v) => v * 0.6)));
      c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.45, -wd, len, 0); c.quadraticCurveTo(len * 0.45, wd, 0, 0); c.fill();
      c.strokeStyle = rgba([210, 235, 160], 0.35); c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, 0); c.stroke(); c.restore();
    }
    const GREEN = [70, 128, 48], Q = 112;
    const KINDS = {
      rose: (x, y, r) => flower(x, y, r, 5, 7, [206, 36, 52], [255, 96, 96], null, 0.52),
      violet: (x, y, r) => flower(x, y, r, 4, 8, [92, 44, 204], [176, 128, 255], [255, 226, 140], 0.46),
      orange: (x, y, r) => flower(x, y, r, 3, 13, [238, 108, 34], [255, 184, 84], [120, 50, 20], 0.22),
      daisy: (x, y, r) => flower(x, y, r, 2, 13, [250, 224, 150], [255, 250, 226], [240, 170, 40], 0.2),
      star: (x, y, r) => flower(x, y, r, 1, 6, [214, 226, 232], [255, 255, 255], [250, 226, 120], 0.26, true),
      pink: (x, y, r) => flower(x, y, r, 2, 5, [244, 140, 178], [255, 214, 228], [255, 236, 170], 0.55),
      blue: (x, y, r) => flower(x, y, r, 2, 6, [70, 120, 232], [170, 214, 255], [255, 240, 180], 0.4),
      mum: (x, y, r) => flower(x, y, r, 5, 17, [226, 150, 30], [255, 220, 110], null, 0.15),
      camellia: (x, y, r) => flower(x, y, r, 3, 7, [214, 40, 64], [250, 110, 120], [255, 220, 110], 0.55),
      white: (x, y, r) => flower(x, y, r, 4, 7, [236, 238, 246], [255, 255, 255], [250, 232, 160], 0.5),
    };
    for (const k in KINDS) cell(ART[k], () => KINDS[k](0, 0, Q));
    cell(ART.sprig, () => { for (let k = 0; k < 11; k++) { const a = (k / 11) * TAU + R() * 0.4; leaf(0, 0, a, Q * (0.7 + R() * 0.35), Q * 0.24, mixc(GREEN, [40, 92, 60], R())); } });
    // A plant: stems from the foot with leaves, and blossoms massed at the top.
    function plant(kinds, n, r) {
      const foot = 122, tips = [];
      for (let k = 0; k < n; k++) {
        const u = n > 1 ? k / (n - 1) - 0.5 : 0, x = u * 150 + (R() - 0.5) * 30, y = -96 + Math.abs(u) * 90 + R() * 46;
        c.strokeStyle = rgba(mixc(GREEN, [40, 80, 40], R())); c.lineWidth = 4;
        c.beginPath(); c.moveTo(u * 18, foot); c.quadraticCurveTo(u * 40, 20, x, y); c.stroke(); tips.push([x, y]);
      }
      for (let k = 0; k < 11; k++) leaf((R() - 0.5) * 30, foot - 4 - R() * 40, -Math.PI / 2 + (k / 10 - 0.5) * 2.4, 80 + R() * 60, 9, mixc(GREEN, [110, 160, 60], R() * 0.6));
      tips.sort((a, b) => a[1] - b[1]);
      for (const [x, y] of tips) KINDS[kinds[(R() * kinds.length) | 0]](clamp(x, -92, 92), Math.max(y, -90), r * (0.8 + R() * 0.35));
    }
    cell(ART.lilyA, () => plant(["star"], 8, 36));
    cell(ART.lilyB, () => plant(["star"], 6, 40));
    cell(ART.violetPlant, () => plant(["violet", "violet", "blue"], 6, 32));
    cell(ART.rosePlant, () => plant(["rose", "rose", "star"], 5, 34));
    cell(ART.goldPlant, () => plant(["mum", "orange", "daisy"], 6, 32));
    cell(ART.pinkPlant, () => plant(["pink", "pink", "star"], 7, 32));
    for (const k of [ART.grassA, ART.grassB]) cell(k, () => { for (let q = 0; q < 30; q++) { const u = R() - 0.5; leaf(u * 90, 124, -Math.PI / 2 + u * 1.5 + (R() - 0.5) * 0.4, 90 + R() * 140 * (1 - Math.abs(u)), 5 + R() * 4, mixc([62, 118, 44], [150, 190, 80], R())); } });
    // Wings and leaves are pale so they can be tinted. One wing pair, hinged on the left edge of its cell.
    cell(ART.wing, () => {
      const g = c.createRadialGradient(-110, 0, 0, -110, 0, 230); g.addColorStop(0, "rgb(120,120,120)"); g.addColorStop(0.45, "#fff"); g.addColorStop(0.85, "rgb(200,200,200)"); g.addColorStop(1, "rgb(90,90,90)");
      c.fillStyle = g; c.beginPath(); c.moveTo(-118, 0); c.bezierCurveTo(-60, -110, 60, -130, 104, -96); c.bezierCurveTo(116, -50, 60, 0, -118, 4); c.fill();
      c.beginPath(); c.moveTo(-118, 2); c.bezierCurveTo(-40, 0, 60, 20, 52, 66); c.bezierCurveTo(40, 116, -50, 90, -118, 6); c.fill();
      c.strokeStyle = "rgba(60,60,60,0.45)"; c.lineWidth = 3; for (const [x, y] of [[80, -90], [70, -50], [30, -100], [30, 60], [-10, 80]]) { c.beginPath(); c.moveTo(-112, 0); c.quadraticCurveTo(-30, y * 0.4, x, y); c.stroke(); }
    });
    cell(ART.maple, () => {
      const P = [[0, -112], [16, -70], [44, -84], [40, -46], [100, -52], [84, -30], [108, -6], [58, 8], [72, 46], [18, 30], [0, 44]];
      const g = c.createRadialGradient(0, 20, 0, 0, 0, 120); g.addColorStop(0, "rgb(170,170,170)"); g.addColorStop(1, "#fff");
      c.fillStyle = g; c.beginPath(); P.forEach((p) => c.lineTo(p[0], p[1])); for (let k = P.length - 1; k > 0; k--) c.lineTo(-P[k][0], P[k][1]); c.closePath(); c.fill();
      c.strokeStyle = "rgba(110,110,110,0.7)"; c.lineWidth = 4; for (const [x, y] of [[0, -100], [88, -42], [-88, -42], [58, 34], [-58, 34], [6, 116]]) { c.beginPath(); c.moveTo(0, 34); c.lineTo(x, y); c.stroke(); }
    });
    cell(ART.petal, () => { const g = c.createLinearGradient(0, 100, 0, -100); g.addColorStop(0, "rgb(196,196,196)"); g.addColorStop(1, "#fff"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 104); c.bezierCurveTo(-110, 20, -70, -110, 0, -84); c.bezierCurveTo(70, -110, 110, 20, 0, 104); c.fill(); });
    cell(ART.streak, () => { for (let k = 24; k > 0; k--) { c.fillStyle = `rgba(255,255,255,${0.012 + 0.1 * (1 - k / 24) ** 1.5})`; c.beginPath(); c.ellipse(0, 0, 118 * (0.45 + 0.55 * k / 24), 108 * (k / 24), 0, 0, TAU); c.fill(); } });
    const soft = (x, y, r, stops) => { const g = c.createRadialGradient(x, y, 0, x, y, r); stops.forEach(([o, col]) => g.addColorStop(o, col)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    cell(ART.ring, () => soft(0, 0, 122, [[0, "rgba(255,255,255,0.10)"], [0.6, "rgba(255,255,255,0.06)"], [0.84, "rgba(255,255,255,0.9)"], [0.9, "rgba(255,255,255,0.5)"], [1, "rgba(255,255,255,0)"]]));
    // Six feathered arms of ice.
    cell(ART.frost, () => {
      soft(0, 0, 110, [[0, "rgba(255,255,255,0.5)"], [0.4, "rgba(255,255,255,0.1)"], [1, "rgba(255,255,255,0)"]]);
      c.strokeStyle = "#fff"; c.lineCap = "round";
      for (let k = 0; k < 6; k++) { c.save(); c.rotate(k * TAU / 6); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 0); c.lineTo(114, 0); c.stroke(); c.lineWidth = 3.5; for (let q = 1; q < 6; q++) for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(q * 18, 0); c.lineTo(q * 18 + 24 - q * 2, sd * (30 - q * 3)); c.stroke(); } c.restore(); }
    });
    cell(ART.lotus, () => { for (const [n, len, wd, y, lift] of [[9, 112, 26, 74, 0.32], [7, 104, 24, 78, 0.62], [5, 88, 22, 82, 0.95]]) for (let k = 0; k < n; k++) {
      const u = n > 1 ? k / (n - 1) * 2 - 1 : 0, a = -Math.PI / 2 + u * (1.45 - lift * 0.7);
      c.save(); c.translate(u * 12, y); c.rotate(a); const l = len * (1 - 0.12 * Math.abs(u)), g = c.createLinearGradient(0, 0, l, 0); g.addColorStop(0, "rgb(255,246,226)"); g.addColorStop(0.5, "rgb(255,206,222)"); g.addColorStop(1, "rgb(236,96,150)");
      c.fillStyle = g; c.strokeStyle = "rgba(170,60,110,0.45)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(l * 0.55, -wd, l, 0); c.quadraticCurveTo(l * 0.55, wd, 0, 0); c.fill(); c.stroke(); c.restore();
    } });
    cell(ART.pad, () => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 118); g.addColorStop(0, "rgb(120,160,84)"); g.addColorStop(1, "rgb(44,92,58)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 116, -0.9, TAU - 1.3); c.closePath(); c.fill(); c.strokeStyle = "rgba(190,215,140,0.4)"; c.lineWidth = 3; for (let k = 0; k < 9; k++) { const a = -0.8 + k * 0.62; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 106, Math.sin(a) * 106); c.stroke(); } });
    cell(ART.shroom, () => { for (const [x, h, r] of [[-46, 96, 34], [48, 74, 28], [4, 160, 52]]) {
      const y = 122 - h, g = c.createLinearGradient(x - r * 0.2, 0, x + r * 0.2, 0); g.addColorStop(0, "rgb(250,240,220)"); g.addColorStop(1, "rgb(176,158,136)"); c.fillStyle = g;
      c.beginPath(); c.moveTo(x - r * 0.15, y); c.quadraticCurveTo(x - r * 0.1, y + h * 0.6, x - r * 0.26, 123); c.lineTo(x + r * 0.26, 123); c.quadraticCurveTo(x + r * 0.1, y + h * 0.6, x + r * 0.15, y); c.fill();
      const q = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r * 1.2); q.addColorStop(0, "rgb(255,170,120)"); q.addColorStop(0.6, "rgb(206,60,44)"); q.addColorStop(1, "rgb(120,26,30)"); c.fillStyle = q;
      c.beginPath(); c.moveTo(x - r, y + r * 0.16); c.bezierCurveTo(x - r, y - r * 1.05, x + r, y - r * 1.05, x + r, y + r * 0.16); c.quadraticCurveTo(x, y + r * 0.36, x - r, y + r * 0.16); c.fill();
      c.fillStyle = "rgba(255,248,236,0.95)"; for (const [a, b, z] of [[-0.5, -0.2, 0.12], [0.05, -0.46, 0.13], [0.5, -0.12, 0.11], [0, -0.04, 0.09]]) { c.beginPath(); c.ellipse(x + a * r, y + b * r, z * r, z * r * 0.8, 0, 0, TAU); c.fill(); }
    } });
    cell(ART.flame, () => { for (const [k, al] of [[1, 0.35], [0.74, 0.5], [0.46, 1]]) { const g = c.createLinearGradient(0, 100, 0, -110 * k); g.addColorStop(0, `rgba(255,255,255,${al})`); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(4, 70 - 185 * k); c.bezierCurveTo(24 * k, 10 - 60 * k, 78 * k, 30, 56 * k, 76); c.bezierCurveTo(36 * k, 112, -36 * k, 112, -56 * k, 76); c.bezierCurveTo(-72 * k, 34, -14 * k, 20 - 40 * k, 4, 70 - 185 * k); c.fill(); } });
    cell(ART.fernlet, () => { for (let k = 0; k < 7; k++) { const a = (k / 6 - 0.5) * 2.2; for (let q = 1; q < 13; q++) { const v = q / 13, x = Math.sin(a * (0.5 + v * 0.6)) * v * 112, y = 122 - Math.cos(a * (0.4 + v * 0.7)) * v * 205 * (1 - Math.abs(a) * 0.2), l = 26 * Math.sin(Math.PI * (0.15 + v * 0.8)), ta = -Math.PI / 2 + a * (0.5 + v * 0.7); for (const sd of [-1, 1]) leaf(x, y, ta + sd * 1, l, 5, mixc([58, 112, 48], [150, 196, 88], v)); } } });
    cell(ART.daisies, () => plant(["daisy", "star", "daisy"], 5, 30));
    cell(ART.sapling, () => { c.strokeStyle = "rgb(112,84,56)"; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 124); c.quadraticCurveTo(-10, 30, 4, -70); c.stroke(); for (let k = 0; k < 15; k++) { const v = k / 14, sd = k % 2 ? 1 : -1; leaf(-4 + v * 6, 60 - v * 140, -Math.PI / 2 + sd * (1.15 - v * 0.9), 82 - v * 22, 17, mixc([70, 130, 50], [172, 206, 92], v)); } });
    cell(ART.seed, () => { c.strokeStyle = "rgba(255,255,255,0.9)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 100); c.lineTo(0, 0); c.stroke(); for (let k = 0; k < 15; k++) { const a = -Math.PI / 2 + (k / 14 - 0.5) * 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 92, Math.sin(a) * 92); c.stroke(); } c.fillStyle = "rgb(130,104,70)"; c.beginPath(); c.ellipse(0, 104, 6, 14, 0, 0, TAU); c.fill(); });
    cell(ART.feather, () => { const g = c.createLinearGradient(0, -110, 0, 110); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgb(196,196,206)"); c.fillStyle = g; c.beginPath(); c.moveTo(0, 96); c.bezierCurveTo(-52, 40, -44, -70, 4, -114); c.bezierCurveTo(46, -60, 44, 40, 0, 96); c.fill(); c.strokeStyle = "rgba(120,120,136,0.7)"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 120); c.quadraticCurveTo(-4, 0, 4, -106); c.stroke(); for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(0, 60 - k * 20); c.lineTo(k % 2 ? 32 : -32, 34 - k * 20); c.stroke(); } });
    // Pale greenery to be tinted, each with its stem at the foot of the cell and pointing up. Every leaf is lit along
    // one half and shaded along the other, with its midrib, so it holds up close to.
    const paleLeaf = (x, y, a, len, wd, sh) => {
      c.save(); c.translate(x, y); c.rotate(a);
      for (const sd of [-1, 1]) { const g = c.createLinearGradient(0, 0, len, 0), v = sh * (sd < 0 ? 255 : 176); g.addColorStop(0, rgba([v * 0.6, v * 0.6, v * 0.6])); g.addColorStop(1, rgba([v, v, v])); c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.25, sd * wd * 1.2, len * 0.7, sd * wd, len, 0); c.closePath(); c.fill(); }
      c.strokeStyle = `rgba(90,90,90,0.55)`; c.lineWidth = Math.max(1, wd * 0.09); c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.95, 0); c.stroke(); c.restore();
    };
    const stalk = (pts, w0) => { c.strokeStyle = "rgb(96,84,72)"; c.lineCap = "round"; for (let k = 1; k < pts.length; k++) { c.lineWidth = Math.max(1.5, w0 * (1 - k / pts.length * 0.8)); c.beginPath(); c.moveTo(...pts[k - 1]); c.lineTo(...pts[k]); c.stroke(); } };
    for (const end of [0, 1]) cell(end ? ART.vineEnd : ART.vine, () => {
      const X = (v) => (Math.sin(v * TAU) * 13 + Math.sin(v * TAU * 2) * 5) * (end ? 1 - v * 0.7 : 1), pts = []; for (let k = 0; k <= 16; k++) pts.push([X(k / 16), 128 - (k / 16) * (end ? 205 : 256)]);
      stalk(pts, end ? 5 : 4);
      for (let k = 0; k < (end ? 11 : 13); k++) { const v = clamp((k + 0.2 + R() * 0.9) / (end ? 11 : 13), 0, 0.98), sd = R() < 0.5 ? 1 : -1, z = (end ? 1.05 - v * 0.55 : 1) * (0.55 + R() * 0.6), y = 126 - v * (end ? 200 : 250), a = Math.PI / 2 - sd * (0.5 + R() * 0.8), px = X(v) + sd * 9, py = y + 4; stalk([[X(v), y], [px, py]], 2.5); paleLeaf(px, py, a, 54 * z, 21 * z, 0.5 + R() * 0.5); }
    });
    cell(ART.bough, () => {
      const pts = []; for (let k = 0; k <= 12; k++) { const v = k / 12; pts.push([Math.sin(v * 2.2) * 16 - 6, 126 - v * 215]); } stalk(pts, 9);
      for (let k = 0; k < 9; k++) { const v = 0.12 + k * 0.095, sd = k % 2 ? 1 : -1, p = pts[Math.round(v * 12)], l = 86 * (1.05 - v * 0.55), a = -Math.PI / 2 + sd * 0.95, ex = p[0] + Math.cos(a) * l, ey = p[1] + Math.sin(a) * l; stalk([p, [ex, ey]], 4); for (let q = 0; q < 7; q++) { const w = 0.2 + q * 0.14; paleLeaf(mix(p[0], ex, w), mix(p[1], ey, w), a + (q === 6 ? 0 : (q % 2 ? 0.95 : -0.95)) + (R() - 0.5) * 0.3, 40 + R() * 14, 11 + R() * 3, 0.55 + R() * 0.45); } }
      for (let q = 0; q < 4; q++) paleLeaf(...pts[12 - (q >> 1)], -Math.PI / 2 + (q - 1.5) * 0.5, 40, 12, 0.7 + R() * 0.3);
    });
    // A fir bough with snow along it.
    cell(ART.snowBough, () => {
      const pts = []; for (let k = 0; k <= 12; k++) { const v = k / 12; pts.push([Math.sin(v * 2) * 14 - 6, 126 - v * 222]); }
      for (let k = 0; k < 13; k++) { const p = pts[k], v = k / 12, l = 92 * (1.05 - v * 0.75); for (const sd of [-1, 1]) { const a = -Math.PI / 2 + sd * 1.0, N = 9; for (let q = 0; q < N; q++) { const w = q / N, x = p[0] + Math.cos(a) * l * w, y = p[1] + Math.sin(a) * l * w; c.strokeStyle = rgba(mixc([30, 40, 46], [74, 92, 96], R())); c.lineWidth = 2.6; for (const s2 of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a + s2 * 0.6) * 17, y + Math.sin(a + s2 * 0.6) * 17); c.stroke(); } } c.strokeStyle = rgba([224, 232, 246], 0.92); c.lineCap = "round"; c.lineWidth = 9 * (1 - v * 0.5); c.beginPath(); c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + Math.cos(a) * l * 0.5, p[1] + Math.sin(a) * l * 0.5 - 5, p[0] + Math.cos(a) * l * 0.86, p[1] + Math.sin(a) * l * 0.86); c.stroke(); } }
      stalk(pts, 9);
    });
    cell(ART.bigFern, () => {
      const pts = []; for (let k = 0; k <= 24; k++) { const v = k / 24; pts.push([Math.sin(v * v * 1.6) * 30 - 10, 126 - v * 238]); } stalk(pts, 6);
      for (let k = 3; k < 25; k++) { const p = pts[k], v = k / 24, l = 100 * Math.pow(Math.sin(Math.PI * (0.13 + v * 0.83)), 0.8); for (const sd of [-1, 1]) paleLeaf(p[0], p[1] + (sd > 0 ? 4 : 0), -Math.PI / 2 + v * v * 0.35 + sd * (1.3 - v * 0.5) + (R() - 0.5) * 0.1, l * (0.92 + R() * 0.12), 5.2, 0.5 + 0.5 * v); }
    });
    // A low sprig with snow sitting on it.
    cell(ART.snowPlant, () => {
      for (let q = 0; q < 26; q++) { const u = R() - 0.5; leaf(u * 60, 124, -Math.PI / 2 + u * 2.6 + (R() - 0.5) * 0.4, 90 + R() * 90, 11, [46, 52, 66]); }
      for (let q = 0; q < 34; q++) {
        const u = R() - 0.5, x = u * 200, y = 104 - (q / 34 < 0.5 ? 1 : R()) * 118 * (1 - u * u * 2.8) * (0.6 + 0.4 * R()), rr = 11 + R() * 15, g = c.createRadialGradient(x - rr * 0.3, y - rr * 0.5, 0, x, y, rr);
        g.addColorStop(0, "#fff"); g.addColorStop(0.65, "rgb(228,234,246)"); g.addColorStop(1, "rgb(158,170,198)"); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rr, rr * 0.8, 0, 0, TAU); c.fill();
      }
    });
    // Dry grass: thin upright stalks with feathery heads.
    for (const k of [ART.dryA, ART.dryB]) cell(k, () => { for (let q = 0; q < 34; q++) {
      const u = R() - 0.5, x = u * 170, h = 110 + R() * 120, tip = x + (R() - 0.3) * 46, col = mixc([150, 112, 52], [244, 214, 138], R());
      c.strokeStyle = rgba(col); c.lineWidth = 2 + R() * 2; c.beginPath(); c.moveTo(x, 126); c.quadraticCurveTo(x, 126 - h * 0.6, clamp(tip, -120, 120), 126 - h); c.stroke();
      if (R() < 0.6) for (let g = 0; g < 7; g++) { c.beginPath(); c.moveTo(clamp(tip, -118, 118), 126 - h + g * 6); c.lineTo(clamp(tip + (g % 2 ? 9 : -9), -122, 122), 122 - h + g * 6); c.stroke(); }
    } });
    return cv;
  }
  const art = makeArt();

  /* ── spirits: bodies built from capsules so their dress can follow the limbs ─ */

  // A part runs from a to b with radius ra..rb, in body units (ground at y = 0, facing +x).
  // k dims it (the far legs); more: ant (bare antler, horn or shin), pal (its own colours), st (how many stripes on a tiger).
  const part = (ax, ay, bx, by, ra, rb, k, more) => ({ ax, ay, bx, by, ra, rb, k: k === undefined ? 1 : k, ...more });
  const rot = (x, y, cx, cy, a) => { const c = Math.cos(a), s = Math.sin(a); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; };
  // A front leg swings from the shoulder; a hind leg bends forward at the knee and back at the hock.
  // The last part of a leg is marked foot: how far forward it is in its stride, 1 as it comes down and -1 as it lifts.
  function leg(out, hx, hy, ph, len, far, thick, hind, st) {
    const sw = Math.sin(ph) * 0.34, lift = Math.max(0, Math.cos(ph)) * 0.1 * len, k = far ? 0.5 : 1, S = Math.sin(sw) * len, m = { st: st || 0 };
    if (hind) {
      const kx = hx + 0.1 * len + S * 0.3, ky = hy + len * 0.36 - lift * 0.4, jx = kx - 0.2 * len + S * 0.2, jy = ky + len * 0.3 - lift * 0.7, fx = jx + 0.08 * len + S * 0.35, fy = Math.min(0, jy + len * 0.34);
      out.push(part(hx, hy, kx, ky, thick * 2.3, thick * 1.15, k, m), part(kx, ky, jx, jy, thick * 1.05, thick * 0.68, k, m), part(jx, jy, fx, fy - thick * 0.5, thick * 0.66, thick * 0.66, k, { ...m, foot: Math.sin(ph) }));
    } else {
      const kx = hx + S * 0.5, ky = hy + Math.cos(sw) * len * 0.52 - lift, fx = kx + Math.sin(sw * 0.4) * len * 0.5, fy = Math.min(0, ky + len * 0.5 - lift * 0.5);
      out.push(part(hx, hy, kx, ky, thick * 1.8, thick * 0.85, k, m), part(kx, ky, fx, fy - thick * 0.5, thick * 0.78, thick * 0.66, k, { ...m, foot: Math.sin(ph) }));
    }
  }
  // Four-legged animals that differ in their measures: o.h height of the hips and shoulders, o.l half the length of the
  // back, o.r the girth at haunch, belly and chest, o.t the legs, o.n where the head is held, o.s the snout.
  const beast = (o) => (ph, look, graze) => {
    const p = [], bob = Math.sin(ph * 2) * 0.01, L = o.l, y = -o.h, [rh, rb, rc] = o.r, wag = Math.sin(ph) * 0.03;
    leg(p, L * 0.8, y + 0.02 + bob, ph + Math.PI, o.h - 0.02, true, o.t);
    leg(p, -L * 0.95, y + 0.02 + bob, ph, o.h - 0.02, true, o.t, true);
    o.tail.forEach((q, k) => { if (k) { const a = o.tail[k - 1]; p.push(part(-L - rh * 0.6 + a[0], y + a[1] + wag * k, -L - rh * 0.6 + q[0], y + q[1] + wag * (k + 1), a[2], q[2], 1, { st: o.rings || 0, pal: o.rings && k % 2 ? "dark" : undefined })); } });
    p.push(part(-L, y - rh * 0.35 + bob, 0, y - rb * 0.3 + bob, rh, rb), part(0, y - rb * 0.3 + bob, L * 0.9, y - rc * 0.35 + bob, rb, rc));
    leg(p, L * 0.85, y + bob, ph, o.h, false, o.t * 1.05);
    leg(p, -L * 0.9, y + bob, ph + Math.PI, o.h, false, o.t * 1.08, true);
    const sx = L * 0.95, sy = y - rc * 0.45, R = (x, z) => rot(sx + x, sy + z + bob, sx, sy + bob, graze * o.dip);
    const seg = (x0, y0, x1, y1, r0, r1, k, more) => { const [a, b] = R(x0, y0), [c, d] = R(x1, y1); p.push(part(a, b, c, d, r0, r1, k, more)); };
    const [nx, ny, hr] = o.n, [sl, sr] = o.s;
    seg(0.02, 0, nx * 0.8, ny * 0.8, rc * 0.8, hr * 1.1);
    const [eh, er, pt] = o.ear;
    seg(nx + hr * 0.25, ny - hr * 0.7, nx + hr * 0.3, ny - hr * 0.7 - eh, er, pt ? 0.008 : er * 0.9, 0.75);
    seg(nx, ny, nx + hr * 0.55, ny + hr * 0.12, hr, hr * 0.8);
    seg(nx - hr * 0.25, ny - hr * 0.7, nx - hr * 0.4, ny - hr * 0.75 - eh, er, pt ? 0.008 : er * 0.9);
    seg(nx + hr * 0.9, ny + hr * 0.3, nx + hr * 0.9 + sl - look * 0.02, ny + hr * 0.3 + sl * 0.35, sr * 1.25, sr * 0.8, 1, { pal: o.snout });
    if (o.tusk) seg(nx + hr + sl * 0.6, ny + hr * 0.5 + sl * 0.4, nx + hr + sl * 0.85, ny + hr * 0.1, 0.017, 0.006, 1, { ant: 1 });
    return { parts: p, eyes: [R(nx + hr * 0.62, ny - hr * 0.22)] };
  };
  const BODY = {
    bear: beast({ h: 0.56, l: 0.42, r: [0.27, 0.27, 0.27], t: 0.088, n: [0.32, -0.02, 0.165], s: [0.13, 0.075], ear: [0.03, 0.05], dip: 0.6, tail: [[0.04, -0.06, 0.04], [-0.02, -0.03, 0.03]], snout: "white" }),
    wolf: beast({ h: 0.58, l: 0.34, r: [0.135, 0.125, 0.175], t: 0.038, n: [0.27, -0.2, 0.1], s: [0.16, 0.042], ear: [0.12, 0.04, 1], dip: 1.1, tail: [[0.02, -0.04, 0.05], [-0.16, 0.12, 0.085], [-0.24, 0.32, 0.03]], snout: "white" }),
    boar: beast({ h: 0.38, l: 0.3, r: [0.18, 0.2, 0.22], t: 0.036, n: [0.24, 0.06, 0.14], s: [0.2, 0.06], ear: [0.08, 0.04, 1], dip: 0.5, tail: [[0, -0.1, 0.018], [-0.12, 0.02, 0.014], [-0.15, 0.12, 0.022]], tusk: 1 }),
    tanuki: beast({ h: 0.27, l: 0.22, r: [0.15, 0.155, 0.14], t: 0.036, n: [0.19, -0.1, 0.115], s: [0.07, 0.035], ear: [0.03, 0.036], dip: 0.7, tail: [[0, -0.02, 0.06], [-0.13, 0.0, 0.085], [-0.25, 0.05, 0.085], [-0.36, 0.1, 0.04]], rings: 3, snout: "white" }),
    squirrel: beast({ h: 0.2, l: 0.13, r: [0.13, 0.11, 0.1], t: 0.03, n: [0.15, -0.14, 0.095], s: [0.045, 0.03], ear: [0.08, 0.026, 1], dip: 0.8, tail: [[0.02, 0.04, 0.05], [-0.16, -0.06, 0.09], [-0.18, -0.26, 0.11], [-0.09, -0.42, 0.1], [-0.17, -0.52, 0.05]] }),
    stag(ph, look, graze) {
      const p = [], bob = Math.sin(ph * 2) * 0.012;
      leg(p, 0.27, -0.7 + bob, ph + Math.PI, 0.7, true, 0.052);
      leg(p, -0.36, -0.74 + bob, ph, 0.74, true, 0.055, true);
      // haunch, belly and deep chest
      p.push(part(-0.36, -0.86 + bob, -0.06, -0.84 + bob, 0.2, 0.19), part(-0.06, -0.84 + bob, 0.27, -0.88 + bob, 0.19, 0.225));
      p.push(part(-0.55, -0.94 + bob, -0.62, -0.82 + bob, 0.05, 0.04, 1, { pal: "white" }));
      leg(p, 0.29, -0.72 + bob, ph, 0.72, false, 0.052);
      leg(p, -0.34, -0.76 + bob, ph + Math.PI, 0.76, false, 0.056, true);
      // Neck and head turn down together to drink.
      const g = graze * 1.25, nx = 0.3, ny = -0.9;
      const R = (x, y) => rot(x, y + bob, nx, ny + bob, g);
      const seg = (x0, y0, x1, y1, r0, r1, k, more) => { const [a, b] = R(x0, y0), [c, d] = R(x1, y1); p.push(part(a, b, c, d, r0, r1, k, more)); };
      // Antlers: two great beams, one sweeping back and one forward, with tines standing up from each.
      const beam = (pts, tines, k) => {
        for (let q = 0; q < pts.length - 1; q++) seg(...pts[q], ...pts[q + 1], 0.036 - q * 0.005, 0.031 - q * 0.005, k, { ant: 1 });
        for (const [q, tx, ty] of tines) seg(...pts[q], tx, ty, 0.021, 0.007, k, { ant: 1 });
      };
      beam([[0.5, -1.38], [0.6, -1.5], [0.76, -1.62], [0.87, -1.8], [0.88, -2.0], [0.84, -2.14]], [[1, 0.6, -1.72], [2, 0.73, -1.86], [3, 0.98, -1.94], [4, 0.78, -2.08]], 0.75);
      beam([[0.44, -1.38], [0.35, -1.5], [0.19, -1.63], [0.08, -1.81], [0.07, -2.02], [0.13, -2.18]], [[0, 0.5, -1.6], [1, 0.4, -1.74], [2, 0.26, -1.88], [3, -0.05, -1.95], [4, 0.17, -2.1]], 1);
      seg(0.27, -0.94, 0.46, -1.26, 0.18, 0.1);
      seg(0.42, -1.32, 0.26, -1.38, 0.04, 0.016, 0.9);
      seg(0.46, -1.31, 0.56, -1.27, 0.098, 0.08); seg(0.56, -1.27, 0.7 - look * 0.05, -1.19, 0.075, 0.048);
      seg(0.47, -1.36, 0.36, -1.48, 0.038, 0.014);
      return { parts: p, eyes: [R(0.545, -1.315)] };
    },
    doe(ph, look, graze) {
      const s = BODY.stag(ph, look, graze), z = 0.94;
      return { parts: s.parts.filter((q) => !q.ant).map((q) => ({ ...q, ax: q.ax * z, ay: q.ay * z, bx: q.bx * z, by: q.by * z, ra: q.ra * 0.9, rb: q.rb * 0.9 })), eyes: s.eyes.map(([x, y]) => [x * z, y * z]) };
    },
    // Low and long, shoulders rolling, the tail trailing behind with a lift at its tip.
    tiger(ph, look, graze) {
      const p = [], roll = Math.sin(ph) * 0.018, bob = Math.sin(ph * 2) * 0.01, sw = Math.sin(ph * 0.5) * 0.06;
      leg(p, 0.4, -0.6 + bob, ph + Math.PI, 0.6, true, 0.075, false, 5);
      leg(p, -0.52, -0.64 + bob, ph, 0.64, true, 0.078, true, 4);
      const T = [[-0.7, -0.8 + bob], [-0.92, -0.62], [-1.08, -0.4 + sw * 0.4], [-1.28, -0.3 + sw], [-1.45, -0.4 + sw * 1.6]];
      for (let q = 0; q < 4; q++) p.push(part(...T[q], ...T[q + 1], 0.052 - q * 0.004, 0.048 - q * 0.004, 1, { st: 4 }));
      p.push(part(-0.55, -0.74 + bob, -0.05, -0.7 + bob, 0.215, 0.2, 1, { st: 11 }), part(-0.05, -0.7 + bob, 0.44, -0.76 + bob - roll, 0.2, 0.23, 1, { st: 10 }));
      leg(p, 0.42, -0.6 + bob, ph, 0.6, false, 0.08, false, 5);
      leg(p, -0.5, -0.64 + bob, ph + Math.PI, 0.64, false, 0.084, true, 4);
      const g = graze * 0.75, R = (x, y) => rot(x, y + bob, 0.44, -0.78 + bob, g);
      const seg = (x0, y0, x1, y1, r0, r1, k, more) => { const [a, b] = R(x0, y0), [c, d] = R(x1, y1); p.push(part(a, b, c, d, r0, r1, k, more)); };
      seg(0.46, -0.8, 0.74, -0.86, 0.2, 0.16, 1, { st: 6 });
      seg(0.68, -1.02, 0.67, -1.06, 0.05, 0.045); seg(0.8, -1.02, 0.8, -1.06, 0.045, 0.04, 0.8);
      seg(0.76, -0.88, 0.86, -0.86, 0.165, 0.14, 1, { st: 4 });
      seg(0.9, -0.82, 1.0 - look * 0.03, -0.79, 0.095, 0.07);
      seg(0.86, -0.74, 0.96, -0.73, 0.06, 0.05);
      return { parts: p, eyes: [R(0.89, -0.915)] };
    },
    fox(ph, look, graze) {
      const p = [], bob = Math.sin(ph * 2) * 0.01, sw = Math.sin(ph) * 0.04;
      leg(p, 0.2, -0.38 + bob, ph + Math.PI, 0.4, true, 0.034);
      leg(p, -0.26, -0.4 + bob, ph, 0.42, true, 0.036, true);
      p.push(part(-0.34, -0.48 + bob, -0.6, -0.44 + sw, 0.06, 0.12), part(-0.6, -0.44 + sw, -0.86, -0.36 + sw, 0.12, 0.09), part(-0.86, -0.36 + sw, -1.02, -0.34 + sw, 0.08, 0.02, 1, { pal: "white" }));
      p.push(part(-0.28, -0.47 + bob, 0.2, -0.47 + bob, 0.125, 0.14));
      leg(p, 0.22, -0.4 + bob, ph, 0.4, false, 0.034);
      leg(p, -0.24, -0.42 + bob, ph + Math.PI, 0.42, false, 0.037, true);
      const g = graze * 0.8, R = (x, y) => rot(x, y + bob, 0.24, -0.5 + bob, g);
      const seg = (x0, y0, x1, y1, r0, r1, k, more) => { const [a, b] = R(x0, y0), [c, d] = R(x1, y1); p.push(part(a, b, c, d, r0, r1, k, more)); };
      seg(0.24, -0.52, 0.4, -0.65, 0.11, 0.085);
      seg(0.38, -0.74, 0.34, -0.9, 0.045, 0.008, 0.8); seg(0.45, -0.74, 0.46, -0.91, 0.045, 0.008);
      seg(0.42, -0.67, 0.48, -0.65, 0.095, 0.075); seg(0.49, -0.63, 0.66 - look * 0.03, -0.58, 0.06, 0.022, 1, { pal: "white" });
      return { parts: p, eyes: [R(0.5, -0.69)] };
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
      const pp = (ax, ay, bx, by, ra, rb, k, more) => { const [x0, y0] = T(ax, ay), [x1, y1] = T(bx, by); return part(x0, y0, x1, y1, ra, rb, k, more); };
      const p = [];
      const ear = back * 0.1 + y * 0.3;
      // far legs first, dimmer
      p.push(pp(0.1, -0.18, mix(0.12, 0.26, front), mix(-0.02, -0.1, front), 0.028, 0.022, 0.55));
      p.push(pp(-0.16, -0.18, mix(-0.07, -0.3, back), mix(-0.06, -0.08, back), 0.085, 0.05, 0.55));
      p.push(pp(-0.32, -0.26, -0.34, -0.28, 0.06, 0.05, 1, { pal: "white" }));
      p.push(pp(-0.16, -0.2, 0.08, -0.27, 0.17, 0.13));
      p.push(pp(0.14, -0.45, 0.06 - ear, -0.78 + ear * 0.3, 0.04, 0.024, 0.7), pp(0.19, -0.45, 0.15 - ear, -0.8 + ear * 0.3, 0.045, 0.026));
      p.push(pp(0.17, -0.38, 0.27, -0.35, 0.105, 0.065));
      // near legs: the long hind foot pushes back on take-off, the front paws reach for the ground on landing
      const hx = mix(-0.06, -0.3, back), hy = mix(-0.05, -0.1, back);
      p.push(pp(-0.13, -0.2, hx, hy, 0.1, 0.05));
      p.push(pp(hx, hy, hx + mix(0.15, -0.12, back), mix(-0.01, -0.05, back), 0.035, 0.025));
      p.push(pp(0.12, -0.18, mix(0.14, 0.3, front), mix(-0.02, -0.1, front), 0.03, 0.024));
      return { parts: p, eyes: [T(0.225, -0.41)] };
    },
    owl(ph, look) {
      const p = [], lx = look * 0.035;
      // an egg-shaped body with folded wings, then the round head with its pale face and ear tufts
      p.push(part(0, -0.2, 0, -0.24, 0.19, 0.19), part(0, -0.34, 0, -0.46, 0.17, 0.15, 1, { pal: "white" }));
      p.push(part(-0.16, -0.5, -0.13, -0.08, 0.075, 0.04, 0.75), part(0.16, -0.5, 0.13, -0.08, 0.075, 0.04, 0.75));
      p.push(part(0.02, -0.08, 0.02, 0.08, 0.04, 0.025, 0.7));
      for (const sx of [-1, 1]) p.push(part(sx * 0.09 + lx, -0.74, sx * 0.15 + lx, -0.87, 0.04, 0.008));
      p.push(part(lx, -0.63, lx, -0.64, 0.165, 0.165));
      for (const sx of [-1, 1]) p.push(part(sx * 0.066 + lx, -0.64, sx * 0.068 + lx, -0.645, 0.07, 0.07, 1.1, { pal: "white" }));
      return { parts: p, eyes: [[-0.065 + lx, -0.645], [0.065 + lx, -0.645]] };
    },
    // A crane by the water: long legs, a folded body and a neck that dips to fish.
    crane(ph, look, graze) {
      const p = [], bob = Math.sin(ph * 2) * 0.012, st = Math.sin(ph) * 0.16, g = graze;
      p.push(part(-0.02, -0.62 + bob, -0.02 - st * 0.4 + 0.05, -0.34, 0.03, 0.015, 0.55, { ant: 1 }), part(-0.02 - st * 0.4 + 0.05, -0.34, -0.02 - st, 0, 0.015, 0.013, 0.55, { ant: 1, foot: -Math.sin(ph) }));
      p.push(part(-0.3, -0.72 + bob, -0.5, -0.6 + bob, 0.1, 0.03, 0.85, { pal: "dark" }));
      p.push(part(-0.26, -0.74 + bob, 0.12, -0.8 + bob, 0.11, 0.13));
      p.push(part(0.03, -0.62 + bob, 0.03 + st * 0.4 + 0.05, -0.34, 0.032, 0.016, 1, { ant: 1 }), part(0.03 + st * 0.4 + 0.05, -0.34, 0.03 + st, 0, 0.016, 0.014, 1, { ant: 1, foot: Math.sin(ph) }));
      const N = [[0.14, -0.86], [mix(0.32, 0.36, g), mix(-1.0, -0.84, g)], [mix(0.27, 0.52, g), mix(-1.2, -0.62, g)], [mix(0.36, 0.6, g), mix(-1.38, -0.36, g)]];
      for (let q = 0; q < 3; q++) p.push(part(N[q][0], N[q][1] + bob, N[q + 1][0], N[q + 1][1] + bob, 0.062 - q * 0.012, 0.05 - q * 0.01));
      const [hx, hy] = N[3], a = mix(0.12, 1.25, g);
      p.push(part(hx, hy + bob, hx + Math.cos(a) * 0.05, hy + Math.sin(a) * 0.05 + bob, 0.05, 0.036, 1, { pal: "red" }));
      p.push(part(hx + Math.cos(a) * 0.08, hy + Math.sin(a) * 0.08 + bob, hx + Math.cos(a) * 0.27, hy + Math.sin(a) * 0.27 + bob, 0.017, 0.005, 1, { ant: 1 }));
      return { parts: p, eyes: [[hx + 0.02, hy - 0.012 + bob]] };
    },
  };

  // In spring and summer the animals are made of flowers, in autumn of fallen leaves, in winter of strokes of light.
  const SETS = { white: ["star", "white", "daisy"], dark: ["violet", "sprig", "violet"], red: ["rose", "camellia"] };
  const FLOWERS = {
    spring: { stag: ["violet", "pink", "white", "blue", "pink", "rose"], doe: ["pink", "white", "pink", "star"], fox: ["orange", "pink", "rose", "daisy"], rabbit: ["white", "pink", "star"], owl: ["violet", "blue", "violet", "white"], bear: ["pink", "rose", "white", "violet"], wolf: ["blue", "white", "violet"], tiger: ["orange", "mum", "daisy"] },
    summer: { stag: ["violet", "violet", "rose", "orange", "daisy", "white"], doe: ["pink", "white", "violet", "daisy"], fox: ["orange", "orange", "rose", "mum"], rabbit: ["white", "daisy", "star"], owl: ["violet", "blue", "violet", "white"], bear: ["rose", "violet", "orange", "white"], wolf: ["blue", "white", "violet"], tiger: ["orange", "mum", "daisy"] },
    autumn: { stag: ["maple", "maple", "maple", "mum", "maple"], doe: ["maple", "maple", "mum"], fox: ["orange", "maple", "maple"], rabbit: ["daisy", "white", "maple"], owl: ["maple", "mum", "maple"] },
  };
  for (const k in FLOWERS) { const f = FLOWERS[k]; f.fawn = f.doe; f.crane = SETS.white; f.boar = f.stag; f.tanuki = f.squirrel = f.fox; f.tiger = f.tiger || ["maple", "mum", "orange"]; f.bear = f.bear || f.stag; f.wolf = f.wolf || f.owl; }
  const MAPLES = [[226, 62, 34], [238, 112, 38], [246, 172, 60], [176, 36, 34], [236, 86, 40]];
  const LIGHT = { tiger: [255, 246, 206], doe: [255, 226, 236], fox: [255, 214, 160], rabbit: [226, 240, 255], owl: [210, 204, 255], stag: [206, 236, 255], fawn: [255, 226, 236], wolf: [196, 218, 255], boar: [232, 222, 255], tanuki: [255, 232, 200], squirrel: [255, 222, 186], crane: [240, 248, 255], bear: [226, 230, 255] };
  const NAMES = { stag: "Stag spirit", doe: "Doe spirit", fawn: "Fawn spirit", fox: "Fox spirit", rabbit: "Rabbit spirit", owl: "Owl spirit", tiger: "Tiger spirit", bear: "Bear spirit", wolf: "Wolf spirit", boar: "Boar spirit", tanuki: "Tanuki spirit", squirrel: "Squirrel spirit", crane: "Crane spirit" };
  BODY.fawn = BODY.doe;

  // Who lives here: size, pace and which grounds they keep to (3 is the bank by the water). The heavy ones, whose treads
  // ring on the ground, also have a stride: how far a planted paw carries them, so it stays on the spot its ring spreads from.
  const CAST = {
    stag: { size: 1.12, speed: 0.055, on: [2, 1] }, doe: { size: 0.86, speed: 0.05, on: [2, 1, 3] }, fawn: { size: 0.5, speed: 0.07, on: [3, 2] },
    tiger: { size: 1.12, speed: 0.06, stride: 0.32, on: [2, 3] }, bear: { size: 1.15, speed: 0.045, stride: 0.29, on: [2, 1, 3] }, wolf: { size: 0.86, speed: 0.08, on: [2, 1, 3] },
    boar: { size: 0.8, speed: 0.06, on: [2, 3] }, fox: { size: 0.72, speed: 0.09, on: [3, 2] }, tanuki: { size: 0.68, speed: 0.06, on: [3, 2] },
    crane: { size: 0.78, speed: 0.04, on: [3] }, squirrel: { size: 0.46, speed: 0.12, on: [3, 2] }, rabbit: { size: 0.46, speed: 0.05, on: [3, 2] },
  };
  const spirits = [];
  const most = () => (W < 700 || !gl ? 6 : season === "winter" ? 10 : 13);
  let nextIn = 0;
  // How far an animal reaches past its feet right now, nose, antlers and tail included: [left, right].
  function spanOf(s) {
    let l = 0, r = 0;
    for (const q of shapeOf(s).parts) { l = Math.max(l, s.x - q.ax + q.ra, s.x - q.bx + q.rb); r = Math.max(r, q.ax + q.ra - s.x, q.bx + q.rb - s.x); }
    // the flowers stand a little proud of the body, and the layers slide with the view
    const more = unitOf(s) * 0.1 + PAD * 0.6;
    return [l + more, r + more];
  }
  // Stand it just out of view, on the side it will walk in from.
  function offstage(s) { const [l, r] = spanOf(s); s.x = s.dir > 0 ? -r : W + l; }
  // Bring an animal into the wood: most walk in from the side, some gather themselves out of petals where they stand.
  function arrive(kind, o) {
    const c = CAST[kind], layer = (o && o.layer) || c.on[Math.random() < 0.6 ? 0 : (Math.random() * c.on.length) | 0];
    // room for only two great ones at a time on the bank itself
    const s = { kind, layer: layer === 3 && !(o && o.layer) && c.size > 0.75 && spirits.filter((q) => q.layer === 3 && q.size > 0.75).length > 1 ? 2 : layer, size: c.size, speed: c.speed * (0.85 + Math.random() * 0.3), dir: Math.random() < 0.5 ? 1 : -1, ph: Math.random() * TAU, state: "walk", timer: 5 + Math.random() * 9, look: 0, graze: 0, skin: null, perch: null, show: 1, life: 45 + Math.random() * 60, lane: Math.random(), x: 0 };
    if (o && o.x !== undefined) s.x = o.x;
    else if (Math.random() < 0.7) { offstage(s); s.timer = 10 + Math.random() * 12; }
    else {
      // somewhere with room
      let best = -1;
      for (let k = 0; k < 8; k++) {
        const x = W * (0.1 + Math.random() * 0.8); let room = 1e9;
        for (const q of spirits) room = Math.min(room, Math.abs(q.x - x) + (q.layer === layer ? 0 : W * 0.12));
        if (room > best) { best = room; s.x = x; }
      }
      s.show = 0;
      s.state = "rest"; s.timer = 4 + Math.random() * 3;
    }
    Object.assign(s, o);
    spirits.push(s);
    return s;
  }
  function placeSpirits() {
    spirits.length = 0;
    const phone = W < 700;
    // The keeper of the wood is there from the start: a tiger in winter, a stag the rest of the year. It wanders off like the others, but always comes back.
    arrive(season === "winter" ? "tiger" : "stag", { layer: 3, x: W * (phone ? 0.44 : 0.42), dir: 1, show: 0.12, life: 1e9, state: "walk", timer: 7, lane: 0.35 });
    arrive("rabbit", { layer: 3, x: W * 0.17, dir: 1, show: 0, state: "rest", timer: 5 });
    if (!phone) arrive("doe", { layer: 2, x: W * 0.7, dir: -1, show: 0, state: "rest", timer: 6 });
    // The owl sits on a short branch off a trunk on the left of the clearing.
    const ly = layers[3], tree = ly.trees.reduce((a, b) => (Math.abs(b.x - W * 0.3) < Math.abs(a.x - W * 0.3) ? b : a));
    const perch = H * 0.4;
    spirits.push({ kind: "owl", layer: 3, x: tree.x + tree.lean * (groundY(3, tree.x) - perch) + tree.w * 1.6, size: 0.5, speed: 0, dir: -1, ph: 0, state: "perch", timer: 5, look: 0, graze: 0, skin: null, perch, tree, show: 0, life: 1e9, lane: 0 });
    nextIn = 4;
  }
  // The longer you stay, the more of them come out.
  function stepArrivals(dt) {
    if ((nextIn -= dt) > 0) return;
    nextIn = 4 + Math.random() * 4;
    if (spirits.length >= most()) return;
    const kinds = Object.keys(CAST).filter((k) => !(k === "bear" && season === "winter"));
    // whoever is least about just now
    const n = (k) => spirits.filter((s) => s.kind === k).length + Math.random() * 0.9 + (k === "tiger" || k === "stag" ? 0.4 : 0);
    const kind = kinds.map((k) => [n(k), k]).sort((a, b) => a[0] - b[0])[0][1], s = arrive(kind);
    // a doe may bring her fawn
    if (kind === "doe" && spirits.length < most() && Math.random() < 0.6) arrive("fawn", { layer: s.layer, x: s.x - s.dir * unitOf(s) * 0.95, dir: s.dir, show: s.show, state: s.state, timer: s.timer, speed: s.speed * 1.5, life: s.life });
  }
  const REACH = [0.4, 0.52, 0.76, 1, 1];
  const unitOf = (s) => Math.min(H * 0.205, W * (H > W * 1.3 ? 0.36 : 0.24)) * s.size * REACH[s.layer];
  const small = (s) => s.perch === null && s.size < 0.7;
  function spiritY(s) { return s.perch !== null ? s.perch : groundY(s.layer, s.x) + H * (small(s) ? 0.022 + 0.022 * s.lane : 0.004 + 0.022 * s.lane) * REACH[s.layer]; }

  function stepSpirit(s, dt) {
    s.timer -= dt;
    // when its time is up it heads out of the wood the way it is facing
    s.life -= dt;
    if (s.life < 0 && s.kind !== "owl") s.out = true;
    s.show = clamp(s.show + dt / 4, 0, 1);
    if (s.timer < 0 || s.lookTo === undefined) { s.lookTo = Math.round(Math.random() * 2 - 1); if (s.kind === "owl") s.timer = 3 + Math.random() * 6; }
    s.look += ((s.lookTo || 0) - s.look) * Math.min(1, dt * 2);
    if (s.kind === "owl") return;
    const u = unitOf(s), hop = s.kind === "rabbit", beat = (((s.ph / TAU) % 1) + 1) % 1;
    if (s.state === "walk") {
      const air = hop ? (beat > 0.15 && beat < 0.7 ? 2.4 : 0) : 1;
      // hang back rather than walk in step with another of its size
      if (!hop && s.size > 0.6) for (const o of spirits) {
        const gap = (o.x - s.x) * s.dir;
        if (o !== s && o.layer === s.layer && o.size > 0.6 && o.perch === null && gap > 0 && gap < (u + unitOf(o)) * 0.95 && (o.dir === s.dir || o.state === "rest") && s.timer > 0.5) { if (o.dir === s.dir && o.state === "walk") { s.state = "rest"; s.timer = 3; s.grazes = false; } else if (s.life < 1e6 || o.life < 1e6) s.dir *= -1; break; }
      }
      const stride = CAST[s.kind].stride;
      s.x += s.dir * s.speed * u * dt * 2.2 * air;
      s.ph += dt * (hop ? 4.2 : stride ? s.speed * 2.2 * Math.PI / stride : 2.4 * (s.speed / 0.055) ** 0.7);
      // Nothing holds them in the picture. Once the last of one is out of view it comes back later, or makes room for another.
      if (s.x < 0 || s.x > W) {
        const [l, r] = spanOf(s);
        if (s.dir < 0 ? s.x + r < 0 : s.x - l > W) {
          if (s.out || (s.life < 1e6 && Math.random() < 0.5)) { s.gone = true; return; }
          s.state = "away"; s.timer = 4 + Math.random() * 9;
          return;
        }
      }
      if (s.timer < 0) {
        // stop somewhere clear of the others, half out of the picture if it likes
        const crowded = spirits.some((o) => o !== s && o.layer === s.layer && o.perch === null && o.state !== "walk" && Math.abs(o.x - s.x) < (u + unitOf(o)) * 0.7);
        if (crowded || s.out || s.x < 0 || s.x > W) s.timer = 1.5;
        else { s.state = "rest"; s.timer = 4 + Math.random() * 6; s.grazes = !hop && Math.random() < 0.65; if (s.life > 1e6) hush(s); }
      }
    } else if (s.state === "away") {
      // Back in from either side.
      if (s.timer < 0) { s.dir = Math.random() < 0.5 ? 1 : -1; offstage(s); s.state = "walk"; s.timer = 10 + Math.random() * 14; }
      return;
    } else {
      // A rabbit finishes the hop it is in and sits until it moves on.
      if (hop && beat < 0.85) s.ph += dt * 4.2;
      if (s.timer < 0) { s.state = "walk"; s.timer = 8 + Math.random() * 14; if (!s.out && Math.random() < 0.2) s.dir *= -1; }
    }
    const wantGraze = s.state === "rest" && s.grazes ? 1 : 0;
    s.graze += (wantGraze - s.graze) * Math.min(1, dt * 1.2);
    // drinking stirs the water
    if (s.graze > 0.9 && s.layer === 3 && (s.sip = (s.sip || 0) - dt) < 0) { s.sip = 2.4; const x = s.x + s.dir * u * 0.75; ripple(x, shoreY(x) + H * 0.012, 0.6); }
  }

  // Screen-space capsules for a spirit this frame.
  function shapeOf(s) {
    const f = BODY[s.kind](s.ph, s.look, s.graze);
    const u = unitOf(s), X = s.x, Y = spiritY(s), dir = s.dir;
    const P = (x, y) => [X + dir * x * u, Y + y * u];
    return {
      u,
      parts: f.parts.map((q) => { const [ax, ay] = P(q.ax, q.ay), [bx, by] = P(q.bx, q.by); return { ax, ay, bx, by, ra: q.ra * u, rb: q.rb * u, k: q.k, ant: q.ant, foot: q.foot }; }),
      eyes: f.eyes.map(([x, y]) => P(x, y)),
    };
  }
  // Dress a spirit: every flower, leaf or stroke is pinned to a place on one limb, worked out once from the standing pose.
  function dress(s) {
    const f = BODY[s.kind](0, 0, 0).parts, skin = f.map(() => []), rnd = Math.random;
    const at = (q, v, c, e) => {
      const dx = q.bx - q.ax, dy = q.by - q.ay, l = Math.hypot(dx, dy) || 1, r = mix(q.ra, q.rb, v), ux = dx / l, uy = dy / l;
      return [q.ax + dx * v + (-uy * c + ux * e) * r, q.ay + dy * v + (ux * c + uy * e) * r];
    };
    const inside = (x, y, skip, grow) => f.some((q, j) => {
      if (j === skip || q.ant || q.k < f[skip].k) return false;
      const dx = q.bx - q.ax, dy = q.by - q.ay, v = clamp(((x - q.ax) * dx + (y - q.ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
      return Math.hypot(x - q.ax - dx * v, y - q.ay - dy * v) < mix(q.ra, q.rb, v) * grow;
    });
    const pin = (i, v, c, e, cell, rx, ry, turn, lum, tint, a) => skin[i].push({ v, c, e, cell, rx, ry, turn, lum, tint, a, ox: 0, oy: 0, vx: 0, vy: 0, tw: rnd() * TAU, d: rnd() * 0.6 });
    const fs = 0.046 / Math.pow(s.size * REACH[s.layer], 0.62);
    const light = season === "winter", pal = light ? null : FLOWERS[season][s.kind];
    const pick = (list) => { const n = list[(rnd() * list.length) | 0]; return [ART[n], n === "maple" ? MAPLES[(rnd() * MAPLES.length) | 0] : [255, 255, 255]]; };
    f.forEach((q, i) => {
      const len = Math.hypot(q.bx - q.ax, q.by - q.ay), r = (q.ra + q.rb) / 2, area = len * r * 2 + q.ra * q.ra * 3;
      if (light) {
        const col = LIGHT[s.kind], white = q.pal === "white";
        // fur: strokes along the outline, and a thin haze of them inside
        const n = Math.ceil((len + r) * (s.kind === "tiger" ? 130 : 110)), L0 = 0.05 * Math.min(1.3, 0.5 + r * 5);
        for (let k = 0; k < n * 2; k++) {
          const a = rnd() * TAU, end = rnd() < (r * 3) / (len + r * 3), v = end ? (rnd() < 0.5 ? 0 : 1) : rnd();
          const c = end ? Math.sin(a) : rnd() < 0.5 ? 1 : -1, e = end ? Math.abs(Math.cos(a)) * (v ? 1 : -1) : 0, g = 0.94 + rnd() * rnd() * 0.32;
          const [x, y] = at(q, v, c, e); if (inside(x, y, i, 0.93)) continue;
          pin(i, v, c * g, e * g, ART.streak, L0 * (0.5 + rnd() * 0.7), 0.006 + rnd() * 0.004, (end ? Math.atan2(c, e) + Math.PI / 2 : 0) + (rnd() - 0.5) * 0.5, 1, col, 0.5 + rnd() * 0.35);
        }
        for (let k = 0; k < area * (white ? 2600 : 1500); k++) {
          const a = rnd() * TAU, rho = Math.sqrt(rnd()) * 0.95;
          pin(i, rnd(), Math.cos(a) * rho, Math.sin(a) * rho, ART.streak, L0 * (0.4 + rnd() * 0.7), 0.005, (rnd() - 0.5) * 0.6, 1, col, white ? 0.5 : 0.17 + rnd() * 0.16);
        }
        // a tiger's stripes: each a line of light running down from its back, tapering and wavering
        for (let k = 0; k < (q.st || 0); k++) {
          const v0 = (k + 0.5 + (rnd() - 0.5) * 0.3) / q.st, top = q.bx < q.ax ? 1 : -1, reach = r < 0.12 ? 1.9 : 1.1 + rnd() * 0.75, ph = rnd() * 6, bend = (rnd() - 0.5) * 0.09 / Math.max(len, 0.1);
          const m = Math.ceil(reach * r * 95) + 5, wd = r < 0.12 ? 0.012 : 0.0135;
          for (let t = 0; t < m; t++) {
            const u = t / (m - 1), c = top * (0.99 - u * reach), v = clamp(v0 + bend * u + Math.sin(u * 5 + ph) * 0.012 / Math.max(len, 0.1), 0, 1);
            pin(i, v, c, 0, ART.streak, 0.02 + r * 0.05, wd * (1 - u * 0.65) * (0.8 + rnd() * 0.4), Math.PI / 2 + (rnd() - 0.5) * 0.25, 1, col, (1 - 0.3 * u));
          }
        }
        return;
      }
      if (q.ant) {
        // small blossoms along the antlers
        for (let k = 0, n = Math.round(len * 26); k < n; k++) { const [cell, tint] = pick(rnd() < 0.7 ? (season === "autumn" ? ["maple"] : ["star"]) : pal), z = fs * (0.3 + rnd() * 0.35); pin(i, rnd(), (rnd() - 0.5) * 2.2, 0, cell, z, z, rnd() * TAU, 0.75 + rnd() * 0.3, tint, 1); }
        return;
      }
      // Greenery first, then the large flowers, then little pale ones, thickest along the top where the light falls.
      const list = (season === "autumn" && q.pal === "dark" ? null : SETS[q.pal]) || pal, un = area / (fs * fs);
      const put = (n, size, choose, up, lumK, tintK) => {
        for (let k = 0; k < n; k++) {
          const a = rnd() * TAU, rho = Math.sqrt(rnd()) * 1.02, along = rnd() * (len + (q.ra + q.rb) * 0.8) - q.ra * 0.8;
          // the rounded ends of a limb get their share
          const v = clamp(along / (len || 1), 0, 1), e = Math.sin(a) * rho * (along < 0 || along > len ? 1 : 0.5) * (along < 0 ? -Math.sign(Math.sin(a)) : along > len ? Math.sign(Math.sin(a)) : 1);
          const c = Math.cos(a) * rho, z = Math.min(size * (0.72 + rnd() * 0.5), r * 0.95 + 0.006), [, y] = at(q, v, c, e), rise = (mix(q.ay, q.by, v) - y) / r;
          if (up && rnd() > 0.35 + rise * 0.65) continue;
          const [cell, tint] = choose();
          pin(i, v, c, e, cell, z, z, rnd() * TAU, clamp((0.78 + rise * 0.32 + (rnd() - 0.5) * 0.16) * lumK, 0.12, 1.15), tintK ? tint.map((t, j) => t * tintK[j]) : tint, 1);
        }
      };
      const fallen = season === "autumn";
      put(un * 0.34, fs * 1.3, () => [ART.sprig, [255, 255, 255]], false, 0.72, fallen ? [0.8, 0.5, 0.35] : null);
      put(un * (fallen ? 0.8 : 0.74), fs * 1.15, () => pick(list), false, 1);
      put(un * 0.8, fs * 0.58, () => (fallen ? pick(["maple", "maple", "maple", "mum"]) : pick(["star", "star", "daisy"])), true, 1.12);
    });
    return skin;
  }

  function drawSpirit(s, sh, t, dt) {
    if (!s.skin) s.skin = dress(s);
    const show = s.show, body = smooth(0.42, 1, show);
    if (show <= 0) return;
    const light = season === "winter", u = sh.u, blend = light ? "lighter" : "over", F = L.flora;
    const glowCol = light ? LIGHT[s.kind] : season === "autumn" ? [255, 176, 110] : [206, 190, 255];
    // light on the ground under it and a breath of light round it
    if (s.perch === null) D.mist(s.x, spiritY(s) + u * 0.02, u * 0.95, u * 0.1, light ? glowCol : L.shaft, (light ? 0.2 : 0.14) * show);
    if (light) { for (const q of sh.parts) D.glow((q.ax + q.bx) / 2, (q.ay + q.by) / 2, (q.ra + q.rb) * 1.3, glowCol, 0.035 * q.k * show, blend); }
    else D.glow(s.x, spiritY(s) - u * (s.kind === "owl" ? 0.4 : s.kind === "rabbit" ? 0.3 : 0.8), u * 1.1, glowCol, (L.night ? 0.13 : 0.07) * show, "lighter");
    const dark = season === "autumn" ? [34, 17, 11] : [16, 30, 20], wind = Math.sin(t * 0.0009 + s.x * 0.01);
    // The far legs come first, then the dark greenery of the whole body, then its flowers limb by limb.
    const order = [], farLegs = sh.parts.map((q, i) => i).filter((i) => sh.parts[i].k <= 0.55), rest = sh.parts.map((q, i) => i).filter((i) => sh.parts[i].k > 0.55);
    for (const list of [farLegs, rest]) { if (!light) for (const i of list) if (!sh.parts[i].ant) order.push([i, 0]); for (const i of list) order.push([i, 1]); }
    for (const [i, top] of order) {
      const q = sh.parts[i], dx = q.bx - q.ax, dy = q.by - q.ay, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len, ang = Math.atan2(dy, dx);
      if (!top) {
        if (body > 0.02) for (let k = 0, n = Math.ceil(len / (Math.min(q.ra, q.rb) * 0.7 + 1)) + 1; k <= n; k++) D.disc(q.ax + dx * k / n, q.ay + dy * k / n, mix(q.ra, q.rb, k / n) * 0.96 * body, dark, 1);
        continue;
      }
      if (!light && q.ant) {
        const c = mixc([222, 208, 182], [255, 255, 255], 0.1).map((v, j) => v * (F[j] / 255) * q.k * 0.95);
        D.seg(q.ax, q.ay, q.bx, q.by, q.ra * body, q.rb * body, c.map((v) => v * 0.55), body);
        D.seg(q.ax - q.ra * 0.25, q.ay - q.ra * 0.2, q.bx - q.rb * 0.25, q.by - q.rb * 0.2, q.ra * 0.6 * body, q.rb * 0.6 * body, c, body);
      }
      for (const p of s.skin[i]) {
        const open = show >= 1 ? 1 : smooth(0, 0.4, show - p.d);
        if (open <= 0) continue;
        if (p.ox || p.oy || p.vx || p.vy) {
          p.vx += -p.ox * 2 * dt - p.vx * 1.6 * dt; p.vy += -p.oy * 2 * dt - p.vy * 1.6 * dt;
          p.ox += p.vx * dt; p.oy += p.vy * dt;
          if (Math.abs(p.ox) + Math.abs(p.oy) + Math.abs(p.vx) + Math.abs(p.vy) < 0.4) p.ox = p.oy = p.vx = p.vy = 0;
        }
        const r = mix(q.ra, q.rb, p.v), c = p.c * s.dir, x = q.ax + dx * p.v + (-uy * c + ux * p.e) * r + p.ox, y = q.ay + dy * p.v + (ux * c + uy * p.e) * r + p.oy;
        if (light) D.sprite(p.cell, x, y, p.rx * u, Math.max(0.8, p.ry * u), ang + p.turn * s.dir, p.tint, open * p.a * q.k * (0.82 + 0.18 * Math.sin(t * 0.0016 + p.tw)) * 1.15, blend);
        else {
          const m = p.lum * (q.k < 1 ? 0.35 + q.k * 0.5 : 1) * (L.night ? 0.92 : 1.02), z = p.rx * u * open;
          D.sprite(p.cell, x + wind * z * 0.05, y, z, z, p.turn + (p.ox + p.oy) * 0.01 + 0.06 * Math.sin(t * 0.0011 + p.tw), [p.tint[0] * F[0] / 255 * m, p.tint[1] * F[1] / 255 * m, p.tint[2] * F[2] / 255 * m], 1, "over");
        }
      }
    }
    if (show > 0.8) for (const [x, y] of sh.eyes) {
      const e = u * (s.kind === "owl" ? 0.034 : s.kind === "tiger" ? 0.022 : 0.02);
      if (light) { D.glow(x, y, e * 2.6, s.kind === "owl" ? [255, 220, 150] : [255, 255, 240], 0.9, blend); continue; }
      D.disc(x, y, Math.max(1.6, e), s.kind === "owl" ? [238, 176, 64] : [18, 12, 14], 1);
      if (s.kind === "owl") D.disc(x, y, e * 0.55, [18, 12, 14], 1);
      D.disc(x + e * 0.3, y - e * 0.35, Math.max(0.6, e * 0.28), [255, 255, 255], 0.9);
    }
    footfall(s, sh, t);
  }
  function scatter(s, x, y) {
    if (!s.skin) return;
    for (const part of s.skin) for (const p of part) {
      const a = Math.random() * TAU, v = 30 + Math.random() * 90;
      p.vx += Math.cos(a) * v;
      p.vy += Math.sin(a) * v - 24;
    }
    // startled, it leaves its mark on the spot
    if (TRAIL[s.kind]) for (let k = 0; k < 3; k++) TRAIL[s.kind](s, s.x + some(unitOf(s) * 0.4), spiritY(s), unitOf(s), performance.now());
  }

  /* ── what each animal leaves behind it ────────────────────────────── */

  // Bits in the air: petals, leaves, embers, foxfire, breath of mist, seeds and feathers.
  const loose = [];
  function let_go(kind, x, y, layer, o) {
    if (loose.length > 240) loose.shift();
    loose.push({ kind, x, y, layer, floor: y, age: 0, r: Math.random() * TAU, z: U * 0.006, vx: 0, vy: 0, life: 5, col: [255, 255, 255], ...o });
  }
  const PETALS = { spring: [[255, 186, 212], [255, 255, 255], [196, 160, 255]], summer: [[255, 255, 255], [150, 110, 255], [240, 80, 90], [255, 170, 90]], autumn: MAPLES, winter: [[226, 236, 255], [255, 248, 220]] };
  const any = (list) => list[(Math.random() * list.length) | 0], some = (a) => (Math.random() - 0.5) * 2 * a;
  // Light spreading over the ground from a heavy paw.
  const rings = [];
  // One ring, and one wave through the flowers, from under each paw that has just come down.
  function tread(s, feet, y, r, col, k) { for (const x of feet) { rings.push({ x, y, layer: s.layer, age: 0, r, col }); wave(x, s.layer, k); } }
  // A wave running out along the ground: the flowers rise and brighten as it passes, and the leaves overhead glow.
  const waves = [];
  let pulse = 0;
  function wave(x, layer, k) { waves.push({ x, layer, age: 0, k }); if (waves.length > 16) waves.shift(); }
  function stepWaves(dt) {
    pulse *= 1 - dt * 0.7;
    for (let k = waves.length - 1; k >= 0; k--) { waves[k].age += dt; if (waves[k].age > 5) waves.splice(k, 1); }
  }
  // How high the waves lift what grows at x.
  function swell(x, layer) {
    let up = 0;
    for (const w of waves) if (w.layer === layer) { const e = (Math.abs(x - w.x) - w.age * U * 0.24) / (U * 0.055); if (e > -3 && e < 3) up += w.k * Math.exp(-e * e) * (1 - w.age / 5); }
    return Math.min(1.4, up);
  }
  // When the stag stops, or the winter tiger, the whole bank answers and butterflies come up out of the flowers.
  function hush(s) {
    const u = unitOf(s), t = performance.now();
    wave(s.x, s.layer, 1); pulse = 1;
    rings.push({ x: s.x, y: spiritY(s), layer: s.layer, age: 0, r: u * 2.4, col: season === "winter" ? [220, 232, 255] : season === "autumn" ? [255, 196, 120] : [226, 210, 255] });
    for (let k = 0; k < 16; k++) grow(s.x + some(u * 1.1), s.layer, t + k * 90, 0.9 + Math.random() * 0.8, null, 15);
    for (let k = 0; k < 7 && flies.length < 40; k++) flies.push(newFly(s.x + some(u * 0.6), spiritY(s) - u * 0.1, flies.length, 14 + Math.random() * 8));
  }
  // Lotus on the water.
  const lotus = [];

  // Where a foot comes down (x), at the animal's feet (y), u its size, and every foot landing with it (feet). s.kind picks the trail.
  const TRAIL = {
    // the stag brings a whole meadow up behind it, and petals off its back
    stag(s, x, y, u, t) {
      for (let k = 0; k < 6; k++) grow(x + some(u * 0.36), s.layer, t + k * 110, 1.05 + Math.random() * 0.95, null, 15);
      for (let k = 0; k < 3; k++) let_go("petal", x + some(u * 0.3), y - u * (0.5 + Math.random() * 0.5), s.layer, { floor: y + some(u * 0.05), z: u * 0.022, vy: -u * 0.12, vx: some(u * 0.08), col: any(PETALS[season]) });
    },
    doe(s, x, y, u, t) {
      for (let k = 0; k < 2; k++) grow(x + some(u * 0.2), s.layer, t + k * 150, 0.62, ["pinkPlant", "lilyA"], 10);
      let_go("petal", x, y - u * 0.8, s.layer, { floor: y, z: u * 0.024, vy: -u * 0.1, col: season === "autumn" ? any(MAPLES) : [255, 196, 218] });
    },
    fawn(s, x, y, u, t) { grow(x, s.layer, t, 0.4, ["daisies"], 8); let_go("seed", x, y - u * 0.2, s.layer, { vy: -u * 0.12, vx: some(10), life: 5 }); },
    // the tiger's tread sends a ring of light through the grass and lifts embers
    tiger(s, x, y, u, t, feet = [x]) {
      tread(s, feet, y, u * 0.8, season === "winter" ? [226, 236, 255] : [255, 190, 96], 0.3);
      for (let k = 0; k < 9; k++) let_go("ember", x + some(u * 0.25), y - Math.random() * u * 0.1, s.layer, { vy: -u * (0.1 + Math.random() * 0.14), vx: some(u * 0.05), life: 2.5 + Math.random() * 2.5, z: u * 0.03, col: season === "winter" ? [255, 246, 206] : [255, 168, 66] });
      grow(x + some(u * 0.2), s.layer, t, 0.6, ["goldPlant"], 8);
    },
    // the bear shakes leaves out of the trees, and mushrooms come up in its prints
    bear(s, x, y, u, t, feet = [x]) {
      tread(s, feet, y, u * 0.55, [150, 170, 140], 0.35);
      for (let k = 0; k < 3; k++) grow(x + some(u * 0.24), s.layer, t + k * 200, 0.8 + Math.random() * 0.6, ["shroom"], 12);
      if (Math.random() < 0.5) for (let k = 0; k < 7; k++) let_go(season === "spring" ? "petal" : "leaf", x + some(u * 0.9), H * (0.16 + Math.random() * 0.2), s.layer, { floor: y + some(u * 0.06), z: u * 0.02, vy: 20 + Math.random() * 25, col: season === "autumn" ? any(MAPLES) : season === "spring" ? any(PETALS.spring) : season === "winter" ? [228, 236, 255] : [116, 160, 66] });
    },
    // the wolf walks in its own mist, with stars rising out of it
    wolf(s, x, y, u) {
      let_go("mist", x - s.dir * u * 0.2, y - u * 0.1, s.layer, { vx: -s.dir * u * 0.04, vy: -u * 0.015, z: u * 0.75, life: 7, col: [150, 190, 255] });
      for (let k = 0; k < 3; k++) let_go("ember", x + some(u * 0.4), y - Math.random() * u * 0.5, s.layer, { vy: -u * 0.06, vx: some(u * 0.03), life: 4 + Math.random() * 2, z: u * 0.03, col: [186, 214, 255] });
    },
    // the boar turns the soil and ferns uncurl
    boar(s, x, y, u, t) {
      for (let k = 0; k < 2; k++) grow(x + some(u * 0.26), s.layer, t + k * 160, 1 + Math.random() * 0.5, ["fernlet"], 12);
      let_go("petal", x, y, s.layer, { floor: y, vy: -u * 0.3, vx: some(u * 0.2), z: u * 0.014, col: [120, 86, 54] });
    },
    // foxfire: small flames that hang in the air where the fox has been
    fox(s, x, y, u) { let_go("flame", x - s.dir * u * 0.35, y - u * (0.35 + Math.random() * 0.6), s.layer, { life: 6.5, z: u * (0.09 + Math.random() * 0.06), col: season === "winter" || Math.random() < 0.3 ? [120, 190, 255] : [255, 146, 60] }); },
    // the tanuki sets leaves whirling
    tanuki(s, x, y, u) { for (let k = 0; k < 4; k++) let_go("whirl", x, y, s.layer, { r: s.ph + k * 2.1, cx: x, w: u * (0.3 + Math.random() * 0.25), vy: -u * 0.24, z: u * 0.075, life: 5, col: season === "autumn" ? any(MAPLES) : season === "winter" ? [220, 232, 255] : any([[150, 190, 70], [196, 210, 92], [236, 150, 60]]) }); },
    // the crane opens lotus on the water beside it
    crane(s, x, y, u, t) {
      ripple(x, shoreY(x) + H * (0.012 + Math.random() * 0.05), 0.7);
      if (season !== "winter" && lotus.length < 14) lotus.push({ x: x + some(u * 0.6), v: 0.16 + Math.random() * 0.62, born: t, z: U * 0.027 * Math.max(1, 620 / U) * (0.8 + Math.random() * 0.4) });
      let_go("feather", x, y - u * 0.8, s.layer, { floor: y, z: u * 0.05, vy: 6 });
    },
    squirrel(s, x, y, u, t) { if (s.beat % 2 === 0) grow(x, s.layer, t, 0.8 + Math.random() * 0.5, ["sapling"], 12); },
    // clover and dandelion clocks where the rabbit lands
    rabbit(s, x, y, u, t) {
      for (let k = 0; k < 2; k++) grow(x + some(u * 0.25), s.layer, t + k * 120, 0.62, ["daisies"], 8);
      for (let k = 0; k < 3; k++) let_go("seed", x + some(u * 0.2), y - u * 0.15, s.layer, { vy: -u * (0.12 + Math.random() * 0.15), vx: 5 + some(12), life: 6 });
    },
  };
  function footfall(s, sh, t) {
    if (s.perch !== null) { const n = Math.floor(t / 4200); if (n !== s.beat) { if (s.beat !== undefined && Math.random() < 0.45) let_go("feather", s.x + some(sh.u * 0.15), s.perch - sh.u * 0.2, s.layer, { floor: groundY(3, s.x), z: sh.u * (0.06 + Math.random() * 0.05), vx: some(sh.u * 0.5), vy: 9, life: 40, col: season === "autumn" ? [236, 196, 150] : [214, 200, 255] }); s.beat = n; } return; }
    // Walkers put a front foot and the opposite hind foot down together, each time the stride is at its longest.
    const n = s.kind === "rabbit" ? Math.floor(s.ph / TAU + 0.35) : Math.floor(s.ph / Math.PI - 0.5);
    if (n === s.beat) return;
    const first = s.beat === undefined; s.beat = n;
    if (first || s.state !== "walk") return;
    // the feet that have just landed, foremost first; what grows comes up at the front one and the hind one by turns
    const feet = s.kind === "rabbit" ? [s.x + s.dir * sh.u * 0.1] : sh.parts.filter((q) => q.foot > 0).map((q) => q.bx).sort((a, b) => (b - a) * s.dir);
    const x = feet[n % 2 ? 0 : feet.length - 1];
    if (x > -PAD && x < W + PAD) TRAIL[s.kind](s, x, spiritY(s), sh.u, t, feet);
  }

  function drawRings(layer, dt) {
    for (let k = rings.length - 1; k >= 0; k--) {
      const g = rings[k]; if (g.layer !== layer) continue;
      g.age += dt; const v = g.age / 2.2; if (v >= 1) { rings.splice(k, 1); continue; }
      const r = g.r * (0.12 + 0.88 * (1 - (1 - v) * (1 - v)));
      D.sprite(ART.ring, g.x, g.y, r, r * 0.17, 0, g.col, 0.75 * (1 - v) * (1 - v), "lighter");
    }
  }
  function drawLoose(layer, t, dt) {
    const F = L.flora, winter = season === "winter";
    for (let k = loose.length - 1; k >= 0; k--) {
      const p = loose[k];
      if (p.layer !== layer) continue;
      p.age += dt;
      const v = p.age / p.life, fade = smooth(0, 0.08, v) * (1 - smooth(0.6, 1, v));
      if (v >= 1) { loose.splice(k, 1); continue; }
      const lit = () => p.col.map((q, j) => q * F[j] / 255);
      if (p.kind === "ember" || p.kind === "seed") {
        p.vx += some(30) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind === "ember") { const tw = 0.7 + 0.3 * Math.sin(t * 0.006 + p.r); D.glow(p.x, p.y, p.z * 1.6, p.col, 0.8 * fade * tw, "lighter"); D.glow(p.x, p.y, p.z * 0.5, [255, 255, 240], 0.9 * fade * tw, "lighter"); }
        else { p.r += dt * 0.5; D.sprite(ART.seed, p.x, p.y, p.z * 1.5, p.z * 1.5, Math.sin(p.r) * 0.6, winter ? [220, 232, 255] : F, 0.85 * fade, "over"); }
      } else if (p.kind === "mist") {
        p.x += p.vx * dt; p.y += p.vy * dt;
        D.mist(p.x, p.y, p.z * (0.7 + v * 1.3), p.z * 0.24 * (0.7 + v), p.col, 0.34 * fade);
      } else if (p.kind === "flame") {
        const y = p.y + Math.sin(t * 0.0013 + p.r) * p.z * 0.5, x = p.x + Math.sin(t * 0.0009 + p.r * 2) * p.z * 0.4, f = 0.9 + 0.1 * Math.sin(t * 0.011 + p.r) + 0.06 * Math.sin(t * 0.023 + p.r);
        D.glow(x, y, p.z * 2.6, p.col, 0.24 * fade, "lighter");
        D.sprite(ART.flame, x, y, p.z * 0.8 * (1.9 - f), p.z * f * 1.1, Math.sin(t * 0.004 + p.r) * 0.12, p.col, fade, "lighter");
      } else if (p.kind === "whirl") {
        // round and up, passing behind and in front of its own middle
        p.r += dt * 3.2; p.y += p.vy * dt * (1 - v * 0.4);
        const w = p.w * (0.5 + v), x = p.cx + Math.cos(p.r) * w, y = p.y + Math.sin(p.r) * w * 0.22, c = Math.cos(p.r * 1.3), s = Math.sin(p.r * 1.3), z = p.z, m = 0.7 + 0.3 * Math.sin(p.r);
        D.tile(ART.maple, x - (c * m - s) * z, y - (s * m + c) * z, c * m * z * 2, s * m * z * 2, -s * z * 2, c * z * 2, lit().map((q) => q * (0.7 + 0.3 * Math.sin(p.r))), fade, "over");
      } else {
        // petals, leaves and feathers come down and lie a while
        const down = p.y >= p.floor && p.vy >= 0;
        if (!down) { p.vy += ((p.kind === "feather" ? 9 : 16 + p.z) - p.vy) * dt * 1.4; p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.age * 1.7 + p.r) * (p.kind === "feather" ? 16 : 9)) * dt; p.vx *= 1 - dt; p.r += dt * (p.kind === "feather" ? 0.4 : 1); p.life = Math.max(p.life, p.age + 4); }
        const a = p.kind === "feather" ? Math.sin(p.age * 1.7) * 0.5 + 1.2 : p.r, c = Math.cos(a), s = Math.sin(a), f = down ? 0.4 : 0.4 + 0.6 * Math.abs(Math.cos(p.age * 1.9)), z = p.z;
        D.tile(p.kind === "feather" ? ART.feather : p.kind === "leaf" && season !== "autumn" ? ART.petal : season === "autumn" ? ART.maple : ART.petal, p.x - (c - s) * z, p.y - (s + c) * z * f, c * z * 2, s * z * 2 * f, -s * z * 2, c * z * 2 * f, winter ? p.col : lit(), fade, "over");
      }
    }
  }
  function drawLotus(t) {
    for (let k = lotus.length - 1; k >= 0; k--) {
      const f = lotus[k], age = (t - f.born) / 1000; if (age > 19) { lotus.splice(k, 1); continue; }
      const y0 = shoreY(f.x), y = mix(y0, H, f.v); if (y > groundY(4, f.x) - 4) continue;
      const pad = smooth(0, 1.6, age) * (1 - smooth(16, 19, age)), open = smooth(1.2, 4, age) * (1 - smooth(14, 17, age)), z = f.z * (0.7 + f.v), F = L.flora;
      D.sprite(ART.pad, f.x, y, z * 1.5 * pad, z * 0.55 * pad, 0, F.map((v) => v * 0.8), 1, "over");
      if (open > 0.02) {
        if (L.night) D.glow(f.x, y - z * 0.4, z * 2, [255, 190, 220], 0.2 * open, "lighter");
        D.plant(ART.lotus, f.x, y + z * 0.22, z * 1.7 * (0.4 + 0.6 * open), z * 1.7 * open, 0, L.night ? [226, 206, 226] : F, 1);
      }
    }
  }

  // A tree the great ones brush past breaks into blossom: it climbs the bark in two winding vines, holds, then falls away.
  const vines = [];
  function placeVines() {
    vines.length = 0;
    const R = rng(303), kinds = { spring: ["pink", "white", "star", "violet"], summer: ["violet", "star", "rose", "daisy", "blue"], autumn: ["maple", "maple", "mum"], winter: ["streak"] }[season];
    for (const i of [2, 3]) for (const tr of layers[i].trees) {
      const n = i === 3 ? 620 : 340, spots = [], N = tr.left.length - 1;
      for (let k = 0; k < n; k++) {
        const v = (k + R()) / n * 0.62, vine = k % 2, a = v * 12 + vine * Math.PI + tr.seed + (R() + R() - 1) * 1.5; if (Math.cos(a) < -0.15) continue;
        const s = v * N, q = Math.min(N - 1, Math.floor(s)), fr = s - q, xl = mix(tr.left[q][0], tr.left[q + 1][0], fr), xr = mix(tr.right[q][0], tr.right[q + 1][0], fr);
        const name = kinds[(R() * kinds.length) | 0];
        spots.push({ v: v / 0.62, x: mix(xl, xr, 0.5 + 0.48 * Math.sin(a)) + (R() - 0.5) * tr.w * 0.06, y: mix(tr.left[q][1], tr.left[q + 1][1], fr) + (R() - 0.5) * tr.w * 0.2, z: tr.w * (i === 3 ? 0.105 : 0.125) * (0.6 + R() * 0.7) * (R() < 0.35 ? 0.6 : 1), r: R() * TAU, turn: -0.5 * Math.cos(a) - 1, cell: ART[name], leaf: R() < 0.3, tint: name === "maple" ? MAPLES[(R() * 5) | 0] : [255, 255, 255], lum: 0.62 + 0.4 * R(), off: R() });
      }
      vines.push({ layer: i, x: tr.x, w: tr.w, spots, up: 0, hold: 0 });
    }
  }
  function drawVines(layer, t, dt) {
    const winter = season === "winter", F = L.flora;
    for (const vn of vines) {
      if (vn.layer !== layer) continue;
      for (const s of spirits) if ((s.kind === "stag" || s.kind === "doe" || (s.kind === "tiger" && winter)) && s.layer === layer && s.show > 0.7 && s.state !== "away" && Math.abs(s.x - vn.x) < vn.w * 0.9 + unitOf(s) * 0.3) vn.hold = 11;
      vn.hold -= dt;
      const was = vn.up; vn.up = clamp(vn.up + (vn.hold > 0 ? dt / 5 : -dt / 5), 0, 1);
      if (vn.up <= 0) continue;
      const falling = vn.up < was;
      for (const p of vn.spots) {
        const k = vn.hold > 0 ? smooth(0, 0.16, vn.up * 1.16 - p.v) : smooth(p.off * 0.9, p.off * 0.9 + 0.05, vn.up);
        if (k <= 0) continue;
        if (falling && k < 0.5 && !p.gone) { p.gone = true; if (Math.random() < 0.3) let_go("petal", p.x, p.y, layer, { floor: groundY(layer, p.x) + H * 0.02 * Math.random(), z: p.z * 0.6, col: winter ? [226, 236, 255] : any(PETALS[season]) }); }
        if (!falling) p.gone = false;
        if (winter) { D.sprite(ART.streak, p.x, p.y, p.z * 2.2 * k, p.z * 0.3, p.turn, [214, 230, 255], 0.75 * k * p.lum, "lighter"); continue; }
        const m = p.lum * (L.night ? 0.95 : 1), z = p.z * k;
        if (p.leaf) D.sprite(ART.sprig, p.x, p.y, z * 1.4, z * 1.4, p.r, F.map((v) => v * m * 0.8), 1, "over");
        D.sprite(p.cell, p.x, p.y, z, z, p.r + 0.05 * Math.sin(t * 0.001 + p.r), [p.tint[0] * F[0] / 255 * m, p.tint[1] * F[1] / 255 * m, p.tint[2] * F[2] / 255 * m], 1, "over");
      }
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
    for (let k = 0; k < (W < 700 ? 5 : 9); k++) {
      const layer = 2, x = R() * W;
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

  // A plant that opens, stands a while and fades: under a tap, or in the tracks of an animal.
  function grow(x, layer, born, size, cells, life) {
    const kinds = cells || { spring: ["lilyA", "pinkPlant", "violetPlant"], summer: ["lilyB", "violetPlant", "rosePlant"], autumn: ["goldPlant", "goldPlant", "rosePlant"], winter: ["lilyA"] }[season];
    if (season === "winter" && !cells && Math.random() < 0.5) return;
    if (flowers.length > 220) flowers.shift();
    // where many come up together each shines less, or in the snow they would add up to a white blaze
    let crowd = 0;
    for (const f of flowers) if (f.layer === layer && Math.abs(f.x - x) < U * 0.035) crowd++;
    flowers.push({ x, layer, born, life: life || 9, thin: 1 / (1 + crowd * 0.3), off: Math.random(), h: U * 0.05 * Math.max(1, 620 / U) * size * (0.75 + Math.random() * 0.5) * REACH[layer], cell: ART[kinds[(Math.random() * kinds.length) | 0]], sw: Math.random() * TAU });
  }
  function bloom(x, y) {
    // On the water a tap sends out rings. On the ground a small tight cluster of flowers grows at the nearest rise.
    // Above the farthest ground is air, so it only stirs the motes.
    if (inWater(x, y)) ripple(x, y, 1);
    else if (y >= groundY(1, x) - H * 0.02) {
      let layer = y > groundY(4, x) ? 4 : 3;
      for (let i = 1; i < 3; i++) if (y < groundY(i + 1, x)) { layer = i; break; }
      for (let k = 0; k < 7; k++) grow(x + (k - 3) * U * 0.011 * (0.7 + Math.random() * 0.6), layer, performance.now() + k * 90, 1);
    }
    for (const m of motes) {
      const dx = m.x - x, dy = m.y - y, d = Math.hypot(dx, dy);
      if (d < U * 0.3) { m.vx += (dx / (d || 1)) * 40; m.vy += (dy / (d || 1)) * 40; }
    }
  }

  // front: only those growing nearer to us than the great animals walk, or only the ones behind.
  function drawFlowers(layer, t, front) {
    for (const f of flowers) {
      if (f.layer !== layer || (f.off > 0.45) !== front) continue;
      const age = (t - f.born) / 1000;
      if (age < 0) continue;
      const g = smooth(0, 1.8, age) * (0.85 + 0.15 * smooth(1.2, 2.6, age)), fade = 1 - smooth(f.life - 3, f.life, age), h = f.h * g, y = groundY(layer, f.x) + H * (0.006 + 0.024 * f.off) * REACH[layer], glow = f.cell === ART.shroom;
      if (season === "winter") {
        // in the snow everything comes up as frost
        D.glow(f.x, y - h * 0.3, h * 0.8, [190, 214, 255], 0.05 * fade * f.thin, "lighter");
        D.sprite(ART.frost, f.x, y, h * 0.85, h * 0.27, f.sw, [200, 220, 255], 0.26 * fade * f.thin, "lighter");
        D.sprite(ART.frost, f.x, y - h * 0.42, h * 0.4, h * 0.4, f.sw + t * 0.0001, [226, 236, 255], 0.42 * fade * f.thin, "lighter");
        continue;
      }
      if (glow && L.night) D.glow(f.x, y - h * 0.5, h * 1.1, [255, 150, 90], 0.22 * fade, "lighter");
      D.plant(f.cell, f.x, y, h * 0.95, h, Math.sin(t * 0.0009 + f.sw) * h * (glow ? 0.01 : 0.06), L.flora, fade);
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
    for (let k = 0; k < n; k++) fall.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * TAU, v: 8 + Math.random() * 14, s: 0.6 + Math.random() * 0.8, c: (Math.random() * 5) | 0 });
  }

  /* ── the bank: flowers, grasses and fallen leaves by the water ────── */

  const plants = [];
  function placeBank() {
    plants.length = 0;
    const R = rng(77), span = W + PAD * 2, big = Math.max(1, 620 / U);
    const put = (cell, x, y, h, layer, lum, o) => plants.push({ cell, x, y, h, w: h * 0.95, layer, lum, sw: R() * TAU, tint: [255, 255, 255], flat: false, ...o });
    const light = (x) => 0.5 + 0.55 * Math.exp(-(((x / W - 0.52) / 0.3) ** 2));
    const FL = { spring: ["lilyA", "lilyB", "pinkPlant", "violetPlant"], summer: ["lilyA", "lilyB", "violetPlant", "rosePlant"], autumn: ["goldPlant", "lilyB", "goldPlant", "goldPlant"], winter: ["snowPlant"] }[season];
    const GR = season === "autumn" ? ["dryA", "dryB"] : season === "winter" ? ["snowPlant"] : ["grassA", "grassB"];
    const n = Math.round(clamp(span / (U * 0.0062), 60, 330)), lush = season === "spring" || season === "summer";
    for (let k = 0; k < n; k++) {
      const x = -PAD + ((k + R()) / n) * span, v = Math.pow(R(), 0.7), y = mix(groundY(3, x) + H * 0.004, shoreY(x) + 1, v), s = U * 0.03 * big * (0.7 + 0.5 * v);
      // grass along the edge, flowers in drifts: white all along, colours gathered in the light where the great spirits walk
      const dry = season === "autumn" && noise1(x / (W * 0.045), 47) + R() * 0.7 < 0.42;
      if (!dry) put(ART[GR[(R() * GR.length) | 0]], x, y + 1, s * (season === "autumn" ? 1 + R() * 0.7 : season === "winter" ? 0.7 + R() * 0.4 : 0.75 + R() * 0.6), 3, light(x) * (0.55 + 0.3 * R()));
      const drift = noise1(x / (W * 0.07), 41) + R() * 0.9 - 0.2, hue = noise1(x / (W * 0.11) + 9, 43) + R() * 0.8 - 0.55 + 0.7 * Math.exp(-(((x / W - 0.45) / 0.2) ** 2));
      if (drift > (lush ? -0.35 : season === "autumn" ? 0.75 : 9)) put(ART[hue > 0.25 ? FL[2 + ((R() * 2) | 0)] : FL[(R() * 2) | 0]], x + R() * 8, y + 2, s * (0.95 + R() * 0.55), 3, light(x) * (0.95 + 0.35 * R()));
    }
    // taller ones on the near bank, only at the sides so the water stays open
    for (let k = 0; k < 46; k++) {
      const side = k % 2, x = side ? W * (0.74 + R() * 0.3) : W * (0.3 - R() * 0.34), y = groundY(4, x) + H * (0.01 + R() * 0.07), s = U * 0.062 * Math.max(1, 480 / U);
      put(ART[R() < 0.45 ? GR[(R() * GR.length) | 0] : FL[(R() * FL.length) | 0]], x, y, s * (0.7 + R() * 0.6), 4, 0.42 + 0.3 * R());
    }
    // fallen leaves or petals lying on the ground
    if (season === "autumn" || season === "spring") for (let k = 0; k < (season === "autumn" ? 760 : 130); k++) {
      const layer = R() < 0.72 ? 3 : 4, x = -PAD + R() * span, y = layer === 3 ? mix(groundY(3, x), shoreY(x), Math.sqrt(R())) : groundY(4, x) + R() * H * 0.1, z = U * 0.0062 * big * (layer === 4 ? 1.9 : 1) * (0.7 + R() * 0.6);
      put(season === "autumn" ? ART.maple : ART.petal, x, y, z, layer, light(x) * (0.55 + 0.6 * R()), { flat: true, tint: season === "autumn" ? MAPLES[(R() * 5) | 0] : [255, 178, 206] });
    }
    plants.sort((a, b) => a.y - b.y || b.flat - a.flat);
  }
  function drawPlants(layer, t, y0, y1) {
    const F = L.flora;
    // the bank leans aside for whoever is passing, and lights up round them
    const near = spirits.filter((s) => s.layer === layer && s.perch === null && s.show > 0.3 && s.state !== "away").map((s) => ({ x: s.x, r: unitOf(s) * 0.62, push: s.state === "walk" ? s.dir : 0 }));
    for (const p of plants) {
      if (p.layer !== layer) continue;
      const rel = layer === 3 ? p.y - groundY(3, p.x) : 0; if (rel < y0 || rel >= y1) continue;
      let bow = 0, warm = 0;
      for (const q of near) { const v = (p.x - q.x) / q.r; if (v > -2 && v < 2) { const e = Math.exp(-v * v * 1.6); warm = Math.max(warm, e); bow += e * (q.push * 0.7 + v * 0.5); } }
      const up = p.flat ? 0 : swell(p.x, layer), m = p.lum * (1 + warm * 0.4 + up * 0.7), col = [p.tint[0] * F[0] / 255 * m, p.tint[1] * F[1] / 255 * m, p.tint[2] * F[2] / 255 * m];
      if (p.flat) { const c = Math.cos(p.sw), s = Math.sin(p.sw), z = p.h; D.tile(p.cell, p.x - (c - s) * z, p.y - (s + c) * z * 0.42, c * z * 2, s * z * 0.84, -s * z * 2, c * z * 0.84, col, 1, "over"); }
      else D.plant(p.cell, p.x, p.y, p.w * (1 + up * 0.25), p.h * (1 + up * 0.5), Math.sin(t * 0.0007 + p.x * 0.012 + p.sw * 0.3) * p.h * (season === "winter" ? 0.015 : 0.05) + bow * p.h * 0.32, col, 1);
    }
  }

  // Leaves and petals floating on the water.
  const floats = [];
  function placeFloats() {
    floats.length = 0;
    if (season !== "autumn" && season !== "spring") return;
    const R = rng(12);
    for (let k = 0; k < (W < 700 ? 16 : 38); k++) floats.push({ x: R() * W, v: 0.06 + R() * 0.85, r: R() * TAU, z: U * 0.0062 * Math.max(1, 620 / U) * (0.8 + R() * 0.6), col: season === "autumn" ? MAPLES[(R() * 5) | 0] : [255, 190, 214] });
  }
  function drawFloats(t, dt) {
    for (const f of floats) {
      f.x += 1.6 * dt; if (f.x > W + 20) f.x = -20;
      const y0 = shoreY(f.x), y = mix(y0, H, f.v) + Math.sin(t * 0.0006 + f.r) * 1.2; if (y > groundY(4, f.x) + 6) continue;
      const a = f.r + Math.sin(t * 0.0002 + f.r) * 0.6, c = Math.cos(a), s = Math.sin(a), z = f.z * (0.7 + f.v), q = 0.38;
      D.tile(season === "autumn" ? ART.maple : ART.petal, f.x - (c - s) * z, y - (s + c) * z * q, c * z * 2, s * z * 2 * q, -s * z * 2, c * z * 2 * q, f.col.map((v, j) => v * L.flora[j] / 255 * 0.72), 1, "over");
    }
  }

  // Rings spreading on the water: where, how old, how strong.
  const ripples = [];
  function ripple(x, y, k) { if (season === "winter") return; ripples.unshift({ x, y, age: 0, k }); if (ripples.length > 6) ripples.pop(); }

  /* ── butterflies ──────────────────────────────────────────────────── */

  const flies = [];
  const FLY_COLS = [[255, 126, 46], [92, 214, 236], [132, 98, 255], [128, 240, 190], [255, 150, 196]], FLY_ICE = [[214, 232, 255], [180, 206, 255], [255, 246, 214]];
  function placeFlies() {
    flies.length = 0;
    for (let k = 0; k < (season === "winter" ? 7 : W < 700 ? 9 : 18); k++) flies.push(newFly(Math.random() * W, H * (0.3 + Math.random() * 0.45), k));
  }
  function newFly(x, y, c, life) { return { x, y, vx: 0, vy: 0, a: Math.random() * TAU, f: Math.random() * TAU, z: U * (0.0052 + Math.random() * 0.0042) * Math.max(1, 700 / U), s: Math.random() * 90, c, life: life || 1e9, age: 0 }; }
  function drawFlies(t, dt) {
    const cols = season === "winter" ? FLY_ICE : FLY_COLS;
    for (let k = flies.length - 1; k >= 0; k--) if ((flies[k].age += dt) > flies[k].life) flies.splice(k, 1);
    for (const b of flies) {
      // each follows its own slow curve, drawn a little toward the flowers, the great spirit and a finger on the screen
      const n = t * 0.00012 + b.s, home = spirits[b.c % 3 === 0 ? 0 : b.c % Math.max(1, spirits.length)];
      let tx = W * (0.5 + 0.55 * noise1(n, 51)), ty = H * (0.5 + 0.26 * noise1(n + 40, 52));
      if (home && b.c % 2 === 0 && home.state !== "away") { tx = mix(tx, home.x, 0.75); ty = mix(ty, spiritY(home) - unitOf(home) * 0.9, 0.6); }
      if (pointer.active && Math.hypot(pointer.x - b.x, pointer.y - b.y) < U * 0.3) { tx = pointer.x + Math.cos(t * 0.001 + b.s) * U * 0.06; ty = pointer.y - U * 0.03 + Math.sin(t * 0.0013 + b.s) * U * 0.05; }
      b.vx += ((tx - b.x) * 0.10 + noise1(t * 0.0011 + b.s, 53) * 46 - b.vx * 0.9) * dt;
      b.vy += ((ty - b.y) * 0.12 + noise1(t * 0.0013 + b.s, 54) * 52 - b.vy * 0.9) * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.f += dt * (7 + 4 * Math.max(0, noise1(t * 0.0006 + b.s, 55)));
      let d = Math.atan2(b.vy * 0.5 - 14, b.vx) - b.a; d = Math.atan2(Math.sin(d), Math.cos(d)); b.a += d * Math.min(1, dt * 2.5);
      const col = cols[b.c % cols.length], ux = Math.cos(b.a), uy = Math.sin(b.a), flap = Math.sin(b.f), z = b.z * smooth(0, 1, b.age) * smooth(0, 2, b.life - b.age);
      D.glow(b.x, b.y, z * 3.2, col, L.night ? 0.16 : 0.08, "lighter");
      for (const side of [-1, 1]) {
        // a wing hinged on the body: it narrows and lifts as it beats
        const open = side < 0 ? 0.25 + 0.75 * Math.abs(flap) : 0.2 + 0.62 * Math.abs(flap), nx = -uy * side * open * z * 1.7 + ux * z * 0.15, ny = ux * side * open * z * 1.7 - z * 0.75 * (1 - Math.abs(flap));
        const k = side < 0 ? 1 : 0.78;
        D.tile(ART.wing, b.x + ux * z * 0.95, b.y + uy * z * 0.95, nx, ny, -ux * z * 1.9, -uy * z * 1.9, col.map((v) => v * k), 1, "over");
      }
    }
  }

  /* ── leaves, ferns and vines at different depths, cut out with alpha so the wood shows between them ─ */

  // Hanging vines: a chain of leafy lengths that swing, each a little behind the one above.
  const ropes = [];
  // Boughs and fronds close to the viewer. They frame the picture and slide past quickest as the view shifts.
  const near = [];
  function placeNear() {
    ropes.length = near.length = 0;
    const R = rng(808), big = Math.max(1, 640 / U), winter = season === "winter";
    const rope = (x, layer, len, wd, lum) => ropes.push({ x, layer, n: 2 + Math.floor(R() * 4), len, wd, lum, ph: R() * TAU, tone: R() });
    for (const [layer, n] of [[2, 4], [3, 3], [4, 4]]) for (let k = 0; k < (winter ? n - 2 : n); k++) {
      // none right in front of the light
      let x = layer === 4 ? (k % 2 ? W * (0.84 + R() * 0.15) : W * (0.01 + R() * 0.13)) : W * ((k + 0.15 + R() * 0.7) / n);
      if (layer < 4 && Math.abs(x / W - SUN[0]) < 0.07) x += W * 0.1;
      rope(x, layer, H * [0, 0, 0.055, 0.07, 0.085][layer] * (0.8 + R() * 0.4), U * [0, 0, 0.03, 0.045, 0.07][layer] * big, [0, 0, 0.5, 0.62, 0.42][layer]);
    }
    const put = (cell, x, y, a, len, wd, lum) => near.push({ cell, x, y, a, len, wd, lum, ph: R() * TAU, tone: R() });
    for (const side of [0, 1]) {
      const X = (v) => (side ? W * (1 - v) : W * v), s = side ? -1 : 1;
      for (let k = 0; k < 4; k++) put(winter ? ART.snowBough : ART.bough, X(-0.03 + k * 0.055 + R() * 0.02), -H * 0.03 + (k ? 0 : H * 0.12), Math.PI / 2 - s * (1 - k * 0.24 + R() * 0.25), U * (0.16 + R() * 0.09) * big, U * (0.1 + R() * 0.03) * big, 0.2 + R() * 0.22);
      for (let k = 0; k < 4; k++) put(ART.bigFern, X(-0.015 + k * 0.012 + R() * 0.01), H * (1.05 + R() * 0.02), -Math.PI / 2 + s * (-0.1 + k * 0.36 + R() * 0.12), U * (0.2 + R() * 0.07) * big, U * (0.11 + R() * 0.02) * big, 0.3 + R() * 0.28);
    }
  }
  // A picture whose stem is at the foot of its cell, standing at (x, y) and pointing along a.
  function limbTile(cell, x, y, a, len, wd, col, al) {
    const c = Math.cos(a), s = Math.sin(a);
    D.tile(cell, x + c * len + s * wd * 0.5, y + s * len - c * wd * 0.5, -s * wd, c * wd, -c * len, -s * len, col, al, "over");
  }
  // Leaf colour here and now: the season's two greens, reds or pinks, lit from the clearing.
  const leafTone = (tone, lum) => { const w = season === "winter", c = w ? [206, 216, 240] : season === "spring" ? mixc([92, 150, 66], [150, 190, 96], tone) : season === "autumn" ? mixc([150, 74, 34], [206, 132, 52], tone) : mixc(LEAF[season][0], LEAF[season][1], tone); return c.map((v, j) => v * L.flora[j] / 255 * lum * (L.night ? 0.62 : 1)); };
  function drawRopes(layer, t) {
    for (const r of ropes) {
      if (r.layer !== layer) continue;
      let x = r.x, y = -H * 0.02;
      const lit = r.lum * (0.6 + 0.9 * Math.exp(-(((x / W - SUN[0]) / 0.24) ** 2)));
      for (let k = 0; k < r.n; k++) {
        const a = Math.PI / 2 + Math.sin(t * 0.00055 + r.ph - k * 0.55) * 0.035 * (k + 1) + Math.sin(t * 0.0013 + r.ph * 2 - k * 0.8) * 0.012 * k, last = k === r.n - 1;
        // each length hangs from the end of the one before; the last tapers
        limbTile(last ? ART.vineEnd : ART.vine, x, y, a, r.len * 1.06, r.wd, leafTone(r.tone, lit * (0.8 + 0.2 * (k / r.n))), 1);
        x += Math.cos(a) * r.len; y += Math.sin(a) * r.len;
      }
    }
  }
  function drawNear(t) {
    for (const p of near) limbTile(p.cell, p.x, p.y, p.a + Math.sin(t * 0.0006 + p.ph) * 0.03 + Math.sin(t * 0.0017 + p.ph * 3) * 0.008, p.len, p.wd, p.cell === ART.snowBough ? L.flora.map((v) => v * p.lum * 1.8) : leafTone(p.tone * 0.7, p.lum * (season === "winter" ? 1.5 : 1.25)), 1);
  }

  /* ── drawing: the same picture on WebGL or on the 2D canvas ──────── */

  // The two colours the season gives the leaves; the wood itself stays dark.
  const LEAF = { spring: [[96, 150, 62], [250, 150, 190]], summer: [[66, 124, 50], [156, 178, 74]], autumn: [[188, 40, 24], [240, 146, 44]], winter: [[120, 136, 160], [206, 216, 236]] };
  const OPS = { over: "source-over", lighter: "lighter", screen: "screen" };

  // How much of the wood is pressed into the strip of water, and the water's own dark colour.
  const SQUEEZE = 2.5;
  const waterCol = () => mixc(mixc(L.tree, [2, 5, 8], 0.55), L.fog, season === "winter" ? 0.3 : 0.06);
  // For the 2D canvas: pictures from the sheet, small and already tinted, kept for the next time.
  const stamps = new Map();
  function stamp(cell, col) {
    const q = col.map((v) => clamp(Math.round(v / 32), 0, 8)), key = cell + ":" + q.join();
    let im = stamps.get(key);
    if (im) return im;
    if (stamps.size > 900) stamps.clear();
    im = document.createElement("canvas"); im.width = im.height = 96;
    const c = im.getContext("2d"), sx = (cell % ART_N) * ART_CELL, sy = Math.floor(cell / ART_N) * ART_CELL;
    c.drawImage(art, sx, sy, ART_CELL, ART_CELL, 0, 0, 96, 96);
    c.globalCompositeOperation = "multiply"; c.fillStyle = rgba(q.map((v) => Math.min(255, v * 32))); c.fillRect(0, 0, 96, 96);
    c.globalCompositeOperation = "destination-in"; c.drawImage(art, sx, sy, ART_CELL, ART_CELL, 0, 0, 96, 96);
    stamps.set(key, im);
    return im;
  }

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
      shaft(x0, y0, w0, x1, y1, w1, a, col) {
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 1;
        // a few beams inside one another, so the sides are soft
        for (let k = 1; k <= 3; k++) {
          const sg = ctx.createLinearGradient(0, y0, 0, y1), e = k / 3.4;
          sg.addColorStop(0, rgba(col, 0)); sg.addColorStop(0.2, rgba(col, a / 3)); sg.addColorStop(0.45, rgba(col, a / 3)); sg.addColorStop(1, rgba(col, 0));
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(x0 - w0 * e, y0); ctx.lineTo(x0 + w0 * e, y0); ctx.lineTo(x1 + w1 * e, y1); ctx.lineTo(x1 - w1 * e, y1);
          ctx.closePath();
          ctx.fill();
        }
      },
      rect(x, y, w, h, col) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = rgba(col);
        ctx.fillRect(x, y, w, h);
      },
      shift(dx) { ctx.setTransform(DPR, 0, 0, DPR, dx * DPR, 0); },
      // One picture from the sheet as a slanted tile: its top left corner and the two sides leading from it.
      tile(cell, x, y, ux, uy, vx, vy, col, a, blend) {
        const im = stamp(cell, col), z = im.width;
        ctx.globalCompositeOperation = OPS[blend];
        ctx.globalAlpha = clamp(a, 0, 1);
        ctx.save();
        ctx.transform(ux / z, uy / z, vx / z, vy / z, x, y);
        ctx.drawImage(im, 0, 0);
        ctx.restore();
      },
      sprite(cell, x, y, rx, ry, rot, col, a, blend) { const c = Math.cos(rot), s = Math.sin(rot); this.tile(cell, x - c * rx + s * ry, y - s * rx - c * ry, c * rx * 2, s * rx * 2, -s * ry * 2, c * ry * 2, col, a, blend); },
      plant(cell, x, y, w, h, sway, col, a) { this.tile(cell, x - w / 2 + sway, y - h, w, 0, -sway, h, col, a, "over"); },
      seg(x0, y0, x1, y1, r0, r1, col, a) {
        const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = a; ctx.fillStyle = rgba(col);
        ctx.beginPath(); ctx.moveTo(x0 + nx * r0, y0 + ny * r0); ctx.lineTo(x1 + nx * r1, y1 + ny * r1); ctx.lineTo(x1 - nx * r1, y1 - ny * r1); ctx.lineTo(x0 - nx * r0, y0 - ny * r0); ctx.arc(x0, y0, r0, 0, TAU); ctx.fill();
      },
      veil(y0, y1, col, a) {
        const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, rgba(col, 0)); g.addColorStop(1, rgba(col, a));
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(-PAD, y0, W + PAD * 2, y1 - y0);
      },
      water(t, dx) {
        // the wood upside down in the water, pressed into the strip, one narrow column at a time
        const cw = 6; ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1; ctx.setTransform(1, 0, 0, 1, 0, 0);
        const mirror = this.mirror || (this.mirror = document.createElement("canvas")); if (mirror.width !== canvas.width || mirror.height !== canvas.height) { mirror.width = canvas.width; mirror.height = canvas.height; }
        mirror.getContext("2d").drawImage(canvas, 0, 0);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
        for (let x = 0; x < W; x += cw) {
          const y = shoreY(x - dx), h = H - y, sh = Math.min(y, h * SQUEEZE), wob = season === "winter" ? 0 : Math.sin(t * 0.0008 + x * 0.05) * 1.5;
          ctx.save(); ctx.translate(0, y); ctx.scale(1, -1); ctx.drawImage(mirror, clamp(x + wob, 0, W - cw) * DPR, (y - sh) * DPR, cw * DPR, sh * DPR, x, -h, cw + 0.5, h); ctx.restore();
        }
        const g = ctx.createLinearGradient(0, H * 0.8, 0, H), w = waterCol(); g.addColorStop(0, rgba(w, 0.3)); g.addColorStop(1, rgba(w, 0.72));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 8) ctx.lineTo(x, shoreY(x - dx)); ctx.lineTo(W, H); ctx.fill();
        ctx.strokeStyle = rgba(L.shaft); ctx.lineWidth = 1;
        for (const r of ripples) for (let k = 0; k < 3; k++) { const q = r.age * 34 - k * 11; if (q < 2) continue; ctx.globalAlpha = 0.3 * r.k * Math.max(0, 1 - r.age / 4); ctx.beginPath(); ctx.ellipse(r.x + dx, r.y, q, q * 0.36, 0, 0, TAU); ctx.stroke(); }
      },
      cap(x, y, rx, ry, col) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.fillStyle = rgba(col);
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, Math.PI, TAU);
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
    // edge m.y pixels wide, 3 mist (fading out softly from the middle), 4 a beam
    // of light, soft along both sides.
    // Look 5 is a picture from the sheet of flowers and leaves, vM.y saying which.
    const shapes = program(VS, `uniform sampler2D art; varying vec2 vUv; varying vec4 vC; varying vec2 vM;
      void main() {
        float d = length(vUv), a = vC.a, id = floor(vM.y + 0.5);
        vec4 pic = texture2D(art, (vec2(mod(id, 8.0), floor(id / 8.0)) + 0.5 + clamp(vUv, -1.0, 1.0) * 0.494) / 8.0);
        if (vM.x > 4.5) { gl_FragColor = vec4(min(pic.rgb * vC.rgb, pic.aaa), pic.a) * a; return; }
        if (vM.x > 0.5 && vM.x < 1.5) a *= d < 0.25 ? mix(1.0, 0.45, d / 0.25) : d < 0.6 ? mix(0.45, 0.1, (d - 0.25) / 0.35) : mix(0.1, 0.0, clamp((d - 0.6) / 0.4, 0.0, 1.0));
        else if (vM.x > 1.5 && vM.x < 2.5) a *= clamp((1.0 - d) * vM.y + 0.5, 0.0, 1.0);
        else if (vM.x > 2.5 && vM.x < 3.5) { float e = max(0.0, 1.0 - d); a *= e * e * (3.0 - 2.0 * e); }
        else if (vM.x > 3.5) { float e = 1.0 - abs(vUv.x); a *= e * e * (3.0 - 2.0 * e); }
        gl_FragColor = vec4(vC.rgb * a, a);
      }`);
    // A tree layer: red is the trees and ground, green the lit edge of the trunks, blue the ground for snow.
    const layerP = program(VS, `uniform sampler2D tex, det; uniform vec3 col, fog, rim, snowHi, snowLo, lit, leafA, leafB, leafLit, moss; uniform vec2 sun; uniform float fogA, g0, g1, winter, glow, time;
      varying vec2 vUv;
      void main() {
        // the leaves overhead stir a little
        vec2 at = vUv + vec2(sin(time * 0.7 + vUv.y * 9.0 + vUv.x * 14.0) * 0.0011 * smoothstep(0.55, 0.05, vUv.y), 0.0);
        vec3 k = texture2D(tex, at).rgb;
        float ga = clamp((vUv.y - g0) / (g1 - g0), 0.0, 1.0) * fogA;
        vec3 t = texture2D(det, at).rgb;
        // nearer the light, more of it: things under the sun or moon are lit most
        vec2 away = (vUv - sun) / vec2(0.24, 0.36);
        float near = exp(-dot(away, away)), by = 0.42 + 0.72 * exp(-pow((vUv.x - sun.x) / 0.32, 2.0)), s = t.r * 2.0 - 1.0;
        vec3 c = mix(col, fog, ga);
        c = mix(c, moss, t.b * 0.5 * by * (1.0 - t.g));
        c = s > 0.0 ? mix(c, lit, min(1.0, s * by)) : c * (1.0 + s * 0.75);
        // leaves with the light behind them glow in the season's colour; away from it they are nearly black
        vec3 lf = mix(leafA, leafB, t.b) * (0.25 + t.r) * (0.22 + 0.5 * by * by + glow * near);
        lf = mix(lf, leafLit, near * near * glow * 0.5 * t.r);
        c = mix(c, lf, t.g);
        vec4 o = vec4(c * k.r, k.r);
        o = vec4(rim * k.g, k.g) * by + o * (1.0 - k.g * by);
        if (winter > 0.5) o = vec4(mix(snowLo, snowHi, clamp(0.15 + t.r * 0.95 * by, 0.0, 1.0)) * k.b, k.b) + o * (1.0 - k.b);
        gl_FragColor = o;
      }`);
    // Water: the wood above it upside down, pressed into the strip so whole trees and animals show, trembling
    // slightly and sinking into the dark. uv.x carries the height of the shore, uv.y how far down the strip.
    const waterP = program(VS, `uniform sampler2D scene; uniform vec2 size; uniform float scale, time, ice, squeeze; uniform vec3 deep, shine, frost; uniform vec4 rip[6]; varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
      void main() {
        vec2 px = vec2(gl_FragCoord.x, size.y * scale - gl_FragCoord.y) / scale;
        float dd = px.y - vUv.x, v = clamp(vUv.y, 0.0, 1.0), k = 0.35 + v;
        float w = (sin(px.x * 0.021 / k + px.y * 0.34 / k - time * 0.55) + sin(px.x * -0.013 / k + px.y * 0.52 / k + time * 0.42) + 0.6 * sin(px.x * 0.05 / k + px.y * 0.9 / k + time * 0.9)) * (0.25 + v) * (1.0 - ice);
        float ring = 0.0;
        for (int i = 0; i < 6; i++) {
          vec2 q = (px - rip[i].xy) * vec2(1.0, 2.7); float r = length(q), e = r - rip[i].z * 38.0;
          ring += sin(e * 0.32) * exp(-e * e * 0.0026) * rip[i].w * max(0.0, 1.0 - rip[i].z / 4.5) * smoothstep(0.0, 0.25, rip[i].z);
        }
        w += ring * 4.0;
        vec2 at = vec2(px.x + w * 1.1 + ice * (noise(px * 0.08) - 0.5) * 7.0, vUv.x - 1.0 - max(0.0, dd * squeeze + w * 1.6));
        vec3 c = vec3(0.0);
        for (int j = -2; j <= 2; j++) c += texture2D(scene, vec2(at.x + float(j) * ice * 2.0, size.y - at.y + float(j) * (0.6 + 2.2 * v + ice * 3.0)) / size).rgb * (j == 0 ? 0.32 : j == 1 || j == -1 ? 0.22 : 0.12);
        c = mix(c * 0.86, deep, 0.12 + 0.5 * v);
        c += shine * (max(0.0, ring) * 0.22 + smoothstep(1.35, 2.4, w) * 0.035 * (1.0 - ice));
        if (ice > 0.5) {
          float f = noise(px * vec2(0.012, 0.05)) * 0.6 + noise(px * vec2(0.05, 0.2)) * 0.3 + noise(px * vec2(0.3, 0.9)) * 0.1;
          c = mix(c, frost, 0.12 + 0.55 * smoothstep(0.5, 0.78, f));
        }
        // a dark line where the bank meets the water
        c *= mix(0.35, 1.0, smoothstep(0.0, 5.0, dd));
        gl_FragColor = vec4(c, 1.0);
      }`);
    // Sky: three stops like the 2D gradient, bright round the light, with a whisper of noise so the dark blues don't band.
    const skyP = program(VS, `uniform vec3 hi, lo, fog, shaft; uniform vec2 sun; uniform float glow; varying vec2 vUv;
      void main() {
        float t = vUv.y;
        vec3 c = t < 0.62 ? mix(hi, lo, t / 0.62) : mix(lo, fog, (t - 0.62) / 0.38);
        vec2 q = (vUv - sun) / vec2(0.26, 0.42); c = mix(c * 0.7, shaft, glow * exp(-dot(q, q)));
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
    let nq = 0, blend = "over", tex = [], det = [], sx = 0, scene = null, mesh = null;
    const artTex = upload(art, true);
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
      gl.uniform1i(shapes.u.art, 0);
      gl.bindTexture(gl.TEXTURE_2D, artTex);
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
      data[o] = x + sx; data[o + 1] = y; data[o + 2] = u; data[o + 3] = w;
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
    const unit = (c) => [c[0] / 255, c[1] / 255, c[2] / 255];
    function upload(cv, small) {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      if (small) gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, small ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    }
    const quadIdx = (P) => { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0); };

    return {
      begin() {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf);
        nq = 0; sx = 0;
      },
      shift(dx) { sx = dx; },
      tile(cell, x, y, ux, uy, vx, vy, col, a, b) { q4(x, y, x + ux, y + uy, x + ux + vx, y + uy + vy, x + vx, y + vy, col, a, a, a, a, 5, cell, b); },
      sprite(cell, x, y, rx, ry, rot, col, a, b) {
        const c = Math.cos(rot), s = Math.sin(rot), ax = c * rx, ay = s * rx, bx = -s * ry, by = c * ry;
        q4(x - ax - bx, y - ay - by, x + ax - bx, y + ay - by, x + ax + bx, y + ay + by, x - ax + bx, y - ay + by, col, a, a, a, a, 5, cell, b);
      },
      plant(cell, x, y, w, h, sway, col, a) { q4(x - w / 2 + sway, y - h, x + w / 2 + sway, y - h, x + w / 2, y, x - w / 2, y, col, a, a, a, a, 5, cell, "over"); },
      seg(x0, y0, x1, y1, r0, r1, col, a) {
        const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
        q4(x0 + nx * r0, y0 + ny * r0, x1 + nx * r1, y1 + ny * r1, x1 - nx * r1, y1 - ny * r1, x0 - nx * r0, y0 - ny * r0, col, a, a, a, a, 0, 0, "over");
        box(x0, y0, r0, r0, col, a, 2, r0 * DPR, "over");
      },
      veil(y0, y1, col, a) { q4(-PAD, y0, W + PAD, y0, W + PAD, y1, -PAD, y1, col, 0, 0, a, a, 0, 0, "over"); },
      water(t, dx) {
        flush();
        if (!scene) {
          scene = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, scene);
          gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, canvas.width, canvas.height, 0);
          for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
        } else { gl.bindTexture(gl.TEXTURE_2D, scene); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, canvas.width, canvas.height); }
        // a ribbon of columns from the shore down to the foot of the screen
        const N = 96; if (!mesh) mesh = new Float32Array((N + 1) * 8);
        for (let k = 0; k <= N; k++) { const x = (k / N) * W, y = shoreY(x - dx); mesh.set([x, y, y, 0, x, H, y, 1], k * 8); }
        use(waterP, qbuf, 16, 2);
        gl.bufferData(gl.ARRAY_BUFFER, mesh, gl.STREAM_DRAW);
        const U2 = waterP.u, rip = new Float32Array(24);
        ripples.forEach((r, k) => rip.set([r.x + dx, r.y, r.age, r.k], k * 4));
        gl.uniform1i(U2.scene, 0); gl.uniform2f(U2.size, W, H); gl.uniform1f(U2.scale, canvas.height / H); gl.uniform1f(U2.time, (t / 1000) % 3600);
        gl.uniform1f(U2.ice, season === "winter" ? 1 : 0); gl.uniform1f(U2.squeeze, SQUEEZE);
        gl.uniform3fv(U2.deep, unit(waterCol())); gl.uniform3fv(U2.shine, unit(L.shaft)); gl.uniform3fv(U2.frost, unit(mixc(L.fog, L.snow, 0.45)));
        gl.uniform4fv(U2["rip[0]"], rip);
        gl.disable(gl.BLEND); gl.drawArrays(gl.TRIANGLE_STRIP, 0, (N + 1) * 2); gl.enable(gl.BLEND);
      },
      sky(hi, lo, fog) {
        flush();
        fullQuad(skyP, 0, W);
        gl.uniform3fv(skyP.u.hi, unit(hi));
        gl.uniform3fv(skyP.u.lo, unit(lo));
        gl.uniform3fv(skyP.u.fog, unit(fog));
        gl.uniform3fv(skyP.u.shaft, unit(L.shaft));
        gl.uniform2f(skyP.u.sun, SUN[0], SUN[1] + 0.12);
        gl.uniform1f(skyP.u.glow, L.night ? 0.3 : season === "winter" ? 0.46 : 0.62);
        gl.disable(gl.BLEND);
        quadIdx();
        gl.enable(gl.BLEND);
      },
      layer(i, off) {
        flush();
        if (!tex[i]) return;
        const d = depthOf(i);
        const col = layerCol(d);
        fullQuad(layerP, off, off + W + PAD * 2);
        const U2 = layerP.u, [la, lb] = LEAF[season], leafy = (c) => mixc(c, L.shaft.map((v, j) => v * c[j] / 200), 0.6).map((v) => v * (L.night ? 0.5 : 1));
        gl.uniform3fv(U2.col, unit(col));
        gl.uniform3fv(U2.fog, unit(L.fog));
        gl.uniform3fv(U2.rim, unit(mixc(col, L.shaft, L.night ? 0.34 : 0.55)));
        gl.uniform3fv(U2.snowHi, unit(mixc(L.snow, L.fog, d * 0.7)));
        gl.uniform3fv(U2.snowLo, unit(mixc(col, L.snow, 0.26)));
        gl.uniform1f(U2.fogA, 0.1 + 0.16 * d);
        gl.uniform1f(U2.g0, GROUND[i] - 0.2);
        gl.uniform1f(U2.g1, GROUND[i] + 0.02);
        gl.uniform1f(U2.winter, season === "winter" ? 1 : 0);
        gl.uniform3fv(U2.lit, unit(mixc(col, L.shaft, (L.night ? 0.4 : 0.66) * (0.7 + 0.3 * (1 - d)))));
        gl.uniform3fv(U2.leafA, unit(leafy(la)));
        gl.uniform3fv(U2.leafB, unit(leafy(lb)));
        gl.uniform3fv(U2.leafLit, unit(mixc(mixc(la, lb, 0.8), L.shaft, 0.5)));
        gl.uniform1f(U2.glow, (L.night ? 0.7 : 1.05) + pulse * (L.night ? 0.8 : 0.3));
        gl.uniform1f(U2.time, (last / 1000) % 3600);
        gl.uniform3fv(U2.moss, unit(mixc(col, season === "autumn" ? [150, 118, 58] : [92, 140, 58], L.night ? 0.14 : 0.36)));
        gl.uniform2f(U2.sun, (W * SUN[0] - off) / (W + PAD * 2), SUN[1]);
        gl.uniform1i(U2.tex, 0); gl.uniform1i(U2.det, 1);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, det[i]); gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex[i]);
        setBlend("over");
        quadIdx();
      },
      glow(x, y, r, col, a, b) { if (a > 0.001) box(x, y, r, r, col, a, 1, 0, b); },
      mist(x, y, w, h, col, a) { box(x, y, w, h, col, a, 3, 0, "over"); },
// A beam from (x0, y0) to (x1, y1), w0 wide at the top and w1 at the foot, coming in and fading out softly.
      shaft(x0, y0, w0, x1, y1, w1, a, col) {
        const N = 8, at = (t) => a * smooth(0, 0.2, t) * (1 - smooth(0.35, 1, t));
        for (let k = 0; k < N; k++) {
          const t = k / N, u = (k + 1) / N, xa = mix(x0, x1, t), xb = mix(x0, x1, u), wa = mix(w0, w1, t), wb = mix(w0, w1, u);
          q4(xa - wa, mix(y0, y1, t), xa + wa, mix(y0, y1, t), xb + wb, mix(y0, y1, u), xb - wb, mix(y0, y1, u), col, at(t), at(t), at(u), at(u), 4, 0, "screen");
        }
      },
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
      disc(x, y, r, col, a) { box(x, y, r, r, col, a, 2, r * DPR, "over"); },
      end() { flush(); },
      // Pack each layer's three masks into one texture (red, green, blue) and let the 2D copies go.
      setLayers(list) {
        for (const t of tex.concat(det)) if (t) gl.deleteTexture(t);
        tex = []; det = [];
        if (scene) gl.deleteTexture(scene);
        scene = null;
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
          tex.push(upload(comp)); det.push(upload(ly.detail));
          for (const cv of [ly.base, ly.rim, ly.snow, ly.detail, ly.tint]) cv.width = cv.height = 0;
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
    const a = L.night ? 0.66 : 0.6, key = a + "," + W + "," + H;
    if (!vignette || key === vigKey) return;
    vigKey = key;
    const r = Math.max(W, H) * 0.74;
    vignette.style.background = `radial-gradient(circle ${r}px at ${W / 2}px ${H * 0.55}px, rgba(0,0,0,0) ${U * 0.3}px, rgba(0,0,0,${a}) ${r}px)`;
  }

  function frame(t) {
    requestAnimationFrame(frame);
    if (!ready) { last = t; return; }
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    stepClock(t, dt);
    L = lightAt(hour);
    // The wood is deep green in spring and summer, silver and brown in autumn, cold and blue in winter.
    if (season === "summer") L.fog = mixc(L.fog, [120, 170, 120], L.night ? 0.06 : 0.1);
    else if (season === "autumn") { const g = L.night ? 0.25 : 0.62; L.fog = mixc(L.fog, [66, 66, 70], g); L.skyHi = mixc(L.skyHi, [40, 42, 50], g); L.skyLo = mixc(L.skyLo, [104, 106, 114], g); L.shaft = mixc(L.shaft, [238, 236, 230], g * 0.5); L.tree = mixc(L.tree, [14, 13, 15], 0.7); }
    else if (season === "winter") { const g = L.night ? 0.35 : 0.8; L.fog = mixc(L.fog, [44, 51, 74], g); L.skyHi = mixc(L.skyHi, [22, 27, 46], g); L.skyLo = mixc(L.skyLo, [76, 86, 120], g); L.shaft = mixc(L.shaft, [196, 206, 236], g * 0.75); L.tree = mixc(L.tree, [12, 14, 22], 0.7); }
    // the light that falls on flowers and coats, and on snow
    L.flora = L.night ? mixc([176, 178, 232], L.shaft, 0.25) : mixc(season === "winter" ? [214, 222, 255] : [232, 238, 226], L.shaft, season === "winter" ? 0.15 : 0.45);
    L.snow = L.night ? mixc([120, 138, 186], L.shaft, 0.15) : mixc([186, 194, 222], L.shaft, 0.2);
    D.begin();
    // Sky between the trunks.
    D.sky(L.skyHi, L.skyLo, L.fog);
    // Moon or sun behind the far trees.
    const sx = W * SUN[0], sy = H * SUN[1];
    D.glow(sx, sy, U * 0.3, L.shaft, L.night ? 0.14 : 0.3, "over");
    if (L.night) { D.glow(sx, sy, U * 0.09, [214, 226, 255], 0.4, "over"); D.disc(sx, sy, U * 0.022, [236, 240, 250], 0.95); }

    // with no cursor or finger about, the view drifts a little by itself
    pointer.px += ((pointer.active ? (pointer.x / W - 0.5) : reduced.matches ? 0 : 0.3 * Math.sin(t * 0.00017)) - pointer.px) * Math.min(1, dt * 1.5);
    stepArrivals(dt);
    stepWaves(dt);
    for (const s of spirits) stepSpirit(s, dt);
    for (let k = spirits.length - 1; k >= 0; k--) if (spirits[k].gone) spirits.splice(k, 1);
    for (let k = ripples.length - 1; k >= 0; k--) if ((ripples[k].age += dt) > 4.5) ripples.splice(k, 1);

    for (let i = 0; i < NL; i++) {
      // everything standing on a layer moves with it as the view shifts
      const dx = shiftOf(i);
      D.shift(0);
      D.layer(i, dx - PAD);
      D.shift(dx);
      // mist lying in the hollow before the next rise
      if (i < 3) D.veil(H * (GROUND[i + 1] - 0.12), H * (GROUND[i + 1] + 0.03), L.fog, 0.4);
      // Mist drifting just in front of this layer.
      if (i < NL - 1) {
        for (const m of mists) {
          if (m.layer !== i) continue;
          m.x += m.v * dt;
          if (m.x - m.w > W) m.x = -m.w;
          if (m.x + m.w < 0) m.x = W + m.w;
          D.mist(m.x, groundY(i, m.x) - m.h * 0.3, m.w, m.h, L.fog, L.night ? 0.14 : 0.17);
        }
      }
      drawShafts(i, t);
      // Glowing mushrooms on this ground.
      for (const m of mushrooms) {
        if (m.layer !== i || season === "winter") continue;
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
      drawVines(i, t, dt);
      drawRopes(i, t);
      if (i === 3) drawPlants(3, t, -1e3, H * 0.014);
      drawRings(i, dt);
      drawFlowers(i, t, false);
      const here = spirits.filter((s) => s.layer === i && s.state !== "away").sort((a, b) => a.lane - b.lane);
      const show = (s) => { const sh = shapeOf(s); if (s.tree) drawPerch(s, sh); drawSpirit(s, sh, t, dt); };
      for (const s of here) if (i !== 3 || !small(s)) show(s);
      if (i !== 3) drawFlowers(i, t, true);
      drawLoose(i, t, dt);
      if (i === 3) {
        // the flowers in front of them, the little ones in front of those, then the whole wood again in the water
        drawPlants(3, t, H * 0.014, 1e3);
        drawFlowers(3, t, true);
        for (const s of here) if (small(s)) show(s);
        D.shift(0);
        D.water(t, dx);
        D.shift(dx);
        drawFloats(t, dt);
        drawLotus(t);
      }
      if (i === 4) drawPlants(4, t, -1e3, 1e3);
    }
    D.shift(0);
    drawFlies(t, dt);
    D.shift(-pointer.px * PAD * 1.7);
    drawNear(t);
    D.shift(0);
    drawMotes(t, dt);
    drawFall(dt);
    D.end();
    setVignette();
    for (let k = flowers.length - 1; k >= 0; k--) if (t - flowers[k].born > flowers[k].life * 1000) flowers.splice(k, 1);
  }

  const shiftOf = (i) => -pointer.px * PAD * 0.8 * (1 - depthOf(i));
  function drawPerch(s, sh) {
    const col = layerCol(depthOf(s.layer)), y = s.perch, x0 = s.tree.x + s.tree.lean * (groundY(s.layer, s.tree.x) - y);
    // a crooked branch, thick at the trunk, with a few twigs and leaves past the owl
    const u = sh.u, P = [[x0, y + u * 0.16], [mix(x0, s.x, 0.5), y + u * 0.13], [s.x, y + u * 0.05], [s.x + u * 0.4, y + u * 0.02], [s.x + u * 0.78, y - u * 0.13]];
    for (let k = 0; k < 4; k++) D.seg(...P[k], ...P[k + 1], u * (0.09 - k * 0.018), u * (0.072 - k * 0.018), col, 1);
    for (const [k, dx, dy] of [[1, 0.22, 0.2], [3, 0.24, 0.12], [3, 0.2, -0.26], [4, 0.2, 0.05]]) {
      const [a, b] = P[k], tx = a + dx * u, ty = b + dy * u;
      D.seg(a, b, tx, ty, u * 0.022, u * 0.008, col, 1);
      if (season === "winter") continue;
      const c = mixc(LEAF[season][0], LEAF[season][1], 0.45).map((v, j) => v * L.flora[j] / 255 * (L.night ? 0.5 : 0.8));
      for (let q = 0; q < 5; q++) D.sprite(ART.petal, tx + Math.cos(q * 2.3) * u * 0.07, ty + Math.sin(q * 2.3) * u * 0.06 + u * 0.02, u * 0.03, u * 0.06, q * 1.3 + k, c, 1, "over");
    }
  }

  // Beams of sun or moonlight slanting down through gaps in the leaves, a few behind each row of trees so the
  // trunks stand in front of some and behind others, each ending in a soft pool of light on the ground.
  const BEAMS = [[0.4, 1, 0.016, 0], [0.45, 0, 0.012, 1.7], [0.485, 2, 0.02, 3.1], [0.52, 1, 0.011, 4.4], [0.55, 0, 0.022, 0.9], [0.575, 2, 0.012, 2.3], [0.61, 1, 0.019, 5.2], [0.64, 0, 0.012, 3.8], [0.68, 2, 0.017, 1.1], [0.73, 1, 0.012, 2.9]];
  const beamA = (k, t) => 0.62 + 0.38 * Math.sin(t * 0.00022 + BEAMS[k][3]);
  const beamX = (k, t, v) => { const x = BEAMS[k][0] + 0.006 * Math.sin(t * 0.00013 + k * 2.1); return W * (x + v * ((x - SUN[0]) * 0.6 - 0.05)); };
  function drawShafts(i, t) {
    // strongest when the light comes in low, morning and late afternoon
    const low = Math.max(Math.exp(-(((hour - 8) / 1.8) ** 2)), Math.exp(-(((hour - 17) / 1.6) ** 2)));
    const str = L.night ? 0.1 : 0.22 + 0.08 * low;
    for (let k = 0; k < BEAMS.length; k++) {
      const [, layer, w] = BEAMS[k];
      if (layer !== i) continue;
      const a = str * beamA(k, t) * (1 - i * 0.12), y = H * (GROUND[i + 1] + 0.015), x = beamX(k, t, 1);
      D.shaft(beamX(k, t, 0), -H * 0.02, W * w * 0.7, x, y + H * 0.05, W * w * 1.7, a, L.shaft);
      D.mist(x, groundY(i, x) + H * 0.022, W * w * 2.1, H * 0.016, L.shaft, a * 0.8);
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

  const SNOW_DAY = [255, 255, 255], SNOW_NIGHT = [223, 232, 255];
  // A leaf or petal turning over as it comes down.
  function drift(cell, f, z, col) {
    const c = Math.cos(f.r), s = Math.sin(f.r), k = Math.cos(f.r * 1.7);
    D.tile(cell, f.x - (c * k - s) * z, f.y - (s * k + c) * z, c * k * z * 2, s * k * z * 2, -s * z * 2, c * z * 2, col.map((v, j) => v * L.flora[j] / 255 * (0.75 + 0.25 * Math.abs(k))), 0.95, "over");
  }
  function drawFall(dt) {
    for (const f of fall) {
      f.y += f.v * dt * f.s;
      f.x += Math.sin(f.y * 0.01 + f.r) * 10 * dt;
      f.r += dt * 0.8;
      if (f.y > H + 10) { f.y = -10; f.x = Math.random() * W; }
      if (season === "winter") D.disc(f.x, f.y, 1.2 + f.s, L.night ? SNOW_NIGHT : SNOW_DAY, 0.75);
      // Maple leaves that carry a little light of their own after dark.
      else if (season === "autumn") drift(ART.maple, f, 5.5 * f.s, MAPLES[f.c]);
      // Spring: petals.
      else drift(ART.petal, f, 3.6 * f.s, [255, 190, 216]);
    }
  }

  /* ── the panel: same clock, scrubber and seasons as Koi Valley and The Pond ─ */

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const timeEls = document.querySelectorAll(".sf-panel .time"), phaseEls = document.querySelectorAll(".sf-panel .phase"), slider = document.getElementById("sf-hour");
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
    for (const el of timeEls) el.textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
    for (const el of phaseEls) el.textContent = phaseOf(hour);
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
  }
  // The clock is a pill that opens a card with the scrubber and the seasons in it, like The Mind's.
  const panel = document.querySelector(".sf-panel"), toggle = document.getElementById("sf-toggle");
  const openPanel = (open) => { panel.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); };
  if (panel && toggle) {
    toggle.addEventListener("click", () => openPanel(!panel.classList.contains("open")));
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("open")) { openPanel(false); toggle.focus(); } });
  }
  for (const b of seasonChips) b.addEventListener("click", () => {
    if (season === b.dataset.season) return;
    // The wood is planted afresh for the season, behind a short fade.
    season = b.dataset.season; syncSeason();
    canvas.style.opacity = "0"; clearTimeout(replant.t); replant.t = setTimeout(replant, 320);
  });
  syncSeason();

  /* ── setup ────────────────────────────────────────────────────────── */

  // Plant the wood one layer at a time, so the page stays awake, then fade it in.
  let ready = false, planting = 0;
  function replant() {
    const mine = ++planting, made = [];
    ready = false;
    canvas.style.opacity = "0";
    const next = () => {
      if (mine !== planting) return;
      if (made.length < NL) { made.push(makeLayer(made.length)); setTimeout(next, 0); return; }
      layers.length = flowers.length = loose.length = ripples.length = rings.length = lotus.length = waves.length = 0;
      layers.push(...made);
      D.setLayers(layers);
      vigKey = "";
      placeSpirits();
      placeMotes();
      placeMushrooms();
      placeMist();
      placeFall();
      placeBank();
      placeFloats();
      placeFlies();
      placeVines();
      placeNear();
      ready = true;
      canvas.style.opacity = "1";
    };
    next();
  }
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    U = Math.min(W, H * 1.2);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    replant();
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
    if (!ready) return;
    let hitSpirit = null;
    for (const s of spirits) {
      if (s.state === "away" || s.show < 0.5) continue;
      const sh = shapeOf(s);
      for (const q of sh.parts) if (Math.hypot((q.ax + q.bx) / 2 + shiftOf(s.layer) - e.clientX, (q.ay + q.by) / 2 - e.clientY) < q.ra + sh.u * 0.08) hitSpirit = s;
    }
    if (hitSpirit) {
      scatter(hitSpirit, e.clientX, e.clientY);
      if (hitSpirit.state !== "perch") hitSpirit.state = "rest";
      hitSpirit.timer = 2.5;
      hitSpirit.grazes = false;
      const cap = document.getElementById("fo-caption");
      if (cap) { cap.textContent = NAMES[hitSpirit.kind]; cap.style.left = e.clientX + "px"; cap.style.top = e.clientY + "px"; cap.classList.add("on"); clearTimeout(cap.t); cap.t = setTimeout(() => cap.classList.remove("on"), 2200); }
    } else bloom(e.clientX, e.clientY);
  });

  requestAnimationFrame(frame);
})();
