/* The Mind: a massive tree grown like a neuron, with signals running through it, and a small person looking up at it. */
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
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "high-performance" });
  // Without WebGL 2 the page keeps the still picture that the stylesheet puts behind the canvas.
  if (!gl) { canvas.style.display = "none"; return; }

  let W = 0, H = 0, DPR = 1;

  /* ── layout: the tree stands on the right and reaches over to the person on the left ─ */

  // World units: the ground is y = 0 and the picture plane z = 0 is always `top - bottom` tall.
  let V = null;
  function layout() {
    const aspect = W / H, tall = smooth(1.25, 0.6, aspect);
    const height = mix(6.5, 9.4, tall), bottom = mix(-1.0, -1.75, tall);
    const half = (height * aspect) / 2;
    return {
      half, bottom, top: bottom + height, tall,
      trunk: half * mix(0.52, 0.4, tall),         // where the trunk stands
      girth: mix(1, 0.62, tall),                  // how thick it is
      fork: mix(3.05, 3.95, tall),                 // where it splits into limbs
      person: -half * mix(0.72, 0.62, tall),
      size: mix(1.18, 1.3, tall),                 // the person's height
    };
  }

  /* ── growing the tree ─────────────────────────────────────────────── */

  // A branch is a tapering line of points. `kids` hang off it by point index, so signals can find their way.
  let branches, tips, joints, roots;

  function growTree() {
    const R = rng(20261229);
    branches = []; tips = []; joints = []; roots = [];
    const { trunk: tx, girth: g, fork, half, top, tall } = V;
    const small = W < 700;

    const make = (pts, rad, hue, kind) => {
      const b = { pts, rad, hue, kind, kids: [], seed: R() };
      branches.push(b);
      return b;
    };

    // the trunk leans a little and bends on its way up
    const axis = (y) => [tx + g * (0.16 * Math.sin(y * 1.15 + 0.4) - 0.05 * y), y, 0];
    const girth = (y) => g * (0.36 + 0.2 * Math.pow(1 - clamp(y / fork, 0, 1), 1.4) + 1.0 * Math.exp(-y / (0.42 * g + 0.12)));

    // Limbs: where each one ends, how high it leaves the trunk, how thick it starts.
    // x is measured from the trunk to the edge of the picture on that side, y from the fork to the top.
    const L = (x) => tx + (x < 0 ? x * (tx + half) : x * (half - tx));
    const Y = (y) => fork + y * (top - fork);
    const LIMBS = tall < 0.5 ? [
      { to: [L(-0.93), Y(0.42), 0.5], up: 0.2, r: 0.25, at: -0.42 },
      { to: [L(-0.7), Y(1.02), -0.9], up: 0.42, r: 0.2, at: -0.15 },
      { to: [L(-0.3), Y(1.2), 0.5], up: 0.5, r: 0.2, at: 0 },
      { to: [L(0.12), Y(1.3), -0.5], up: 0.4, r: 0.2, at: 0 },
      { to: [L(0.86), Y(1.12), 0.4], up: 0.4, r: 0.21, at: -0.1 },
      { to: [L(1.18), Y(0.36), -0.3], up: 0.24, r: 0.22, at: -0.35 },
      { to: [L(-0.42), Y(0.2), 1.1], up: 0.2, r: 0.13, at: -0.55 },
      { to: [L(0.72), Y(0.0), 1.0], up: 0.1, r: 0.11, at: -0.7 },
    ] : [
      { to: [L(-0.92), Y(0.18), 0.5], up: 0.16, r: 0.17, at: -0.5 },
      { to: [L(-0.82), Y(0.62), -0.7], up: 0.3, r: 0.16, at: -0.2 },
      { to: [L(-0.45), Y(0.92), 0.4], up: 0.4, r: 0.16, at: 0 },
      { to: [L(0.25), Y(1.02), -0.4], up: 0.4, r: 0.16, at: 0 },
      { to: [L(1.0), Y(0.7), 0.4], up: 0.3, r: 0.16, at: -0.15 },
      { to: [L(1.15), Y(0.16), -0.3], up: 0.15, r: 0.14, at: -0.5 },
    ];

    // joints glow in a colour from the far side of the wheel, so they stand out from the branch they sit on
    const CONTRAST = () => 0.36 + R() * 0.16;

    /* the limbs, each one curve with a slow wave in it */
    const limbs = LIMBS.map((m, i) => {
      const a = axis(fork + m.at - 1.3 * g), span = Math.abs(m.to[0] - a[0]), rise = m.to[1] - a[1];
      const c1 = [a[0] + (m.to[0] - a[0]) * 0.03, fork + m.at + m.up * 1.6, m.to[2] * 0.15];
      const c2 = [mix(a[0], m.to[0], 0.55), m.to[1] - rise * 0.1 + m.up * 0.8, m.to[2] * 0.9];
      const n = Math.round(clamp((span + Math.abs(rise)) * 9, 48, 76)), pts = [], rad = [];
      for (let k = 0; k <= n; k++) {
        const t = k / n, u = 1 - t, w = smooth(0.15, 0.6, t) * 0.17;
        const p = [0, 1, 2].map((q) => u * u * u * a[q] + 3 * u * u * t * c1[q] + 3 * u * t * t * c2[q] + t * t * t * m.to[q]);
        p[0] += w * 0.5 * noise1(t * 6, i + 3); p[1] += w * noise1(t * 5.2, i + 40); p[2] += w * noise1(t * 4, i + 80);
        pts.push(p); rad.push(m.r * (0.16 + 0.84 * Math.pow(u, 0.8)) * mix(0.3, 1, smooth(0, 0.16, t)));
      }
      return make(pts, rad, i / LIMBS.length, 1);
    });

    /* Dendrites: every shoot forks again and again until it runs out of length or room. Growing
       one generation at a time gives all of them a fair share of the space. */
    const taken = new Map(), CELL = small ? 0.058 : 0.054;
    const key = (p) => Math.round(p[0] / CELL) + "," + Math.round(p[1] / CELL) + "," + Math.round(p[2] / 0.8);
    let queue = [];
    const shoot = (from, at, dir, l, r) => queue.push({ from, at, dir: norm(dir), l, r, gen: 0 });
    limbs.forEach((b, i) => {
      const n = b.pts.length - 1;
      let side = i % 2 ? 1 : -1;
      for (let k = Math.round(n * 0.3); k < n; k += Math.round(mix(4.2, 2.8, k / n) + R() * 2)) {
        const t = k / n, d = norm(add(b.pts[k + 1], b.pts[k - 1], -1)), a = side * mix(0.95, 0.55, t) * (0.85 + R() * 0.4);
        const c = Math.cos(a), s = Math.sin(a);
        shoot(b, k, [d[0] * c - d[1] * s, d[0] * s + d[1] * c, d[2] + (R() - 0.5) * 0.9], mix(0.6, 0.4, t) * (0.8 + R() * 0.5), Math.min(small ? 0.04 : 0.062, b.rad[k] * 0.42));
        if (!joints.some((j) => dist(j.p, b.pts[k]) < 0.55 + b.rad[k] * 2.5)) joints.push({ p: b.pts[k], r: b.rad[k], hue: CONTRAST(), flare: 0, from: b, at: k });
        side = -side;
      }
      const d = norm(add(b.pts[n], b.pts[n - 3], -1));
      for (const a of [-0.5, 0, 0.5]) shoot(b, n, [d[0] * Math.cos(a) - d[1] * Math.sin(a), d[0] * Math.sin(a) + d[1] * Math.cos(a), d[2]], 0.42, b.rad[n] * 0.9);
    });
    const floor = 0.9 + V.size;
    while (queue.length) {
      const next = [];
      for (const q of queue) {
        const p0 = q.from.pts[q.at], n = q.l > 0.3 ? 9 : q.l > 0.16 ? 6 : 4, bend = (R() - 0.5) * 1.3, pts = [p0], rad = [q.r];
        let d = q.dir, p = p0, blocked = false;
        for (let k = 1; k <= n; k++) {
          const a = (bend / n) + (R() - 0.5) * 0.16, c = Math.cos(a), s = Math.sin(a);
          d = norm([d[0] * c - d[1] * s, d[0] * s + d[1] * c, d[2] * 0.98]);
          p = add(p, d, q.l / n);
          // the crown stays off the person's head
          if (p[1] < 0.95 || (p[1] < floor && Math.abs(p[0] - V.person) < 1.4)) blocked = true;
          pts.push(p); rad.push(q.r * (mix(1, 0.7, k / n) + (q.gen ? 0 : 0.7 * Math.exp(-k * 1.1))));
          if (k > 1) { const c0 = key(p), o = taken.get(c0); if (o !== undefined && o !== q.from.seed) { blocked = true; if (k > 2) break; } }
        }
        if (blocked && q.gen > 2 && pts.length < 4) { tips.push({ p: q.from.pts[q.from.pts.length - 1], hue: q.from.hue }); continue; }
        // a shoot that ran out of room thins to a tip instead of stopping short
        if (blocked) { const m = pts.length - 1; for (let k = 1; k <= m; k++) rad[k] = mix(rad[k], 0.004, Math.pow(k / m, 0.8)); }
        const b = make(pts, rad, q.from.hue, 2);
        for (const e of pts) taken.set(key(e), b.seed);
        q.from.kids.push([q.at, b]);
        const l2 = q.l * mix(0.74, 0.88, R()), end = pts.length - 1;
        if (blocked || l2 < (small ? 0.088 : 0.074) || q.gen > 8) { b.tip = tips.length; tips.push({ p: pts[end], hue: b.hue }); continue; }
        if (q.gen === 0 && R() < 0.45) joints.push({ p: pts[end], r: rad[end], hue: CONTRAST(), flare: 0, from: b, at: end });
        const sp = 0.3 + R() * 0.22, lop = (R() - 0.5) * 0.3;
        const forks = R() < 0.14 ? [-sp * 1.35, lop, sp * 1.35] : [-sp + lop, sp + lop];
        for (const a of forks) {
          const c = Math.cos(a), s = Math.sin(a);
          next.push({ from: b, at: end, dir: norm([d[0] * c - d[1] * s, d[0] * s + d[1] * c, d[2] * 0.7 + (R() - 0.5) * 0.5]), l: l2 * (0.88 + R() * 0.24), r: Math.max(0.0045, rad[end] * 0.82), gen: q.gen + 1 });
        }
      }
      queue = next;
    }

    /* The trunk: a dark core wrapped in strands. Each strand is a root on the ground, climbs the trunk and runs out along a limb. */
    const core = [], coreR = [];
    for (let k = 0; k <= 60; k++) { const y = -0.1 + (fork + 0.15) * (k / 60); core.push(axis(y)); coreR.push(girth(Math.max(0, y)) * mix(mix(0.62, 0.86, smooth(0, 0.7, y)), 0.5, smooth(fork - 1.1, fork, y))); }
    make(core, coreR, 0, 0);
    const thick = small ? 40 : 58, thin = small ? 30 : 60;
    for (let i = 0; i < thick + thin; i++) {
      const vine = i >= thick, a0 = vine ? R() * TAU : (i / thick) * TAU + (R() - 0.5) * 0.12, toMe = i === thick;
      const twist = vine ? (R() - 0.5) * 3.4 : 0.85 + (R() - 0.5) * 0.7, r0 = (vine ? 0.012 + R() * 0.016 : 0.034 + R() * R() * 0.06) * g;
      const pts = [], rad = [];
      // along the ground, from the far end in
      const reach = toMe ? 0 : (vine ? 0.6 + R() * 2.6 : 0.7 + R() * R() * 2.6) * mix(1, 0.6, tall), nr = toMe ? 60 : Math.round(8 + reach * 9);
      const foot = (a, y) => { const q = girth(y) * (vine ? 1.1 : 1) + (vine ? 0.02 : 0), c = axis(y); return [c[0] + Math.cos(a) * q, y, Math.sin(a) * q]; };
      const wob = (y) => 0.22 * noise1(y * 1.7 + i, i) + (vine ? 0.3 * noise1(y * 3.1, i + 9) : 0);
      const aim = toMe ? Math.PI * 0.86 : a0, start = foot(aim + wob(0), 0), out = [Math.cos(aim), 0, Math.sin(aim)], over = [-out[2], 0, out[0]];
      for (let k = nr; k > 0; k--) {
        const t = k / nr;
        if (toMe) {
          // one thin root runs all the way to the person's feet
          const e = [V.person + 0.12, 0, 0.62];
          pts.push([mix(start[0], e[0], t), 0.012, mix(start[2], e[2], t) + Math.sin(t * 9) * 0.13 * (1 - t) + 0.25 * Math.sin(t * Math.PI)]);
          rad.push(mix(r0, 0.008, t));
        } else {
          const w = 0.32 * noise1(t * reach * 1.6, i + 200) * Math.min(1, t * 3) * Math.min(1, reach) * (1 - 0.65 * Math.max(0, out[2]));
          const p = add(add(start, out, t * reach), over, w);
          p[1] = r0 * 0.3 * (1 - t) + 0.004; pts.push(p); rad.push(r0 * mix(1, 0.12, Math.pow(t, 0.7)));
        }
      }
      // up the trunk
      const nt = 44, topY = fork - 0.25;
      for (let k = 0; k <= nt; k++) {
        const y = topY * Math.pow(k / nt, 1.35), a = aim + twist * (y / topY) + wob(y);
        const p = foot(a, y); p[1] += 0.012; pts.push(p); rad.push(r0 * mix(1.1, 0.72, k / nt));
      }
      // out along the limb that leaves on this side
      const last = pts[pts.length - 1], c = axis(topY), want = Math.atan2(last[2] * 0.5, last[0] - c[0]);
      const order = limbs.map((b) => { const e = b.pts[Math.round(b.pts.length * 0.4)]; return [Math.abs(Math.atan2(Math.sin(want - Math.atan2(e[2] * 0.5, e[0] - c[0])), Math.cos(want - Math.atan2(e[2] * 0.5, e[0] - c[0])))) + R() * 1.6, b]; }).sort((p, q) => p[0] - q[0]);
      const b = order[0][1], n = b.pts.length - 1, from = Math.max(Math.round(n * 0.1), b.pts.findIndex((p) => p[1] > topY + 0.12)), to = Math.max(from + 6, Math.round(n * (vine ? 0.4 + R() * 0.45 : 0.32 + R() * 0.36))), a1 = R() * TAU;
      for (let k = from; k <= to; k++) {
        const t = (k - from) / (to - from), d = norm(add(b.pts[k + 1], b.pts[k - 1], -1)), up = norm([-d[1], d[0], 0]), a = a1 + t * (vine ? 5 : 2.4), w = b.rad[k] * 0.93;
        pts.push(add(add(b.pts[k], up, Math.cos(a) * w), [0, 0, 1], Math.sin(a) * w)); rad.push(r0 * mix(0.72, 0.08, t));
      }
      const s = make(relax(pts, 16), rad, R(), vine ? 4 : 3);
      s.on = [b, to]; roots.push(s);
    }
    joints.length = Math.min(joints.length, small ? 40 : 64);
  }
  // Round off the corners where a strand goes from ground to trunk to limb.
  function relax(pts, times) {
    for (let q = 0; q < times; q++) for (let k = 1; k < pts.length - 1; k++) for (let c = 0; c < 3; c++) pts[k][c] = pts[k][c] * 0.5 + (pts[k - 1][c] + pts[k + 1][c]) * 0.25;
    return pts;
  }

  /* ── the person, drawn from the side with the head tipped back ─────── */

  // Red is the figure, green its brown hoodie, blue the lenses of the glasses.
  function drawPerson() {
    const cv = document.createElement("canvas"); cv.width = 256; cv.height = 512;
    const c = cv.getContext("2d");
    c.fillStyle = "#000"; c.fillRect(0, 0, 256, 512);
    c.lineCap = c.lineJoin = "round";
    const shape = (col, path) => { c.fillStyle = c.strokeStyle = col; c.fill(new Path2D(path)); };
    const body = "#f00", hood = "#ff0";
    // legs, one a little ahead of the other
    shape(body, "M98 296 C95 346 96 398 95 464 L92 485 C92 492 96 495 104 495 L134 495 C141 495 141 488 135 485 L119 477 C122 424 130 372 138 306 Z");
    shape(body, "M118 296 C128 350 136 402 139 464 L138 483 C138 491 142 493 149 493 L178 493 C185 493 184 486 178 483 L162 475 C163 420 164 358 158 298 Z");
    // hoodie: rounded back, belly pocket, ribbed hem
    shape(hood, "M108 140 C90 150 78 174 77 208 C76 246 82 282 88 306 C90 314 94 318 100 318 L156 318 C162 318 165 313 166 306 C170 280 172 240 167 206 C163 174 156 152 142 142 Z");
    // hood lying on the back
    shape(hood, "M116 126 C94 124 78 140 78 160 C79 178 96 184 114 174 C130 166 142 152 143 138 Z");
    // sleeve, hand tucked in the front pocket; its edge is picked out so it reads against the body
    c.strokeStyle = "#f70"; c.lineWidth = 5;
    c.stroke(new Path2D("M120 178 C126 200 121 224 127 246 C133 256 144 262 156 267"));
    // neck and head, looking up to the right
    shape(body, "M104 112 L142 112 L146 150 L104 152 Z");
    c.save(); c.translate(127, 97); c.rotate(-0.4); c.scale(1.06, 1.06);
    shape(body, "M-34 -8 C-36 -38 -14 -52 8 -50 C28 -48 37 -34 37 -18 C37 -12 37 -8 38 -4 L46 9 C47 12 45 14 40 14 L40 22 C41 25 39 27 38 28 C39 33 38 40 30 41 C18 43 8 40 0 34 C-20 30 -33 14 -34 -8 Z");
    // hair with a bit of volume
    shape(body, "M-37 22 C-48 6 -48 -22 -38 -38 C-38 -44 -34 -47 -29 -48 C-26 -56 -18 -62 -9 -61 C-6 -66 0 -67 5 -63 C14 -67 24 -65 30 -60 C36 -61 40 -58 40 -52 C46 -46 48 -36 44 -28 C34 -33 24 -31 12 -29 C4 -22 2 -10 0 2 C-6 6 -9 14 -12 26 C-22 30 -32 28 -37 22 Z");
    // glasses
    c.strokeStyle = "#f0f"; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(2, -6); c.lineTo(28, -6); c.stroke();
    c.beginPath(); c.roundRect(27, -13, 13, 17, 4); c.stroke();
    c.restore();
    return cv;
  }

  /* ── drawing ──────────────────────────────────────────────────────── */

  // The colour of a thought: red, amber, green, cyan, blue, violet and round again, spread over the crown and drifting slowly.
  const GLSL_COLOUR = `
    uniform float uTime;
    vec3 wheel(float h) {
      h = fract(h) * 6.0;
      vec3 c0 = vec3(1.0, 0.10, 0.20), c1 = vec3(1.0, 0.48, 0.08), c2 = vec3(0.12, 0.95, 0.38), c3 = vec3(0.05, 0.78, 1.0), c4 = vec3(0.14, 0.26, 1.0), c5 = vec3(0.82, 0.16, 1.0);
      float f = smoothstep(0.0, 1.0, fract(h));
      if (h < 1.0) return mix(c0, c1, f);
      if (h < 2.0) return mix(c1, c2, f);
      if (h < 3.0) return mix(c2, c3, f);
      if (h < 4.0) return mix(c3, c4, f);
      if (h < 5.0) return mix(c4, c5, f);
      return mix(c5, c0, f);
    }
    float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
    float noise(vec3 p) {
      vec3 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                 mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z);
    }
    float hueAt(vec3 p) { return p.x * 0.105 - p.y * 0.07 + 0.32 * noise(p * 0.55 + vec3(0.0, 0.0, uTime * 0.03)) - uTime * 0.012; }
    // how awake this part of the mind is: some of it rests in the dark while the rest is lit
    float awake(vec3 p) { return smoothstep(0.26, 0.72, noise(p * vec3(0.8, 0.95, 0.8) + vec3(uTime * 0.045, -uTime * 0.03, 4.0))); }
    // thoughts set off by a tap, spreading out from where they started
    uniform vec4 uTap[4];
    float wave(vec3 p) {
      float w = 0.0;
      for (int i = 0; i < 4; i++) if (uTap[i].w >= 0.0) { float d = distance(p, uTap[i].xyz) - uTap[i].w * 2.6; w += exp(-d * d * (d > 0.0 ? 40.0 : 5.0)) * exp(-uTap[i].w * 0.55); }
      return w;
    }`;
  const GLSL_VIEW = `
    uniform mat4 uProj; uniform vec3 uEye; uniform vec2 uPx; uniform float uMirror;
    vec4 place(vec3 p) { return uProj * vec4(p - uEye, 1.0); }`;

  const BRANCH_VS = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 aPos; layout(location=1) in vec3 aTan; layout(location=2) in vec2 aSide; layout(location=3) in vec4 aInfo; layout(location=4) in vec2 aHeat;
    ${GLSL_VIEW}
    out vec3 vP, vT, vS, vE; out float vV, vThin; flat out vec2 vKind; out vec2 vHeat; out float vR, vAlong;
    void main() {
      vec3 p = aPos, tn = aTan;
      if (uMirror > 0.5) { p.y = -p.y; tn.y = -tn.y; }
      vec3 e = normalize(uEye - p), s = normalize(cross(tn, e));
      // never thinner than a pixel or so; thinner lines get fainter instead
      float px = uPx.x * distance(uEye, p), r = max(aSide.y, px * 0.62);
      float bulge = sqrt(max(0.0, 1.0 - aSide.x * aSide.x)) * step(0.018, aSide.y);
      vThin = aSide.y / r; vV = aSide.x; vR = aSide.y; vP = aPos; vT = aTan; vS = s; vE = e; vKind = aInfo.xy; vAlong = aInfo.z; vHeat = aHeat;
      gl_Position = place(p + s * aSide.x * r + e * bulge * r);
    }`;
  const BRANCH_FS = `#version 300 es
    precision highp float;
    in vec3 vP, vT, vS, vE; in float vV, vThin; flat in vec2 vKind; in vec2 vHeat; in float vR, vAlong;
    uniform float uMirror;
    ${GLSL_COLOUR}
    out vec4 o;
    void main() {
      float kind = vKind.x, seed = vKind.y, v = clamp(vV, -1.0, 1.0);
      vec3 n = normalize(vS * v + vE * sqrt(1.0 - v * v));
      float big = kind > 2.5 || kind < 0.5 ? smoothstep(0.008, 0.026, vR) : smoothstep(0.014, 0.05, vR);
      // long furrows in the bark of whatever is thick enough to have them
      float ridge = noise(vec3(v * 6.0 + seed * 40.0, vAlong * 1.6 + v * 1.5, seed * 9.0)) + 0.5 * noise(vec3(v * 15.0 + seed * 70.0, vAlong * 2.6, seed * 5.0)) - 0.75;
      n = normalize(n + vS * ridge * 2.4 * smoothstep(0.05, 0.14, vR));
      vec3 c = wheel(hueAt(vP) + (kind > 2.5 ? (seed - 0.5) * 0.5 : kind < 0.5 ? 0.0 : (seed - 0.5) * 0.06));
      vec3 c2 = wheel(hueAt(vP) + 0.42);
      float a = awake(vP), trunk = step(2.5, kind) + step(kind, 0.5);
      // light from the crown above on the left, and a second colour round the other edge
      float key = max(0.0, dot(n, normalize(vec3(-0.55, 0.62, 0.45)))), rim = pow(1.0 - clamp(dot(n, vE), 0.0, 1.0), 2.6);
      float left = smoothstep(-0.2, 0.8, dot(n, vec3(-0.8, 0.5, 0.1))), right = smoothstep(0.1, 0.9, dot(n, vec3(0.9, -0.1, 0.1)));
      vec3 col = vec3(0.007, 0.009, 0.017) * (0.3 + key);
      float live = mix(0.16, 1.0, a);
      vec3 tube = c * (0.012 * key + 0.05 * pow(key, 6.0) + 1.15 * rim * left) * live + c2 * rim * right * 0.8 * live;
      vec3 twig = c * live * (0.2 + 0.5 * key);
      col += mix(twig, tube, big);
      // joints glow through the bark beside them
      col += (wheel(hueAt(vP) + vHeat.y) + vec3(0.08, 0.05, 0.03)) * vHeat.x * vHeat.x * (0.12 + 1.1 * key * key + 0.6 * rim);
      // slow pulses down the strands of the trunk
      if (kind > 2.5) tube *= 1.0 + 0.8 * seed;
      if (kind > 2.5) { float h = fract(vAlong * 0.16 - uTime * (0.05 + 0.05 * seed) + seed * 7.0); col += c * (kind > 3.5 ? 1.3 : 0.4) * exp(-(1.0 - h) * 12.0) * smoothstep(1.0, 0.92, h) * (0.05 + key * key); }
      col += (c + 0.1) * wave(vP) * mix(0.75, 0.3, big);
      // the far side of the tree sinks into the dark, and so do the roots as they leave it
      col *= mix(0.38, 1.0, smoothstep(-1.5, 0.5, vP.z)) * vThin;
      if (trunk > 0.5) col *= mix(0.55, 1.0, smoothstep(0.0, 1.4, vP.y));
      if (uMirror > 0.5) col *= 0.34 * exp(-vP.y * 1.05);
      o = vec4(col, 1.0);
    }`;

  // Soft round lights: tips of the dendrites, joints, signals and loose sparks.
  const SPARK_VS = `#version 300 es
    precision highp float;
    layout(location=0) in vec4 aPos; layout(location=1) in vec4 aCol;
    ${GLSL_VIEW}
    ${GLSL_COLOUR}
    out vec3 vC; out float vCore;
    void main() {
      vec3 p = aPos.xyz; float size = aPos.w, power = aCol.y, seed = aCol.z;
      vec3 c = wheel(aCol.x > 5.0 ? hueAt(p) + (aCol.x > 15.0 ? aCol.x - 20.0 : (seed - 0.5) * 0.12) : aCol.x - uTime * 0.012);
      if (aCol.w > 0.5) {
        // a tip: glints on its own time, flashes when a thought passes
        float a = awake(p), tw = 0.55 + 0.45 * sin(uTime * (0.5 + seed) + seed * 40.0);
        float w = wave(p); power *= mix(0.22, 1.0, a) * tw + w * 1.1; size *= 1.0 + w * 0.5;
        power *= mix(0.4, 1.0, smoothstep(-1.5, 0.5, p.z));
      }
      vCore = aCol.w > 0.5 ? 0.25 : 0.6;
      vC = c * power;
      if (uMirror > 0.5) { vC *= 0.3 * exp(-p.y * 1.05); p.y = -p.y; }
      p += normalize(uEye - p) * size * 1.3;  // in front of what it sits on
      gl_Position = place(p);
      float px = size * 2.0 / (uPx.x * distance(uEye, p));
      gl_PointSize = max(px, 2.0); vC *= min(1.0, px * px / 4.0);
    }`;
  const SPARK_FS = `#version 300 es
    precision highp float; in vec3 vC; in float vCore; out vec4 o;
    void main() { float d = length(gl_PointCoord - 0.5) * 2.0, g = max(0.0, 1.0 - d); o = vec4(vC * g * g * 1.1 + (vC + 0.3 * dot(vC, vec3(0.4))) * vCore * smoothstep(0.42, 0.12, d), 1.0); }`;

  const PERSON_VS = `#version 300 es
    precision highp float; uniform vec4 uAt; ${GLSL_VIEW} out vec2 vUv;
    void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vUv = vec2(q.x, 1.0 - q.y);
      vec3 p = vec3(uAt.x + (q.x - 0.47) * uAt.w * 0.5, (q.y - 0.033) * uAt.w, uAt.z); if (uMirror > 0.5) p.y = -p.y; gl_Position = place(p); }`;
  const PERSON_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform vec3 uGlow; uniform float uMirror; ${GLSL_COLOUR} out vec4 o;
    void main() {
      vec4 t = texture(uTex, vUv); float a = smoothstep(0.35, 0.65, t.r); if (a < 0.02) discard;
      // light catches the edges that face the tree: front, top of the head, shoulders
      // the sleeve's seam, drawn a little under full green
      float seam = t.g * (1.0 - smoothstep(0.5, 0.95, t.g)) * 2.0;
      float r1 = 1.0 - textureLod(uTex, vUv + vec2(0.024, -0.010), 1.6).r, r2 = 1.0 - textureLod(uTex, vUv + vec2(0.004, -0.016), 1.6).r, r3 = 1.0 - textureLod(uTex, vUv + vec2(-0.02, 0.0), 2.0).r;
      vec3 cloth = mix(vec3(0.010, 0.011, 0.016), vec3(0.026, 0.012, 0.007), t.g);
      vec3 col = cloth * (0.6 + 1.5 * vUv.x) + uGlow * (0.3 * r1 * r1 + 0.22 * r2 * r2) + uGlow.zxy * 0.07 * r3 * r3 + uGlow * seam * 0.10 + (uGlow + 0.2) * t.b * 0.34;
      if (uMirror > 0.5) col *= 0.3 * smoothstep(0.35, 1.0, vUv.y);
      o = vec4(col * a, a);
    }`;

  const FULL_VS = `#version 300 es
    out vec2 vUv; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vUv = q * 2.0; gl_Position = vec4(q * 4.0 - 1.0, 0.0, 1.0); }`;
  const BLUR_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut; out vec4 o;
    vec3 tap(vec2 d) { vec3 c = texture(uTex, vUv + d * uStep).rgb; return uCut > 0.0 ? c * smoothstep(uCut * 0.4, uCut * 1.6, max(c.r, max(c.g, c.b))) : c; }
    void main() { o = vec4(tap(vec2(0.0)) * 0.227 + (tap(vec2(1.385)) + tap(vec2(-1.385))) * 0.316 + (tap(vec2(3.231)) + tap(vec2(-3.231))) * 0.0703, 1.0); }`;
  const FINAL_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex, uNear, uFar; out vec4 o;
    void main() {
      vec3 c = texture(uTex, vUv).rgb + texture(uNear, vUv).rgb * 0.55 + texture(uFar, vUv).rgb * 0.5;
      // bright colours roll off to a pale tint of themselves rather than to flat white
      float m = max(c.r, max(c.g, c.b)); c = mix(c, vec3(m), smoothstep(0.9, 3.5, m) * 0.55);
      c = 1.0 - exp(-c * 1.7); c = pow(c, vec3(1.0 / 1.65));
      c = max(vec3(0.0), mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 1.18));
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

  const MAX_SPARKS = 4000;
  const sparks = new Float32Array(MAX_SPARKS * 8);
  let nSparks = 0;
  function spark(p, size, hue, power, seed) {
    if (nSparks >= MAX_SPARKS) return;
    const o = nSparks++ * 8;
    sparks[o] = p[0]; sparks[o + 1] = p[1]; sparks[o + 2] = p[2]; sparks[o + 3] = size; sparks[o + 4] = hue; sparks[o + 5] = power; sparks[o + 6] = seed || 0.5; sparks[o + 7] = 0;
  }

  let G = null;
  function setupGL() {
    // Half-float colour keeps the lights from clipping; without it plain colour still works.
    const hdr = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    G = { hdr, branch: program(BRANCH_VS, BRANCH_FS), spark: program(SPARK_VS, SPARK_FS), person: program(PERSON_VS, PERSON_FS), blur: program(FULL_VS, BLUR_FS), final: program(FULL_VS, FINAL_FS) };
    G.empty = gl.createVertexArray();
    G.tree = gl.createVertexArray(); G.treeV = gl.createBuffer(); G.treeI = gl.createBuffer();
    gl.bindVertexArray(G.tree); gl.bindBuffer(gl.ARRAY_BUFFER, G.treeV); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, G.treeI);
    [[0, 3, 0], [1, 3, 12], [2, 2, 24], [3, 4, 32], [4, 2, 48]].forEach(([i, n, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 56, o); });
    const points = () => {
      const vao = gl.createVertexArray(), buf = gl.createBuffer();
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); }
      return { vao, buf };
    };
    G.tips = points(); G.sparks = points();
    gl.bufferData(gl.ARRAY_BUFFER, sparks.byteLength, gl.DYNAMIC_DRAW);
    G.me = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.me);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, drawPerson());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    G.targets = null;
  }

  // Each branch becomes a ribbon that turns to the eye and is shaded as if it were round.
  function uploadTree() {
    let nv = 0, ni = 0;
    // thick ones get enough points across to be truly round, so they pass in front of and behind each other cleanly
    const across = (b) => (b.rad[0] > 0.12 || b.kind === 0 ? [-1, -0.92, -0.7, -0.38, 0, 0.38, 0.7, 0.92, 1] : b.kind === 3 || b.rad[0] > 0.03 ? [-1, -0.75, 0, 0.75, 1] : [-1, 1]);
    for (const b of branches) { const m = across(b).length; nv += b.pts.length * m; ni += (b.pts.length - 1) * (m - 1) * 6; }
    const v = new Float32Array(nv * 14), ix = new Uint32Array(ni);
    let o = 0, q = 0, at = 0;
    for (const b of branches) {
      const n = b.pts.length, xs = across(b), m = xs.length;
      let along = 0;
      for (let k = 0; k < n; k++) {
        const p = b.pts[k], d = norm(add(b.pts[Math.min(n - 1, k + 1)], b.pts[Math.max(0, k - 1)], -1));
        if (k) along += dist(p, b.pts[k - 1]);
        let heat = 0, hue = 0, sum = 1e-6;
        if (b.kind === 1 || b.kind === 2) for (const j of joints) { const dd = dist(p, j.p); if (dd < 0.9) { const h = Math.exp(-dd / (0.12 + j.r * 0.8)); if (h > heat) heat = h; hue += j.hue * h; sum += h; } }
        for (const s of xs) { v.set([p[0], p[1], p[2], d[0], d[1], d[2], s, b.rad[k], b.kind, b.seed, along, 0, heat, hue / sum], o); o += 14; }
        if (k) for (let j = 0; j < m - 1; j++) { const e = at + k * m + j; ix.set([e - m, e - m + 1, e, e, e - m + 1, e + 1], q); q += 6; }
      }
      at += n * m;
    }
    gl.bindVertexArray(G.tree);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.treeV); gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ix, gl.STATIC_DRAW); G.nTree = ni;
    const R = rng(5), t = new Float32Array(tips.length * 8);
    tips.forEach((e, i) => t.set([e.p[0], e.p[1], e.p[2] + 0.01, 0.02 + R() * 0.014, 9, 0.95, R(), 1], i * 8));
    gl.bindBuffer(gl.ARRAY_BUFFER, G.tips.buf); gl.bufferData(gl.ARRAY_BUFFER, t, gl.STATIC_DRAW);
  }

  function makeTargets() {
    const w = canvas.width, h = canvas.height, T = G.targets;
    if (T) { gl.deleteFramebuffer(T.ms); gl.deleteRenderbuffer(T.colour); gl.deleteRenderbuffer(T.depth); for (const t of [T.full, ...T.small]) { gl.deleteFramebuffer(t.fb); gl.deleteTexture(t.tex); } }
    const fmt = G.hdr ? gl.RGBA16F : gl.RGBA8, type = G.hdr ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
    const target = (tw, th) => {
      const tex = gl.createTexture(), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, fmt, tw, th, 0, gl.RGBA, type, null);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w: tw, h: th };
    };
    const samples = Math.min(4, (gl.getInternalformatParameter(gl.RENDERBUFFER, fmt, gl.SAMPLES) || [0])[0] || 0);
    const ms = gl.createFramebuffer(), colour = gl.createRenderbuffer(), depth = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, colour); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, fmt, w, h);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, colour);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
    const s = (k) => target(Math.max(1, Math.round(W / k)), Math.max(1, Math.round(H / k)));
    G.targets = { ms, colour, depth, full: target(w, h), small: [s(2), s(2), s(4), s(4), s(8), s(8)] };
  }

  /* ── signals: they climb from the roots, choose a way at every fork, and leave as sparks at the tips ─ */

  let signals = [], loose = [], motes = [], bursts = [];
  const taps = [0, 1, 2, 3].map(() => ({ p: [0, 0, 0], age: -1 }));
  function newSignal(b, at, hue) { return { b, k: at, f: 0, speed: 0.75 + Math.random() * 0.7, hue, trail: [] }; }
  function sendFromRoots() { const b = roots[(Math.random() * roots.length) | 0]; return newSignal(b, 0, Math.random()); }
  function stepSignal(s, dt) {
    let go = s.speed * dt;
    while (go > 0) {
      const a = s.b.pts[s.k], e = s.b.pts[s.k + 1];
      if (!e) {
        const kids = s.b.kids.filter((q) => q[0] === s.b.pts.length - 1);
        if (kids.length) { s.b = kids[(Math.random() * kids.length) | 0][1]; s.k = 0; s.f = 0; continue; }
        if (s.b.on) { const [b, at] = s.b.on; s.b = b; s.k = Math.min(at, b.pts.length - 2); s.f = 0; continue; }
        return false;
      }
      const l = dist(a, e) || 1e-4, left = l * (1 - s.f);
      if (go < left) { s.f += go / l; break; }
      go -= left; s.k++; s.f = 0;
      if (s.b.kids.length && Math.random() < 0.45) {
        const kid = s.b.kids.find((q) => q[0] === s.k);
        if (kid) { s.b = kid[1]; s.k = 0; }
      }
    }
    const a = s.b.pts[s.k], e = s.b.pts[s.k + 1] || a;
    s.p = [mix(a[0], e[0], s.f), mix(a[1], e[1], s.f), mix(a[2], e[2], s.f) + (s.b.rad[s.k] || 0) * 0.9];
    return true;
  }
  function placeLife() {
    const many = W < 700 ? 44 : 90;
    signals = Array.from({ length: many }, sendFromRoots);
    // spread them out, so the tree is already thinking when the page opens
    for (const s of signals) if (!stepSignal(s, Math.random() * 9)) Object.assign(s, sendFromRoots());
    const R = rng(77);
    motes = Array.from({ length: W < 700 ? 110 : 240 }, () => ({ x: mix(-V.half * 1.1, V.half * 1.1, R()), y: mix(0.1, V.top + 0.3, Math.pow(R(), 0.6)), z: mix(-1.5, 2.4, R()), a: R() * TAU, w: 0.05 + R() * 0.12, s: 0.008 + R() * 0.012, seed: R() }));
    loose = []; bursts = [];
  }
  const pointer = { x: 0, y: 0, ex: 0, ey: 0 };
  let nextThought = 3;
  function think(p) { const t = taps.reduce((a, b) => (b.age < 0 ? (a.age < 0 ? a : b) : a.age < 0 ? a : b.age > a.age ? b : a)); t.p = p; t.age = 0; }

  function step(dt, time) {
    nSparks = 0;
    for (const t of taps) if (t.age >= 0 && (t.age += dt) > 7) t.age = -1;
    if ((nextThought -= dt) < 0) { nextThought = 9 + Math.random() * 7; const j = joints[(Math.random() * joints.length) | 0]; think(j.p); j.flare = 1; }
    for (let i = signals.length - 1; i >= 0; i--) {
      const s = signals[i];
      if (stepSignal(s, dt)) {
        for (const j of joints) if (j.from === s.b && Math.abs(j.at - s.k) < 2) j.flare = Math.min(1, j.flare + dt * 3);
        const gap = s.trail.length ? dist(s.p, s.trail[0]) : 1;
        if (gap > 0.3) s.trail = [s.p];
        else for (let q = 1, m = Math.floor(gap / 0.014), from = s.trail[0]; q <= m; q++) { s.trail.unshift(add(from, add(s.p, from, -1), q / m)); if (s.trail.length > 22) s.trail.pop(); }
        const thin = clamp((s.b.rad[s.k] || 0.01) / 0.05, 0.45, 1);
        spark(s.p, 0.058 * thin, s.hue, 1.6 * mix(0.6, 1, thin));
        s.trail.forEach((p, k) => spark(p, 0.03 * thin, s.hue, 0.34 * (1 - k / 22) ** 1.5));
      } else {
        // at a tip it lets go and drifts off as a loose spark
        const p = s.p || s.b.pts[s.b.pts.length - 1];
        bursts.push({ p, hue: s.hue, age: 0 });
        loose.push({ p: p.slice(), v: [(Math.random() - 0.5) * 0.12, 0.05 + Math.random() * 0.1, (Math.random() - 0.3) * 0.12], hue: s.hue, age: 0, life: 4 + Math.random() * 4 });
        if (s.extra) signals.splice(i, 1); else Object.assign(s, sendFromRoots(), { trail: [], p: null });
      }
    }
    for (let i = loose.length - 1; i >= 0; i--) {
      const l = loose[i];
      if ((l.age += dt) > l.life) { loose.splice(i, 1); continue; }
      l.p = add(l.p, [l.v[0] + 0.06 * Math.sin(time * 0.7 + l.hue * 30), l.v[1], l.v[2]], dt);
      spark(l.p, 0.02, l.hue, 0.9 * smooth(0, 0.4, l.age) * smooth(l.life, l.life * 0.4, l.age));
    }
    for (let i = bursts.length - 1; i >= 0; i--) { const b = bursts[i]; if ((b.age += dt) > 1) { bursts.splice(i, 1); continue; } spark(b.p, 0.05 + b.age * 0.05, b.hue, 1.3 * (1 - b.age) ** 2); }
    for (const j of joints) {
      j.flare *= Math.exp(-dt * 0.9);
      const back = mix(0.35, 1, smooth(-1.5, 0.4, j.p[2])), beat = 0.8 + 0.2 * Math.sin(time * 0.8 + j.hue * 50);
      spark([j.p[0], j.p[1], j.p[2] + j.r * 1.02], 0.045 + j.r * 0.55 + j.flare * 0.05, 20 + j.hue, (0.8 * beat + j.flare * 0.9) * back);
    }
    // motes hang in the air and slowly circle the trunk
    for (const m of motes) {
      const a = m.a + time * m.w, r = 0.28;
      spark([m.x + Math.cos(a) * r, m.y + Math.sin(a * 0.8 + m.seed * 9) * r * 0.7, m.z + Math.sin(a) * r], m.s, 9, 0.5 * (0.5 + 0.5 * Math.sin(time * (0.3 + m.seed * 0.5) + m.a * 5)), m.seed);
    }
  }

  /* ── frame ────────────────────────────────────────────────────────── */

  const D = 13;
  const proj = new Float32Array(16), eye = [0, 1.5, D];
  // The window stays fixed on z = 0 while the eye moves behind it, so near and far shift past each other but the layout holds.
  function aim() {
    eye[0] = pointer.ex * 0.75; eye[1] = 1.5 - pointer.ey * 0.35;
    const n = 1, f = 60, k = n / D, l = (-V.half - eye[0]) * k, r = (V.half - eye[0]) * k, b = (V.bottom - eye[1]) * k, t = (V.top - eye[1]) * k;
    proj.set([2 * n / (r - l), 0, 0, 0, 0, 2 * n / (t - b), 0, 0, (r + l) / (r - l), (t + b) / (t - b), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]);
  }
  const tapData = new Float32Array(16);
  // the light on the person takes the colour of the crown above, worked out here as in the shader's wheel
  const WHEEL = [[1, 0.1, 0.2], [1, 0.48, 0.08], [0.12, 0.95, 0.38], [0.05, 0.78, 1], [0.14, 0.26, 1], [0.82, 0.16, 1]];
  function wheel(h) { h = (h - Math.floor(h)) * 6; const i = Math.floor(h) % 6, f = smooth(0, 1, h - Math.floor(h)); return [0, 1, 2].map((c) => mix(WHEEL[i][c], WHEEL[(i + 1) % 6][c], f)); }

  function bind(prog, time, mirror) {
    const { p, u } = prog;
    gl.useProgram(p);
    if (u.uProj) gl.uniformMatrix4fv(u.uProj, false, proj);
    if (u.uEye) gl.uniform3fv(u.uEye, eye);
    if (u.uPx) gl.uniform2f(u.uPx, (2 * V.half) / D / canvas.width, 0);
    if (u.uMirror) gl.uniform1f(u.uMirror, mirror);
    if (u.uTime) gl.uniform1f(u.uTime, time);
    if (u.uTap) gl.uniform4fv(u.uTap, tapData);
    return u;
  }
  function draw(time) {
    const T = G.targets;
    taps.forEach((t, i) => tapData.set([t.p[0], t.p[1], t.p[2], t.age], i * 4));
    aim();
    gl.bindFramebuffer(gl.FRAMEBUFFER, T.ms); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 1); gl.clearDepth(1); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER, G.sparks.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sparks.subarray(0, nSparks * 8));
    const glow = wheel(V.person * 0.105 + 0.1 - time * 0.012);
    // first the reflection in the black floor, then the real thing
    for (const mirror of [1, 0]) {
      gl.disable(gl.BLEND); gl.depthMask(true);
      bind(G.branch, time, mirror); gl.bindVertexArray(G.tree); gl.drawElements(gl.TRIANGLES, G.nTree, gl.UNSIGNED_INT, 0);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      const u = bind(G.person, time, mirror);
      gl.uniform4f(u.uAt, V.person, 0, 0.6, V.size * 1.06); gl.uniform3fv(u.uGlow, glow);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.me); gl.uniform1i(u.uTex, 0);
      gl.bindVertexArray(G.empty); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.depthMask(false); gl.blendFunc(gl.ONE, gl.ONE);
      bind(G.spark, time, mirror);
      gl.bindVertexArray(G.tips.vao); gl.drawArrays(gl.POINTS, 0, tips.length);
      gl.bindVertexArray(G.sparks.vao); gl.drawArrays(gl.POINTS, 0, nSparks);
    }
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, T.ms); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, T.full.fb);
    gl.blitFramebuffer(0, 0, canvas.width, canvas.height, 0, 0, canvas.width, canvas.height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    // a small soft glow and a wider faint one
    gl.bindVertexArray(G.empty);
    const { p, u } = G.blur; gl.useProgram(p); gl.uniform1i(u.uTex, 0);
    const pass = (from, to, x, y, cut) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from.tex);
      gl.uniform2f(u.uStep, x / to.w, y / to.h); gl.uniform1f(u.uCut, cut); gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const [a, b, a4, b4, c, e] = T.small;
    pass(T.full, a, 1, 0, 0.35); pass(a, b, 0, 1, 0); pass(b, a, 1.6, 0, 0); pass(a, b, 0, 1.6, 0);
    pass(b, a4, 1, 0, 0); pass(a4, b4, 0, 1, 0); pass(b4, c, 1, 0, 0); pass(c, e, 0, 1, 0); pass(e, c, 1.8, 0, 0); pass(c, e, 0, 1.8, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(G.final.p);
    [[T.full, "uTex"], [b, "uNear"], [e, "uFar"]].forEach(([t, name], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(G.final.u[name], i); });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.activeTexture(gl.TEXTURE0);
  }

  let last = 0, time = parseFloat(params.get("t")) || 0;
  function frame(now) {
    requestAnimationFrame(frame);
    if (gl.isContextLost()) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016) * (reduced.matches ? 0.25 : 1);
    if (last) watchSpeed(now - last);
    last = now; time += dt;
    const ease = 1 - Math.exp(-dt * 2.2);
    pointer.ex += (pointer.x - pointer.ex) * ease; pointer.ey += (pointer.y - pointer.ey) * ease;
    step(dt, time);
    draw(time);
  }

  // If the device can't keep up, draw a little less sharply rather than stutter.
  let slow = 0;
  function watchSpeed(ms) {
    if (ms > 200) return;  // the tab was away
    slow = ms > 24 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45 && DPR > 1) { slow = 0; DPR = Math.max(1, DPR * 0.8); fit(); makeTargets(); }
  }
  function fit() { canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); }
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    fit();
    V = layout();
    growTree(); uploadTree(); makeTargets(); placeLife();
  }
  setupGL(); resize();
  let rt = 0;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => { setupGL(); resize(); });

  window.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { pointer.x = (e.clientX / W) * 2 - 1; pointer.y = (e.clientY / H) * 2 - 1; } });
  canvas.addEventListener("pointerdown", (e) => {
    // a tap sets off a thought at the nearest joint
    const x = mix(-V.half, V.half, e.clientX / W), y = mix(V.top, V.bottom, e.clientY / H);
    let best = null, bd = 1e9;
    for (const j of joints) { const k = D / (D - j.p[2]), d = Math.hypot(eye[0] + (j.p[0] - eye[0]) * k - x, eye[1] + (j.p[1] - eye[1]) * k - y); if (d < bd) { bd = d; best = j; } }
    if (!best) return;
    best.flare = 1.4; think(best.p);
    for (let i = 0; i < 14; i++) { const s = newSignal(best.from, Math.min(best.at, best.from.pts.length - 2), best.hue); s.speed *= 1.3; s.extra = true; signals.push(s); }
  });

  requestAnimationFrame(frame);
})();
