/* The Mind: a massive tree made only of thin lines, thousands of nerve fibres that run from the roots up the trunk and out to
   the tips of a few signals on their way up, a light letting go now and then, jellyfish in the dark, the Milky Way far behind it all, and one small person looking up at it. */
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
  // Without WebGL 2 the page is a still picture of the tree, with no clock to turn.
  if (!gl) { document.documentElement.classList.add("still"); return; }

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
      // the Milky Way: where its heart is, its slope, and how large it is drawn. It rises from beside the person and passes
      // behind the trunk, a little above midway between the floor and the crown
      band: [half * mix(-0.15, -0.3, tall), mix(2.45, 2.5, tall), mix(0.27, 0.62, tall)], sky: mix(1, 0.66, tall),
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
        // A few run from one part of the crown to another, like the wiring between regions. They go across, the way the
        // branches do: one that ran up, or into the picture, would stand out as a hoop or a post.
        const from = pick[(R() * N) | 0], a = from.p; let b = null;
        for (let q = 0; q < 300 && !b; q++) { const c = pick[(R() * N) | 0].p, x = Math.abs(a[0] - c[0]); if (x > 0.9 && x < 2.6 && Math.abs(a[1] - c[1]) < 0.5 * x && Math.abs(a[2] - c[2]) < 0.6 * x) b = c; }
        if (!b) b = from.from.from.p;
        const across = Math.min(1, Math.abs(a[0] - b[0]) / 2), sag = (R() - 0.35) * 0.7 * across, zz = (R() - 0.5) * 0.8 * across;
        for (let k = 0; k <= 12; k++) { const t = k / 12, s = Math.sin(t * Math.PI); pts.push([mix(a[0], b[0], t), mix(a[1], b[1], t) + s * (sag + 0.12 * noise1(t * 2.5, i + 500)), mix(a[2], b[2], t) + s * zz]); }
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
      relax(pts, i < links ? 3 : 7);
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

  // How many lights can be falling at once, jellyfish swimming, lines in each jellyfish, points along each of those, and how finely
  // its bell is cut, round and down.
  const FALLS = 6, JELLIES = 4, JELLY_LINES = 69, JELLY_POINTS = 64, SKIN_ROUND = 64, SKIN_DOWN = 24;

  // Six colours and round again; which six depends on the hour (see hues).
  const GLSL_WHEEL = `uniform vec3 uWheel[6];
    vec3 wheel(float h) { h = fract(h) * 6.0; int i = int(h) % 6; return mix(uWheel[i], uWheel[(i + 1) % 6], smoothstep(0.0, 1.0, h - floor(h))); }`;

  // Every point of every line lives in one texture, a line to a row; the shaders look positions up from it, so
  // all the movement happens on the graphics card.
  const GLSL_LINES = `
    precision highp float; precision highp sampler2D;
    uniform sampler2D uLines; uniform ivec2 uSize;
    uniform mat4 uProj; uniform vec3 uEye; uniform float uTime; uniform vec2 uHue; uniform vec4 uDash[${DASHES}]; uniform int uLinks;
    vec4 place(vec3 p) { return uProj * vec4(p - uEye, 1.0); }
    vec4 at(int line, int k) { return texelFetch(uLines, ivec2(clamp(k, 0, uSize.x - 1), line), 0); }
    float hash(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
    ${GLSL_WHEEL}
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
    out vec3 vC; out float vV, vA;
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
      vC = colour(line) * light * depth(p.z) * mix(0.05, 1.0, root); vA = root;
    }`;
  const LINE_FS = `#version 300 es
    precision highp float; in vec3 vC; in float vV, vA; out vec4 o;
    // a bright thread down the middle with a dark edge either side; the edge hides what is behind, so lines that
    // lie thick together still read as separate lines, near ones over far ones
    void main() { float a = smoothstep(0.92, 0.18, abs(vV)); o = vec4(vC * a, vA); }`;

  // Jellyfish. The bell is a thin glassy skin: clear in the middle, bright where it curves away, ribbed toward a scalloped
  // rim, with a smaller bell and its four petals glowing inside. Everything that trails from it is the same thin line as
  // the tree. The bell closes quickly and opens slowly, and the threads follow late.
  const GLSL_JELLY = `
    uniform vec4 uJelly[${JELLIES}], uSwim[${JELLIES}]; // where and how large; stroke, light, colour, lean
    float stroke(float h) { h = fract(h); return smoothstep(0.0, 0.3, h) * (1.0 - smoothstep(0.3, 1.0, h)); }
    // a: round the bell, s: 0 at the crown to 1 at the rim, h: how far through its stroke
    vec3 bell(float a, float s, float h) {
      float c = stroke(h - 0.1 * s), s2 = s * s, lap = s2 * s2 * s2 * (0.5 + 0.5 * cos(a * 16.0));
      float r = pow(sin(min(s * 1.68 + 0.02, 1.7)), 0.86) * (1.0 - 0.27 * c * s2) + 0.03 * lap;
      return vec3(cos(a) * r, (0.9 + 0.16 * c) * cos(s * 1.52) - 0.16 * s2 * s2 - 0.07 * lap, sin(a) * r);
    }
    vec3 lean(int j, vec3 p) {
      float x = 0.36, z = uSwim[j].w;
      p.yz = mat2(cos(x), sin(x), -sin(x), cos(x)) * p.yz; p.xy = mat2(cos(z), sin(z), -sin(z), cos(z)) * p.xy;
      return p;
    }`;
  const JELLY_VS = `#version 300 es
    ${GLSL_LINES} ${GLSL_JELLY}
    uniform vec2 uView; uniform float uWidth;
    out vec3 vC; out float vV;
    vec3 body(int j, int l, float s, float r, float h) {
      float t = uTime + float(j) * 2.3; // each in its own time, or all their threads would trail to the same side at once
      if (l == 0) return bell(s * ${TAU}, 1.0, h);
      if (l < 37) {
        float a = (float(l) - 1.0 + 0.8 * r) / 36.0 * ${TAU}, sway = s * (0.1 + 0.42 * s); vec3 p = bell(a, 1.0, h);
        p.xz *= mix(1.0, 0.55, s); p.y -= (1.6 + 3.4 * r * r) * s * (1.0 - 0.08 * stroke(h - 0.5 * s));
        return p + sway * vec3(sin(s * 4.2 - t * 0.7 + a * 0.6 + r * 2.0), 0.0, cos(s * 3.4 - t * 0.6 + r * 5.0));
      }
      // four ruffled arms, each a ribbon of eight threads that ripple one after the other
      int n = l - 37; float a = float(n / 8) * 1.5708 + 0.5 + s * 1.6, i = (float(n % 8) - 3.5) / 3.5, span = 2.5 + 0.7 * sin(float(n / 8) * 2.3);
      float wide = (0.05 + 0.13 * sin(min(s * 3.6, 1.5708))) * (1.0 - 0.75 * s), frill = sin(s * 24.0 - t * 0.9 + float(n / 8) * 1.7 + abs(i) * 1.2);
      vec3 out1 = vec3(cos(a), 0.0, sin(a)), side = vec3(-sin(a), 0.0, cos(a));
      vec3 p = out1 * (0.15 + 0.1 * s + 0.09 * frill * abs(i) * (1.0 - 0.6 * s)) + side * wide * i * (1.0 + 0.25 * frill);
      p.y = 0.42 - span * s - 0.04 * frill * abs(i);
      return p + 0.34 * s * s * vec3(sin(s * 3.0 - t * 0.6), 0.0, cos(s * 2.6 - t * 0.5));
    }
    vec3 swim(int j, int l, float s, float r) { return uJelly[j].xyz + lean(j, body(j, l, s, r, uSwim[j].x)) * uJelly[j].w; }
    void main() {
      int j = gl_InstanceID / ${JELLY_LINES}, l = gl_InstanceID % ${JELLY_LINES}, k = gl_VertexID >> 1; float side = float(gl_VertexID & 1) * 2.0 - 1.0, e = 1.0 / ${(JELLY_POINTS - 1).toFixed(1)};
      float s = min(float(k) * e, 1.0), r = hash(float(gl_InstanceID) + 0.31); vec3 p = swim(j, l, s, r);
      vec4 c = place(p), ca = place(swim(j, l, s - e, r)), cb = place(swim(j, l, s + e, r));
      vec2 d = (cb.xy / cb.w - ca.xy / ca.w) * uView; d /= max(length(d), 1e-4);
      c.xy += vec2(-d.y, d.x) * side * uWidth / uView * c.w;
      gl_Position = c; vV = side;
      // near threads stand out and the ones on the far side sink back
      float front = smoothstep(-0.9, 0.9, (p.z - uJelly[j].z) / uJelly[j].w);
      float light = l == 0 ? 0.5 * mix(0.25, 1.0, front) : l < 37 ? 0.75 * pow(1.0 - s, 1.25) * mix(0.16, 1.0, front * front) : 0.34 * (1.0 - s) * mix(0.45, 1.0, front) * smoothstep(0.0, 0.12, s);
      vC = wheel(uSwim[j].z + (l < 37 ? 0.16 * s : 0.13 + 0.1 * s) + 0.05 * r) * light * uSwim[j].y;
    }`;
  const JELLY_FS = `#version 300 es
    precision highp float; in vec3 vC; in float vV; out vec4 o;
    void main() { o = vec4(vC * smoothstep(0.92, 0.18, abs(vV)), 0.0); }`;
  // The skin: two bells to each jellyfish, the outer one and the one inside it, as strips from crown to rim.
  const SKIN_VS = `#version 300 es
    ${GLSL_LINES} ${GLSL_JELLY}
    out vec3 vN, vP; out vec2 vAt; flat out vec3 vC, vC2; flat out float vIn, vThick;
    void main() {
      int j = gl_InstanceID / ${SKIN_ROUND * 2}, q = gl_InstanceID % ${SKIN_ROUND * 2}; bool inner = q < ${SKIN_ROUND};
      float a = float(q % ${SKIN_ROUND} + (gl_VertexID & 1)) / ${SKIN_ROUND.toFixed(1)} * ${TAU}, s = float(gl_VertexID >> 1) / ${SKIN_DOWN.toFixed(1)}, h = uSwim[j].x - (inner ? 0.05 : 0.0), top = inner ? 0.86 : 1.0;
      vec3 size = inner ? vec3(0.7, 0.62, 0.7) : vec3(1.0), p = bell(a, s * top, h) * size, u = bell(a + 0.02, max(s, 0.03) * top, h) * size - bell(a - 0.02, max(s, 0.03) * top, h) * size, v = bell(a, (max(s, 0.03) + 0.02) * top, h) * size - bell(a, (max(s, 0.03) - 0.02) * top, h) * size;
      vN = lean(j, cross(u, v)) * -1.0; vP = uJelly[j].xyz + lean(j, p) * uJelly[j].w; vAt = vec2(a, s); vIn = inner ? 1.0 : 0.0; vThick = 0.42 * min(uSwim[j].y * 2.0, 1.0);
      vC = wheel(uSwim[j].z + (inner ? 0.07 : 0.0)) * uSwim[j].y; vC2 = wheel(uSwim[j].z + 0.17) * uSwim[j].y;
      gl_Position = place(vP);
    }`;
  const SKIN_FS = `#version 300 es
    precision highp float; in vec3 vN, vP; in vec2 vAt; flat in vec3 vC, vC2; flat in float vIn, vThick; uniform vec3 uEye; out vec4 o;
    void main() {
      vec3 n = vN / max(length(vN), 1e-6), v = normalize(uEye - vP); float f = dot(n, v), s = vAt.y, a = vAt.x, near = f > 0.0 ? 1.0 : 0.4, edge = pow(max(1.0 - abs(f), 0.0), 2.6) * smoothstep(0.0, 0.24, abs(f));
      vec3 c;
      if (vIn > 0.5) {
        // the petals: four horseshoes round the crown of the inner bell
        float q = mod(a, 1.5708) - 0.7854, d = length(vec2(q * (0.3 + s) * 1.05, (s - 0.5) * 1.25)), open = smoothstep(-0.35, 0.1, 0.62 - s);
        float off = (d - 0.24) / 0.055, petal = exp(-off * off) * open + 0.22 * smoothstep(0.24, 0.1, d);
        c = vC * (0.05 + 0.34 * edge) + vC2 * petal * 0.85;
        c *= smoothstep(1.0, 0.8, s);
      } else {
        // ribs that gather toward the rim, finer between the strong ones, and a paler band where the skin thickens
        float rib = pow(max(0.5 + 0.5 * cos(a * 32.0), 0.0), 14.0) * 0.6 + pow(max(0.5 - 0.5 * cos(a * 16.0), 0.0), 30.0), down = smoothstep(0.3, 1.0, s);
        c = vC * (0.035 + 0.62 * edge + 0.3 * rib * down * down + 0.22 * smoothstep(0.86, 1.0, s));
        // the crown of the tree shining on wet skin
        vec3 l = normalize(vec3(0.5, 0.75, 0.55)); float shine = f > 0.0 ? pow(max(dot(n, normalize(l + v)), 0.0), 46.0) : 0.0;
        c += (vC * 0.5 + vec3(0.35) * max(vC.r, max(vC.g, vC.b))) * shine * 0.9;
      }
      o = vec4(max(c * near, 0.0), vThick);  // it is thick enough to hide the stars behind it
    }`;

  // Points of light: 0 tips of the lines, 1 slow signals, 2 motes in the air, 3 dashes, each a string of 80 that dwindles behind
  // the first, 4 lights that have let go of a tip, each a string of 20,
  // 5 a shooting star, far behind the tree, a string of 90.
  const DOT_VS = `#version 300 es
    ${GLSL_LINES}
    uniform int uKind; uniform float uScale; uniform vec3 uRoom; uniform vec4 uFrom[${FALLS}], uTo[${FALLS}], uShoot; uniform float uShot;
    out vec3 vC;
    void main() {
      int i = gl_VertexID; float r = hash(float(i) + 0.9), size = 1.0, light = 1.0; vec3 p, c;
      if (uKind == 0) {
        vec4 e = at(i, uSize.x - 1); p = e.xyz; c = colour(i);
        light = (0.25 + 0.55 * r * r) * (0.8 + 0.2 * sin(uTime * (0.4 + r) + r * 40.0)); size = 1.9 + 1.3 * r;
      } else if (uKind == 4) {
        // it sinks the way a leaf does, sliding from side to side, and slows where it slides
        vec4 a = uFrom[i / 20], b = uTo[i / 20]; float back = float(i % 20) / 20.0, s = a.w - back * 0.024, q = clamp(s, 0.0, 1.0), wave = q * b.w * 0.75 + a.x * 5.0;
        p = mix(a.xyz, b.xyz, q); float loose = smoothstep(0.0, 0.12, q) * smoothstep(1.0, 0.8, q);
        p.x += loose * 0.42 * sin(wave); p.z += loose * 0.25 * cos(wave * 0.7); p.y += loose * 0.16 * cos(wave * 2.0);
        c = wheel(a.x * uHue.x - a.y * uHue.y - uTime * 0.012);
        light = a.w < 0.0 || s < 0.0 || s > 1.0 ? 0.0 : (i % 20 == 0 ? 1.3 : 0.34 * pow(1.0 - back, 1.6)) * smoothstep(0.0, 0.03, a.w) * (0.85 + 0.15 * sin(uTime * 3.0 + a.x)); size = 3.7 - 2.2 * back;
        vC = c * light; gl_Position = place(p); gl_PointSize = size * uScale * 2.0; if (light <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
      } else if (uKind == 5) {
        float back = float(i) / 90.0, s = uShot - back * 0.4; light = s < 0.0 || s > 1.0 ? 0.0 : (i == 0 ? 0.8 : 0.3 * (1.0 - back) * (1.0 - back)) * smoothstep(0.0, 0.2, uShot) * smoothstep(1.4, 0.7, uShot);
        vC = vec3(0.75, 0.86, 1.0) * light; gl_Position = place(uEye + (vec3(uShoot.xy + uShoot.zw * s, 0.0) - uEye) * 1.5); gl_PointSize = (2.6 - 1.6 * back) * uScale * 2.0; if (light <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
        return;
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
      if (vUv.x > 0.97) discard;  // the light's half of the picture starts right after
      vec4 t = texture(uTex, vec2(vUv.x * 0.5, vUv.y)); float lit = texture(uTex, vec2(0.5 + vUv.x * 0.5, vUv.y)).r;
      vec3 skin = pow(t.rgb / max(t.a, 0.01), vec3(1.8)), light = mix(uGlow, vec3(1.0), 0.6);
      vec3 col = skin * (0.16 + 2.1 * lit * light) + uGlow * lit * lit * 0.3;
      if (uMirror > 0.5) col *= 0.6 * smoothstep(0.2, 1.0, vUv.y);
      o = vec4(col * t.a, t.a);
    }`;

  // The Milky Way, painted once for each size of window into a picture of its own. Its four channels are kinds of light, not
  // colours: the haze of far stars, the warm heart, the glowing gas, and the stars themselves. The hour gives each its colour
  // when the picture is laid behind the tree. Kept as square roots, so that the faintest light still has steps enough.
  // uBand: where the heart of the band is and the way it runs; uSize: how large the whole of it is drawn.
  const GLSL_BAND = `
    uniform vec4 uBand, uRoom; uniform float uSize;
    vec2 hash2(vec2 p) { vec3 q = fract(p.xyx * vec3(0.1031, 0.1030, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
    float noise(vec2 p) {
      vec2 i = floor(p), f = p - i; f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
      return mix(mix(hash2(i).x, hash2(i + vec2(1.0, 0.0)).x, f.x), mix(hash2(i + vec2(0.0, 1.0)).x, hash2(i + 1.0).x, f.x), f.y);
    }
    float cloud(vec2 p, int n) { float v = 0.0, a = 0.5, t = 0.0; for (int i = 0; i < n; i++) { v += a * noise(p); t += a; a *= 0.55; p = mat2(1.62, 1.18, -1.18, 1.62) * p + 17.3; } return v / t; }
    vec2 spot(vec2 uv) { return (uRoom.xy + uv * uRoom.zw - uBand.xy) / uSize; }
    // along the band from its heart, and across it, in widths of the band; it wavers a little
    vec2 along(vec2 w) { float x = dot(w, uBand.zw), y = dot(w, vec2(-uBand.w, uBand.z)); return vec2(x, (y + 0.7 * (noise(vec2(x * 0.28 + 5.0, 2.0)) - 0.5)) / (1.5 + 0.65 * exp(-x * x * 0.09))); }
    // the dark dust in front of it: a torn rift down the middle, drawn out along the band, with fingers reaching off it
    float dust(vec2 w, vec2 b) {
      vec2 q = vec2(b.x * 0.5, b.y * 1.15); q += 0.55 * (vec2(cloud(q * 1.3 + 3.0, 5), cloud(q * 1.3 + 41.0, 5)) - 0.5);
      float y = b.y - 0.1 + 0.5 * (noise(vec2(b.x * 0.45, 11.0)) - 0.5), rift = exp(-y * y * 13.0);
      return smoothstep(0.54 - 0.28 * rift, 0.8 - 0.2 * rift, cloud(q * 2.6 + 9.0, 7)) * exp(-b.y * b.y * 0.8);
    }
    // how thick the far stars are
    float crowd(vec2 w, vec2 b, float d) {
      float y2 = b.y * b.y, far = b.x * b.x, billow = cloud(vec2(b.x * 0.75, b.y * 1.5) + 1.2 * cloud(w * 0.6 + 8.0, 4) + 20.0, 6);
      return (0.8 * exp(-y2 * 3.0) + 0.2 * exp(-y2 * 0.9)) * (0.3 + 0.7 * exp(-far * 0.03)) * (0.08 + 1.5 * smoothstep(0.32, 0.72, billow)) * (1.0 - 0.95 * d);
    }`;
  const SKY_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform float uScale; out vec4 o; ${GLSL_BAND}
    void main() {
      vec2 w = spot(vUv), b = along(w); float y2 = b.y * b.y, far = b.x * b.x, d = dust(w, b), fine = cloud(w * 3.4 + 60.0, 6);
      fine = smoothstep(0.15, 0.85, fine);
      float heart = (0.75 * exp(-far * 0.16 - y2 * 6.0) + 0.6 * exp(-far * 0.5 - y2 * 9.0)) * (0.35 + 1.2 * fine) * (1.0 - 0.93 * d), all = crowd(w, b, d);
      float haze = all * (0.35 + fine) * (1.0 - 0.4 * min(heart, 1.0));
      // stars too many to tell apart, a grain in the light
      float grain = hash2(gl_FragCoord.xy + 500.0).x; grain *= grain; grain *= grain; grain *= grain; grain *= grain * grain * (0.9 * min(all, 1.0) + 0.5 * heart) * clamp(uScale * 0.5, 0.45, 1.0);
      float gas = smoothstep(0.6, 0.85, cloud(w * 1.5 + 0.8 * fine + 90.0, 6)) * exp(-y2 * 2.2) * (1.0 - 0.6 * d);
      vec3 c = sqrt(max(vec3(haze, heart, gas), 0.0)) + (hash2(gl_FragCoord.xy).x - 0.5) / 255.0;
      o = vec4(c, sqrt(max(grain, 0.0)));
    }`;
  // The stars, thickest along the band and thinned where the dust is. A few are bright enough to have a little halo.
  const STAR_VS = `#version 300 es
    precision highp float; uniform float uScale; out float vL; flat out float vHalo; ${GLSL_BAND}
    void main() {
      float i = float(gl_VertexID); vec2 a = hash2(vec2(i, 7.0)), c = hash2(vec2(i, 31.0)), e = hash2(vec2(i, 77.0)), w = spot(a);
      bool band = e.y < 0.9;
      if (band) { float x = (a.x - 0.5) * 40.0, y = (a.y + c.y + e.x - 1.5) * 3.0; w = uBand.zw * x + vec2(-uBand.w, uBand.z) * y; }
      vec2 b = along(w); float d = dust(w, b), m = c.x * c.x; m *= m; m *= m; m *= m; vHalo = step(0.985, c.x);
      vL = band ? (0.05 + 0.8 * min(crowd(w, b, d) + 0.5 * exp(-b.x * b.x * 0.13 - b.y * b.y * 5.0) * (1.0 - d), 1.0)) * (0.25 + 0.75 * e.x * e.x) + 0.6 * m : (0.1 + 0.25 * e.x * e.x + 0.75 * m) * (1.0 - 0.8 * d);
      gl_Position = vec4((w * uSize + uBand.xy - uRoom.xy) / uRoom.zw * 2.0 - 1.0, 0.0, 1.0); gl_PointSize = max(1.0, uScale * (0.8 + 0.4 * e.x + 1.1 * m + 5.0 * vHalo * m));
    }`;
  const STAR_FS = `#version 300 es
    precision highp float; in float vL; flat in float vHalo; out vec4 o;
    void main() { float d = length(gl_PointCoord - 0.5) * 2.0, g = max(0.0, 1.0 - d); o = vec4(0.0, 0.0, 0.0, vL * (vHalo > 0.5 ? smoothstep(0.42, 0.12, d) + 0.3 * g * g : smoothstep(1.0, 0.3, d))); }`;

  const FULL_VS = `#version 300 es
    out vec2 vUv; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vUv = q * 2.0; gl_Position = vec4(q * 4.0 - 1.0, 0.0, 1.0); }`;
  const BLUR_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut; out vec4 o;
    // held within bounds, so that one bad pixel can't spread into a black square
    vec3 tap(vec2 d) { vec3 c = min(max(texture(uTex, vUv + d * uStep).rgb, 0.0), 64.0); return uCut > 0.0 ? c * smoothstep(uCut * 0.4, uCut * 1.6, max(c.r, max(c.g, c.b))) : c; }
    void main() { o = vec4(tap(vec2(0.0)) * 0.227 + (tap(vec2(1.385)) + tap(vec2(-1.385))) * 0.316 + (tap(vec2(3.231)) + tap(vec2(-3.231))) * 0.0703, 1.0); }`;
  const FINAL_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex, uNear, uFar, uSkyTex; uniform vec3 uSkyLight[4]; uniform vec4 uFloor, uRoom, uRing[${FALLS}]; uniform float uTime, uSoft; out vec4 o;
    ${GLSL_WHEEL}
    // The dark mirror the person stands on. The crown is far too high to show in it, so its picture is squeezed into the
    // strip below their feet, smeared downward as on wet ground, and gone before it gets to the roots.
    vec3 floorLight() {
      vec2 w = uRoom.xy + vUv * uRoom.zw;                       // where this spot is, in world units
      float down = uFloor.x - w.y, side = smoothstep(uFloor.w, uFloor.z, w.x + 0.25 * down);
      // nothing is lit where the person or a root is in the way
      float bare = side * (1.0 - clamp(texture(uTex, vUv).a, 0.0, 1.0)), near = smoothstep(0.0, 0.6, down) * side * bare;
      if (near <= 0.0) return vec3(0.0);
      // a light that lands sends out rings, seen from low down, that carry its colour and shake the picture
      vec3 rings = vec3(0.0); float shake = 0.0;
      for (int i = 0; i < ${FALLS}; i++) {
        vec4 r = uRing[i]; if (r.z < 0.0) continue;
        float d = length(vec2(w.x - r.x, (w.y - r.y) * 3.4)), out1 = 0.62 * pow(r.z, 0.8), wide = 0.05 + 0.03 * r.z, fade = exp(-r.z * 0.75) * smoothstep(5.0, 3.5, r.z);
        float a = (d - out1) / wide, b = (d - out1 * 0.62) / wide, e = (d - out1 * 0.3) / wide, wave = exp(-a * a) + 0.6 * exp(-b * b) + 0.35 * exp(-e * e);
        rings += wheel(r.w) * fade * (wave * 0.75 + 0.8 * exp(-d * d * 9.0 - r.z * 2.5) + 0.12 * smoothstep(out1, 0.0, d)); shake += wave * fade;
      }
      rings *= smoothstep(0.0, 0.25, down) * bare;
      float ripple = sin(down * 34.0 + 2.0 * sin(w.x * 1.7) + uTime * 0.5) * 0.6 + sin(down * 61.0 - w.x * 2.3 - uTime * 0.35) * 0.4;
      vec3 c = vec3(0.0);
      for (int i = 0; i < 7; i++) {
        float k = float(i) / 6.0;
        vec2 q = vec2(w.x + ripple * 0.05 * (0.4 + down) + shake * 0.12, uFloor.x + uFloor.y + (down + (k - 0.5) * 0.12) * 3.3);
        q = (q - uRoom.xy) / uRoom.zw;
        c += texture(uTex, q).rgb * 0.5 + texture(uNear, q).rgb * 0.9 + texture(uFar, q).rgb * 0.7;
      }
      return c / 7.0 * near * (0.75 + 0.25 * ripple + 0.5 * shake) + rings;
    }
    // The sky is behind everything, and gives way to the floor where there is one.
    vec3 sky(float hidden) {
      vec2 w = uRoom.xy + vUv * uRoom.zw; float down = uFloor.x - w.y;
      vec4 s = texture(uSkyTex, vUv); s *= s; s.a *= 1.0 + 0.35 * sin(w.x * 23.0 + uTime * 0.7) * sin(w.y * 19.0 - uTime * 0.5);  // the faintest twinkle
      vec3 c = uSkyLight[0] * s.r + uSkyLight[1] * s.g + uSkyLight[2] * s.b + mix(vec3(0.72, 0.84, 1.0), vec3(1.0, 0.86, 0.7), 0.5 + 0.5 * sin(w.x * 7.0) * sin(w.y * 9.0)) * uSkyLight[3] * s.a;
      return c * (1.0 - hidden) * (1.0 - smoothstep(uFloor.w, uFloor.z, w.x + 0.25 * down) * smoothstep(-0.5, 0.15, down));
    }
    void main() {
      vec4 near = texture(uTex, vUv);
      vec3 c = min(max(near.rgb, 0.0), 64.0) + sky(clamp(near.a, 0.0, 1.0)) + texture(uNear, vUv).rgb * 0.75 + texture(uFar, vUv).rgb * 0.45 + floorLight() * 0.9;
      // where many lines meet the light turns hot, toward a pale tint of its colour
      float m = max(c.r, max(c.g, c.b)); c = mix(c, vec3(m), smoothstep(1.0, 6.0, m) * (0.5 - 0.35 * uSoft));
      // Pastels wash out to white if red, green and blue each brighten on their own, so in the soft hours the light
      // brightens mostly as a whole and keeps its colour.
      c = mix(1.0 - exp(-c * 1.5), c * (1.0 - exp(-m * 1.5)) / max(m, 1e-4), uSoft * 0.7); c = pow(c, vec3(1.0 / 1.65));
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
    G = { hdr, line: program(LINE_VS, LINE_FS), dot: program(DOT_VS, DOT_FS), jelly: program(JELLY_VS, JELLY_FS), skin: program(SKIN_VS, SKIN_FS), person: program(PERSON_VS, PERSON_FS), blur: program(FULL_VS, BLUR_FS), sky: program(FULL_VS, SKY_FS), star: program(STAR_VS, STAR_FS), final: program(FULL_VS, FINAL_FS) };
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
    paintSky(w, h);
  }

  function paintSky(w, h) {
    if (G.sky.tex) { gl.deleteFramebuffer(G.sky.fb); gl.deleteTexture(G.sky.tex); }
    G.sky.tex = gl.createTexture(); G.sky.fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, G.sky.tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.sky.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, G.sky.tex, 0);
    gl.viewport(0, 0, w, h); gl.bindVertexArray(G.empty); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND);
    const [x, y, a] = V.band;
    for (const { p, u } of [G.sky, G.star]) {
      gl.useProgram(p); gl.uniform4f(u.uBand, x, y, Math.cos(a), Math.sin(a)); gl.uniform1f(u.uSize, V.sky); gl.uniform1f(u.uScale, DPR); gl.uniform4f(u.uRoom, -V.half, V.bottom, 2 * V.half, V.top - V.bottom);
    }
    gl.useProgram(G.sky.p); gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.useProgram(G.star.p); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArrays(gl.POINTS, 0, Math.round(Math.min(90000, W * H * 0.06))); gl.disable(gl.BLEND);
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
  // Now and then a tip lets go of its light. Most sink to the floor by the person and ring there, some fall on into the dark.
  // from: where it let go and how far down it is, 0 to 1; to: where it comes down and how long that takes; ring: where, since when, colour.
  const from = new Float32Array(FALLS * 4).fill(-1), to = new Float32Array(FALLS * 4), ring = new Float32Array(FALLS * 4).fill(-1);
  let hold = 3, next = 0;
  function letGo() {
    const edge = V.person + (V.trunk - V.person) * 0.5, lands = Math.random() < 0.75, M = V.points, drawn = Math.floor(V.lines * share);
    // low tips, so that it needn't sink through the whole crown; those that land start out not too far to the side
    let best = null, low = 1e9;
    for (let q = 0; q < 60; q++) {
      const o = ((V.links + Math.floor(Math.random() * (drawn - V.links))) * M + M - 1) * 4, x = lines[o], y = lines[o + 1];
      const off = lands ? Math.max(0, Math.abs(x - mix(V.person, edge, 0.4)) - 0.45 * (edge - V.person)) : Math.max(0, x - V.trunk);
      if (Math.abs(x) < V.half * 0.96 && y + off * 2 < low) { low = y + off * 2; best = [x, y, lines[o + 2]]; }
    }
    if (!best) return;
    const o = next * 4, x = lands ? clamp(best[0] + (Math.random() - 0.5) * 1.6, Math.max(-V.half * 0.92, V.person - 1.6), mix(V.person, edge, 0.6)) : best[0] + Math.random() - 0.5;
    from.set([...best, 0], o);
    to.set([x, lands ? V.ground + mix(-0.75, 0.2, Math.random()) : V.bottom - 0.6, lands ? 0 : best[2], (best[1] - V.ground) * mix(1.7, 2.2, Math.random())], o);
    next = (next + 1) % FALLS;
  }
  function sink(dt) {
    for (let k = 0; k < from.length; k += 4) {
      if (ring[k + 2] >= 0 && (ring[k + 2] += dt) > 5) ring[k + 2] = -1;
      if (from[k + 3] < 0) continue;
      const was = from[k + 3]; from[k + 3] += dt / to[k + 3];
      if (was < 1 && from[k + 3] >= 1 && to[k + 1] > V.bottom) ring.set([to[k], to[k + 1], 0, from[k] * V.hue[0] - from[k + 1] * V.hue[1] - time * 0.012], k);
      if (from[k + 3] > 1.06) from[k + 3] = -1;
    }
    if ((hold -= dt) < 0) { letGo(); hold = 5 + Math.random() * 6; }
  }

  // Two to each side of the trunk, a larger and a smaller one. Each jellyfish climbs slowly out of the dark, behind the
  // tree, on a heading of its own, and is gone before it gets to the crown.
  const jelly = new Float32Array(JELLIES * 4), swim = new Float32Array(JELLIES * 4);
  function drift(time) {
    const narrow = V.tall, gap = V.trunk - V.person;
    [[0.76, 0.52, -2.4, 96, 0.26, 0.5, 0.5], [1.55, 0.44, -3.4, 84, 0.72, 0.12, 0.44], [0.95, 0.3, -4.4, 110, 0.55, 0.86, -0.04], [1.34, 0.32, -4.2, 102, 0.42, 0.3, -0.3]].forEach(([x, size, z, lasts, start, hue, way], j) => {
      const q = time / lasts + start, n = Math.floor(q), p = q - n, own = rng(n * 7 + j + 1), h = time / (4 + size * 1.6) + j * 0.37, f = h - Math.floor(h);
      const at = V.person + gap * (x + (own() - 0.5) * 0.06), y = mix(V.ground + 0.2, V.crown - 0.2, p), lean = way + (own() - 0.5) * 0.16 + 0.06 * Math.sin(time * 0.11 + j * 2);
      // each stroke carries it a little way up, and it sinks back slightly before the next
      jelly.set([at - lean * (p - 0.5) * 4.5 * (1 - 0.6 * narrow) + 0.18 * Math.sin(time * 0.13 + j), y + 0.13 * size * (smooth(0.05, 0.45, f) - f), z, size * mix(1, 0.72, narrow)], j * 4);
      swim.set([h, smooth(0, 0.14, p) * smooth(1, 0.84, p) * [1, 0.8, 0.55, 0.6][j], hue + n * 0.29 - time * 0.004, lean], j * 4);
    });
  }

  // Once in a while a shooting star crosses the dark between the person and the trunk. Where it starts and how it runs, and how far it has got.
  const shoot = new Float32Array(4);
  let shot = -1, rest = 9;
  function streak(dt) {
    if (shot >= 0 && (shot += dt / 0.95) > 1.4) shot = -1;
    if ((rest -= dt) > 0 || reduced.matches) return;
    const side = Math.random() < 0.5 ? -1 : 1, gap = V.trunk - V.person, run = gap * mix(0.45, 0.6, Math.random());
    shoot.set([V.person + gap * 0.5 - side * run * 0.5 + (Math.random() - 0.5) * gap * 0.2, V.crown - mix(1.0, 1.9, Math.random()), side * run, -run * mix(0.25, 0.45, Math.random())]);
    shot = 0; rest = 25 + Math.random() * 30;
  }

  function step(dt) {
    sink(dt); streak(dt);
    for (let k = 0; k < dashes.length; k += 4) {
      if (dashes[k] < 0) continue;
      dashes[k + 1] += dt * mix(0.35, 0.95, smooth(0, 0.4, dashes[k + 1] - dashes[k + 2]));
      if (dashes[k + 1] > 1.5) dashes[k] = -1;
    }
    if ((wait -= dt) < 0) { sendAny(); wait = 3 + Math.random() * 5; }
  }

  // The colours follow the clock: vivid at eight in the morning, paler by the hour until they are pastel at two, vivid
  // again by five, warm around sunset, every colour in the evening, blue and violet in the small hours, soft at dawn.
  // Each row is an hour and the six colours of the wheel then.
  const FULL = [[1, 0.07, 0.2], [1, 0.42, 0.05], [0.1, 0.95, 0.34], [0.04, 0.76, 1], [0.16, 0.24, 1], [0.86, 0.12, 1]];
  const DUSK = [[1, 0.06, 0.22], [1, 0.3, 0.04], [1, 0.6, 0.1], [1, 0.2, 0.3], [0.4, 0.14, 1], [0.95, 0.08, 0.62]];
  const DREAM = [[0.92, 0.08, 0.6], [0.5, 0.1, 1], [0.1, 0.16, 1], [0.03, 0.5, 1], [0.03, 0.82, 0.72], [0.3, 0.2, 1]];
  const DAWN = [[1, 0.16, 0.36], [1, 0.42, 0.2], [1, 0.68, 0.28], [0.2, 0.8, 0.66], [0.2, 0.5, 1], [0.74, 0.3, 1]];
  const PASTEL = [[1, 0.46, 0.58], [1, 0.7, 0.44], [0.5, 1, 0.66], [0.46, 0.85, 1], [0.56, 0.62, 1], [0.86, 0.54, 1]];
  const HOURS = [[0, FULL], [1.5, DREAM], [4.5, DREAM], [6.5, DAWN], [8, FULL], [14, PASTEL], [17, FULL], [18.8, DUSK], [20.5, FULL], [24, FULL]];
  let WHEEL = FULL, soft = 0;  // soft: how far into pastel, 0 to 1
  const wheels = new Float32Array(18), skyLight = new Float32Array(12), asked = parseFloat(params.get("hour"));
  const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
  let live = !(asked >= 0 && asked < 24), hour = live ? nowHour() : asked;
  function hues() {
    const h = hour;
    let i = 0; while (h >= HOURS[i + 1][0]) i++;
    const [from, a] = HOURS[i], [to, b] = HOURS[i + 1], day = a === PASTEL || b === PASTEL;
    // by day the change is even, so that every hour looks a little different from the last
    const f = day ? (h - from) / (to - from) : smooth(from, to, h);
    WHEEL = a.map((c, k) => c.map((v, q) => mix(v, b[k][q], f)));
    soft = day ? (b === PASTEL ? f : 1 - f) : 0;
    // thin lines on black need more light to look pale, less so on a phone, where they lie closer together
    const gain = mix(1, mix(2, 1.35, V.tall), soft);
    wheels.set(WHEEL.flat().map((v) => v * gain));
    // the sky keeps colours of its own, pale beside the tree's, and leans a little toward those of the hour
    [[[0.2, 0.3, 1], WHEEL[5], 0.22, 0.17], [[1, 0.6, 0.5], WHEEL[1], 0.2, 0.24], [[1, 0.16, 0.5], WHEEL[0], 0.4, 0.11], [[1, 1, 1], WHEEL[3], 0, 1]].forEach(([own, now, lean, light], k) => {
      for (let c = 0; c < 3; c++) skyLight[k * 3 + c] = mix(own[c], now[c], lean) * light;
    });
  }
  // the light on the person takes the colour of the crown above, worked out here as in the shader's wheel
  function wheel(h) { h = (h - Math.floor(h)) * 6; const i = Math.floor(h) % 6, f = smooth(0, 1, h - Math.floor(h)); return [0, 1, 2].map((c) => mix(WHEEL[i][c], WHEEL[(i + 1) % 6][c], f)); }

  function bind({ p, u }, time, mirror) {
    gl.useProgram(p);
    gl.uniformMatrix4fv(u.uProj, false, proj); gl.uniform3fv(u.uEye, eye); if (u.uMirror) gl.uniform1f(u.uMirror, mirror);
    if (u.uTime) gl.uniform1f(u.uTime, time);
    if (u.uHue) gl.uniform2fv(u.uHue, V.hue);
    if (u.uWheel) gl.uniform3fv(u.uWheel, wheels);
    if (u.uDash) gl.uniform4fv(u.uDash, dashes);
    if (u.uLinks) gl.uniform1i(u.uLinks, V.links);
    if (u.uSize) gl.uniform2i(u.uSize, V.points, V.lines);
    if (u.uLines) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.lines); gl.uniform1i(u.uLines, 0); }
    return u;
  }
  function draw(time) {
    const T = G.targets;
    aim(); hues(); drift(time);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T[0].fb); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.bindVertexArray(G.empty); gl.enable(gl.DEPTH_TEST);
    let u = bind(G.line, time);
    gl.disable(gl.BLEND);
    gl.uniform2f(u.uView, canvas.width / 2, canvas.height / 2); gl.uniform1f(u.uWidth, (W < 700 ? 0.8 : 1.05) * DPR);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, V.points * 2, Math.round(V.lines * share));
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    u = bind(G.jelly, time);
    gl.uniform2f(u.uView, canvas.width / 2, canvas.height / 2); gl.uniform1f(u.uWidth, (W < 700 ? 0.8 : 1.05) * DPR);
    gl.uniform4fv(u.uJelly, jelly); gl.uniform4fv(u.uSwim, swim);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, JELLY_POINTS * 2, JELLIES * JELLY_LINES);
    u = bind(G.skin, time);
    gl.uniform4fv(u.uJelly, jelly); gl.uniform4fv(u.uSwim, swim);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (SKIN_DOWN + 1) * 2, JELLIES * SKIN_ROUND * 2);
    u = bind(G.dot, time);
    gl.uniform1f(u.uScale, DPR); gl.uniform3f(u.uRoom, V.half, V.top, V.bottom); gl.uniform4fv(u.uFrom, from); gl.uniform4fv(u.uTo, to); gl.uniform4fv(u.uShoot, shoot); gl.uniform1f(u.uShot, shot);
    [V.lines * share, V.lines * share, W < 700 ? 70 : 170, DASHES * 80, FALLS * 20, shot < 0 ? 0 : 90].forEach((n, kind) => {
      if (kind === 3) gl.disable(gl.DEPTH_TEST);  // a dash shows through the lines in front of it
      if (kind === 5) gl.enable(gl.DEPTH_TEST);
      gl.uniform1i(u.uKind, kind); gl.drawArrays(gl.POINTS, 0, Math.round(n));
    });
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
    [[full, "uTex"], [b, "uNear"], [b8, "uFar"], [G.sky, "uSkyTex"]].forEach(([t, name], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(G.final.u[name], i); });
    u = G.final.u; gl.uniform4fv(u.uRing, ring); gl.uniform3fv(u.uWheel, wheels); gl.uniform3fv(u.uSkyLight, skyLight); gl.uniform1f(u.uSoft, soft);
    gl.uniform4f(u.uRoom, -V.half, V.bottom, 2 * V.half, V.top - V.bottom); gl.uniform1f(u.uTime, time);
    // height of its far edge, how much empty dark the picture skips, and where along x it starts and finishes fading out
    const edge = V.person + (V.trunk - V.person) * 0.5;
    const far = V.ground + 0.5;
    gl.uniform4f(u.uFloor, far, V.crown - 1.9 - far, V.person - 0.35 * (edge - V.person), edge);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ── the panel: the same clock and scrubber as Koi Valley and the other pages ─ */

  const timeEls = document.querySelectorAll(".mi-panel .time"), phaseEls = document.querySelectorAll(".mi-panel .phase"), slider = document.getElementById("mi-hour");
  function phaseOf(h) {
    if (h < 5) return "Deep night"; if (h < 6.3) return "Before dawn"; if (h < 8) return "Sunrise";
    if (h < 11.5) return "Morning"; if (h < 14.5) return "Midday"; if (h < 17.3) return "Afternoon";
    if (h < 18.9) return "Golden hour"; if (h < 20.2) return "Dusk"; return "Night";
  }
  // The day follows the clock until someone scrubs; 50 seconds after the last scrub it time-lapses
  // forward to the real time and follows the clock again.
  let lastScrub = performance.now(), tween = null, tick = 0;
  function setHour(h) {
    hour = ((h % 24) + 24) % 24;
    const hh = Math.floor(hour), mm = Math.floor((hour - hh) * 60);
    for (const el of timeEls) el.textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
    for (const el of phaseEls) el.textContent = phaseOf(hour);
    if (slider) slider.value = hour.toFixed(2);
  }
  function scrubTo(h) { live = false; tween = null; lastScrub = performance.now(); setHour(h); }
  function stepClock(now, dt) {
    if (tween) {
      const p = clamp((now - tween.t0) / tween.dur, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
      setHour(tween.from + tween.d * e);
      if (p >= 1) { tween = null; live = true; }
    } else if (live && (tick += dt) > 20) { tick = 0; setHour(nowHour()); }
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
      const by = e.shiftKey ? 1 : 0.25;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); scrubTo(hour + by); }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); scrubTo(hour - by); }
    });
  }
  // The clock is a pill that opens a card with the scrubber in it.
  const panel = document.querySelector(".mi-panel"), toggle = document.getElementById("mi-toggle");
  const openPanel = (open) => { panel.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); };
  if (panel && toggle) {
    toggle.addEventListener("click", () => openPanel(!panel.classList.contains("open")));
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("open")) { openPanel(false); toggle.focus(); } });
  }

  let last = 0, time = parseFloat(params.get("t")) || 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (gl.isContextLost()) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016) * (reduced.matches ? 0.25 : 1);
    if (last) watchSpeed(now - last);
    last = now; time += dt;
    stepClock(now, dt); step(dt);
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
