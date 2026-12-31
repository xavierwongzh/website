/* The Waterfall: a fall of light between two flowering cliffs. The water is thousands of real drops that run around whatever is
   in their way, so it parts around a hand. Koi try to swim up it, and now and then one slips over the top. In winter it is all ice and
   nothing runs: a tap breaks it where it lands, the pieces pile up on the pool, and the hole stays until the season turns. */
(function () {
  "use strict";

  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
  const lerp3 = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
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
  const hash2 = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  function noise2(x, y) {
    const i = Math.floor(x), j = Math.floor(y), u = smooth(0, 1, x - i), v = smooth(0, 1, y - j);
    return mix(mix(hash2(i, j), hash2(i + 1, j), u), mix(hash2(i, j + 1), hash2(i + 1, j + 1), u), v) * 2 - 1;
  }

  const params = new URLSearchParams(location.search);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const canvas = document.getElementById("falls");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  // Without WebGL 2 the page is a still picture, with no clock to turn.
  if (!gl) { document.documentElement.classList.add("still"); return; }

  const SEASONS = ["spring", "summer", "autumn", "winter"];
  // Seasons follow the visitor's date the same way Koi Valley does (southern-hemisphere time zones are flipped).
  function seasonFromDate(d) {
    let m = d.getMonth();
    try { if (/^(Australia|Pacific\/Auckland|America\/(Argentina|Santiago|Sao_Paulo|Montevideo)|Africa\/Johannesburg)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) m = (m + 6) % 12; } catch (e) {}
    return ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
  }
  let season = SEASONS.includes(params.get("season")) ? params.get("season") : seasonFromDate(new Date());

  let W = 0, H = 0, DPR = 1;
  const chance = params.has("t") ? rng(7) : Math.random;  // ?t=40 starts 40 seconds in, the same way every time

  /* ── layout ───────────────────────────────────────────────────────── */

  // World units. The water falls in the plane z = 0 from y = lip to the pool at y = 0, which runs toward the viewer.
  const D = 20;
  let V = null;
  function layout() {
    const aspect = W / H, tall = smooth(1.25, 0.6, aspect), height = mix(16.6, 19.4, tall), bottom = mix(-3.3, -4.5, tall), half = (height * aspect) / 2;
    const falls = Math.min(mix(4.9, 3.0, tall), half * 0.66), lip = mix(8.3, 9.6, tall);
    return {
      tall, half, bottom, top: bottom + height, falls, lip, eye: [0, mix(4.8, 5.4, tall), D],
      hand: mix(0.22, 0.34, tall), koi: mix(1.05, 1.0, tall),
      drops: Math.round(mix(30000, 17000, tall)),
      px: H / height,                               // css pixels to a unit, on the plane of the falls
    };
  }
  // the ground plane under a spot on the screen, and the plane of the falls behind it
  const toWorld = (x, y) => [(x / W) * 2 * V.half - V.half, V.top - (y / H) * (V.top - V.bottom)];
  function toPool(x, y) { const [wx, wy] = toWorld(x, y); if (wy > -0.05) return null; const f = V.eye[1] / (V.eye[1] - wy); return [wx * f, 0, D - D * f]; }

  /* ── the cliffs, the plants, the pool and the sky, all of it points ── */

  const KIND = { still: 0, hang: 1, grass: 2, star: 3, pool: 4, mist: 5, crack: 6, foam: 7, mote: 8, behind: 9, fly: 10, fall: 11, snow: 12, float: 13, ice: 14, rock: 15, edge: 16, deep: 17, cave: 18, shard: 19, bit: 20, drip: 21, splash: 22 };
  const INK = { deep: 0, mid: 1, foam: 2, accent: 3, leaf: 4, leaf2: 5, blossom: 6, rock: 7, rock2: 8, cream: 9, star: 10, wood: 11, pine: 12, pine2: 13, snow: 14, gold: 15 };
  let still = null, wall = null;   // the points, and the dark rock behind them as triangles

  const gorge = (y, side) => V.falls + 0.16 + 0.2 * noise2(y * 0.75, side * 9 + 3) + 0.1 * noise2(y * 2.3, side * 5) + 0.55 * smooth(2.4, -0.3, y);
  // the tops: a tall crag stands either side of the water, like a gate
  function rim(x) {
    const s = x < 0 ? -1 : 1, a = Math.abs(x) - V.falls, crag = smooth(-0.1, 0.35, a) * smooth(s < 0 ? 3.3 : 3, 0.5, a);
    return V.lip + (s < 0 ? 1.65 : 1.5) * crag + 0.28 * noise2(x * 1.1, 4) + 0.12 * noise2(x * 3.7, 8) - 0.35 * smooth(3, 8, a) + 0.5 * smooth(8, 13, a);
  }
  function rockZ(x, y) {
    const s = x < 0 ? -1 : 1, a = Math.abs(x) - gorge(y, s);
    const big = noise2(x * 0.55 + 7, y * 0.32), mid = 1 - Math.abs(noise2(x * 1.25 + 0.4 * noise2(y, 3), y * 0.42 + 20)), fine = 1 - Math.abs(noise2(x * 2.9, y * 1.1 + 40));
    const ledge = y * 0.62 + 0.9 * noise2(x * 0.4, 13), step = ledge - Math.floor(ledge);
    return -0.7 + 1.5 * smooth(0, 0.9, a) + 0.26 * Math.max(0, a) + 0.55 * big + 0.62 * mid * mid + 0.2 * fine + 0.34 * smooth(0.0, 0.16, step) * (1 - step) - 0.4 * smooth(-0.6, 0, y - rim(x));
  }

  // Every season grows from the same plan: the plants stand in the same places and only what they carry changes.
  // It is worked out bit by bit (each yield is a place to stop), so another season can be got ready without a hitch.
  function* buildScene(when) {
    const summer = when === "summer", autumn = when === "autumn", winter = when === "winter";
    // P decides where the plants stand and starts over for each side, so both sides are planted alike; R does the small things.
    let P = null, R = rng(20261229); const plan = (n) => { P = rng(n); }, out = [], { half, lip, falls, tall } = V;
    // place, then kind, colour, size, light, then phase, how far it can sway, how its dot is stretched
    const pt = (p, kind, ink, size, light, phase = 0, sway = 0, shape = 0) => out.push(p[0], p[1], p[2], kind, ink, size, light, phase, sway, shape);
    // the same for a dot of leaf: green turns in patches in autumn, and in winter half of it is gone and what faces up is white
    const green = (p, kind, ink, size, light, phase, sway, shape) => {
      if (autumn) { const v = noise2(p[0] * 0.8 + 3, p[1] * 0.75 + 50) + 0.7 * (hash2(p[0] * 9, p[1] * 9) - 0.5); if (v < -0.5) ink = ink === INK.leaf ? INK.pine : INK.pine2; else if (v > 0.22) ink = ink === INK.leaf ? INK.gold : INK.leaf2; else if (ink === INK.leaf2) ink = v < -0.05 ? INK.blossom : INK.gold; }
      if (winter) { const v = hash2(p[0] * 9, p[1] * 9); if (light > 0.42) { ink = INK.snow; light *= 0.62; size *= 1.1; } else if (v < 0.5) return; else light *= 0.8; }
      pt(p, kind, ink, size, light, phase, sway, shape);
    };
    const dense = mix(1, 0.86, tall), wide = half * 1.12;
    const lamp = [0, 3.8, 3.4];

    /* rock: rows of dots that follow the beds of the stone, lit by the water */
    const lit = (x, y) => {
      const e = 0.05, z = rockZ(x, y), n = norm([-(rockZ(x + e, y) - z) / e, -(rockZ(x, y + e) - z) / e, 1]), to = [lamp[0] - x, lamp[1] - y, lamp[2] - z], far = len(to);
      return [z, Math.max(0, dot(n, norm(to))) * Math.exp(-Math.max(0, far - 5) / 9) + 0.2 * Math.max(0, n[1]) * smooth(lip - 3, lip + 1.5, y), n[1]];
    };
    for (let y0 = -0.4; y0 < lip + 2.8; y0 += 0.105 / dense) for (let x = (yield, -wide); x < wide; x += 0.078 / dense) {
      const xx = x + (R() - 0.5) * 0.035, y = y0 + 0.5 * noise2(xx * 0.42, 31) + 0.09 * noise2(xx * 1.7, 5 + y0), s = xx < 0 ? -1 : 1;
      if (Math.abs(xx) < gorge(y, s) || y > rim(xx) - 0.03 || y < -0.05) continue;
      const [z, l, flat] = lit(xx, y);
      // snow lies where the stone faces up
      if (winter && flat + 0.35 * noise2(xx * 0.8, y * 0.9 + 80) > 0.42) { pt([xx, y, z + 0.04], KIND.rock, INK.snow, 1.5 + 0.5 * R(), 0.16 + 0.5 * R() * clamp(flat, 0, 1), 0, 0, 1); continue; }
      if (l * (0.75 + 0.6 * noise2(xx * 1.3, y * 1.3 + 9)) < 0.05 + 0.2 * R()) continue;
      pt([xx, y, z], KIND.rock, R() < 0.2 + 0.5 * l ? INK.rock2 : INK.rock, 1.2 + 0.6 * l, 0.16 + 1.5 * l * l, 0, 0, 1);
    }
    // the rock behind the water, seen only where a hand opens it
    if (!winter) for (let y0 = 0.1; y0 < lip - 0.2; y0 += 0.12 / dense) for (let x = (yield, -falls); x < falls; x += 0.085 / dense) {
      const xx = x + (R() - 0.5) * 0.03, y = y0 + 0.16 * noise2(xx * 0.9, 31 + y0 * 0.2), crack = 1 - Math.abs(noise2(xx * 1.4 + 0.5 * noise2(y, 3), y * 0.6 + 60)), l = crack * crack * (0.55 + 0.45 * noise2(xx * 2.6, y * 1.9));
      if (l > 0.16 + 0.25 * R()) pt([xx, y, -0.7], KIND.behind, R() < 0.3 ? INK.rock2 : INK.rock, 1.25, 0.7 * l, 0, 0, 1);
    }
    /* the edges: a bright broken line along the tops and down both sides of the water */
    for (let x = -wide; x < wide; x += 0.052) if (Math.abs(x) > gorge(rim(x), x < 0 ? -1 : 1)) pt([x, rim(x) + 0.02 * (R() - 0.5), rockZ(x, rim(x)) + 0.05], KIND.rock, INK.rock2, 1.7, 0.4 + 0.6 * R() * smooth(11, 1, Math.abs(x) - falls), 0, 0, R() < 0.4 ? 2 : 0);
    for (const s of [-1, 1]) for (let y = 0; y < rim(s * (falls + 0.4)); y += 0.05) { const x = s * (gorge(y, s) + 0.02); if (y < rim(x)) pt([x, y, rockZ(x, y) + 0.1], KIND.rock, INK.rock2, 1.7, 0.45 + 0.5 * R(), 0, 0, 2); }

    /* plants. A leaf is a few dots along a curve, bright on the side the light comes from. */
    const leaf = (p, dir, long, ink, light, phase, sway, kind) => {
      const n = 4, side = norm(cross(dir, [0, 0, 1]));
      for (let k = 0; k <= n; k++) for (const q of [-1, 0, 1]) {
        const t = k / n, w = Math.sin(t * Math.PI) * long * 0.2 * q;
        if (q && (k === 0 || k === n)) continue;
        green(add(add(add(p, dir, long * t), side, w), [0, -1, 0], long * 0.35 * t * t), kind, q ? ink : INK.leaf2, 1.15, light * (q > 0 ? 0.95 : q ? 0.5 : 0.7), phase, sway);
      }
    };
    const flower = (p, r, light, phase, sway, kind, ink = INK.blossom) => {
      light *= mix(1, 0.66, tall);   // on a phone the cliffs are narrow and the flowers crowd together
      const a0 = R() * TAU, tilt = 0.55 + 0.45 * R();
      if (autumn) {
        // a maple leaf in place of the flower: five points, the middle one longest, and a stalk
        const c = R(), tone = c < 0.45 ? INK.blossom : c < 0.72 ? INK.gold : c < 0.9 ? INK.leaf2 : INK.leaf; r *= 1.5;
        for (let q = -2; q <= 2; q++) for (let k = 1; k <= 4; k++) { const a = a0 + q * 0.62, l = r * [1.1, 0.9, 0.55][Math.abs(q)] * k / 4; pt([p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l * tilt, p[2] + 0.05], kind, tone, 1.4 - 0.1 * k, light * (0.72 - 0.09 * k), phase, sway); }
        pt([p[0] - Math.cos(a0) * r * 0.4, p[1] - Math.sin(a0) * r * 0.4 * tilt, p[2] + 0.05], kind, INK.gold, 1.1, light * 0.5, phase, sway);
        return;
      }
      if (summer) { if (R() < 0.45) return; ink = R() < 0.6 ? INK.blossom : INK.accent; light *= ink === INK.accent ? 0.6 : 1; }
      // in winter a red camellia here and there, and snow where the rest were
      if (winter && R() > 0.13) { for (let k = 0; k < 7; k++) pt([p[0] + (R() - 0.5) * r * 2, p[1] + R() * r * 0.8, p[2]], kind, INK.snow, 1.5, light * (0.16 + 0.3 * R()), phase, sway); return; }
      if (winter) ink = INK.blossom;
      for (let q = 0; q < 5; q++) for (let k = 1; k <= 3; k++) for (const o of k === 3 ? [-0.28, 0.28] : [0]) { const a = a0 + (q / 5) * TAU + o; pt([p[0] + Math.cos(a) * r * k / 3, p[1] + Math.sin(a) * r * tilt * k / 3, p[2] + 0.05], kind, ink, 1.35, light * (0.3 + 0.16 * k), phase, sway); }
      pt([p[0], p[1], p[2] + 0.07], kind, INK.cream, 1.6, light * 0.8, phase, sway);
    };
    // moss and small flowers bunch along both edges of the water and on the ledges
    const clump = (x, y, r, flowers) => {
      const n = Math.round(230 * r * dense);
      for (let i = 0; i < n; i++) {
        const a = R() * TAU, q = Math.pow(R(), 0.6) * r, px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * 0.75 - 0.35 * r * R(), s = px < 0 ? -1 : 1;
        if (py < 0.02 || py > rim(px) + 0.12 || Math.abs(px) < gorge(py, s) - 0.22) continue;
        const z = rockZ(px, py) + 0.2 + 0.25 * (1 - q / r), up = 0.5 + 0.5 * Math.sin(a), away = R() < 0.5 ? -1 : 1;
        if (i % 9 === 0) leaf([px, py, z], norm([away * 0.8, 0.6, 0.3]), 0.16 + 0.14 * R(), INK.leaf, 0.35 + 0.65 * up, R() * TAU, 0.03, KIND.grass);
        else green([px, py, z], KIND.still, R() < 0.3 ? INK.leaf2 : INK.leaf, 1.1 + 0.6 * R(), 0.14 + 0.8 * up * R());
      }
      for (let i = 0; i < flowers; i++) {
        const a = R() * TAU, q = R() * r * 0.95, px = x + Math.cos(a) * q, py = Math.max(0.1, y + Math.sin(a) * q * 0.75), s = px < 0 ? -1 : 1;
        if (Math.abs(px) < gorge(py, s) - 0.25 || py > rim(px) + 0.2) continue;
        flower([px, py, rockZ(px, py) + 0.5], 0.07 + 0.06 * R(), 0.7 + 0.4 * R(), R() * TAU, 0.02, KIND.grass, R() < 0.22 ? INK.accent : INK.blossom);
      }
    };
    for (const s of [-1, 1]) {
      plan(31);
      for (let y = 0.35; y < lip + 1.3; y += 0.55 + 0.75 * P()) yield clump(s * (gorge(y, s) + 0.12 + 0.3 * P()), y + 0.2 * R(), 0.34 + 0.42 * P() * P() + 0.12, 3 + Math.floor(P() * 5));
      for (let i = 0; i < 13; i++) { const x = s * (falls + 0.9 + P() * (half - falls)) + 0.4 * (R() - 0.5), top = P() < 0.4, y = 0.4 + P() * (lip - 1); yield clump(x, top ? rim(x) - 0.1 : y, 0.3 + 0.35 * P(), 2 + Math.floor(P() * 4)); }
    }
    /* ferns: arching fronds from one root, each with leaflets down both sides that shorten toward the tip */
    const fern = (x, y, size) => {
      const s = x < 0 ? -1 : 1, z = rockZ(x, y) + 0.4, n = 5 + Math.floor(R() * 3), phase = R() * TAU; if (Math.abs(x) < gorge(y, s) - 0.1 || y > rim(x) + 0.1) return;
      for (let i = 0; i < n; i++) {
        const a = mix(-0.35, Math.PI + 0.35, (i + 0.6 * R()) / (n - 0.4)), l = size * (0.8 + 0.75 * R()), bow = 0.2 + 0.4 * R(), lit = i % 2 ? 0.3 + 0.2 * R() : 0.6 + 0.3 * R(), at = (t) => [x + Math.cos(a) * l * t, y + Math.sin(a) * l * t * 0.95 - bow * l * t * t, z + 0.25 * t * R()];
        for (let t = 0.06; t <= 1; t += 0.062 / Math.max(0.5, l)) {
          const p = at(t), q = at(t + 0.03), d = norm([q[0] - p[0], q[1] - p[1], 0]), w = l * 0.13 * Math.pow(Math.sin(Math.PI * (0.1 + 0.9 * Math.pow(t, 0.8))), 0.8);
          green(p, KIND.grass, INK.leaf, 1.1, 0.4 * lit, phase + t, 0.07 * t * l);
          for (const o of [-1, 1]) for (let k = 1; k <= 3; k++) { const e = w * k / 3; green([p[0] + (-d[1] * o + d[0] * 0.55) * e, p[1] + (d[0] * o + d[1] * 0.55) * e - 0.1 * e, p[2]], KIND.grass, k === 3 || t > 0.8 ? INK.leaf2 : INK.leaf, 1.1, lit * (0.05 + 0.65 * t + (d[0] * o > 0 ? 0.3 : 0)), phase + t, 0.07 * t * l); }
        }
      }
    };
    /* ivy: small leaves that creep over the stone in patches, thickest by the water and on the ledges */
    const ivy = function* (s) {
      const span = Math.min(half * 1.08 - falls, 11);
      for (let i = 0; i < 95 * span * (lip + 1) * dense; i++) {
        if (i % 400 === 0) yield;
        const y = 0.1 + R() * (lip + 1.6), a = span * Math.pow(R(), 1.25), x = s * (gorge(y, s) + a); if (y > rim(x) - 0.02) continue;
        const patch = noise2(Math.abs(x + 0.4) * 0.62 + 40, y * 0.5 + 7) + 0.45 * noise2(x * 1.9, y * 1.6 + 70) + 0.35 * smooth(1.6, 0, a) + 0.3 * smooth(1.2, 0, rim(x) - y);
        if (patch < 0.3 + 0.25 * R()) continue;
        const z = rockZ(x, y) + 0.22, turn = R() * TAU, l = 0.3 + 0.7 * R() * smooth(0.2, 0.9, patch), r = 0.035 + 0.03 * R();
        for (let k = 0; k < 4; k++) green([x + Math.cos(turn + k * 1.57) * r, y + Math.sin(turn + k * 1.57) * r * 0.8, z], KIND.grass, k ? INK.leaf : INK.leaf2, 1.1, l * (k ? 0.38 : 0.66), x + y, 0.012);
      }
    };
    /* bushes in full flower, round and lit from above */
    const bush = (x, y, r, ink) => {
      const s = x < 0 ? -1 : 1, z = rockZ(x, y) + 0.45, inside = (px, py) => Math.abs(px) > gorge(py, s) - 0.3 && py > 0.05;
      for (let i = 0; i < 420 * r * dense; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r, px = x + Math.cos(a) * q * 1.25, py = y + Math.sin(a) * q * 0.8; if (inside(px, py)) green([px, py, z], KIND.grass, R() < 0.3 ? INK.leaf2 : INK.leaf, 1.15, 0.12 + 0.5 * R() * (0.5 + 0.5 * Math.sin(a)), px, 0.015); }
      // in summer they are hydrangeas: round heads of many small flowers
      if (summer) for (let i = 0; i < 24 * r * dense; i++) {
        const a = R() * TAU, q = Math.sqrt(R()) * r, px = x + Math.cos(a) * q * 1.15, py = y + Math.sin(a) * q * 0.75, h = 0.13 + 0.07 * R(), bright = (0.3 + 0.4 * (0.5 + 0.5 * (py - y) / (r * 0.8))) * mix(1, 0.75, tall), tone = ink === INK.accent ? INK.accent : INK.blossom;
        if (inside(px, py)) for (let k = 0; k < 46; k++) { const b = k * 2.4, d = Math.sqrt((k + 0.5) / 46), u = Math.sin(b) * d; pt([px + Math.cos(b) * d * h, py + u * h * 0.85, z + 0.15 + 0.1 * (1 - d)], KIND.grass, k % 9 ? tone : INK.accent, 1.3, bright * (0.42 + 0.5 * u + 0.25 * (1 - d)), px, 0.015); }
      }
      else for (let i = 0; i < 48 * r * dense; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r, px = x + Math.cos(a) * q * 1.2, py = y + Math.sin(a) * q * 0.78, up = 0.5 + 0.5 * (py - y) / (r * 0.8); if (inside(px, py)) flower([px, py, z + 0.1], 0.065 + 0.05 * R(), 0.2 + 0.5 * up, px, 0.015, KIND.grass, ink); }
    };
    /* icicles: round, tapering, lit down one side */
    const hanging = [];   // those on the cliffs can be knocked off: where each one is, and which dots are its own
    const icicle = (x, y, z, long, wide, kind) => {
      if (kind === KIND.drip) hanging.push({ x, y, z, long, wide, at: out.length / 10, n: 0 });
      for (let d = 0; d < long; d += 0.036) { const t = d / long, w = wide * Math.pow(1 - t, 0.8); for (const q of [-1, -0.7, -0.3, 0.4, 1]) if (t < 0.85 || q === -0.3) pt([x + w * q + 0.012 * Math.sin(d * 9), y - d, z], kind, q < -0.5 ? INK.snow : INK.mid, 1.3, (q === -1 ? 0.95 : q === -0.7 ? 0.6 : q === 1 ? 0.5 : 0.2) * (0.75 + 0.25 * Math.sin(d * 7 + x * 20)), x, 0, 2); }
      pt([x, y - long, z], kind, INK.snow, 1.6, 0.9, x);
      if (kind === KIND.drip) { const h = hanging[hanging.length - 1]; h.n = out.length / 10 - h.at; }
    };
    /* wisteria: long tapering bunches of blossom that hang in groups under a roof of leaves. Leaves alone in summer and
       autumn, icicles in winter. */
    const wisteria = (x, y, wide2, n) => {
      const s = x < 0 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const u = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, px = x + u * wide2 + 0.08 * (R() - 0.5), y0 = y + 0.12 * (1 - u * u) + 0.12 * R(), l = (0.65 + 0.75 * R()) * (1.15 - 0.35 * u * u), z = rockZ(px, Math.min(y0, rim(px) - 0.1)) + 0.6 + 0.3 * R(), phase = px * 0.6, lit = 0.55 + 0.5 * R(), ink = R() < 0.3 ? INK.accent : INK.blossom;
        if (Math.abs(px) < gorge(y0, s) - 0.55) continue;
        if (winter) { icicle(px, Math.min(y0, rim(px) - 0.3), z, l * 0.8, 0.05 + 0.03 * R(), KIND.drip); continue; }
        for (let k = 0; k < 5; k++) leaf([px, y0 + 0.05, z + 0.05], norm([R() * 2 - 1, 0.3 - 0.7 * R(), 0.2]), 0.18 + 0.12 * R(), INK.leaf, 0.5, phase, 0.02, KIND.hang);
        for (let k = 0; k < 95 * l; k++) { const t = Math.pow(R(), 0.8), r = 0.135 * Math.pow(1 - t, 0.65) * Math.sqrt(R()), a = R() * TAU, edge = Math.cos(a); (summer || autumn ? green : pt)([px + edge * r, y0 - t * l, z + Math.sin(a) * r], KIND.hang, summer || autumn ? (R() < 0.3 ? INK.leaf2 : INK.leaf) : t > 0.82 && R() < 0.5 ? INK.leaf2 : R() < 0.05 ? INK.cream : ink, 1.3, lit * mix(0.62, 0.45, tall) * (0.4 + 0.35 * edge * -s + 0.4 * (1 - t)), phase - t * l * 0.4, 0.06 * t * l + 0.01); }
      }
    };
    for (const s of [-1, 1]) {
      const reach = half - falls; plan(57); yield* ivy(s);
      for (let y = 0.7; y < lip + 0.6; y += 0.95 + 0.7 * P()) yield fern(s * (gorge(y, s) + 0.1 + 0.35 * P()), y, 0.5 + 0.4 * P());
      for (let i = 0; i < Math.round(mix(17, 7, tall)); i++) { const x = s * (falls + 0.8 + P() * reach) + 0.6 * (R() - 0.5), top = P() < 0.3, y = 0.5 + P() * (lip - 1.2); yield fern(x, top ? rim(x) - 0.05 : y, 0.55 + 0.5 * P()); }
      for (let i = 0; i < Math.round(mix(8, 4, tall)); i++) { const x = s * (falls + 0.55 + (i + P() * 0.8) / mix(8, 4, tall) * reach); yield bush(x, 0.8 + ((i * 0.37 + 0.2 * P()) % 1) * (lip - 2.4) + 0.5 * (R() - 0.5), 0.34 + 0.26 * P(), i % 4 === 1 ? INK.accent : INK.blossom); }
      for (let i = 0; i < Math.round(mix(7, 4, tall)); i++) { const x = s * (falls + 0.5 + (i + 0.6 * P()) / mix(7, 4, tall) * reach); yield wisteria(x, i % 2 ? rim(x) + 0.05 : lip * (0.45 + 0.4 * P()) + 0.4 * (R() - 0.5), 0.45 + 0.3 * P(), 5 + Math.floor(P() * 4)); }
    }
    // vines hang from the tops, some in curtains, and end in flowers
    const vine = (x, drop, near) => {
      const y0 = rim(x), z = rockZ(x, y0 - 0.2) + 0.45 + near, phase = x * 0.55 + R(), bend = (R() - 0.5) * 0.35, f = 7 * R();
      for (let d = 0; d < drop; d += 0.07) {
        const t = d / drop, sway = 0.05 * d, px = x + bend * t + 0.07 * Math.sin(d * 2.2 + f), p = [px, y0 - d, z], l = (0.45 + 0.55 * (0.5 + 0.5 * Math.sin(d * 3 + f))) * (near > 0.3 ? 1 : 0.7);
        pt(p, KIND.hang, winter ? INK.wood : INK.leaf, 1.1, 0.4 * l, phase - d * 0.35, sway);
        if (R() < (winter ? 0.2 : 0.62)) leaf(p, norm([R() < 0.5 ? -1 : 1, -0.35 + 0.5 * R(), 0.2]), (0.1 + 0.13 * R()) * (1.1 - 0.4 * t), INK.leaf, l, phase - d * 0.35, sway, KIND.hang);
        if (t > 0.55 && R() < 0.42 * t || d + 0.07 >= drop) flower([px + (R() - 0.5) * 0.2, y0 - d, z + 0.1], 0.055 + 0.055 * R(), 0.95, phase - d * 0.35, sway, KIND.hang);
      }
    };
    for (const s of [-1, 1]) {
      plan(83);
      for (let a = 0.35; a < half * 1.15 - falls; a += 0.2 + 0.7 * P() * P()) { const x = s * (falls + a), group = 0.5 + 0.5 * noise2((falls + a + 0.15 * s) * 0.9, 77), go = P(), l = P(), m = P(), near = P(); if (go < 0.35 + 0.75 * group) yield vine(x, 0.7 + (3.6 * group + 1.2 * l) * (0.5 + 0.5 * m), near * 0.7); }
      // and a few lean out over the water itself
      for (let i = 0; i < 4; i++) { const x = s * (falls + 0.16 + 0.12 * i); vine(x, 1.4 + 2.6 * P(), 0.6); }
    }
    // a pine on each crag, leaning over the drop
    const pine = (x, s, size) => {
      const y0 = rim(x) - 0.15, trunk = (t) => [x + s * size * (1.5 * t * t - 0.35 * Math.sin(t * 5)), y0 + size * (1.75 * t - 0.25 * t * t), 1.2];
      for (let t = 0; t <= 1; t += 0.012) { const w = 0.085 * size * (1.25 - t); for (let q = -2; q <= 2; q++) pt(add(trunk(t), [w * q * 0.5, 0, 0.02 * q]), KIND.still, INK.wood, 1.15, 0.12 + 0.2 * (q * -s + 2) / 4 + 0.1 * R()); }
      for (const [t, dx, dy, r] of [[0.45, -0.8, 0.12, 0.62], [0.62, 0.75, -0.05, 0.6], [0.78, -0.5, 0.35, 0.62], [0.9, 0.95, 0.12, 0.72], [1, 0.2, 0.42, 0.66]]) {
        const a = trunk(t), c = add(a, [dx * size * s, dy * size, 0.1]), n = Math.round(430 * r * size * dense);
        for (let k = 0; k <= 10; k++) { const b = lerp3(a, c, k / 10); b[1] -= 0.1 * size * Math.sin((k / 10) * Math.PI); pt(b, KIND.still, INK.wood, 1.2, 0.4); }
        for (let i = 0; i < n; i++) {
          // each pad is a flat cloud: needles fan upward from a level floor
          const u = R() * 2 - 1, q = Math.sqrt(1 - u * u), bump = 0.72 + 0.28 * Math.abs(Math.sin(u * 5 + t * 9)), h = Math.pow(R(), 0.7) * q * bump;
          pt([c[0] + u * r * size, c[1] + (h * 0.42 - 0.05) * r * size, c[2] + (R() - 0.5) * 0.5], KIND.grass, winter && h > 0.6 * q ? INK.snow : h > 0.55 * q ? INK.pine2 : INK.pine, 1.15, (0.1 + 0.85 * Math.pow(h, 1.4) + 0.1 * R()) * (winter && h > 0.6 * q ? 0.7 : 1), t * 4 + u, 0.015, 2);
        }
      }
    };
    pine(-(falls + 1.35), 1, mix(1, 0.78, tall)); if (half - falls > 3) pine(falls + 1.7, -1, 0.9);

    /* banks: grass and flowers at the feet of the cliffs, coming forward to both corners */
    for (const s of [-1, 1]) for (let i = (plan(19), 0); i < 330 * dense; i++) {
      const z = 0.8 + 7.6 * Math.pow(P(), 0.8), f = (D - z) / D, edge = mix(falls + 0.7, half * f * 0.98, smooth(0, 8.4, z) * mix(0.62, 0.8, tall)), x = s * (edge + P() * P() * (half * 1.05 - edge * f) * 1.1);
      const tuft = 0.5 + 0.5 * noise2(Math.abs(x) * 1.4 + 0.2 * s, z * 1.2 + 9); if (tuft < 0.4) continue;
      if ((half - Math.abs(x) / f) * V.px < 350 && (V.eye[1] - V.eye[1] / f - V.bottom) * V.px < 110) continue;   // nothing grows through the title or the clock
      const h = (0.3 + 0.75 * R()) * tuft * mix(1, 0.85, tall), lean = (R() - 0.5) * 0.9, phase = x * 0.8 + z, n = Math.ceil(h / 0.055), shade = 0.35 + 0.65 * smooth(13, 3, Math.abs(x));
      for (let k = 0; k <= n; k++) { const t = k / n; green([x + lean * h * t * t, h * (t - 0.18 * Math.abs(lean) * t * t), z], KIND.grass, t > 0.6 ? INK.leaf2 : INK.leaf, 1.25, (0.12 + 0.75 * t) * shade, phase, 0.1 * h * t * t, 2); }
      if (R() < 0.26) flower([x + lean * h, h, z + 0.05], 0.07 + 0.05 * R(), 0.95 * shade + 0.1, phase, 0.1 * h, KIND.grass, R() < 0.25 ? INK.accent : INK.blossom);
    }

    /* the pool: rows of dots, evenly spaced on screen, that ride on the waves; and foam that drifts off the foot of the falls */
    yield;
    if (winter) {
      // the edge of the falls hangs in icicles, ice has built up at the foot, and snow lies along both banks and the tops
      const ice = rng(77);
      for (let x = -falls * 0.97; x < falls * 0.97; x += 0.13 + 0.16 * ice()) { const l = ice() * ice(); icicle(x, lip + 0.04, 0.4, 0.35 + 2.3 * l, 0.045 + 0.06 * l, KIND.ice); }
      // Behind the face there is a second sheet of ice, bluer, in broad ribs, and behind that a dry hollow with icicles of its
      // own. Neither is seen until the ice in front is broken.
      for (let y = 0.05; y < lip; y += 0.062) { yield; for (let x = -falls; x < falls; x += 0.046) {
        const xx = x + (ice() - 0.5) * 0.03, yy = y + (ice() - 0.5) * 0.05, rib = (xx + 0.12 * noise2(xx * 1.2, yy * 0.5)) * 2.9, u = (rib - Math.floor(rib)) * 2 - 1, k = Math.pow(0.5 - 0.5 * u, 2.2), step = yy * 0.55 + 0.5 * noise2(Math.floor(rib) * 1.7, 9), drip = step - Math.floor(step);
        pt([xx, yy, -0.36 + 0.12 * Math.sqrt(1 - u * u)], KIND.deep, k > 0.8 ? INK.foam : ice() < 0.45 + 0.5 * k ? INK.mid : INK.deep, 1.7, (0.95 + 2.2 * k + 0.4 * ice()) * (0.6 + 0.6 * drip), x, 0, 2);
      } }
      for (let y = 0.7; y < lip; y += 0.62) { yield; for (let x = -falls + 0.1 * ice(); x < falls; x += 0.12 + 0.16 * ice()) icicle(x, y + 0.3 * noise2(x * 1.3, y), -0.6, 0.2 + 0.5 * ice() * ice(), 0.03 + 0.03 * ice(), KIND.cave); }
      for (let i = 0; i < 1500 * dense; i++) { const x = (ice() * 2 - 1) * falls * 1.02, h = (0.4 + 0.3 * noise2(x * 1.6, 91)) * Math.pow(ice(), 1.6); pt([x, h, 0.4 + (0.5 + 0.5 * noise2(x * 1.1, 47)) * (0.7 - h) + 0.12 * ice()], KIND.ice, ice() < 0.6 ? INK.snow : INK.foam, 1.4, 0.2 + 0.45 * ice(), x, 0, 1); }
      for (const s of [-1, 1]) for (let i = 0; i < 1500 * dense; i++) { const z = 8.6 * ice(), f = (D - z) / D, x = s * mix(falls + 0.45 - 0.05 * z, half * f * 1.05, Math.pow(ice(), 0.7) * 0.9 + 0.1), low = noise2(x * 0.9, z * 0.8 + 5); if (low < -0.25) continue; pt([x, 0.06 + 0.1 * low, z], KIND.rock, INK.snow, 1.5, 0.12 + 0.34 * ice() * (0.6 + low), 0, 0, 1); }
      for (let x = -wide; x < wide; x += 0.03) if (Math.abs(x) > gorge(rim(x), x < 0 ? -1 : 1) - 0.05) { const h = 0.16 + 0.1 * noise2(x * 1.4, 61); for (let k = 0; k < 3; k++) { const t = ice(); pt([x, rim(x) - 0.06 + h * t, rockZ(x, rim(x)) + 0.3], KIND.rock, INK.snow, 1.5, 0.15 + 0.5 * t * ice() + (t > 0.85 ? 0.25 : 0), 0, 0, 1); } }
    }
    /* the hollow behind the frozen falls, with a faint glow deep inside. It is only seen where the ice is broken. Each dot is pushed back along the line from the eye, so the hollow sits exactly behind the falls. */
    if (winter) {
      const G2 = rng(88), midY = lip * 0.44, inside = (x, y, z) => { const f = (D - z) / D; return [V.eye[0] + (x - V.eye[0]) * f, V.eye[1] + (y - V.eye[1]) * f, z]; };
      // rings of rock, one behind another, each a little smaller and closer to the glow. The same bumps run through them all, so they read as walls.
      const wall3 = (a, t) => { const c = Math.cos(a), q = Math.sin(a), bump = 1 + 0.13 * noise2(c * 2.2 + 5, q * 2.2 + t * 1.6) + 0.08 * noise2(c * 6 + 9, q * 6 + t * 3) , k = Math.pow(1 - t, 0.85) * bump; return [c * Math.pow(Math.abs(c), -0.35) * falls * 1.12 * k + 0.35 * t * Math.sin(t * 4), midY + q * Math.pow(Math.abs(q), -0.35) * (q > 0 ? lip - midY : midY) * 1.15 * k - 0.3 * t, -0.85 - 3.6 * t]; };
      for (let t = 0; t < 0.97; t += 0.017 + 0.012 * (1 - t)) { yield; const n = Math.round((falls + lip) * 2.1 * (1 - t) * 19 + 14); for (let i = 0; i < n; i++) {
        const a = ((i + 0.4 * G2()) / n) * TAU, p = wall3(a, t), u = wall3(a + 0.03, t), v = wall3(a - 0.03, t); if (Math.abs(p[0]) > falls || p[1] < 0.03 || p[1] > lip - 0.03) continue;
        // lit from the back: whatever leans in toward the glow is brighter, and it fades toward the mouth
        const turn = Math.hypot(u[0], u[1] - midY) - Math.hypot(v[0], v[1] - midY), l = (0.1 + 0.95 * t * t + 0.16 * t) * clamp(0.75 - turn * 5, 0.25, 1.5) * (0.8 + 0.4 * G2()) * (0.18 + 1.25 * Math.pow(1 - Math.abs(noise2(p[0] * 1.5 + 0.6 * noise2(p[1] * 1.3, t * 6), p[1] * 1.1 + t * 4)), 2.2));
        pt(inside(p[0], p[1], p[2]), KIND.behind, t > 0.62 && G2() < 0.4 ? INK.foam : G2() < 0.25 + t ? INK.mid : G2() < 0.6 ? INK.deep : INK.rock, 1.25 + 0.3 * t, 1.1 * l, 0, 0, 0);
      } }
      // the glow itself, soft and small, and teeth of stone hanging in front of it
      // the glow is strongest in the middle, and a little of it reaches everywhere
      for (let y = 0.3 - midY; y <= lip - midY - 0.3; y += 0.24) for (let x = 0.2 - falls; x <= falls - 0.2; x += 0.24) { const q = Math.max(0.75, Math.exp(-(x * x) / 0.9 - (y * y) / 1.9)); pt(inside(x + 0.1 * G2(), midY + y + 0.1 * G2(), -4.3), KIND.behind, G2() < 0.2 ? INK.mid : INK.deep, 26, 0.2 * q, 0, 0, 5); }
      for (let i = 0; i < 30; i++) { const x = (G2() * 2 - 1) * falls * 0.92, y = midY + (lip - midY) * Math.sqrt(1 - Math.pow(x / falls, 2)) * (0.72 + 0.3 * G2()), l = 0.4 + 1.3 * G2() * G2(), w = 0.06 + 0.08 * G2(); for (let d = 0; d < l; d += 0.045) for (const q of [-1, -0.7, -0.3, 0.3, 1]) { const e = q * (x > 0 ? 1 : -1); pt(inside(x + q * w * Math.pow(1 - d / l, 0.7), Math.min(y, lip - 0.1) - d, -1.3), KIND.behind, e > 0 ? INK.rock : INK.mid, 1.3, e < -0.9 ? 0.8 : e < 0 ? 0.35 : 0.12, 0, 0, 0); } }
    }
    // what stays the same all year is drawn from its own numbers, so that it holds still when the season turns
    R = rng(515);
    const eyeY = V.eye[1], rows = Math.round(mix(40, 46, tall));
    for (let j = 0; j < rows; j++) {
      const yp = mix(-0.06, V.bottom * 1.12, Math.pow(j / rows, 1.12)), f = eyeY / (eyeY - yp), z = D - D * f, reach = half * f * 1.04, gap = 0.115 * f;
      for (let x = -reach; x < reach; x += gap) pt([x + (R() - 0.5) * gap * 0.3, 0, z], KIND.pool, R() < 0.4 ? INK.foam : INK.mid, 1.35, 0.5 + 0.5 * R(), R() * TAU, j, 1);
    }
    for (let i = 0; i < 2600 * dense; i++) pt([(R() * 2 - 1) * falls * 1.06, 0, 0.05], KIND.foam, R() < 0.18 ? INK.accent : INK.foam, 1.3, 0.5 + 0.6 * R(), R(), R(), 1);
    for (let i = 0; i < 46; i++) pt([(R() * 2 - 1) * falls * 1.02, 0.1 + 0.7 * R(), 0.3 + 0.6 * R()], KIND.mist, R() < 0.2 ? INK.accent : INK.mid, 60 + 60 * R(), 0.02 + 0.02 * R(), R() * TAU, 0.4);

    /* the sky: stars; and on the air petals, fireflies, maple leaves or snow */
    for (let i = 0; i < 260; i++) pt([(R() * 2 - 1) * half * 1.45, mix(lip - 1, V.top * 1.25, Math.sqrt(R())), -7], KIND.star, INK.star, 1 + 1.5 * R() * R(), 0.25 + 0.75 * R(), R() * TAU);
    if (summer) for (let i = 0; i < 90 * dense; i++) { const s = i % 2 ? 1 : -1, out2 = R() < 0.6; pt([out2 ? s * (falls + (half - falls) * R()) : (R() * 2 - 1) * half, 0.3 + Math.pow(R(), 1.3) * lip, 1.2 + 4 * R()], KIND.fly, INK.gold, 2.6 + 1.2 * R(), 0.8 + 0.6 * R(), R() * 40, R()); }
    else if (autumn) {
      for (let i = 0; i < 84 * dense; i++) pt([(R() * 2 - 1) * half, R() * (lip + 1), 1 + 4 * R()], KIND.fall, [INK.blossom, INK.gold, INK.leaf2, INK.leaf][Math.floor(R() * 4)], 5 + 2.5 * R(), 0.5 + 0.3 * R(), R() * 40, R());
      for (let i = 0; i < 95 * dense; i++) { const z = 0.9 + 6.4 * Math.pow(R(), 0.8), f = (D - z) / D, u = R() * 2 - 1; pt([Math.sign(u) * Math.pow(Math.abs(u), 0.7) * half * f, 0, z], KIND.float, [INK.blossom, INK.gold, INK.leaf2, INK.leaf][Math.floor(R() * 4)], 5 + 2 * R(), 0.4 + 0.3 * R(), R() * 40, R()); }
    }
    else if (winter) for (let i = 0; i < 620 * dense; i++) pt([(R() * 2 - 1) * half * 1.1, R() * V.top, -1 + 9 * R()], KIND.snow, INK.snow, 1.2 + 1.5 * R() * R(), 0.3 + 0.5 * R(), R() * 40, R());
    else for (let i = 0; i < 110 * dense; i++) pt([(R() * 2 - 1) * half, R() * (lip + 1), 1 + 4 * R()], KIND.mote, R() < 0.75 ? INK.blossom : INK.accent, 1.7 + R(), 0.6 + 0.5 * R(), R() * 40, R());
    const points = new Float32Array(out); points.hanging = hanging; return points;
  }
  function buildWall() {
    const { half, lip, falls } = V, wide = half * 1.12;

    /* the rock itself, near black, so that nothing shows through it */
    const tri = [], quad = (a, b, c, d) => tri.push(...a, ...b, ...c, ...b, ...d, ...c);
    for (const s of [-1, 1]) {
      const nx = 90, ny = 44, at = (i, j) => { const u = i / nx, y1 = rim(s * (falls + 0.4 + u * u * (wide - falls))), y = mix(-0.6, y1, j / ny), x = s * mix(gorge(y, s), wide * 1.05, Math.pow(u, 1.5)); return [x, Math.min(y, rim(x)), rockZ(x, Math.min(y, rim(x))) - 0.07]; };
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) quad(at(i, j), at(i + 1, j), at(i, j + 1), at(i + 1, j + 1));
    }
    // its top edge lines up, as seen from the eye, with the edge the water comes over
    const back = -4.8, far = (D - back) / D, brink = V.eye[1] + (lip - 0.04 - V.eye[1]) * far, w = (falls + 0.9) * far;
    quad([-w, -4, back], [w, -4, back], [-w, brink, back], [w, brink, back]);
    wall = new Float32Array(tri);
  }

  /* ── the koi's shape ──────────────────────────────────────────────── */

  // A creature is modelled once around a straight spine. Each point keeps how far along the spine it sits (s, 0 at the head
  // to 1 at the tail) and how far forward (f), up (u) and out to the side (w) from there. The spine itself moves every frame.
  const SKIN = 0, FIN = 2, LIP = 3, EYE = 4;
  function model(long) {
    const pts = [], tri = [];
    const put = (list, p, n, size, tone, light, flex, phase) => list.push(p[0], p[1], p[2], p[3], n[0], n[1], n[2], size, tone, light, flex, phase);
    const flat = (p) => [p[1] - p[0] * long, p[2], p[3]];
    // A rounded skin: fn(t, a) gives a place for t along and a around. Hull triangles hide what is behind; dots go on top.
    const skin = (fn, { nt = 20, na = 12, rows, round, size = 1.2, tone = SKIN, light = 1, flex = 0, phase = 0 }) => {
      const normal = (t, a) => { const e = 0.004, t0 = Math.min(t, 1 - e), p = flat(fn(t0, a)), n = norm(cross([0, 1, 2].map((c) => flat(fn(t0 + e, a))[c] - p[c]), [0, 1, 2].map((c) => flat(fn(t0, a + 0.02))[c] - p[c]))); return n; };
      const mid = (t) => { const q = [0, 1, 2, 3].map(() => 0); for (let k = 0; k < 8; k++) fn(t, (k / 8) * TAU).forEach((v, c) => (q[c] += v / 8)); return q; };
      const out = (t, a) => { const n = normal(t, a), p = flat(fn(t, a)), m = flat(mid(t)); return dot(n, add(p, m, -1)) < 0 ? n.map((v) => -v) : n; };
      const hull = (i, j) => { const t = i / nt, a = (j / na) * TAU, p = fn(t, a), m = mid(t), q = p.map((v, c) => m[c] + (v - m[c]) * 0.94); return [q, out(t, a)]; };
      for (let i = 0; i < nt; i++) for (let j = 0; j < na; j++) for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 0], [1, 1], [0, 1]]) { const [p, n] = hull(i + x, j + y); put(tri, p, n, 1, SKIN, 1, flex, phase); }
      for (let i = 0; i <= rows; i++) for (let j = 0; j < round; j++) { const t = i / rows, a = ((j + (i & 1) * 0.5) / round) * TAU; put(pts, fn(t, a), out(t, a), size, tone, light, flex, phase); }
    };
    // A line of dots along a curve; flex says how much each dot waves, more toward the end.
    const line = (fn, n, { size = 1.2, tone = FIN, light = () => 1, flex = 0, phase = 0 }) => {
      for (let k = 0; k <= n; k++) { const t = k / n, p = fn(t); put(pts, p, [0, 0, 0], size * (typeof light === "function" ? 1 : light), tone, light(t), flex * t * t, phase - t * 2.5); }
    };
    return { skin, line, done: () => ({ pts: new Float32Array(pts), tri: new Float32Array(tri), n: pts.length / 12, m: tri.length / 12 }) };
  }
  // a smooth way through rows of numbers, evenly spaced
  function through(rows) {
    return (t) => { const x = clamp(t, 0, 1) * (rows.length - 1), i = Math.min(rows.length - 2, Math.floor(x)), f = x - i, g = (k) => rows[clamp(k, 0, rows.length - 1)]; return rows[0].map((_, c) => { const a = g(i - 1)[c], b = g(i)[c], d = g(i + 1)[c], e = g(i + 2)[c]; return 0.5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }); };
  }

  function buildKoi() {
    const m = model(1), R = rng(5), body = through([[0.004, 0.004], [0.052, 0.045], [0.08, 0.072], [0.094, 0.085], [0.09, 0.082], [0.075, 0.07], [0.056, 0.056], [0.036, 0.042], [0.022, 0.034], [0.012, 0.03]]);
    m.skin((t, a) => { const [w, h] = body(t); return [t * 0.8, 0, Math.sin(a) * h, Math.cos(a) * w]; }, { nt: 22, na: 12, rows: 56, round: 24, size: 1.25 });
    for (let k = 0; k < 46; k++) { const t = 0.3 + 0.4 * (k / 45); m.line((q) => [t * 0.8 + 0.06 * q, 0, body(t)[1] + 0.045 * q * Math.sin(Math.PI * (0.15 + 0.85 * k / 45)), 0], 3, { tone: FIN, size: 1.1, light: (q) => 0.9 - 0.3 * q, flex: 0.02 }); }
    for (const s of [-1, 1]) {
      const fan = (at, out, a0, a1, n, long, flex) => { for (let i = 0; i < n; i++) { const u = i / (n - 1), a = mix(a0, a1, u), l = long * (0.72 + 0.28 * Math.sin(u * Math.PI)); m.line((q) => [at + Math.cos(a) * l * q + 0.03 * u, 0, -0.02 + 0.015 * Math.sin(q * 3), s * (out + Math.sin(a) * l * q)], Math.round(long * 62), { tone: FIN, size: 1.1, light: (q) => (0.95 - 0.5 * q) * (i % 2 ? 0.6 : 1), flex, phase: s * 1.2 + u }); } };
      fan(0.19, 0.07, 1.25, 0.35, 11, 0.21, 0.03); fan(0.46, 0.055, 0.95, 0.3, 7, 0.12, 0.02);
      // the tail: two long lobes of rays with a notch between them
      for (let i = 0; i < 12; i++) { const u = i / 11, l = 0.2 + 0.14 * Math.pow(u, 0.8) - 0.05 * u * u * u; m.line((q) => [0.79 + l * q, 0, 0.012 * Math.sin(q * 4 + u * 3), s * (0.008 + (0.012 + 0.16 * u) * Math.pow(q, 1.15))], 20, { tone: FIN, size: 1.1, light: (q) => (1 - 0.6 * q) * (i % 2 ? 0.62 : 1), flex: 0.05, phase: u * 1.4 }); }
      m.line((q) => [0.02 - 0.05 * q, 0, -0.01, s * (0.02 + 0.045 * q)], 6, { tone: LIP, light: () => 0.8, flex: 0.01 });
      for (let k = 0; k < 5; k++) m.line(() => [0.075 + 0.006 * Math.cos(k * 1.25), 0, 0.036, s * (0.055 + 0.006 * Math.sin(k * 1.25))], 1, { tone: EYE, size: 1.5, light: () => 1 });
    }
    return m.done();
  }

  /* ── shaders ──────────────────────────────────────────────────────── */

  const NODES = 64, KOI = 7;
  const STONES = 8, RINGS = 14, SLABS = 48, SPLASH = 44, CRACKS = 5, CRACK = 340, BREAKS = 48, BREAK = 1400, BURST = 90, CHUNKS = 7, CHUNK = 26, TEETH = 3, TOOTH = 64, LOOSE = 24, MAPW = 512, MAPH = 640, SPAN = 0.8;

  const GLSL_TOP = `#version 300 es
    precision highp float; precision highp int; precision highp sampler2D;`;
  const GLSL_VIEW = `
    uniform mat4 uProj; uniform vec3 uEye; uniform float uTime, uDot;
    vec4 place(vec3 p) { return uProj * vec4(p - uEye, 1.0); }
    float hash(float n) { return fract(sin(n * 12.9898 + 4.1) * 43758.5453); }
    float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y); }`;

  // Where the ice is broken. A map of the face keeps, for each spot, how far it is inside a hole in the front sheet (red) and in
  // the sheet behind it (green), and the hairline cracks around the holes (blue).
  const GLSL_ICE = `
    uniform float uFreeze; uniform sampler2D uBroken;
    vec3 broken(vec2 p) { vec3 m = textureLod(uBroken, vec2(p.x / (uWide * 2.2) + 0.5, (p.y + 0.2) / (uLip + 0.6)), 0.0).rgb; return vec3((m.rg - 0.5) * ${SPAN.toFixed(1)}, m.b); }`;

  // When winter ends the ice goes the way it would: it splits into slabs, the lowest let go first, and each one tips forward and
  // drops into the pool. uThaw is the seconds since then, below zero at any other time. A slab is where its middle is, when it goes, and its own number.
  const GRAVITY = 7;
  const GLSL_THAW = `
    uniform float uThaw; uniform vec4 uSlab[${SLABS}];
    vec4 slabAt(vec2 p, out float seam) {
      float a = 1e9, b = 1e9; vec4 s = uSlab[0];
      for (int i = 0; i < ${SLABS}; i++) { vec2 d = (p - uSlab[i].xy) * vec2(1.0, 0.72); float l = dot(d, d); if (l < a) { b = a; a = l; s = uSlab[i]; } else if (l < b) b = l; }
      seam = sqrt(b) - sqrt(a); return s;
    }
    vec3 shed(vec3 p, vec4 s) {
      float t = max(0.0, uThaw - s.z), a = t * (hash(s.w) - 0.5) * 1.1, b = t * (0.25 + 0.8 * hash(s.w + 3.0)); vec3 q = p - vec3(s.xy, 0.0);
      q.xy *= 1.0 - 0.07 * smoothstep(0.0, 0.25, uThaw); q.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * q.xy; q.yz = mat2(cos(b), sin(b), -sin(b), cos(b)) * q.yz;
      return q + vec3(s.xy, 0.0) + vec3((hash(s.w + 7.0) - 0.5) * 0.6 * t, -${(GRAVITY / 2).toFixed(1)} * t * t, 0.75 * t);
    }`;

  // The water. Each drop falls down its own strand, is pushed out of anything round that stands in its way, runs along its
  // edge and drops off the side. At the pool some jump up as spray. All of it is worked out on the graphics card.
  const FALL_VS = `${GLSL_TOP}
    in vec3 aP, aV; in vec4 aM; out vec3 vP, vV; out vec4 vM;   // aM: home strand, how freshly it hit something, spray or not, its own number
    uniform float uDt, uTime, uLip, uWide; uniform int uFrame; uniform vec4 uStone[${STONES}]; uniform vec2 uPush[${STONES}]; uniform float uFreeze;
    uint state;
    float rnd() { state = state * 747796405u + 2891336453u; uint w = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u; return float((w >> 22u) ^ w) / 4294967296.0; }
    float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash2(i), hash2(i + vec2(1, 0)), f.x), mix(hash2(i + vec2(0, 1)), hash2(i + vec2(1, 1)), f.x), f.y); }
    void spawn() {
      // every strand gets its share, so the sheet is even from side to side
      float many = floor(uWide * 24.0), x = (floor(rnd() * many) + 0.5) / many * 2.0 - 1.0;
      x *= uWide; vM = vec4(x * 1.03, 0.75, 0.0, rnd());
      vP = vec3(x + (rnd() - 0.5) * 0.018, uLip + 0.05 * sin(x * 3.0) - 0.05 * rnd(), (rnd() - 0.5) * 0.6); vV = vec3(0.0, -0.25 - 0.5 * rnd(), 0.0);
    }
    void main() {
      state = uint(gl_VertexID) * 1973u + uint(uFrame) * 9277u + 26699u; rnd();
      vP = aP; vV = aV; vM = aM; float dt = uDt * (1.0 - uFreeze);
      if (aM.z < 0.5) {
        float fast = 2.5 + 1.9 * aM.w;
        vV.y += (-fast - vV.y) * (1.0 - exp(-dt * 1.25)); vV.x += (aM.x - aP.x) * 0.75 * dt; vV.xz *= exp(-dt * 1.3);
        vP += vV * dt; vM.y *= exp(-dt * 1.7);
        for (int k = 0; k < ${STONES}; k++) {
          vec4 s = uStone[k]; if (s.z <= 0.0) continue;
          float r = s.z * (1.0 + 0.16 * aM.w * aM.w * aM.w); vec2 d = vP.xy - s.xy; float l = length(d);
          if (l < r) {
            vec2 n = l > 0.001 ? d / l : vec2(0.0, 1.0);
            // where the hand reaches over the brink the water is parted from the very edge, to the left and to the right, and never lifted
            if (s.y + r > uLip) { float y = min(vP.y, uLip) - s.y; n = vec2((abs(d.x) > 0.001 ? sign(d.x) : sign(aM.w - 0.5)) * sqrt(max(r * r - y * y, 0.0)), y) / r; }
            vP.xy = s.xy + n * r;
            float into = dot(vV.xy - uPush[k], n); if (into < 0.0) { vV.xy -= n * into * 1.12; vM.y = min(1.0, vM.y + 0.5 + 0.25 * min(1.0, -into)); vV.y = min(vV.y, 0.15); }
            // whatever lands on the very top has to choose a side
            vV.x += (abs(n.x) < 0.35 ? (n.x + (aM.w - 0.5) * 0.5 > 0.0 ? 1.0 : -1.0) * 5.0 : sign(n.x) * 0.8) * dt;
          }
        }
        if (vP.y < 0.06) { if (rnd() < 0.42) { vM.z = 1.0; vM.y = 0.55; vP.y = 0.06; vV = vec3((rnd() - 0.5) * 1.9, 0.7 + 2.0 * rnd() * rnd(), 0.3 + 1.7 * rnd()); } else spawn(); }
      } else {
        vV.y -= 3.6 * dt; vP += vV * dt; vM.y *= exp(-dt * 1.2);
        if (vP.y < 0.0) spawn();
      }
    }`;
  const NONE_FS = `${GLSL_TOP} out vec4 o; void main() { o = vec4(0.0); }`;
  const DROP_VS = `${GLSL_TOP} ${GLSL_VIEW}
    in vec3 aP, aV; in vec4 aM; uniform vec2 uView; uniform vec3 uInk[16]; uniform float uLip, uWide, uBright; uniform vec2 uHand; uniform float uShed; out vec3 vC; out vec2 vAt; ${GLSL_ICE} ${GLSL_THAW}
    void main() {
      vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
      float r = fract(aM.w * 57.31), spray = aM.z, speed = length(aV);
      // Frozen strands are drawn together into columns that taper to a tip and start again lower down. Those at the back stay even.
      float ice = uFreeze * (1.0 - spray), along = aM.x * 2.1 + 0.35 * sin(aM.x * 3.7), cell = floor(along), u = (along - cell) * 2.0 - 1.0, mid = aM.x - u * 0.22;
      float front = step(0.0, aP.z), tier = fract(aP.y / 3.1 + hash(cell) * 5.0), flute = sqrt(1.0 - u * u * 0.9); vec3 p = aP;
      float wide = mix(0.12, 0.92, smoothstep(0.0, 0.6, tier)); p.x += (mid - p.x) * ice * front * (1.0 - wide); p.z += ice * front * 0.3 * flute;
      float half_ = mix(mix(0.021, 0.034, ice), 0.012, spray); 
      // the same drops are drawn twice while the ice comes down: once as they froze, in slabs, and once running on behind
      vec3 p0 = p - aV * half_, p1 = p + aV * half_; vec4 slab = vec4(0.0); float seam = 1.0; if (uThaw >= 0.0) { slab = slabAt(aP.xy, seam); if (uShed > 0.5) { p0 = shed(p0, slab); p1 = shed(p1, slab); } }
      vec4 a = place(p0), b = place(p1);
      vec2 d = (b.xy / b.w - a.xy / a.w) * uView; d = length(d) > 0.01 ? normalize(d) : vec2(0.0, 1.0);
      float w = uDot * mix(0.95, 1.35, r * r); vec4 c = q.y < 0.0 ? a : b; c.xy += (vec2(-d.y, d.x) * q.x * w + d * q.y * w) / uView * c.w;
      gl_Position = c; vAt = q;
      // most strands are quiet and a few carry more light, so that they stay apart from each other
      float strand = hash(floor(aM.x * 24.0)), band = noise(vec2(aM.x * 1.6, aP.y * 0.5 + uTime * 1.3)), high = smoothstep(uLip - 1.7, uLip, aP.y), low = smoothstep(1.7, 0.0, aP.y), hit = aM.y;
      vec3 ink = mix(uInk[0], uInk[1], clamp(0.15 + strand * 0.6 + r * 0.3 + hit * 0.5, 0.0, 1.0));
      ink = mix(ink, uInk[2], clamp(hit * mix(1.1, 0.45, high) + 0.3 * r * r * r + 0.35 * low, 0.0, 1.0));
      if (r > 0.86) ink = mix(ink, uInk[3], 0.8 * max(max(high, low), hit * 0.5));
      float light = (0.17 + 0.42 * strand * strand * (0.4 + r) + 0.8 * hit * mix(1.0, 0.3, high) + 0.12 * low) * (0.82 + 0.24 * band) * mix(0.7, 1.1, smoothstep(-0.3, 0.3, aP.z));
      if (spray > 0.5) light = 0.55 * hit + 0.05;
      if (ice > 0.0) {
        // ice: pale, lit down one side of each column, brightest at its tip, with a slow gleam that travels
        float gleam = pow(max(0.0, sin(aP.y * 0.7 + aM.x * 1.1 + uTime * 0.35 + hash(cell) * 2.0)), 6.0), side = smoothstep(0.9, -0.8, u);
        float cold = mix(0.13 + 0.1 * r, (0.05 + 0.62 * side * side * side + 0.12 * smoothstep(-0.75, -1.0, -u) + 0.08 * r) * mix(0.42, 1.0, wide), front) * (0.8 + 0.6 * gleam) + 0.1 * high;
        light = mix(light, cold, ice); ink = mix(ink, mix(uInk[1], uInk[14], clamp(0.05 + 0.65 * side * side * front + 0.3 * gleam, 0.0, 1.0)), ice * 0.8);
        // the face is gone where it has been broken; cracks run out from there, and a hand held near lights the ice from within
        vec3 gone = broken(p.xy); light = mix(light, light * (1.0 + 1.1 * uBright * exp(-dot(p.xy - uHand, p.xy - uHand) * 1.6)) + 1.7 * gone.b + 0.22 * smoothstep(-0.06, -0.015, gone.r) * step(gone.r, 0.0), ice); ink = mix(ink, uInk[14], gone.b * ice);
        if (gone.r > 0.0 && ice > 0.3) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
      }
      if (uThaw >= 0.0) {
        if (uShed > 0.5) { light = light * mix(1.0, 0.6, smoothstep(0.0, 0.5, uThaw - slab.z)) + 0.85 * smoothstep(0.1, 0.03, seam) * smoothstep(0.0, 0.15, uThaw); light *= smoothstep(-0.12, 0.12, min(p0.y, p1.y)) * (1.0 - spray); }
        else light *= smoothstep(slab.z + 0.1, slab.z + 0.75, uThaw);
      }
      vC = ink * light * 0.78;
    }`;
  const DROP_FS = `${GLSL_TOP} in vec3 vC; in vec2 vAt; out vec4 o; void main() { o = vec4(vC * smoothstep(1.0, 0.35, abs(vAt.x)) * smoothstep(1.0, 0.7, abs(vAt.y)) * 1.5, 0.0); }`;

  // Everything that stays where it is: rock, plants, pool, sky.
  const STILL_VS = `${GLSL_TOP} ${GLSL_VIEW}
    in vec3 aP; in vec4 aA; in vec3 aB;   // aA: kind, colour, size, light; aB: phase, sway, stretch
    uniform vec3 uInk[16]; uniform vec4 uRing[${RINGS}]; uniform float uStars, uWide, uLip, uPx, uBright, uReach, uFade; uniform vec2 uHand; ${GLSL_ICE} ${GLSL_THAW}
    out vec3 vC; flat out float vShape; flat out float vTurn;
    float wind(float p) { return sin(uTime * 0.8 + p) * 0.6 + sin(uTime * 1.37 + p * 1.7) * 0.4; }
    void main() {
      vec2 f = uEye.xy + (aP.xy - uEye.xy) * ${D.toFixed(1)} / (${D.toFixed(1)} - aP.z);   // where it is seen on the face of the falls
      int kind = int(aA.x + 0.5); vec3 p = aP, ink = uInk[int(aA.y + 0.5)]; float size = aA.z * uDot, light = aA.w; vShape = aB.z; vTurn = 0.0;
      if (kind == 1 || kind == 2) {
        float g = wind(aB.x); p.x += aB.y * g; p.y += aB.y * abs(g) * 0.12;
        light *= 0.88 + 0.12 * sin(uTime * 0.9 + aB.x * 3.0);
      } else if (kind == 3) { light *= uStars * (0.62 + 0.38 * sin(uTime * (0.5 + 0.7 * fract(aB.x * 7.3)) + aB.x * 9.0)); }
      else if (kind == 4) {
        float far = p.z, fz = uFreeze;
        if (uThaw >= 0.0) {
          // the ice on the pool breaks into floes, from the falls outwards, and each goes under on its own
          vec2 q = p.xz * vec2(1.0, 1.25) + 0.45 * noise(p.xz * 1.3); float n = hash2(floor(q)), t = 0.35 + 0.16 * far + 0.45 * n; vec2 e = abs(fract(q) - 0.5);
          fz = 1.0 - smoothstep(t, t + 0.4, uThaw); p.y -= 0.22 * smoothstep(t - 0.15, t + 0.4, uThaw) * fz; light *= 1.0 + 1.6 * step(0.44, max(e.x, e.y)) * fz * smoothstep(t - 0.45, t - 0.2, uThaw);
        }
        float wide = smoothstep(uWide * 1.5, uWide * 0.55, abs(p.x) - far * 0.28);
        float w = 0.11 * sin(p.x * 0.62 + far * 0.9 - uTime * 0.55) + 0.075 * sin(p.x * -0.95 + far * 1.35 - uTime * 0.8 + 1.0) + 0.035 * sin(p.x * 2.1 + far * 2.6 - uTime * 1.5);
        w *= (0.45 + 0.14 * far) * (1.0 - fz); float crest = w * 5.0;
        for (int i = 0; i < ${RINGS}; i++) {
          vec4 r = uRing[i]; if (r.z < 0.0) continue;
          float d = length(p.xz - r.xy), front = r.z * 1.25, e = (d - front) / 0.42, a = r.w * exp(-e * e) * exp(-r.z * 0.8) * (1.0 - fz); w += 0.16 * a * cos(e * 3.6); crest += 2.2 * a * (0.6 + 0.4 * cos(e * 3.6));
        }
        p.y += w;
        p.xz += fz * 0.1 * (vec2(hash(aB.x), hash(aB.x + 3.0)) - 0.5) * (1.0 + 0.15 * far);
        // the light of the falls lies on it in long broken streaks
        float streak = noise(vec2(p.x * 1.9 + sin(far * 3.0 + uTime) * 0.12, uTime * 0.35)), near = exp(-far * 0.3);
        light *= (0.13 + 0.2 * max(crest, 0.0) + wide * near * (0.35 + 0.95 * streak));
        ink = mix(uInk[0], ink, clamp(0.35 + crest * 0.5 + near * wide, 0.0, 1.0));
        // ice holds still: clear in places and frosted in others, with a sheen under the falls
        float frost = noise(p.xz * vec2(0.75, 0.9) + 20.0) * 0.65 + noise(p.xz * vec2(2.6, 3.4)) * 0.35, rime = smoothstep(0.46, 0.74, frost);
        float vein = pow(1.0 - abs(noise(p.xz * vec2(0.7, 1.0) + 0.5 * noise(p.xz * 2.0) + 7.0) * 2.0 - 1.0), 9.0);
        light = mix(light, aA.w * (0.07 + 0.6 * rime * hash(aB.x + 1.0) + 0.55 * vein + 0.45 * wide * near) * smoothstep(9.2, 6.0, far), fz); rime = max(rime, vein); ink = mix(ink, mix(uInk[1], uInk[14], rime), fz * 0.85);
        light *= smoothstep(9.2, 6.0, far);
      } else if (kind == 7) {
        // foam: lit where the water lands, carried out over the pool
        float age = fract(aB.x + uTime * (0.1 + 0.07 * aB.y)), away = age * (0.7 + 3.4 * aB.y * aB.y); p.z += away; p.x += p.x * age * 0.12 + 0.28 * sin(age * 9.0 + aB.x * 40.0) * age; p.y = 0.03 + 0.05 * sin(p.x * 2.0 + uTime + away * 3.0);
        light *= (1.0 - age) * (1.0 - age) * smoothstep(0.0, 0.05, age) * 1.1 * (1.0 - (uThaw >= 0.0 ? 1.0 - smoothstep(0.7, 1.8, uThaw) : uFreeze));
      } else if (kind == 5) { p.x += 0.5 * sin(uTime * 0.15 + aB.x); p.y += 0.18 * sin(uTime * 0.23 + aB.x * 2.0); size = aA.z * uPx / 54.0 * uDot / 1.0; vShape = 5.0; }
      else if (kind == 8) { float t = uTime * 0.045 + aB.x; p.y = mod(p.y - t * 3.2, uLip + 1.0); p.x += 0.6 * sin(t * 9.0 + aB.x); light *= smoothstep(0.0, 1.0, p.y) * (0.6 + 0.4 * sin(uTime + aB.x * 5.0)); }
      else if (kind == 10) {
        // fireflies wander and glow in slow breaths; by day only a little pollen is left of them
        float t = uTime * 0.16 + aB.x; p += vec3(0.9 * sin(t * 1.7 + aB.x) + 0.4 * sin(t * 3.1), 0.45 * sin(t * 2.3 + aB.x * 3.0), 0.5 * cos(t * 1.3)); p.y = max(p.y, 0.15);
        float dark = smoothstep(0.0, 0.7, uStars); light *= mix(0.2, 1.25 * pow(0.5 + 0.5 * sin(uTime * (0.7 + 0.5 * aB.y) + aB.x * 7.0), 2.5), dark); size *= mix(0.6, 1.0, dark);
      }
      else if (kind == 11) { float t = uTime * 0.05 + aB.x; p.y = mod(p.y - t * 3.6, uLip + 1.0); p.x += 0.8 * sin(t * 8.0 + aB.x) + 0.25 * sin(t * 19.0); light *= smoothstep(0.0, 0.6, p.y) * smoothstep(uLip + 1.0, uLip, p.y); vTurn = t * 7.0 + 1.2 * sin(t * 11.0); vShape = 6.0 + 0.55 * (0.5 + 0.5 * sin(t * 23.0)); }
      else if (kind == 12) { float t = uTime * 0.05 + aB.x, high = uLip * 1.7; p.y = mod(p.y - t * (5.0 + 4.0 * aB.y), high); p.x += 0.7 * sin(t * 6.0 + aB.x) + 0.2 * sin(t * 17.0); light *= smoothstep(0.0, 0.5, p.y); }
      else if (kind == 13) { float t = uTime * 0.05 + aB.x; p.x += 0.5 * sin(t + aB.x); p.z += 0.35 * sin(t * 0.7 + aB.x * 3.0); p.y = 0.06 + 0.06 * sin(p.x * 0.62 + p.z * 0.9 - uTime * 0.55); vTurn = aB.x + 0.6 * sin(t); vShape = 7.0; }
      else if (kind == 14) light *= uFreeze * step(broken(p.xy).r, 0.0);
      else if (kind == 16) {
        // the broken edge, which has thickness: each dot knows how deep in the hole it belongs, and goes when a newer hole takes it
        vec3 m = broken(p.xy); bool back = aB.x > 1.95; float at = back ? m.g : m.r, up = (back ? aB.x - 2.0 : aB.x - 1.0) / 0.9; light *= step(abs(at - aB.y), 0.03) * (back ? step(0.0, m.r) : 1.0);
        // as time passes snow settles on the parts that face up
        float dust = smoothstep(4.0, 70.0, uTime - aB.z) * smoothstep(0.55, 0.9, up); ink = mix(ink, uInk[14], dust); light *= 1.0 + 0.3 * dust; size *= 1.0 + 0.2 * dust; p.y += 0.045 * dust * fract(aP.x * 91.7); vShape = 0.0;
      }
      else if (kind == 17 || kind == 18) {
        // what lies behind is shaded by the thickness of the ice around it, most of all under the upper edge
        float s = uReach * 1.5; vec3 m = broken(f); float a = kind == 17 ? m.r : m.g, over = kind == 17 ? broken(f + vec2(-0.1, 0.26) * s).r : broken(f + vec2(-0.07, 0.2) * s).g;
        light *= uFreeze * smoothstep(0.08 * s, 0.17 * s, a) * mix(0.1, 1.0, smoothstep(-0.1 * s, 0.3 * s, over)); if (kind == 17) { light *= 0.2 * (1.0 - step(0.0, m.g)); size *= 0.8; light += light * 0.6 * uBright * exp(-dot(p.xy - uHand, p.xy - uHand) * 1.2); } else light *= 0.4 * mix(0.6, 1.0, smoothstep(0.05 * s, 0.4 * s, a));
      }
      else if (kind == 19) {
        // splinters fly off and drop to the pool
        float age = uTime - aB.x, h = hash(aB.y), k = hash(aB.y + 5.0), v = 0.4 + 1.5 * k; p += vec3(cos(h * 6.283) * v, 0.5 + sin(h * 6.283) * v, 0.6 + 1.6 * hash(aB.y + 9.0)) * age; p.y -= 2.6 * age * age;
        light *= age < 0.0 || age > 3.0 ? 0.0 : smoothstep(0.0, 0.15, p.y) * (0.55 + 0.45 * sin(age * (9.0 + 14.0 * k) + h * 20.0)); vShape = k > 0.5 ? 1.0 : 2.0;
      }
      else if (kind == 21) {
        // icicles on the cliffs hang there, and let go one after another when winter ends
        light *= uFreeze; if (uThaw >= 0.0) { float t = max(0.0, uThaw - 0.1 - 0.9 * hash(floor(aB.x * 40.0))); p.y -= ${(GRAVITY / 2).toFixed(1)} * t * t; p.z += 0.5 * t; light *= smoothstep(-0.05, 0.1, p.y); }
      }
      else if (kind == 22) {
        // what a slab throws up where it goes in
        float age = uTime - aB.x, h = hash(aB.y), k = hash(aB.y + 5.0), v = 0.3 + 1.1 * k; p += vec3((h - 0.5) * 2.2, 1.5 + 3.4 * k * hash(aB.y + 2.0), 0.2 + 1.2 * hash(aB.y + 9.0)) * age; p.y -= 2.8 * age * age;
        light *= age < 0.0 || p.y < 0.0 ? 0.0 : 1.0 - 0.5 * age;
      }
      else if (kind == 6) { float age = uTime - aB.x; light *= age < 0.0 || age > 9.0 ? 0.0 : smoothstep(aB.y - 0.05, aB.y, age * 5.0) * smoothstep(9.0, 4.0, age) * (1.0 + 1.6 * exp(-age * 3.0)) * (1.0 - smoothstep(0.5, 1.0, uThaw)); }
      else if (kind == 9) {
        vec2 h = f - uHand; float w = max(uBright, 0.01) * uReach, seen = uBright * (exp(-dot(h, h) / (w * w * 1.6)) + 0.8 * smoothstep(w * 1.1, w * 0.4, abs(h.x)) * smoothstep(0.3, -0.3, h.y));
        if (vShape > 4.5) size = aA.z * uPx / 54.0 * uDot;
        if (uFreeze > 0.0) seen = mix(seen, smoothstep(0.01, 0.05, broken(f).g) * mix(0.12, 1.0, smoothstep(-0.02, 0.13, broken(f + vec2(-0.03, 0.11)).g)), uFreeze); light *= seen;
      }
      if (uThaw >= 0.0) {
        float seam; if (kind == 14 || kind == 16 || kind == 20 && aB.z > 1.5) { p = shed(p, slabAt(aP.xy, seam)); light *= smoothstep(-0.05, 0.1, p.y); }
        else if (kind == 9 || kind == 17 || kind == 18) { vec4 s = slabAt(f, seam); light *= 1.0 - smoothstep(s.z, s.z + 0.3, uThaw); }
        // the pieces on the pool bob once and sink
        else if (kind == 20) { float t = max(0.0, uThaw - 0.4 - 0.16 * p.z - 0.5 * hash(floor(p.x * 2.5))); p.y += 0.05 * sin(min(t * 9.0, 6.283)) - 0.55 * t * t; light *= smoothstep(-0.45, -0.02, p.y); }
      }
      // an open hand lights what it is held near
      if (kind < 3) { vec2 h = p.xy - uHand; light *= 1.0 + 0.7 * exp(-dot(h, h) * 0.5) * uBright; }
      if (kind < 3 || kind == 8 || kind > 9 && kind != 15) light *= uFade;
      vC = ink * light; gl_Position = place(p); gl_PointSize = light < 0.004 ? 0.0 : max(1.0, size * 2.0 * (kind == 5 ? 1.0 : clamp(${D.toFixed(1)} / gl_Position.w, 0.8, 1.5)));
      if (light < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    }`;
  const STILL_FS = `${GLSL_TOP} in vec3 vC; flat in float vShape, vTurn; out vec4 o;
    void main() {
      vec2 q = gl_PointCoord * 2.0 - 1.0;
      if (vShape > 5.5) {
        // a maple leaf, tumbling as it falls or lying on the water
        float flat_ = vShape > 6.9 ? 0.5 : 1.0 - (vShape - 6.0); q.y /= flat_; float c = cos(vTurn), s = sin(vTurn); q = mat2(c, s, -s, c) * q;
        float a = atan(q.x, q.y), l = length(q), lobe = abs(cos(a * 2.5)), edge = mix(0.46, 0.98, pow(lobe, 1.6)) * mix(0.6, 1.0, 0.5 + 0.5 * cos(a)); if (abs(a) > 2.75) edge = 0.24;
        float stalk = smoothstep(0.1, 0.03, abs(q.x)) * step(q.y, 0.0) * step(-0.85, q.y);
        o = vec4(vC * (smoothstep(edge, edge - 0.18, l) * (0.75 + 0.5 * lobe * l) + 0.5 * stalk) * 0.9, 0.0); return;
      }
      if (vShape > 4.5) { float g = max(0.0, 1.0 - dot(q, q)); o = vec4(vC * g * g, 0.0); return; }
      if (vShape > 1.5) q.x *= 1.7; else if (vShape > 0.5) q.y *= 1.7;
      o = vec4(vC * smoothstep(1.0, 0.4, length(q)) * 1.35, 0.0);
    }`;
  const WALL_VS = `${GLSL_TOP} ${GLSL_VIEW} in vec3 aP; void main() { gl_Position = place(aP); }`;
  const WALL_FS = `${GLSL_TOP} uniform vec3 uFill; out vec4 o; void main() { o = vec4(uFill, 1.0); }`;

  // Koi, bent along their spines. A row of the texture holds where each part of the spine is, the next which
  // way its back faces, and the third how it is feeling: stroke, wave, size, pattern; light; its colours.
  const BEING_VS = `${GLSL_TOP} ${GLSL_VIEW}
    in vec4 aP; in vec4 aN; in vec4 aB;   // aP: along, forward, up, side; aN: facing, size; aB: tone, light, flex, phase
    uniform sampler2D uSpine; uniform float uHull; uniform vec3 uLamp;
    out vec3 vC;
    vec4 data(int row, int x) { return texelFetch(uSpine, ivec2(clamp(x, 0, ${NODES - 1}), row), 0); }
    void main() {
      int row = gl_InstanceID * 3; vec4 a = data(row + 2, 0), b = data(row + 2, 1);
      vC = vec3(0.0); if (b.x <= 0.001) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
      float x = clamp(aP.x, 0.0, 1.0) * ${(NODES - 1).toFixed(1)}; int i = min(int(x), ${NODES - 2}); float f = x - float(i);
      vec3 p0 = data(row, i - 1).xyz, p1 = data(row, i).xyz, p2 = data(row, i + 1).xyz, p3 = data(row, i + 2).xyz;
      vec3 c = 0.5 * (2.0 * p1 + (p2 - p0) * f + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * f * f + (3.0 * p1 - p0 - 3.0 * p2 + p3) * f * f * f);
      vec3 t = normalize(mix(p0 - p2, p1 - p3, f) + vec3(1e-5, 0.0, 0.0)), up = mix(data(row + 1, i).xyz, data(row + 1, i + 1).xyz, f);
      up = normalize(up - t * dot(up, t) + vec3(0.0, 1e-5, 0.0)); vec3 side = cross(t, up);
      float s = aP.x, wave = a.y * (0.03 + 0.5 * s * s);
      vec3 q = vec3(aP.y, aP.z, aP.w); float phase = uTime * 2.1 + aB.w;
      q += (1.0 - b.y) * aB.z * vec3(0.0, sin(phase * 2.0), 0.6 * sin(phase * 1.6 + 1.0));
      q.z += wave * sin(a.x - s * 5.0) * 0.55;
      vec3 p = c + (t * q.x + up * q.y + side * q.z) * a.z, n = t * aN.x + up * aN.y + side * aN.z;
      gl_Position = place(p);
      if (uHull > 0.5) { gl_PointSize = 1.0; return; }
      int tone = int(aB.x + 0.5); vec3 ink = data(row + 2, 2 + min(tone, 3)).rgb; vec3 view = normalize(uEye - p); float light = aB.y;
      bool round = dot(aN.xyz, aN.xyz) > 0.5; float face = dot(n, view);
      if (round) {
        if (face < 0.02) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); gl_PointSize = 0.0; return; }
        light *= 0.2 + 1.0 * max(dot(n, normalize(uLamp)), 0.0) + 0.55 * pow(max(1.0 - face, 0.0), 3.0);
      }
      // dots that lie along a line crowd together, so each gives less
      light *= round ? 0.46 : 0.27;
      if (tone == 0) { float m = noise(vec2(s * 6.5 + a.w * 17.0, aP.w * 13.0 + a.w * 7.0)), k = noise(vec2(s * 9.0 + a.w * 31.0, aP.w * 16.0 + 40.0)); ink = m > 0.5 && s < 0.74 ? data(row + 2, 3).rgb : ink; if (k > 0.74) ink = data(row + 2, 4).rgb; }
      else if (tone == 2) ink = data(row + 2, 5).rgb;
      else if (tone == 3) ink = data(row + 2, 2).rgb;
      if (tone == 4) ink = vec3(1.0, 0.95, 0.8);
      ink = mix(ink, vec3(0.62, 0.82, 1.0) * dot(ink, vec3(0.4)), 0.35 * b.y);   // seen through ice
      vC = ink * light * b.x; gl_PointSize = max(1.0, aN.w * uDot * 1.55 * clamp(${D.toFixed(1)} / gl_Position.w, 0.8, 1.6));
    }`;
  const BEING_FS = `${GLSL_TOP} in vec3 vC; uniform float uHull; uniform vec3 uFill; out vec4 o;
    void main() { if (uHull > 0.5) { o = vec4(uFill, 1.0); return; } o = vec4(vC * smoothstep(1.0, 0.35, length(gl_PointCoord * 2.0 - 1.0)) * 1.5, 0.0); }`;

  const FULL_VS = `#version 300 es
    out vec2 vUv; void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1); vUv = q * 2.0; gl_Position = vec4(q * 4.0 - 1.0, 0.0, 1.0); }`;
  const BLUR_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut; out vec4 o;
    // held within bounds, so that one bad pixel can't spread into a black square
    vec3 tap(vec2 d) { vec3 c = min(max(texture(uTex, vUv + d * uStep).rgb, 0.0), 64.0); return uCut > 0.0 ? c * smoothstep(uCut * 0.4, uCut * 1.6, max(c.r, max(c.g, c.b))) : c; }
    void main() { o = vec4(tap(vec2(0.0)) * 0.227 + (tap(vec2(1.385)) + tap(vec2(-1.385))) * 0.316 + (tap(vec2(3.231)) + tap(vec2(-3.231))) * 0.0703, 1.0); }`;
  const FINAL_FS = `#version 300 es
    precision highp float; in vec2 vUv; uniform sampler2D uTex, uNear, uFar; uniform vec3 uSkyTop, uSkyLow; uniform vec4 uRoom; uniform float uLip; out vec4 o;
    void main() {
      vec4 t = texture(uTex, vUv); vec2 w = uRoom.xy + vUv * uRoom.zw;
      float up = clamp((w.y - uLip) / (uRoom.y + uRoom.w - uLip), 0.0, 1.0);
      vec3 sky = mix(uSkyLow, uSkyTop, smoothstep(0.0, 1.0, up));
      vec3 c = min(max(t.rgb, 0.0), 64.0) + texture(uNear, vUv).rgb * 0.7 + texture(uFar, vUv).rgb * 0.42 + sky * (1.0 - clamp(t.a, 0.0, 1.0)) * mix(0.07, 1.0, smoothstep(uLip - 2.2, uLip - 1.4, w.y));
      // where many drops meet the light turns hot, toward a pale tint of its colour
      float m = max(c.r, max(c.g, c.b)); c = mix(c, vec3(m), smoothstep(1.0, 6.0, m) * 0.5);
      c = 1.0 - exp(-c * 1.5); c = pow(c, vec3(1.0 / 1.65));
      c = max(vec3(0.0), mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 1.15));
      float g = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
      o = vec4(c + (g - 0.5) / 255.0, 1.0);
    }`;

  function program(vs, fs, attribs = [], feedback = null) {
    const p = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    }
    attribs.forEach((name, i) => gl.bindAttribLocation(p, i, name));
    if (feedback) gl.transformFeedbackVaryings(p, feedback, gl.INTERLEAVED_ATTRIBS);
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) console.error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
    for (let i = 0; i < n; i++) { const name = gl.getActiveUniform(p, i).name.replace("[0]", ""); u[name] = gl.getUniformLocation(p, name); }
    return { p, u };
  }

  let G = null;
  // a buffer and how it is laid out: how many numbers go to each input
  function mesh(data, sizes, usage = gl.STATIC_DRAW, each = 0) {
    const vao = gl.createVertexArray(), buf = gl.createBuffer(), stride = sizes.reduce((a, b) => a + b, 0) * 4;
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
    let at = 0; sizes.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, at); if (each) gl.vertexAttribDivisor(i, each); at += n * 4; });
    gl.bindVertexArray(null);
    return { vao, buf, n: (data.byteLength / stride) | 0 };
  }
  const drop = (m) => { if (m) { gl.deleteVertexArray(m.vao); gl.deleteBuffer(m.buf); } };
  const koiModel = buildKoi();
  function setupGL() {
    const hdr = gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float");
    G = {
      hdr, targets: null, empty: gl.createVertexArray(), spine: gl.createTexture(),
      fall: program(FALL_VS, NONE_FS, ["aP", "aV", "aM"], ["vP", "vV", "vM"]), drop: program(DROP_VS, DROP_FS, ["aP", "aV", "aM"]),
      still: program(STILL_VS, STILL_FS, ["aP", "aA", "aB"]), wall: program(WALL_VS, WALL_FS, ["aP"]),
      being: program(BEING_VS, BEING_FS, ["aP", "aN", "aB"]), blur: program(FULL_VS, BLUR_FS), final: program(FULL_VS, FINAL_FS),
      tf: gl.createTransformFeedback(), koi: mesh(koiModel.pts, [4, 4, 4]), koiHull: mesh(koiModel.tri, [4, 4, 4]),
    };
  }
  function uploadStill() { drop(G.points); G.points = mesh(still, [3, 4, 3]); }
  function upload() {
    drop(G.rock); drop(G.cracks); G.cracks = mesh(new Float32Array(CRACKS * CRACK * 10), [3, 4, 3], gl.DYNAMIC_DRAW);
    drop(G.edges); G.edges = mesh(new Float32Array(BREAKS * (BREAK + BURST) * 10), [3, 4, 3], gl.DYNAMIC_DRAW); drop(G.bits); G.bits = mesh(bits, [3, 4, 3], gl.DYNAMIC_DRAW); if (!G.broken) G.broken = gl.createTexture(); again();
    (G.water || []).forEach(({ step, draw }) => { drop(step); gl.deleteVertexArray(draw); });
    uploadStill(); G.rock = mesh(wall, [3]);
    // the water starts out already falling
    const R = rng(3), n = V.drops, first = new Float32Array(n * 10), many = Math.floor(V.falls * 24);
    for (let i = 0; i < n; i++) { const x = (((Math.floor(R() * many) + 0.5) / many) * 2 - 1) * V.falls, r = R(); first.set([x + (R() - 0.5) * 0.02, R() * V.lip, (R() - 0.5) * 0.6, 0, -2.5 - 1.9 * r, 0, x * 1.03, 0.1, 0, r], i * 10); }
    drop(G.splash); G.splash = mesh(new Float32Array(SLABS * SPLASH * 10), [3, 4, 3], gl.DYNAMIC_DRAW); if (G.sheet) { drop(G.sheet.step); gl.deleteVertexArray(G.sheet.draw); }
    [G.sheet, ...G.water] = [0, 1, 2].map(() => {
      const step = mesh(first, [3, 3, 4], gl.DYNAMIC_COPY), draw = gl.createVertexArray();
      gl.bindVertexArray(draw); gl.bindBuffer(gl.ARRAY_BUFFER, step.buf);
      [[3, 0], [3, 12], [4, 24]].forEach(([k, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 40, at); gl.vertexAttribDivisor(i, 1); });
      gl.bindVertexArray(null); return { step, draw };
    });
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

  /* ── the hand ─────────────────────────────────────────────────────── */

  const stones = new Float32Array(STONES * 4), pushes = new Float32Array(STONES * 2), rings = new Float32Array(RINGS * 4).fill(-1);
  let ringAt = 0;
  function ring(x, z, strength) { rings.set([x, z, 0, strength], ringAt * 4); ringAt = (ringAt + 1) % RINGS; }
  // Two hands at most. A mouse opens the water just by being there and wider when pressed; a finger while it is down.
  const hands = [0, 1].map(() => ({ id: null, x: 0, y: -9, tx: 0, ty: -9, vx: 0, vy: 0, r: 0, gap: -9, want: 0 }));
  function moveHands(dt) {
    hands.forEach((h, i) => {
      const k = 1 - Math.exp(-dt * 16), ox = h.x, oy = h.y; if (h.r < 0.05) { h.x = h.tx; h.y = h.ty; } else { h.x += (h.tx - h.x) * k; h.y += (h.ty - h.y) * k; }
      h.vx = clamp((h.x - ox) / Math.max(dt, 0.004), -7, 7); h.vy = clamp((h.y - oy) / Math.max(dt, 0.004), -7, 7);
      // The hand keeps its size all the way up and out over the edge, so the gap simply slides off the top of the falls.
      const inside = h.y < V.lip + V.hand * 1.4 && h.y > -1 && Math.abs(h.x) < V.falls + 0.6, full = inside ? h.want * V.hand : 0;
      h.r += (full - h.r) * (1 - Math.exp(-dt * (full ? 7 : 4)));
      h.gap = h.y;
      const open = h.r > 0.03 && h.y > -1;   // against ice a hand only gives light
      h.open = open;
      stones.set([h.x, h.gap, open && freeze < 0.5 ? h.r : 0, 0], i * 4); pushes.set([h.vx * 0.5, Math.min(0, h.vy * 0.5)], i * 2);
    });
  }

  /* ── ice ──────────────────────────────────────────────────────────── */

  let freeze = season === "winter" ? 1 : 0;
  let thaw = -1, splashed = 0;   // seconds since the ice began to come down, and until when there are splashes to draw
  const THAW = 2.9, slabs = new Float32Array(SLABS * 4), solid = () => thaw < 0 && freeze > 0.9;
  // Every break is kept as where it is on the face (0 to 1 each way) and its number, so it can be made again after the window changes size.
  const face = new Uint8Array(MAPW * MAPH * 4), bits = new Float32Array((BREAKS * (CHUNKS * CHUNK + TEETH * TOOTH) + LOOSE * TOOTH) * 10), pile = new Float32Array(640);
  let chunks = [], teeth = [];
  // They last through a reload on the same day, and until the season is changed.
  const KEEP = "waterfall-ice", today = () => new Date().toDateString();
  let day = today(), breaks = [], knocked = [];   // and which of the icicles on the cliffs are gone
  try { const kept = JSON.parse(localStorage.getItem(KEEP)); if (kept && kept.day === day && Array.isArray(kept.breaks)) breaks = kept.breaks.filter((b) => Array.isArray(b) && b.length === 3 && b.every(Number.isFinite)).slice(-BREAKS); if (kept && kept.day === day && Array.isArray(kept.knocked)) knocked = kept.knocked.filter(Number.isInteger); } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEEP, JSON.stringify({ day, breaks, knocked })); } catch (e) {} };
  function uploadFace() {
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.broken); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, MAPW, MAPH, 0, gl.RGBA, gl.UNSIGNED_BYTE, face);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.activeTexture(gl.TEXTURE0);
  }
  function again() {
    face.fill(0); bits.fill(0); chunks = []; teeth = []; loose = []; pile.fill(0); breaks.forEach((b, i) => open(b, i, -99)); uploadFace();
    gl.bindBuffer(gl.ARRAY_BUFFER, G.bits.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, bits);
  }
  /* One tap knocks a hole in the front sheet, about as wide as the gap a hand makes in the water. No two are alike, and there
     are six ways it can go. Some go through the sheet behind as well, and a second tap in the same place always does. */
  const WAYS = 6;
  function open([u, v, seed], slot, born) {
    const R = rng(seed), way = seed % WAYS, wide = V.falls * 2.2, tall = V.lip + 0.6, big = V.hand * (0.95 + 0.75 * R() * R()), cx = (u - 0.5) * wide, cy = Math.min(v * tall - 0.2, V.lip - 0.12 - big * 0.7), o = [];
    // ice splits along its columns: the ones above end in uneven points that still hang there, and the ones below in stumps
    const columns = (w, h) => {
      const c = [], at = []; let x = -w; while (x < w * 0.92) { const next = Math.min(w, x + big * (0.2 + 0.4 * R())); at.push([x, next]); x = next; }
      const lean = (R() - 0.5) * 0.9, arch = (q) => Math.sqrt(Math.max(0, 1 - (q / w) * (q / w))) * (1 + (lean * q) / w) + 0.08;
      for (const [a, b] of at) { const m = mix(a, b, 0.25 + 0.5 * R()), tip = h * arch(m) * (0.35 + 0.6 * R()), l = tip + (0.1 + 0.4 * R()) * h * arch(m); c.push([a, l], [m - 0.006, tip], [m + 0.006, tip]); }
      c.push([w, h * 0.12]);
      for (const [a, b] of at.reverse()) { const m = mix(a, b, 0.2 + 0.6 * R()), y = -h * arch(m) * (0.55 + 0.5 * R()); c.push([b - 0.01, y - 0.1 * big * R()], [m, y + (0.08 + 0.25 * R()) * big]); }
      return c.reverse();
    };
    // or it chips, with a few straight sides and sharp corners
    const chip = (w, h, turn = 0, n = 5 + Math.floor(R() * 4)) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.7 * R()) / n) * TAU, l = 0.6 + 0.55 * R(), x = Math.cos(a) * l * w, y = Math.sin(a) * l * h; return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn)]; });
    const moved = (c, x, y) => c.map((p) => [p[0] + x, p[1] + y]), side = R() < 0.5 ? -1 : 1;
    const make = [
      () => [columns(big * 0.62, big * (1.7 + 0.7 * R()))],                                       // a column has dropped out
      () => [columns(big * 0.95, big * 1.15)],                                                    // a bite
      () => [columns(big * 1.4, big * 0.7)],                                                      // wide and low
      () => [chip(big, big * (0.8 + 0.4 * R()))],                                                 // a sharp chip in a web of cracks
      () => [chip(big * 0.8, big * 0.85), ...Array.from({ length: 1 + Math.floor(R() * 3) }, (_, i) => { const a = (i * 2.2 + R()) * side + 0.5, l = big * (1.35 + 0.5 * R()); return moved(chip(big * 0.3, big * 0.36, 0, 5), Math.cos(a) * l, Math.sin(a) * l); })],   // one hole and a few small ones by it
      () => [chip(big * 1.45, big * 0.5, side * (0.5 + 0.6 * R()), 8)],                           // a slanting split
    ][way]();
    const depth = (c, x, y) => { let d = 1e9, inside = false; for (let i = 0, j = c.length - 1; i < c.length; j = i++) { const [ax, ay] = c[j], [bx, by] = c[i], ex = bx - ax, ey = by - ay, t = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey), 0, 1); d = Math.min(d, Math.hypot(x - ax - ex * t, y - ay - ey * t)); if (ay > y !== by > y && x < (ex * (y - ay)) / ey + ax) inside = !inside; } return inside ? d : -d; };
    // near the top a band of ice is left along the edge, so that nothing sticks out above the falls
    const roof = V.lip - cy, under = (list, gap) => { const m = Math.min(1, (roof - gap) / Math.max(...list.flat().map((p) => p[1]))); return list.map((c) => c.map(([x, y]) => [x, y > 0 ? y * m : y])); };
    const px = (x) => (x / wide + 0.5) * MAPW, py = (y) => ((y + 0.2) / tall) * MAPH;
    const mid = (Math.min(MAPH - 1, Math.max(0, Math.floor(py(cy)))) * MAPW + Math.min(MAPW - 1, Math.max(0, Math.floor(px(cx))))) * 4, open0 = face[mid] > 128;
    const front = under(make, 0.07), back = open0 || R() < 0.55 ? under([moved(R() < 0.5 ? chip(big * 0.6, big * 0.6) : columns(big * 0.5, big * 0.62), big * 0.05, -big * 0.12)], 0.14) : [], reach = big * 2.6 + 0.2;
    for (let j = Math.max(0, Math.floor(py(cy - reach))); j < Math.min(MAPH, py(cy + reach)); j++) for (let i = Math.max(0, Math.floor(px(cx - reach))); i < Math.min(MAPW, px(cx + reach)); i++) {
      const x = ((i + 0.5) / MAPW - 0.5) * wide - cx, y = ((j + 0.5) / MAPH) * tall - 0.2 - cy, q = (j * MAPW + i) * 4;
      [front, back].forEach((list, k) => { for (const c of list) face[q + k] = Math.max(face[q + k], clamp(0.5 + depth(c, x, y) / SPAN, 0, 1) * 255); });
    }
    // hairline cracks leave from the corners
    const web = way === 3 ? 0.9 : 0.12 + 0.3 * R(), far = big * (way === 3 ? 3.4 : 1.2 + 2.6 * R());
    for (const [x, y] of front.flat()) if (R() < web) {
      let a = Math.atan2(y, x), x0 = cx + x, y0 = cy + y; const l = far * (0.25 + 0.75 * R()); o.last = 0;
      for (let d = 0; d < l; d += 0.012) { if (o.length < 3500 && d > (o.last || 0)) { o.last = d + 1.4 / V.px; if (y0 > 0.1 && y0 < V.lip - 0.03 && Math.abs(x0) < V.falls) o.push(x0, y0, 0.14, KIND.ice, INK.snow, 1, 0.85 * (1 - (0.8 * d) / l), x0, 0, 1); } if (R() < 0.05) a += (R() - 0.5) * 1.3; x0 += Math.cos(a) * 0.012; y0 += Math.sin(a) * 0.012; const i = Math.floor(px(x0)), j = Math.floor(py(y0)); if (i >= 0 && j >= 0 && i < MAPW && j < MAPH) { const q = (j * MAPW + i) * 4 + 2; face[q] = Math.max(face[q], 250 * (1 - d / l)); if (i + 1 < MAPW) face[q + 4] = Math.max(face[q + 4], 160 * (1 - d / l)); } }
    }
    // the thickness of the ice, as rows of dots that step back from the lip of the hole; the side that faces up catches the light
    const edge = (c, layer, z, thick, share) => {
      const w = c.length; let far = 0; for (let i = 0; i < w; i++) far += Math.hypot(c[(i + 1) % w][0] - c[i][0], c[(i + 1) % w][1] - c[i][1]);
      const rows = 3, gap = Math.max(1.55 / V.px, (far * rows) / (BREAK * (layer === 1 ? 0.62 : 0.36) * 0.72 * share));
      for (let i = 0; i < w; i++) { const [ax, ay] = c[i], [bx, by] = c[(i + 1) % w], l = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / l, ny = (bx - ax) / l, up = 0.5 + 0.5 * ny * 0.85 - 0.12 * nx;
        for (let d = 0; d < l; d += gap) for (let k = 0; k < rows; k++) {
          const t = k / (rows - 1), inn = thick * t, e = d + gap * 0.5 * (k % 2) + 0.008 * (R() - 0.5), x = cx + ax + ((bx - ax) * e) / l + nx * inn, y = cy + ay + ((by - ay) * e) / l + ny * inn; if (y < 0.03 || y > V.lip - 0.05 || Math.abs(x) > V.falls) continue;
          o.push(x, y, z - 0.15 * t, KIND.edge, k < 1 || R() < 0.3 * up ? INK.snow : k < 3 ? INK.foam : INK.mid, k ? 1 : 1.25, (k ? (0.03 + 0.75 * up * up * up) * (1 - 0.6 * t) : 0.28 + 1.0 * up * up) * (0.6 + 0.6 * R()) * (layer === 1 ? 1 : 0.4), layer + 0.9 * clamp(up, 0, 1), inn, born);
        } }
    };
    front.forEach((c, i) => edge(c, 1, 0.12, big * (i ? 0.08 : 0.15), front.length < 2 ? 1 : i ? 0.12 : 0.6)); for (const c of back) edge(c, 2, -0.3, big * 0.1, 1);
    const all = new Float32Array((BREAK + BURST) * 10); all.set(o.slice(0, BREAK * 10));
    pieces(cx, cy, big, front[0], slot % BREAKS, R, born);
    if (born > -9) for (let i = 0; i < BURST; i++) { const a = R() * TAU, l = Math.sqrt(R()) * big * 0.8; all.set([cx + Math.cos(a) * l, cy + Math.sin(a) * l, 0.3, KIND.shard, R() < 0.6 ? INK.snow : INK.foam, 1.2 + 1.8 * R() * R(), 0.6 + 0.6 * R(), born, i, 0], (BREAK + i) * 10); }
    gl.bindBuffer(gl.ARRAY_BUFFER, G.edges.buf); gl.bufferSubData(gl.ARRAY_BUFFER, (slot % BREAKS) * (BREAK + BURST) * 40, all);
  }
  /* what comes off the ice: slabs that fall and pile up on the pool, and icicles that grow on the upper edge of each hole */
  const PER = CHUNKS * CHUNK + TEETH * TOOTH;
  const slab = (R) => {   // a flat piece with five or so corners: a bright rim, a dim middle
    const n = 4 + Math.floor(R() * 3), size = 0.055 + 0.13 * R() * R(), c = Array.from({ length: n }, (_, i) => { const a = ((i + 0.6 * R()) / n) * TAU, l = size * (0.7 + 0.5 * R()); return [Math.cos(a) * l, Math.sin(a) * l * 0.8]; }), o = [];
    for (let k = 0; k < CHUNK; k++) if (k < 18) { const t = (k / 18) * n, i = Math.floor(t), q = t - i, a = c[i], b = c[(i + 1) % n]; o.push([mix(a[0], b[0], q), mix(a[1], b[1], q), 0.75]); } else { const a = R() * TAU, l = size * 0.6 * Math.sqrt(R()); o.push([Math.cos(a) * l, Math.sin(a) * l, 0.28]); }
    return { o, size };
  };
  function send(at, n) { gl.bindBuffer(gl.ARRAY_BUFFER, G.bits.buf); gl.bufferSubData(gl.ARRAY_BUFFER, at * 40, bits, at * 10, n * 10); }
  function writeChunk(c) {
    const cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), ct = Math.cos(c.tilt), st = Math.sin(c.tilt);
    c.o.forEach(([x, y, l], i) => { const u = y * ct, v = y * st, g = 0.7 + 0.5 * Math.abs(cy * st); bits.set([c.p[0] + x * cy + v * sy, c.p[1] + u, c.p[2] + v * cy - x * sy, KIND.bit, i < 9 ? INK.snow : i < 18 ? INK.foam : INK.mid, 1.05, 0.8 * l * g, 0, 0, 0], (c.at + i) * 10); });
  }
  const spotOf = (x, z) => clamp(Math.floor((x / (V.falls * 2.4) + 0.5) * 40), 0, 39) + 40 * clamp(Math.floor(z * 4), 0, 15);
  // it comes to rest on whatever lies there already, and may roll a little way down the heap
  function settle(c) {
    for (let k = 0; k < 4; k++) { const here = pile[spotOf(c.p[0], c.p[2])]; let to = null; for (const [dx, dz] of [[-0.18, 0], [0.18, 0], [0, 0.26]]) if (pile[spotOf(c.p[0] + dx, c.p[2] + dz)] < here - 0.1) to = [dx, dz]; if (!to) break; c.p[0] += to[0]; c.p[2] += to[1]; }
    const i = spotOf(c.p[0], c.p[2]); c.p[1] = pile[i] + c.size * 0.45 * Math.abs(Math.cos(c.rest)) + 0.02; pile[i] = Math.min(0.9, pile[i] + c.size * 0.34); c.tilt = c.rest; c.still = true;
  }
  function pieces(cx, cy, big, front, slot, R, born) {
    const at = slot * PER, fresh = born > -9; chunks = chunks.filter((c) => c.slot !== slot); teeth = teeth.filter((c) => c.slot !== slot);
    bits.fill(0, at * 10, (at + PER) * 10); if (fresh) send(at, PER);
    for (let i = 0, n = 2 + Math.floor(R() * (CHUNKS - 1)); i < n; i++) {
      const { o, size } = slab(R), a = R() * TAU, l = Math.sqrt(R()) * 0.75, sx = cx + Math.cos(a) * l * big, sy = Math.max(0.15, cy + Math.sin(a) * l * big), vx = (R() - 0.5) * 0.7, vy = 0.2 + 0.5 * R(), z = 0.95 + 1.25 * R() * R(), rest = 0.35 + 0.75 * R(), yaw = R() * TAU;
      const g = 3.4, land = (vy + Math.sqrt(vy * vy + 2 * g * sy)) / g;
      const c = { slot, at: at + i * CHUNK, o, size, p: [sx, sy, 0.35], v: [vx, vy, (z - 0.35) / land], yaw, tilt: R() * 3, spin: 1.5 + 2.5 * R(), rest, land: [clamp(sx + vx * land, -V.falls * 1.05, V.falls * 1.05), z], still: false };
      if (!fresh) { c.p = [c.land[0], 0, z]; settle(c); }
      chunks.push(c); writeChunk(c); if (fresh) send(c.at, CHUNK);
    }
    // the hanging points along the top of the hole are where icicles start
    const n = front.length, tips = front.filter(([, y], i) => y > big * 0.25 && y <= front[(i + 1) % n][1] + 1e-6 && y <= front[(i + n - 1) % n][1] + 0.1 * big).sort((a, b) => a[0] - b[0]), many = Math.min(tips.length, Math.floor(R() * (TEETH + 1)));
    for (let i = 0; i < many; i++) { const [tx, ty] = tips[Math.floor(((i + 0.5) / many) * tips.length)]; teeth.push({ slot, at: at + CHUNKS * CHUNK + i * TOOTH, x: cx + tx, y: cy + ty + 0.02, max: big * (0.5 + 1.1 * R()), long: 0, wide: 0.02 + 0.016 * R(), rate: 0.014 + 0.012 * R(), due: 0, fall: null, wait: 2 + 5 * R() }); const c = teeth[teeth.length - 1]; if (!fresh) c.long = c.max; writeTooth(c); if (fresh) send(c.at, TOOTH); }
  }
  function writeTooth(c, y = c.y) {
    const n = TOOTH / 4;
    for (let i = 0; i < TOOTH; i++) { const t = Math.min(1, (Math.floor(i / 4) + (i % 4) * 0.27) / (n - 1)), q = [-1, -0.35, 0.35, 1][i % 4], w = c.wide * (0.35 + 0.65 * smooth(0, 0.3, c.long)) * Math.pow(1 - t, 0.75); bits.set([c.x + w * q, y - t * c.long, c.z || 0.2, KIND.bit, q < 0 ? INK.snow : q < 0.5 ? INK.mid : INK.foam, t > 0.95 ? 1.5 : 1.25, c.long < 0.03 ? 0 : (q === -1 ? 0.85 : q === 1 ? 0.45 : 0.25) * (0.7 + 0.5 * t), 0, 0, 2], (c.at + i) * 10); }
  }
  function stepPieces(dt) {
    for (const c of chunks) if (!c.still) {
      c.v[1] -= 3.4 * dt; for (let i = 0; i < 3; i++) c.p[i] += c.v[i] * dt; c.p[0] = clamp(c.p[0], -V.falls * 1.05, V.falls * 1.05); c.tilt += c.spin * dt;
      if (c.p[1] < pile[spotOf(c.p[0], c.p[2])] + 0.05) { settle(c); }
      writeChunk(c); send(c.at, CHUNK);
    }
    for (const c of teeth) {
      if (c.fall) {
        c.fall.v -= 4.5 * dt; c.fall.y += c.fall.v * dt; writeTooth(c, c.fall.y);
        // it lands point first, bursts, and cracks the pool; another starts to grow where it hung
        if (c.fall.y - c.long < 0.02) { crack(clamp(c.x, -V.falls, V.falls), 1.1 + 0.8 * chance(), 0.3 + 0.4 * chance()); c.fall = null; c.long = 0; c.wait = 6; writeTooth(c); }
        send(c.at, TOOTH);
      } else if ((c.wait -= dt) < 0 && c.long < c.max && (c.due -= dt) < 0) { c.due = 0.2; c.long = Math.min(c.max, c.long + c.rate * 0.2 * (1.3 - c.long / c.max)); writeTooth(c); send(c.at, TOOTH); }
    }
  }
  /* the icicles on the cliffs: a tap knocks one off, it cracks the pool and its splinters stay there until the season turns */
  let loose = [], looseAt = 0;
  function icicleAt(x, y) {
    if (!solid() || shown !== "winter") return null;
    let best = null, near = 0.17;
    for (const h of still.hanging) if (!h.gone) { const k = D / (D - h.z), hx = V.eye[0] + (h.x - V.eye[0]) * k, top = V.eye[1] + (h.y - V.eye[1]) * k, d = Math.abs(hx - x); if (d < near && y < top + 0.12 && y > top - h.long * k - 0.12) { near = d; best = h; } }
    return best;
  }
  // takes an icicle's dots out of the still picture (a light below zero is not drawn), or puts them back
  function hush(points, h, gone) { h.gone = gone; for (let i = h.at * 10 + 6; i < (h.at + h.n) * 10; i += 10) points[i] = Math.abs(points[i]) * (gone ? -1 : 1); }
  function knock(h) {
    hush(still, h, true); knocked.push(still.hanging.indexOf(h)); keep();
    gl.bindBuffer(gl.ARRAY_BUFFER, G.points.buf); gl.bufferSubData(gl.ARRAY_BUFFER, h.at * 40, still, h.at * 10, h.n * 10);
    const slot = looseAt++ % LOOSE; loose = loose.filter((c) => c.slot !== slot);
    const land = Math.max(h.z, 1.1) + 0.9 * chance(), fall = Math.sqrt((2 * Math.max(0.3, h.y - h.long)) / 4.5);
    loose.push({ slot, at: BREAKS * PER + slot * TOOTH, x: h.x, y: h.y, z: h.z, long: h.long, wide: h.wide, v: 0, vz: (land - h.z) / fall, vx: (clamp(h.x, -V.half * 0.84, V.half * 0.84) - h.x) / fall });
  }
  function stepLoose(dt) {
    for (const c of loose) if (!c.down) {
      c.v -= 4.5 * dt; c.y += c.v * dt; c.x += c.vx * dt; c.z += c.vz * dt;
      if (c.y - c.long > 0.02) { writeTooth(c); for (let i = c.at * 10; i < (c.at + TOOTH) * 10; i += 10) { bits[i + 5] *= 1.4; bits[i + 6] *= 1.7; } }   // bright enough to follow down
      else { c.down = true; crack(c.x, c.z, clamp(0.35 + 0.7 * c.long, 0.45, 1.2)); for (let i = 0; i < TOOTH; i++) { const a = chance() * TAU, l = 0.42 * chance() * chance() + 0.02, q = (c.at + i) * 10; bits.set([c.x + Math.cos(a) * l, 0.02 + 0.1 * chance() * (1 - l), c.z + Math.sin(a) * l], q); bits[q + 5] = 1.2 + 1.2 * chance(); bits[q + 6] = 0.25 + 0.5 * chance(); bits[q + 9] = 1; } }
      send(c.at, TOOTH);
    }
  }
  const snap = (c) => { if (!c.fall) c.fall = { y: c.y, v: 0 }; };
  let taps = breaks.length;
  function smash(x, y) {
    // a tap on an icicle snaps it off and leaves the rest as it is
    const tooth = teeth.find((c) => !c.fall && c.long > 0.12 && Math.abs(c.x - x) < 0.06 && y < c.y && y > c.y - c.long - 0.04);
    if (tooth) { snap(tooth); return; }
    let seed; do seed = Math.floor(chance() * 1e9); while (breaks.slice(-3).some((b) => b[2] % WAYS === seed % WAYS));   // never like one of the last three
    const b = [x / (V.falls * 2.2) + 0.5, (y + 0.2) / (V.lip + 0.6), seed];
    if (breaks.length < BREAKS) breaks.push(b); else breaks[taps % BREAKS] = b;
    open(b, taps++, time); uploadFace(); keep();
    for (const c of teeth) if (c.slot !== (taps - 1) % BREAKS && c.long > 0.05 && Math.hypot(c.x - x, (c.y + 0.05 - y) * 0.75) < V.hand * 1.2) snap(c);   // the ice it hung from is gone
  }
  let landings = [];
  function thawOut() {
    thaw = 0; landings = []; slabs.fill(-99);
    const rows = Math.max(3, Math.round(V.lip / 1.35)), cols = Math.min(Math.floor(SLABS / rows), Math.max(3, Math.round((V.falls * 2) / 1.1)));
    const all = new Float32Array(SLABS * SPLASH * 10);
    for (let i = 0; i < rows * cols; i++) {
      const x = (((i % cols) + 0.5 + 0.7 * (chance() - 0.5) + (Math.floor(i / cols) % 2 ? 0.2 : -0.2)) / cols * 2 - 1) * V.falls, y = ((Math.floor(i / cols) + 0.5 + 0.6 * (chance() - 0.5)) / rows) * V.lip, go = 0.12 + (0.55 * y) / V.lip + 0.3 * chance(), down = go + Math.sqrt((2 * y) / GRAVITY);
      slabs.set([x, y, go, chance() * 90], i * 4); landings.push([down, x]);
      for (let n = 0; n < SPLASH; n++) all.set([x + (chance() - 0.5) * 1.1, 0.02, 0.4 + 0.75 * (down - go) + 0.5 * chance(), KIND.splash, chance() < 0.35 ? INK.snow : INK.foam, 1.1 + 1.3 * chance() * chance(), 0.35 + 0.6 * chance(), time + down + 0.12 * chance(), i * SPLASH + n, 0], (i * SPLASH + n) * 10);
    }
    landings.sort((a, b) => a[0] - b[0]); splashed = time + THAW + 2;
    gl.bindBuffer(gl.ARRAY_BUFFER, G.splash.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, all);
    // the falls as they froze
    gl.bindBuffer(gl.COPY_READ_BUFFER, G.water[flip].step.buf); gl.bindBuffer(gl.COPY_WRITE_BUFFER, G.sheet.step.buf); gl.copyBufferSubData(gl.COPY_READ_BUFFER, gl.COPY_WRITE_BUFFER, 0, 0, V.drops * 40);
    gl.bindBuffer(gl.COPY_READ_BUFFER, null); gl.bindBuffer(gl.COPY_WRITE_BUFFER, null);
  }
  function stepIce(dt) {
    if (thaw < 0 && season !== "winter" && freeze > 0.3) thawOut();
    if (thaw >= 0) {
      thaw += dt; while (landings.length && landings[0][0] < thaw) { const [, x] = landings.shift(); if (landings.length % 2) ring(x, 0.9 + 0.6 * chance(), 0.9); }
      if (thaw > THAW) { thaw = -1; freeze = 0; }
    } else freeze = clamp(freeze + (season === "winter" ? 0.45 : -0.6) * dt, 0, 1);
    if (freeze > 0) { stepPieces(dt); stepLoose(dt); }
    if ((dayTick += dt) > 30) { dayTick = 0; if (today() !== day && thaw < 0) { day = today(); mend(); } }
    // once winter is over the ice is gone, and the next one starts whole
    if (season !== "winter") thawed = true;
    if (thawed && thaw < 0 && (freeze === 0 || season === "winter")) { thawed = false; if (breaks.length || knocked.length) mend(); }
  }
  let dayTick = 0, thawed = false;
  function mend() {
    const w = grown.winter && grown.winter.points; if (w) { for (const h of w.hanging) if (h.gone) hush(w, h, false); if (still === w) uploadStill(); }
    knocked = []; breaks = []; taps = 0; keep(); gl.bindBuffer(gl.ARRAY_BUFFER, G.edges.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, new Float32Array(BREAKS * (BREAK + BURST) * 10)); again();
  }
  // a tap cracks the pool's ice into a star, which heals by itself
  let crackAt = 0;
  function crack(x, z, hard = 1) {
    const o = [], arms = 4 + Math.floor(chance() * 5), a0 = chance() * TAU;
    const run = (px, pz, a, long, from, fork) => {
      for (let d = 0; d < long && o.length < CRACK * 10; d += 0.035) {
        if (chance() < 0.2) a += (chance() - 0.5) * 1.2;
        px += Math.cos(a) * 0.035; pz += Math.sin(a) * 0.035; if (pz < 0.7) return;
        o.push(px, 0.01, pz, KIND.crack, INK.snow, 0.95, 0.5 * (1 - (0.75 * d) / long), time, from + d, 0);
        if (fork && d > 0.25 && chance() < 0.09) run(px, pz, a + (chance() < 0.5 ? -0.8 : 0.8), long * 0.4, from + d, false);
      }
    };
    for (let i = 0; i < arms; i++) run(x, z, a0 + ((i + 0.5 * chance()) / arms) * TAU, hard * (0.35 + 1.05 * chance()), 0, true);
    const all = new Float32Array(CRACK * 10); all.set(o.slice(0, CRACK * 10));
    gl.bindBuffer(gl.ARRAY_BUFFER, G.cracks.buf); gl.bufferSubData(gl.ARRAY_BUFFER, crackAt * CRACK * 40, all); crackAt = (crackAt + 1) % CRACKS;
  }

  /* ── the koi ──────────────────────────────────────────────────────── */

  const spine = new Float32Array(NODES * KOI * 3 * 4);
  const rgb = (h) => [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 1.9));
  // each kind of koi: skin, patches, spots, fins
  const KINDS = [
    ["#e9f4ff", "#4f93ff", "#2fd0c0", "#cfe6ff"],
    ["#fff6ee", "#ff3d3d", "#ff3d3d", "#ffd9d9"],
    ["#ffcf5e", "#ffb02e", "#fff0c0", "#ffe6a6"],
    ["#f6f8ff", "#8a93b8", "#5a6288", "#dfe6ff"],
    ["#ffe9f4", "#ff6fb1", "#c79bff", "#ffd6ea"],
  ].map((k) => k.map(rgb));

  let kois = [], turnOf = 0, tries = 0, next = 3;
  function newKoi(i, away) {
    const side = chance() < 0.5 ? -1 : 1, x = away ? side * Math.min(V.falls * 1.5, V.half * 1.3) : (chance() * 2 - 1) * V.falls * 0.9, z = away ? 5 + 2 * chance() : 1.6 + 4.6 * chance();
    const k = { i, kind: turnOf++ % KINDS.length, seed: chance(), size: V.koi * (0.8 + 0.3 * chance()), p: [x, -0.16, z], a: chance() * TAU, state: "swim", to: null, wait: 0, phase: chance() * 9, beat: 1, power: 1, ice: 0, wet: 0, light: away ? 0 : 0.6, nodes: [], ups: [], v: [0, 0, 0] };
    for (let n = 0; n < NODES; n++) { k.nodes.push([x - Math.cos(k.a) * k.size * n / (NODES - 1), -0.16, z - Math.sin(k.a) * k.size * n / (NODES - 1)]); k.ups.push([0, 1, 0]); }
    return k;
  }
  function stepKoi(k, dt, now) {
    let up = [0, 1, 1.2], want = 0.75; const p = k.p;
    // In winter it is caught in the ice as it was, once it is properly in the pool, and goes on from there in spring.
    k.wet = k.state === "swim" && Math.abs(p[0]) < Math.min(V.falls * 1.1, V.half * 0.85) ? k.wet + dt : 0;
    k.ice = clamp(k.ice + (k.wet > 2 && freeze > 0.3 && (thaw < 0 ? season === "winter" : thaw < 0.9) ? 0.7 : -0.7) * dt, 0, 1);
    if (k.ice === 1) { k.light = mix(k.light, 0.3, 1 - Math.exp(-dt * 2)); return; }
    dt *= 1 - k.ice;
    if (k.state === "gone") { if ((k.wait -= dt) < 0) kois[k.i] = newKoi(k.i, true); k.light = 0; return; }
    if (k.state === "swim" || k.state === "go") {
      if (k.state === "swim") {
        if (!k.to || (k.wait -= dt) < 0 || Math.hypot(k.to[0] - p[0], k.to[2] - p[2]) < 0.6) { k.to = [(chance() * 2 - 1) * Math.min(V.falls * 1.05, V.half * 0.8), 0, 1.5 + 5.2 * chance()]; k.wait = 7;
        }
      }
      const d = Math.hypot(k.to[0] - p[0], k.to[2] - p[2]);
      let da = Math.atan2(k.to[2] - p[2], k.to[0] - p[0]) - k.a; da = Math.atan2(Math.sin(da), Math.cos(da));
      const go = (k.state === "go" ? 1.5 : 0.55); k.a += clamp(da, -1, 1) * dt * (k.state === "go" ? 3.2 : 1.25); k.beat = mix(k.beat, go * 1.3 + Math.abs(da) * 0.5, dt * 2);
      const sp = go * (Math.abs(da) > 1.2 ? 0.5 : 1); k.v = [Math.cos(k.a) * sp, 0, Math.sin(k.a) * sp]; p[1] = mix(p[1], -0.16, dt * 3); want = k.state === "go" ? 0.6 : 0.36;
      if (k.state === "go" && freeze > 0.3) { k.state = "swim"; k.to = null; k.brave = false; }
      if (k.state === "go" && d < 0.5) { k.state = "climb"; k.power = k.brave ? 9 : 0.62 + 0.3 * chance(); ring(p[0], p[2], 0.8); }
    } else if (k.state === "climb") {
      up = [0, 0, 1]; want = 0.5;
      const open = !kois.some((q) => q !== k && q.last), vx = Math.sin(now * 1.7 + k.phase) * 0.22;
      k.power -= dt * 0.17; let vy = k.power > 0 ? mix(0.55, 1.15, clamp(k.power, 0, 1)) + 0.35 * Math.sin(now * 2.3 + k.phase) : -1;
      // the last stretch takes all its strength
      if (p[1] > V.lip - 2.2 && (open || k.last)) { vy = 2.1; k.power = 9; k.last = true; } else if (p[1] > V.lip - 2.4) vy = Math.min(vy, 0);
      k.v = [mix(k.v[0], vx, dt * 4), mix(k.v[1], vy, dt * 4), (0.42 - p[2]) * 2.5]; k.beat = mix(k.beat, 2.3 + (vy > 1.3 ? 0.9 : 0), dt * 3);
      p[0] = clamp(p[0], -V.falls * 0.92, V.falls * 0.92);
      // a moving hand that touches it knocks it off, and one that was going to make it leaves its luck to the next
      const hit = hands.find((h) => h.open && Math.hypot(h.vx, h.vy) > 0.5 && Math.hypot(h.x - p[0], h.y - clamp(h.y, p[1] - k.size * 0.8, p[1])) < h.r + 0.1);
      if (hit) { k.power = 0; k.v[0] += clamp(hit.vx * 0.3, -1.5, 1.5); if (k.brave) tries--; }
      if (freeze > 0.5) k.power = 0;   // winter has come while it was on its way up
      if (k.power <= 0) { k.state = "fall"; k.brave = false; k.v = [k.v[0] + (chance() - 0.5), 0.5, 1.1]; }
      if (p[1] > V.lip + 0.1) { k.state = "over"; k.v = [k.v[0], 2.6, -1.6]; }
    } else if (k.state === "fall") {
      up = norm([0.6 * Math.sin(now * 2), 0.4, 1]); k.v[1] = Math.max(-4.2, k.v[1] - 4.5 * dt); k.beat = 1.6; want = 0.5;
      if (p[1] < 0) { k.state = "swim"; k.last = false; k.to = null; k.wait = 0; k.a = 1.57 + (chance() - 0.5); ring(p[0], p[2], 1.5); p[1] = -0.1; }
    } else if (k.state === "over") {
      // one small hop over the brink, and it is away upstream, behind the rock
      up = [0, 0.3, 1]; k.v[1] -= 5 * dt; k.beat = 2.6; want = 0.6;
      if (k.v[1] < 0 && p[1] < V.lip + 0.1) k.light *= Math.exp(-dt * 14);
      if (p[1] < V.lip - 0.9) { k.state = "gone"; k.last = false; k.wait = 5 + 6 * chance(); return; }
    }
    p[0] += k.v[0] * dt; p[1] += k.v[1] * dt; p[2] += k.v[2] * dt;
    k.phase += k.beat * 4.2 * dt; k.light = mix(k.light, want, 1 - Math.exp(-dt * 2));
    // the body follows the head, each part drawn along by the one before
    const N = k.nodes, seg = k.size / (NODES - 1); N[0] = p.slice();
    for (let n = 1; n < NODES; n++) { const d = add(N[n], N[n - 1], -1), l = len(d) || 1; N[n] = add(N[n - 1], d, seg / l); }
    k.ups[0] = lerp3(k.ups[0], up, 1 - Math.exp(-dt * 5)); for (let n = 1; n < NODES; n++) k.ups[n] = lerp3(k.ups[n], k.ups[n - 1], 0.5);
  }
  function put(row, nodes, ups, info) {
    const o = row * 3 * NODES * 4;
    for (let n = 0; n < NODES; n++) { spine.set(nodes[n], o + n * 4); spine.set(ups[n], o + (NODES + n) * 4); }
    info.forEach((v, n) => spine.set(v, o + (NODES * 2 + n) * 4));
  }
  const hide = (row) => spine.fill(0, (row * 3 + 2) * NODES * 4, (row * 3 + 2) * NODES * 4 + 8);
  function call(x, brave) {
    // the free koi nearest the falls goes for it
    const free = kois.filter((k) => k.state === "swim").sort((a, b) => Math.hypot(a.p[0] - x, a.p[2]) - Math.hypot(b.p[0] - x, b.p[2]))[0];
    if (!free) return;
    free.state = "go"; free.brave = brave; free.to = [clamp(x, -V.falls * 0.85, V.falls * 0.85), 0, 0.5];
  }
  function stepAll(dt, now) {
    for (let i = 0; i < KOI; i++) stepKoi(kois[i], dt, now);
    // they try one after another: two are washed back down, and the third one makes it
    // In winter they wait under the ice.
    if (freeze < 0.3 && (next -= dt) < 0) {
      if (kois.filter((k) => k.state === "climb" || k.state === "go").length < 2) { tries++; call((chance() * 2 - 1) * V.falls * 0.7, tries % 3 === 0); next = 4; }
      else next = 0.6;
    }
    // the falls part around a climbing koi as well
    let s = 2; for (const k of kois) if (k.state === "climb" && s < STONES) { stones.set([k.p[0], k.p[1] - 0.1, 0.27 * k.size / 1.6, 0], s * 4); pushes.set([0, 0], s * 2); s++; }
    for (; s < STONES; s++) stones[s * 4 + 2] = 0;
    for (const k of kois) if (k.state === "gone") hide(k.i); else { const c = KINDS[k.kind]; put(k.i, k.nodes, k.ups, [[k.phase, 0.34, k.size, k.seed], [k.light, k.ice, 0, 0], ...c.map((v) => [...v, 1])]); }
    for (let i = 0; i < RINGS; i++) if (rings[i * 4 + 2] >= 0 && (rings[i * 4 + 2] += dt) > 5) rings[i * 4 + 2] = -1;
  }

  /* ── the day ──────────────────────────────────────────────────────── */

  // Each hour has its colours: water (deep, body, foam), its tint, leaves (two), flowers, rock (two), cream, stars, wood, sky (top, low); then how many stars.
  const NIGHT = ["#1f5fe0", "#4fc0ff", "#dff6ff", "#ff9fe0", "#22d06a", "#a8ffb0", "#ff5fc4", "#2b49c8", "#7fb0ff", "#f3f0ff", "#ffffff", "#8a78c8", "#02030a", "#0a1230", 1];
  const SMALL = ["#4a35e0", "#7f9bff", "#ece6ff", "#6ff0ff", "#12b58c", "#8affd8", "#c77dff", "#3f2fb8", "#9a90ff", "#e6e4ff", "#ffffff", "#7a68c0", "#03020c", "#120e36", 1];
  const DAWN = ["#c04a8c", "#ff9fa8", "#fff0dc", "#ffd27a", "#3fc48a", "#e6ffb0", "#ff86a8", "#8a4a9c", "#ffb0a8", "#ffe0b0", "#fff0e6", "#b87a80", "#1a1a44", "#c4586a", 0.35];
  const DAY = ["#0f8fd0", "#46e0f0", "#ffffff", "#fff0a0", "#38cf4a", "#dcff8a", "#ff6fa0", "#2f78a8", "#9ce0ee", "#fff4c8", "#ffffff", "#c09a70", "#0a3f74", "#2f8fb4", 0];
  const GOLDEN = ["#7a3fd8", "#ffb458", "#fff4d6", "#ff7fb0", "#7ac040", "#fff08a", "#ff5a7a", "#6a3f9a", "#ff9f7a", "#ffdf90", "#fff0d8", "#c88a50", "#231a5a", "#c8603e", 0.1];
  const DUSK = ["#8a34c8", "#ff7fb8", "#ffe6e0", "#ffb35a", "#2fb08a", "#c8ffc0", "#ff62a0", "#6a3ab0", "#e090d8", "#ffe6d0", "#fff4ff", "#a878b0", "#0e0c30", "#7a2f74", 0.7];
  const HOURS = [[0, NIGHT], [1.8, SMALL], [4.4, SMALL], [6.5, DAWN], [8.6, DAY], [15.6, DAY], [17.9, GOLDEN], [19.4, DUSK], [21, NIGHT], [24, NIGHT]].map(([h, c]) => [h, c.map((v) => (typeof v === "string" ? rgb(v) : v))]);
  // What each season does to those colours, by day and by night: leaves (two), flowers, the second flower, evergreens (two),
  // and the bright one for turning leaves and fireflies. Spring leaves them as they are.
  const TINTS = {
    summer: [["#1a9e34", "#a8ea50", "#4a62ff", "#cfeaff", "#18904a", "#9be07a", "#ffe98a"], ["#0c9a4c", "#78f090", "#5a50ff", "#bfe0ff", "#0c8f60", "#6fe0a0", "#e6ff7a"]],
    autumn: [["#dc2414", "#ffa62e", "#ff3818", "#ffcf6a", "#3f9a4e", "#a8c850", "#ff7014"], ["#d42a30", "#ffa442", "#ff3f48", "#ffbe6a", "#1d8f62", "#6fc88a", "#ff7428"]],
    winter: [["#6f9ab8", "#d4ecff", "#ff4466", "#cfe6ff", "#2f8f6c", "#8fd0b4", "#ffffff"], ["#4a78c8", "#b8d8ff", "#ff3f6a", "#b8d0ff", "#1c8068", "#6ac0b0", "#ffffff"]],
  };
  for (const k in TINTS) TINTS[k] = TINTS[k].map((l) => l.map(rgb));
  const SNOW = [rgb("#f2f9ff"), rgb("#c4dcff")], share4 = Object.fromEntries(SEASONS.map((k) => [k, k === season ? 1 : 0]));
  let INKS = HOURS[0][1];
  const inks = new Float32Array(48), asked = parseFloat(params.get("hour"));
  const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
  let live = !(asked >= 0 && asked < 24), hour = live ? nowHour() : asked;
  function hues() {
    let i = 0; while (hour >= HOURS[i + 1][0]) i++;
    const f = smooth(HOURS[i][0], HOURS[i + 1][0], hour), a = HOURS[i][1], b = HOURS[i + 1][1];
    INKS = a.map((c, k) => (typeof c === "number" ? mix(c, b[k], f) : lerp3(c, b[k], f)));
    // the seasons mix while one gives way to the next, and each still takes a little of the hour's own colour
    const dark = INKS[14], own = [INKS[4], INKS[5], INKS[6], INKS[3], INKS[4], INKS[5], INKS[9]], list = INKS.slice(0, 12);
    const seven = own.map((c, i) => { let o = c.map((v) => v * share4.spring); for (const k in TINTS) if (share4[k] > 0) { const t = lerp3(TINTS[k][0][i], TINTS[k][1][i], dark); o = add(o, lerp3(t, c, i === 2 || i === 3 ? 0.12 : 0.18), share4[k]); } return o; });
    [list[4], list[5], list[6], list[3]] = seven; const snow = lerp3(lerp3(SNOW[0], SNOW[1], dark), INKS[2], 0.45);
    inks.set([...list, seven[4], seven[5], snow, seven[6]].flat());
  }

  /* ── frame ────────────────────────────────────────────────────────── */

  const proj = new Float32Array(16);
  // The eye never moves; only the water, the light and what lives in it do.
  function aim() {
    const n = 1, f = 60, k = n / D, e = V.eye, l = (-V.half - e[0]) * k, r = (V.half - e[0]) * k, b = (V.bottom - e[1]) * k, t = (V.top - e[1]) * k;
    proj.set([2 * n / (r - l), 0, 0, 0, 0, 2 * n / (t - b), 0, 0, (r + l) / (r - l), (t + b) / (t - b), -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]);
  }
  let time = 0, frames = 0, flip = 0, share = 1;
  function use({ p, u }) {
    gl.useProgram(p); if (u.uProj) gl.uniformMatrix4fv(u.uProj, false, proj); if (u.uEye) gl.uniform3fv(u.uEye, V.eye); if (u.uTime) gl.uniform1f(u.uTime, time);
    if (u.uDot) gl.uniform1f(u.uDot, DPR * clamp(V.px / 50, 0.62, 1.7)); if (u.uInk) gl.uniform3fv(u.uInk, inks); if (u.uLip) gl.uniform1f(u.uLip, V.lip); if (u.uWide) gl.uniform1f(u.uWide, V.falls);
    if (u.uFreeze) gl.uniform1f(u.uFreeze, freeze); if (u.uBroken) gl.uniform1i(u.uBroken, 1); if (u.uThaw) { gl.uniform1f(u.uThaw, thaw); if (thaw >= 0) gl.uniform4fv(u.uSlab, slabs); }
    return u;
  }
  function flow(dt) {
    const u = use(G.fall), n = Math.round(V.drops * share);
    if (thaw >= 0) gl.uniform1f(u.uFreeze, 0); gl.uniform1f(u.uDt, dt); gl.uniform1i(u.uFrame, frames++); gl.uniform4fv(u.uStone, stones); gl.uniform2fv(u.uPush, pushes);
    gl.bindVertexArray(G.water[flip].step.vao); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, G.tf); gl.bindBuffer(gl.ARRAY_BUFFER, null);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, G.water[1 - flip].step.buf);
    gl.enable(gl.RASTERIZER_DISCARD); gl.beginTransformFeedback(gl.POINTS); gl.drawArrays(gl.POINTS, 0, n); gl.endTransformFeedback(); gl.disable(gl.RASTERIZER_DISCARD);
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER, 0, null); gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK, null); gl.bindVertexArray(null); flip = 1 - flip;
  }
  function draw() {
    const T = G.targets; aim();
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, G.broken); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.spine);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, NODES, KOI * 3, 0, gl.RGBA, gl.FLOAT, spine);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, T[0].fb); gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
    // dark bodies first: rock, then whatever swims
    const dim = INKS[13].map((v) => v * 0.02);
    let u = use(G.wall); gl.uniform3fv(u.uFill, dim); gl.bindVertexArray(G.rock.vao); gl.drawArrays(gl.TRIANGLES, 0, G.rock.n);
    const h = hands[0].r > hands[1].r ? hands[0] : hands[1];
    const beings = (hull) => {
      u = use(G.being); gl.uniform1i(u.uSpine, 0); gl.uniform1f(u.uHull, hull); gl.uniform3fv(u.uFill, dim); gl.uniform3f(u.uLamp, -0.35, 0.75, 0.8);
      const kind = hull ? gl.TRIANGLES : gl.POINTS, k = hull ? G.koiHull : G.koi;
      gl.bindVertexArray(k.vao); gl.drawArraysInstanced(kind, 0, k.n, KOI);
    };
    beings(1);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.depthMask(false);
    u = use(G.still); gl.uniform4fv(u.uRing, rings); gl.uniform1f(u.uStars, INKS[14]); gl.uniform1f(u.uPx, V.px);
    gl.uniform2f(u.uHand, h.x, h.gap); gl.uniform1f(u.uBright, h.open ? h.r / V.hand : 0); gl.uniform1f(u.uReach, V.hand);
    gl.uniform1f(u.uFade, fade); gl.bindVertexArray(G.points.vao); gl.drawArrays(gl.POINTS, 0, G.points.n);
    if (freeze > 0) { gl.uniform1f(u.uFade, freeze); gl.bindVertexArray(G.cracks.vao); gl.drawArrays(gl.POINTS, 0, G.cracks.n); if (breaks.length) { gl.bindVertexArray(G.edges.vao); gl.drawArrays(gl.POINTS, 0, breaks.length * (BREAK + BURST)); gl.bindVertexArray(G.bits.vao); gl.drawArrays(gl.POINTS, 0, breaks.length * PER); } if (loose.length) { gl.bindVertexArray(G.bits.vao); gl.drawArrays(gl.POINTS, BREAKS * PER, LOOSE * TOOTH); } }
    if (time < splashed) { gl.uniform1f(u.uFade, 1); gl.bindVertexArray(G.splash.vao); gl.drawArrays(gl.POINTS, 0, G.splash.n); }
    u = use(G.drop); gl.uniform2f(u.uView, canvas.width / 2, canvas.height / 2); gl.uniform2f(u.uHand, h.x, h.gap); gl.uniform1f(u.uBright, h.open ? h.r / V.hand : 0);
    const many = Math.round(V.drops * share);
    if (thaw >= 0) { gl.uniform1f(u.uShed, 1); gl.bindVertexArray(G.sheet.draw); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many); gl.uniform1f(u.uFreeze, 0); }
    gl.uniform1f(u.uShed, 0); gl.bindVertexArray(G.water[flip].draw); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, many);
    beings(0);
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(G.empty);
    // a small soft glow and a wider faint one
    u = G.blur.u; gl.useProgram(G.blur.p); gl.uniform1i(u.uTex, 0);
    const pass = (from, to, x, y, cut) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb); gl.viewport(0, 0, to.w, to.h); gl.bindTexture(gl.TEXTURE_2D, from.tex); gl.uniform2f(u.uStep, x / to.w, y / to.h); gl.uniform1f(u.uCut, cut); gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const [full, one, a, b, a4, b4, a8, b8] = T;
    pass(full, one, 0.5, 0.5, 0.3); pass(one, a, 0.6, 0, 0); pass(a, b, 0, 1, 0); pass(b, a, 1, 0, 0); pass(a, b, 0, 1, 0);
    pass(b, a4, 0.6, 0, 0); pass(a4, b4, 0, 1, 0); pass(b4, a8, 0.6, 0, 0); pass(a8, b8, 0, 1, 0); pass(b8, a8, 1.8, 0, 0); pass(a8, b8, 0, 1.8, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(G.final.p); u = G.final.u;
    [[full, "uTex"], [b, "uNear"], [b8, "uFar"]].forEach(([t, name], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniform1i(u[name], i); });
    gl.uniform3fv(u.uSkyTop, INKS[12].map((v) => v * 0.32)); gl.uniform3fv(u.uSkyLow, INKS[13].map((v) => v * 0.3));
    gl.uniform4f(u.uRoom, -V.half, V.bottom, 2 * V.half, V.top - V.bottom); gl.uniform1f(u.uLip, V.lip - 0.5);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ── the panel: the same clock and scrubber as Koi Valley and the other pages ─ */

  const timeEls = document.querySelectorAll(".wf-panel .time"), phaseEls = document.querySelectorAll(".wf-panel .phase"), slider = document.getElementById("wf-hour");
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
  const panel = document.querySelector(".wf-panel"), toggle = document.getElementById("wf-toggle");
  const openPanel = (open) => { panel.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open)); };
  if (panel && toggle) {
    toggle.addEventListener("click", () => openPanel(!panel.classList.contains("open")));
    panel.addEventListener("keydown", (e) => { if (e.key === "Escape" && panel.classList.contains("open")) { openPanel(false); toggle.focus(); } });
  }

  // The season turns quietly: the plants dim, change what they carry, and light up again, while the water runs on.
  const chips = [...document.querySelectorAll("[data-season]")], grown = {};
  let fade = 1, shown = season;
  // works on a season's plants for a few milliseconds, or until they are done, and says whether they are
  function grow(k, ms = Infinity) {
    const g = grown[k] || (grown[k] = { work: buildScene(k), points: null }), until = performance.now() + ms;
    while (!g.points && performance.now() < until) { const n = g.work.next(); if (n.done) g.points = n.value; }
    return g.points;
  }
  function syncSeason() { document.documentElement.dataset.season = season; for (const b of chips) b.setAttribute("aria-pressed", String(b.dataset.season === season)); }
  function turnSeason(dt) {
    for (const k of SEASONS) share4[k] = clamp(share4[k] + (k === shown ? 1 : -1) * dt * 1.4, 0, 1);
    const sum = SEASONS.reduce((a, k) => a + share4[k], 0) || 1; for (const k of SEASONS) share4[k] /= sum;
    if (shown === season) {
      fade = Math.min(1, fade + dt * 1.6);
      // once the card is open the other seasons get ready, a little in each frame
      if (panel && panel.classList.contains("open")) { const k = SEASONS.find((q) => !(grown[q] && grown[q].points)); if (k) grow(k, 3); }
      return;
    }
    if (thaw >= 0 ? thaw < 2.1 : freeze > 0.3 && shown === "winter") { grow(season, 4); return; }   // the plants turn once the ice is down
    if (grow(season, 10) && (fade = Math.max(0, fade - dt * 2.4)) === 0) { shown = season; still = grow(shown); uploadStill(); }
  }
  for (const b of chips) b.addEventListener("click", () => { season = b.dataset.season; syncSeason(); });
  syncSeason();

  let last = 0;
  function advance(dt) {
    time += dt;
    moveHands(dt); stepIce(dt); stepAll(dt, time);
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (gl.isContextLost()) return;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016) * (reduced.matches ? 0.35 : 1);
    if (last) watchSpeed(now - last);
    last = now; stepClock(now, dt); turnSeason(dt); hues(); advance(dt);
    flow(dt); draw();
  }

  // If the device can't keep up, draw a little less sharply, then with less water, rather than stutter.
  let slow = 0;
  function watchSpeed(ms) {
    if (ms > 200) return;  // the tab was away
    slow = ms > 24 ? slow + 1 : Math.max(0, slow - 2);
    if (slow <= 45) return;
    slow = 0;
    if (DPR > 1) { DPR = Math.max(1, DPR * 0.8); fit(); makeTargets(); } else share = Math.max(0.4, share * 0.8);
  }
  function fit() { canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR); }
  let wide = 0;
  function stock() {
    const cold = freeze; let far = 0;
    for (let k = 0; k < 30 && far < 0.7; k++) {
      kois = Array.from({ length: KOI }, (_, i) => newKoi(i, false)); if (cold < 1) return;
      // let them swim for a while, so that winter catches them mid-turn, and not on top of each other
      freeze = 0; for (let t = 0; t < 6; t += 1 / 20) for (const q of kois) stepKoi(q, 1 / 20, t); freeze = cold;
      far = Math.min(...kois.flatMap((a, i) => kois.slice(i + 1).map((b) => dist(a.nodes[NODES / 2], b.nodes[NODES / 2])))); if (kois.some((q) => Math.abs(q.nodes[0][0] - q.nodes[NODES - 1][0]) < q.size * 0.5)) far = 0;   // nor head-on, where a still koi is hard to make out
      for (const q of kois) q.ice = 1;
    }
  }
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); W = window.innerWidth; H = window.innerHeight; fit();
    if (thaw >= 0) { thaw = -1; freeze = 0; }
    V = layout(); buildWall(); for (const k in grown) delete grown[k]; still = grow(shown);
    if (shown === "winter") for (const i of knocked) if (still.hanging[i]) hush(still, still.hanging[i], true);
    // the ones already caught in the ice stay as they are when only the height changes, as it does when a phone hides its bars
    if (!kois.length || W !== wide || freeze < 1) stock();
    wide = W;
    hues(); upload(); makeTargets();
  }
  setupGL(); resize();
  // let the curtains form before anyone sees it
  const cold = freeze; freeze = 0; aim(); for (let k = 0; k < 110; k++) flow(1 / 30); freeze = cold;
  for (let t = parseFloat(params.get("t")) || 0; t > 0; t -= 1 / 30) advance(1 / 30);
  let rt = 0;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { if (window.innerWidth !== W || window.innerHeight !== H) resize(); }, 150); });
  canvas.addEventListener("webglcontextlost", (e) => e.preventDefault());
  canvas.addEventListener("webglcontextrestored", () => { setupGL(); upload(); makeTargets(); });

  /* ── touching it ──────────────────────────────────────────────────── */

  const handOf = (e) => hands.find((h) => h.id === e.pointerId) || hands.find((h) => h.id === null) || null;
  function reach(e, want) { const h = handOf(e); if (!h) return; h.id = e.pointerId; [h.tx, h.ty] = toWorld(e.clientX, e.clientY); h.want = want; }
  let lastRing = 0;
  function stir(e, strength) { const p = toPool(e.clientX, e.clientY); if (!p) return; const now = performance.now(); if (strength < 1 && now - lastRing < 260) return; lastRing = now; if (freeze < 0.5) ring(p[0], p[2], strength); else if (strength > 1) crack(p[0], p[2]); }
  canvas.addEventListener("pointerdown", (e) => { reach(e, e.pointerType === "mouse" ? 1.35 : 1); stir(e, 1.3); if (solid()) { const [x, y] = toWorld(e.clientX, e.clientY), h = icicleAt(x, y); if (h) knock(h); else if (Math.abs(x) < V.falls && y > 0.1 && y < V.lip) smash(x, y); } });
  canvas.addEventListener("pointermove", (e) => { const down = e.buttons > 0; if (e.pointerType !== "mouse" && !down) return; reach(e, e.pointerType === "mouse" ? (down ? 1.35 : 0.9) : 1); stir(e, 0.4); if (e.pointerType === "mouse") canvas.style.cursor = icicleAt(...toWorld(e.clientX, e.clientY)) ? "pointer" : ""; });
  const letGo = (e) => { const h = hands.find((q) => q.id === e.pointerId); if (!h) return; if (e.type === "pointerup" && e.pointerType === "mouse") { h.want = 0.9; return; } h.want = 0; h.id = null; };
  for (const type of ["pointerup", "pointercancel", "pointerleave"]) canvas.addEventListener(type, letGo);

  requestAnimationFrame(frame);
})();
