/* The Mind: a massive tree made only of thin lines, thousands of nerve fibres that run from the roots up the trunk and out to
   the tips of the crown, with a few signals on their way up and one small person looking up at it. */
(function () {
  "use strict";

  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const add = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  function rng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  // Smooth 1D value noise for bends and wander.
  function noise1(x, seed) {
    const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
    const h = (n) => { const v = Math.sin((n + seed * 131.7) * 127.1) * 43758.5453; return v - Math.floor(v); };
    return mix(h(i), h(i + 1), u) * 2 - 1;
  }

  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.getElementById("mind");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  // Without WebGL 2 the page keeps the still picture that the stylesheet puts behind the canvas.
  if (!gl) { canvas.style.display = "none"; return; }

  let W = 0, H = 0, DPR = 1;

  /* ── layout: the tree stands on the right and reaches over to the person on the left ─ */

  // World units: the person stands at y = `ground` and the picture plane z = 0 is always `top - bottom` tall. There is no
  // ground: the tree floats, its trunk runs from `foot`, near the bottom edge, up to `crown`, and the roots go on below.
  let V = null;
  function layout() {
    const aspect = W / H, tall = smooth(1.25, 0.6, aspect);
    const height = mix(13.4, 14.4, tall), bottom = mix(-3.7, -4.1, tall), half = (height * aspect) / 2;
    return {
      half, bottom, top: bottom + height, tall,
      trunk: half * mix(0.44, 0.36, tall), foot: mix(-0.1, -0.35, tall), crown: mix(4.85, 4.7, tall),
      hue: [0.085 * mix(1, 2.3, tall), 0.06 * mix(1, 1.5, tall)],  // how fast the colours turn across and up; a phone shows a narrower tree
      person: -half * mix(0.7, 0.64, tall),
      size: 0.95, ground: bottom + 0.205 * height,
      lines: Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), Math.round(mix(9000, 4600, smooth(1100, 420, W)))),
      links: 0,
      points: W < 700 ? 76 : 100,                   // points along each line
    };
  }

  /* ── growing the tree ─────────────────────────────────────────────── */

  // The branching is never drawn. It is worked out the way nerve cells wire themselves: points scattered through the
  // crown join one at a time to whichever part of the tree costs the least new fibre without making the way back to
  // the root too long. The lines then follow those routes in bundles, and the bundles are what the eye reads as a tree.
  let lines;

  function growTree() {
    const R = rng(20261229), { trunk: tx, foot, crown, half, tall, top } = V;
    const N = V.lines, M = V.points;
    V.links = Math.round(N * 0.06);
    const axis = (y) => [tx + 0.3 * Math.sin(y * 0.95 + 0.2) - 0.07 * y, foot + y, 0.12 * Math.sin(y * 0.9)];
    let nodes = [];
    const node = (p, from) => { const n = { p, from, kids: 0, load: 0, way: from ? from.way + dist(p, from.p) : 0 }; if (from) from.kids++; nodes.push(n); return n; };
    // Joins the points on, nearest first. Long steps arch up a little.
    const join = (spots, open) => {
      spots.sort((a, b) => a[1] - b[1]);
      for (const [p] of spots) {
        let best = null, bc = 1e9;
        for (const q of nodes) {
          if (!open(q)) continue;
          const d = dist(p, q.p);
          if (d > bc) continue;
          // turning back toward the trunk is dear, so routes keep running outward
          const c = d + 0.4 * q.way + (q.p[1] > p[1] + 0.9 ? 0.4 : 0);
          if (c < bc) { bc = c; best = q; }
        }
        // long steps get points of their own, so later branches can leave from the middle
        const d = dist(p, best.p), k = Math.floor(d / 0.42);
        let at = best;
        for (let i = 1; i <= k; i++) { const t = i / (k + 1); at = node([mix(best.p[0], p[0], t), mix(best.p[1], p[1], t) + 0.03 * d * Math.sin(t * Math.PI), mix(best.p[2], p[2], t)], at); }
        node(p, at);
      }
    };
    // Shares the lines out over the ends, and counts how many run through every point.
    const deal = () => {
      const ends = nodes.filter((n) => !n.kids), pick = [];
      for (let i = 0; i < N; i++) { const l = ends[i % ends.length]; pick.push(l); for (let n = l; n; n = n.from) n.load++; }
      return pick;
    };
    const wayTo = (end) => { const way = []; for (let n = end; n; n = n.from) way.push(n); return way.reverse(); };

    /* the roots: a bonsai's, a handful of strong ones that arch out from the trunk and close over a rock that isn't there */
    const room = Math.min(1, (tx - V.person) / 5.2), ends = [];
    const grow = (from, dir, reach, drop, start, forks) => {
      // out over the shoulder of the rock, then down its side, never quite straight
      const steps = 18, seed = R() * 99, p0 = from.p, at0 = [Math.sin(start * 1.5), Math.pow(start, 1.45)];
      let n = from;
      for (let k = 1; k <= steps; k++) {
        const t = mix(start, 1, k / steps), out = (Math.sin(t * 1.5) - at0[0]) * reach, down = (Math.pow(t, 1.45) - at0[1]) * drop, loose = smooth(0, 0.35, k / steps), bend = loose * 0.42 * noise1(t * 5, seed);
        n = node([p0[0] + dir[0] * out - dir[1] * bend + loose * 0.16 * noise1(t * 6, seed + 21), p0[1] - down + loose * 0.24 * noise1(t * 5.5, seed + 7), p0[2] + dir[1] * out + dir[0] * bend], n);
        if (forks > 0 && k === [0, 9, 5][forks]) {
          const a = (R() < 0.5 ? -1 : 1) * (0.55 + 0.5 * R());
          grow(n, [dir[0] * Math.cos(a) - dir[1] * Math.sin(a), dir[0] * Math.sin(a) + dir[1] * Math.cos(a)], reach * (0.7 + 0.3 * R()), drop * (0.75 + 0.35 * R()), t, forks - 1);
          forks--;
        }
      }
      ends.push(n);
    };
    const hub = node(axis(0), null);
    for (const [a, reach, drop] of [[3.05, 3.3, 1.35], [2.5, 2.3, 1.95], [1.9, 1.2, 1.7], [1.1, 1.5, 2.1], [0.5, 2.7, 1.8], [0.0, 3.5, 1.15], [-2.5, 2.4, 1.0]]) {
      grow(hub, [Math.cos(a), Math.sin(a)], reach * room, drop * mix(1, 1.17, tall), 0, tall > 0.5 ? 1 : 2);
    }
    // Lines set off all along a root, not only from its end, so it thins toward the tip.
    const rootPick = [];
    for (let i = 0; i < N; i++) {
      const way = wayTo(ends[i % ends.length]), n = way[Math.max(2, Math.ceil((way.length - 1) * (0.12 + 0.88 * Math.pow(R(), 0.8))))];
      rootPick.push(n); for (let q = n; q; q = q.from) q.load++;
    }
    const roots = new Set(nodes);
    // so that lines keep to their own side: the roots in order from left to right, to be dealt out loosely in that order
    rootPick.sort((a, b) => a.p[0] - b.p[0]);

    /* the trunk, then the crown */
    nodes = [];
    let n0 = null;
    const split = crown - foot - 0.25;
    for (let y = 0; y <= split + 2.42; y += 0.26) n0 = node(axis(y), n0);
    const stem = new Set(nodes);

    /* scatter the crown: a broad dome, reaching out to the left, hollow underneath, broken into clumps */
    const base = crown, peak = top + 0.8, left = tx + half * mix(1.03, 1.25, tall), right = half * mix(1.15, 1.5, tall) - tx;
    const clump = (p) => noise1(p[0] * 0.95 + 3.1 * noise1(p[1] * 0.7, 3), 11) * 0.5 + noise1(p[1] * 1.3 + 2.0 * noise1(p[0] * 0.6 + p[2], 5), 23) * 0.5;
    const spots = [];
    const want = tall > 0.5 ? 800 : 2100;
    for (let tries = 0; spots.length < want && tries < 60000; tries++) {
      const u = R() * 2 - 1, v = R(), w = R() * 2 - 1, r2 = u * u + v * v + w * w;
      if (r2 > 1 || r2 < 0.12) continue;
      // toward the person the crown runs out thinner, like the tip of a leaf held up over them
      const s = Math.max(0, -u), slim = mix(1, 0.7, smooth(0.1, 0.95, s));
      if (R() < 0.2 * smooth(0.3, 1, s)) continue;
      const droop = (u < 0 ? 0.8 : 1.15) * u * u;
      const p = [tx + u * (u < 0 ? left : right), base + v * slim * (peak - base) - droop * (1 - v) + 0.5 * s, w * 3 * slim];
      if (clump(p) < -0.16 + 0.1 * r2) continue;
      spots.push([p, Math.hypot(p[0] - tx, p[1] - crown - 0.55, p[2])]);
    }
    join(spots, (q) => q.p[1] > foot + split || !stem.has(q));
    const pick = deal();
    const order = Array.from({ length: N }, (_, i) => [pick[i].p[0] + (R() - 0.5) * 9, i]).sort((a, b) => a[0] - b[0]), rootOf = [];
    order.forEach(([, i], k) => { rootOf[i] = rootPick[k]; });
    const wide = 0.4 / Math.sqrt(N);

    /* each line: up its root, through the trunk, then its own way through the crown */
    lines = new Float32Array(N * M * 4);
    const links = V.links;
    for (let i = 0; i < N; i++) {
      let pts = [];
      if (i < links) {
        // a few run from one part of the crown to another, like the wiring between regions
        const from = pick[(R() * N) | 0], a = from.p; let b = null;
        for (let q = 0; q < 80; q++) { const c = pick[(R() * N) | 0].p, d = dist(a, c); if (d > 0.8 && d < 2.6) { b = c; break; } }
        if (!b) b = from.from.from.p;
        const sag = (R() - 0.35) * 0.9, zz = (R() - 0.5) * 1.6;
        for (let k = 0; k <= 12; k++) { const t = k / 12, s = Math.sin(t * Math.PI); pts.push([mix(a[0], b[0], t) + 0.14 * noise1(t * 4, i), mix(a[1], b[1], t) + s * sag + 0.12 * noise1(t * 4, i + 500), mix(a[2], b[2], t) + s * zz]); }
      } else {
        const way = wayTo(pick[i]), root = wayTo(rootOf[i]).slice(1).reverse();
        // where in the bundle this line sits: mostly near the skin, turning slowly as it climbs
        const a0 = R() * TAU, rho = Math.pow(R(), 0.42), lift = (R() * 2 - 1) * 0.8, turn = 0.5 + (R() - 0.5) * 1.5;
        const at = (n) => {
          const y = n.p[1] - foot, inTrunk = stem.has(n) && y < split, a = a0 + turn * clamp(y, -2, 5) * 0.5;
          const r = rho * (wide * Math.sqrt(n.load) * (inTrunk ? 1 + 0.55 * Math.exp(-y / 0.5) + 0.6 * Math.exp(-y / 1.9) : 1) + 0.03 + (roots.has(n) ? 0.03 : 0.15) * smooth(160, 4, n.load));
          return [n.p[0] + Math.cos(a) * r, n.p[1] + (inTrunk ? 0 : lift * r), n.p[2] + Math.sin(a) * r];
        };
        // a root ends in a loose thread that sinks and fades
        const tip = at(root[0]), before = at(root[Math.min(3, root.length - 1)]), out = norm(add(tip, before, -1)), fall = rootOf[i].kids ? 0.1 : 0.15 + 0.5 * R() * R(), sx = R() - 0.5, sz = R() - 0.5;
        for (let k = 4; k > 0; k--) { const t = k / 4; pts.push([tip[0] + (out[0] * 0.5 + sx * t) * fall * t, tip[1] + (out[1] * 0.5 - 0.7 * t) * fall * t, tip[2] + (out[2] * 0.5 + sz * t) * fall * t]); }
        for (const n of root) pts.push(at(n));
        for (const n of way) pts.push(at(n));
        // the last stretch lets go of the bundle and finds its own end
        const q = pts[pts.length - 1], d = norm(add(q, pts[pts.length - 4], -1)), s = [R() - 0.5, R() - 0.42, R() - 0.5], l = 0.25 + 0.75 * R() * R();
        for (let k = 1; k <= 4; k++) { const t = k / 4; pts.push([0, 1, 2].map((c) => q[c] + (d[c] * 0.55 + s[c] * 0.9 * t) * l * t)); }
      }
      relax(pts, i < links ? 1 : 7);
      const p = resample(pts, M);
      for (let k = 0; k < M; k++) lines.set(p[k], (i * M + k) * 4);
    }
  }
  function relax(pts, times) {
    for (let q = 0; q < times; q++) for (let k = 1; k < pts.length - 1; k++) for (let c = 0; c < 3; c++) pts[k][c] = pts[k][c] * 0.5 + (pts[k - 1][c] + pts[k + 1][c]) * 0.25;
  }
  // The same curve with n points at even steps, rounded between the ones it had.
  function resample(pts, n) {
    const at = [0];
    for (let k = 1; k < pts.length; k++) at.push(at[k - 1] + dist(pts[k], pts[k - 1]));
    const total = at[at.length - 1], out = [];
    let k = 0;
    for (let i = 0; i < n; i++) {
      const d = (i / (n - 1)) * total;
      while (k < pts.length - 2 && at[k + 1] < d) k++;
      const t = clamp((d - at[k]) / (at[k + 1] - at[k] || 1), 0, 1), a = pts[Math.max(0, k - 1)], b = pts[k], c = pts[k + 1], e = pts[Math.min(pts.length - 1, k + 2)];
      out.push([0, 1, 2].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - e[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + e[q]) * t * t * t)));
    }
    return out;
  }

  /* ── the person, drawn from the side with the head tipped back ─────── */

  // Painted in two halves side by side: on the left what the clothes, skin and hair look like, on the right how much
  // of the tree's light lands on them. Each part is rounded by lighting the side that faces the tree, up and to the right.
  const FIG_W = 512, FIG_H = 1100;
  function drawPerson() {
    const make = (w) => { const cv = document.createElement("canvas"); cv.width = w; cv.height = FIG_H; return [cv, cv.getContext("2d")]; };
    const [cv, c] = make(FIG_W * 2), [lit, l] = make(FIG_W), [tmp, t] = make(FIG_W);
    let turn = null;
    const pose = (g) => { g.setTransform(1, 0, 0, 1, 0, 0); if (turn) { g.translate(turn[0], turn[1]); g.rotate(turn[2]); g.scale(turn[3], turn[3]); } };
    const part = (d, base, glow, depth, soft) => { // soft: a plainer outline for the light to fall across
      const path = new Path2D(d), inner = soft ? new Path2D(soft) : path;
      pose(c); c.fillStyle = base; c.fill(path);
      pose(l); l.globalCompositeOperation = "destination-out"; l.fillStyle = "#000"; l.fill(path);
      for (let k = 1; k <= 24; k++) {
        t.globalCompositeOperation = "source-over"; t.setTransform(1, 0, 0, 1, 0, 0); t.clearRect(0, 0, FIG_W, FIG_H);
        pose(t); t.fillStyle = "#fff"; t.fill(path);
        const s = depth * Math.pow(k / 24, 1.5);
        t.globalCompositeOperation = "destination-out"; t.setTransform(1, 0, 0, 1, 0, 0); t.translate(-s, s * 0.62);
        if (turn) { t.translate(turn[0], turn[1]); t.rotate(turn[2]); t.scale(turn[3], turn[3]); }
        t.fill(inner);
        l.setTransform(1, 0, 0, 1, 0, 0); l.globalCompositeOperation = "lighter"; l.globalAlpha = glow / 24 * (1.75 - k / 24); l.drawImage(tmp, 0, 0); l.globalAlpha = 1;
      }
    };
    const line = (d, colour, width) => { pose(c); c.strokeStyle = colour; c.lineWidth = width; c.lineCap = c.lineJoin = "round"; c.stroke(new Path2D(d)); };
    const SHOE = "#b9b4ad", PANTS = "#23242c", HOODIE = "#7a4c2e", DARK = "#5c371f", SKIN = "#e0ac86", HAIR = "#17141a";

    /* far leg and shoe, then the near ones */
    part("M262 1022 C262 1012 270 1006 280 1006 L300 1010 C318 1024 340 1030 350 1042 C354 1050 352 1058 344 1059 L272 1059 C264 1057 261 1048 262 1022 Z", SHOE, 0.7, 14);
    part("M226 560 C236 640 262 720 268 800 C270 880 264 960 262 1024 C274 1032 294 1030 304 1022 C312 940 324 860 320 790 C318 700 316 620 306 552 Z", "#1a1b22", 0.75, 26);
    part("M172 1026 C172 1014 180 1010 192 1010 L214 1014 C232 1028 252 1032 262 1044 C266 1052 264 1061 256 1062 L182 1062 C174 1060 171 1052 172 1026 Z", SHOE, 0.8, 16);
    part("M178 540 C176 620 186 710 190 800 C190 890 178 960 174 1026 C186 1036 210 1036 220 1028 C234 950 252 880 254 806 C260 730 288 650 300 552 Z", PANTS, 0.9, 34);
    line("M196 800 C212 806 232 804 246 796 M184 1006 C196 1014 212 1012 222 1004 M200 560 C214 584 236 590 262 578", "#15161c", 4);

    /* neck, then the hoodie: an easy fit, with the hood resting behind the neck */
    part("M206 130 C204 170 200 196 194 214 L258 226 C250 208 247 190 250 172 C251 162 256 152 262 140 Z", SKIN, 0.45, 14);
    part("M196 200 C168 212 152 244 148 290 C144 350 152 430 158 500 C160 530 162 552 168 566 C206 582 270 580 310 566 C318 540 318 510 318 480 C320 420 326 350 316 290 C308 244 288 216 262 206 C240 216 214 214 196 200 Z", HOODIE, 0.95, 42);
    part("M166 548 C206 566 272 564 314 548 L311 574 C270 590 206 590 168 574 Z", DARK, 0.8, 16);
    part("M210 190 C184 182 158 192 150 214 C146 236 162 250 186 250 C220 250 252 240 272 224 C274 214 268 206 258 202 C242 208 224 204 210 190 Z", "#875636", 0.95, 18);
    line("M262 226 C264 250 262 268 266 288 M250 230 C250 250 246 262 248 276", "#c9a98d", 3.2);
    /* near arm, hand in the pocket */
    part("M186 250 C164 264 158 306 160 350 C162 394 166 426 180 452 C196 474 226 484 256 486 C268 484 270 462 258 454 C240 446 226 436 220 418 C214 384 224 346 226 306 C226 270 210 246 186 250 Z", "#80502f", 1.0, 28);
    line("M226 300 C224 346 214 384 220 418 C226 436 240 446 258 454", "#4a2a17", 4);
    line("M176 420 C190 426 204 424 216 414 M170 392 C184 400 200 398 212 388", "#5c371f", 3.5);
    line("M262 440 C282 452 296 476 300 504", "#4a2a17", 4);

    /* the head, tipped back to look up at the crown */
    turn = [232, 112, -0.3, 1.0];
    part("M20 -52 C36 -50 44 -38 45 -22 C45.5 -16 43 -11 43 -7 C45 0 49 6 52.5 11.5 C54 15 51.5 18 47 19 C46 22 47.5 24 48 26.5 C48.4 28.6 47 30 45.4 30.6 C47 32 47.2 34.4 45.8 36.4 C43.4 38.6 43 41 44.4 45 C45.4 52 42 58 35 59 C24 60 8 52 -8 38 C-16 36 -28 34 -36 28 L-36 -30 Z", SKIN, 0.85, 30,
      "M20 -52 C36 -50 44 -38 45 -22 C45.5 -8 45 4 45 16 C45 30 45 40 44 46 C43 54 40 58 35 59 C24 60 8 52 -8 38 C-16 36 -28 34 -36 28 L-36 -30 Z");
    /* brow, eye, the corner of the mouth, the wing of the nose, the line of the jaw */
    line("M23 -16 C29 -21 37 -21 43 -18", "#1d1517", 4.2);
    line("M27 -3 C31 -8 38 -8 42 -5", "#1d1517", 3);
    line("M36 -4 L36.5 -2.5", "#1d1517", 4.6);
    line("M28 0 C32 2 37 2 40 0", "#b98464", 1.6);
    line("M44.5 30.6 C41 31.4 38 31 35 29.4", "#a05c48", 2.2);
    line("M43 17.5 C40.5 17.5 39.6 15 41.2 12.4", "#b57c5e", 2);
    line("M2 45 C-6 39 -11 33 -13 26", "#c08a68", 2.6);
    /* hair: clean at the sides, full on top and swept off the forehead */
    part("M-11 24 C-9 14 -6 6 -5 -4 C-3 -16 4 -24 16 -28 C6 -46 -22 -54 -42 -38 C-58 -24 -60 4 -52 26 C-50 31 -45 35 -38 36 C-28 36 -17 33 -11 24 Z", "#211c24", 0.5, 14);
    part("M46 -16 C41 -20 38 -25 37 -31 C36 -24 33 -20 28 -17 C28 -23 26 -28 23 -31 C20 -25 13 -21 5 -20 C7 -24 7 -27 6 -30 C-2 -20 -16 -12 -30 -12 C-40 -12 -50 -14 -58 -8 C-66 -20 -68 -38 -60 -50 C-60 -64 -46 -76 -32 -76 C-22 -86 -2 -88 10 -80 C22 -84 38 -78 44 -68 C55 -64 60 -50 56 -38 C54 -29 50 -23 46 -16 Z", HAIR, 0.85, 18);
    line("M42 -24 C48 -38 46 -52 34 -62 M34 -34 C36 -48 28 -60 14 -66 M22 -34 C22 -48 10 -60 -8 -64 M4 -30 C2 -44 -12 -54 -30 -54 M-14 -18 C-20 -32 -34 -42 -50 -38 M-32 -16 C-38 -24 -46 -28 -56 -24", "#413843", 2.4);
    /* ear */
    part("M-14 0 C-22 -4 -28 2 -26 12 C-25 22 -18 28 -13 24 C-9 18 -9 6 -14 0 Z", "#cf9873", 0.9, 9);
    line("M-16 5 C-21 5 -21 12 -17 17", "#9b6448", 2);

    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#000"; c.fillRect(FIG_W, 0, FIG_W, FIG_H); c.drawImage(lit, FIG_W, 0);
    return cv;
  }

  /* ── drawing ──────────────────────────────────────────────────────── */

  const DASHES = 14;  // fast signals that can be on their way at once

  // Every point of every line lives in one texture, a line to a row; the shaders look positions up from it, so
  // all the movement happens on the graphics card.
  const GLSL_LINES = `
    precision highp float; precision highp sampler2D;
    uniform sampler2D uLines; uniform ivec2 uSize;
    uniform mat4 uProj; uniform vec3 uEye; uniform float uTime; uniform vec2 uHue; uniform vec4 uDash[${DASHES}]; uniform int uLinks;
    vec4 place(vec3 p) { return uProj * vec4(p - uEye, 1.0); }
    vec4 at(int line, int k) { return texelFetch(uLines, ivec2(clamp(k, 0, uSize.x - 1), line), 0); }
    float hash(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
    // red, amber, green, cyan, blue, violet and round again
    vec3 wheel(float h) {
      h = fract(h) * 6.0;
      vec3 c0 = vec3(1.0, 0.07, 0.20), c1 = vec3(1.0, 0.42, 0.05), c2 = vec3(0.10, 0.95, 0.34), c3 = vec3(0.04, 0.76, 1.0), c4 = vec3(0.16, 0.24, 1.0), c5 = vec3(0.86, 0.12, 1.0);
      float f = smoothstep(0.0, 1.0, fract(h));
      return h < 1.0 ? mix(c0, c1, f) : h < 2.0 ? mix(c1, c2, f) : h < 3.0 ? mix(c2, c3, f) : h < 4.0 ? mix(c3, c4, f) : h < 5.0 ? mix(c4, c5, f) : mix(c5, c0, f);
    }
    // A line keeps one colour from root to tip, set by where in the crown it ends, so the trunk carries them all.
    vec3 colour(int line) {
      vec3 e = at(line, uSize.x - 1).xyz; float r = hash(float(line));
      return wheel(e.x * uHue.x - e.y * uHue.y + 0.10 * sin(e.y * 0.9 + e.z) + (r - 0.5) * 0.16 - uTime * 0.012);
    }
    // A few lines carry a slow signal: how far it has got, 0 at the root, 1 at the tip, a little past 1 once it has let go.
    float signal(int line) { float r = hash(float(line) + 0.37); return fract(uTime * (0.016 + 0.03 * hash(float(line) + 0.71)) + r) * 1.25; }
    bool fires(int line) { return line >= uLinks && hash(float(line) + 0.13) < 0.07; }
    float depth(float z) { return mix(0.3, 1.0, smoothstep(-2.6, 1.4, z)); }`;

  // One strip per line, all exactly as wide as each other on screen.
  const LINE_VS = `#version 300 es
    ${GLSL_LINES}
    uniform vec2 uView; uniform float uWidth;
    out vec3 vC; out float vV;
    void main() {
      int line = gl_InstanceID, k = gl_VertexID >> 1; float side = float(gl_VertexID & 1) * 2.0 - 1.0;
      vec4 here = at(line, k); vec3 p = here.xyz, a = at(line, k - 1).xyz, b = at(line, k + 1).xyz;
      float s = float(k) / float(uSize.x - 1);
      vec4 c = place(p), ca = place(a), cb = place(b);
      vec2 d = (cb.xy / cb.w - ca.xy / ca.w) * uView; d /= max(length(d), 1e-4);
      c.xy += vec2(-d.y, d.x) * side * uWidth / uView * c.w;
      gl_Position = c; vV = side;
      // most lines are quiet and some carry more, so single threads stand out of the bundle
      float r = hash(float(line) + 0.53), quiet = 0.24 + 1.1 * r * r * r;
      float light = quiet * 0.9;
      if (fires(line)) { float h = signal(line) - s; light += h > 0.0 ? 1.5 * exp(-h * 26.0) : 1.5 * exp(h * 400.0); }
      float root = smoothstep(0.0, 0.16, s);  // the roots fade away toward their ends
      vC = colour(line) * light * depth(p.z) * mix(0.05, 1.0, root);
    }`;
  const LINE_FS = `#version 300 es
    precision highp float; in vec3 vC; in float vV; out vec4 o;
    // a bright thread down the middle with a dark edge either side; the edge hides what is behind, so lines that
    // lie thick together still read as separate lines, near ones over far ones
    void main() { float a = smoothstep(0.92, 0.18, abs(vV)); o = vec4(vC * a, 1.0); }`;

  // Points of light: 0 tips of the lines, 1 slow signals, 2 motes in the air, 3 dashes, each a string of 80 that dwindles behind the first.
  const DOT_VS = `#version 300 es
    ${GLSL_LINES}
    uniform int uKind; uniform float uScale; uniform vec3 uRoom;
    out vec3 vC;
    void main() {
      int i = gl_VertexID; float r = hash(float(i) + 0.9), size = 1.0, light = 1.0; vec3 p, c;
      if (uKind == 0) {
        vec4 e = at(i, uSize.x - 1); p = e.xyz; c = colour(i);
        light = (0.25 + 0.55 * r * r) * (0.8 + 0.2 * sin(uTime * (0.4 + r) + r * 40.0)); size = 1.9 + 1.3 * r;
      } else if (uKind != 2) {
        bool dash = uKind == 3; vec4 q = dash ? uDash[i / 80] : vec4(0.0); float back = float(i % 80) / 80.0; if (dash) i = int(q.x);
        float h = dash ? q.y - back * 0.2 : signal(i), f = min(h, 1.0) * float(uSize.x - 1); int k = int(f);
        p = mix(at(i, k).xyz, at(i, k + 1).xyz, fract(f)); c = colour(i);
        float gone = max(0.0, h - 1.0) * 4.0;
        // past the tip it drifts off as a loose spark
        p += gone * vec3(0.5 * sin(r * 40.0) , 0.35 + 0.5 * r, 0.4 * cos(r * 40.0));
        light = dash || fires(i) ? (dash ? 0.9 * pow(1.0 - back, 2.2) : 1.5) * max(0.0, 1.0 - gone) * smoothstep(0.0, 0.04, h) * (dash ? step(q.z, h) * step(0.0, q.x) : 1.0) : 0.0; size = (dash ? 3.6 - 2.0 * back : 3.1) - gone;
      } else {
        float a = uTime * (0.03 + 0.05 * r) + r * 90.0; vec3 q = vec3(hash(float(i) + 0.21), hash(float(i) + 0.47), hash(float(i) + 0.83));
        p = vec3((q.x * 2.0 - 1.0) * uRoom.x * 1.1, mix(uRoom.z, uRoom.y, q.y), q.z * 5.0 - 2.5) + 0.35 * vec3(cos(a), sin(a * 0.8), sin(a));
        c = wheel(p.x * uHue.x - p.y * uHue.y - uTime * 0.012); light = 0.35 * (0.5 + 0.5 * sin(uTime * (0.3 + 0.5 * r) + r * 60.0)); size = 1.7 + r;
      }
      vC = c * light * depth(p.z);
      p += normalize(uEye - p) * 0.12;  // just in front of the line it sits on
      gl_Position = place(p); gl_PointSize = size * uScale * 2.0;
      if (light <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }`;
  const DOT_FS = `#version 300 es
    precision highp float; in vec3 vC; out vec4 o;
    void main() { float d = length(gl_PointCoord - 0.5) * 2.0, g = max(0.0, 1.0 - d); o = vec4(vC * g * g * 1.2 + (vC + 0.35 * dot(vC, vec3(0.4))) * smoothstep(0.55, 0.2, d) * 0.8, 0.0); }`;

  const PERSON_VS = `#version 300 es
    precision highp float; uniform vec4 uAt; uniform mat4 uProj; uniform vec3 uEye; uniform float uMirror; out vec2 vUv;
    void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vUv = vec2(q.x, 1.0 - q.y);
      vec3 p = vec3(uAt.x + (q.x - 0.47) * uAt.w * ${(FIG_W / FIG_H).toFixed(4)}, uAt.y + (q.y - 0.036) * uAt.w * (uMirror > 0.5 ? -1.0 : 1.0), uAt.z); gl_Position = uProj * vec4(p - uEye, 1.0); }`;
  const PERSON_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform vec3 uGlow; uniform float uMirror; out vec4 o;
    void main() {
      vec4 t = texture(uTex, vec2(vUv.x * 0.5, vUv.y)); float lit = texture(uTex, vec2(0.5 + vUv.x * 0.5, vUv.y)).r;
      vec3 skin = pow(t.rgb / max(t.a, 0.01), vec3(1.8)), light = mix(uGlow, vec3(1.0), 0.6);
      vec3 col = skin * (0.16 + 2.1 * lit * light) + uGlow * lit * lit * 0.3;
      if (uMirror > 0.5) col *= 0.6 * smoothstep(0.2, 1.0, vUv.y);
      o = vec4(col * t.a, t.a);
    }`;

  const FULL_VS = `#version 300 es
    out vec2 vUv; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vUv = q * 2.0; gl_Position = vec4(q * 4.0 - 1.0, 0.0, 1.0); }`;
  const BLUR_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut; out vec4 o;
    vec3 tap(vec2 d) { vec3 c = texture(uTex, vUv + d * uStep).rgb; return uCut > 0.0 ? c * smoothstep(uCut * 0.4, uCut * 1.6, max(c.r, max(c.g, c.b))) : c; }
    void main() { o = vec4(tap(vec2(0.0)) * 0.227 + (tap(vec2(1.385)) + tap(vec2(-1.385))) * 0.316 + (tap(vec2(3.231)) + tap(vec2(-3.231))) * 0.0703, 1.0); }`;
  const FINAL_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex, uNear, uFar; uniform vec4 uFloor, uRoom; uniform float uTime; out vec4 o;
    // The dark mirror the person stands on. The crown is far too high to show in it, so its picture is squeezed into the
    // strip below their feet, smeared downward as on wet ground, and gone before it gets to the roots.
    vec3 floorLight() {
      vec2 w = uRoom.xy + vUv * uRoom.zw;                       // where this spot is, in world units
      float down = uFloor.x - w.y, side = smoothstep(uFloor.w, uFloor.z, w.x + 0.25 * down);
      // nothing is lit where the person or a root is in the way
      float near = smoothstep(0.0, 0.6, down) * side * side * (1.0 - clamp(texture(uTex, vUv).a, 0.0, 1.0));
      if (near <= 0.0) return vec3(0.0);
      float ripple = sin(down * 34.0 + 2.0 * sin(w.x * 1.7) + uTime * 0.5) * 0.6 + sin(down * 61.0 - w.x * 2.3 - uTime * 0.35) * 0.4;
      vec3 c = vec3(0.0);
      for (int i = 0; i < 7; i++) {
        float k = float(i) / 6.0;
        vec2 q = vec2(w.x + ripple * 0.05 * (0.4 + down), uFloor.x + uFloor.y + (down + (k - 0.5) * 0.12) * 3.3);
        q = (q - uRoom.xy) / uRoom.zw;
        c += texture(uTex, q).rgb * 0.5 + texture(uNear, q).rgb * 0.9 + texture(uFar, q).rgb * 0.7;
      }
      return c / 7.0 * near * (0.75 + 0.25 * ripple);
    }
    void main() {
      vec3 c = texture(uTex, vUv).rgb + texture(uNear, vUv).rgb * 0.75 + texture(uFar, vUv).rgb * 0.45 + floorLight() * 0.9;
      // where many lines meet the light turns hot, toward a pale tint of its colour
      float m = max(c.r, max(c.g, c.b)); c = mix(c, vec3(m), smoothstep(1.0, 6.0, m) * 0.5);
      c = 1.0 - exp(-c * 1.5); c = pow(c, vec3(1.0 / 1.65));
      c = max(vec3(0.0), mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 1.15));
      float d = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      o = vec4(c + (d - 0.5) / 255.0, 1.0);
    }`;

  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    }
    gl.linkProgram(p);
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  }

  let G = null;
  function setupGL() {
    // Half-float colour keeps the lights from clipping; without it plain colour still works.
    const hdr = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    G = { hdr, line: program(LINE_VS, LINE_FS), dot: program(DOT_VS, DOT_FS), person: program(PERSON_VS, PERSON_FS), blur: program(FULL_VS, BLUR_FS), final: program(FULL_VS, FINAL_FS) };
    G.empty = gl.createVertexArray();
    G.lines = gl.createTexture(); G.targets = null;
    G.me = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.me);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, drawPerson());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  function table(tex, w, h, data) {
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, w, h, 0, gl.RGBA, gl.FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  }
  function uploadTree() {
    table(G.lines, V.points, V.lines, lines);
  }

  function makeTargets() {
    const w = canvas.width, h = canvas.height;
    if (G.targets) { gl.deleteRenderbuffer(G.depth); for (const t of G.targets) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); } }
    const target = (tw, th) => {
      const tex = gl.createTexture(), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, G.hdr ? gl.RGBA16F : gl.RGBA8, tw, th, 0, gl.RGBA, G.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w: tw, h: th };
    };
    const s = (k) => target(Math.max(1, Math.round(W / k)), Math.max(1, Math.round(H / k)));
    G.targets = [target(w, h), s(1), s(2), s(2), s(4), s(4), s(8), s(8)];
    G.depth = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, G.depth); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.targets[0].fb); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, G.depth);
  }

  /* ── frame ────────────────────────────────────────────────────────── */

  const D = 12;
  const proj = new Float32Array(16), eye = [0, 1.7, D];
  // The eye never moves, so the tree holds as still as a painting and only the lights travel.
  function aim() {
    const n = 1, f = 60, k = n / D, l = (-V.half - eye[0]) * k, r = (V.half - eye[0]) * k, b = (V.bottom - eye[1]) * k, t = (V.top - eye[1]) * k;
    proj.set([2 * n / (r - l), 0, 0, 0, 0, 2 * n / (t - b), 0, 0, (r + l) / (r - l), (t + b) / (t - b), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]);
  }

  // Now and then a single signal dashes the whole way from the end of a root to a tip in about a second and a half.
  // A click sends a few more from that spot to the very end. Each is a line, how far along it is, and where it set off.
  const dashes = new Float32Array(DASHES * 4).fill(-1);
  let wait = 2, turn = 0;
  function send(line, from) { dashes.set([line, from, from, 0], turn * 4); turn = (turn + 1) % DASHES; }
  function sendAny() {
    const drawn = Math.floor(V.lines * share);
    // of a handful of lines take the one that runs nearest the front, so it isn't lost behind the others
    let best = 0, near = -1e9;
    for (let q = 0; q < 40; q++) {
      const i = V.links + Math.floor(Math.random() * (drawn - V.links));
      let z = 0; for (let j = 0.25; j < 1; j += 0.15) z += lines[(i * V.points + Math.floor(j * V.points)) * 4 + 2];
      if (z > near) { near = z; best = i; }
    }
    send(best, 0);
  }
  function sendFrom(x, y) {
    const drawn = Math.floor(V.lines * share), M = V.points, wx = (x / W) * 2 * V.half - V.half, wy = V.top - (y / H) * (V.top - V.bottom), found = [];
    for (let i = V.links; i < drawn; i++) {
      let best = 1e9, k = 0;
      for (let j = 0; j < M - 1; j += 2) {
        const o = (i * M + j) * 4, f = D / (D - lines[o + 2]);  // where the point shows on the picture plane
        const d = Math.hypot(eye[0] + (lines[o] - eye[0]) * f - wx, eye[1] + (lines[o + 1] - eye[1]) * f - wy);
        if (d < best) { best = d; k = j; }
      }
      // of the lines close by, those with the longest way still to go
      found.push([Math.max(0.12, best) + 0.25 * (k / M), i, k / (M - 1)]);
    }
    found.sort((a, b) => a[0] - b[0]);
    // four of them, not all from the same bundle
    for (let q = 0; q < 4 && found.length; q++) { const [, line, from] = found[Math.min(found.length - 1, q * 9)]; send(line, from); }
  }
  function step(dt) {
    for (let k = 0; k < dashes.length; k += 4) {
      if (dashes[k] < 0) continue;
      dashes[k + 1] += dt * mix(0.35, 0.95, smooth(0, 0.4, dashes[k + 1] - dashes[k + 2]));
      if (dashes[k + 1] > 1.5) dashes[k] = -1;
    }
    if ((wait -= dt) < 0) { sendAny(); wait = 3 + Math.random() * 5; }
  }

  // the light on the person takes the colour of the crown above, worked out here as in the shader's wheel
  const WHEEL = [[1, 0.07, 0.2], [1, 0.42, 0.05], [0.1, 0.95, 0.34], [0.04, 0.76, 1], [0.16, 0.24, 1], [0.86, 0.12, 1]];
  function wheel(h) { h = (h - Math.floor(h)) * 6; const i = Math.floor(h) % 6, f = smooth(0, 1, h - Math.floor(h)); return [0, 1, 2].map((c) => mix(WHEEL[i][c], WHEEL[(i + 1) % 6][c], f)); }

  function bind({ p, u }, time, mirror) {
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform3fv(u.uEye, eye); if (u.uMirror) gl.uniform1f(u.uMirror, mirror);
    if (u.uTime) gl.uniform1f(u.uTime, time);
    if (u.uHue) gl.uniform2fv(u.uHue, V.hue);
    if (u.uDash) gl.uniform4fv(u.uDash, dashes);
    if (u.uLinks) gl.uniform1i(u.uLinks, V.links);
    if (u.uSize) gl.uniform2i(u.uSize, V.points, V.lines);
    if (u.uLines) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.lines); gl.uniform1i(u.uLines, 0); }
    return u;
  }
  function draw(time) {
    const T = G.targets;
    aim();
    gl.bindFramebuffer(gl.FRAMEBUFFER, T[0].fb); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(G.empty); gl.enable(gl.DEPTH_TEST);
    let u = bind(G.line, time);
    gl.disable(gl.BLEND);
    gl.uniform2f(u.uView, canvas.width / 2, canvas.height / 2); gl.uniform1f(u.uWidth, (W < 700 ? 0.8 : 1.05) * DPR);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, V.points * 2, Math.round(V.lines * share));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    u = bind(G.dot, time);
    gl.uniform1f(u.uScale, DPR); gl.uniform3f(u.uRoom, V.half, V.top, V.bottom);
    [V.lines * share, V.lines * share, W < 700 ? 70 : 170, DASHES * 80].forEach((n, kind) => {
      if (kind === 3) gl.disable(gl.DEPTH_TEST);  // a dash shows through the lines in front of it
      gl.uniform1i(u.uKind, kind); gl.drawArrays(gl.POINTS, 0, Math.round(n));
    });
    gl.enable(gl.DEPTH_TEST);
    // the person, with a faint reflection to stand on
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    for (const mirror of [1, 0]) {
      u = bind(G.person, time, mirror);
      gl.uniform4f(u.uAt, V.person, V.ground, 0.6, V.size * 1.06); gl.uniform3fv(u.uGlow, wheel(V.person * V.hue[0] - 5 * V.hue[1] - time * 0.012));
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.me); gl.uniform1i(u.uTex, 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    // a small soft glow and a wider faint one
    u = G.blur.u; gl.useProgram(G.blur.p); gl.uniform1i(u.uTex, 0); gl.activeTexture(gl.TEXTURE0);
    const pass = (from, to, x, y, cut) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from.tex);
      gl.uniform2f(u.uStep, x / to.w, y / to.h); gl.uniform1f(u.uCut, cut); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const [full, one, a, b, a4, b4, a8, b8] = T;
    pass(full, one, 0.5, 0.5, 0.3); pass(one, a, 0.6, 0, 0); pass(a, b, 0, 1, 0); pass(b, a, 1, 0, 0); pass(a, b, 0, 1, 0);
    pass(b, a4, 0.6, 0, 0); pass(a4, b4, 0, 1, 0); pass(b4, a8, 0.6, 0, 0); pass(a8, b8, 0, 1, 0); pass(b8, a8, 1.8, 0, 0); pass(a8, b8, 0, 1.8, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(G.final.p);
    [[full, "uTex"], [b, "uNear"], [b8, "uFar"]].forEach(([t, name], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(G.final.u[name], i); });
    u = G.final.u;
    gl.uniform4f(u.uRoom, -V.half, V.bottom, 2 * V.half, V.top - V.bottom); gl.uniform1f(u.uTime, time);
    // height of its far edge, how much empty dark the picture skips, and where along x it starts and finishes fading out
    const edge = V.person + (V.trunk - V.person) * 0.5;
    const far = V.ground + 0.5;
    gl.uniform4f(u.uFloor, far, V.crown - 1.9 - far, V.person - 0.35 * (edge - V.person), edge);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let last = 0, time = parseFloat(params.get("t")) || 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (gl.isContextLost()) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016) * (reduced.matches ? 0.25 : 1);
    if (last) watchSpeed(now - last);
    last = now; time += dt;
    step(dt);
    draw(time);
  }

  // If the device can't keep up, draw a little less sharply, then with fewer lines, rather than stutter.
  let slow = 0, share = 1;
  function watchSpeed(ms) {
    if (ms > 200) return;  // the tab was away
    slow = ms > 24 ? slow + 1 : Math.max(0, slow - 2);
    if (slow <= 45) return;
    slow = 0;
    if (DPR > 1) { DPR = Math.max(1, DPR * 0.8); fit(); makeTargets(); } else share = Math.max(0.4, share * 0.8);
  }
  function fit() { canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); }
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    fit();
    V = layout();
    growTree(); uploadTree(); makeTargets();
  }
  setupGL(); resize();
  let rt = 0;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => { setupGL(); resize(); });

  canvas.addEventListener("pointerdown", (e) => sendFrom(e.clientX, e.clientY));

  requestAnimationFrame(frame);
})();
