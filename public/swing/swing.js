/* The Swing: a rope swing under a big tree by a lake, painted small and then shown as a screen of coloured dots, one per cell. */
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
  function noise1(x, seed) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const h = (n) => { const v = Math.sin((n + seed * 131.7) * 127.1) * 43758.5453; return v - Math.floor(v); };
    return mix(h(i), h(i + 1), u) * 2 - 1;
  }

  // smooth noise over a plane, -1 to 1, for the lie of the land: mountain ridges, grass, drifts
  function noise2(x, y, seed) {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    const h = (a, b) => { let n = Math.imul(a + seed * 57, 374761393) ^ Math.imul(b + seed * 131, 668265263); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
    return mix(mix(h(i, j), h(i + 1, j), u), mix(h(i, j + 1), h(i + 1, j + 1), u), v) * 2 - 1;
  }
  // the same idea along a line, from a table: the water asks for it tens of thousands of times a frame
  const RIP = new Float32Array(1024);
  { const R = rng(29); for (let k = 0; k < 1024; k++) RIP[k] = R() * 2 - 1; }
  const rip = (x) => { const i = Math.floor(x), f = x - i, a = RIP[i & 1023]; return a + (RIP[(i + 1) & 1023] - a) * f * f * (3 - 2 * f); };

  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById("swing");
  const ctx = canvas.getContext("2d");
  const FONT = '"IBM Plex Mono", "DejaVu Sans Mono", ui-monospace, Menlo, monospace';
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Screen size, cell size and the small canvas the scene is painted into, one pixel per character cell.
  let W = 0, H = 0, DPR = 1, cw = 8, ch = 12, cols = 0, rows = 0, LU = 8; // LU: size of a leaf, a strand, a rope, apart from the dot size
  const paint = document.createElement("canvas"), pc = paint.getContext("2d", { willReadFrequently: true });
  const tile = document.createElement("canvas"), tc = tile.getContext("2d");
  const fx = document.createElement("canvas"), fxc = fx.getContext("2d", { willReadFrequently: true });
  let fxOn = false, fin = new Float32Array(0);
  let tileImg = null;
  // Per-cell overrides drawn on top of the painted scene: ropes, the seat, sparkles, snow, leaves.
  // stC holds three numbers a cell; stN lists the cells stamped this frame, so only those are cleared.
  let stC = null, stA = null, stN = null, stCount = 0;
  // stO marks the stamps that cast a shadow (fronds, ropes), stG the glints that lie on the water; bgD is the sky and hills on their own,
  // before the tree is painted, so a cell that differs from it is part of the tree
  let stO = null, stOcc = 0, stG = null, glint = 0, bgD = null, shCol = [0, 0, 0], shA = 0;

  /* ── light through the day ────────────────────────────────────────── */

  // Sky colours follow Koi Valley's sky: [hour, top of the sky, two middle bands, horizon]
  const SKY = [
    [0, [4, 6, 15], [10, 16, 36], [20, 33, 63], [34, 53, 94]], // midnight
    [3.9, [4, 6, 15], [10, 16, 36], [20, 33, 63], [34, 53, 94]],
    [4.9, [11, 16, 38], [27, 35, 80], [58, 63, 122], [110, 90, 147]], // astronomical dawn
    [5.5, [30, 42, 90], [62, 90, 154], [143, 166, 207], [215, 195, 211]], // blue hour
    [6.1, [75, 94, 156], [165, 140, 184], [242, 167, 160], [255, 211, 165]], // first light
    [7.3, [92, 140, 200], [147, 180, 220], [220, 213, 214], [246, 220, 184]],
    [9.5, [95, 168, 230], [136, 192, 236], [182, 216, 240], [221, 238, 246]],
    [13, [61, 146, 226], [100, 170, 234], [167, 207, 242], [233, 245, 252]], // high noon
    [16.2, [106, 161, 214], [166, 192, 218], [228, 213, 180], [244, 204, 148]], // afternoon gold
    [17.7, [85, 118, 178], [155, 156, 196], [235, 179, 135], [245, 163, 92]], // golden hour
    [18.55, [74, 83, 148], [138, 106, 156], [223, 122, 106], [247, 170, 96]], // sunset
    [19.25, [20, 27, 61], [61, 44, 107], [140, 79, 142], [229, 138, 134]], // dusk violet
    [20.1, [12, 18, 50], [27, 34, 82], [51, 56, 110], [87, 73, 124]],
    [21.4, [4, 6, 15], [10, 16, 36], [20, 33, 63], [34, 53, 94]], // midnight
    [24, [4, 6, 15], [10, 16, 36], [20, 33, 63], [34, 53, 94]],
  ];
  // [hour, light]
  const KEYS = [[0, 0.36], [5, 0.4], [6.2, 0.68], [7.6, 0.9], [12, 1], [17, 0.95], [18.6, 0.74], [19.6, 0.5], [20.6, 0.36], [24, 0.36]];
  function keyAt(T, h) {
    let i = 0;
    while (i < T.length - 2 && T[i + 1][0] <= h) i++;
    const a = T[i], b = T[i + 1];
    return [a, b, smooth(0, 1, (h - a[0]) / (b[0] - a[0]))];
  }
  function lightAt(h) {
    const [a, b, t] = keyAt(KEYS, h), [p, q, u] = keyAt(SKY, h);
    const light = mix(a[1], b[1], t), stops = [1, 2, 3, 4].map(k => mixc(p[k], q[k], u));
    return { stops, top: stops[0], hor: stops[3], light, night: light < 0.55 };
  }
  const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
  const hourParam = parseFloat(params.get("hour"));
  let live = !(hourParam >= 0 && hourParam < 24);
  let hour = live ? nowHour() : hourParam;
  let L = lightAt(hour);
  // Colour a thing in the scene for the current light: darker and bluer at night, warmer at dawn and dusk.
  const shade = (c, k) => { const l = L.light * (k === undefined ? 1 : k); return mixc([c[0] * l, c[1] * l, c[2] * l], mixc(L.hor, [20, 30, 60], L.night ? 0.6 : 0), 0.12); };

  /* ── seasons ──────────────────────────────────────────────────────── */

  const SEASONS = ["spring", "summer", "autumn", "winter"];
  // Seasons follow the visitor's date the same way Koi Valley does (southern-hemisphere time zones are flipped).
  function seasonFromDate(d) {
    let m = d.getMonth();
    try { if (/^(Australia|Pacific\/Auckland|America\/(Argentina|Santiago|Sao_Paulo|Montevideo)|Africa\/Johannesburg)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) m = (m + 6) % 12; } catch (e) {}
    return ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
  }
  let season = SEASONS.includes(params.get("season")) ? params.get("season") : seasonFromDate(new Date());
  const PAL = {
    spring: { leaf: [[240, 164, 194], [252, 200, 218], [216, 118, 160], [255, 226, 236]], strand: [214, 120, 160], grass: [104, 158, 66], grass2: [78, 126, 52], water: [44, 118, 128], hill: [92, 128, 104] },
    summer: { leaf: [[58, 112, 40], [92, 146, 50], [40, 86, 34], [150, 186, 64]], strand: [156, 190, 70], grass: [108, 150, 48], grass2: [62, 104, 36], water: [38, 122, 132], hill: [76, 112, 86] },
    autumn: { leaf: [[206, 92, 30], [236, 146, 48], [150, 54, 24], [246, 184, 70]], strand: [232, 140, 50], grass: [176, 156, 70], grass2: [120, 112, 52], water: [40, 112, 142], hill: [120, 112, 98] },
    winter: { leaf: [], strand: [150, 126, 88], grass: [222, 228, 238], grass2: [176, 190, 214], water: [66, 80, 108], hill: [150, 160, 182] },
  };

  /* ── the scene, laid out for the screen ───────────────────────────── */

  let S = null; // layout, rebuilt on resize
  function layout() {
    stillKey = hillKey = "";
    const portrait = H > W;
    let R = rng(7);
    const yH = H * (portrait ? 0.46 : 0.5);   // far shore
    const yB = H * (portrait ? 0.73 : 0.76);  // near bank
    const tw = portrait ? Math.min(W * 0.16, H * 0.11) : Math.min(W * 0.11, H * 0.16);  // trunk width
    const tx = portrait ? W - tw * 0.35 : W * 0.85;
    const sx = portrait ? W * 0.52 : W * 0.5; // the swing hangs here
    const seatW = Math.min(W * 0.26, H * 0.16);
    // the big branch: from the trunk, arching up and over to the left edge
    const B0 = [tx - tw * 0.2, H * 0.25], B1 = [W * 0.45, H * 0.03], B2 = [-W * 0.08, H * 0.3];
    const bez = (t) => [(1 - t) * (1 - t) * B0[0] + 2 * (1 - t) * t * B1[0] + t * t * B2[0], (1 - t) * (1 - t) * B0[1] + 2 * (1 - t) * t * B1[1] + t * t * B2[1]];
    const branchY = (x) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; bez(m)[0] > x ? (lo = m) : (hi = m); } return bez((lo + hi) / 2)[1]; };
    // a second, smaller branch reaching out to the right of the trunk, so the crown carries on past it
    const C0 = [tx + tw * 0.2, H * 0.3], C1 = [tx + (W - tx) * 0.55 + tw * 0.4, H * 0.13], C2 = [W * 1.08, H * 0.19];
    const bez2 = (t) => [(1 - t) * (1 - t) * C0[0] + 2 * (1 - t) * t * C1[0] + t * t * C2[0], (1 - t) * (1 - t) * C0[1] + 2 * (1 - t) * t * C1[1] + t * t * C2[1]];
    const branch2Y = (x) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; bez2(m)[0] < x ? (lo = m) : (hi = m); } return bez2((lo + hi) / 2)[1]; };
    const p1 = [sx - seatW / 2, branchY(sx - seatW / 2)], p2 = [sx + seatW / 2, branchY(sx + seatW / 2)];
    const seatY = yB - H * 0.035;
    // the canopy: clumps of leaves along the top, and strands hanging down either side of the swing
    // Clumps of leaves along the branch and across the top, each a cloud of small leaves lit from above.
    // Gaps are left between them so the sky shows through.
    const blobs = [], leaves = [], M = Math.min(W, H);
    const clump = (x, y, r) => {
      const b = { x, y, r, c: (R() * 4) | 0 };
      blobs.push(b);
      const n = Math.min(260, Math.round((r * r * 3.1) / (LU * LU) * 1.1));
      for (let k = 0; k < n; k++) {
        const a = R() * TAU, d = Math.sqrt(R()), lx = x + Math.cos(a) * d * r, ly = y + Math.sin(a) * d * r * 0.8;
        // brighter on the top and the sunny left of each clump, darker underneath and inside
        const top = (y - ly) / r, side = (x - lx) / r;
        const sh = clamp(0.78 + top * 0.32 + side * 0.08 + (d - 0.5) * 0.12 + (R() - 0.5) * 0.3, 0.38, 1.25);
        leaves.push({ x: lx, y: ly, s: (0.8 + R() * 0.9), c: R() < 0.7 ? b.c : (R() * 4) | 0, sh, sway: clamp(1 - Math.abs(lx - tx) / W, 0, 1) });
      }
    };
    for (let k = 0; k < 18; k++) {
      const t = (k + R() * 0.6) / 18, [bx, by] = bez(t);
      const r = M * (0.07 + R() * 0.06);
      clump(bx + (R() - 0.5) * r * 0.8, by - r * (R() * 0.7 - 0.15), r);
    }
    for (let k = 0; k < 7; k++) clump(tx + (R() - 0.4) * tw * 2.6, H * (0.03 + R() * 0.14), M * (0.07 + R() * 0.05));
    // a heavier hang of leaves on the left, framing the water like the gap in a photograph
    for (let k = 0; k < 6; k++) clump(W * (0.02 + R() * 0.2), H * (0.24 + R() * 0.14), M * (0.06 + R() * 0.05));
    for (let k = 0; k < 12; k++) clump((k + R()) / 12 * W * 1.1 - W * 0.05, -H * 0.03 + R() * H * 0.05, M * (0.07 + R() * 0.06));
    {
      const R0 = R; R = rng(11);
      for (let k = 0; k < 7; k++) {
        const [bx, by] = bez2(0.15 + (k + R() * 0.6) / 7 * 0.9), r = M * (0.05 + R() * 0.05);
        clump(bx + (R() - 0.5) * r * 0.6, by - r * (R() * 0.6 - 0.1), r);
      }
      R = R0;
    }
    leaves.sort((p, q) => p.sh - q.sh);
    // Hanging fronds, each a few dots wide and shaded across, in loose curtains of two to four
    // so they read with depth like long leaves, not single lines.
    const strands = [];
    const nC = Math.round(W / (portrait ? 26 : 52));
    for (let k = 0; k < nC; k++) {
      const cx = R() < 0.6 ? R() * W * 0.38 : R() * W * 1.05 - W * 0.03;
      const m = 2 + ((R() * 3) | 0), lenC = H * (0.08 + R() * (portrait ? 0.28 : 0.24));
      for (let j = 0; j < m; j++) {
        const x = cx + (j - (m - 1) / 2) * W * 0.02 * (0.9 + R() * 0.5) + (R() - 0.5) * LU;
        // leave the window around the swing open, like the gap in the leaves in a photo of a swing
        if (Math.abs(x - sx) < seatW * 0.95) continue;
        const near = Math.abs(x - sx) < seatW * 1.6;
        const y0 = Math.max(0, (x > tx + tw * 0.6 ? branch2Y(x) : branchY(clamp(x, -W * 0.05, B0[0]))) - H * 0.03 + R() * H * 0.04);
        const len = near ? H * (0.05 + R() * 0.09) : lenC * (0.55 + R() * 0.6);
        strands.push({ x, y0, len, ph: R() * TAU, k: 0.8 + R() * 0.4, c: (R() * 4) | 0, w: 0.9 + R() * 0.8, seed: (R() * 1e6) | 0 });
      }
    }
    // curtains hanging from the right-hand branch, so the space past the trunk is filled like the left
    {
      const R0 = R; R = rng(17);
      const nR = Math.max(2, Math.round((W - tx) / (portrait ? 30 : 46)));
      for (let k = 0; k < nR; k++) {
        const cx = tx + tw * 0.7 + (k + R() * 0.8) / nR * (W - tx), m = 2 + ((R() * 3) | 0), lenC = H * (0.12 + R() * 0.22);
        for (let j = 0; j < m; j++) {
          const x = cx + (j - (m - 1) / 2) * W * 0.018 * (0.9 + R() * 0.5);
          strands.push({ x, y0: Math.max(0, branch2Y(x) - H * 0.03 + R() * H * 0.04), len: lenC * (0.55 + R() * 0.6), ph: R() * TAU, k: 0.8 + R() * 0.4, c: (R() * 4) | 0, w: 0.9 + R() * 0.8, seed: (R() * 1e6) | 0 });
        }
      }
      R = R0;
    }
    strands.sort((a, b) => b.len - a.len);
    // bare twigs for winter, reaching up from the branch
    const twigs = [];
    const twig = (x, y, a, len, depth) => {
      const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
      twigs.push([x, y, (x + ex) / 2 + Math.sin(a) * len * 0.08, (y + ey) / 2, ex, ey, 0, depth]);
      if (depth < 2) for (const da of [-0.45, 0.4]) if (R() < 0.8) twig(mix(x, ex, 0.5 + R() * 0.3), mix(y, ey, 0.5 + R() * 0.3), a + da + (R() - 0.5) * 0.3, len * (0.5 + R() * 0.2), depth + 1);
    };
    for (let k = 0; k < 14; k++) {
      const [bx, by] = bez(0.04 + (k + R()) / 14 * 0.92);
      twig(bx, by, -Math.PI / 2 + (R() - 0.5) * 1.5, H * (0.08 + R() * 0.08), 0);
    }
    {
      const R0 = R; R = rng(13);
      for (let k = 0; k < 6; k++) { const [bx, by] = bez2(0.12 + (k + R()) / 6 * 0.85); twig(bx, by, -Math.PI / 2 + (R() - 0.3) * 1.3, H * (0.06 + R() * 0.06), 0); }
      R = R0;
    }
    // patches of shade and light on the grass
    const patches = [];
    for (let k = 0; k < 18; k++) patches.push({ x: R() * W, y: yB + (H - yB) * (0.15 + R() * 0.9), rx: W * (0.08 + R() * 0.16), ry: H * (0.02 + R() * 0.04), d: R() < 0.6 });
    // cracks in the winter ice: long thin lines running mostly across, flattened by distance
    const crackLine = (x, y, a, len, rr) => {
      const pts = [[x, y]];
      for (let k = 0; k < 10; k++) { a += (rr() - 0.5) * 0.9; x += Math.cos(a) * len / 10; y += Math.sin(a) * len / 10 * 0.3; pts.push([x, clamp(y, yH + 2, yB - 2)]); }
      return pts;
    };
    const ice = [];
    for (let k = 0; k < 9; k++) {
      const x = R() * W, y = mix(yH, yB, 0.15 + R() * 0.8), a = (R() < 0.5 ? 0 : Math.PI) + (R() - 0.5) * 0.8, len = W * (0.12 + R() * 0.2);
      ice.push(crackLine(x, y, a, len, R));
      if (R() < 0.6) ice.push(crackLine(x + Math.cos(a) * len * 0.4, y, a + (R() < 0.5 ? 0.9 : -0.9), len * 0.45, R));
    }
    const drifts = [];
    for (let k = 0; k < 10; k++) drifts.push({ x: R() * W, y: mix(yH, yB, 0.1 + R() * 0.9), rx: W * (0.05 + R() * 0.12), ry: (yB - yH) * (0.02 + R() * 0.03) });
    // autumn maple leaves / spring petals lying on the grass, thickest under the tree and along the bank
    const litter = [];
    const nL = Math.round(W * (H - yB) / (LU * LU * 9));
    for (let k = 0; k < nL; k++) {
      const under = R() < 0.45;
      const x = under ? tx + (R() + R() - 1) * tw * 3.2 : R() * W;
      const v = under ? Math.pow(R(), 1.6) * 0.5 : R();
      const y = yB + H * 0.012 + v * (H - yB);
      // nearer leaves look bigger
      const sz = LU * (0.9 + R() * 0.7) * (0.8 + v * 0.9);
      litter.push({ x, y, sz, a: R() * TAU, c: (R() * 4) | 0, sh: 0.75 + R() * 0.45 });
    }
    litter.sort((a, b) => a.y - b.y);
    // winter: footprints in the snow, from under the swing, wandering off toward us and out of the picture
    const steps = [];
    {
      let x = sx + seatW * 0.15, y = yB + H * 0.045, a = Math.PI * 0.62, k = 0;
      while (y < H + H * 0.05 && k < 60) {
        const v = (y - yB) / (H - yB), stride = H * (0.02 + v * 0.04), side = k % 2 ? 1 : -1;
        const nx = -Math.sin(a), ny = Math.cos(a) * 0.35;
        steps.push({ x: x + nx * side * stride * 0.28 / 0.35 * 0.35, y: y + ny * side * stride * 0.1, rx: LU * (0.7 + v * 1.6), ry: LU * (0.4 + v * 0.8), rot: a - Math.PI / 2 });
        x += Math.cos(a) * stride * 0.9; y += Math.sin(a) * stride * 0.55;
        a += (R() - 0.5) * 0.12 + 0.012; k++;
      }
    }
    const blades = [], daisies = [];
    {
      const R0 = R; R = rng(23);
      const nB = Math.round(W * (H - yB) / (LU * LU * 2.6));
      for (let k = 0; k < nB; k++) {
        // small and close together by the water, longer and further apart near us, gathered in tufts
        const v = Math.pow(R(), 1.35), x = R() * W, tuft = noise2(x / (W * 0.035) / (0.4 + v), v * 9, 31);
        if (R() > 0.55 + tuft * 0.6) continue;
        blades.push({ x, y: yB + H * 0.012 + v * (H - yB), h: LU * (0.5 + v * 1.5) * (0.6 + R() * 0.8), dx: (R() - 0.5) * LU * 0.5, l: R() < 0.55, a: 0.22 + R() * 0.34 });
      }
      for (let x = 0; x < W; x += LU * (0.4 + R() * 0.9)) blades.push({ x, y: yB + H * 0.012, h: LU * (0.9 + R() * 1.3), dx: (R() - 0.5) * LU * 0.6, l: R() < 0.5, a: 0.8 });
      blades.sort((a, b) => a.y - b.y);
      for (let k = 0; k < W / 26; k++) {
        const v = 0.08 + R() * 0.9, x = R() * W;
        if (noise2(x / (W * 0.09), v * 3, 37) > -0.05) daisies.push({ x, y: yB + v * (H - yB), r: LU * (0.35 + v * 0.35) });
      }
      R = R0;
    }
    const stars = [];
    for (let k = 0; k < 90; k++) stars.push({ x: R() * W, y: R() * yH * 0.95, ph: R() * TAU, b: R() });
    S = { litter, blades, daisies, steps, ice, drifts, crackLine, portrait, yH, yB, tw, tx, sx, seatW, B0, B1, B2, bez, branchY, bez2, p1, p2, seatY, blobs, leaves, strands, twigs, patches, stars };
    swing.len = seatY - (p1[1] + p2[1]) / 2;
  }

  /* ── the swing: a pendulum the breeze keeps moving a little ──────────── */

  const swing = { a: 0.03, w: 0, len: 100, grab: null, loops: 0 };
  window.__swingSet = (a) => { swing.a = a; swing.w = 0; swing.hold = true; };
  const W0 = TAU / 3.6;
  function stepSwing(t, dt) {
    if (swing.grab || swing.hold) return;
    // A gentle push in time with the swing keeps it moving a few degrees, more when the breeze picks up.
    const breeze = reduced.matches ? 0 : 0.012 * (1 + 0.5 * noise1(t * 0.00008, 4));
    const acc = -W0 * W0 * Math.sin(swing.a) - 0.16 * swing.w + breeze * W0 * Math.cos(W0 * t * 0.001) + gust.v * gust.dir * 0.4;
    swing.w = clamp(swing.w + acc * dt, -7, 7);
    swing.a += swing.w * dt;
    // pushed hard enough, it goes right over the branch and comes round again; keep the angle in one turn
    if (swing.a > Math.PI) { swing.a -= TAU; swing.loops++; } else if (swing.a < -Math.PI) { swing.a += TAU; swing.loops++; }
  }
  function seatEnds() {
    // the seat stays level however the branch slopes: it swings about the point between the two knots
    const s = Math.sin(swing.a), c = Math.cos(swing.a), { p1, p2 } = S;
    const mx = (p1[0] + p2[0]) / 2 + s * swing.len, my = (p1[1] + p2[1]) / 2 + c * swing.len, hw = (p2[0] - p1[0]) / 2;
    return [[mx - hw, my], [mx + hw, my]];
  }

  /* ── living things on top of the scene ─────────────────────────────── */

  const sparkles = [];  // glints on the water
  const fall = [];      // leaves, flakes or seed fluff
  const flies = [];     // fireflies on summer nights
  const ripples = [];
  function placeFall() {
    fall.length = 0;
    const n = season === "summer" ? 4 : season === "winter" ? (W < 700 ? 50 : 80) : season === "autumn" ? (W < 700 ? 24 : 36) : (W < 700 ? 14 : 22);
    for (let k = 0; k < n; k++) fall.push(newFall(true));
    flies.length = 0;
    if (season === "summer") for (let k = 0; k < (W < 700 ? 10 : 18); k++) flies.push({ x: Math.random() * W, y: H * (0.4 + Math.random() * 0.5), ph: Math.random() * TAU, s: Math.random() * 50 });
  }
  function newFall(any) {
    const fromTree = season !== "winter";
    let x = Math.random() * W, y = any ? Math.random() * H : -10;
    if (fromTree && !any) { const b = S.blobs[(Math.random() * S.blobs.length) | 0]; x = b.x; y = b.y + b.r * 0.5; }
    // leaves and petals drop at a steady pace and flutter from side to side; snow drifts down a little slower
    return { x, y, v: H * (season === "winter" ? 0.03 : 0.045) * (1 + Math.random() * 0.8), ph: Math.random() * TAU, s: 0.6 + Math.random() * 0.8, g: "%&*"[(Math.random() * 3) | 0], c: (Math.random() * 4) | 0, rest: 0 };
  }

  /* ── painting ─────────────────────────────────────────────────────── */

  // Now and then in spring and summer a whale shows itself out on the lake: its tail comes up, waves
  // and slaps down, or it leaps clear and lands flat on its belly with a big splash.
  let whale = null, nextWhale = performance.now() + 7000 + Math.random() * 8000, lastWT = 0;
  const drops = [];
  function spawnWhale(kind, t) {
    const fy = 0.22 + Math.random() * 0.3, y = mix(S.yH, S.yB, fy);
    const x = mix(W * 0.08, Math.max(W * 0.3, S.tx - S.tw * 1.6), Math.random());
    const dir = x < W * 0.4 ? 1 : x > W * 0.6 ? -1 : (Math.random() < 0.5 ? 1 : -1);
    const sz = (S.portrait ? Math.max(W, H * 0.55) : Math.min(W, H * 1.3)) * (0.19 + Math.random() * 0.05) * (0.6 + fy);
    whale = { kind: kind || (Math.random() < 0.5 ? "tail" : "breach"), x, y, dir, sz, t0: t, splashed: 0 };
    whale.dur = whale.kind === "tail" ? 5200 : 3400;
  }
  window.__whale = (k, big, fx, fy) => { spawnWhale(k, performance.now()); if (big) whale.sz *= big; if (fx !== undefined) { whale.x = W * fx; whale.y = mix(S.yH, S.yB, fy); whale.dir = fx < 0.5 ? 1 : -1; } };
  function splash(x, y, n, sp, up) {
    for (let k = 0; k < n; k++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.9;
      drops.push({ x: x + (Math.random() - 0.5) * sp * 0.8, y: y + Math.random() * sp * 0.04, vx: Math.cos(a) * sp * (0.6 + Math.random()), vy: Math.sin(a) * up * (0.25 + Math.random() ** 1.5 * 1.1), age: -Math.random() * 0.2, life: 0.8 + Math.random() * 0.6, s: 0.3 + Math.random() ** 2 * 0.9, far: Math.random() < 0.5 });
    }
    ripples.push({ x, y, r0: sp * 0.3, age: 0 });
    for (let k = 0; k < n * 0.36; k++) { const u = (Math.random() - 0.5) * 2; drops.push({ x: x + u * sp * 0.42, y, vx: u * sp * 0.5, vy: -up * (0.12 + Math.random() * 0.34) * (1 - u * u * 0.5), age: -Math.random() * 0.12, life: 0.45 + Math.random() * 0.4, far: Math.random() < 0.6, m: sp * (0.035 + Math.random() * 0.06) }); }
    foams.push({ x, y, r: sp * 0.55, age: 0, life: 1.6 + n * 0.006, seed: (Math.random() * 1e6) | 0 });
  }

  /* ── visitors: lanterns at night, a bird, ducks, and gusts of wind ──── */

  // Gusts: every so often the wind picks up for a few seconds, from one side.
  const gust = { v: 0, dir: 1, t0: -1e9, dur: 1, next: performance.now() + 9000 + Math.random() * 9000 };
  function stepGust(t) {
    if (reduced.matches) { gust.v = 0; return; }
    if (t > gust.next) { gust.t0 = t; gust.dur = 4200 + Math.random() * 2600; gust.dir = Math.random() < 0.5 ? -1 : 1; gust.next = t + gust.dur + 16000 + Math.random() * 22000; }
    const p = (t - gust.t0) / gust.dur;
    gust.v = p < 0 || p > 1 ? 0 : smooth(0, 0.22, p) * (1 - smooth(0.55, 1, p));
  }
  window.__gust = () => { gust.next = 0; };
  // things the gust carries: leaves lifted off the grass, petals, snow blown off the branch
  const blown = [];
  function stepBlown(dt) {
    if (gust.v > 0.35) {
      const rate = gust.v * (W < 700 ? 14 : 30) * (season === "winter" ? 1.6 : season === "summer" ? 0.4 : 1);
      for (let n = rate * dt + Math.random(); n >= 1; n--) {
        if ((season === "autumn" || (season === "spring" && Math.random() < 0.5)) && S.litter.length) {
          const l = S.litter[(Math.random() * S.litter.length) | 0];
          blown.push({ x: l.x, y: l.y, vx: gust.dir * W * (0.08 + Math.random() * 0.14), vy: -H * (0.12 + Math.random() * 0.18), g: H * 0.22, age: 0, life: 2 + Math.random() * 1.5, c: shade(PAL[season].leaf[l.c], 1.15), w: 1 });
        } else if (season === "winter") {
          const [bx, by] = S.bez(0.05 + Math.random() * 0.9);
          blown.push({ x: bx, y: by - H * 0.012, vx: gust.dir * W * (0.06 + Math.random() * 0.1), vy: H * 0.01 * Math.random(), g: H * 0.04, age: 0, life: 1.2 + Math.random() * 1.4, c: [244, 248, 255], w: Math.random() < 0.5 ? 1 : 0.5 });
        } else {
          const b = S.blobs[(Math.random() * S.blobs.length) | 0];
          blown.push({ x: b.x + (Math.random() - 0.5) * b.r, y: b.y + b.r * 0.3, vx: gust.dir * W * (0.07 + Math.random() * 0.12), vy: H * 0.02, g: H * 0.05, age: 0, life: 2.4 + Math.random() * 1.6, c: shade(PAL[season].leaf[(Math.random() * 4) | 0], 1.15), w: 1 });
        }
      }
    }
    for (let k = blown.length - 1; k >= 0; k--) {
      const b = blown[k];
      b.age += dt; if (b.age > b.life) { blown.splice(k, 1); continue; }
      b.vy += b.g * dt; b.x += (b.vx + Math.sin(b.age * 5 + k) * W * 0.01) * dt; b.y += b.vy * dt;
      stampW(b.x, b.y, L.night ? mixc(b.c, [40, 50, 80], 0.5) : b.c, 0.95 * Math.min(1, (b.life - b.age) * 1.5), b.w);
    }
  }

  // Floating paper lanterns after dark, drifting slowly across the lake. A tap on the water at night sets one afloat.
  const lanterns = [];
  function addLantern(x, y, from) {
    lanterns.push({ x, y, vx: (from < 0 ? 1 : from > 0 ? -1 : (Math.random() < 0.5 ? 1 : -1)) * W * (0.005 + Math.random() * 0.006), ph: Math.random() * TAU, a: 0 });
  }
  function stepLanterns(dt) {
    const on = L.night && season !== "winter";
    if (on && !reduced.matches && lanterns.length < (W < 700 ? 3 : 5) && Math.random() < dt * 0.06) {
      const side = Math.random() < 0.5 ? -1 : 1;
      addLantern(side < 0 ? -LU * 3 : W + LU * 3, mix(S.yH, S.yB, 0.25 + Math.random() * 0.6), side);
    }
    for (let k = lanterns.length - 1; k >= 0; k--) {
      const l = lanterns[k];
      l.x += l.vx * dt; l.a = clamp(l.a + (on ? 0.5 : -0.4) * dt, 0, 1);
      if ((!on && l.a <= 0) || l.x < -W * 0.1 || l.x > W * 1.1) lanterns.splice(k, 1);
    }
  }
  function drawLantern(g, l, t) {
    const fy = clamp((l.y - S.yH) / (S.yB - S.yH), 0, 1), w = Math.max(LU * 2, W * 0.02) * mix(0.7, 1.5, fy), h = w * 1.05;
    const x = l.x, y = l.y + Math.sin(t * 0.0018 + l.ph) * w * 0.06, A = l.a;
    // its light on the water: a short warm streak below, and a small soft glow
    let gr = g.createLinearGradient(0, y, 0, y + w * 3.2);
    gr.addColorStop(0, rgba([255, 190, 110], 0.4 * A)); gr.addColorStop(1, rgba([255, 190, 110], 0));
    g.fillStyle = gr; g.fillRect(x - w * 0.45, y, w * 0.9, w * 3.2);
    gr = g.createRadialGradient(x, y - h * 0.5, 0, x, y - h * 0.5, w * 1.7);
    gr.addColorStop(0, rgba([255, 200, 120], 0.24 * A)); gr.addColorStop(1, rgba([255, 200, 120], 0));
    g.fillStyle = gr; g.fillRect(x - w * 1.7, y - h * 0.5 - w * 1.7, w * 3.4, w * 3.4);
    // a little wooden base, the glowing paper box, a dark frame and lid
    g.fillStyle = rgba([58, 40, 28], A); g.fillRect(x - w * 0.62, y - h * 0.12, w * 1.24, h * 0.16);
    gr = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    gr.addColorStop(0, rgba([255, 226, 160], A)); gr.addColorStop(1, rgba([240, 150, 70], A));
    g.fillStyle = gr; g.fillRect(x - w / 2, y - h, w, h * 0.9);
    g.fillStyle = rgba([92, 54, 32], A);
    g.fillRect(x - w / 2, y - h, w * 0.1, h * 0.9); g.fillRect(x + w * 0.4, y - h, w * 0.1, h * 0.9);
    g.fillRect(x - w * 0.6, y - h - h * 0.12, w * 1.2, h * 0.14);
  }

  // A small bird now and then in the day: flies in, sits on the branch, hops, and is off again
  // when the swing goes fast, the wind gusts or someone taps near it.
  let bird = null, nextBird = performance.now() + 14000 + Math.random() * 12000;
  function spawnBird(t) {
    // it lands on the swing's seat and rides it gently while it sways
    const side = Math.random() < 0.5 ? -1 : 1;
    bird = { st: "in", t0: t, sx: side < 0 ? -W * 0.05 : W * 1.05, sy: -H * 0.05 + Math.random() * H * 0.2, u: 0.2 + Math.random() * 0.6, x: 0, y: 0, face: side < 0 ? 1 : -1, stay: 8000 + Math.random() * 9000, hop: 0 };
  }
  window.__bird = () => spawnBird(performance.now());
  function stepBird(t) {
    if (!bird) {
      if (!L.night && !reduced.matches && t > nextBird) spawnBird(t);
      return;
    }
    const b = bird, size = birdU();
    const [e1, e2] = seatEnds(); b.px = mix(e1[0], e2[0], b.u); b.py = e1[1] - LU * 0.55;
    if (b.st === "in") {
      const p = clamp((t - b.t0) / 2600, 0, 1), e = 1 - (1 - p) * (1 - p);
      b.x = mix(b.sx, b.px, e); b.y = mix(b.sy, b.py, e) - Math.sin(p * Math.PI) * H * 0.06;
      if (p >= 1) { b.st = "sit"; b.t0 = t; }
    } else if (b.st === "sit") {
      // little hops along the branch, and a look the other way now and then
      if (Math.random() < 0.006) { b.hop = t; b.u = clamp(b.u + (Math.random() - 0.5) * 0.3, 0.12, 0.88); }
      if (Math.random() < 0.004) b.face *= -1;
      const hp = clamp((t - b.hop) / 300, 0, 1);
      b.x = mix(b.x, b.px, 0.25); b.y = b.py - Math.sin(hp * Math.PI) * size * 0.4;
      if (t - b.t0 > b.stay || Math.abs(swing.w) > 1.6 || gust.v > 0.6) { b.st = "out"; b.t0 = t; b.ox = b.x; b.oy = b.y; b.face = gust.v > 0.6 ? gust.dir : (Math.random() < 0.5 ? -1 : 1); }
    } else {
      const p = (t - b.t0) / 2200;
      b.x = b.ox + b.face * p * W * 0.6; b.y = b.oy - p * p * H * 0.5 - Math.sin(p * Math.PI) * H * 0.03;
      if (p >= 1) { bird = null; nextBird = t + 25000 + Math.random() * 30000; return; }
    }
  }
  // Ducks: in spring and summer days a mother duck and her ducklings paddle across now and then.
  let ducks = null, nextDucks = performance.now() + 20000 + Math.random() * 20000;
  function spawnDucks(t) {
    const dir = Math.random() < 0.5 ? 1 : -1, y = mix(S.yH, S.yB, 0.55 + Math.random() * 0.3);
    ducks = { dir, y, x: dir > 0 ? -W * 0.05 : W * 1.05, v: W * (0.018 + Math.random() * 0.008), n: 3 + ((Math.random() * 2) | 0), ph: Math.random() * TAU };
  }
  window.__ducks = (fx) => { spawnDucks(performance.now()); if (fx !== undefined) ducks.x = W * fx; };
  function stepDucks(t, dt) {
    if (!ducks) {
      if ((season === "spring" || season === "summer") && !L.night && !reduced.matches && t > nextDucks) spawnDucks(t);
      return;
    }
    ducks.x += ducks.dir * ducks.v * dt;
    if (ducks.x < -W * 0.4 || ducks.x > W * 1.4) { ducks = null; nextDucks = t + 45000 + Math.random() * 40000; }
  }
  /* ── the animals: a whale, ducks and a small bird ──────────────────── */

  // The animals are drawn at the full sharpness of the screen, not one colour to a dot like the scenery, so
  // feathers, eyes and skin show. Their colours here are plain daylight ones; the light of the hour is laid
  // over them, then whatever stands in front, and the dot screen goes on top of it all (see drawZoo).
  // Each is made once from many small shapes, as a picture twice the size it is shown, and then only moved.
  const pics = new Map(), half = new Map(); // half: pictures begun and not yet finished
  let picKey = "";
  // a picture that covers x0..x1 across and y0..y1 down, u screen pixels to one of its own units
  function pic(name, u, x0, y0, x1, y1, make) {
    let p = pics.get(name);
    if (!p) {
      const c = half.get(name) || document.createElement("canvas"), k = u * DPR * 2;
      if (!half.has(name)) { c.width = Math.ceil((x1 - x0) * k); c.height = Math.ceil((y1 - y0) * k); }
      const g = c.getContext("2d"); g.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); g.lineCap = g.lineJoin = "round";
      if (make(g, c, k) === false) { half.set(name, c); return null; } // out of time: more of it next go
      half.delete(name);
      p = { c, x0, y0, w: x1 - x0, h: y1 - y0 }; pics.set(name, p);
    }
    return p;
  }
  const lay = (g, p, a) => { const o = g.globalAlpha; if (a !== undefined) g.globalAlpha = o * a; g.drawImage(p.c, p.x0, p.y0, p.w, p.h); g.globalAlpha = o; };
  // a closed shape from a start point and curves of six numbers each (or straight lines of two)
  function shape(g, from, segs) {
    g.beginPath(); g.moveTo(from[0], from[1]);
    for (const s of segs) s.length === 2 ? g.lineTo(s[0], s[1]) : s.length === 4 ? g.quadraticCurveTo(s[0], s[1], s[2], s[3]) : g.bezierCurveTo(s[0], s[1], s[2], s[3], s[4], s[5]);
    g.closePath();
  }
  function fade(g, x0, y0, x1, y1, stops) { const f = g.createLinearGradient(x0, y0, x1, y1); for (const [o, c, a] of stops) f.addColorStop(o, rgba(c, a)); return f; }
  // one feather lying back along a: a pale rim round a darker middle, with a shaft
  function plume(g, x, y, a, l, w, rim, mid, shaft) {
    g.save(); g.translate(x, y); g.rotate(a);
    const leaf = (l, w) => { g.beginPath(); g.moveTo(0, -w * 0.4); g.quadraticCurveTo(l * 0.7, -w, l, 0); g.quadraticCurveTo(l * 0.7, w, 0, w * 0.4); g.closePath(); };
    leaf(l, w); g.fillStyle = rgba(rim); g.fill(); leaf(l * 0.8, w * 0.66); g.fillStyle = rgba(mid); g.fill();
    if (shaft) { g.strokeStyle = rgba(shaft); g.lineWidth = w * 0.14; g.beginPath(); g.moveTo(0, 0); g.lineTo(l * 0.8, 0); g.stroke(); }
    g.restore();
  }

  // ── the humpback. One unit is the length of its body: the snout is at x 0.5, the root of the tail at -0.5.
  const line = (T, x) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++; const [a, p] = T[i], [b, q] = T[i + 1], t = clamp((x - a) / (b - a), 0, 1), A = T[Math.max(0, i - 1)], B = T[Math.min(T.length - 1, i + 2)], m0 = (q - A[1]) / (b - A[0]) * (b - a), m1 = (B[1] - p) / (B[0] - a) * (b - a), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * p + (t3 - 2 * t2 + t) * m0 + (3 * t2 - 2 * t3) * q + (t3 - t2) * m1; };
  const BACK = [[-0.5, -0.017], [-0.4, -0.036], [-0.3, -0.064], [-0.2, -0.092], [-0.1, -0.112], [0, -0.121], [0.12, -0.116], [0.22, -0.1], [0.27, -0.092], [0.34, -0.07], [0.42, -0.046], [0.47, -0.028], [0.5, 0.004]];
  const BELLY = [[-0.5, 0.017], [-0.4, 0.03], [-0.3, 0.05], [-0.2, 0.076], [-0.1, 0.103], [0, 0.124], [0.12, 0.136], [0.24, 0.13], [0.34, 0.108], [0.42, 0.078], [0.47, 0.048], [0.5, 0.008]];
  // where the dark back gives way to the pale throat and belly: the line of the mouth, then sweeping down behind the flipper
  const JAW = [[-0.5, 0.05], [-0.24, 0.085], [-0.1, 0.088], [0.05, 0.066], [0.16, 0.052], [0.22, 0.05], [0.27, 0.028], [0.36, 0.012], [0.44, 0.004], [0.5, 0.004]];
  const KNOBS = [[0.475, -0.012], [0.452, -0.022], [0.428, -0.03], [0.4, -0.04], [0.372, -0.05], [0.345, -0.058], [0.44, -0.006], [0.41, -0.014], [0.38, -0.024], [0.35, -0.032], [0.455, 0.03], [0.43, 0.042], [0.4, 0.05], [0.37, 0.058]];
  // light a rounded thing at a dot: ny runs from -1 at its top edge to 1 at its bottom edge
  const SKYL = [196, 216, 240], SEAL = [70, 120, 134];
  function round3(c, ny, wet) {
    const nz = Math.sqrt(Math.max(0, 1 - ny * ny)), l = Math.max(0, -ny * 0.78 + nz * 0.62), k = 0.5 + 0.66 * l, top = Math.max(0, -ny) ** 2 * 0.2, low = Math.max(0, ny) ** 2 * 0.2, s = Math.max(0, -ny * 0.92 + nz * 0.4) ** 14 * wet;
    return [0, 1, 2].map(i => mix(mix(c[i] * k, SKYL[i], top), SEAL[i] * 0.7, low) + s * 190);
  }
  // paint a picture dot by dot from a function of its own units, returning [r, g, b, a] or nothing
  // It is slow work, so it can be done ahead a few rows at a time (see warmUp): past the time `paintBy` it
  // stops, returns false, and carries on from the same row when it is next asked for this picture.
  let paintBy = Infinity;
  const begun = new WeakMap();
  function perDot(g, c, k, x0, y0, f) {
    let job = begun.get(c);
    if (!job) begun.set(c, job = { im: g.createImageData(c.width, c.height), r: 0 });
    const d = job.im.data;
    do {
      const y = y0 + (job.r + 0.5) / k;
      for (let q = 0, i = job.r * c.width * 4; q < c.width; q++, i += 4) {
        const o = f(x0 + (q + 0.5) / k, y, q); if (!o) continue;
        d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = o[3] * 255;
      }
    } while (++job.r < c.height && performance.now() < paintBy);
    if (job.r < c.height) return false;
    begun.delete(c); g.putImageData(job.im, 0, 0);
    return true;
  }
  const SLATE = [60, 74, 98], CHALK = [226, 230, 232];
  const whaleU = () => (S.portrait ? Math.max(W, H * 0.55) : Math.min(W, H * 1.3)) * 0.23;
  function whaleBody() {
    return pic("whale", whaleU(), -0.52, -0.18, 0.52, 0.16, (g, c, k) => {
      const cut = Array.from({ length: c.width }, (_, q) => { const x = -0.52 + (q + 0.5) / k; return x < -0.5 || x > 0.5 ? null : [line(BACK, x), line(BELLY, x), line(JAW, x)]; });
      const done = perDot(g, c, k, -0.52, -0.18, (x, y, q) => {
        if (!cut[q]) return;
        const [a, b, j] = cut[q], px = 1 / k, cov = clamp((y - a) / px + 0.5, 0, 1) * clamp((b - y) / px + 0.5, 0, 1); if (cov <= 0) return;
        const v = clamp(((y - a) / (b - a)) * 2 - 1, -1, 1), n = noise2(x * 26, y * 60, 3), fine = noise2(x * 90, y * 140, 5);
        // slate skin, streaked and scarred along its length, paler where it is worn
        let col = mixc(SLATE, [92, 108, 132], clamp(0.25 + n * 0.45 + fine * 0.2, 0, 1)), ny = v;
        const scar = noise2(x * 14 + y * 30, y * 170 - x * 40, 9); if (scar > 0.72) col = mixc(col, [168, 182, 198], 0.45);
        // the throat: long pleats running back from the chin, dark in the folds, and a ragged edge behind the flipper
        const edge = x > 0.2 ? 0 : n * 0.018 + fine * 0.006, pale = smooth(j - 0.004, j + 0.004, y + edge) * smooth(-0.3, -0.16, x + n * 0.06);
        if (pale > 0) {
          const f = (y - j) / Math.max(0.02, b - j), w = (x > -0.12 ? 1 : smooth(-0.22, -0.12, x)), fold = Math.abs(((f * 8.5 + 0.2) % 1) - 0.5) * 2;
          let p = mixc(CHALK, [186, 196, 204], clamp(0.3 - n * 0.5, 0, 1));
          p = mixc(p, [74, 88, 108], smooth(0.62, 0.95, fold) * 0.72 * w);
          col = mixc(col, p, pale); ny += (((f * 8.5 + 0.2) % 1) - 0.5) * 0.35 * w * pale;
        }
        // the closed mouth, and the crease above the eye
        if (x > 0.2) col = mixc(col, [18, 24, 34], 0.85 * Math.exp(-(((y - j) / 0.0035) ** 2)));
        const o = round3(col, clamp(ny, -1, 1), (0.55 + n * 0.5) * (1 - pale * 0.6));
        // each knob on the head is lit on top and in shade below
        for (const [u, w] of KNOBS) { const e = Math.hypot(x - u, y - w) / 0.0072; if (e < 1.5) { const m = (w - y) / 0.0072, q = 1 - smooth(0.7, 1.5, e); for (let i = 0; i < 3; i++) o[i] += (m * 62 + 16) * q; } }
        o[3] = cov; return o;
      });
      if (!done) return false;
      // the low hooked fin on its back, the eye in its fold of skin, and barnacles on the chin
      shape(g, [-0.03, -0.112], [[-0.07, -0.128, -0.1, -0.142, -0.142, -0.152], [-0.14, -0.13, -0.145, -0.112, -0.17, -0.094]]);
      g.fillStyle = fade(g, 0, -0.152, 0, -0.1, [[0, [150, 168, 192]], [0.4, [76, 92, 118]], [1, [66, 81, 106]]]); g.fill();
      g.fillStyle = rgba([38, 48, 64]); g.beginPath(); g.ellipse(0.235, 0.026, 0.0135, 0.0095, -0.3, 0, TAU); g.fill();
      g.strokeStyle = rgba([148, 164, 184]); g.lineWidth = 0.003; g.beginPath(); g.ellipse(0.235, 0.025, 0.0135, 0.01, -0.3, Math.PI * 1.05, Math.PI * 1.9); g.stroke();
      g.fillStyle = rgba([10, 12, 18]); g.beginPath(); g.arc(0.236, 0.026, 0.0065, 0, TAU); g.fill();
      g.fillStyle = rgba([240, 246, 255]); g.beginPath(); g.arc(0.2385, 0.0235, 0.0024, 0, TAU); g.fill();
      const R = rng(77); for (let n = 0; n < 26; n++) { const x = 0.41 + R() * 0.07, y = mix(line(JAW, x) + 0.012, line(BELLY, x) - 0.004, R()); g.fillStyle = rgba(n % 3 ? [236, 234, 222] : [150, 156, 160]); g.beginPath(); g.arc(x, y, 0.0018 + R() * 0.0022, 0, TAU); g.fill(); }
    });
  }
  // the long flipper, from its shoulder at 0,0 back to its tip at -0.33: knobs along the front edge, white with grey blotches
  const flipper = (far) => pic("flipper" + far, whaleU(), -0.36, -0.06, 0.04, 0.07, (g) => {
    g.beginPath(); g.moveTo(0.02, 0.022);
    const lead = [[-0.03, 0.036], [-0.08, 0.044], [-0.13, 0.046], [-0.18, 0.044], [-0.23, 0.038], [-0.28, 0.028], [-0.315, 0.014]];
    let [x0, y0] = [0.02, 0.022]; for (const [x, y] of lead) { g.quadraticCurveTo((x0 + x) / 2 + 0.004, (y0 + y) / 2 + 0.013, x, y); x0 = x; y0 = y; }
    g.quadraticCurveTo(-0.342, 0.002, -0.33, -0.004); g.bezierCurveTo(-0.24, 0.004, -0.12, -0.022, 0.012, -0.026); g.closePath();
    g.fillStyle = far ? fade(g, 0, -0.03, 0, 0.05, [[0, [72, 88, 112]], [1, [40, 52, 72]]]) : fade(g, 0, -0.03, 0, 0.055, [[0, [255, 255, 255]], [0.5, [226, 232, 238]], [1, [150, 166, 184]]]); g.fill();
    if (far) return;
    g.save(); g.clip();
    const R = rng(9);
    for (let n = 0; n < 34; n++) { const x = 0.03 - (R() ** 1.7) * 0.32; g.fillStyle = rgba([84, 100, 124], 0.14 + 0.5 * R() * (1 + x * 2.2)); g.beginPath(); g.ellipse(x, -0.02 + R() * 0.06, 0.006 + R() * 0.018, 0.002 + R() * 0.005, 0.1, 0, TAU); g.fill(); }
    g.strokeStyle = rgba([120, 136, 156], 0.55); g.lineWidth = 0.0022; for (const o of [0, 0.012, 0.024]) { g.beginPath(); g.moveTo(0, o - 0.006); g.quadraticCurveTo(-0.16, o + 0.008, -0.3, 0.008 + o * 0.2); g.stroke(); }
    for (const [x, y] of lead) { g.fillStyle = rgba([255, 255, 255]); g.beginPath(); g.arc(x, y + 0.001, 0.006, 0, TAU); g.fill(); g.fillStyle = rgba([110, 126, 146]); g.beginPath(); g.arc(x + 0.002, y + 0.004, 0.004, 0, TAU); g.fill(); }
    g.restore();
  });
  // One half of the tail, from the root at 0,0 out to the tip at x 0.5, the trailing edge upward. Seen from below:
  // white with black veins and scratches, dark round the edge, as every humpback has its own.
  function flukeHalf(g, flip) {
    const R = rng(flip ? 31 : 32), edge = [];
    for (let k = 0; k <= 26; k++) { const t = k / 26, x = mix(0.47, 0.012, t); edge.push([x, -0.155 - 0.105 * Math.sin(Math.PI * Math.pow(1 - t, 0.8)) * (0.75 + 0.25 * Math.sin(t * 9)) - 0.045 * (1 - t) + (k % 2 ? 0.006 : -0.003) + (R() - 0.5) * 0.006]); }
    const out = () => { g.beginPath(); g.moveTo(0, 0.03); g.bezierCurveTo(0.04, 0.0, 0.1, -0.03, 0.2, -0.062); g.bezierCurveTo(0.32, -0.098, 0.42, -0.13, 0.505, -0.205); for (const [x, y] of edge) g.lineTo(x, y); g.lineTo(0, -0.135); g.closePath(); };
    out(); g.fillStyle = fade(g, 0, -0.27, 0, 0.02, [[0, [82, 98, 122]], [0.35, [52, 64, 86]], [1, [38, 48, 66]]]); g.fill();
    g.save(); out(); g.clip();
    for (let n = 0; n < 230; n++) {
      const x = 0.05 + R() * 0.4, mid = -0.075 - x * 0.2, y = mid + (R() - 0.5) * 0.12 * (1 - Math.abs(x - 0.24) * 1.5);
      if (noise2(x * 13, y * 22, flip ? 6 : 8) < -0.25) continue;
      g.fillStyle = rgba(mixc([232, 236, 238], [172, 186, 198], R()), 0.62); g.beginPath(); g.ellipse(x, y, 0.012 + R() * 0.016, 0.006 + R() * 0.007, -0.42, 0, TAU); g.fill();
    }
    // the ribs that fan out to the trailing edge, and old scratches
    g.lineWidth = 0.0035; for (let n = 0; n < 9; n++) { const e = edge[2 + n * 2 + 2]; g.strokeStyle = rgba([44, 54, 74], 0.5); g.beginPath(); g.moveTo(0.02, -0.03); g.quadraticCurveTo(e[0] * 0.65, -0.05 - e[0] * 0.16, e[0], e[1]); g.stroke(); }
    g.lineWidth = 0.002; for (let n = 0; n < 16; n++) { const x = 0.06 + R() * 0.34, y = -0.07 - x * 0.2 + (R() - 0.5) * 0.09, a = R() * 3; g.strokeStyle = rgba(n % 2 ? [246, 248, 250] : [40, 50, 68], 0.7); g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 0.05, y + Math.sin(a) * 0.02); g.stroke(); }
    g.strokeStyle = rgba([36, 46, 64]); g.lineWidth = 0.026; g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
    g.restore();
    // wet light along the trailing edge
    g.strokeStyle = rgba([206, 222, 240], 0.85); g.lineWidth = 0.005; g.beginPath(); edge.forEach(([x, y], i) => (i ? g.lineTo(x, y + 0.003) : g.moveTo(x, y + 0.003))); g.stroke();
  }
  const fluke = (flip) => pic("fluke" + flip, whaleU() * 0.68, -0.02, -0.34, 0.53, 0.06, (g) => flukeHalf(g, flip));
  // the stalk of the tail standing out of the water, foot at 0,0 and top at -1; it is stretched to its height
  const stalk = () => pic("stalk", whaleU() * 0.5, -0.2, -1.02, 0.2, 0.02, (g, c, k) => perDot(g, c, k, -0.2, -1.02, (x, y) => {
    const u = clamp(-y, 0, 1), h = 0.042 + 0.13 * (1 - u) ** 1.7, v = x / h, cov = clamp((h - Math.abs(x)) * k + 0.5, 0, 1); if (cov <= 0 || y > 0.01) return;
    const n = noise2(x * 30, y * 9, 4), ridge = Math.exp(-((x / 0.012) ** 2));
    const o = round3(mixc(SLATE, [104, 120, 144], clamp(0.2 + n * 0.5 + ridge * 0.35, 0, 1)), clamp(v * 0.92 + 0.05, -1, 1), 0.9 + n * 0.4);
    o[3] = cov; return o;
  }));

  // the leaping whale, in its own frame; `fin` swings the flippers and `flex` the tail
  function humpback(g, L, fin, flex) {
    g.save(); g.scale(L, L);
    g.save(); g.translate(0.13, 0.075); g.rotate(-0.95 - fin * 0.8); g.scale(0.9, 0.8); lay(g, flipper(1)); g.restore();
    // the tail, turned a little toward us, so both halves show
    g.save(); g.translate(-0.488, 0); g.rotate(-Math.PI / 2 + flex);
    g.save(); g.scale(0.4, 0.62); lay(g, fluke(0)); g.restore(); g.save(); g.scale(-0.3, 0.56); lay(g, fluke(1)); g.restore();
    g.restore();
    lay(g, whaleBody());
    g.save(); g.translate(0.145, 0.07); g.rotate(-0.5 + fin); lay(g, flipper(0)); g.restore();
    g.restore();
  }
  const LEAP = 0.9; // how far a leap carries it, in body lengths
  // where its middle is and how it is tilted; it comes up from below the surface and sinks back under it
  function whalePose(w, p) {
    const D = w.sz * LEAP, cx = w.x + w.dir * D * p, cy = w.y - w.sz * 0.75 * Math.sin(Math.PI * p) + w.sz * (0.1 + 0.45 * (1 - smooth(0, 0.12, p)) + 0.24 * smooth(0.86, 1, p)), vy = -w.sz * 0.75 * Math.PI * Math.cos(Math.PI * p);
    let phi = Math.atan2(vy, w.dir * D), dphi = (w.dir > 0 ? 0 : Math.PI) - phi;
    if (dphi > Math.PI) dphi -= TAU; else if (dphi < -Math.PI) dphi += TAU;
    return [cx, cy, phi + dphi * smooth(0.5, 0.82, p)];
  }
  // what it throws up as it goes: once a frame, before anything is drawn
  function stepWhale(t) {
    const w = whale; if (!w) return;
    const p = (t - w.t0) / w.dur, sz = w.sz, wl = w.y;
    if (p >= 1) { whale = null; return; }
    if (w.kind === "tail") {
      const up = smooth(0, 0.28, p) * (1 - smooth(0.72, 0.84, p));
      w.up = up; w.tilt = Math.sin(p * Math.PI * 4) * 0.1 * up + (p > 0.72 ? (p - 0.72) * 2.5 * w.dir : 0);
      w.top = [w.x + Math.sin(w.tilt) * sz * 0.2 * up, wl - sz * 0.5 * up];
      // water streaming off the trailing edge while it is up, thinning out
      if (up > 0.5) for (let k = 0, n = p < 0.5 ? 4 : 1; k < n; k++) { const u = Math.random() - 0.5; drops.push({ x: w.top[0] + u * sz * 0.6, y: w.top[1] - sz * (0.06 + Math.abs(u) * 0.16), vx: 0, vy: 0, age: 0, life: 0.5 + Math.random() * 0.4, s: 0.35 + Math.random() * 0.4 }); }
      if (p > 0.82 && !w.splashed) { w.splashed = 1; splash(w.x + w.dir * sz * 0.1, wl, 150, sz * 1.1, sz * 3.4); }
    } else {
      const [cx, cy, phi] = whalePose(w, p);
      if (p > 0.1 && p < 0.6) for (let k = 0; k < 2; k++) {
        const c = Math.cos(phi), s = Math.sin(phi), u = -0.5 + Math.random() * 0.7, v = 0.1 * (Math.random() < 0.5 ? 1 : -1) * (1 - Math.abs(u));
        const y = cy + s * u * sz + c * v * sz; if (y < wl) drops.push({ x: cx + c * u * sz - s * v * sz, y, vx: (Math.random() - 0.5) * sz * 0.2, vy: 0, age: 0, life: 0.4 + Math.random() * 0.4, s: 0.3 + Math.random() * 0.45 });
      }
      if (p > 0.04 && w.splashed === 0) { w.splashed = 1; splash(w.x + w.dir * sz * 0.15, wl, 80, sz * 0.6, sz * 2.0); }
      if (p > 0.86 && w.splashed === 1) { w.splashed = 2; splash(cx, wl, 210, sz * 1.4, sz * 3.6); }
    }
  }
  // streaks of open water across a reflection, so it breaks up as the lake does
  function breakUp(g, x0, x1, y0, y1, step, t) {
    g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000";
    for (let y = y0, k = 0; y < y1; y += step, k++) {
      const v = (y - y0) / (y1 - y0), w = (x1 - x0) * 0.2;
      for (let j = 0; j < 7; j++) { const x = x0 + (((j * 0.151 + k * 0.381 + t * 0.00002 * (k % 2 ? 1 : -1)) % 1 + 1) % 1) * (x1 - x0); g.globalAlpha = 0.5 + 0.4 * v; g.beginPath(); g.ellipse(x, y, w * (0.5 + 0.5 * rip(k * 3.1 + j * 7.7 + t * 0.0006)), step * (0.2 + 0.25 * v), 0, 0, TAU); g.fill(); }
    }
    g.restore();
  }
  function drawWhale(g, t) {
    const w = whale, p = clamp((t - w.t0) / w.dur, 0, 1), sz = w.sz, wl = w.y;
    const upper = () => { g.save(); g.beginPath(); g.rect(-W, -H, W * 3, wl + H); g.clip(); };
    const mirror = (f, a, deep) => { g.save(); g.beginPath(); g.rect(-W, wl, W * 3, H); g.clip(); g.globalAlpha = a; g.translate(0, wl); g.scale(1, -deep); g.translate(0, -wl); f(); g.restore(); };
    if (w.kind === "tail") {
      if (w.up < 0.02) return;
      const hT = sz * 0.5 * w.up, [tx, ty] = w.top;
      const tail = () => {
        g.save(); g.transform(1, 0, -(tx - w.x) / hT, 1, w.x, wl); g.scale(sz * 0.5, hT); lay(g, stalk()); g.restore();
        g.save(); g.translate(tx, ty + sz * 0.012); g.rotate(w.tilt);
        // the tips lag behind as it lifts and falls
        const s = sz * 0.68, droop = 0.16 - 0.3 * w.up + 0.05 * Math.sin(t * 0.004);
        for (const m of [1, -1]) { g.save(); g.scale(m * s, s); g.rotate(droop * 0.8); lay(g, fluke(m < 0 ? 1 : 0)); g.restore(); }
        g.restore();
      };
      mirror(tail, 0.34, 0.8); breakUp(g, w.x - sz * 0.5, w.x + sz * 0.5, wl + sz * 0.05, wl + sz * 0.7, Math.max(2, sz * 0.03), t);
      upper(); tail(); g.restore();
      return;
    }
    const [cx, cy, phi] = whalePose(w, p), fin = Math.sin(p * 7) * 0.28, flex = Math.sin(p * 9) * 0.16;
    const body = () => { g.save(); g.translate(cx, cy); g.rotate(phi); if (w.dir < 0) g.scale(1, -1); humpback(g, sz, fin, flex); g.restore(); };
    mirror(body, 0.24, 0.8); breakUp(g, cx - sz * 0.6, cx + sz * 0.6, wl + sz * 0.05, wl + sz * 0.8, Math.max(2, sz * 0.03), t);
    // the part still under water shows faintly through it
    g.save(); g.beginPath(); g.rect(-W, wl, W * 3, H); g.clip(); g.globalAlpha = 0.3 * smooth(0, 0.1, p) * (1 - smooth(0.86, 1, p)); body(); g.restore();
    upper(); body(); g.restore();
  }
  // white water where it breaks the surface, spreading and thinning
  const foams = [];
  function drawFoam(g, t) {
    const c = L.night ? [150, 170, 200] : mixc(shade([255, 255, 255], 1.1), [255, 255, 255], 0.35);
    // a collar of froth where it stands in the water
    if (whale) {
      const w = whale, sz = w.sz; let x = w.x, r = 0;
      if (w.kind === "tail") r = w.up > 0.04 ? sz * (0.1 + 0.09 * smooth(0, 0.5, w.up)) : 0;
      else { const [cx, cy, phi] = whalePose(w, clamp((t - w.t0) / w.dur, 0, 1)), u = (w.y - cy) / (Math.sin(phi) || 1e-6) / sz; if (Math.abs(u) < 0.5) { x = cx + Math.cos(phi) * u * sz; r = sz * mix(0.09, 0.2, 1 - Math.abs(u) * 2); } }
      if (r) for (let k = 0; k < 46; k++) {
        const an = (k / 46) * TAU, j = rip(k * 5.3 + t * 0.003), d = 0.92 + 0.22 * j, s = r * (0.05 + 0.07 * Math.abs(rip(k * 9.1 - t * 0.002)));
        g.fillStyle = rgba(c, (0.45 + 0.35 * j) * (Math.sin(an) > 0 ? 1 : 0.5)); g.beginPath(); g.ellipse(x + Math.cos(an) * r * d, w.y + Math.sin(an) * r * d * 0.2, s * 1.8, s * 0.6, 0, 0, TAU); g.fill();
      }
    }
    for (const f of foams) {
      const v = f.age / f.life, a = (1 - v) ** 1.4 * Math.min(1, f.age * 8), R = rng(f.seed), r = f.r * (0.55 + 0.6 * Math.sqrt(v));
      // many small flecks, gathered in streaks with water showing between, so it reads as froth and not as cloud
      for (let k = 0; k < 260; k++) {
        const an = R() * TAU, d = Math.sqrt(R()) * (0.7 + 0.3 * v), s = r * (0.008 + R() * R() * 0.036) * (1 - v * 0.4);
        if (rip(d * 9 + Math.sin(an * 3) * 1.4 + (f.seed & 63)) < -0.25 + v * 0.5) continue;
        g.fillStyle = rgba(c, a * (0.3 + R() * 0.65)); g.beginPath(); g.ellipse(f.x + Math.cos(an) * d * r, f.y + Math.sin(an) * d * r * 0.17, s * 1.9, s * 0.55, 0, 0, TAU); g.fill();
      }
    }
  }
  const wetHi = () => (L.night ? [200, 214, 236] : mixc(shade([255, 255, 255], 1.1), [255, 255, 255], 0.45));
  // spray: soft puffs, on the far side of the whale or the near one
  function drawPuffs(g, far) {
    const hi = wetHi();
    for (const d of drops) if (d.m && d.age > 0 && !!d.far === far) {
      const v = d.age / d.life, r = d.m * (0.5 + v), f = g.createRadialGradient(d.x, d.y, 0, d.x, d.y, r), a = 0.5 * (1 - v) * Math.min(1, d.age * 10);
      f.addColorStop(0, rgba(hi, a)); f.addColorStop(0.5, rgba(hi, a * 0.55)); f.addColorStop(1, rgba(hi, 0)); g.fillStyle = f; g.fillRect(d.x - r, d.y - r, r * 2, r * 2);
    }
  }
  // and the drops themselves. They fly wide, so they go straight onto the picture, each hidden by
  // as much of the dot in front of it as there is
  function drawDrops(far) {
    if (!drops.length) return;
    const hi = wetHi(), lo = L.night ? [120, 140, 172] : shade([190, 214, 228], 1.05), z = Math.max(1.4, LU * 0.5), g = ctx;
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    for (const d of drops) if (!d.m && d.age >= 0 && !!d.far === far) {
      const q = Math.floor(d.x / cw), i = Math.floor(d.y / ch) * cols + q; if (q < 0 || q >= cols || d.y < 0 || d.y >= H || (kind[i] !== 1 && kind[i] !== 2)) continue;
      const r = z * (d.s || 0.6) * 0.62, a = Math.min(1, (d.life - d.age) * 4) * (1 - front[i * 4 + 3]), v = Math.hypot(d.vx, d.vy) || 1, st = Math.min(2.4, 1 + v / (H * 0.9));
      if (a < 0.05) continue;
      g.fillStyle = rgba(lo, a * 0.9); g.beginPath(); g.ellipse(d.x, d.y, r * st, r, Math.atan2(d.vy, d.vx), 0, TAU); g.fill();
      g.fillStyle = rgba(hi, a); g.beginPath(); g.arc(d.x - r * 0.2, d.y - r * 0.25, r * 0.66, 0, TAU); g.fill();
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function stepDrops(dt) {
    for (let k = drops.length - 1; k >= 0; k--) {
      const d = drops[k];
      if ((d.age += dt) < 0) continue; // not thrown up yet
      d.vy += H * 0.9 * dt; d.x += d.vx * dt; d.y += d.vy * dt;
      if (d.age > d.life) drops.splice(k, 1);
    }
    for (let k = foams.length - 1; k >= 0; k--) if ((foams[k].age += dt) > foams[k].life) foams.splice(k, 1);
  }

  // ── the small bird, facing right, feet at 0,0 and about 1.2 tall: a tree sparrow, or a robin in winter
  const birdU = () => Math.max(LU * 3.8, W * 0.025);
  const BIRD = {
    sparrow: { back: [150, 100, 62], streak: [58, 38, 28], rim: [214, 170, 118], cap: [134, 66, 38], breast: [214, 200, 180], belly: [240, 232, 218], tail: [104, 76, 56] },
    robin: { back: [124, 104, 78], streak: [98, 80, 58], rim: [160, 138, 106], cap: [120, 100, 74], breast: [222, 176, 136], belly: [240, 234, 224], tail: [104, 84, 62] },
  };
  const birdKind = () => (season === "winter" ? "robin" : "sparrow");
  const birdSkin = (g) => shape(g, [0.585, -0.93], [[0.57, -1.13, 0.38, -1.2, 0.2, -1.1], [0.05, -1.0, -0.04, -0.9, -0.2, -0.75], [-0.38, -0.58, -0.5, -0.42, -0.6, -0.3], [-0.42, -0.15], [-0.25, -0.08, 0.05, -0.08, 0.26, -0.2], [0.47, -0.34, 0.58, -0.54, 0.53, -0.72], [0.52, -0.8, 0.57, -0.86, 0.585, -0.93]]);
  const birdBody = (perched) => pic("bird" + birdKind() + perched, birdU(), -1.2, -1.25, 0.85, 0.12, (g) => {
    const P = BIRD[birdKind()], robin = birdKind() === "robin", R = rng(5);
    // tail feathers, a few of them, one over another
    for (let k = 4; k >= 0; k--) plume(g, -0.42, -0.27, Math.PI - 0.46 - (k - 2) * 0.05, 0.74 - Math.abs(k - 1) * 0.03, 0.055, P.rim, P.tail, P.streak);
    if (perched) {
      // thin legs, and toes over the edge of the seat
      g.strokeStyle = rgba([150, 98, 74]); g.lineWidth = 0.035;
      for (const x of [0.0, 0.15]) { g.beginPath(); g.moveTo(x - 0.03, -0.18); g.lineTo(x + 0.03, 0); g.moveTo(x - 0.05, 0.01); g.lineTo(x + 0.14, 0.01); g.moveTo(x + 0.03, 0); g.lineTo(x + 0.11, 0.04); g.stroke(); }
    }
    birdSkin(g); g.fillStyle = fade(g, -0.2, -0.95, 0.25, -0.1, [[0, P.back], [0.5, mixc(P.back, P.breast, 0.5)], [1, P.belly]]); g.fill();
    g.save(); birdSkin(g); g.clip();
    // the front: breast, then white belly
    g.fillStyle = fade(g, 0.4, -0.75, 0.05, -0.05, [[0, P.breast], [0.5, mixc(P.breast, P.belly, robin ? 0.12 : 0.4)], [0.72, P.belly], [1, mixc(P.belly, [150, 150, 160], 0.35)]]);
    shape(g, [0.3, -0.9], [[0.12, -0.72, 0.1, -0.5, -0.1, -0.36], [-0.3, -0.24, -0.45, -0.2, -0.6, -0.16], [-0.3, 0.05], [0.7, 0], [0.7, -0.9]]); g.fill();
    // head
    if (robin) {
      g.fillStyle = rgba([164, 164, 160], 0.8); shape(g, [0.24, -1.12], [[0.15, -0.95, 0.16, -0.7, 0.22, -0.48], [0.32, -0.34, 0.5, -0.36, 0.7, -0.5], [0.7, -1.2]]); g.fill();
      g.fillStyle = fade(g, 0.3, -1.1, 0.4, -0.3, [[0, [236, 120, 52]], [0.6, [226, 94, 36]], [1, [196, 76, 34]]]); shape(g, [0.42, -1.14], [[0.24, -1.05, 0.2, -0.8, 0.24, -0.56], [0.3, -0.4, 0.44, -0.36, 0.7, -0.5], [0.7, -1.2]]); g.fill();
      g.fillStyle = rgba(P.cap); shape(g, [0.5, -1.1], [[0.36, -1.06, 0.24, -0.98, 0.2, -0.78], [0.05, -0.7, -0.1, -0.7, -0.2, -0.75], [0, -1.3], [0.5, -1.3]]); g.fill();
    } else {
      g.fillStyle = rgba([246, 242, 234]); g.beginPath(); g.ellipse(0.31, -0.83, 0.23, 0.13, -0.12, 0, TAU); g.fill();
      g.fillStyle = fade(g, 0, -1.2, 0, -0.9, [[0, [170, 92, 54]], [1, [122, 58, 34]]]); shape(g, [0.62, -0.97], [[0.46, -0.98, 0.3, -0.94, 0.16, -0.84], [0.05, -0.78, -0.02, -0.8, -0.1, -0.84], [0, -1.3], [0.62, -1.3]]); g.fill();
      g.fillStyle = rgba([34, 28, 28]); g.beginPath(); g.ellipse(0.26, -0.82, 0.075, 0.062, 0, 0, TAU); g.fill();
      shape(g, [0.6, -0.93], [[0.5, -0.92, 0.44, -0.9, 0.42, -0.84], [0.44, -0.74, 0.5, -0.7, 0.6, -0.68]]); g.fill();
    }
    // soft down: short strokes that follow the body
    for (let k = 0; k < 150; k++) {
      const x = -0.45 + R() * 1.0, y = -1.12 + R() * 1.05, a = 2.2 - x * 0.7 + (R() - 0.5) * 0.4;
      g.strokeStyle = rgba(R() < 0.5 ? [255, 250, 240] : P.streak, 0.05 + R() * 0.13); g.lineWidth = 0.014 + R() * 0.012; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 0.09, y + Math.sin(a) * 0.09); g.stroke();
    }
    // streaks down the back
    for (let k = 0; k < 9; k++) { const u = k / 9; plume(g, 0.1 - u * 0.5 + (k % 2) * 0.05, -0.92 + u * 0.46 + (k % 2) * 0.07, 2.42, 0.2, 0.045, P.rim, P.streak); }
    g.restore();
    if (perched) {
      // the folded wing: small feathers at the shoulder, two pale bars, then the long ones laid along the back
      for (let k = 7; k >= 0; k--) plume(g, -0.1 - k * 0.018, -0.36 - k * 0.028, Math.PI - 0.42 - k * 0.028, 0.72 - (7 - k) * 0.035, 0.05, P.rim, k % 2 ? P.streak : mixc(P.streak, P.back, 0.4), [30, 22, 18]);
      for (const [row, n, x, y, l, w, rim] of [[0, 6, -0.06, -0.33, 0.25, 0.06, robin ? P.rim : [250, 240, 222]], [1, 6, 0.05, -0.38, 0.2, 0.058, P.rim], [2, 5, 0.12, -0.47, 0.17, 0.056, robin ? P.rim : [250, 240, 222]], [3, 4, 0.17, -0.55, 0.15, 0.055, P.rim]])
        for (let k = 0; k < n; k++) plume(g, x - k * 0.028, y - k * 0.062, Math.PI - 0.55, l, w, rim, mixc(P.back, P.streak, row < 2 ? 0.55 : 0.2));
    }
    // light along the back, shade under the belly
    g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = fade(g, -0.1, -1.1, 0.12, -0.05, [[0, [255, 246, 226], 0.24], [0.4, [255, 246, 226], 0], [0.62, [40, 40, 70], 0], [1, [40, 40, 70], 0.34]]); g.fillRect(-1.2, -1.25, 2.05, 1.4); g.restore();
    // beak in two halves, and a bright eye
    const bk = robin ? [74, 58, 48] : [52, 46, 48];
    g.fillStyle = rgba(mixc(bk, [255, 255, 255], 0.22)); shape(g, [0.55, -0.98], [[0.66, -0.97, 0.76, -0.9], [0.56, -0.885]]); g.fill();
    g.fillStyle = rgba(bk); shape(g, [0.555, -0.9], [[0.75, -0.9], [0.66, -0.85, 0.56, -0.845]]); g.fill();
    g.fillStyle = rgba([236, 226, 210], robin ? 0.4 : 0.7); g.beginPath(); g.arc(0.43, -0.965, 0.058, 0, TAU); g.fill();
    g.fillStyle = rgba([12, 10, 14]); g.beginPath(); g.arc(0.432, -0.965, 0.046, 0, TAU); g.fill();
    g.fillStyle = rgba([255, 255, 255]); g.beginPath(); g.arc(0.448, -0.982, 0.016, 0, TAU); g.fill();
  });
  // an open wing, from the shoulder at 0,0: up is -y and the tip is at about -1; it is squashed and flipped as it beats
  const birdWing = () => pic("wing" + birdKind(), birdU(), -0.9, -1.12, 0.3, 0.12, (g) => {
    const P = BIRD[birdKind()], robin = birdKind() === "robin";
    for (let k = 13; k >= 0; k--) { const u = k / 13; plume(g, 0.02 - u * 0.24, -0.36 * (1 - u), -Math.PI / 2 - 0.08 - u * 1.35, mix(0.72, 0.42, smooth(0, 0.8, u)), 0.062, P.rim, k % 2 ? P.streak : mixc(P.streak, P.back, 0.35), [30, 22, 18]); }
    for (const [n, l, o, rim] of [[9, 0.3, 0, robin ? P.rim : [250, 240, 222]], [7, 0.2, 0.05, P.rim]]) for (let k = n - 1; k >= 0; k--) { const u = k / (n - 1); plume(g, 0.05 - u * 0.24 + o, -0.34 * (1 - u), -Math.PI / 2 - 0.1 - u * 1.2, l, 0.06, rim, mixc(P.back, P.streak, 0.3)); }
    g.fillStyle = rgba(P.back); shape(g, [0.12, 0.04], [[0.12, -0.2, 0.06, -0.42], [0.0, -0.42], [-0.02, -0.2, -0.16, 0.05]]); g.fill();
  });
  function drawBird(g, t) {
    const b = bird, z = birdU(), fly = b.st !== "sit";
    g.save(); g.translate(b.x, b.y + LU * (season === "winter" ? -0.4 : 0.25)); g.scale(b.face * z, z);
    if (!fly) {
      // it breathes, flicks its tail when it hops, and blinks
      const hp = clamp((t - b.hop) / 300, 0, 1), br = 1 + 0.012 * Math.sin(t * 0.006);
      g.rotate(-0.1 * Math.sin(hp * Math.PI)); g.scale(1, br); lay(g, birdBody(1));
      if ((t + 700) % 3400 < 130) { g.fillStyle = rgba(season === "winter" ? [214, 110, 60] : [168, 120, 86]); g.beginPath(); g.arc(0.432, -0.965, 0.05, 0, TAU); g.fill(); }
    } else {
      // level in the air, leaning up as it leaves and back as it lands; the wings beat, and rest for a moment between
      const beat = Math.sin(t * 0.03) * (0.75 + 0.25 * Math.sin(t * 0.004)), p = clamp((t - b.t0) / (b.st === "in" ? 2600 : 2200), 0, 1);
      g.translate(0, -0.5 - beat * 0.04); g.rotate(b.st === "in" ? mix(0.55, -0.1, smooth(0.6, 1, p)) : mix(0, 0.3, smooth(0, 0.3, p))); g.translate(0, 0.5);
      const wing = (x, y, k, a) => { g.save(); g.translate(x, y); g.rotate(-0.12); g.scale(k, beat >= 0 ? 0.18 + 0.92 * beat : -0.18 + 0.85 * beat); lay(g, birdWing(), a); g.restore(); };
      wing(0.16, -0.72, 0.9); lay(g, birdBody(0)); wing(0.06, -0.62, 1.05);
    }
    g.restore();
  }

  // ── ducks on the water, facing right, the water at y 0: a mallard hen and her ducklings
  const duckU = () => Math.max(LU * 3.4, W * 0.026);
  const duckHen = () => pic("hen", duckU() * 1.3, -1.12, -1.08, 1.05, 0.14, (g) => {
    const buff = [206, 168, 116], dark = [78, 52, 36], R = rng(8);
    const body = () => shape(g, [-1.02, -0.36], [[-0.86, -0.36, -0.7, -0.4, -0.52, -0.46], [-0.24, -0.57, 0.1, -0.56, 0.32, -0.46], [0.56, -0.36, 0.7, -0.24, 0.66, -0.1], [0.62, 0.02, 0.5, 0.08, 0.36, 0.1], [-0.36, 0.1], [-0.66, 0.06, -0.86, -0.14, -1.02, -0.36]]);
    const neck = () => shape(g, [0.16, -0.46], [[0.3, -0.52, 0.34, -0.62, 0.33, -0.76], [0.33, -0.95, 0.46, -1.03, 0.58, -1.02], [0.72, -1.0, 0.78, -0.9, 0.75, -0.78], [0.72, -0.68, 0.62, -0.66, 0.6, -0.56], [0.6, -0.42, 0.72, -0.32, 0.68, -0.16], [0.5, -0.02, 0.24, -0.2, 0.16, -0.46]]);
    // pale tail feathers
    for (let k = 0; k < 5; k++) plume(g, -0.66, -0.26 - k * 0.02, Math.PI + 0.12 + k * 0.05, 0.4 - k * 0.02, 0.05, [236, 216, 184], mixc(dark, buff, 0.4));
    body(); g.fillStyle = fade(g, 0, -0.52, 0, 0.08, [[0, [170, 128, 84]], [0.6, [190, 150, 102]], [1, [140, 106, 74]]]); g.fill();
    // rows of scalloped feathers from the tail to the breast, each with a buff rim
    g.save(); body(); g.clip();
    for (let k = 0; k < 19; k++) for (let j = 0; j < 8; j++) {
      // the rows bend with the body: up over the back, down under the breast
      const u = k / 18, x = -0.78 + k * 0.083, v = j / 7 - 0.5, y = -0.2 + v * 0.72 + (k % 2) * 0.05 + (u - 0.5) ** 2 * 0.2 * Math.sign(v), big = 1.15 - u * 0.4;
      plume(g, x + (R() - 0.5) * 0.045, y + (R() - 0.5) * 0.03, Math.PI + 0.12 - u * 0.75 + (R() - 0.5) * 0.35, 0.16 * big, 0.062 * big, mixc(buff, [226, 196, 150], R()), mixc(mixc(dark, [124, 88, 58], R()), buff, 0.12 + 0.2 * u));
    }
    g.restore();
    // the folded wing: soft coverts, the blue patch between its white bars, long feathers crossing over the tail
    for (let k = 5; k >= 0; k--) plume(g, -0.36 - k * 0.01, -0.3 - k * 0.026, Math.PI + 0.06 + k * 0.03, 0.52 - k * 0.015, 0.05, [196, 166, 126], [74, 54, 42], [48, 34, 28]);
    for (let k = 0; k < 5; k++) { const x = -0.2 - k * 0.052; for (const [o, c, l] of [[-0.012, [248, 248, 244], 0.2], [0, [30, 32, 48], 0.17], [0.012, [58, 92, 190], 0.14]]) { g.fillStyle = rgba(c); g.beginPath(); g.ellipse(x - o, -0.19 - k * 0.006, 0.034, l * 0.5, 0.75, 0, TAU); g.fill(); } }
    for (const [n, x, y, l] of [[6, -0.2, -0.33, 0.27], [6, -0.06, -0.32, 0.25], [5, 0.08, -0.33, 0.23], [4, 0.2, -0.35, 0.18]]) for (let k = 0; k < n; k++) plume(g, x - Math.abs(k - (n - 1) / 2) * 0.035, y - 0.12 + k * 0.052, Math.PI + 0.22 - k * 0.09, l, 0.056, [222, 188, 138], [92, 62, 42], [60, 40, 30]);
    // neck and head: finely streaked, with a dark crown and a dark line through the eye
    neck(); g.fillStyle = fade(g, 0, -1.02, 0, -0.2, [[0, [150, 112, 74]], [0.35, [220, 186, 140]], [0.7, [190, 148, 100]], [1, [160, 118, 78]]]); g.fill();
    g.save(); neck(); g.clip();
    for (let k = 0; k < 130; k++) { const y = -1.0 + R() * 0.82, x = 0.18 + R() * 0.6; g.strokeStyle = rgba(R() < 0.66 ? dark : [246, 224, 188], 0.18 + R() * 0.3); g.lineWidth = 0.013; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.035, y + 0.05); g.stroke(); }
    for (let k = 0; k < 16; k++) plume(g, 0.26 + (k % 4) * 0.12, -0.46 + ((k / 4) | 0) * 0.085, 2.4, 0.13, 0.05, buff, dark);
    g.fillStyle = rgba([70, 48, 36], 0.9); shape(g, [0.76, -0.93], [[0.62, -0.98, 0.46, -0.96, 0.34, -0.78], [0.2, -0.9], [0.4, -1.2], [0.8, -1.1]]); g.fill();
    g.strokeStyle = rgba([60, 42, 34], 0.9); g.lineWidth = 0.034; g.beginPath(); g.moveTo(0.75, -0.85); g.quadraticCurveTo(0.56, -0.9, 0.38, -0.78); g.stroke();
    g.restore();
    // bill, orange with a dark saddle, and the eye
    g.fillStyle = fade(g, 0, -0.9, 0, -0.72, [[0, [240, 156, 66]], [1, [196, 104, 40]]]); shape(g, [0.72, -0.9], [[0.8, -0.86, 0.84, -0.8, 0.96, -0.775], [1.0, -0.755, 0.98, -0.725, 0.94, -0.725], [0.84, -0.72, 0.76, -0.72, 0.72, -0.75]]); g.fill();
    g.fillStyle = rgba([84, 56, 40], 0.75); shape(g, [0.76, -0.87], [[0.82, -0.84, 0.86, -0.8, 0.9, -0.785], [0.84, -0.77, 0.79, -0.78, 0.76, -0.8]]); g.fill();
    g.strokeStyle = rgba([110, 60, 30], 0.8); g.lineWidth = 0.012; g.beginPath(); g.moveTo(0.95, -0.745); g.quadraticCurveTo(0.84, -0.755, 0.73, -0.775); g.stroke();
    g.fillStyle = rgba([14, 10, 12]); g.beginPath(); g.arc(0.6, -0.885, 0.034, 0, TAU); g.fill(); g.fillStyle = rgba([255, 255, 255]); g.beginPath(); g.arc(0.612, -0.898, 0.012, 0, TAU); g.fill();
    // light from above, shade toward the water
    g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = fade(g, 0, -1.02, 0, 0.08, [[0, [255, 246, 224], 0.26], [0.42, [255, 246, 224], 0.1], [0.62, [30, 40, 60], 0], [1, [30, 46, 66], 0.5]]); g.fillRect(-1.12, -1.08, 2.2, 1.24); g.restore();
  });
  const duckling = () => pic("duckling", duckU() * 1.3 * 0.62, -0.8, -1.06, 1.0, 0.14, (g) => {
    const R = rng(12), yel = [248, 212, 98], brn = [116, 84, 50];
    const body = () => shape(g, [-0.68, -0.34], [[-0.5, -0.42, -0.3, -0.5, 0.0, -0.5], [0.26, -0.5, 0.52, -0.42, 0.54, -0.16], [0.54, 0.0, 0.46, 0.08, 0.36, 0.08], [-0.4, 0.08], [-0.6, 0.0, -0.66, -0.16, -0.68, -0.34]]);
    const head = () => { g.beginPath(); g.ellipse(0.38, -0.72, 0.27, 0.25, 0, 0, TAU); };
    body(); g.fillStyle = fade(g, 0, -0.5, 0, 0.08, [[0, [180, 142, 70]], [0.45, yel], [1, [214, 168, 72]]]); g.fill();
    // down that stands off the edges a little
    const fluff = (n, cx, cy, rx, ry, c) => { for (let k = 0; k < n; k++) { const a = R() * TAU, d = 0.55 + R() * 0.48, x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d; if (y > 0.05) continue; g.strokeStyle = rgba(mixc(c, R() < 0.5 ? [255, 240, 170] : [190, 146, 62], R() * 0.6), 0.75); g.lineWidth = 0.022; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.05, y + Math.sin(a) * 0.05); g.stroke(); } };
    fluff(150, -0.06, -0.2, 0.6, 0.31, yel);
    // brown back with yellow spots, and a stub of a wing
    g.fillStyle = rgba(brn, 0.85); shape(g, [-0.66, -0.35], [[-0.44, -0.46, -0.2, -0.53, 0.06, -0.5], [0.16, -0.42, 0.1, -0.34, -0.06, -0.32], [-0.3, -0.28, -0.46, -0.24, -0.62, -0.24]]); g.fill();
    g.fillStyle = rgba(yel); g.beginPath(); g.ellipse(-0.36, -0.36, 0.07, 0.04, -0.2, 0, TAU); g.fill(); g.beginPath(); g.ellipse(-0.02, -0.41, 0.06, 0.035, 0, 0, TAU); g.fill();
    for (let k = 0; k < 6; k++) plume(g, 0.06 - k * 0.02, -0.26 + k * 0.022, Math.PI - 0.12, 0.26, 0.04, [240, 200, 100], [150, 110, 58]);
    head(); g.fillStyle = fade(g, 0, -0.98, 0, -0.46, [[0, [226, 186, 86]], [0.4, [255, 224, 118]], [1, [232, 188, 80]]]); g.fill(); fluff(110, 0.38, -0.72, 0.27, 0.25, yel);
    g.save(); head(); g.clip(); g.fillStyle = rgba(brn, 0.9); shape(g, [0.6, -0.84], [[0.46, -0.93, 0.28, -0.9, 0.16, -0.64], [0.0, -0.7], [0.2, -1.1], [0.6, -1.05]]); g.fill();
    g.strokeStyle = rgba(brn, 0.9); g.lineWidth = 0.04; g.beginPath(); g.moveTo(0.66, -0.72); g.quadraticCurveTo(0.44, -0.77, 0.2, -0.68); g.stroke(); g.restore();
    g.fillStyle = fade(g, 0, -0.8, 0, -0.62, [[0, [150, 116, 96]], [1, [92, 68, 60]]]); shape(g, [0.6, -0.8], [[0.7, -0.76, 0.76, -0.72, 0.86, -0.7], [0.9, -0.67, 0.86, -0.64, 0.8, -0.64], [0.72, -0.63, 0.66, -0.64, 0.6, -0.66]]); g.fill();
    g.fillStyle = rgba([12, 10, 12]); g.beginPath(); g.arc(0.46, -0.765, 0.045, 0, TAU); g.fill(); g.fillStyle = rgba([255, 255, 255]); g.beginPath(); g.arc(0.476, -0.782, 0.017, 0, TAU); g.fill();
    g.save(); g.globalCompositeOperation = "source-atop"; g.fillStyle = fade(g, 0, -1, 0, 0.08, [[0, [255, 250, 226], 0.2], [0.5, [255, 250, 226], 0], [1, [60, 60, 60], 0.42]]); g.fillRect(-0.8, -1.06, 1.8, 1.2); g.restore();
  });
  // how big she is where she swims, and where each one is: she leads, and the little ones paddle to keep up
  const duckSize = () => duckU() * mix(0.8, 1.3, clamp((ducks.y - S.yH) / (S.yB - S.yH), 0, 1));
  function drawDucks(g, t) {
    const D = ducks, z = duckSize(), row = [];
    for (let k = D.n; k >= 0; k--) row.push([k ? D.x - D.dir * z * (1.05 + k * 1.12) + Math.sin(t * 0.0011 + k * 2.4) * z * 0.1 : D.x, D.y + (k ? Math.sin(k * 1.7) * z * 0.13 : 0), z * (k ? 0.6 : 1), k]);
    const put = (p, x, y, s, k, m) => { g.save(); g.translate(x, y); g.scale(D.dir * s, s * m); g.rotate(Math.sin(t * (k ? 0.006 : 0.003) + k * 1.9) * (k ? 0.05 : 0.02)); lay(g, p); g.restore(); };
    // reflections first, broken by the ripples
    g.save(); g.globalAlpha = 0.4; for (const [x, y, s, k] of row) put(k ? duckling() : duckHen(), x, y + s * 0.05, s, k, -0.72); g.restore();
    breakUp(g, Math.min(row[0][0], D.x) - z, Math.max(row[0][0], D.x) + z, D.y + z * 0.12, D.y + z * 0.95, Math.max(1.5, z * 0.075), t);
    for (const [x, y, s, k] of row) {
      const bob = Math.sin(t * 0.004 + D.ph + k) * s * 0.025;
      g.save(); g.beginPath(); g.rect(x - s * 2, y - s * 2, s * 4, s * 2); g.clip(); put(k ? duckling() : duckHen(), x, y + bob, s, k, 1); g.restore();
    }
  }
  // the wake: fine lines spreading behind each one, and a bright ring where it sits in the water
  function drawWakes(g, t) {
    const D = ducks, z = duckSize(), c = mixc(shade(PAL[season].water), [255, 255, 255], 0.62);
    for (let k = 0; k <= D.n; k++) {
      const s = z * (k ? 0.6 : 1), x = k ? D.x - D.dir * z * (1.05 + k * 1.12) + Math.sin(t * 0.0011 + k * 2.4) * z * 0.1 : D.x, y = D.y + (k ? Math.sin(k * 1.7) * z * 0.13 : 0), f = D.dir;
      g.lineWidth = Math.max(0.8, s * 0.035);
      for (const [o, l, a] of [[0, 2.4, 0.6], [0.13, 1.8, 0.4], [0.26, 1.2, 0.28]]) for (const side of [-1, 1]) {
        const gr = g.createLinearGradient(x + f * s * 0.5, 0, x - f * s * l, 0); gr.addColorStop(0, rgba(c, a)); gr.addColorStop(1, rgba(c, 0));
        if (side < 0 && k === 0 && o === 0) continue;
        g.strokeStyle = gr; g.beginPath(); g.moveTo(x + f * s * (0.56 - o), y + side * s * 0.02);
        g.quadraticCurveTo(x - f * s * l * 0.4, y + s * side * (0.1 + o * 0.5) + Math.sin(t * 0.003 + k + o * 9) * s * 0.012, x - f * s * l, y + s * side * (0.24 + o)); g.stroke();
      }
      g.strokeStyle = rgba(mixc(c, [255, 255, 255], 0.3), 0.5); g.lineWidth = Math.max(0.8, s * 0.04); g.beginPath(); g.moveTo(x - f * s * 0.6, y - s * 0.02); g.quadraticCurveTo(x, y + s * 0.05, x + f * s * 0.62, y - s * 0.03); g.stroke();
    }
  }

  // ── putting them in the picture. Each has a box of whole dots round it; `over` ones pass in front of the tree
  // and grass, the others are only seen against sky and water. `after` is drawn in its own light, on top.
  const zooC = document.createElement("canvas"), zg = zooC.getContext("2d"), frontC = document.createElement("canvas"), fg = frontC.getContext("2d");
  let zoo = [], front = new Float32Array(0), inZoo = null;
  function box(x0, y0, x1, y1, over, draw, after) {
    const q0 = Math.max(0, Math.floor(x0 / cw)), r0 = Math.max(0, Math.floor(y0 / ch)), q1 = Math.min(cols, Math.ceil(x1 / cw)), r1 = Math.min(rows, Math.ceil(y1 / ch));
    if (q1 > q0 && r1 > r0) zoo.push({ q0, r0, q1, r1, over, draw, after });
  }
  function freshPics() { const key = cols + "x" + rows + ":" + DPR; if (key !== picKey) { pics.clear(); half.clear(); picKey = key; } }
  // make the season's pictures ahead of time, a few milliseconds' worth in each quiet moment, so no animal's arrival is felt
  function warmUp() {
    const idle = window.requestIdleCallback || ((f) => setTimeout(f, 60)), wet = season === "spring" || season === "summer";
    const list = [...(wet ? [stalk, whaleBody, () => flipper(0), () => flipper(1), () => fluke(0), () => fluke(1), duckHen, duckling] : []), () => birdBody(0), () => birdBody(1), birdWing];
    const next = () => { freshPics(); const f = list.shift(); if (!f) return; paintBy = performance.now() + 6; if (!f()) list.unshift(f); paintBy = Infinity; idle(next, { timeout: 200 }); };
    idle(next);
  }
  function gatherZoo(t) {
    zoo = [];
    freshPics();
    if (ducks) { const z = duckSize(), far = ducks.x - ducks.dir * z * (1.05 + ducks.n * 1.12), a = Math.min(ducks.x, far) - z * 2, b = Math.max(ducks.x, far) + z * 2; box(a, ducks.y - z * 1.2, b, ducks.y + z * 1.2, false, (g) => drawDucks(g, t), (g) => drawWakes(g, t)); }
    const puffs = drops.filter((d) => d.m);
    if (whale || puffs.length || foams.length) {
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const add = (a, b, c, d) => { x0 = Math.min(x0, a); y0 = Math.min(y0, b); x1 = Math.max(x1, c); y1 = Math.max(y1, d); };
      if (whale) { const s = whale.sz; if (whale.kind === "tail") add(whale.x - s * 0.55, whale.y - s * 0.95, whale.x + s * 0.55, whale.y + s * 0.75); else {
        const [x, y, a] = whalePose(whale, clamp((t - whale.t0) / whale.dur, 0, 1)), dx = Math.abs(Math.cos(a)) * s * 0.62, dy = Math.abs(Math.sin(a)) * s * 0.62, e = s * 0.3; // its length, tilted, and room for the tail and flippers
        add(x - dx - e, y - dy - e, x + dx + e, whale.y + s * 0.6);
      } }
      for (const d of puffs) { const r = d.m * 1.5; add(d.x - r, d.y - r, d.x + r, d.y + r); }
      for (const f of foams) add(f.x - f.r * 1.3, f.y - f.r * 0.3, f.x + f.r * 1.3, f.y + f.r * 0.3);
      box(x0, y0, x1, y1, false, (g) => { drawPuffs(g, true); if (whale) drawWhale(g, t); }, (g) => { drawFoam(g, t); drawPuffs(g, false); });
    }
    if (bird) { const z = birdU() * 1.5; box(bird.x - z, bird.y - z * 1.3, bird.x + z, bird.y + z * 0.8, true, (g) => drawBird(g, t)); }
    if (front.length !== cols * rows * 4) front = new Float32Array(cols * rows * 4);
    inZoo = zoo.length ? zoo.reduce((a, z) => [Math.min(a[0], z.q0), Math.min(a[1], z.r0), Math.max(a[2], z.q1), Math.max(a[3], z.r1)], [cols, rows, 0, 0]) : null;
    // the drops fly wider than the animals' boxes: take in every one of them too
    for (const d of drops) if (!d.m && d.age >= 0) {
      const q = clamp(Math.floor(d.x / cw), 0, cols - 1), r = clamp(Math.floor(d.y / ch), 0, rows - 1);
      if (!inZoo) inZoo = [q, r, q + 1, r + 1];
      else { if (q < inZoo[0]) inZoo[0] = q; if (r < inZoo[1]) inZoo[1] = r; if (q >= inZoo[2]) inZoo[2] = q + 1; if (r >= inZoo[3]) inZoo[3] = r + 1; }
    }
  }
  function drawZoo() {
    // the light of the hour, as one wash: the same darkening and tint that shade() gives the scenery
    const l = L.light * 0.88, T = mixc(L.hor, [20, 30, 60], L.night ? 0.6 : 0), A = clamp(1 - l, 0.12, 1), wash = rgba([T[0] * 0.12 / A, T[1] * 0.12 / A, T[2] * 0.12 / A], A);
    drawDrops(true);
    for (const z of zoo) {
      // a big one on a sharp screen is drawn a little coarser: it doesn't show, and it costs half as much
      const nq = z.q1 - z.q0, nr = z.r1 - z.r0, full = cw * DPR, fine = nq * nr * full * full > 4e5 ? 0.7 : 1, cp = full * fine, w = Math.ceil(nq * cp), h = Math.ceil(nr * cp);
      if (zooC.width < w || zooC.height < h) { zooC.width = Math.max(zooC.width, w); zooC.height = Math.max(zooC.height, h); }
      zg.setTransform(1, 0, 0, 1, 0, 0); zg.globalCompositeOperation = "source-over"; zg.globalAlpha = 1; zg.clearRect(0, 0, w, h);
      zg.setTransform(DPR * fine, 0, 0, DPR * fine, -z.q0 * cp, -z.r0 * cp); zg.imageSmoothingEnabled = true; zg.imageSmoothingQuality = "medium"; zg.lineCap = "round";
      z.draw(zg);
      zg.globalCompositeOperation = "source-atop"; zg.fillStyle = wash; zg.fillRect(z.q0 * cw, z.r0 * ch, nq * cw, nr * ch);
      // warmer on the side of the sun, most when it is low
      if (!L.night) {
        const lit = 0.1 + 0.16 * (1 - smooth(0.6, 1, L.light)), gr = zg.createLinearGradient(S.sunX, 0, (z.q0 + z.q1) / 2 * cw > S.sunX ? z.q1 * cw : z.q0 * cw, 0);
        gr.addColorStop(0, rgba(sunC, lit)); gr.addColorStop(1, rgba(sunC, 0)); zg.fillStyle = gr; zg.fillRect(z.q0 * cw, z.r0 * ch, nq * cw, nr * ch);
      }
      zg.globalCompositeOperation = "source-over"; if (z.after) z.after(zg);
      // whatever is in front of it, dot by dot: fronds, ropes, falling leaves, ferns, beams of light
      if (frontC.width < nq || frontC.height < nr) { frontC.width = Math.max(frontC.width, nq); frontC.height = Math.max(frontC.height, nr); }
      const im = fg.createImageData(nq, nr), d = im.data, td = tileImg.data;
      for (let r = 0, j = 0; r < nr; r++) for (let q = 0, i = (z.r0 + r) * cols + z.q0; q < nq; q++, i++, j += 4) {
        if (!z.over && kind[i] !== 1 && kind[i] !== 2) { d[j] = td[i * 4]; d[j + 1] = td[i * 4 + 1]; d[j + 2] = td[i * 4 + 2]; d[j + 3] = 255; continue; }
        const a = front[i * 4 + 3]; if (a < 0.01) continue;
        d[j] = front[i * 4] / a; d[j + 1] = front[i * 4 + 1] / a; d[j + 2] = front[i * 4 + 2] / a; d[j + 3] = a * 255;
      }
      fg.putImageData(im, 0, 0);
      zg.setTransform(1, 0, 0, 1, 0, 0); zg.globalCompositeOperation = "source-atop"; zg.imageSmoothingEnabled = false; zg.drawImage(frontC, 0, 0, nq, nr, 0, 0, nq * cp, nr * cp);
      ctx.imageSmoothingEnabled = fine < 1; ctx.drawImage(zooC, 0, 0, nq * cp, nr * cp, z.q0 * full, z.r0 * full, nq * full, nr * full); ctx.imageSmoothingEnabled = false;
    }
    drawDrops(false);
  }

  // Everything that moves on its own layer: laid over the scene after the lake's reflections.
  function paintFx(t) {
    fxOn = ripples.length > 0 || lanterns.length > 0;
    if (!fxOn) return;
    fxc.setTransform(1, 0, 0, 1, 0, 0); fxc.clearRect(0, 0, cols, rows); fxc.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);
    drawRipples(fxc);
    for (const l of lanterns) drawLantern(fxc, l, t);
  }

  /* ── ferns, ivy, vines and reeds, in layers ────────────────────────── */

  // Plants at three distances: vines hanging from the branch, ivy and ferns round the trunk and along the
  // bank, and big dark ferns and vines close to us at the edges of the picture. Each is drawn once as a
  // cut-out: how much of every dot it covers, and its colour in plain daylight. Every frame the cut-outs
  // are laid into two sheets of dots, leaning with the breeze, with the light of the hour on them:
  // `mid` goes behind the swing, `near` in front of everything.
  // The vines keep the tree's own colours, so they belong to it: in flower in spring, with a few new leaves
  // (`sprig`) among the blossom, green in summer, turned in autumn, and bare stems under snow in winter.
  const PLANT = {
    spring: { fern: [[126, 186, 78], [106, 170, 74], [152, 202, 96]], vine: [[236, 146, 186], [246, 178, 208], [214, 108, 158], [250, 200, 220]], sprig: [[146, 176, 92], [168, 192, 108]], reed: [[120, 176, 84], [150, 196, 98]] },
    summer: { fern: [[70, 144, 62], [92, 162, 66], [56, 124, 58]], vine: [[54, 122, 56], [80, 146, 64], [44, 104, 52]], reed: [[92, 150, 70], [126, 172, 78]] },
    autumn: { fern: [[178, 126, 52], [150, 92, 42], [128, 132, 60], [196, 148, 62]], vine: [[214, 100, 38], [234, 142, 50], [180, 62, 34], [222, 118, 42]], reed: [[190, 156, 84], [164, 126, 66]] },
    winter: { fern: [[150, 138, 112], [122, 128, 108]], vine: [[140, 114, 90]], reed: [[176, 156, 118], [150, 132, 102]] },
  };
  const FROST = [236, 241, 250];
  let plants = [], plantKey = "", midP = new Float32Array(0), nearP = new Float32Array(0), hangA = new Float32Array(0), castFrom = 0;
  let hangN = new Int32Array(0), hangCount = 0; // the cells the hanging vines cover
  // the stretches of each sheet written last time (start and end of each), so only those are wiped
  const midRuns = [], nearRuns = [];
  let laid = 0, laidKey = "";

  // where the pointer is, -1 to 1 across the screen: the nearest layer slides a little against the rest
  const look = { to: 0, x: 0 };
  window.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") look.to = (e.clientX / W) * 2 - 1; });

  // one leaflet: a pointed blade from x, y along a; one half a little darker, so it folds down the middle
  function blade(g, x, y, a, l, w, c, k) {
    const cx = Math.cos(a), cy = Math.sin(a), px = -cy * w, py = cx * w;
    for (const s of [1, -1]) {
      g.fillStyle = rgba([c[0] * k * (s > 0 ? 0.84 : 1), c[1] * k * (s > 0 ? 0.84 : 1), c[2] * k * (s > 0 ? 0.88 : 1)]);
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cx * l * 0.4 + px * s, y + cy * l * 0.4 + py * s, x + cx * l, y + cy * l); g.closePath(); g.fill();
    }
  }
  // a fern's frond: it leaves the ground at a, arches over by `bend`, and carries leaflets in pairs that
  // shorten toward the tip
  function fernFrond(g, x, y, a, len, wide, bend, c, k, snow) {
    // leaflets sit far enough apart for the background to show between them, however few dots there are
    const gap = Math.max(cw * 2.7, len / 26), n = Math.max(7, Math.round(len / gap)), pts = [];
    for (let q = 0; q <= n; q++) { pts.push([x, y, a]); a += (bend / n) * (0.5 + q / n); x += Math.cos(a) * len / n; y += Math.sin(a) * len / n; }
    for (let q = 1; q <= n; q++) {
      const u = q / n, [px, py, pa] = pts[q], l = wide * Math.pow(Math.sin(Math.PI * Math.pow(0.05 + 0.93 * u, 0.66)), 0.8) + cw;
      for (const s of [-1, 1]) {
        const ta = pa + s * mix(1.3, 0.6, u), up = Math.sin(ta) < 0.15; // the side turned to the sky is lit
        blade(g, px, py, ta, l, Math.min(gap * 0.62, Math.max(cw * 1.15, l * 0.24)), snow && up ? mixc(c, FROST, snow * (0.35 + 0.65 * u)) : c, k * mix(0.6, 1.15, Math.min(1, u * 1.4)) * (up ? 1.1 : 0.78));
      }
    }
    g.strokeStyle = rgba([c[0] * k * 0.8, c[1] * k * 0.7, c[2] * k * 0.6]); g.lineWidth = Math.max(cw * 0.6, len * 0.008); g.lineCap = "round";
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
  }
  // an ivy leaf: five points round a heart, pointing along a
  const IVY = [[-0.12, 0.3], [0.18, 0.9], [0.5, 0.5], [1.0, 0.62], [0.98, 0.26], [1.5, 0]];
  function ivyLeaf(g, x, y, a, r, c, k) {
    const cx = Math.cos(a), cy = Math.sin(a);
    for (const s of [1, -1]) {
      g.fillStyle = rgba([c[0] * k * (s > 0 ? 0.8 : 1), c[1] * k * (s > 0 ? 0.8 : 1), c[2] * k * (s > 0 ? 0.84 : 1)]);
      g.beginPath(); g.moveTo(x, y); for (const [u, v] of IVY) g.lineTo(x + (cx * u - cy * v * s) * r, y + (cy * u + cx * v * s) * r); g.closePath(); g.fill();
    }
    if (r > cw * 5) { g.strokeStyle = rgba([c[0] * k * 1.2, c[1] * k * 1.2, c[2] * k * 1.1]); g.lineWidth = cw * 0.8; g.beginPath(); g.moveTo(x, y); g.lineTo(x + cx * r * 1.2, y + cy * r * 1.2); g.stroke(); }
  }
  // a vine in flower: small blossoms crowded round the stem, thinning to a tip, dark at the back and lit
  // on the left like the fronds beside it, with a new leaf here and there
  function bloomStem(g, R, pts, r, P, kAt) {
    const n = pts.length - 1, z = Math.max(cw * 1.25, r * 0.36), per = Math.max(1, Math.round(Math.abs(pts[n][1] - pts[0][1]) / n / z * 2.6));
    for (const front of [0, 1]) for (let q = 0; q < n; q++) for (let m = 0; m < per; m++) {
      const u = (q + m / per) / n, f = m / per, x = mix(pts[q][0], pts[q + 1][0], f), y = mix(pts[q][1], pts[q + 1][1], f);
      const w = r * (1.3 - 0.95 * u) * (0.85 + 0.45 * noise1(u * n * 0.45, r * 7)), o = (R() * 2 - 1) * (front ? 0.8 : 1.1), bx = x + o * w, by = y + (R() - 0.5) * z;
      const k = (front ? 1.02 : 0.68) * (1 - 0.2 * o) * (0.84 + R() * 0.3) * kAt(bx), c = P.vine[(R() * P.vine.length) | 0];
      if (R() < 0.045) { ivyLeaf(g, bx, by, Math.PI / 2 + o * -1.2, z * 1.5, P.sprig[m % P.sprig.length], k); continue; }
      if (z < cw * 2.2) { g.fillStyle = rgba([c[0] * k, c[1] * k, c[2] * k]); g.beginPath(); g.arc(bx, by, z * 0.8, 0, TAU); g.fill(); continue; }
      const a = R() * TAU;
      for (let e = 0; e < 5; e++) {
        const b = a + e * TAU / 5, d = k * (0.96 - 0.14 * Math.sin(b)); // the petals turned to the sky are lit
        g.fillStyle = rgba([c[0] * d, c[1] * d, c[2] * d]);
        g.beginPath(); g.arc(bx + Math.cos(b) * z * 0.55, by + Math.sin(b) * z * 0.55, z * 0.46, 0, TAU); g.fill();
      }
      g.fillStyle = rgba([176 * k, 64 * k, 112 * k]); g.beginPath(); g.arc(bx, by, Math.max(cw * 0.5, z * 0.2), 0, TAU); g.fill();
    }
  }
  // a vine in winter: the stem and a few long side shoots hanging from it, a little snow caught where they fork
  // (`bark`: it clings to the trunk, so it is paler than the bark, with its shadow beside it and no snow)
  function bareStem(g, R, pts, r, c, kAt, snow, bark) {
    const n = pts.length - 1, w = Math.max(cw * 1.15, r * 0.26), up = pts[n][1] < pts[0][1] ? -1 : 1;
    g.lineCap = g.lineJoin = "round";
    const line = (path, w0, k) => {
      if (bark) { g.strokeStyle = rgba([40, 28, 22], 0.6); g.lineWidth = w0; g.beginPath(); path.forEach((p, q) => (q ? g.lineTo(p[0] + w0 * 0.8, p[1]) : g.moveTo(p[0] + w0 * 0.8, p[1]))); g.stroke(); k *= 1.3; }
      for (let q = 1; q < path.length; q++) { g.strokeStyle = rgba([c[0] * k, c[1] * k, c[2] * k]); g.lineWidth = Math.max(cw * 0.85, w0 * (1 - 0.6 * q / path.length)); g.beginPath(); g.moveTo(...path[q - 1]); g.lineTo(...path[q]); g.stroke(); }
    };
    const forks = [];
    for (let q = 1 + (R() * 2 | 0); q < n - 1; q += 2 + (R() * 3 | 0)) {
      const s = R() < 0.5 ? 1 : -1, [x, y] = pts[q], l = r * (1.6 + R() * 2.2) * (1 - 0.5 * q / n), path = [[x, y]], w0 = R() * 9;
      for (let e = 1; e <= 6; e++) { const f = e / 6; path.push([x + s * r * (0.35 + R() * 0.12) * Math.sqrt(f) * 2 + noise1(f * 2 + w0, 67) * r * 0.25, y + up * l * f]); }
      line(path, w * 0.7, kAt(x) * 0.88); forks.push([x, y, s]);
    }
    line(pts, w, kAt(pts[n >> 1][0]));
    if (!bark) for (const [x, y, s] of forks) if (R() < snow) { g.fillStyle = rgba(FROST); g.beginPath(); g.ellipse(x + s * w * 0.5, y - w * 0.5, Math.max(cw * 1.1, w * 0.85), Math.max(cw * 0.6, w * 0.4), 0, 0, TAU); g.fill(); }
  }
  // leaves either side of a stem that runs through pts, back ones dark, front ones light, smaller toward the tip
  function vineStem(g, R, pts, r, P, kAt, snow, bark) {
    if (snow || P.sprig) {
      // these draw from their own run of numbers, and use up what the leaves would, so the ferns keep their places
      const own = rng(1 + R() * 1e9); for (let q = pts.length * 10 - 10; q > 0; q--) R();
      return snow ? bareStem(g, own, pts, r, P.vine[0], kAt, snow, bark) : bloomStem(g, own, pts, r, P, kAt);
    }
    const cols4 = P.vine;
    g.strokeStyle = rgba([92, 78, 52]); g.lineWidth = Math.max(cw * 0.9, r * 0.22); g.lineCap = g.lineJoin = "round";
    g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    const n = pts.length - 1, hue = R() * cols4.length;
    for (const front of [0, 1]) for (let q = 0; q < n; q++) {
      const u = q / n, [x, y] = pts[q], s = (q + front) % 2 ? 1 : -1, z = r * (1 - 0.5 * u) * (0.75 + R() * 0.5);
      const k = (front ? 1.12 : 0.58) * (0.84 + R() * 0.36) * kAt(x), i = Math.floor(hue + u * 1.4 + R() * 0.8), c = cols4[i % cols4.length];
      const out = z * (front ? 0.3 : 0.55), lx = x + s * out, ly = y + (R() - 0.5) * z * 0.4, a = Math.PI / 2 - s * (0.45 + R() * 0.8);
      if (front && q === n - 1) ivyLeaf(g, pts[n][0], pts[n][1] - z * 0.7, Math.PI / 2, z * 0.8, c, k);
      ivyLeaf(g, lx, ly, a, z, c, k);
    }
  }
  function reedTuft(g, R, x, y, h, n, cs, k, snow) {
    for (let q = 0; q < n; q++) {
      const f = R() + R() - 1, a = f * 0.55, l = h * (0.45 + R() * 0.6) * (1 - 0.3 * Math.abs(f)), bx = x + f * h * 0.42, tx = bx + Math.sin(a) * l * 1.3, ty = y - Math.cos(a) * l, w = cw * (0.6 + R() * 0.45);
      const c = cs[(R() * cs.length) | 0], kk = k * (0.7 + 0.45 * R()), col = snow && R() < 0.5 ? mixc(c, FROST, snow * 0.7) : c;
      g.fillStyle = rgba([col[0] * kk, col[1] * kk, col[2] * kk]);
      const mx = bx + Math.sin(a) * l * 0.3, my = y - l * 0.55;
      g.beginPath(); g.moveTo(bx - w, y); g.quadraticCurveTo(mx - w, my, tx, ty); g.quadraticCurveTo(mx + w, my, bx + w, y); g.closePath(); g.fill();
    }
  }

  function buildPlants() {
    const key = season + ":" + cols + "x" + rows + ":" + W + "x" + H; if (key === plantKey) return; plantKey = key;
    midP = new Float32Array(cols * rows * 4); nearP = new Float32Array(cols * rows * 4); hangA = new Float32Array(cols * rows); hangN = new Int32Array(cols * rows); hangCount = 0;
    midRuns.length = nearRuns.length = 0; laidKey = "";
    plants = [];
    const P = PLANT[season], snow = season === "winter" ? 0.75 : 0, { portrait, yB, tx, tw, sx, seatW } = S, U = Math.min(H, W * 1.25), R = rng(41);
    const pick = (l) => l[(R() * l.length) | 0], c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true });
    // draw one cut-out; [x0, y0, x1, y1] is the box it fits in, `root` where it is held, up: stands or hangs
    const cut = (o, box, fn) => {
      const pad = Math.ceil(cols * 0.04) + 5, q0 = Math.max(-pad, Math.floor(box[0] / cw)), r0 = Math.max(0, Math.floor(box[1] / ch)), q1 = Math.min(cols + pad, Math.ceil(box[2] / cw)), r1 = Math.min(rows, Math.ceil(box[3] / ch)), w = q1 - q0, h = r1 - r0;
      if (w < 2 || h < 2) return;
      c.width = w; c.height = h; g.setTransform(1 / cw, 0, 0, 1 / ch, -q0, -r0); fn(g);
      const d = g.getImageData(0, 0, w, h).data, px = new Float32Array(w * h * 4), from = new Int16Array(h).fill(w), to = new Int16Array(h);
      for (let r = 0, i = 0; r < h; r++) for (let q = 0; q < w; q++, i += 4) {
        // a firm edge: dots less than a fifth covered are cut away, the rest quickly become solid
        const a = smooth(0.2, 0.72, d[i + 3] / 255); if (a <= 0) continue;
        px[i] = d[i] * a; px[i + 1] = d[i + 1] * a; px[i + 2] = d[i + 2] * a; px[i + 3] = a;
        if (q < from[r]) from[r] = q; if (q >= to[r]) to[r] = q + 1;
      }
      let sil = null;
      if (o.shadow) { sil = document.createElement("canvas"); sil.width = w; sil.height = h; const sg = sil.getContext("2d"), im = sg.createImageData(w, h); for (let i = 3; i < px.length; i += 4) im.data[i] = px[i] * 255; sg.putImageData(im, 0, 0); }
      plants.push(Object.assign({ q0, r0, w, h, px, from, to, sil, ph: R() * TAU, sway: 1, tone: 1, dim: 1, reach: Math.max(1, Math.abs(o.up ? o.y / ch - r0 : r1 - o.y / ch)) }, o));
    };
    // a whole fern, in three cut-outs that sway apart: back fronds dark, front fronds light
    const fern = (x, y, size, o, lean = 0, spread = 1.25, count = 11) => {
      const col = pick(P.fern), n = Math.round(snow ? count * 0.7 : count), all = [];
      for (let q = 0; q < n; q++) { const f = n > 1 ? q / (n - 1) * 2 - 1 : 0; all.push([f * spread + (R() - 0.5) * 0.24 + lean, size * (1.04 - 0.22 * Math.abs(f)) * (0.82 + R() * 0.3), R()]); }
      for (let part = 0; part < 3; part++) cut({ up: true, x, y, tone: o.tone, near: o.near, sway: o.sway || 1, shadow: !o.near, foot: part === 0 }, [x - size * 1.15, y - size * 1.12, x + size * 1.15, y + size * 0.3], (g) => {
        all.forEach(([a, l, r], q) => {
          if ((q * 2 + 1) % 3 !== part) return;
          const low = part === 2 ? 0.78 : 1; // the front ones are shorter and bow lower
          fernFrond(g, x + a * size * 0.05, y, -Math.PI / 2 + a * (part === 2 ? 1.05 : 0.85), l * low, l * 0.19, (a >= 0 ? 1 : -1) * (0.65 + 0.5 * Math.abs(a) + r * 0.35), mixc(col, pick(P.fern), 0.3), [0.68, 0.88, 1.08][part], snow);
        });
      });
    };
    const reeds = (x, h, n, tone) => { const y = yB + H * 0.014; cut({ up: true, x, y, tone, sway: 1.3 }, [x - h * 1.2, y - h * 1.1, x + h * 1.2, y + ch], (g) => reedTuft(g, R, x, y, h, n, P.reed, 1, snow)); };
    const drop = (x, y, len, r, o) => {
      const n = Math.max(5, Math.round(len / (r * (snow ? 1.25 : 0.95)))), pts = [], w0 = R() * 9;
      for (let q = 0; q <= n; q++) pts.push([x + noise1(q * 0.23 + w0, 61) * r * 1.1, y + len * q / n]);
      cut({ up: false, x, y, hang: !o.near, near: o.near, tone: o.tone, sway: o.sway || 1 }, [x - r * 3.4, y - r, x + r * 3.4, y + len + r * 2.4], (g) => {
        if (!o.near || !P.sprig) return vineStem(g, R, pts, r, P, () => 1, snow);
        // close to us a vine in flower is a loose spray of thin ones, or it would hang there like a rope
        for (const [dx, l, k] of [[-0.75, 0.62, 0.8], [0.85, 0.74, 0.86], [0.05, 1, 1.05]]) {
          const m = Math.max(4, Math.round(n * l)); vineStem(g, dx ? rng(9 + dx * 100) : R, pts.slice(0, m + 1).map(([a, b], q) => [a + dx * r * (0.75 + 0.35 * noise1(q * 0.4 + dx * 9, 62)), b]), r * 0.5, P, () => k, snow);
        }
      });
    };

    // vines from the big branch, well clear of the swing, and from the smaller one past the trunk
    const leaf = Math.max(cw * 3.4, U * 0.0165);
    for (const [f, l] of portrait ? [[0.05, 0.3], [0.2, 0.17], [0.76, 0.2]] : [[0.045, 0.34], [0.115, 0.2], [0.235, 0.36], [0.285, 0.18], [0.735, 0.27], [0.765, 0.15]]) {
      const x = W * f; if (Math.abs(x - sx) < seatW * 0.9) continue;
      drop(x, S.branchY(x) - H * 0.005, H * l * (0.9 + R() * 0.2), leaf * (0.9 + R() * 0.25), { tone: 0.95 });
    }

    // ivy climbing the trunk out of a skirt of leaves at its foot: thick low down, a few stems reaching up,
    // most of the bark left bare; lit on the left like the bark, in shade on the right
    const foot = yB + H * 0.06, tl = tx - tw / 2;
    cut({ up: true, x: tx, y: foot, sway: 0, tone: 0.95 }, [tl - tw * 0.6, H * 0.08, tx + tw, foot + H * 0.02], (g) => {
      const across = (x) => mix(1.12, 0.5, smooth(-0.1, 0.95, (x - tl) / tw));
      const stem = (f0, f1, top, wav, r) => {
        const n = Math.round((foot - top) / (r * (snow ? 1.3 : 0.8))), pts = [], w0 = R() * 9;
        for (let q = 0; q <= n; q++) { const u = q / n, y = mix(foot, top, u), flare = smooth(0.2, 0, u) * -0.3 * (1 - f0); pts.push([tl + tw * (mix(f0, f1, u) + flare + wav * noise1(u * 3.2 + w0, 63)), y]); }
        vineStem(g, R, pts, r, P, across, snow, true);
      };
      const z = Math.max(cw * 2.8, U * 0.0125);
      stem(0.1, 0.62, H * (portrait ? 0.38 : 0.22), 0.2, z); stem(0.02, 0.06, H * 0.6, 0.06, z); stem(0.5, 0.4, H * 0.64, 0.12, z);
      if (!portrait) { stem(0.72, 0.86, H * 0.5, 0.1, z); stem(0.3, 0.16, H * 0.5, 0.14, z); }
    });

    // reeds at the water's edge, in a few clumps with open water between them
    for (const [f, h, n] of portrait ? [[0.04, 0.1, 13], [0.2, 0.065, 8], [0.76, 0.075, 9]] : [[0.02, 0.13, 16], [0.085, 0.09, 12], [0.215, 0.07, 9], [0.255, 0.105, 13], [0.665, 0.07, 9], [0.7, 0.1, 13], [0.96, 0.12, 15]]) reeds(W * f, H * h, n, 0.92);

    // ferns round the tree and along the bank; the grass under the swing stays open
    const spots = portrait
      ? [[0.1, 0.09, 0.12], [0.7, 0.3, 0.15], [0.94, 0.36, 0.17]]
      : [[0.045, 0.13, 0.13], [0.17, 0.09, 0.1], [0.275, 0.2, 0.12], [0.725, 0.24, 0.12], [0.775, 0.36, 0.15], [0.93, 0.33, 0.16], [0.99, 0.16, 0.13]];
    for (const [f, v, z] of spots.sort((a, b) => a[1] - b[1])) fern(W * f, yB + (H - yB) * v, U * z, { tone: 0.98 });

    // close to us: great ferns in the bottom corners and vines down the edges, darker, framing the view
    const bot = H * 1.05;
    fern(-W * 0.01, bot, U * (portrait ? 0.38 : 0.42), { near: 1, tone: 0.6, sway: 0.7 }, 0.45, 0.85, 9);
    fern(W * (portrait ? 0.16 : 0.12), bot + H * 0.02, U * (portrait ? 0.2 : 0.27), { near: 1, tone: 0.72, sway: 0.8 }, 0.1, 1.2, 9);
    fern(W * 1.01, bot, U * (portrait ? 0.28 : 0.3), { near: 1, tone: 0.6, sway: 0.7 }, -0.45, 0.85, 9);
    if (!portrait) fern(W * 0.9, bot + H * 0.05, U * 0.2, { near: 1, tone: 0.72, sway: 0.8 }, -0.1, 1.2, 9);
    const big = U * (portrait ? 0.036 : 0.04), lift = P.sprig ? 0.24 : 0; // blossom goes grey if it is kept as dark as leaves
    drop(W * 0.004, -H * 0.02, H * (portrait ? 0.5 : 0.62), big, { near: 1, tone: 0.5 + lift, sway: 0.8 });
    if (!portrait) { drop(W * 0.05, -H * 0.02, H * 0.36, big * 0.85, { near: 1, tone: 0.56 + lift, sway: 0.9 }); drop(W * 0.992, -H * 0.02, H * 0.56, big * 0.95, { near: 1, tone: 0.5 + lift, sway: 0.8 }); }
    castFrom = 0;
  }

  // the plants' own shadows on the grass: each cut-out folded down toward us about its foot and leaned away from the sun
  function plantShadows(g) {
    for (const p of plants) {
      if (!p.sil) continue;
      if (p.foot) for (const z of [1, 0.6]) { g.fillStyle = rgba(shCol, 0.1 + shA * 0.12); g.beginPath(); g.ellipse(p.x, p.y, p.w * cw * 0.17 * z, H * 0.011 * z, 0, 0, TAU); g.fill(); }
      if (shA < 0.03) continue;
      const lean = clamp((p.x - S.sunX) / W, -0.9, 0.9) * 0.9;
      g.save(); g.transform(1, 0, -lean, -0.42, p.x, p.y); g.translate(p.q0 * cw - p.x, p.r0 * ch - p.y);
      g.globalAlpha = shA * 0.7; g.drawImage(p.sil, 0, 0, p.w * cw, p.h * ch); g.restore();
    }
  }

  // Lay the cut-outs into their sheets for this moment, back to front.
  function layPlants(t, dt) {
    const still = reduced.matches, wind = still ? 0 : noise1(t * 0.00012, 9), n4 = cols * 4;
    look.x += ((still ? 0 : look.to) - look.x) * Math.min(1, dt * 2.5);
    // In a calm breeze the leaves move a small part of a dot from one frame to the next, so the two sheets
    // take turns. When the wind gets up, the light changes or the mouse slides the view, both are laid.
    const both = laidKey !== stillKey || castFrom < 2 || gust.v > 0 || Math.abs((still ? 0 : look.to) - look.x) > 0.01;
    const doMid = both || laid % 2 === 0, doNear = both || laid % 2 === 1;
    laid++; laidKey = stillKey;
    if (doMid) {
      for (let k = 0; k < midRuns.length; k += 2) midP.fill(0, midRuns[k], midRuns[k + 1]);
      for (let k = 0; k < hangCount; k++) hangA[hangN[k]] = 0;
      midRuns.length = 0; hangCount = 0;
    }
    if (doNear) { for (let k = 0; k < nearRuns.length; k += 2) nearP.fill(0, nearRuns[k], nearRuns[k + 1]); nearRuns.length = 0; }
    const day = hour > 6 && hour < 19.4, high = day ? Math.sin(((hour - 6) / 13.4) * Math.PI) : 0, thru = day ? 0.34 * smooth(0, 0.25, high) : 0;
    const T = mixc(L.hor, [20, 30, 60], L.night ? 0.6 : 0), shR = shA > 0.02 && castFrom ? shadowRows() : null;
    for (const p of plants) {
      if (p.near ? !doNear : !doMid) continue;
      // the breeze: slow and small, with a longer lean when a gust comes through
      const lean = still ? 0 : ((wind * 0.6 + 0.4 * Math.sin(t * 0.0008 + p.ph)) * 0.011 + gust.v * (gust.dir * 0.035 + 0.008 * Math.sin(t * 0.006 + p.ph))) * p.sway * H / cw * Math.min(1, p.reach * ch / (H * 0.2));
      // ferns that stand in the tree's shade are darker; it is looked up at their feet and eased
      if (shR && p.up && !p.near && p.sway) { const r = Math.min(rows - 1, Math.floor(p.y / ch)), o = shR[r] ? shadeAt(shR[r], clamp(Math.floor(p.x / cw), 0, cols - 1)) : 0, to = 1 - 0.7 * shA * o; p.dim += (to - p.dim) * (castFrom < 2 ? 1 : both ? 0.06 : 0.116); } else if (!shR) p.dim = 1;
      // the light of the hour, and a glow through the leaves on the side of the sun
      const l = L.light * 0.88 * p.tone * p.dim, e = thru * Math.exp(-(((p.x - S.sunX) / (W * 0.4)) ** 2)) * (p.near ? 0.5 : 1), haze = p.near ? 0.05 : 0.11;
      const kr = l * (1 + e * sunC[0] / 255), kg = l * (1 + e * sunC[1] / 255), kb = l * (1 + e * 0.4 * sunC[2] / 255), ar = T[0] * haze, ag = T[1] * haze, ab = T[2] * haze;
      const out = p.near ? nearP : midP, runs = p.near ? nearRuns : midRuns, px = p.px, pw = p.w, hang = p.hang, slide = p.near ? -look.x * cols * 0.012 : 0, root = p.y / ch;
      for (let r = 0; r < p.h; r++) {
        if (p.to[r] <= p.from[r]) continue;
        const v = Math.min(1, Math.abs(p.r0 + r + 0.5 - root) / p.reach), s = slide + lean * v * v, si = Math.floor(s), f = s - si, f1 = 1 - f;
        // each row slides by a part of a dot, so the leaves glide rather than step
        const base = p.q0 + si, qa = Math.max(p.from[r], -base), qb = Math.min(p.to[r], cols - 1 - base), row = r * p.w * 4;
        if (qb < qa) continue;
        const i0 = (p.r0 + r) * n4 + (base + qa) * 4;
        runs.push(i0, i0 + (qb - qa + 1) * 4);
        for (let q = qa, i = i0, j = row + qa * 4; q <= qb; q++, i += 4, j += 4) {
          // the dot itself and its neighbour to the left, each by its share
          const has = q < pw && px[j + 3] > 0, prev = q > 0 && px[j - 1] > 0; if (!has && !prev) continue;
          const a = (has ? px[j + 3] * f1 : 0) + (prev ? px[j - 1] * f : 0); if (a < 0.02) continue;
          const b = 1 - a;
          out[i] = out[i] * b + ((has ? px[j] * f1 : 0) + (prev ? px[j - 4] * f : 0)) * kr + ar * a;
          out[i + 1] = out[i + 1] * b + ((has ? px[j + 1] * f1 : 0) + (prev ? px[j - 3] * f : 0)) * kg + ag * a;
          out[i + 2] = out[i + 2] * b + ((has ? px[j + 2] * f1 : 0) + (prev ? px[j - 2] * f : 0)) * kb + ab * a;
          out[i + 3] = out[i + 3] * b + a;
          if (hang) { const h = i >> 2; if (hangA[h] === 0) hangN[hangCount++] = h; if (a > hangA[h]) hangA[h] = a; }
        }
      }
    }
    castFrom++;
  }

  // The trunk's outline, flaring out at its foot. The lake's map of which dots are water (buildKinds)
  // uses the same outline, so the water's reflection stops exactly at the bark.
  function trunkOutline(g) {
    const tw = S.tw, tl = S.tx - tw / 2, tr = S.tx + tw / 2, foot = S.yB + H * 0.07;
    g.beginPath(); g.moveTo(tl - tw * 0.5, foot); g.quadraticCurveTo(tl, foot - H * 0.03, tl + tw * 0.05, S.yB - H * 0.05);
    g.lineTo(tl + tw * 0.12, -10); g.lineTo(tr + 4, -10); g.lineTo(tr + tw * 0.2, foot); g.closePath();
  }

  // Everything that holds still is painted once and kept, and painted again only when the light, the
  // season or the size of the window changes: the sky, mountain, bank and tree. Each frame then only
  // moves the water, the leaves and whatever is alive.
  let leafD = null, leafKey = "", leafSw = 0, leafN = 0, leafP = null; // the still picture with the leaves on it, and how far they swayed when it was drawn
  let glowN = [];     // cells a firefly lights this frame
  let stillKey = "", stillD = null, frameD = null, sunC = [255, 255, 255];
  const dawnish = () => Math.max(Math.exp(-(((hour - 6.7) / 1.3) ** 2)), 0.6 * Math.exp(-(((hour - 18.6) / 1.1) ** 2)));
  function paintStill() {
    const key = season + ":" + Math.round(hour * 60) + ":" + cols + "x" + rows;
    if (stillKey === key) return;
    stillKey = key; leafKey = "";
    buildPlants();
    const g = pc;
    g.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    const P = PAL[season];
    const winter = season === "winter";
    // Sky
    let gr = g.createLinearGradient(0, 0, 0, S.yH);
    L.stops.forEach((c, k) => gr.addColorStop(k / 3, rgba(c)));
    g.fillStyle = gr;
    g.fillRect(0, 0, W, S.yH + 2);
    // Sun or moon on a low arc across the sky; the sun reddens as it sinks
    const day = hour > 6 && hour < 19.4;
    const prog = day ? (hour - 6) / 13.4 : ((hour + 24 - 19.4) % 24) / 10.6;
    const high = Math.sin(prog * Math.PI);
    const sunX = W * mix(0.08, 0.92, prog), sunY = S.yH - high * S.yH * 0.75;
    S.sunX = sunX; S.sunY = sunY;
    const sr = Math.min(W, H) * (day ? 0.05 : 0.026);
    const disc = day ? mixc([255, 172, 100], [255, 246, 224], smooth(0.3, 0.95, high)) : [232, 236, 246];
    const sc = sunC = day ? mixc(mixc([255, 190, 120], [255, 236, 190], smooth(0.1, 0.8, high)), L.hor, 0.2) : [214, 222, 240];
    // a wide faint glow in the air round the sun, and a closer one
    for (const [k, a] of day ? [[13, 0.3], [5, 0.45]] : [[5, 0.12]]) {
      const sg = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, sr * k);
      sg.addColorStop(0, rgba(sc, a)); sg.addColorStop(0.4, rgba(sc, a * 0.35)); sg.addColorStop(1, rgba(sc, 0));
      g.fillStyle = sg; g.fillRect(sunX - sr * k, Math.max(0, sunY - sr * k), sr * k * 2, Math.min(S.yH, sunY + sr * k) - Math.max(0, sunY - sr * k));
    }
    g.fillStyle = rgba(disc);
    g.beginPath(); g.arc(sunX, sunY, sr, 0, TAU); g.fill();
    // the bank of the lake, so what is painted next meets it
    const bankY = (x) => S.yB + H * 0.008 * noise1(x / (W * 0.05), 3);
    // Water: sky colour near the far shore, deeper toward us.
    // In winter the lake is frozen: still, pale ice with cracks and drifts of snow.
    const wc = shade(P.water);
    if (winter) {
      const iceC = shade([150, 182, 214]);
      gr = g.createLinearGradient(0, S.yH, 0, S.yB);
      gr.addColorStop(0, rgba(mixc(iceC, L.hor, 0.35)));
      gr.addColorStop(1, rgba(mixc(iceC, [70, 96, 130], 0.3)));
      g.fillStyle = gr;
      g.fillRect(0, S.yH, W, S.yB - S.yH + 4);
      // mottled ice: clearer dark patches and milky ones, standing still
      const bands = Math.ceil((S.yB - S.yH) / ch);
      for (let k = 0; k < bands; k++) {
        const y = S.yH + k * ch;
        for (let x = 0; x < W; x += LU * 3) {
          const n = noise1(x / (W * 0.1) + k * 0.37, 41);
          if (n > 0.3) { g.fillStyle = rgba([255, 255, 255], (n - 0.3) * 0.35); g.fillRect(x, y, LU * 3, ch); }
          else if (n < -0.45) { g.fillStyle = rgba(shade([60, 84, 116]), (-0.45 - n) * 0.5); g.fillRect(x, y, LU * 3, ch); }
        }
      }
      // drifts of snow lying on the ice
      for (const d of S.drifts) { g.fillStyle = rgba(shade([238, 242, 250]), 0.28); g.beginPath(); g.ellipse(d.x, d.y, d.rx, d.ry * 0.6, 0, 0, TAU); g.fill(); }
      // cracks: a dark line with a bright edge
      g.lineCap = "round"; g.lineJoin = "round";
      const crack = (pts, a) => {
        for (const [dy, col, al] of [[ch * 0.5, [250, 252, 255], 0.5 * a], [0, [58, 80, 110], 0.75 * a]]) {
          g.strokeStyle = rgba(shade(col), al); g.lineWidth = Math.max(1, cw * 0.9);
          g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.stroke();
        }
      };
      for (const c of S.ice) crack(c, 1);
    } else {
      gr = g.createLinearGradient(0, S.yH, 0, S.yB);
      gr.addColorStop(0, rgba(mixc(wc, L.hor, 0.5)));
      gr.addColorStop(0.35, rgba(mixc(wc, L.stops[2], 0.22)));
      gr.addColorStop(1, rgba(mixc(wc, [10, 20, 30], 0.25)));
      g.fillStyle = gr;
      g.fillRect(0, S.yH, W, S.yB - S.yH + 4);
    }
    // a path of light under the sun or moon, widening toward us
    for (let k = 0; k < 5; k++) {
      const w = W * (0.03 + 0.03 * k), pg = g.createLinearGradient(sunX - w, 0, sunX + w, 0);
      pg.addColorStop(0, rgba(sc, 0)); pg.addColorStop(0.5, rgba(sc, day ? (winter ? 0.05 : 0.08) : 0.04)); pg.addColorStop(1, rgba(sc, 0));
      g.fillStyle = pg; g.fillRect(sunX - w, S.yH + (S.yB - S.yH) * 0.12 * k, w * 2, S.yB - S.yH);
    }
    // Near bank and grass, a little brighter by the water and deeper toward us
    gr = g.createLinearGradient(0, S.yB, 0, H);
    gr.addColorStop(0, rgba(mixc(shade(P.grass, 1.08), L.hor, 0.07))); gr.addColorStop(0.35, rgba(shade(P.grass))); gr.addColorStop(1, rgba(mixc(shade(P.grass, winter ? 0.95 : 0.9), shade(P.grass2), winter ? 0.2 : 0.35)));
    g.fillStyle = gr;
    g.beginPath(); g.moveTo(0, H + 2);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, bankY(x));
    g.lineTo(W, H + 2); g.closePath(); g.fill();
    // where the snowy bank meets the ice, a thin shadow line so the frozen lake keeps its edge;
    // the rest of the year a darker line where the grass meets the water
    g.strokeStyle = winter ? rgba(shade([70, 92, 124]), 0.5) : rgba(shade(P.grass2, 0.6), 0.55); g.lineWidth = ch * 1.2;
    g.beginPath(); for (let x = 0; x <= W + 8; x += 8) { const y = bankY(x) - ch * 0.4; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    if (!winter) {
      // blades of grass: short strokes, lit or in shade, longer the nearer they are, and a few along the water's edge
      const lit = shade(mixc(P.grass, [255, 244, 150], 0.22), 1.1), dk = shade(P.grass2, 0.92);
      g.lineCap = "butt"; g.lineWidth = cw;
      const litS = rgba(lit), dkS = rgba(dk);
      for (const b of S.blades) {
        g.strokeStyle = b.l ? litS : dkS; g.globalAlpha = b.a;
        g.beginPath(); g.moveTo(b.x, b.y); g.lineTo(b.x + b.dx, b.y - b.h); g.stroke();
      }
      g.globalAlpha = 1;
    }
    // fallen maple leaves on the grass in autumn (little five-pointed stars, lit and shaded),
    // and in spring fallen blossom petals: small pink ovals, thickest under the tree
    if (season === "autumn" || season === "spring") {
    if (season === "spring") for (const l of S.litter) {
      // each spot holds one to three petals, a little apart, so they read as a scatter rather than a grid
      const n = 1 + ((l.a * 7) | 0) % 3;
      for (let q = 0; q < n; q++) {
        const a = l.a + q * 2.1, d = q ? l.sz * (0.9 + 0.3 * q) : 0;
        const px = l.x + Math.cos(a) * d, py = l.y + Math.sin(a) * d * 0.5;
        const r = l.sz * (0.52 - q * 0.07);
        g.fillStyle = rgba(shade(P.leaf[(l.c + q) % 4], l.sh * (q === 1 ? 0.92 : 1)));
        g.beginPath(); g.ellipse(px, py, r, r * 0.55, a, 0, TAU); g.fill();
      }
    } else for (const l of S.litter) {
      g.fillStyle = rgba(shade(P.leaf[l.c], l.sh));
      g.beginPath();
      for (let q = 0; q <= 20; q++) {
        const th = l.a + (q / 20) * TAU, r = l.sz * (0.45 + 0.55 * Math.abs(Math.cos(2.5 * (th - l.a))));
        const px = l.x + Math.cos(th) * r, py = l.y + Math.sin(th) * r * 0.5;
        q ? g.lineTo(px, py) : g.moveTo(px, py);
      }
      g.fill();
    }
    }
    // a few daisies in the summer grass
    if (season === "summer") for (const f of S.daisies) {
      g.fillStyle = rgba(shade([250, 250, 240], 1.02), 0.95); g.fillRect(f.x - f.r, f.y - f.r * 0.5, f.r * 2, f.r);  g.fillRect(f.x - f.r * 0.5, f.y - f.r, f.r, f.r * 2);
      g.fillStyle = rgba(shade([246, 190, 60])); g.fillRect(f.x - f.r * 0.5, f.y - f.r * 0.5, f.r, f.r);
    }
    // footprints in the winter snow: each a small hollow, shaded on the side away from the light
    if (winter) for (const f of S.steps) {
      g.save(); g.translate(f.x, f.y); g.rotate(f.rot * 0.25);
      g.fillStyle = rgba(shade([104, 124, 160]), 0.8); g.beginPath(); g.ellipse(0, 0, f.rx, f.ry, 0, 0, TAU); g.fill();
      g.fillStyle = rgba(shade([70, 88, 122]), 0.7); g.beginPath(); g.ellipse(f.rx * 0.15, f.ry * 0.2, f.rx * 0.7, f.ry * 0.6, 0, 0, TAU); g.fill();
      g.fillStyle = rgba(shade([255, 255, 255]), 0.75); g.beginPath(); g.ellipse(-f.rx * 0.1, f.ry * 0.8, f.rx * 0.8, f.ry * 0.25, 0, 0, TAU); g.fill();
      g.restore();
    }
    // Shade on the grass cast by the tree itself. Like the reflection in the lake, it is made from the
    // picture: every dot of grass looks back toward the sun, and if a leaf, frond, branch, twig, rope or the
    // trunk is painted there, that dot is in shade. So the shadow has every leaf and gap the tree has,
    // sways with the fronds and swing, and moves as the sun crosses the sky. (Worked out in present().)
    shCol = mixc(shade(P.grass2, 0.5), [8, 16, 26], 0.3);
    // shadows fade out as the sun (or moon) nears the horizon, so at dawn and dusk they melt away
    // and come back from the other side instead of jumping across
    shA = (winter ? 0.34 : 0.5) * clamp(L.light * 1.3, 0.2, 1) * smooth(0.04, 0.32, high);
    plantShadows(g);
    // the mountain, the snow and the mist, dot by dot, over the painted sky and water
    const img = g.getImageData(0, 0, cols, rows);
    paintHills(img.data, day);
    bgD = img.data;
    g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(img, 0, 0); g.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);
    paintTree(g, winter);
    stillD = g.getImageData(0, 0, cols, rows).data;
    if (!frameD || frameD.length !== stillD.length) frameD = new Uint8ClampedArray(stillD.length);
    // the colour of every leaf: its own, lit from above, bluer in the shade, and glowing a little
    // where the sun shines through it from behind
    if (!winter) {
      const n = S.leaves.length, thru = day ? 0.55 * smooth(0, 0.25, high) : 0, rad = Math.min(W, H) * 0.3, off = cw + LU * 3;
      if (!leafP || leafP.length !== n * 7) leafP = new Float32Array(n * 7);
      leafN = 0;
      for (let k = 0; k < n; k++) {
        const l = S.leaves[k];
        if (l.x < -off || l.x > W + off || l.y < -off) continue; // never comes into the picture
        let c = mixc(shade(P.leaf[l.c], l.sh), L.stops[1], 0.14 * clamp(1.05 - l.sh, 0, 1));
        const e = thru * Math.exp(-(((l.x - sunX) ** 2 + (l.y - sunY) ** 2) / (rad * rad)));
        if (e > 0.01) c = mixc(c, mixc([P.leaf[l.c][0] * 1.25 + 40, P.leaf[l.c][1] * 1.25 + 34, P.leaf[l.c][2] * 1.1 + 8], disc, 0.22), e * clamp(l.sh, 0.4, 1));
        // left and top edge and size in dots, how much it sways, and its colour
        const m = leafN++ * 7, z = (LU * l.s) / cw;
        leafP[m] = l.x / cw - z / 2; leafP[m + 1] = l.y / ch - z * 0.4; leafP[m + 2] = z; leafP[m + 3] = l.sway;
        leafP[m + 4] = c[0]; leafP[m + 5] = c[1]; leafP[m + 6] = c[2];
      }
    }
  }

  // Across the water: a pale far range, a snow-capped mountain with ridges lit on the sunny side, a dark
  // line of trees along the far shore, and a low mist lying on the lake, thickest around sunrise.
  // Their shapes take a lot of working out and never change with the hour, so they are kept: ten numbers
  // for every dot they touch. The colours are laid on them anew each time the light changes.
  let hillKey = "", hillG = null, snowG = null;
  function hillShapes() {
    const key = season + ":" + cols + "x" + rows + ":" + W + "x" + H; if (key === hillKey) return; hillKey = key;
    const winter = season === "winter", px = W * 0.3, wide = Math.max(W, H * 1.1); // on a phone the mountain keeps its slope and runs off the edge
    const main = (x) => S.yH - H * (0.03 + 0.02 * noise1(x / (wide * 0.18), 2)) - H * 0.12 * (0.6 * Math.exp(-Math.abs(x - px) / (wide * 0.08)) + 0.4 * Math.exp(-(((x - px) / (wide * 0.12)) ** 2)))
      - H * 0.006 * noise1(x / (wide * 0.018), 6) * smooth(0, wide * 0.05, Math.abs(x - px));
    const far = (x) => S.yH - H * (0.075 + 0.035 * noise1(x / (wide * 0.13), 8) + 0.012 * noise1(x / (wide * 0.035), 9) + 0.03 * smooth(W * 0.45, W * 0.75, x));
    const wood = (x) => S.yH - H * (0.011 + 0.006 * noise1(x / (W * 0.03), 12) + 0.004 * Math.abs(noise1(x / (LU * 0.9), 13)));
    let top = S.yH; for (let x = px - W * 0.05; x < px + W * 0.05; x += 2) top = Math.min(top, main(x));
    const r1 = Math.min(rows, Math.ceil(S.yB / ch)), G = [];
    for (let q = 0; q < cols; q++) {
      const x = (q + 0.5) * cw, yM = main(x), yF = far(x), yW = wood(x), u = (x - px) / H, mx = 0.75 + 0.45 * noise1(x / (W * 0.14), 17), ragged = 0.008 * noise1(x / (wide * 0.012), 5);
      for (let r = Math.max(0, Math.floor(Math.min(yM, yF) / ch) - 1); r < r1; r++) {
        const y = (r + 0.5) * ch;
        let cF = 0, fF = 0, cM = 0, fM = 0, ridge = 0, sn = 0, cW = 0;
        if (y < S.yH) {
          cM = clamp((y - yM) / ch + 0.5, 0, 1); cW = clamp((y - yW) / ch + 0.5, 0, 1);
          if (cM < 1) { cF = clamp((y - yF) / ch + 0.5, 0, 1); fF = clamp((y - yF) / (H * 0.12), 0, 1) * 0.35; }
          if (cM > 0) {
            // ridges run down from the summit, spreading as they go
            const dep = (y - top) / H, fan = u / (dep + 0.1);
            ridge = noise2(fan * 2.6 + dep * 9, dep * 11, 3) * 0.6 + noise2(fan * 6 - dep * 14, dep * 26, 4) * 0.4;
            // snow caps the summit and runs down the gullies in a ragged line
            sn = smooth(0.008, -0.004, dep - ((winter ? 0.1 : 0.036) + 0.026 * ridge + ragged));
            // paler toward its foot, where more air lies in front of it
            fM = clamp((y - yM) / (S.yH - yM + 1), 0, 1) * 0.3;
          }
        } else if (y < S.yH + H * 0.03) cW = 0.4 * (1 - (y - S.yH) / (H * 0.03)) * (winter ? 0.4 : 1);
        // the mist: a soft band lying on the far water, uneven along its length
        const m = mx * Math.exp(-(((y - S.yH - H * 0.004) / (H * (y < S.yH ? 0.03 : 0.045))) ** 2));
        if (cF > 0 || cM > 0 || cW > 0 || m > 0.012) G.push((r * cols + q) * 4, cF, fF, cM, fM, ridge, clamp(u * 7, -0.55, 0.55), sn, cW, m);
      }
    }
    hillG = new Float32Array(G);
    snowG = null;
    if (!winter) return;
    // the snow on the near bank rolls gently
    const r0 = Math.floor(S.yB / ch) + 2;
    snowG = new Float32Array(Math.max(0, rows - r0) * cols);
    for (let r = r0, i = 0; r < rows; r++) for (let q = 0, v = (r * ch - S.yB) / (H - S.yB); q < cols; q++) snowG[i++] = noise2(q * cw / (W * 0.13) / (0.5 + v), v * 7, 21);
  }
  function paintHills(d, day) {
    hillShapes();
    const P = PAL[season], winter = season === "winter", px = W * 0.3;
    const hill = shade(P.hill), farC = mixc(hill, L.hor, 0.72), warm = mixc([255, 240, 214], L.hor, 0.5);
    const lit = mixc(shade(mixc(P.hill, warm, 0.3), 1.12), L.hor, 0.32), dark = mixc(shade(P.hill, 0.78), L.stops[1], 0.3);
    const snowL = mixc(shade([250, 246, 240]), mixc(L.hor, [255, 214, 206], 0.4), day ? 0.3 : 0.2), snowD = mixc(shade([176, 192, 222]), L.stops[2], 0.3);
    const woodC = mixc(shade(winter ? [120, 132, 150] : mixc(P.hill, P.leaf[2], 0.4), 0.7), L.hor, 0.24);
    // the side of the mountain facing the sun is lit
    const side = S.sunX < px ? 1 : -1, sunny = clamp(Math.abs(S.sunX - px) / (W * 0.2), 0.35, 1);
    const mistA = 0.16 + 0.4 * dawnish(), mist = mixc(mixc(L.hor, [255, 255, 255], day ? 0.35 : 0.08), L.stops[2], 0.25), G = hillG;
    for (let k = 0; k < G.length; k += 10) {
      const i = G[k], cF = G[k + 1], fF = G[k + 2], cM = G[k + 3], fM = G[k + 4], sn = G[k + 7], cW = G[k + 8], m = mistA * G[k + 9];
      const face = cM > 0 ? clamp(0.5 + (G[k + 5] * 0.9 - side * G[k + 6]) * sunny, 0, 1) : 0, face2 = Math.min(1, face * 1.25);
      for (let c = 0; c < 3; c++) {
        const j = i + c, hor = L.hor[c];
        if (cF > 0) d[j] += (mix(farC[c], hor, fF) - d[j]) * cF;
        if (cM > 0) {
          let v = mix(dark[c], lit[c], face);
          if (sn > 0) v = mix(v, mix(snowD[c], snowL[c], face2), sn);
          d[j] += (mix(v, hor, fM) - d[j]) * cM;
        }
        if (cW > 0) d[j] += (woodC[c] - d[j]) * cW;
        if (m > 0.01) d[j] += (mist[c] - d[j]) * Math.min(0.75, m);
      }
    }
    if (!winter) return;
    // the snow on the near bank, blue in its hollows
    const hollow = shade([170, 188, 220]), crest = shade([255, 252, 246], 1.02);
    for (let k = 0, i = (Math.floor(S.yB / ch) + 2) * cols * 4; k < snowG.length; k++, i += 4) {
      const n = snowG[k], c = n > 0 ? crest : hollow, a = Math.abs(n) * 0.45;
      d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a;
    }
  }

  function paintTree(g, winter) {
    // The tree: a round trunk on the right, lit from the left and in shade on the right,
    // with furrowed bark, a knot, and roots spreading into the grass
    const bark = shade([66, 44, 30]), barkLit = shade([128, 94, 64]), barkDk = shade([30, 20, 14]);
    const tl = S.tx - S.tw / 2, tr = S.tx + S.tw / 2, foot = S.yB + H * 0.07, tw = S.tw;
    // a little contact shade right at its foot
    g.fillStyle = rgba([0, 0, 0], 0.16 * L.light);
    g.beginPath(); g.ellipse(S.tx, foot, tw * 0.75, H * 0.008, 0, 0, TAU); g.fill();
    // roots: low wedges that flare out from the foot and sink into the grass
    const root = (x0, dir, len, hgt) => {
      const gx = g.createLinearGradient(0, foot - hgt, 0, foot);
      gx.addColorStop(0, rgba(dir < 0 ? barkLit : bark)); gx.addColorStop(1, rgba(barkDk));
      g.fillStyle = gx;
      g.beginPath(); g.moveTo(x0, foot - hgt * 2.2);
      g.quadraticCurveTo(x0 + dir * len * 0.35, foot - hgt * 0.9, x0 + dir * len, foot + H * 0.004);
      g.lineTo(x0 - dir * tw * 0.15, foot + H * 0.006); g.closePath(); g.fill();
      if (winter) { g.strokeStyle = rgba(shade([236, 240, 248]), 0.9); g.lineWidth = Math.max(1, LU * 0.5); g.beginPath(); g.moveTo(x0 + dir * len * 0.1, foot - hgt * 1.7); g.quadraticCurveTo(x0 + dir * len * 0.4, foot - hgt * 0.9, x0 + dir * len * 0.85, foot - H * 0.002); g.stroke(); }
    };
    const trunkPath = () => trunkOutline(g);
    // the trunk itself, shaded across so it reads as round
    const gt = g.createLinearGradient(tl - tw * 0.1, 0, tr + tw * 0.1, 0);
    gt.addColorStop(0, rgba(mixc(bark, barkLit, 0.3))); gt.addColorStop(0.22, rgba(barkLit)); gt.addColorStop(0.5, rgba(bark));
    gt.addColorStop(0.82, rgba(mixc(bark, barkDk, 0.7))); gt.addColorStop(0.93, rgba(mixc(bark, barkDk, 0.75))); gt.addColorStop(1, rgba(mixc(bark, L.hor, 0.16)));
    g.fillStyle = gt; trunkPath(); g.fill();
    g.save(); trunkPath(); g.clip();
    // furrows in the bark: long wavy dark lines, each with a lit ridge on its sunny side
    g.lineCap = "round";
    for (let k = 0; k < 5; k++) {
      const fx = tl + tw * (0.12 + k * 0.19), y0 = -10 + H * 0.06 * noise1(k * 3.1, 21) ** 2, y1 = foot - H * (0.01 + 0.05 * Math.abs(noise1(k * 1.7, 22)));
      const lit = clamp(1 - k / 4, 0, 1);
      for (const [off, col, a, wd] of [[-tw * 0.03, barkLit, 0.35 * lit + 0.05, 0.024], [0, barkDk, 0.6, 0.04]]) {
        g.strokeStyle = rgba(col, a); g.lineWidth = Math.max(1, tw * wd);
        g.beginPath();
        for (let y = y0; y <= y1; y += 6) {
          const x = fx + off + noise1(y / (H * 0.07) + k * 5, 23) * tw * 0.045 + (y > S.yB - H * 0.08 ? (k < 4 ? -1 : 1) * (y - (S.yB - H * 0.08)) * 0.25 : 0);
          y === y0 ? g.moveTo(x, y) : g.lineTo(x, y);
        }
        g.stroke();
      }
    }
    // short cracks between the furrows, so the bark reads as plates
    g.strokeStyle = rgba(barkDk, 0.4); g.lineWidth = Math.max(1, tw * 0.016);
    for (let k = 0; k < 18; k++) {
      const cx = tl + tw * (0.05 + 1.0 * Math.abs(noise1(k * 2.37, 31))), cy = (foot + 10) * Math.abs(noise1(k * 1.91, 32)) - 10;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + tw * 0.02, cy + H * 0.012); g.stroke();
    }
    // a knot, dark in the middle with a lit lip
    const kx = tl + tw * 0.42, ky = S.yH - H * 0.04;
    g.fillStyle = rgba(barkLit, 0.8); g.beginPath(); g.ellipse(kx - tw * 0.012, ky - tw * 0.01, tw * 0.09, tw * 0.13, 0, 0, TAU); g.fill();
    g.fillStyle = rgba(barkDk); g.beginPath(); g.ellipse(kx + tw * 0.01, ky + tw * 0.01, tw * 0.06, tw * 0.1, 0, 0, TAU); g.fill();
    // a little shade under the branch where it leaves the trunk
    const gs = g.createLinearGradient(0, S.B0[1] - H * 0.02, 0, S.B0[1] + H * 0.1);
    gs.addColorStop(0, rgba(barkDk, 0)); gs.addColorStop(0.3, rgba(barkDk, 0.45)); gs.addColorStop(1, rgba(barkDk, 0));
    g.fillStyle = gs; g.fillRect(tl - tw, S.B0[1] - H * 0.02, tw * 2.5, H * 0.12);
    g.restore();
    root(tl + tw * 0.05, -1, tw * 0.95, H * 0.012);
    root(tl + tw * 0.4, -1, tw * 0.55, H * 0.008);
    root(tr - tw * 0.05, 1, tw * 0.6, H * 0.01);
    // the big branch, tapering away from the trunk; round like the trunk, with a darker
    // underside and a lit top, each drawn in its own pass so the pieces join cleanly
    const passes = [[bark, 1, 0, 1], [barkDk, 0.35, 0.3, 0.7]];
    if (!winter) passes.push([barkLit, 0.22, -0.28, 0.6]);
    g.lineCap = "round";
    // the big branch to the left, and the smaller one reaching out to the right
    for (const [bz, w0, w1] of [[S.bez, H * 0.045, H * 0.016], [S.bez2, H * 0.032, H * 0.012]]) {
      for (const [col, wk, off, al] of passes) {
        g.strokeStyle = rgba(col, al);
        for (let k = 0; k < 40; k++) {
          const a = bz(k / 40), b = bz((k + 1) / 40), w = mix(w0, w1, k / 40);
          g.lineWidth = w * wk; g.beginPath(); g.moveTo(a[0], a[1] + w * off); g.lineTo(b[0], b[1] + w * off); g.stroke();
        }
      }
      if (winter) for (let k = 0; k < 40; k++) {
        const a = bz(k / 40), b = bz((k + 1) / 40), w = mix(w0, w1, k / 40);
        g.strokeStyle = rgba(shade([236, 240, 248])); g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(a[0], a[1] - w * 0.45); g.lineTo(b[0], b[1] - w * 0.45); g.stroke();
      }
    }
    if (winter) {
      g.lineCap = "round";
      for (const [bx, by, mx, my, ex, ey, , depth] of S.twigs) {
        g.strokeStyle = rgba(bark); g.lineWidth = H * (0.009 - depth * 0.0025);
        g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      }
    }
  }

  // Rings on the water from taps, and in winter fresh cracks, which slowly heal over.
  function drawRipples(g) {
    const wc = shade(PAL[season].water);
    for (const r of ripples) {
      if (r.arms) {
        const a = clamp(1 - r.age / r.life, 0, 1) * clamp(r.age * 6, 0, 1);
        g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = Math.max(1, cw * 0.9);
        for (const arm of r.arms) for (const [dy, col, al] of [[ch * 0.5, [250, 252, 255], 0.5 * a], [0, [58, 80, 110], 0.75 * a]]) {
          g.strokeStyle = rgba(shade(col), al);
          g.beginPath(); arm.forEach(([x, y], i) => (i ? g.lineTo(x, y + dy) : g.moveTo(x, y + dy))); g.stroke();
        }
        continue;
      }
      const life = r.age / 3.2, R = r.r0 + r.age * Math.min(W, H) * 0.05;
      g.strokeStyle = rgba(mixc(wc, [255, 255, 255], 0.6), (1 - life) * 0.6);
      g.lineWidth = ch * 0.6;
      g.beginPath(); g.ellipse(r.x, r.y, R, R * 0.28, 0, 0, TAU); g.stroke();
    }
  }

  // The leaves, drawn darkest first so the lit ones sit on top; each covers part of the dots at its edges,
  // so it slides smoothly as it sways. There are thousands and in a calm they hardly stir, so the picture
  // with the leaves on it is kept, and drawn again once they have moved a fiftieth of a dot.
  function layLeaves(t, winter) {
    const wind = reduced.matches ? 0 : noise1(t * 0.00012, 9), sw = winter ? 0 : (wind + gust.v * gust.dir * 1.6) * LU * 0.8;
    if (leafKey === stillKey && Math.abs(sw - leafSw) < cw * 0.02) return false;
    leafKey = stillKey; leafSw = sw;
    if (!leafD || leafD.length !== stillD.length) leafD = new Uint8ClampedArray(stillD.length);
    leafD.set(stillD);
    if (!winter) {
      const d = leafD, A = leafP;
      for (let n = 0, m = 0; n < leafN; n++, m += 7) {
        const z = A[m + 2], x0 = A[m] + (sw * A[m + 3]) / cw, y0 = A[m + 1], x1 = x0 + z, y1 = y0 + z * 0.8, R0 = A[m + 4], G0 = A[m + 5], B0 = A[m + 6];
        const qa = Math.max(0, Math.floor(x0)), qb = Math.min(cols, Math.ceil(x1)), ra = Math.max(0, Math.floor(y0)), rb = Math.min(rows, Math.ceil(y1));
        for (let r = ra; r < rb; r++) {
          const cy = Math.min(1, y1 - r) - Math.max(0, y0 - r);
          for (let q = qa, p = (r * cols + qa) * 4; q < qb; q++, p += 4) {
            const a = cy * (Math.min(1, x1 - q) - Math.max(0, x0 - q));
            d[p] += (R0 - d[p]) * a; d[p + 1] += (G0 - d[p + 1]) * a; d[p + 2] += (B0 - d[p + 2]) * a;
          }
        }
      }
    }
    baseOcc();
    return true;
  }

  // What moves over the still picture, straight into its dots.
  function paintScene(t) {
    fxOn = false;
    paintStill();
    const d = frameD, winter = season === "winter";
    // the water drifts a small part of a dot a frame, so it is worked out every other one, on the frames that
    // don't lay the middle plants (see layPlants); in between, its rows are left as they were
    const r0 = Math.ceil(S.yH / ch), r1 = Math.min(rows, Math.ceil(S.yB / ch)), lights = flies.length && L.night;
    const doWater = layLeaves(t, winter) || lights || laid % 2 === 1;
    if (doWater) d.set(leafD);
    else { d.set(leafD.subarray(0, r0 * cols * 4)); d.set(leafD.subarray(r1 * cols * 4), r1 * cols * 4); }
    if (!winter && doWater) {
      // slow bands of light on the water: fine and close together far off, long and broad near us,
      // breaking into glints along the path of the sun or moon
      const wc = shade(PAL[season].water), hi = mixc(wc, mixc([255, 255, 255], L.hor, 0.35), L.night ? 0.3 : 0.5), lo = mixc(wc, [6, 16, 28], 0.4);
      const span = r1 - r0;
      for (let r = r0; r < r1; r++) {
        const v = (r - r0) / span, wide = (W / cw) * (0.012 + 0.05 * v), dr = t * 0.00016 * (0.5 + v), k = r * 17.3;
        const slow = rip(r * 0.23 - t * 0.00022) * 0.35, half = (W / cw) * (0.03 + 0.07 * v), sx = S.sunX / cw;
        for (let q = 0, i = r * cols; q < cols; q++, i++) {
          if (kind[i] !== 2) continue;
          const n = rip(q / wide + dr + k) * 0.65 + rip(q / wide * 2.7 - dr * 1.6 + k * 1.9) * 0.35 + slow, p = i * 4;
          let c = hi, a = 0;
          if (n > 0.1) a = Math.min(0.5, (n - 0.1) * 0.75); else if (n < -0.2) { c = lo; a = Math.min(0.4, (-0.2 - n) * 0.6); }
          const s = (q - sx) / half;
          if (s > -2 && s < 2 && n > 0) { const e = Math.exp(-s * s * 1.6) * smooth(0.12, 0.6, n) * (L.night ? 0.3 : 0.6); if (e > a) { c = sunC; a = e; } }
          if (a > 0) { d[p] += (c[0] - d[p]) * a; d[p + 1] += (c[1] - d[p + 1]) * a; d[p + 2] += (c[2] - d[p + 2]) * a; }
        }
      }
    }
    if (!winter) {
      // now and then, a whale
      if (!whale && !reduced.matches && (season === "spring" || season === "summer") && t > nextWhale) { spawnWhale(null, t); nextWhale = t + 22000 + Math.random() * 26000; }
    }
    // fireflies: small soft dots of light on summer nights
    glowN.length = 0;
    if (lights) for (const f of flies) {
      const a = 0.22 * (0.5 + 0.5 * Math.sin(t * 0.002 + f.ph)), R = (LU * 1.4) / cw, fx0 = f.x / cw, fy0 = f.y / ch;
      for (let r = Math.max(0, Math.floor(fy0 - R)); r < Math.min(rows, fy0 + R); r++) for (let q = Math.max(0, Math.floor(fx0 - R)); q < Math.min(cols, fx0 + R); q++) {
        const k = a * Math.max(0, 1 - Math.hypot(q + 0.5 - fx0, r + 0.5 - fy0) / R), p = (r * cols + q) * 4;
        if (k > 0) glowN.push(p >> 2);
        d[p] += (220 - d[p]) * k; d[p + 1] += (255 - d[p + 1]) * k; d[p + 2] += (150 - d[p + 2]) * k;
      }
    }
  }

  /* ── stamps: single dots on top of the painted scene ─────────────────── */

  // a stamp is one dot, or a small square of dots (w) so ropes, leaves and flakes keep their size whatever the dot size
  function stampW(x, y, col, a, w) {
    const n = Math.max(1, Math.round((w * LU) / cw));
    for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) stamp(x + (u - (n - 1) / 2) * cw, y + (v - (n - 1) / 2) * ch, col, a);
  }
  function stamp(x, y, col, a) {
    const q = Math.floor(x / cw), r = Math.floor(y / ch);
    if (q < 0 || r < 0 || q >= cols || r >= rows) return;
    const i = r * cols + q;
    const was = stA[i];
    if (a <= was) return;
    if (was === 0) stN[stCount++] = i;
    stC[i * 3] = col[0]; stC[i * 3 + 1] = col[1]; stC[i * 3 + 2] = col[2]; stA[i] = a; stO[i] = stOcc; stG[i] = glint;
  }
  // A straight round line, such as a rope or the edge of the seat. The dots along its edges are only partly
  // covered, so it leans smoothly instead of in steps; it is lit on its top or left side.
  function stampLine(x0, y0, x1, y1, wide, col, twist) {
    const dx = x1 - x0, dy = y1 - y0, len = Math.hypot(dx, dy) || 1, h = wide / 2, pad = h + cw;
    // nx, ny points to the lit side: up for a flat line, left for an upright one
    let nx = dy / len, ny = -dx / len; if (nx * 0.6 + ny > 0) { nx = -nx; ny = -ny; }
    const flat = Math.abs(dx) > Math.abs(dy), n = Math.ceil(flat ? Math.abs(dx) / cw : Math.abs(dy) / ch) + 2, reach = Math.ceil((pad * len) / Math.max(Math.abs(dx), Math.abs(dy)) / cw) + 1;
    const a0 = flat ? Math.floor(Math.min(x0, x1) / cw) : Math.floor(Math.min(y0, y1) / ch);
    for (let k = 0; k < n; k++) {
      const m = a0 + k, f = clamp(((m + 0.5) * cw - (flat ? x0 : y0)) / ((flat ? dx : dy) || 1), 0, 1), mid = Math.floor((flat ? y0 + dy * f : x0 + dx * f) / cw);
      for (let u = -reach; u <= reach; u++) {
        const q = flat ? m : mid + u, r = flat ? mid + u : m, x = (q + 0.5) * cw - x0, y = (r + 0.5) * ch - y0;
        const along = (x * dx + y * dy) / len, off = x * nx + y * ny;
        const a = clamp((h - Math.abs(off)) / cw + 0.5, 0, 1) * clamp(Math.min(along, len - along) / cw + 0.5, 0, 1);
        if (a < 0.04) continue;
        const sh = 0.82 + 0.3 * clamp(off / h, -1, 1) + (twist ? 0.13 * Math.sin((along + off * 1.4) * TAU / (LU * 2.4)) : 0);
        stamp((q + 0.5) * cw, (r + 0.5) * ch, [col[0] * sh, col[1] * sh, col[2] * sh], a);
      }
    }
  }

  // The dots each frond is made of, worked out once: [across, row down, colour, shade]. Every frame they only sway.
  function buildFronds(win) {
    S.fronds = season;
    const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
    for (const s of S.strands) {
      // exactly one step per row of dots, so no row of a frond is ever skipped
      const n = s.n = Math.max(2, Math.ceil(s.len / ch)), out = [];
      const wd = Math.max(1, Math.round(((win ? 0.3 : 1) * s.w * W * 0.016) / cw));
      for (let q = 0; q <= n; q++) {
        const v = q / n;
        // a narrower tip; the width and the slight wander change smoothly down the frond, with no breaks
        const wq = Math.max(1, Math.round(wd * (1 - v * 0.5) * (1 + 0.22 * noise1(q / 5, s.seed % 97))));
        const dx = noise1(q / 9, (s.seed % 89) + 3) * cw * 0.9;
        for (let u = 0; u < wq; u++) {
          const r = hash(s.seed, q, u);
          // only the edges fray, and the last few rows thin out to a ragged tip
          if ((u === 0 || u === wq - 1) && wq > 2 && r < 0.18 + v * 0.25) continue;
          if (v > 0.85 && r < (v - 0.85) * 3.5) continue;
          const f = wq > 1 ? u / (wq - 1) : 0.4;
          const sh = clamp((1.3 - f * 0.6) * (0.72 + v * 0.38) + (r - 0.5) * 0.35, 0.4, 1.55);
          out.push(s.x + dx + (u - (wq - 1) / 2) * cw, q, (s.c + (r * 2.4 | 0)) % 4, Math.min(15, Math.round((sh - 0.4) / 0.077)));
        }
      }
      s.dots = new Float32Array(out);
    }
  }

  function stampThings(t, dt) {
    for (let k = 0; k < stCount; k++) stA[stN[k]] = 0;
    stCount = 0; stOcc = 1;
    // hanging fronds that move in the breeze: lit on the sunny left edge, in shade on the right,
    // speckled with the season's leaf colours, narrowing and fraying toward the tip
    {
      const P0 = PAL[season], wind = reduced.matches ? 0 : noise1(t * 0.00012, 9), win = season === "winter";
      // the few colours a frond uses, worked out once a frame rather than for every dot
      const LUT = [];
      for (let ci = 0; ci < 4; ci++) { const base = win ? P0.strand : mixc(P0.strand, P0.leaf[ci], 0.55), row = []; for (let k = 0; k < 16; k++) row.push(shade(base, 0.4 + k * 0.077)); LUT.push(row); }
      if (S.fronds !== season) buildFronds(win);
      for (const s of S.strands) {
        const sway0 = (wind * 0.6 + 0.4 * Math.sin(t * 0.0007 + s.ph) + gust.v * (gust.dir * 2.4 + 0.5 * Math.sin(t * 0.006 + s.ph))) * H * 0.018, D = s.dots, n = s.n;
        for (let k = 0; k < D.length; k += 4) { const v = D[k + 1] / n; stamp(D[k] + sway0 * v * v, s.y0 + D[k + 1] * ch, LUT[D[k + 2]][D[k + 3]], D[k + 1] === n ? 0.6 : 0.92); }
      }
    }
    // the vines off the branch hang in front of the fronds: what they cover of a frond is cut away
    for (let k = 0; k < hangCount; k++) { const i = hangN[k]; if (stA[i] > 0) stA[i] *= 1 - hangA[i]; }
    // ropes and the seat
    const [e1, e2] = seatEnds();
    const rope = shade([236, 200, 146], 1.12);
    const rw = Math.max(cw * 1.7, LU * 0.85);
    stampLine(S.p1[0], S.p1[1], e1[0], e1[1], rw, rope, true);
    stampLine(S.p2[0], S.p2[1], e2[0], e2[1], rw, rope, true);
    const wood = shade([204, 156, 100], 1.12), woodD = shade([120, 84, 52], 1.1);
    stampLine(e1[0] - LU, e1[1] + LU * 0.75, e2[0] + LU, e2[1] + LU * 0.75, LU * 0.9, woodD);
    stampLine(e1[0] - LU, e1[1], e2[0] + LU, e2[1], LU, wood);
    if (season === "winter") stampLine(e1[0] - LU * 0.4, e1[1] - LU * 0.8, e2[0] + LU * 0.4, e2[1] - LU * 0.8, LU * 0.8, shade([240, 244, 250], 1.15));
    // the knots where the ropes meet the branch
    stampW(S.p1[0], S.p1[1], rope, 1, 1.4); stampW(S.p2[0], S.p2[1], rope, 1, 1.4);
    stOcc = 0;
    // stars between the leaves at night
    if (L.night) for (const s of S.stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * 0.0012 + s.ph);
      const i = Math.floor(s.y / ch) * cols + Math.floor(s.x / cw);
      if (kind[i] === 1 && midP[i * 4 + 3] < 0.3 && s.y < S.yH - H * 0.12) stamp(s.x, s.y, [230, 234, 255], 0.3 + tw * 0.6);
    }
    // sparkles on the water: many in sunlight, gathered under the sun or moon, fewer at night
    const want = (L.night ? 18 : 40 + 90 * L.light) * (season === "winter" ? 0.4 : 1) * (W < 700 ? 0.6 : 1);
    if (!reduced.matches) while (sparkles.length < want) {
      const near = Math.random() < 0.55, x = near ? S.sunX + (Math.random() + Math.random() - 1) * W * 0.12 : Math.random() * W;
      sparkles.push({ x, y: mix(S.yH + ch, S.yB - ch * 0.5, Math.random() ** 0.8), age: 0, life: 0.6 + Math.random() * 1.6 });
    }
    glint = 1;
    for (let k = sparkles.length - 1; k >= 0; k--) {
      const s = sparkles[k];
      s.age += dt;
      if (s.age > s.life) { sparkles.splice(k, 1); continue; }
      const a = Math.sin((s.age / s.life) * Math.PI);
      // a short level glint, wider near us, brightest in the middle; only on open water, never on the
      // trunk or a strand in front of it (each dot is checked, so one at the edge never spills onto the bark)
      const n = Math.max(1, Math.round((a > 0.6 ? 1.6 : 0.8) * mix(0.7, 1.5, (s.y - S.yH) / (S.yB - S.yH)) * LU / cw)), col = L.night ? [214, 226, 255] : mixc([255, 252, 236], sunC, 0.3);
      for (let u = 0; u < n; u++) {
        const x = s.x + (u - (n - 1) / 2) * cw, e = n > 2 ? 1 - 0.55 * Math.abs(u - (n - 1) / 2) / ((n - 1) / 2) : 1;
        const i = Math.floor(s.y / ch) * cols + Math.floor(x / cw); if (kind[i] === 2 && midP[i * 4 + 3] < 0.3) stamp(x, s.y, col, a * e);
      }
    }
    glint = 0;
    // falling leaves, flakes or fluff
    const P = PAL[season];
    for (const f of fall) {
      if (f.rest > 0) {
        f.rest -= dt;
        if (f.rest <= 0) Object.assign(f, newFall(false));
      } else {
        f.y += f.v * dt * f.s;
        const flut = season === "winter" ? 14 : H * 0.05;
        f.x += (Math.sin(t * 0.0022 + f.ph) * flut + noise1(t * 0.00012, 9) * 10 + gust.v * gust.dir * W * 0.12) * dt;
        // leaves settle on the grass or float on the water a while, then the tree lets go of another
        if (f.y > S.yB + (H - S.yB) * 0.1 && Math.random() < dt * 0.8) f.rest = 4 + Math.random() * 6;
        if (f.y > H + 10 || f.x < -20 || f.x > W + 20) Object.assign(f, newFall(false));
      }
      const fade = f.rest > 0 ? Math.min(1, f.rest / 2) : 1;
      if (season === "winter") stampW(f.x, f.y, L.night ? [220, 228, 250] : [255, 255, 255], 0.9 * fade, f.s > 1.1 ? 1 : 0.5);
      else if (season === "autumn") stampW(f.x, f.y, shade(P.leaf[f.c], 1.25), 0.95 * fade, 1);
      else if (season === "spring") stampW(f.x, f.y, shade(P.leaf[f.c], 1.2), 0.9 * fade, 1);
      else stampW(f.x, f.y, shade(P.leaf[f.c], 1.2), 0.9 * fade, 1);
    }
    stepBlown(dt);
    // fireflies drift
    for (const f of flies) {
      f.x += noise1(t * 0.0003 + f.s, 1) * 12 * dt;
      f.y += noise1(t * 0.0003 + f.s + 9, 2) * 8 * dt;
      if (f.x < 0) f.x = W; if (f.x > W) f.x = 0;
      f.y = clamp(f.y, H * 0.35, H * 0.95);
      if (L.night) stampW(f.x, f.y, [226, 255, 160], 1, 1);
    }
  }

  /* ── turning the painted cells into dots ───────────────────────────── */

  // How much of the sun a dot of grass loses: follow it back up toward the sun into the picture (the same
  // mapping the old shadow used, run in reverse) and see how much of what is there is tree. Each dot of
  // grass covers a few rows of the picture, so it averages them, which softens the dapples a little; the
  // higher up the thing that casts it, the softer the edge (it also averages across).
  let occV = new Float32Array(0), occS = new Float32Array(0); // occS: the same, summed along each row
  // the line the shadows are cast from: the picture is folded down about it, like the reflection,
  // so whatever stands on it (the trunk) has its shadow start right at its foot
  const shBase = () => S.yB + H * 0.02;
  // how much each cell of the picture above the shadow line blocks the sun. The tree's own share only changes
  // when its leaves are drawn again (baseOcc); every frame then adds the fronds, ropes and vines over it.
  let occB = new Float32Array(0);
  const occRows = () => [Math.min(rows, Math.floor(S.yH / ch)), Math.min(rows, Math.ceil(shBase() / ch))];
  function treeOcc(d, i) {
    const p = i * 4, dd = Math.abs(d[p] - bgD[p]) + Math.abs(d[p + 1] - bgD[p + 1]) + Math.abs(d[p + 2] - bgD[p + 2]);
    if (dd <= 20) return 0;
    // the sunlit leaves on top of the crown let a little light through, so the shade has the crown's texture
    const lum = d[p] * 0.3 + d[p + 1] * 0.55 + d[p + 2] * 0.15;
    return Math.min(1, (dd - 20) / 50) * (1 - 0.4 * clamp((lum - 70) / 120, 0, 1));
  }
  function baseOcc() {
    const [nr, nb] = occRows();
    if (occB.length !== cols * rows) { occB = new Float32Array(cols * rows); occV = new Float32Array(cols * rows); occS = new Float32Array((cols + 1) * rows); }
    for (let i = 0, n = nr * cols; i < n; i++) occB[i] = treeOcc(leafD, i);
    // below the horizon only the trunk and what is stamped (fronds, ropes, seat) count; the water does not
    for (let i = nr * cols, n = nb * cols; i < n; i++) occB[i] = trunkM[i];
  }
  function buildOcc(d) {
    const [nr, nb] = occRows(), top = nr * cols, end = nb * cols;
    occV.set(occB);
    for (let k = 0; k < glowN.length; k++) { const i = glowN[k]; if (i < top) occV[i] = treeOcc(d, i); }
    for (let k = 0; k < stCount; k++) { const i = stN[k]; if (i < end && stO[i] && stA[i] > 0.5) occV[i] = 1; }
    for (let k = 0; k < hangCount; k++) { const i = hangN[k]; if (i < end && hangA[i] > occV[i]) occV[i] = hangA[i]; }
    const nc = cols, occ = occV, sums = occS;
    for (let r = 0, i = 0, j = 0; r < nb; r++) {
      let sum = 0; sums[j++] = 0;
      for (let q = 0; q < nc; q++) { sum += occ[i++]; sums[j++] = sum; }
    }
  }
  // per row of grass: which rows of the picture it looks back to, how far across, and how soft
  function shadowRows() {
    const Y0 = shBase(), span = H - Y0, sc = (Y0 * 0.95) / span, R = new Array(rows);
    for (let r = 0; r < rows; r++) {
      const gy = (r + 0.5) * ch, k = (gy - Y0) / span;
      if (k < 0 || k > 1) { R[r] = null; continue; }
      // fold the picture down about the shadow line, and lean it away from the sun the further it reaches
      const yA = Y0 - (gy - Y0) * sc, dy = ch * sc;
      const m = Math.max(1, Math.min(4, Math.round(dy / ch))), sy = [];
      for (let j = 0; j < m; j++) { const y = Math.floor((yA + (j / m - 0.5) * dy) / ch); sy.push(y >= 0 && (y + 1) * ch <= Y0 ? y : -1); }
      // the sun is out beyond the lake, so shadows come toward us and fan out from the point under it:
      // left of the sun they lean left, right of it they lean right, and they all join at their feet
      const a = k * 0.75;
      R[r] = { sy, a, b: S.sunX * a, w: 0.6 + k * 2.6 };
    }
    return R;
  }
  // the shade is crisp where the trunk meets the ground and softens with distance, as real shadows do:
  // the further a dot looks back, the wider the stretch of picture it averages
  function shadeAt(R, q) {
    const c = ((q + 0.5) * cw + R.b) / (1 + R.a) / cw, sy = R.sy;
    if (c < 0 || c >= cols) return 0;
    const x0 = Math.max(0, c - R.w), x1 = Math.min(cols, c + R.w), a = x0 | 0, b = x1 | 0, fa = x0 - a, fb = x1 - b;
    let o = 0;
    for (let k = 0; k < sy.length; k++) {
      if (sy[k] < 0) continue;
      const j = sy[k] * (cols + 1), sb = occS[j + b], sa = occS[j + a];
      o += (b < cols ? sb + (occS[j + b + 1] - sb) * fb : sb) - sa - (occS[j + a + 1] - sa) * fa;
    }
    return o / ((x1 - x0) * sy.length);
  }

  // Light falling through the gaps in the leaves: from each part of the picture, look toward the sun and see
  // how much open sky lies on the way. Worked out coarsely, one value for every few dots, and eased from
  // frame to frame, so the beams stay soft and calm.
  const RAY = 5; let rayTurn = 0, rayW = 0, rayH = 0, ray = new Float32Array(0), rayK = 0;
  function buildRays() {
    const nw = Math.ceil(cols / RAY) + 2, nh = Math.ceil(rows / RAY) + 2;
    const fresh = nw !== rayW || nh !== rayH;
    if (fresh) { rayW = nw; rayH = nh; ray = new Float32Array(nw * nh); }
    const day = hour > 6 && hour < 19.4, high = day ? Math.sin(((hour - 6) / 13.4) * Math.PI) : 0;
    rayK = day ? mix(0.34, 0.24, smooth(0.5, 1, high)) * smooth(0, 0.3, high) * (season === "winter" ? 0.45 : 1) : 0;
    if (!rayK) return;
    const sx = S.sunX / cw, sy = S.sunY / ch, nr = Math.floor(S.yH / ch), N = 12, ease = fresh ? 1 : 0.32, far = Math.max(cols, rows) * 0.75;
    // a third of the rows each frame, each easing three times as far, comes to the same and costs a third
    rayTurn = (rayTurn + 1) % 3;
    for (let v = fresh ? 0 : rayTurn; v < nh; v += fresh ? 1 : 3) for (let u = 0, i = v * nw; u < nw; u++, i++) {
      const x = u * RAY, y = v * RAY, dx = sx - x, dy = sy - y, dist = Math.hypot(dx, dy);
      let o = 0, n = 0;
      for (let k = 1; k <= N; k++) {
        const f = k / (N + 1), q = (x + dx * f) | 0, r = (y + dy * f) | 0;
        if (q < 0 || r < 0 || q >= cols || r >= nr) continue;
        o += 1 - occV[r * cols + q]; n++;
      }
      const g = n ? o / n : 0, val = smooth(0.3, 0.95, g) * Math.exp(-dist / far * 1.6);
      ray[i] += (val - ray[i]) * ease;
    }
  }

  // the same for a whole row of grass at once, into rowShade; i is the row's first cell
  let rowShade = new Float32Array(0), rowBeam = new Float32Array(0), grain = new Float32Array(0);
  function shadeRow(R, i) {
    const sy = R.sy, w = R.w, k1 = 1 / (1 + R.a), k0 = (0.5 + R.b / cw) * k1, nc = cols, n1 = nc + 1, sums = occS, out = rowShade, kindA = kind;
    for (let q = 0; q < nc; q++) {
      if (kindA[i + q] !== 3) continue;
      const c = q * k1 + k0;
      if (c < 0 || c >= nc) { out[q] = 0; continue; }
      const x0 = c - w > 0 ? c - w : 0, x1 = c + w < nc ? c + w : nc, a = x0 | 0, b = x1 | 0, fa = x0 - a, fb = x1 - b;
      let o = 0;
      for (let k = 0; k < sy.length; k++) {
        if (sy[k] < 0) continue;
        const j = sy[k] * n1, sb = sums[j + b], sa = sums[j + a];
        o += (b < nc ? sb + (sums[j + b + 1] - sb) * fb : sb) - sa - (sums[j + a + 1] - sa) * fa;
      }
      out[q] = o / ((x1 - x0) * sy.length);
    }
  }

  function present() {
    const d = frameD;
    const fd = fxOn ? fxc.getImageData(0, 0, cols, rows).data : null;
    const td = tileImg.data;
    // the lake mirrors what is above it: the hills and sky faintly, the tree, fronds and swing more strongly,
    // squeezed a little by distance and broken up by the ripples (ice only gives back a dim, still image)
    const rH = S.yH / ch, rB = S.yB / ch, ice = season === "winter", now = performance.now();
    const shR = shA > 0.02 ? shadowRows() : null;
    buildOcc(d); buildRays();
    // the tree is squeezed into the strip of water so the whole of it shows, down to the bank, instead of
    // only the tips of the fronds being cut off at the grass; the hills and sky keep their own gentler squeeze
    const sq = Math.max(1.3, (rH - 1) / Math.max(1, rB - rH));
    // each cell becomes one dot of its own colour; stamps (ropes, sparkles, leaves, snow) replace a dot's colour
    const zq0 = inZoo ? inZoo[0] : 0, zq1 = inZoo ? inZoo[2] : 0, zr0 = inZoo ? inZoo[1] : 0, zr1 = inZoo ? inZoo[3] : 0;
    // the reflection only looks at rows above the far shore, so only those are kept in `fin`
    const finEnd = Math.ceil(rH + sq) + 2, aHill = ice ? 0.1 : 0.3, aTree = ice ? 0.22 : 0.62;
    const sun0 = sunC[0], sun1 = sunC[1], sun2 = sunC[2], sh0 = shCol[0], sh1 = shCol[1], sh2 = shCol[2];
    if (rowBeam.length < rayW * RAY) rowBeam = new Float32Array(rayW * RAY);
    if (rowShade.length !== cols) rowShade = new Float32Array(cols);
    // the loop below runs for every dot, every frame: it reads its sheets through local names, which is much quicker
    const nc = cols, kindA = kind, mid = midP, near = nearP, stampA = stA, stampC = stC, stampO = stO, out = fin, occ = occV, bg = bgD, grainA = grain, beams = rowBeam, shaded = rowShade, dark = shA, sunny = rayK > 0;
    for (let r = 0, i = 0; r < rows; r++) {
      const zr = r >= zr0 && r < zr1, keep = r < finEnd, shade = shR ? shR[r] : null;
      const below = r - rH, rm = Math.round(rH - below * 1.3), rm2 = Math.round(rH - below * sq), fade = 1 - 0.35 * clamp(below / (rB - rH), 0, 1);
      const wob = ice ? 0 : Math.round(Math.sin(r * 0.9 + now * 0.0015) * (0.6 + below * 0.05) + Math.sin(r * 0.37 - now * 0.0009) * 0.6);
      const hillA = aHill * fade * 0.75, treeA = aTree * fade * 0.75;
      if (shade) shadeRow(shade, i);
      if (rayK) {
        // the beams of light in the air along this row, eased between the few places they were worked out
        const v = r / RAY, b = v | 0, fv = v - b, j = b * rayW;
        for (let u = 0, x = 0; x < cols; u++) {
          const a = (ray[j + u] * (1 - fv) + ray[j + u + rayW] * fv) * rayK, e = ((ray[j + u + 1] * (1 - fv) + ray[j + u + 1 + rayW] * fv) * rayK - a) / RAY;
          for (let k = 0; k < RAY; k++) rowBeam[x++] = a + e * k;
        }
      }
      for (let q = 0; q < nc; q++, i++) {
        const p = i * 4, kd = kindA[i];
        let R0 = d[p], G0 = d[p + 1], B0 = d[p + 2];
        if (kd === 2) {
          if (rm >= 0) {
            const qq = q + wob < 0 ? 0 : q + wob >= nc ? nc - 1 : q + wob, src = (rm * nc + qq) * 4;
            // the hills and sky, as they are behind the tree
            R0 += (bg[src] * 0.82 - R0) * hillA; G0 += (bg[src + 1] * 0.82 - G0) * hillA; B0 += (bg[src + 2] * 0.82 - B0) * hillA;
            // and the tree, fronds and swing over them
            if (rm2 >= 0) {
              const s2 = rm2 * nc + qq, o = occ[s2];
              if (o > 0) {
                const a = o * 1.5 < 1 ? treeA * o * 1.5 : treeA, s3 = s2 * 3;
                R0 += (out[s3] * 0.82 - R0) * a; G0 += (out[s3 + 1] * 0.82 - G0) * a; B0 += (out[s3 + 2] * 0.82 - B0) * a;
              }
            }
          }
        } else if (kd === 3 && shade) {
          const a = dark * shaded[q];
          if (a > 0) { R0 += (sh0 - R0) * a; G0 += (sh1 - G0) * a; B0 += (sh2 - B0) * a; }
        }
        if (fd && fd[p + 3] && (kd === 1 || kd === 2)) { const a = fd[p + 3] / 255; R0 += (fd[p] - R0) * a; G0 += (fd[p + 1] - G0) * a; B0 += (fd[p + 2] - B0) * a; }
        // the plants in the middle distance: in front of the lake and trunk, behind the swing
        const m = mid[p + 3], sa = stampA[i];
        if (m > 0) { R0 = R0 * (1 - m) + mid[p]; G0 = G0 * (1 - m) + mid[p + 1]; B0 = B0 * (1 - m) + mid[p + 2]; }
        // the lake only mirrors the tree, fronds and swing: falling leaves, flakes and sparkles are near us,
        // not out by the far shore, so they are kept out of the picture the reflection is taken from
        if (keep && sa > 0 && !stampO[i]) { out[i * 3] = R0; out[i * 3 + 1] = G0; out[i * 3 + 2] = B0; }
        if (sa > 0) { const c = i * 3; R0 += (stampC[c] - R0) * sa; G0 += (stampC[c + 1] - G0) * sa; B0 += (stampC[c + 2] - B0) * sa; }
        if (keep && !(sa > 0 && !stampO[i])) { out[i * 3] = R0; out[i * 3 + 1] = G0; out[i * 3 + 2] = B0; }
        // and the ones close to us, in front of everything
        const w = near[p + 3];
        if (w > 0) { R0 = R0 * (1 - w) + near[p]; G0 = G0 * (1 - w) + near[p + 1]; B0 = B0 * (1 - w) + near[p + 2]; }
        let beam = 0;
        if (sunny) { beam = beams[q]; R0 += sun0 * beam * (1 - R0 / 290); G0 += sun1 * beam * (1 - G0 / 290); B0 += sun2 * beam * (1 - B0 / 290); }
        // near an animal, keep apart all that lies in front of it, to lay over it again (see drawZoo)
        if (zr && q >= zq0 && q < zq1) {
          let x = m > 0 ? mid[p] : 0, y = m > 0 ? mid[p + 1] : 0, z = m > 0 ? mid[p + 2] : 0, o = m;
          if (sa > 0 && !stG[i]) { const c = i * 3; x = mix(x, stampC[c], sa); y = mix(y, stampC[c + 1], sa); z = mix(z, stampC[c + 2], sa); o += (1 - o) * sa; }
          if (w > 0) { x = x * (1 - w) + near[p]; y = y * (1 - w) + near[p + 1]; z = z * (1 - w) + near[p + 2]; o += (1 - o) * w; }
          if (beam > 0.004) { const a = beam * (sun0 + sun1 + sun2) / 870; x = x * (1 - a) + sun0 * beam; y = y * (1 - a) + sun1 * beam; z = z * (1 - a) + sun2 * beam; o += (1 - o) * a; }
          front[p] = x; front[p + 1] = y; front[p + 2] = z; front[p + 3] = o;
        }
        const k = grainA[i];
        td[p] = R0 * k; td[p + 1] = G0 * k; td[p + 2] = B0 * k;
      }
    }
    tc.putImageData(tileImg, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tile, 0, 0, cols * cw * DPR, rows * ch * DPR);
    if (inZoo) drawZoo();
    // the dot screen on top: dark between the dots, clear inside them. By day the gaps are only half dark,
    // so noon is as bright as it should be; at night they are nearly black
    ctx.globalAlpha = mix(0.8, 0.42, smooth(0.45, 0.95, L.light));
    ctx.drawImage(dots, 0, 0);
    ctx.globalAlpha = 1;
  }

  // A sheet the size of the screen, dark everywhere except a round hole for every dot.
  const dots = document.createElement("canvas");
  function buildDots() {
    dots.width = canvas.width; dots.height = canvas.height;
    const g = dots.getContext("2d");
    const cp = cw * DPR;
    g.fillStyle = "rgb(6,8,14)";
    g.fillRect(0, 0, dots.width, dots.height);
    // a dot is a whole number of screen pixels across, so one is drawn and repeated
    const one = document.createElement("canvas"), o = one.getContext("2d");
    one.width = one.height = Math.round(cp);
    o.beginPath(); o.arc(cp / 2, cp / 2, cp * 0.43, 0, TAU); o.fill();
    g.globalCompositeOperation = "destination-out";
    g.fillStyle = g.createPattern(one, "repeat");
    g.fillRect(0, 0, dots.width, dots.height);
  }

  // Which cells are open sky and which are open water, so each gets its own kind of character
  // (and the stars only come out where the sky shows through the leaves).
  let kind = new Uint8Array(0), trunkM = new Uint8Array(0);
  function buildKinds() {
    const m = document.createElement("canvas");
    m.width = cols; m.height = rows;
    const g = m.getContext("2d", { willReadFrequently: true });
    g.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);
    g.fillStyle = "#f00"; g.fillRect(0, 0, W, S.yH);
    g.fillStyle = "#0f0"; g.fillRect(0, S.yH, W, S.yB - S.yH - H * 0.008);
    g.fillStyle = "#00f"; g.fillRect(0, S.yB + H * 0.015, W, H);
    g.fillStyle = "#000";
    if (season !== "winter") for (const l of S.leaves) { const z = LU * l.s; g.fillRect(l.x - z / 2 - LU * 0.8, l.y - z * 0.4, z + LU * 1.6, z * 0.8); }
    else for (const [bx, by, mx, my, ex, ey] of S.twigs) { g.lineWidth = LU * 1.2; g.strokeStyle = "#000"; g.beginPath(); g.moveTo(bx, by); g.lineTo(ex, ey); g.stroke(); }
    for (let k = 0; k <= 40; k++) { const p = S.bez(k / 40); g.beginPath(); g.arc(p[0], p[1], H * 0.03, 0, TAU); g.fill(); }
    for (let k = 0; k <= 30; k++) { const p = S.bez2(k / 30); g.beginPath(); g.arc(p[0], p[1], H * 0.022, 0, TAU); g.fill(); }
    // the trunk, by its own outline, so no dot of bark is taken for water (or sky, or grass);
    // a half-dot line round it catches the dots it only partly covers too
    g.fillRect(S.tx - S.tw * 0.4, 0, S.tw * 0.95, S.yB + H * 0.07);
    g.lineWidth = cw; g.strokeStyle = "#000";
    trunkOutline(g); g.fill(); g.stroke();
    const d = g.getImageData(0, 0, cols, rows).data;
    kind = new Uint8Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) kind[i] = d[i * 4] > 128 ? 1 : d[i * 4 + 1] > 128 ? 2 : d[i * 4 + 2] > 128 ? 3 : 0;
    // and the trunk on its own, which is what stands in the sun's way below the far shore
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cols, rows); g.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);
    g.fillStyle = "#fff"; trunkOutline(g); g.fill();
    const m2 = g.getImageData(0, 0, cols, rows).data;
    trunkM = new Uint8Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) trunkM[i] = m2[i * 4 + 3] > 128 ? 1 : 0;
  }

  /* ── frame ────────────────────────────────────────────────────────── */

  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    stepClock(t, dt);
    L = lightAt(hour);
    stepGust(t);
    stepSwing(t, dt);
    stepLanterns(dt); stepBird(t); stepDucks(t, dt); stepWhale(t); stepDrops(dt);
    for (let k = ripples.length - 1; k >= 0; k--) { ripples[k].age += dt; if (ripples[k].age > (ripples[k].life || 3.2)) ripples.splice(k, 1); }
    paintScene(t);
    paintFx(t); gatherZoo(t);
    layPlants(t, dt);
    stampThings(t, dt);
    present();
    requestAnimationFrame(frame);
  }

  /* ── the panel: same clock, scrubber and seasons as Koi Valley, The Pond and The Forest ─ */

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
    document.documentElement.dataset.night = lightAt(hour).night ? "1" : "0";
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
  const panel = document.querySelector(".sf-panel"), toggle = document.getElementById("sf-toggle");
  const seasonChips = [...document.querySelectorAll("[data-season]")];
  function syncSeason() {
    for (const b of seasonChips) b.setAttribute("aria-pressed", b.dataset.season === season ? "true" : "false");
    document.documentElement.dataset.season = season;
  }
  // The clock is a pill that opens a card with the scrubber and the seasons in it, like The Mind's.
  const openPanel = (open) => { panel.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); };
  if (panel && toggle) {
    toggle.addEventListener("click", () => openPanel(!panel.classList.contains("open")));
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("open")) { openPanel(false); toggle.focus(); } });
  }
  for (const b of seasonChips) b.addEventListener("click", () => { season = b.dataset.season; syncSeason(); placeFall(); buildKinds(); warmUp(); });
  syncSeason();

  /* ── setup ────────────────────────────────────────────────────────── */

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    // square cells, one dot each: about two hundred dots across a phone
    LU = clamp(Math.round(Math.min(W, H * 1.4) / 170), 4, 8);
    // a whole number of screen pixels to a dot, or the screen of dots shows bands
    cw = ch = Math.max(2, Math.round((LU / 2) * DPR)) / DPR;
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ch);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    paint.width = tile.width = fx.width = cols;
    paint.height = tile.height = fx.height = rows;
    fin = new Float32Array(cols * rows * 3);
    tileImg = tc.createImageData(cols, rows);
    // every dot is solid, and has a little grain, like a printed picture
    grain = new Float32Array(cols * rows);
    for (let r = 0, i = 0; r < rows; r++) for (let q = 0; q < cols; q++, i++) { tileImg.data[i * 4 + 3] = 255; grain[i] = 1.08 + ((((q * 73856093) ^ (r * 19349663)) >>> 0) % 97) / 97 * 0.1 - 0.05; }
    stC = new Float32Array(cols * rows * 3); stN = new Int32Array(cols * rows * 2); stCount = 0; stA = new Float32Array(cols * rows); stO = new Uint8Array(cols * rows); stG = new Uint8Array(cols * rows);
    layout();
    buildDots();
    buildKinds();
    placeFall(); warmUp();
    sparkles.length = 0;
  }
  resize();
  let rt = 0;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });

  // Grab the seat and pull it, or tap beside it to give it a push. A tap on the water sends out a ring and a few sparkles.
  function nearSeat(x, y) {
    const [e1, e2] = seatEnds();
    return x > Math.min(e1[0], e2[0]) - S.seatW * 0.3 && x < Math.max(e1[0], e2[0]) + S.seatW * 0.3 && y > (e1[1] + e2[1]) / 2 - H * 0.12 && y < (e1[1] + e2[1]) / 2 + H * 0.06;
  }
  const pivotX = () => (S.p1[0] + S.p2[0]) / 2, pivotY = () => (S.p1[1] + S.p2[1]) / 2;
  canvas.addEventListener("pointerdown", (e) => {
    const x = e.clientX, y = e.clientY;
    if (bird && bird.st === "sit" && Math.hypot(x - bird.x, y - bird.y) < Math.max(80, W * 0.08)) { bird.stay = 0; }
    if (nearSeat(x, y)) {
      canvas.setPointerCapture(e.pointerId);
      swing.grab = { id: e.pointerId, a: swing.a, t: performance.now() };
      return;
    }
    if (y > S.yH && y < S.yB) {
      if (season === "winter") {
        // on the frozen lake a tap cracks the ice in a small star, which heals over in a few seconds
        const arms = [], n = 5 + ((Math.random() * 3) | 0);
        for (let k = 0; k < n; k++) arms.push(S.crackLine(x, y, (k / n) * TAU + Math.random() * 0.6, Math.min(W, H) * (0.05 + Math.random() * 0.06), Math.random));
        ripples.push({ x, y, age: 0, life: 9, arms });
        for (let k = 0; k < 4; k++) sparkles.push({ x: x + (Math.random() - 0.5) * W * 0.03, y: clamp(y + (Math.random() - 0.5) * H * 0.015, S.yH + ch, S.yB - ch), age: 0, life: 0.4 + Math.random() * 0.6 });
        return;
      }
      ripples.push({ x, y, r0: LU, age: 0 });
      if (L.night && lanterns.length < 9) addLantern(x, y, 0);
      for (let k = 0; k < 10; k++) sparkles.push({ x: x + (Math.random() - 0.5) * W * 0.08, y: clamp(y + (Math.random() - 0.5) * H * 0.04, S.yH + ch, S.yB - ch), age: 0, life: 0.6 + Math.random() * 1.2 });
      return;
    }
    // anywhere else gives the swing a push away from the tap
    // a push in the direction it is already going adds up, so quick taps can send it right over the top
    const dir = Math.abs(swing.w) > 0.3 ? Math.sign(swing.w) : (x < pivotX() ? 1 : -1);
    swing.w += dir * 0.5;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!swing.grab || e.pointerId !== swing.grab.id) return;
    // the seat follows the finger all the way round the branch if you like
    const a = Math.atan2(e.clientX - pivotX(), e.clientY - pivotY());
    const now = performance.now(), dts = Math.max(0.008, (now - swing.grab.t) / 1000);
    let da = a - swing.a; if (da > Math.PI) da -= TAU; else if (da < -Math.PI) da += TAU;
    swing.w = mix(swing.w, da / dts, 0.5);
    swing.a = a; swing.grab.t = now;
  });
  const release = (e) => { if (swing.grab && e.pointerId === swing.grab.id) { swing.grab = null; swing.w = clamp(swing.w, -6, 6); } };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  // Let the mono font arrive before the page starts (the status line uses it).
  const start = () => requestAnimationFrame(frame);
  if (document.fonts && document.fonts.load) document.fonts.load('600 14px "IBM Plex Mono"').then(start, start);
  else start();
})();
