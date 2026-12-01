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

  const params = new URLSearchParams(location.search);
  const canvas = document.getElementById("swing");
  const ctx = canvas.getContext("2d");
  const FONT = '"IBM Plex Mono", "DejaVu Sans Mono", ui-monospace, Menlo, monospace';
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Screen size, cell size and the small canvas the scene is painted into, one pixel per character cell.
  let W = 0, H = 0, DPR = 1, cw = 8, ch = 12, cols = 0, rows = 0, LU = 8; // LU: size of a leaf, a strand, a rope, apart from the dot size
  const paint = document.createElement("canvas"), pc = paint.getContext("2d", { willReadFrequently: true });
  const tile = document.createElement("canvas"), tc = tile.getContext("2d");
  let tileImg = null;
  // Per-cell overrides drawn on top of the painted scene: ropes, the seat, sparkles, snow, leaves.
  let stG = [], stC = [], stA = null;

  /* ── light through the day ────────────────────────────────────────── */

  // [hour, sky top, sky at the horizon, light]
  const KEYS = [
    [0, [8, 12, 30], [22, 32, 60], 0.36],
    [5, [12, 16, 38], [36, 42, 72], 0.4],
    [6.2, [58, 66, 118], [236, 150, 120], 0.68],
    [7.6, [104, 156, 214], [232, 208, 180], 0.9],
    [12, [84, 150, 218], [196, 222, 238], 1],
    [17, [96, 146, 208], [236, 206, 160], 0.95],
    [18.6, [78, 76, 136], [250, 140, 92], 0.74],
    [19.6, [36, 38, 78], [116, 78, 100], 0.5],
    [20.6, [10, 14, 34], [28, 38, 66], 0.36],
    [24, [8, 12, 30], [22, 32, 60], 0.36],
  ];
  function lightAt(h) {
    let i = 0;
    while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = smooth(0, 1, (h - a[0]) / (b[0] - a[0]));
    const light = mix(a[3], b[3], t);
    return { top: mixc(a[1], b[1], t), hor: mixc(a[2], b[2], t), light, night: light < 0.55 };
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
    const portrait = H > W;
    const R = rng(7);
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
        const y0 = Math.max(0, branchY(clamp(x, -W * 0.05, B0[0])) - H * 0.03 + R() * H * 0.04);
        const len = near ? H * (0.05 + R() * 0.09) : lenC * (0.55 + R() * 0.6);
        strands.push({ x, y0, len, ph: R() * TAU, k: 0.8 + R() * 0.4, c: (R() * 4) | 0, w: 0.9 + R() * 0.8, seed: (R() * 1e6) | 0 });
      }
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
    // patches of shade and light on the grass
    const patches = [];
    for (let k = 0; k < 18; k++) patches.push({ x: R() * W, y: yB + (H - yB) * (0.15 + R() * 0.9), rx: W * (0.08 + R() * 0.16), ry: H * (0.02 + R() * 0.04), d: R() < 0.6 });
    const stars = [];
    for (let k = 0; k < 90; k++) stars.push({ x: R() * W, y: R() * yH * 0.95, ph: R() * TAU, b: R() });
    S = { portrait, yH, yB, tw, tx, sx, seatW, B0, B1, B2, bez, branchY, p1, p2, seatY, blobs, leaves, strands, twigs, patches, stars };
    swing.len = seatY - (p1[1] + p2[1]) / 2;
  }

  /* ── the swing: a pendulum the breeze keeps moving a little ──────────── */

  const swing = { a: 0.03, w: 0, len: 100, grab: null };
  const W0 = TAU / 3.6;
  function stepSwing(t, dt) {
    if (swing.grab) return;
    // A gentle push in time with the swing keeps it moving a few degrees, more when the breeze picks up.
    const breeze = reduced.matches ? 0 : 0.012 * (1 + 0.5 * noise1(t * 0.00008, 4));
    const acc = -W0 * W0 * Math.sin(swing.a) - 0.16 * swing.w + breeze * W0 * Math.cos(W0 * t * 0.001);
    swing.w += acc * dt;
    swing.a += swing.w * dt;
    swing.a = clamp(swing.a, -1.1, 1.1);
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
    return { x, y, v: (season === "winter" ? 18 : 12) + Math.random() * 16, ph: Math.random() * TAU, s: 0.6 + Math.random() * 0.8, g: "%&*"[(Math.random() * 3) | 0], c: (Math.random() * 4) | 0, rest: 0 };
  }

  /* ── painting ─────────────────────────────────────────────────────── */

  function paintScene(t) {
    const g = pc;
    g.setTransform(1 / cw, 0, 0, 1 / ch, 0, 0);
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    const P = PAL[season];
    const winter = season === "winter";
    // Sky
    let gr = g.createLinearGradient(0, 0, 0, S.yH);
    gr.addColorStop(0, rgba(L.top));
    gr.addColorStop(1, rgba(L.hor));
    g.fillStyle = gr;
    g.fillRect(0, 0, W, S.yH + 2);
    // Sun or moon on a low arc across the sky
    const day = hour > 6 && hour < 19.4;
    const prog = day ? (hour - 6) / 13.4 : ((hour + 24 - 19.4) % 24) / 10.6;
    const sunX = W * mix(0.08, 0.92, prog), sunY = S.yH - Math.sin(prog * Math.PI) * S.yH * 0.75;
    S.sunX = sunX;
    const sr = Math.min(W, H) * (day ? 0.05 : 0.026);
    let sg = g.createRadialGradient(sunX, sunY, 0, sunX, sunY, sr * 5);
    const sc = day ? mixc([255, 236, 190], L.hor, 0.25) : [214, 222, 240];
    sg.addColorStop(0, rgba(sc, day ? 0.5 : 0.12));
    sg.addColorStop(1, rgba(sc, 0));
    g.fillStyle = sg;
    g.fillRect(sunX - sr * 5, sunY - sr * 5, sr * 10, sr * 10);
    g.fillStyle = rgba(day ? [255, 246, 220] : [232, 236, 246]);
    g.beginPath(); g.arc(sunX, sunY, sr, 0, TAU); g.fill();
    // Far hills and a snow-capped peak across the water, hazed by the sky
    const hillC = mixc(shade(P.hill), L.hor, 0.45);
    const hy = (x) => S.yH - H * (0.03 + 0.02 * noise1(x / (W * 0.18), 2)) - H * 0.11 * (0.6 * Math.exp(-Math.abs(x - W * 0.3) / (W * 0.08)) + 0.4 * Math.exp(-(((x - W * 0.3) / (W * 0.12)) ** 2)));
    const hill = () => { g.beginPath(); g.moveTo(0, S.yH + 1); for (let x = 0; x <= W + 8; x += 4) g.lineTo(x, hy(x)); g.lineTo(W, S.yH + 1); g.closePath(); };
    g.fillStyle = rgba(hillC);
    hill(); g.fill();
    // snow on the peak: kept inside the mountain's own outline, so it caps the very top
    // and runs down in a ragged line, lower along the gullies
    let top = S.yH;
    for (let x = W * 0.18; x <= W * 0.42; x += 2) top = Math.min(top, hy(x));
    g.save(); hill(); g.clip();
    g.fillStyle = rgba(mixc(shade([240, 244, 250]), L.hor, 0.3));
    g.beginPath(); g.moveTo(W * 0.1, top - 4);
    for (let x = W * 0.1; x <= W * 0.5; x += 3) g.lineTo(x, top + H * (0.035 + 0.012 * noise1(x / (W * 0.012), 5) + 0.01 * Math.sin(x / (W * 0.02))));
    g.lineTo(W * 0.5, top - 4); g.closePath(); g.fill();
    g.restore();
    // Water: sky colour near the far shore, deeper toward us, with slow bands of light
    const wc = shade(P.water);
    gr = g.createLinearGradient(0, S.yH, 0, S.yB);
    gr.addColorStop(0, rgba(mixc(wc, L.hor, 0.45)));
    gr.addColorStop(1, rgba(mixc(wc, [10, 20, 30], 0.25)));
    g.fillStyle = gr;
    g.fillRect(0, S.yH, W, S.yB - S.yH + 4);
    // reflection of the hills just under the far shore
    g.fillStyle = rgba(mixc(hillC, wc, 0.5), 0.5);
    g.fillRect(0, S.yH, W, H * 0.025);
    const bands = Math.ceil((S.yB - S.yH) / ch);
    for (let k = 0; k < bands; k++) {
      const y = S.yH + k * ch;
      for (let x = 0; x < W; x += LU * 3) {
        const n = noise1(x / (W * 0.08) + t * 0.00006 * (1 + k * 0.05) + k * 7.3, k);
        if (n > 0.35) { g.fillStyle = rgba(mixc(wc, [255, 255, 255], winter ? 0.12 : 0.22), (n - 0.35) * 0.9); g.fillRect(x, y, LU * 3, ch); }
      }
    }
    // a path of light under the sun or moon
    const pg = g.createLinearGradient(sunX - W * 0.1, 0, sunX + W * 0.1, 0);
    pg.addColorStop(0, rgba(sc, 0)); pg.addColorStop(0.5, rgba(sc, day ? 0.18 : 0.12)); pg.addColorStop(1, rgba(sc, 0));
    g.fillStyle = pg;
    g.fillRect(sunX - W * 0.1, S.yH, W * 0.2, S.yB - S.yH);
    // ripples from taps on the water
    for (const r of ripples) {
      const life = r.age / 3.2, R = r.r0 + r.age * Math.min(W, H) * 0.05;
      g.strokeStyle = rgba(mixc(wc, [255, 255, 255], 0.6), (1 - life) * 0.6);
      g.lineWidth = ch * 0.6;
      g.beginPath(); g.ellipse(r.x, r.y, R, R * 0.28, 0, 0, TAU); g.stroke();
    }
    // Near bank and grass, with patches of shade
    g.fillStyle = rgba(shade(P.grass));
    g.beginPath(); g.moveTo(0, H + 2);
    for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, S.yB + H * 0.008 * noise1(x / (W * 0.05), 3));
    g.lineTo(W, H + 2); g.closePath(); g.fill();
    for (const p of S.patches) {
      g.fillStyle = rgba(p.d ? shade(P.grass2, 0.85) : shade(mixc(P.grass, [255, 250, 220], 0.2)), p.d ? 0.55 : 0.35);
      g.beginPath(); g.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); g.fill();
    }
    // the swing's shadow on the grass, under the seat
    const [e1, e2] = seatEnds();
    g.fillStyle = rgba([0, 0, 0], 0.18 * L.light);
    g.beginPath(); g.ellipse((e1[0] + e2[0]) / 2, S.yB + H * 0.04, S.seatW * 0.55, H * 0.012, 0, 0, TAU); g.fill();
    // The tree: trunk on the right with a flared foot
    const bark = shade([66, 44, 30]), barkLit = shade([110, 80, 56]);
    const tl = S.tx - S.tw / 2, tr = S.tx + S.tw / 2, foot = S.yB + H * 0.07;
    g.fillStyle = rgba(bark);
    g.beginPath(); g.moveTo(tl - S.tw * 0.5, foot); g.quadraticCurveTo(tl, foot - H * 0.03, tl + S.tw * 0.05, S.yB - H * 0.05);
    g.lineTo(tl + S.tw * 0.12, -10); g.lineTo(tr + 4, -10); g.lineTo(tr + S.tw * 0.2, foot); g.closePath(); g.fill();
    g.fillStyle = rgba(barkLit, 0.7);
    g.fillRect(tl + S.tw * 0.1, 0, S.tw * 0.12, S.yB - H * 0.05);
    // ridges in the bark
    g.fillStyle = rgba(mixc(bark, [0, 0, 0], 0.4), 0.6);
    for (let k = 0; k < 4; k++) g.fillRect(tl + S.tw * (0.35 + k * 0.17), 0, S.tw * 0.04, S.yB - H * 0.03);
    // the big branch, tapering away from the trunk
    for (let k = 0; k < 40; k++) {
      const a = S.bez(k / 40), b = S.bez((k + 1) / 40), w = mix(H * 0.045, H * 0.016, k / 40);
      g.strokeStyle = rgba(bark); g.lineWidth = w; g.lineCap = "round";
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
      if (winter) { g.strokeStyle = rgba(shade([236, 240, 248])); g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(a[0], a[1] - w * 0.45); g.lineTo(b[0], b[1] - w * 0.45); g.stroke(); }
    }
    const wind = reduced.matches ? 0 : noise1(t * 0.00012, 9);
    if (winter) {
      g.lineCap = "round";
      for (const [bx, by, mx, my, ex, ey, , depth] of S.twigs) {
        g.strokeStyle = rgba(bark); g.lineWidth = H * (0.009 - depth * 0.0025);
        g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(mx, my, ex, ey); g.stroke();
      }
    } else {
      // the leaves, drawn darkest first so the lit ones sit on top
      const sw = wind * LU * 0.8, cache = new Map();
      for (const l of S.leaves) {
        const key = l.c * 64 + Math.round(l.sh * 20);
        let st = cache.get(key);
        if (!st) { st = rgba(shade(P.leaf[l.c], l.sh)); cache.set(key, st); }
        g.fillStyle = st;
        const z = LU * l.s;
        g.fillRect(l.x - z / 2 + sw * l.sway, l.y - z * 0.4, z, z * 0.8);
      }
    }
    // fireflies: small soft dots of light on summer nights
    if (flies.length && L.night) {
      for (const f of flies) {
        const a = 0.5 + 0.5 * Math.sin(t * 0.002 + f.ph);
        const fg = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, LU * 1.4);
        fg.addColorStop(0, `rgba(220,255,150,${0.22 * a})`); fg.addColorStop(1, "rgba(220,255,150,0)");
        g.fillStyle = fg; g.fillRect(f.x - LU * 1.4, f.y - LU * 1.4, LU * 2.8, LU * 2.8);
      }
    }
  }

  /* ── stamps: single dots on top of the painted scene ─────────────────── */

  // a stamp is one dot, or a small square of dots (w) so ropes, leaves and flakes keep their size whatever the dot size
  function stampW(x, y, col, a, w) {
    const n = Math.max(1, Math.round((w * LU) / cw));
    for (let u = 0; u < n; u++) for (let v = 0; v < n; v++) stamp(x + (u - (n - 1) / 2) * cw, y + (v - (n - 1) / 2) * ch, "", col, a);
  }
  function stamp(x, y, glyph, col, a) {
    const q = Math.floor(x / cw), r = Math.floor(y / ch);
    if (q < 0 || r < 0 || q >= cols || r >= rows) return;
    const i = r * cols + q;
    if (a <= (stA[i] || 0)) return;
    stG[i] = glyph; stC[i] = col; stA[i] = a;
  }
  function lineGlyph(dx, dy) {
    const d = Math.hypot(dx, dy) || 1;
    if (Math.abs(dy) < 0.38 * d) return "-";
    if (Math.abs(dx) < 0.38 * d) return "|";
    return dx * dy > 0 ? "\\" : "/";
  }
  function stampLine(x0, y0, x1, y1, glyph, col) {
    const n = Math.ceil(Math.max(Math.abs(x1 - x0) / cw, Math.abs(y1 - y0) / ch) * 1.2) + 1;
    const g = glyph || lineGlyph(x1 - x0, y1 - y0);
    for (let k = 0; k <= n; k++) stampW(mix(x0, x1, k / n), mix(y0, y1, k / n), col, 1, 1);
  }

  function stampThings(t, dt) {
    stA.fill(0);
    // hanging fronds that move in the breeze: lit on the sunny left edge, in shade on the right,
    // speckled with the season's leaf colours, narrowing and fraying toward the tip
    {
      const P0 = PAL[season], wind = reduced.matches ? 0 : noise1(t * 0.00012, 9), win = season === "winter";
      // the few colours a frond uses, worked out once a frame rather than for every dot
      const LUT = [];
      for (let ci = 0; ci < 4; ci++) { const base = win ? P0.strand : mixc(P0.strand, P0.leaf[ci], 0.55), row = []; for (let k = 0; k < 16; k++) row.push(shade(base, 0.4 + k * 0.077)); LUT.push(row); }
      const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
      for (const s of S.strands) {
        // one row per line of dots, and a little over, so no row of a frond is ever skipped
        const n = Math.max(2, Math.ceil(s.len / ch * 1.25));
        const wd = Math.max(1, Math.round(((win ? 0.3 : 1) * s.w * W * 0.016) / cw));
        const sway0 = (wind * 0.6 + 0.4 * Math.sin(t * 0.0007 + s.ph)) * H * 0.018;
        for (let q = 0; q <= n; q++) {
          const v = q / n, sway = sway0 * v * v;
          // a narrower tip; the width and the slight wander change smoothly down the frond, with no breaks
          const yy = (s.len * v) / ch, rowi = Math.floor(yy);
          const wq = Math.max(1, Math.round(wd * (1 - v * 0.5) * (1 + 0.22 * noise1(yy / 5, s.seed % 97))));
          const dx = noise1(yy / 9, (s.seed % 89) + 3) * cw * 0.9;
          for (let u = 0; u < wq; u++) {
            const r = hash(s.seed, rowi, u);
            // only the edges fray, and the last few rows thin out to a ragged tip
            if ((u === 0 || u === wq - 1) && wq > 2 && r < 0.18 + v * 0.25) continue;
            if (v > 0.85 && r < (v - 0.85) * 3.5) continue;
            const f = wq > 1 ? u / (wq - 1) : 0.4;
            const sh = clamp((1.3 - f * 0.6) * (0.72 + v * 0.38) + (r - 0.5) * 0.35, 0.4, 1.55);
            const col = LUT[(s.c + (r * 2.4 | 0)) % 4][Math.min(15, Math.round((sh - 0.4) / 0.077))];
            stamp(s.x + sway + dx + (u - (wq - 1) / 2) * cw, s.y0 + s.len * v, "", col, q === n ? 0.6 : 0.92);
          }
        }
      }
    }
    // ropes and the seat
    const [e1, e2] = seatEnds();
    const rope = shade([228, 206, 156], 1.1);
    stampLine(S.p1[0], S.p1[1], e1[0], e1[1], null, rope);
    stampLine(S.p2[0], S.p2[1], e2[0], e2[1], null, rope);
    const wood = shade([196, 150, 98], 1.1), woodD = shade([120, 84, 52], 1.1);
    stampLine(e1[0] - LU * 0.5, e1[1], e2[0] + LU * 0.5, e2[1], "=", wood);
    stampLine(e1[0], e1[1] + LU, e2[0], e2[1] + LU, "-", woodD);
    if (season === "winter") stampLine(e1[0] + LU, e1[1] - LU, e2[0] - LU, e2[1] - LU, "_", shade([240, 244, 250], 1.1));
    // the knots where the ropes meet the branch
    stampW(S.p1[0], S.p1[1], rope, 1, 1.4); stampW(S.p2[0], S.p2[1], rope, 1, 1.4);
    // stars between the leaves at night
    if (L.night) for (const s of S.stars) {
      const tw = 0.5 + 0.5 * Math.sin(t * 0.0012 + s.ph);
      const i = Math.floor(s.y / ch) * cols + Math.floor(s.x / cw);
      if (kind[i] === 1 && s.y < S.yH - H * 0.12) stamp(s.x, s.y, s.b > 0.85 ? "+" : ".", [230, 234, 255], 0.3 + tw * 0.6);
    }
    // sparkles on the water: many in sunlight, gathered under the sun or moon, fewer at night
    const want = (L.night ? 18 : 40 + 90 * L.light) * (season === "winter" ? 0.4 : 1) * (W < 700 ? 0.6 : 1);
    if (!reduced.matches) while (sparkles.length < want) {
      const near = Math.random() < 0.55, x = near ? S.sunX + (Math.random() + Math.random() - 1) * W * 0.12 : Math.random() * W;
      sparkles.push({ x, y: mix(S.yH + ch, S.yB - ch * 0.5, Math.random() ** 0.8), age: 0, life: 0.6 + Math.random() * 1.6 });
    }
    for (let k = sparkles.length - 1; k >= 0; k--) {
      const s = sparkles[k];
      s.age += dt;
      if (s.age > s.life) { sparkles.splice(k, 1); continue; }
      const a = Math.sin((s.age / s.life) * Math.PI);
      // only on open water, never on the trunk or a strand in front of it
      if (kind[Math.floor(s.y / ch) * cols + Math.floor(s.x / cw)] === 2) stampW(s.x, s.y, L.night ? [214, 226, 255] : [255, 252, 236], a, a > 0.75 ? 1 : 0.5);
    }
    // falling leaves, flakes or fluff
    const P = PAL[season];
    for (const f of fall) {
      if (f.rest > 0) {
        f.rest -= dt;
        if (f.rest <= 0) Object.assign(f, newFall(false));
      } else {
        f.y += f.v * dt * f.s;
        f.x += (Math.sin(t * 0.0011 + f.ph) * 14 + noise1(t * 0.00012, 9) * 10) * dt;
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

  function present() {
    const d = pc.getImageData(0, 0, cols, rows).data;
    const td = tileImg.data;
    // each cell becomes one dot of its own colour; stamps (ropes, sparkles, leaves, snow) replace a dot's colour
    for (let r = 0, i = 0; r < rows; r++) {
      for (let q = 0; q < cols; q++, i++) {
        let R0 = d[i * 4], G0 = d[i * 4 + 1], B0 = d[i * 4 + 2];
        if (stA[i] > 0) { const a = stA[i], c = stC[i]; R0 = mix(R0, c[0], a); G0 = mix(G0, c[1], a); B0 = mix(B0, c[2], a); }
        // a little grain from dot to dot, like a printed picture
        const k = 1.08 + ((((q * 73856093) ^ (r * 19349663)) >>> 0) % 97) / 97 * 0.1 - 0.05;
        td[i * 4] = R0 * k; td[i * 4 + 1] = G0 * k; td[i * 4 + 2] = B0 * k; td[i * 4 + 3] = 255;
      }
    }
    tc.putImageData(tileImg, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tile, 0, 0, cols * cw * DPR, rows * ch * DPR);
    // the dot screen on top: dark between the dots, clear inside them
    ctx.drawImage(dots, 0, 0);
  }

  // A sheet the size of the screen, dark everywhere except a round hole for every dot.
  const dots = document.createElement("canvas");
  function buildDots() {
    dots.width = canvas.width; dots.height = canvas.height;
    const g = dots.getContext("2d");
    const cp = cw * DPR;
    g.fillStyle = "rgba(6,8,14,0.8)";
    g.fillRect(0, 0, dots.width, dots.height);
    g.globalCompositeOperation = "destination-out";
    g.beginPath();
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const x = (q + 0.5) * cp, y = (r + 0.5) * cp; g.moveTo(x + cp * 0.4, y); g.arc(x, y, cp * 0.4, 0, TAU); }
    g.fill();
  }

  // Which cells are open sky and which are open water, so each gets its own kind of character
  // (and the stars only come out where the sky shows through the leaves).
  let kind = new Uint8Array(0);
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
    g.fillRect(S.tx - S.tw * 0.4, 0, S.tw * 0.95, S.yB + H * 0.08);
    const d = g.getImageData(0, 0, cols, rows).data;
    kind = new Uint8Array(cols * rows);
    for (let i = 0; i < cols * rows; i++) kind[i] = d[i * 4] > 128 ? 1 : d[i * 4 + 1] > 128 ? 2 : d[i * 4 + 2] > 128 ? 3 : 0;
  }

  /* ── frame ────────────────────────────────────────────────────────── */

  let last = performance.now();
  function frame(t) {
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    stepClock(t, dt);
    L = lightAt(hour);
    stepSwing(t, dt);
    for (let k = ripples.length - 1; k >= 0; k--) { ripples[k].age += dt; if (ripples[k].age > 3.2) ripples.splice(k, 1); }
    paintScene(t);
    stampThings(t, dt);
    present();
    requestAnimationFrame(frame);
  }

  /* ── the panel: same clock, scrubber and seasons as Koi Valley, The Pond and The Forest ─ */

  const timeEl = document.getElementById("sw-time"), phaseEl = document.getElementById("sw-phase"), slider = document.getElementById("sw-hour");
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
  const panel = document.querySelector(".sw-panel"), toggle = document.getElementById("sw-toggle"), seasonNow = document.getElementById("sw-season");
  const seasonChips = [...document.querySelectorAll("[data-season]")];
  function syncSeason() {
    for (const b of seasonChips) b.setAttribute("aria-pressed", b.dataset.season === season ? "true" : "false");
    document.documentElement.dataset.season = season;
    if (seasonNow) seasonNow.textContent = season[0].toUpperCase() + season.slice(1);
  }
  // On phones the panel folds into a pill showing the time and season, like Koi Valley's clock.
  if (panel && toggle) toggle.addEventListener("click", () => {
    if (innerWidth > 600) return;
    const open = !panel.classList.contains("open");
    panel.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open));
  });
  for (const b of seasonChips) b.addEventListener("click", () => { season = b.dataset.season; syncSeason(); placeFall(); buildKinds(); });
  syncSeason();

  /* ── setup ────────────────────────────────────────────────────────── */

  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    // square cells, one dot each: about two hundred dots across a phone
    LU = clamp(Math.round(Math.min(W, H * 1.4) / 170), 4, 8);
    cw = ch = LU / 2;
    cols = Math.ceil(W / cw);
    rows = Math.ceil(H / ch);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    paint.width = tile.width = cols;
    paint.height = tile.height = rows;
    tileImg = tc.createImageData(cols, rows);
    stG = new Array(cols * rows); stC = new Array(cols * rows); stA = new Float32Array(cols * rows);
    layout();
    buildDots();
    buildKinds();
    placeFall();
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
    if (nearSeat(x, y)) {
      canvas.setPointerCapture(e.pointerId);
      swing.grab = { id: e.pointerId, a: swing.a, t: performance.now() };
      return;
    }
    if (y > S.yH && y < S.yB) {
      ripples.push({ x, y, r0: LU, age: 0 });
      for (let k = 0; k < 10; k++) sparkles.push({ x: x + (Math.random() - 0.5) * W * 0.08, y: clamp(y + (Math.random() - 0.5) * H * 0.04, S.yH + ch, S.yB - ch), age: 0, life: 0.6 + Math.random() * 1.2 });
      return;
    }
    // anywhere else gives the swing a push away from the tap
    swing.w += (x < pivotX() ? 1 : -1) * 0.45;
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!swing.grab || e.pointerId !== swing.grab.id) return;
    const a = clamp(Math.atan2(e.clientX - pivotX(), Math.max(10, e.clientY - pivotY())), -0.8, 0.8);
    const now = performance.now(), dts = Math.max(0.008, (now - swing.grab.t) / 1000);
    swing.w = mix(swing.w, (a - swing.a) / dts, 0.5);
    swing.a = a; swing.grab.t = now;
  });
  const release = (e) => { if (swing.grab && e.pointerId === swing.grab.id) { swing.grab = null; swing.w = clamp(swing.w, -2.5, 2.5); } };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);

  // Let the mono font arrive before the page starts (the status line uses it).
  const start = () => requestAnimationFrame(frame);
  if (document.fonts && document.fonts.load) document.fonts.load('600 14px "IBM Plex Mono"').then(start, start);
  else start();
})();
