/* ASCII aquarium: sea creatures seen from above, drawn as shaded character tiles. */
(function (global) {
  "use strict";

  const TAU = Math.PI * 2;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const fract = (x) => x - Math.floor(x);
  function hash2(x, y) {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  const mixc = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

  // Light from the upper left, above the water.
  const LX = -0.42, LY = -0.5, LZ = 0.76;

  /* ── hit record ───────────────────────────────────────────────────── */

  // A sample writes the lit colour, its coverage, how bright it is (picks the glyph)
  // and optionally a fixed glyph (fin rays, spots, outlines).
  const hit = { r: 0, g: 0, b: 0, a: 1, l: 1, ch: "", glow: 0, ink: null };
  function put(col, l, a, ch, glow) {
    hit.r = col[0] * l;
    hit.g = col[1] * l;
    hit.b = col[2] * l;
    hit.l = l;
    hit.a = a === undefined ? 1 : a;
    hit.ch = ch || "";
    hit.glow = glow || 0;
    hit.ink = null;
    return true;
  }
  // Shade a rounded surface whose normal in screen space is (nx, ny).
  function lit(nx, ny) {
    const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return 0.34 + 0.66 * clamp(nx * LX + ny * LY + nz * LZ, 0, 1);
  }
  // A line glyph that follows a direction on screen.
  function lineGlyph(dx, dy) {
    const d = Math.hypot(dx, dy) || 1;
    if (Math.abs(dy) < 0.38 * d) return "-";
    if (Math.abs(dx) < 0.38 * d) return "|";
    return dx * dy > 0 ? "\\" : "/";
  }
  function inPoly(p, x, y) {
    let inside = false;
    for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
      const xi = p[i], yi = p[i + 1], xj = p[j], yj = p[j + 1];
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }

  /* ── frames ───────────────────────────────────────────────────────── */

  // Every creature hands its shape function three views of the sample point:
  //   s, a   along the bending spine (0 snout .. 1 tail tip) and across it, signed, in body lengths
  //   hx, hy in the rigid frame of the head: forward and to the right, in body lengths
  //   sx, sy screen-space directions of the local "right" axis, for turning normals and fin rays
  const F = { s: 0, a: 0, hx: 0, hy: 0, tx: 1, ty: 0, px: 0, py: 1, htx: 1, hty: 0, season: "summer" };

  // Normal on screen for a point that sits `across` (-1..1) over a body whose right-hand side
  // points along (px, py) in screen space.
  function bodyLight(across, px, py, k) {
    k = k === undefined ? 0.85 : k;
    return lit(px * across * k, py * across * k);
  }
  // Screen direction of a vector given in head frame (forward f, right r).
  function headDir(f, r) {
    return [F.htx * f - F.hty * r, F.hty * f + F.htx * r];
  }

  /* ── species ──────────────────────────────────────────────────────── */

  // Each species: { len (spine extent in body lengths), reach (how far its shape strays from the spine),
  //   shape(c, t) -> boolean, writing `hit` }.

  /* Hammerhead: a wide cephalofoil with eyes at its tips, tall dorsal, long upper tail lobe. */
  const HAMMER = { back: [104, 112, 112], edge: [150, 156, 150], belly: [196, 198, 190], eye: [18, 20, 22] };
  function hammerW(s) {
    if (s < 0.06) return 0.04 + 0.3 * s;
    if (s < 0.3) return 0.058 + 0.034 * smooth(0.06, 0.3, s);
    return 0.014 + 0.078 * (1 - smooth(0.3, 0.8, s));
  }
  const hammerhead = {
    len: 1,
    reach: 0.26,
    shape(c) {
      const { s, a, hx, hy, px, py } = F;
      // Cephalofoil: a flat bar across the head, gently swept back, scalloped at the front.
      const q = hy / 0.165;
      if (Math.abs(q) <= 1 && hx < 0.03) {
        const front = 0.022 - 0.03 * q * q + 0.004 * Math.cos(q * 9);
        const rear = -0.048 - 0.02 * q * q;
        if (hx <= front && hx >= rear) {
          if (Math.abs(q) > 0.86 && Math.abs(hx - (front + rear) / 2) < 0.012) return put(HAMMER.eye, 1, 1, "o");
          const t = (hx - (front + rear) / 2) / ((front - rear) / 2);
          const [nx, ny] = headDir(t * 0.6, q * 0.25);
          const col = mixc(HAMMER.back, HAMMER.edge, smooth(0.5, 1, Math.abs(q)));
          return put(col, lit(nx, ny), 1);
        }
      }
      // Pectoral fins, swept back.
      const sa = Math.abs(a);
      const pec = [0.22, 0.07, 0.32, 0.08, 0.46, 0.25, 0.41, 0.26];
      if (inPoly(pec, s, sa)) return put(HAMMER.back, 0.78, 1, lineGlyph(...dirOnScreen(s - 0.27, sa - 0.06, a)));
      const pel = [0.58, 0.035, 0.62, 0.035, 0.68, 0.085, 0.65, 0.09];
      if (inPoly(pel, s, sa)) return put(HAMMER.back, 0.72, 1, "");
      if (s < 0 || s > 1) return false;
      // Tail: from above the tall caudal reads as a thin blade; the upper lobe runs on to the tip.
      if (s > 0.8) {
        const w = 0.012 * (1 - smooth(0.8, 1, s)) + 0.006;
        const sway = 0.02 * smooth(0.82, 1, s);
        if (Math.abs(a - sway * Math.sin(c.phase)) < w) return put(HAMMER.back, 0.8, 1, lineGlyph(F.tx, F.ty));
        return false;
      }
      const w = hammerW(s);
      if (sa > w) return false;
      const across = a / w;
      // Dorsal fin seen from above: a dark blade down the spine.
      if (s > 0.27 && s < 0.4 && Math.abs(across) < 0.16) return put(HAMMER.back, 0.55, 1, lineGlyph(F.tx, F.ty));
      const col = mixc(HAMMER.back, HAMMER.edge, smooth(0.55, 1, Math.abs(across)));
      return put(col, bodyLight(across, px, py), 1);
    },
  };
  // Turn a direction given in (along spine, across |a|) into screen space at the sample.
  function dirOnScreen(ds, da, a) {
    const side = a < 0 ? -1 : 1;
    return [F.tx * ds + F.px * da * side, F.ty * ds + F.py * da * side];
  }

  /* Whale shark: broad flat head, white spots between pale cross stripes, three ridges. */
  const WHALE = { back: [36, 56, 78], edge: [70, 92, 112], spot: [214, 224, 228], ridge: [92, 116, 134] };
  function whaleW(s) {
    if (s < 0.06) return 0.11 * Math.pow(s / 0.06, 0.45);
    if (s < 0.24) return 0.11 + 0.012 * smooth(0.06, 0.24, s);
    return 0.016 + 0.106 * (1 - smooth(0.24, 0.8, s));
  }
  const whaleShark = {
    len: 1,
    reach: 0.3,
    shape(c) {
      const { s, a, px, py } = F;
      const sa = Math.abs(a);
      const pec = [0.22, 0.08, 0.32, 0.09, 0.46, 0.29, 0.4, 0.3];
      if (inPoly(pec, s, sa)) {
        const spot = hash2(Math.floor(s * 60), Math.floor(sa * 60)) < 0.12;
        return put(spot ? WHALE.spot : WHALE.back, 0.8, 1, spot ? "." : lineGlyph(...dirOnScreen(s - 0.27, sa - 0.08, a)));
      }
      if (s < 0 || s > 1) return false;
      if (s > 0.8) {
        const w = 0.016 * (1 - smooth(0.8, 1, s)) + 0.008;
        if (Math.abs(a) < w) return put(WHALE.back, 0.82, 1, lineGlyph(F.tx, F.ty));
        return false;
      }
      const w = whaleW(s);
      if (sa > w) return false;
      const across = a / w;
      const l = bodyLight(across, px, py, 0.7);
      // Ridges along the back.
      if (s > 0.12 && s < 0.7 && (Math.abs(across) < 0.07 || Math.abs(Math.abs(across) - 0.42) < 0.06))
        return put(WHALE.ridge, l, 1, lineGlyph(F.tx, F.ty));
      // Mouth: a wide pale line across the front of the head.
      if (s < 0.018 && Math.abs(across) < 0.85) return put(WHALE.edge, l * 0.6, 1, "-");
      // Pale cross stripes with spots in the panels between them, finer on the head.
      const k = s < 0.18 ? 64 : 34;
      const gu = s * k, gv = a * k * 1.15;
      const fu = fract(gu) - 0.5, fv = fract(gv + (Math.floor(gu) % 2) * 0.5) - 0.5;
      if (s > 0.18 && Math.abs(fu) > 0.44) return put(mixc(WHALE.back, WHALE.spot, 0.45), l, 1, "|");
      if (fu * fu + fv * fv < 0.05) return put(WHALE.spot, l, 1, "o");
      const col = mixc(WHALE.back, WHALE.edge, smooth(0.6, 1, Math.abs(across)));
      return put(col, l, 1);
    },
  };

  /* Sea turtle: domed shell of plates, slow sweeping front flippers. Rigid, in the head frame. */
  const TURTLE = { shell: [116, 82, 44], plate: [170, 122, 58], seam: [52, 34, 20], skin: [132, 136, 100], scale: [196, 192, 150] };
  // Plate centres on the shell, as fractions of its half axes (forward, right).
  const PLATES = [
    [0.62, 0], [0.3, 0], [-0.02, 0], [-0.34, 0], [-0.64, 0],
    [0.42, 0.52], [0.1, 0.6], [-0.22, 0.6], [-0.52, 0.48],
    [0.42, -0.52], [0.1, -0.6], [-0.22, -0.6], [-0.52, -0.48],
  ];
  function flipper(hx, hy, rootX, rootY, ang, len, w0, w1) {
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const dx = hx - rootX, dy = hy - rootY;
    const u = dx * ca + dy * sa; // along the flipper
    const v = -dx * sa + dy * ca;
    if (u < 0 || u > len) return -1;
    const t = u / len;
    const w = mix(w0, w1, t) * Math.sin(Math.PI * Math.min(1, 0.15 + t)) ;
    if (Math.abs(v) > w) return -1;
    return v / w;
  }
  const turtle = {
    len: 0.2,
    reach: 0.75,
    rigid: true,
    shape(c) {
      const { hx, hy } = F;
      // Front flippers: long paddles that sweep back and forward together.
      const sweep = Math.sin(c.phase);
      for (const side of [-1, 1]) {
        const ang = side * (1.95 - 0.55 * sweep);
        const v = flipper(hx, hy, 0.12, side * 0.16, ang, 0.44, 0.075, 0.03);
        if (v > -1) {
          const [nx, ny] = headDir(0, v * 0.6 * side);
          const spot = hash2(Math.floor(hx * 70 + 99), Math.floor(hy * 70 + 99)) < 0.3;
          return put(spot ? TURTLE.scale : TURTLE.skin, lit(nx, ny) * 0.92, 1, spot ? "." : "");
        }
        const vr = flipper(hx, hy, -0.27, side * 0.11, side * (2.5 - 0.25 * sweep), 0.15, 0.05, 0.02);
        if (vr > -1) return put(TURTLE.skin, 0.8, 1, "");
      }
      // Head and neck.
      const qh = ((hx - 0.36) / 0.1) ** 2 + (hy / 0.072) ** 2;
      if (qh < 1) {
        if (Math.abs(hy) > 0.035 && Math.abs(hy) < 0.06 && Math.abs(hx - 0.39) < 0.016) return put([20, 20, 16], 1, 1, "o");
        const [nx, ny] = headDir((hx - 0.36) / 0.1 * 0.7, hy / 0.072 * 0.7);
        const cell = hash2(Math.floor(hx * 90), Math.floor(hy * 90 + 50)) < 0.35;
        return put(cell ? TURTLE.scale : TURTLE.skin, lit(nx, ny), 1, cell ? ":" : "");
      }
      // Tail.
      if (Math.abs(hy) < 0.025 * (1 - (-0.36 - hx) / 0.1) && hx < -0.34 && hx > -0.46) return put(TURTLE.skin, 0.8, 1, "");
      // Shell.
      const fx = (hx + 0.02) / 0.34, fy = hy / 0.25;
      const r = fx * fx + fy * fy;
      if (r > 1) return false;
      const [nx, ny] = headDir(fx * 0.8, fy * 0.8);
      const l = lit(nx, ny);
      if (r > 0.8) {
        // Marginal plates around the rim.
        const ang = Math.atan2(fy, fx);
        if (Math.abs(fract(ang / TAU * 26) - 0.5) > 0.42 || r < 0.84) return put(TURTLE.seam, l, 1, "");
        return put(TURTLE.shell, l, 1, "");
      }
      let d1 = 9, d2 = 9;
      for (const p of PLATES) {
        const d = (fx - p[0]) ** 2 + (fy - p[1]) ** 2;
        if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
      }
      if (Math.sqrt(d2) - Math.sqrt(d1) < 0.07) return put(TURTLE.seam, l, 1, "");
      const col = mixc(TURTLE.plate, TURTLE.shell, smooth(0, 0.12, d1));
      return put(col, l, 1);
    },
  };

  /* Blue-spotted stingray: a round disc with rippling edges, bright blue spots, ribbon tail. */
  const STING = { disc: [150, 122, 70], rim: [116, 96, 58], spot: [60, 150, 236], tail: [70, 120, 190] };
  const stingray = {
    len: 1,
    reach: 0.3,
    shape(c) {
      const { s, a, hx, hy } = F;
      // Disc, in the head frame: front at hx 0, centred at hx -0.2.
      const cx = hx + 0.2;
      const ang = Math.atan2(hy, cx);
      const ripple = 0.012 * Math.sin(c.phase * 1.4 - Math.abs(ang) * 5);
      const R = 0.2 * (1 + 0.12 * Math.cos(2 * ang)) * (1 - 0.06 * Math.max(0, Math.cos(ang))) + ripple;
      const r = Math.hypot(cx, hy);
      if (r < R) {
        const t = r / R;
        const [nx, ny] = headDir(cx / R * 0.6, hy / R * 0.6);
        const l = lit(nx, ny);
        // Eyes and spiracles.
        if (Math.abs(Math.abs(hy) - 0.035) < 0.013 && Math.abs(hx + 0.06) < 0.012) return put([30, 26, 18], 1, 1, "o");
        const gx = (cx + 1) * 34, gy = (hy + 1) * 34;
        const fx = fract(gx) - 0.5, fy = fract(gy + (Math.floor(gx) % 2) * 0.5) - 0.5;
        const spot = hash2(Math.floor(gx), Math.floor(gy + (Math.floor(gx) % 2) * 0.5)) < 0.42;
        if (t < 0.9 && spot && fx * fx + fy * fy < 0.07) return put(STING.spot, 0.6 + 0.4 * l, 1, "o", 0.15);
        const col = mixc(STING.disc, STING.rim, smooth(0.75, 1, t));
        return put(col, l, 1, t > 0.93 ? lineGlyph(-hy, cx) : "");
      }
      // Tail along the spine; a blue band on each side and a sting partway down.
      if (s > 0.38 && s < 1) {
        const w = 0.022 * (1 - smooth(0.4, 1, s)) + 0.004;
        if (Math.abs(a) < w) {
          const band = Math.abs(a) > w * 0.5 && s < 0.75;
          return put(band ? STING.tail : STING.disc, 0.85, 1, lineGlyph(F.tx, F.ty));
        }
      }
      return false;
    },
  };

  /* Manta ray: broad swept wings that beat slowly, white shoulder chevrons, cephalic horns. */
  const MANTA = { back: [34, 40, 54], edge: [56, 64, 80], white: [222, 226, 230] };
  const manta = {
    len: 1.45,
    reach: 0.75,
    rigid: false,
    shape(c) {
      const { s, a, hx, hy } = F;
      const beat = Math.cos(c.phase);
      const span = 0.62 * (0.86 + 0.14 * beat);
      const ahy = Math.abs(hy);
      // Cephalic horns at the front.
      if (hx > -0.02 && hx < 0.08 && Math.abs(ahy - 0.075) < 0.018 - hx * 0.1) return put(MANTA.back, 0.8, 1, "|");
      // Wings: leading edge from the head out to a swept tip, trailing edge back to the tail root.
      const tipX = -0.3 + 0.04 * beat;
      const wing = [0.02, 0.0, 0.02, 0.1, tipX + 0.16, span * 0.72, tipX, span, tipX - 0.06, span * 0.9, -0.42, 0.2, -0.56, 0.06, -0.56, 0.0];
      if (inPoly(wing, hx, ahy)) {
        const t = ahy / span;
        const [nx, ny] = headDir(0, (hy < 0 ? -1 : 1) * (t * 0.7 - 0.15 * beat));
        const l = lit(nx, ny);
        if (hx < -0.04 && hx > -0.2 && ahy > 0.1 && ahy < 0.34 && hx > -0.04 - (ahy - 0.1) * 0.55 && hx < -0.04 - (ahy - 0.1) * 0.1)
          return put(MANTA.white, l, 1, "");
        return put(mixc(MANTA.back, MANTA.edge, smooth(0.6, 1, t)), l, 1, t > 0.75 ? lineGlyph(...headDir(-0.3, hy < 0 ? -1 : 1)) : "");
      }
      // Whip tail, rooted inside the back of the body so it never floats free when the spine bends.
      if (s > 0.4 && s < 1.45 && Math.abs(a) < Math.max(F.cell * 0.72, 0.006 + 0.024 * (1 - smooth(0.4, 1.45, s)))) return put(MANTA.back, 0.8, 1, lineGlyph(F.tx, F.ty));
      return false;
    },
  };

  // Glyph-drawn creatures: a faint wash of colour with the shape carried by bright characters.
  // `density` 0..1 picks a sparse or a heavy glyph; `ink` is the glyph colour.
  const JELLY_RAMP = "'.:;otS%X8@";
  function ink(col, density, a, glyphs) {
    const g = glyphs || JELLY_RAMP;
    put(col, 0.55, a, g[clamp(Math.floor(density * g.length), 0, g.length - 1)], 0.2);
    hit.ink = col;
    return true;
  }

  /* Jellyfish seen side on as they drift: a domed bell of dense glyphs, thin tentacles and
     frilly oral arms streaming behind. Moon jellies are lavender; sea nettles amber with red tentacles. */
  function jelly(c, pal, arms, tents, armLen, tentLen) {
    const { hx, hy } = F;
    const p = pulse(c.phase);
    const bw = 0.5 * (1 + 0.08 * p), bh = 0.36 * (1 - 0.1 * p);
    // Bell: a dome rising towards the heading, its rim slightly cupped.
    const v = hy / bw;
    const rim = 0.05 * (1 - v * v);
    if (Math.abs(v) <= 1 && hx >= -rim) {
      const u = (hx + rim) / (bh + rim);
      const r = u * u + v * v;
      if (r <= 1) {
        // Dense at the crown and edges, thinner inside, with the rim scalloped.
        const edge = smooth(0.62, 1, r);
        const crown = smooth(0.55, 1, u);
        let d = 0.35 + 0.45 * edge + 0.25 * crown + 0.15 * (hash2(Math.floor(hx * 90 + 300), Math.floor(hy * 90 + 300)) - 0.5);
        // Gonads: four soft marks under the crown.
        let col = pal.bell;
        for (let i = 0; i < 4; i++) {
          const gx = 0.42 * bh, gy = (i - 1.5) * 0.17 * bw;
          if (((hx - gx) / 0.06) ** 2 + ((hy - gy) / 0.065) ** 2 < 1) { col = pal.mark; d += 0.2; }
        }
        if (u < 0.12 && Math.abs(fract(v * 9) - 0.5) < 0.18) d *= 0.4;
        return ink(col, clamp(d, 0, 1), 0.14 + 0.1 * edge);
      }
    }
    const back = -hx;
    if (back < 0 || (back >= armLen && back >= tentLen)) return false;
    // Most of a jelly's box is open water: skip the arm and tentacle loops when the point lies wider
    // than any of them can sway (their offsets, plus the widest wave and ribbon).
    const ahy = Math.abs(hy);
    const armOut = back < armLen && ahy < ((arms - 1) / 2) * 0.09 * (1 + back * 0.3) + 0.106;
    const tentS = 1 + back * 0.12;
    if (!armOut && ahy >= 0.92 * bw * tentS + 0.062) return false;
    // Oral arms: frilly ribbons from under the centre of the bell.
    if (armOut) for (let i = 0; i < arms; i++) {
      const off = (i - (arms - 1) / 2) * 0.09;
      const y = off * (1 + back * 0.3) + 0.05 * Math.sin(back * 5 - c.phase * 0.6 + i * 1.3) * smooth(0, 0.4, back);
      const w = (0.04 + 0.015 * Math.sin(back * 26 + i)) * (1 - back / (armLen * 1.15));
      if (back < armLen && Math.abs(hy - y) < w) return ink(pal.arm, 0.45 + 0.4 * (1 - back / armLen), 0.12);
    }
    // Tentacles: thin, from all round the rim, fading out. Only the one or two whose root lines up
    // with the point can reach it, so try just those, in the same order.
    const tw = 0.92 * bw * 2;
    const i0 = Math.max(0, Math.floor(((hy - 0.062) / tentS / tw + 0.5) * (tents - 1)));
    const i1 = Math.min(tents - 1, Math.ceil(((hy + 0.062) / tentS / tw + 0.5) * (tents - 1)));
    for (let i = i0; i <= i1; i++) {
      const off = (i / (tents - 1) - 0.5) * 0.92 * bw * 2;
      const y = off * (1 + back * 0.12) + 0.05 * Math.sin(back * 4.5 - c.phase * 0.5 + i * 1.9) * smooth(0, 0.5, back);
      const len = tentLen * (0.65 + 0.35 * hash2(i, 7));
      if (back < len && Math.abs(hy - y) < 0.011) return ink(pal.tent, 0.15 + 0.35 * (1 - back / len), 0.05, "'.:;|");
    }
    return false;
  }
  const MOON_INK = { bell: [196, 168, 232], mark: [240, 170, 220], arm: [214, 190, 240], tent: [180, 160, 220] };
  const NETTLE_INK = { bell: [238, 160, 84], mark: [250, 200, 130], arm: [244, 226, 196], tent: [210, 84, 70] };
  const BLUE_INK = { bell: [70, 104, 255], mark: [200, 226, 255], arm: [120, 150, 255], tent: [96, 120, 250] };

  function pulse(ph) {
    // Quick contraction, slow relax.
    const p = fract(ph / TAU);
    return p < 0.25 ? Math.sin((p / 0.25) * Math.PI * 0.5) : Math.cos(((p - 0.25) / 0.75) * Math.PI * 0.5);
  }
  const moonJelly = {
    radial: true,
    glow: MOON_INK.bell,
    reach: 1.2,
    shape(c) {
      return jelly(c, MOON_INK, 4, 12, 0.55, 1.1);
    },
  };

  /* Sea nettle: the same build with longer arms and tentacles. */
  const seaNettle = {
    radial: true,
    glow: NETTLE_INK.bell,
    reach: 1.9,
    shape(c) {
      return jelly(c, NETTLE_INK, 4, 10, 1.3, 1.8);
    },
  };

  /* Blue jellyfish: the moon jelly's build in deep cornflower blue, with more tentacles. */
  const blueJelly = {
    radial: true,
    glow: BLUE_INK.bell,
    reach: 1.4,
    shape(c) {
      return jelly(c, BLUE_INK, 4, 14, 0.7, 1.3);
    },
  };

  /* Golden trevally: a small gold fish with a forked tail, for schools. */
  const SARDINE = { back: [206, 150, 34], flank: [252, 222, 120], line: [230, 186, 70] };
  const sardine = {
    len: 1,
    reach: 0.14,
    shape(c) {
      const { s, a, px, py } = F;
      if (s < 0 || s > 1) return false;
      const sa = Math.abs(a);
      // Forked tail: two lobes spreading from the stalk with a V notch between them.
      if (s > 0.8) {
        const t = (s - 0.8) / 0.2;
        if (sa < 0.018 + 0.09 * t && sa > 0.07 * t * t - 0.01) return put(SARDINE.back, 0.85, 1, lineGlyph(F.tx, F.ty));
        return false;
      }
      const w = s < 0.22 ? 0.085 * Math.pow(s / 0.22, 0.5) : 0.018 + 0.067 * (1 - smooth(0.22, 0.8, s));
      if (sa > w) return false;
      const across = a / w;
      if (s > 0.06 && s < 0.11 && Math.abs(Math.abs(across) - 0.5) < 0.25) return put([20, 26, 34], 1, 1, "o");
      const col = Math.abs(across) < 0.4 ? SARDINE.back : SARDINE.flank;
      return put(col, bodyLight(across, px, py), 1, "", Math.abs(across) > 0.55 ? 0.08 : 0);
    },
  };

  /* Lotus on a lily pad, floating on the surface. */
  const LOTUS = { pad: [66, 120, 58], vein: [96, 150, 80], autumnPad: [158, 112, 54], autumnVein: [196, 152, 84], petal: [240, 168, 192], base: [252, 232, 236], heart: [236, 196, 70] };
  const lotus = {
    radial: true,
    surface: true,
    reach: 0.55,
    shape(c) {
      const { hx, hy } = F;
      const r = Math.hypot(hx, hy);
      const ang = Math.atan2(hy, hx) - c.spin;
      // Flower, sitting a little off the pad's centre.
      const fx = hx - 0.06, fy = hy + 0.04;
      const fr = Math.hypot(fx, fy), fa = Math.atan2(fy, fx) - c.spin * 0.5;
      if (fr < 0.06) return put(LOTUS.heart, lit(fx * 4, fy * 4), 1, fr < 0.035 ? "o" : "*");
      for (const [n, len, rot] of [[6, 0.17, 0.5], [8, 0.27, 0]]) {
        const sec = fract((fa / TAU) * n + rot) - 0.5; // -0.5..0.5 across a petal
        const width = 0.5 * Math.sin(Math.PI * clamp(fr / len, 0, 1)) * (1 - fr / len * 0.3);
        if (fr < len && Math.abs(sec) < width * 0.95) {
          const t = fr / len;
          const col = mixc(LOTUS.base, LOTUS.petal, smooth(0.2, 0.9, t));
          const [nx, ny] = [fx / len * 0.5, fy / len * 0.5];
          return put(col, lit(nx, ny) * (Math.abs(sec) > width * 0.8 ? 0.82 : 1), 1, Math.abs(sec) > width * 0.75 ? lineGlyph(fx, fy) : "");
        }
      }
      // Pad with a wedge slit and radial veins.
      if (r > 0.5) return false;
      const wedge = Math.abs(((ang + Math.PI) % TAU) - Math.PI);
      if (wedge < 0.16 * (r / 0.5)) return false;
      const vein = Math.abs(fract(ang / TAU * 18) - 0.5) < 0.07 && r > 0.08;
      const turned = F.season === "autumn"; // its pad browns with the others
      const col = vein ? (turned ? LOTUS.autumnVein : LOTUS.vein) : turned ? LOTUS.autumnPad : LOTUS.pad;
      return put(col, lit(hx * 0.3, hy * 0.3) * (r > 0.46 ? 0.8 : 1), 1, vein ? lineGlyph(hx, hy) : "");
    },
  };

  /* Bottlenose dolphin: beak, rounded melon, swept pectorals, dark cape over the back and
     wide horizontal flukes that dip as it swims (seen from above they shorten on each beat). */
  const DOLPHIN = { cape: [74, 88, 104], flank: [128, 144, 158], pale: [176, 188, 198], eye: [16, 20, 26] };
  function dolphinW(s) {
    if (s < 0.07) return 0.018 + 0.14 * s;
    if (s < 0.12) return 0.028 + 0.05 * smooth(0.07, 0.12, s);
    if (s < 0.32) return 0.078 + 0.024 * smooth(0.12, 0.32, s);
    return 0.02 + 0.082 * (1 - smooth(0.32, 0.86, s));
  }
  const dolphin = {
    len: 1,
    reach: 0.2,
    shape(c) {
      const { s, a, px, py } = F;
      const sa = Math.abs(a);
      const beat = Math.cos(c.phase);
      // Pectoral fins, swept back from just behind the head.
      const pec = [0.24, 0.07, 0.31, 0.08, 0.4, 0.19, 0.36, 0.2];
      if (inPoly(pec, s, sa)) return put(DOLPHIN.cape, 0.8, 1, lineGlyph(...dirOnScreen(s - 0.24, sa - 0.07, a)));
      if (s < 0 || s > 1.04) return false;
      // Flukes: a wide crescent, notched in the middle.
      if (s > 0.84) {
        const k = 0.8 + 0.2 * beat;
        const t = (s - 0.84) / (0.2 * k);
        if (t > 1) return false;
        const span = 0.02 + 0.15 * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.5);
        const back = 1 - 0.55 * (sa / 0.17) ** 2;
        if (sa < span && t < back && !(sa < 0.012 && t > 0.75))
          return put(DOLPHIN.cape, 0.72 + 0.2 * beat, 1, t > back - 0.25 ? lineGlyph(...dirOnScreen(0.4, 1, a)) : "");
        return false;
      }
      const w = dolphinW(s);
      if (sa > w) return false;
      const across = a / w;
      const l = bodyLight(across, px, py, 0.9);
      if (s > 0.09 && s < 0.12 && Math.abs(Math.abs(across) - 0.78) < 0.18) return put(DOLPHIN.eye, 1, 1, "o");
      if (s > 0.15 && s < 0.17 && Math.abs(across) < 0.2) return put(DOLPHIN.eye, 0.7, 1, "o");
      // Dorsal fin seen from above: a dark blade down the spine.
      if (s > 0.42 && s < 0.56 && Math.abs(across) < 0.14) return put(DOLPHIN.cape, 0.5, 1, lineGlyph(F.tx, F.ty));
      const cape = 0.45 + 0.15 * Math.sin(s * 6);
      const col = s < 0.07 ? DOLPHIN.flank : Math.abs(across) < cape ? DOLPHIN.cape : mixc(DOLPHIN.flank, DOLPHIN.pale, smooth(cape, 1, Math.abs(across)));
      return put(col, l, 1);
    },
  };

  /* Maple leaf: five pointed lobes and a stem, drifting on the surface in autumn. */
  const MAPLE_COLS = [[214, 84, 32], [232, 140, 44], [186, 54, 30], [240, 182, 58]];
  const maple = {
    radial: true,
    surface: true,
    season: "autumn",
    reach: 0.6,
    shape(c) {
      const { hx, hy } = F;
      const col = MAPLE_COLS[c.tint || 0];
      // Stem out of the back.
      if (hx < -0.05 && hx > -0.42 && Math.abs(hy - 0.04 * (hx + 0.05)) < 0.022) return put(mixc(col, [120, 70, 30], 0.4), 0.85, 1, lineGlyph(F.htx, F.hty));
      const r = Math.hypot(hx, hy);
      const ang = Math.atan2(hy, hx);
      // Lobes: the front three long, the two at the back shorter, each ending in a point.
      const lobe = Math.abs(fract(ang / TAU * 5 + 0.5) - 0.5) * 2; // 0 at a lobe tip, 1 between lobes
      const back = smooth(1.8, 3.1, Math.abs(ang));
      const R = (0.5 - 0.18 * back) * (1 - 0.55 * Math.pow(lobe, 0.7));
      if (r > R) return false;
      // Veins from the centre to each tip.
      const vein = lobe < 0.07 && r > 0.04;
      return put(col, lit(hx * 0.5, hy * 0.5), 1, vein ? lineGlyph(hx, hy) : "");
    },
  };

  const SPECIES = { hammerhead, whaleShark, turtle, stingray, manta, dolphin, moonJelly, seaNettle, blueJelly, sardine, lotus, maple };

  /* ── creature state ───────────────────────────────────────────────── */

  const NODES = 14;
  function makeCreature(kind, opts) {
    const sp = SPECIES[kind];
    const c = Object.assign(
      { kind, sp, x: 0, y: 0, heading: 0, L: 100, depth: 0.3, phase: Math.random() * TAU, spin: 0, bend: 0.5 },
      opts
    );
    c.nodes = new Float32Array(NODES * 2);
    layStraight(c);
    return c;
  }
  // Lay the spine out behind the head along the heading, with a gentle swimming curve.
  function layStraight(c) {
    const span = (c.sp.len || 1) * c.L;
    const hx = Math.cos(c.heading), hy = Math.sin(c.heading);
    for (let i = 0; i < NODES; i++) {
      const t = i / (NODES - 1);
      const wave = Math.sin(c.phase - t * 4) * 0.06 * c.bend * t * c.L;
      c.nodes[i * 2] = c.x - hx * span * t - hy * wave;
      c.nodes[i * 2 + 1] = c.y - hy * span * t + hx * wave;
    }
  }

  /* ── renderer ─────────────────────────────────────────────────────── */

  // Sparse glyphs on lit skin, dense ones in shadow.
  const RAMP = ":;t%SX8#@";
  const SUB = [0.25, 0.3, 0.75, 0.3, 0.25, 0.72, 0.75, 0.72];
  const CENTRE = [0.5, 0.5];
  const REACH = 1.42; // corner to corner: a creature's reach is measured as half the side of a box
  const FONT = '"IBM Plex Mono", "DejaVu Sans Mono", ui-monospace, Menlo, monospace';

  /* ── drawing on the graphics card ─────────────────────────────────── */

  // The finished frame is a grid of cells, each a tile colour with maybe one glyph over it. Rather than
  // thousands of fillText calls a frame, the glyphs are drawn once into a sheet, and the graphics card
  // paints the whole grid in one pass: two small pictures go up each frame (tile colour + which glyph,
  // and glyph colour), and the shader copies each glyph's pixels from the sheet. Same font, same
  // positions, same colours as the old fillText path, which stays as the fallback.
  const VERT = "attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }";
  const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTile, uInk, uSheet;
uniform vec2 uGrid, uCell, uSlot, uSheetPx;
uniform float uPad, uPerRow, uHeight;
float glyph(vec2 cell, vec2 local) {
  if (cell.y < 0.0 || cell.y >= uGrid.y) return 0.0;
  float k = floor(texture2D(uTile, (cell + 0.5) / uGrid).a * 255.0 + 0.5);
  if (k < 0.5) return 0.0;
  vec2 p = floor(vec2(local.x, local.y + uPad));
  if (p.y < 0.0 || p.y >= uSlot.y || p.x < 0.0 || p.x >= uSlot.x) return 0.0;
  vec2 slot = vec2(mod(k, uPerRow), floor(k / uPerRow));
  return texture2D(uSheet, (slot * uSlot + p + 0.5) / uSheetPx).a;
}
void main() {
  vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
  vec2 cell = floor(p / uCell);
  vec2 local = p - cell * uCell;
  vec3 c = texture2D(uTile, (cell + 0.5) / uGrid).rgb;
  // Glyphs spill a little into the next row up or down: the top half of a cell can hold a bit of the
  // glyph above, the bottom half a bit of the one below. Lay them in the order they used to be drawn.
  float k = local.y < uCell.y * 0.5 ? -1.0 : 1.0;
  vec2 nb = cell + vec2(0.0, k);
  float an = glyph(nb, local - vec2(0.0, k * uCell.y));
  float ao = glyph(cell, local);
  vec3 cn = texture2D(uInk, (nb + 0.5) / uGrid).rgb, co = texture2D(uInk, (cell + 0.5) / uGrid).rgb;
  if (k < 0.0) { c = mix(c, cn, an); c = mix(c, co, ao); }
  else { c = mix(c, co, ao); c = mix(c, cn, an); }
  gl_FragColor = vec4(c, 1.0);
}`;
  const PER_ROW = 16;
  // Glyphs known up front; anything new is added to the sheet the first time it shows up.
  const KNOWN = " .:;-~*'|/\\" + RAMP + JELLY_RAMP + "oO+=<>^v()[]{}x#@%&";

  const GL_ATTRS = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true };

  class GlyphGL {
    // Only on a real graphics card: where WebGL would run in software it is slower than plain canvas.
    // ?render=2d or ?render=gl picks a path by hand, for testing.
    static make(canvas) {
      const want = new URLSearchParams(location.search).get("render");
      if (want === "2d") return null;
      GL_ATTRS.failIfMajorPerformanceCaveat = want !== "gl";
      try {
        const probe = document.createElement("canvas").getContext("webgl", GL_ATTRS);
        if (!probe || !GlyphGL.program(probe)) return null;
        const info = probe.getExtension("WEBGL_debug_renderer_info");
        const name = info ? String(probe.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
        if (want !== "gl" && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(name)) return null;
        const lose = probe.getExtension("WEBGL_lose_context");
        if (lose) lose.loseContext();
        const g = new GlyphGL(canvas);
        return g.gl ? g : null;
      } catch {
        return null;
      }
    }
    static program(gl) {
      const sh = (type, src) => {
        const o = gl.createShader(type);
        gl.shaderSource(o, src);
        gl.compileShader(o);
        return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : null;
      };
      const v = sh(gl.VERTEX_SHADER, VERT), f = sh(gl.FRAGMENT_SHADER, FRAG);
      if (!v || !f) return null;
      const pr = gl.createProgram();
      gl.attachShader(pr, v);
      gl.attachShader(pr, f);
      gl.bindAttribLocation(pr, 0, "p");
      gl.linkProgram(pr);
      return gl.getProgramParameter(pr, gl.LINK_STATUS) ? pr : null;
    }
    constructor(canvas) {
      this.canvas = canvas;
      this.sheet = document.createElement("canvas");
      this.sheetCtx = this.sheet.getContext("2d");
      canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener("webglcontextrestored", () => { this.lost = false; this.init(); if (this.r) this.resize(this.r); });
      this.gl = canvas.getContext("webgl", GL_ATTRS);
      if (this.gl) this.init();
    }
    init() {
      const gl = this.gl;
      this.prog = GlyphGL.program(gl);
      if (!this.prog) { this.gl = null; return; }
      gl.useProgram(this.prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const tex = (unit) => {
        const t = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return t;
      };
      this.tTile = tex(0); this.tInk = tex(1); this.tSheet = tex(2);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      this.u = {};
      for (const k of ["uTile", "uInk", "uSheet", "uGrid", "uCell", "uSlot", "uSheetPx", "uPad", "uPerRow", "uHeight"]) this.u[k] = gl.getUniformLocation(this.prog, k);
      gl.uniform1i(this.u.uTile, 0);
      gl.uniform1i(this.u.uInk, 1);
      gl.uniform1i(this.u.uSheet, 2);
      gl.uniform1f(this.u.uPerRow, PER_ROW);
    }
    // New grid: size the pictures to it and redraw the glyph sheet at this cell size and pixel ratio.
    resize(r) {
      this.r = r;
      const gl = this.gl;
      if (!gl || this.lost) return;
      const { cols, rows, cw, ch, dpr } = r;
      const n = cols * rows;
      // Clamped arrays round and clamp on write, just as ImageData did.
      this.tile = new Uint8ClampedArray(n * 4);
      this.ink = new Uint8ClampedArray(n * 4);
      gl.activeTexture(gl.TEXTURE0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.tile);
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, this.ink);
      // One slot per glyph: a cell wide, a cell tall plus room above and below for the bits that spill.
      const cellW = cw * dpr, cellH = ch * dpr;
      this.pad = Math.ceil(cellH / 2);
      this.slotW = Math.ceil(cellW);
      this.slotH = Math.ceil(cellH) + 2 * this.pad;
      this.sheet.width = this.slotW * PER_ROW;
      this.sheet.height = this.slotH * 16;
      const sc = this.sheetCtx;
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.clearRect(0, 0, this.sheet.width, this.sheet.height);
      sc.font = `600 ${Math.max(5, Math.round(ch * 0.85)) * dpr}px ${FONT}`;
      sc.textAlign = "center";
      sc.textBaseline = "middle";
      sc.fillStyle = "#fff";
      this.index = new Map();
      this.next = 1;
      for (const g of KNOWN) this.add(g);
      gl.uniform2f(this.u.uGrid, cols, rows);
      gl.uniform2f(this.u.uCell, cellW, cellH);
      gl.uniform2f(this.u.uSlot, this.slotW, this.slotH);
      gl.uniform2f(this.u.uSheetPx, this.sheet.width, this.sheet.height);
      gl.uniform1f(this.u.uPad, this.pad);
      gl.uniform1f(this.u.uHeight, r.canvas.height);
      gl.viewport(0, 0, r.canvas.width, r.canvas.height);
    }
    // Draw a glyph into its slot exactly where fillText used to put it inside a cell.
    add(g) {
      if (!g || g === " " || this.index.has(g)) return this.index.get(g) || 0;
      if (this.next > 255) return 0;
      const k = this.next++;
      const { cw, ch, dpr } = this.r;
      const x = (k % PER_ROW) * this.slotW, y = Math.floor(k / PER_ROW) * this.slotH;
      const sc = this.sheetCtx;
      sc.save();
      sc.beginPath();
      sc.rect(x, y, this.slotW, this.slotH);
      sc.clip();
      sc.fillText(g, x + (cw * dpr) / 2, y + this.pad + (ch / 2 + 0.5) * dpr);
      sc.restore();
      this.index.set(g, k);
      this.sheetDirty = true;
      return k;
    }
    present(r) {
      const gl = this.gl;
      if (this.lost || gl.isContextLost()) return;
      const { tr, tg, tb, gl: glyphs, gr, gg, gb, cols, rows } = r;
      const tile = this.tile, ink = this.ink, index = this.index;
      for (let i = 0, o = 0, n = cols * rows; i < n; i++, o += 4) {
        tile[o] = tr[i];
        tile[o + 1] = tg[i];
        tile[o + 2] = tb[i];
        const g = glyphs[i];
        if (!g) { tile[o + 3] = 0; continue; }
        tile[o + 3] = index.get(g) || this.add(g);
        // Glyph colours were rounded down to 32 levels for the fillStyle cache; keep that look.
        ink[o] = (gr[i] >> 3) << 3;
        ink[o + 1] = (gg[i] >> 3) << 3;
        ink[o + 2] = (gb[i] >> 3) << 3;
      }
      gl.activeTexture(gl.TEXTURE0);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, tile);
      gl.activeTexture(gl.TEXTURE1);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, cols, rows, gl.RGBA, gl.UNSIGNED_BYTE, ink);
      if (this.sheetDirty) {
        gl.activeTexture(gl.TEXTURE2);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, this.sheet);
        this.sheetDirty = false;
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
  }

  // The web of light that the ripples throw on the bottom, drawn once into a tile that repeats without a seam:
  // bright lines where the edges of uneven cells meet, wavering a little. Two copies drift slowly past each
  // other every frame and only where both are bright does light fall, so it shifts and re-forms like the real thing.
  const TW = 256, TH = 160;
  let WEB = null;
  function buildWeb() {
    if (WEB) return WEB;
    WEB = new Float32Array(TW * TH);
    const gx = 17, gy = 17, px = [], py = [];
    for (let k = 0; k < gx * gy; k++) { px.push(((k % gx) + hash2(k * 7 + 1, 3)) / gx); py.push((Math.floor(k / gx) + hash2(k * 5 + 2, 8)) / gy); }
    for (let r = 0; r < TH; r++) for (let q = 0; q < TW; q++) {
      const u0 = q / TW, v0 = r / TH;
      const u = u0 + 0.016 * Math.sin(TAU * (3 * v0 + 0.2 + u0)) + 0.009 * Math.sin(TAU * (7 * v0 + 4 * u0)), v = v0 + 0.016 * Math.sin(TAU * (3 * u0 + 0.6 - 2 * v0)) + 0.009 * Math.sin(TAU * (8 * u0 - 5 * v0));
      const cx = Math.floor(u * gx), cy = Math.floor(v * gy);
      let a = 9, b = 9;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const X = cx + i, Y = cy + j, mx = ((X % gx) + gx) % gx, my = ((Y % gy) + gy) % gy, k = my * gx + mx;
        const d = Math.hypot((px[k] + (X - mx) / gx - u) * gx, (py[k] + (Y - my) / gy - v) * gy);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      const e = clamp(1 - (b - a) * 1.5, 0, 1);
      WEB[r * TW + q] = 0.3 * e + 0.7 * e * e * e * e;
    }
    return WEB;
  }
  // broad soft patches for the lie of the bottom, 0 shallow to 1 deep
  function patch(x, y, seed) {
    const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    return mix(mix(hash2(i + seed, j), hash2(i + 1 + seed, j), u), mix(hash2(i + seed, j + 1), hash2(i + 1 + seed, j + 1), u), v);
  }

  // One ring seen from the side: a tall crest with lower ones before and behind it, dying away to nothing.
  // Heights at every 64th of a wavelength from the main crest, worked out once.
  const WAVE = Float32Array.from({ length: 152 }, (_, k) => Math.exp(-((k / 64 / 1.1) ** 2)) * Math.cos((k / 64) * TAU));

  /* ── plants ───────────────────────────────────────────────────────── */

  // Leaves in four layers, one above another, with the creatures swimming between them: waterweed on the
  // bottom, lily pads on the surface, ferns and irises leaning in from the bank, and branches overhead.
  // Each layer is painted once per size and season into a small picture with a see-through background, two
  // dots to a cell each way. Every frame the cells look the picture up a little to one side or the other, so
  // the leaves sway, and only where the picture is solid does a leaf cover what lies under it.
  const EDGE = 5; // spare cells painted beyond each side of the screen, for the sway to pull in
  const LINE_INK = { "-": "#ff0000", "|": "#00ff00", "/": "#0000ff", "\\": "#ffff00" };
  const LINE_CODES = ["", "-", "|", "/", "\\"];
  const css = (c, k) => `rgb(${clamp(c[0] * k, 0, 255) | 0},${clamp(c[1] * k, 0, 255) | 0},${clamp(c[2] * k, 0, 255) | 0})`;
  // Steady random numbers, so the plants stand in the same places on every visit.
  function dice(seed) {
    let s = seed | 0;
    const r = () => {
      s = (s + 0x6d2b79f5) | 0;
      let z = Math.imul(s ^ (s >>> 15), 1 | s);
      z = (z + Math.imul(z ^ (z >>> 7), 61 | z)) ^ z;
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
    return { r, in: (a, b) => a + (b - a) * r(), of: (list) => list[Math.floor(r() * list.length)] };
  }

  // Paints in screen pixels onto two small canvases at once: the colours, and which line character
  // (if any) belongs on each spot.
  class Brush {
    constructor(cols, rows, cw, ch) {
      this.cw = cw; this.ch = ch; this.kx = 2 / cw; this.ky = 2 / ch;
      this.W = (cols + 2 * EDGE) * 2; this.H = (rows + 2 * EDGE) * 2;
      const make = () => {
        const cv = document.createElement("canvas");
        cv.width = this.W; cv.height = this.H;
        const x = cv.getContext("2d", { willReadFrequently: true });
        x.setTransform(this.kx, 0, 0, this.ky, EDGE * 2, EDGE * 2);
        x.lineCap = x.lineJoin = "round";
        return x;
      };
      this.c = make(); this.g = make();
      this.rot = 0;
    }
    at(x, y, rot, fn) {
      const { c, g } = this, was = this.rot;
      c.save(); g.save();
      c.translate(x, y); g.translate(x, y);
      c.rotate(rot); g.rotate(rot);
      this.rot += rot;
      fn();
      this.rot = was;
      c.restore(); g.restore();
    }
    // Shade whatever is already painted under a leaf, a little down and to the right of it.
    under(path, drop, dark) {
      const c = this.c, m = c.getTransform();
      c.save();
      c.globalCompositeOperation = "source-atop";
      c.setTransform(m.a, m.b, m.c, m.d, m.e + drop * 0.8 * this.kx, m.f + drop * this.ky);
      c.fillStyle = `rgba(4,18,20,${dark})`;
      c.fill(path);
      c.restore();
    }
    fill(path, col, k, drop) {
      if (drop) this.under(path, drop, 0.45);
      this.c.fillStyle = css(col, k); this.c.fill(path);
      this.g.fillStyle = "#000"; this.g.fill(path);
    }
    tone(path, col, k) { this.c.fillStyle = css(col, k); this.c.fill(path); }
    line(x0, y0, x1, y1, col, k, w) {
      const { c, g, cw } = this, a = Math.atan2(y1 - y0, x1 - x0) + this.rot;
      for (const x of [c, g]) { x.beginPath(); x.moveTo(x0, y0); x.lineTo(x1, y1); }
      c.strokeStyle = css(col, k); c.lineWidth = Math.max(w || 0, cw * 0.7); c.stroke();
      g.strokeStyle = LINE_INK[lineGlyph(Math.cos(a), Math.sin(a))]; g.lineWidth = Math.max(w || 0, cw * 1.15); g.stroke();
    }
    // How brightly a face that tips toward local angle `a` catches the light from the upper left.
    face(a) { return 1 + 0.24 * ((Math.cos(a + this.rot) * LX + Math.sin(a + this.rot) * LY) / 0.653); }
  }

  // One side of a pointed leaf lying along +x, from its midrib out.
  function halfLeaf(L, W, side, wide) {
    const p = new Path2D();
    p.moveTo(0, 0);
    p.bezierCurveTo(L * wide * 0.45, side * W, L * (wide + 0.3), side * W * 0.95, L, 0);
    p.closePath();
    return p;
  }
  function paintLeaf(b, L, W, col, k, drop, wide, veins) {
    const whole = new Path2D();
    const up = halfLeaf(L, W, -1, wide), dn = halfLeaf(L, W, 1, wide);
    whole.addPath(up); whole.addPath(dn);
    b.fill(whole, col, k, drop);
    b.tone(up, col, k * b.face(-Math.PI / 2));
    b.tone(dn, col, k * b.face(Math.PI / 2));
    if (W > b.cw * 1.1) b.line(L * 0.04, 0, L * 0.86, 0, col, k * 1.34);
    for (let i = 1; i <= veins; i++) {
      const x = (L * 0.72 * i) / (veins + 1), r = W * 0.62 * Math.sin(Math.PI * clamp(x / L + 0.12, 0, 1));
      for (const s of [-1, 1]) b.line(x, 0, x + r * 0.7, s * r, col, k * 1.16);
    }
  }

  // Walk a curved stem: calls back with each point and the direction there.
  function stem(x, y, ang, len, bend, n, fn) {
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      fn(x, y, ang, t);
      x += (Math.cos(ang) * len) / n; y += (Math.sin(ang) * len) / n;
      ang += (bend / n) * (0.4 + 1.2 * t);
    }
  }

  /* A fern frond: leaflets in pairs that shorten toward the tip, its back arching up into the light. */
  function frond(b, x, y, ang, len, bend, col, k) {
    const step = Math.max(b.cw * 4.2, len * 0.072), n = Math.round(len / step), pts = [];
    stem(x, y, ang, len, bend, n, (px, py, a, t) => pts.push([px, py, a, t]));
    for (let i = 0; i < n; i++) {
      const [px, py, a, t] = pts[i];
      if (t < 0.06) continue;
      const long = len * 0.23 * Math.pow(Math.sin(Math.PI * Math.pow(0.1 + 0.9 * (1 - t), 0.8)), 0.8) + step * 0.35;
      const lift = k * (0.74 + 0.42 * Math.sin(Math.PI * Math.min(1, t * 1.15)));
      for (const s of [-1, 1]) b.at(px, py, a + s * (1.22 - 0.5 * t), () => {
        const l = lift * b.face(s * 0.9);
        const leaf = new Path2D();
        const w = step * 0.33 * (1 - 0.35 * t);
        leaf.moveTo(0, -w * 0.6);
        leaf.quadraticCurveTo(long * 0.5, -w * 1.1, long, 0);
        leaf.quadraticCurveTo(long * 0.5, w * 1.1, 0, w * 0.6);
        leaf.closePath();
        b.fill(leaf, col, l, 11);
        b.line(long * 0.1, 0, long * 0.7, 0, col, l * 1.14, 1);
      });
    }
    for (let i = 1; i < pts.length; i++) b.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, k * 0.6, b.cw * 1.1);
  }

  /* A long blade, for irises, reeds and waterweed. */
  function blade(b, x, y, ang, len, w, bend, col, k, drop) {
    const L = [], R = [], mid = [];
    stem(x, y, ang, len, bend, 12, (px, py, a, t) => {
      const h = w * 0.5 * (0.7 + 0.5 * Math.sin(Math.PI * t * 0.9)) * (1 - Math.pow(t, 3.2)) + 0.4;
      L.push([px + Math.sin(a) * h, py - Math.cos(a) * h]);
      R.push([px - Math.sin(a) * h, py + Math.cos(a) * h]);
      mid.push([px, py, a, t]);
    });
    const whole = new Path2D(), half = new Path2D();
    [...L, ...R.slice().reverse()].forEach(([px, py], i) => (i ? whole.lineTo(px, py) : whole.moveTo(px, py)));
    [...L, ...mid.slice().reverse()].forEach(([px, py], i) => (i ? half.lineTo(px, py) : half.moveTo(px, py)));
    b.fill(whole, col, k * b.face(ang + Math.PI / 2), drop);
    b.tone(half, col, k * b.face(ang - Math.PI / 2));
    for (let i = 1; i < mid.length - 1; i++) b.line(mid[i - 1][0], mid[i - 1][1], mid[i][0], mid[i][1], col, k * (1 + 0.24 * mid[i][3]), b.cw * 0.6);
    return mid[mid.length - 1];
  }

  /* A broad heart-shaped leaf on a stalk. */
  function heartLeaf(b, x, y, ang, len, S, bend, col, k) {
    let end = null;
    const pts = [];
    stem(x, y, ang, len, bend, 7, (px, py, a) => { pts.push([px, py]); end = [px, py, a]; });
    for (let i = 1; i < pts.length; i++) b.line(...pts[i - 1], ...pts[i], col, k * 0.7, b.cw * 1.2);
    b.at(end[0], end[1], end[2], () => {
      const half = (s) => {
        const p = new Path2D();
        p.moveTo(0, 0);
        p.bezierCurveTo(-S * 0.24, s * S * 0.06, -S * 0.34, s * S * 0.34, -S * 0.12, s * S * 0.42);
        p.bezierCurveTo(S * 0.2, s * S * 0.5, S * 0.62, s * S * 0.26, S, 0);
        p.closePath();
        return p;
      };
      const whole = new Path2D(); whole.addPath(half(-1)); whole.addPath(half(1));
      b.fill(whole, col, k, 12);
      b.tone(half(-1), col, k * b.face(-Math.PI / 2));
      b.tone(half(1), col, k * b.face(Math.PI / 2));
      for (const [vx, vy] of [[0.12, 0.33], [0.38, 0.29], [0.62, 0.19]]) for (const s of [-1, 1]) b.line(vx * S * 0.42, 0, vx * S, s * vy * S, col, k * 1.2);
      for (const s of [-1, 1]) b.line(0, 0, -S * 0.14, s * S * 0.27, col, k * 1.2);
      b.line(0, 0, S * 0.88, 0, col, k * 1.42);
    });
  }

  /* A maple leaf with seven narrow fingers, each folded along its rib. */
  const FINGERS = [[-2.5, 0.42], [-1.62, 0.7], [-0.78, 0.92], [0, 1], [0.78, 0.92], [1.62, 0.7], [2.5, 0.42]];
  function mapleLeaf(b, S, col, k, drop) {
    const whole = new Path2D(), sides = [];
    const gap = (i) => { // the notch between finger i and the next
      if (i < 0 || i >= FINGERS.length - 1) return [Math.cos(Math.PI) * S * 0.08, 0];
      const a = (FINGERS[i][0] + FINGERS[i + 1][0]) / 2, r = 0.3 * S;
      return [Math.cos(a) * r, Math.sin(a) * r];
    };
    whole.moveTo(-S * 0.08, 0);
    FINGERS.forEach(([a, r], i) => {
      const tip = [Math.cos(a) * r * S, Math.sin(a) * r * S], g0 = gap(i - 1), g1 = gap(i);
      const bulge = (s) => [Math.cos(a + s * 0.24) * r * S * 0.6, Math.sin(a + s * 0.24) * r * S * 0.6];
      whole.lineTo(...bulge(-1)); whole.lineTo(...tip); whole.lineTo(...bulge(1)); whole.lineTo(...g1);
      for (const [s, g] of [[-1, g0], [1, g1]]) {
        const p = new Path2D();
        p.moveTo(0, 0); p.lineTo(...g); p.lineTo(...bulge(s)); p.lineTo(...tip); p.closePath();
        sides.push([p, a + s * Math.PI / 2]);
      }
    });
    whole.closePath();
    b.fill(whole, col, k, drop);
    for (const [p, a] of sides) b.tone(p, col, k * b.face(a));
    for (const [a, r] of FINGERS) if (r > 0.6) b.line(0, 0, Math.cos(a) * r * S * 0.74, Math.sin(a) * r * S * 0.74, col, k * 1.26);
  }

  /* An overhanging branch: a tapering limb, side twigs, and leaves in overlapping sprays. In winter it is
     bare, with snow lying along its lit side. */
  function branch(b, d, x, y, ang, len, bend, u, pal, bare, big = 1) {
    const twigs = [], limb = [];
    stem(x, y, ang, len, bend, 14, (px, py, a, t) => {
      limb.push([px + d.in(-3, 3) * u, py + d.in(-3, 3) * u, 13 * u * (1 - 0.78 * t) + 1.5]);
      const i = limb.length;
      if (t > 0.1 && i % 2 === 0) twigs.push([px, py, a + (i % 4 ? 1 : -1) * d.in(0.5, 0.95), len * d.in(0.24, 0.42) * (1 - 0.4 * t)]);
      if (i === 15) twigs.push([px, py, a, len * 0.22]);
    });
    const wood = bare ? [104, 88, 78] : [98, 70, 50], ends = [];
    const limbs = [limb];
    for (const [tx, ty, ta, tl] of twigs) {
      const tw = [];
      stem(tx, ty, ta, tl, d.in(-0.5, 0.5), 6, (px, py, a, t) => { tw.push([px, py, 5 * u * (1 - 0.7 * t) + 1.2]); if (t > 0.2) ends.push([px, py, a, t]); });
      limbs.push(tw);
    }
    const snow = [236, 243, 250];
    const draw = () => {
      for (const l of limbs) for (let i = 1; i < l.length; i++) b.line(l[i - 1][0], l[i - 1][1], l[i][0], l[i][1], wood, 0.95, l[i][2]);
      for (const l of limbs) for (let i = 1; i < l.length; i++) {
        const o = l[i][2] * 0.28 + 0.5;
        if (bare) b.line(l[i - 1][0] - o, l[i - 1][1] - o, l[i][0] - o, l[i][1] - o, snow, i % 5 ? 1 : 0.86, l[i][2] * 0.7);
        else if (l === limb) b.line(l[i - 1][0] - o, l[i - 1][1] - o, l[i][0] - o, l[i][1] - o, wood, 1.3, 1);
      }
    };
    if (bare) {
      // finer twigs, so the bare branch still reads as a tree
      for (const [ex, ey, ea, t] of ends) if (d.r() < 0.5) limbs.push([[ex, ey, 2], [ex + Math.cos(ea + (t > 0.6 ? 0.6 : -0.7)) * 34 * u, ey + Math.sin(ea + (t > 0.6 ? 0.6 : -0.7)) * 34 * u, 1.2]]);
      draw();
      return;
    }
    // lower leaves first, in the shade, then the limb, then the leaves the sun reaches
    const spray = (share, k, size) => {
      for (const [ex, ey, ea] of ends) {
        if (d.r() > share / big) continue;
        const a = ea + d.in(-1.3, 1.3), r = d.in(4, 26) * u;
        b.at(ex + Math.cos(a) * r, ey + Math.sin(a) * r, a, () => mapleLeaf(b, size * big * u * d.in(0.8, 1.2), d.of(pal), k * d.in(0.9, 1.1), 10));
      }
    };
    spray(0.55, 0.6, 44);
    draw();
    spray(0.6, 0.86, 42);
    spray(0.42, 1.06, 38);
  }

  /* A trailing vine with leaves to either side. */
  function vine(b, d, x, y, ang, len, bend, u, col) {
    const pts = [];
    const n = Math.round(len / (17 * u));
    stem(x, y, ang, len, bend, n, (px, py, a, t) => pts.push([px + Math.sin(t * 9) * 5 * u, py + Math.cos(t * 8) * 5 * u, a, t]));
    for (let i = 1; i < pts.length; i++) b.line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, 0.62, 1);
    pts.forEach(([px, py, a, t], i) => {
      if (!i) return;
      const s = i % 2 ? 1 : -1, S = 30 * u * (1 - 0.45 * t) * d.in(0.85, 1.15);
      heartLeaf(b, px, py, a + s * d.in(0.8, 1.2), 5 * u, S, 0, col, d.in(0.85, 1.15));
    });
  }

  /* A lily pad: round, notched, its rim turned up to the light. */
  function lilyPad(b, x, y, R, turn, col, k) {
    b.at(x, y, turn, () => {
      const p = new Path2D(), inner = new Path2D();
      const cut = 0.2;
      p.moveTo(R * 0.12, 0); p.arc(0, 0, R, cut, TAU - cut); p.closePath();
      inner.moveTo(R * 0.12, 0); inner.arc(0, 0, R * 0.86, cut * 1.2, TAU - cut * 1.2); inner.closePath();
      b.fill(p, col, k * 0.8, 8);
      // the lit side of the rim
      const rim = new Path2D(), up = Math.atan2(LY, LX) - b.rot;
      rim.arc(0, 0, R, up - 1.1, up + 1.1); rim.arc(0, 0, R * 0.8, up + 1.1, up - 1.1, true); rim.closePath();
      const c = b.c;
      c.save(); c.clip(p); c.fillStyle = css(col, k * 1.4); c.fill(rim); c.restore();
      b.tone(inner, col, k);
      const n = R > 34 ? 9 : 7;
      for (let i = 0; i < n; i++) {
        const a = cut + 0.3 + ((TAU - 2 * cut - 0.6) * i) / (n - 1);
        b.line(Math.cos(a) * R * 0.14, Math.sin(a) * R * 0.14, Math.cos(a) * R * 0.78, Math.sin(a) * R * 0.78, col, k * 1.22);
      }
    });
  }

  /* A small iris flower seen from above: three broad falls and three upright petals between them. */
  function iris(b, x, y, S, turn, col) {
    for (const [n, r, w, k, o] of [[3, 1, 0.42, 0.92, 0], [3, 0.6, 0.26, 1.25, Math.PI / 3]])
      for (let i = 0; i < n; i++) b.at(x, y, turn + o + (i * TAU) / n, () => {
        paintLeaf(b, S * r, S * w, col, k, 5, 0.9, 0);
        if (r === 1) b.line(S * 0.15, 0, S * 0.45, 0, [250, 206, 84], 1, 2);
      });
  }

  const LEAFY = {
    spring: { fern: [128, 188, 82], reed: [104, 160, 82], broad: [86, 150, 76], vine: [122, 178, 84], pads: [[92, 156, 74], [112, 172, 84]], maple: [[134, 184, 72], [160, 200, 88], [112, 168, 66]] },
    summer: { fern: [96, 168, 72], reed: [74, 134, 70], broad: [60, 138, 84], vine: [84, 148, 66], pads: [[64, 128, 62], [80, 146, 68], [54, 114, 62]], maple: [[72, 138, 58], [92, 158, 66], [58, 120, 56]] },
    autumn: { fern: [206, 138, 54], reed: [172, 146, 74], broad: [134, 128, 60], vine: [178, 74, 44], pads: [[164, 116, 52], [176, 142, 66], [142, 98, 54]], maple: MAPLE_COLS },
    winter: { fern: [206, 220, 224], reed: [204, 192, 168], broad: null, vine: null, pads: null, maple: null },
  };

  // Paint the four layers for a screen of this size. Places are fractions of the screen; the name (top left)
  // and the clock (top right, or the foot of the screen on phones) are kept clear.
  function paintPlants(w, h, cw, ch, cols, rows, season) {
    const u = clamp(Math.sqrt(w * h) / 1100, 0.5, 1.25), small = w < 700, tall = h > w;
    const pal = LEAFY[season], winter = season === "winter";
    const brush = () => new Brush(cols, rows, cw, ch);

    /* on the bottom: ribbons and rosettes of waterweed */
    const weed = brush();
    {
      const d = dice(41), cols3 = [[40, 122, 88], [62, 142, 84], [34, 100, 86]];
      const tufts = small
        ? [[0.1, 0.4, 5, 150], [0.92, 0.52, 6, 170], [0.3, 0.86, 7, 180], [0.72, 0.2, 5, 130]]
        : [[0.04, 0.6, 8, 230], [0.27, 0.9, 9, 230], [0.38, 0.3, 6, 150], [0.63, 0.66, 7, 170], [0.93, 0.5, 8, 230], [0.8, 0.96, 9, 240], [0.55, 0.03, 7, 190]];
      for (const [fx, fy, n, len] of tufts) {
        const a0 = d.in(0, TAU);
        for (let i = 0; i < n; i++) blade(weed, fx * w + d.in(-12, 12) * u, fy * h + d.in(-12, 12) * u, a0 + (i / n) * TAU + d.in(-0.3, 0.3), len * u * d.in(0.6, 1.1), 15 * u + 3, d.in(-1.5, 1.5), d.of(cols3), d.in(0.8, 1.1), 8);
      }
    }

    /* on the surface: lily pads, big ones by the bank and small ones straying out */
    const pads = brush();
    if (pal.pads) {
      const d = dice(77);
      const groups = small
        ? [[0.08, 0.56, 5, 60], [0.95, 0.76, 5, 60], [0.86, 0.3, 3, 40]]
        : [[0.13, 0.7, 8, 105], [0.86, 0.8, 8, 110], [0.7, 0.95, 4, 66], [0.42, 0.97, 3, 50]];
      if (w > 1080) groups.push([0.43, 0.06, 5, 74]); // on narrower screens the words reach this far
      for (const [fx, fy, n, spread] of groups) for (let i = 0; i < n; i++) {
        // spaced on a sunflower spiral, so they crowd without hiding one another
        const a = i * 2.4 + fx * 9, r = spread * u * (0.42 + 0.62 * Math.sqrt(i)) * (i ? 1 : 0);
        const R = (i < 3 ? d.in(40, 54) : d.in(19, 34)) * u * (small ? 1.05 : 1);
        lilyPad(pads, fx * w + Math.cos(a) * r * 1.1, fy * h + Math.sin(a) * r, R, d.in(0, TAU), d.of(pal.pads), d.in(0.88, 1.12));
      }
    }

    /* on the bank: ferns, broad leaves, irises and trailing vines, rooted just off the screen */
    const bank = brush();
    {
      const d = dice(13);
      const fern = (x, y, from, to, n, len) => {
        // outer fronds first, so the middle ones lie on top
        const order = [...Array(n).keys()].sort((p, q) => Math.abs(q - (n - 1) / 2) - Math.abs(p - (n - 1) / 2));
        for (const i of order) { const a = mix(from, to, n > 1 ? i / (n - 1) : 0.5) + d.in(-0.08, 0.08); frond(bank, x, y, a, len * u * d.in(0.82, 1.08), (i - (n - 1) / 2) * 0.16 + d.in(-0.2, 0.2), pal.fern, d.in(0.88, 1.12)); }
      };
      const reeds = (x, y, a, n, len, flowers) => {
        const tips = [];
        for (let i = 0; i < n; i++) {
          const s = d.in(-0.62, 0.62), t = blade(bank, x + d.in(-26, 26) * u, y + d.in(-26, 26) * u, a + s, len * u * d.in(0.55, 1.1), 17 * u + 2, s * 0.9 + d.in(-0.3, 0.3), pal.reed, d.in(0.76, 1.14), 9);
          tips.push(t);
        }
        if (flowers) for (let i = 0; i < flowers; i++) {
          const s = -0.45 + (0.9 * (i + 0.5)) / flowers, l = len * u * d.in(0.62, 0.86);
          const t = blade(bank, x, y, a + s, l, 7 * u + 1, s * 0.6, pal.reed, 0.9, 6);
          iris(bank, t[0], t[1], 30 * u, d.in(0, TAU), i % 2 ? [150, 118, 216] : [116, 92, 206]);
        }
      };
      const broad = (x, y, list) => { if (pal.broad) for (const [a, len, S, bend] of list) heartLeaf(bank, x, y, a, len * u, S * u, bend, pal.broad, d.in(0.86, 1.14)); };
      const buds = season === "spring" || season === "summer";
      if (small) {
        if (pal.vine) { vine(bank, d, -4, 0.36 * h, 0.5, 120 * u, 0.9, u * 1.1, pal.vine); vine(bank, d, -4, 0.42 * h, 0.2, 90 * u, 0.7, u * 1.1, pal.vine); }
        reeds(w + 14 * u, h * 0.95, -2.3, winter ? 6 : 9, 230, buds ? 2 : 0);
        broad(-10, h * 0.74, [[-0.6, 40, 105, 0.3], [0.45, 56, 115, 0.2]]);
        fern(-14 * u, h + 14 * u, -1.4, -0.35, 3, 300);
      } else {
        if (pal.vine) {
          vine(bank, d, -6, 0.36 * h, 0.35, 250 * u, 0.5, u, pal.vine);
          vine(bank, d, -6, 0.41 * h, 0.75, 170 * u, 0.4, u, pal.vine);
          vine(bank, d, 0.63 * w, -6, 1.9, 150 * u, -0.7, u, pal.vine);
        }
        reeds(0.285 * w, h + 26 * u, -1.35, winter ? 9 : 15, 250, buds ? 3 : 0);
        reeds(w + 24 * u, 0.6 * h, 3.05, winter ? 8 : 11, 230, buds ? 2 : 0);
        broad(w + 6, h * 0.84, [[-2.5, 70, 125, -0.3], [3.0, 60, 115, 0.2]]);
        fern(w + 8 * u, h + 26 * u, -3.0, -1.75, 3, 320);
        fern(-16 * u, h + 16 * u, -1.3, -0.22, 3, 390);
        broad(-6, h * 0.66, [[0.55, 46, 105, 0.2], [-0.35, 96, 130, 0.3]]);
      }
    }

    /* overhead: branches reaching over the water */
    const over = brush();
    {
      const d = dice(29), bare = !pal.maple;
      if (small || tall) {
        branch(over, d, w + 12, 0.2 * h, 2.75, 300 * u, -0.6, u * 1.15, pal.maple, bare, 1.45);
        branch(over, d, w + 12, 0.62 * h, 2.6, 130 * u, 0.5, u * 1.1, pal.maple, bare, 1.45);
      } else {
        branch(over, d, w + 16, 0.33 * h, 2.8, 400 * u, -0.6, u * 1.1, pal.maple, bare);
        branch(over, d, 0.5 * w, -16, 1.1, 190 * u, 0.7, u * 1.05, pal.maple, bare);
      }
    }
    // sway: how far the leaves drift (pixels); drop: how far the shadow falls; dark: how strong it is
    return [
      new Leaves(weed, cols, rows, { sway: 13, pace: 0.55, drop: 0, dark: 0, still: false }),
      new Leaves(pads, cols, rows, { sway: 5, pace: 0.4, drop: 22, dark: 0.34, still: false }),
      new Leaves(bank, cols, rows, { sway: 10, pace: 0.8, drop: 34, dark: 0.36, still: true }),
      new Leaves(over, cols, rows, { sway: 11, pace: 0.65, drop: 74, dark: 0.32, still: true }),
    ];
  }

  // One painted layer, ready to be laid over the grid.
  class Leaves {
    constructor(b, cols, rows, how) {
      Object.assign(this, how, { cols, rows, cw: b.cw, ch: b.ch, W: b.W });
      const { W, H } = b, src = b.c.getImageData(0, 0, W, H).data, ln = b.g.getImageData(0, 0, W, H).data, n = W * H;
      this.r = new Uint8Array(n); this.g = new Uint8Array(n); this.b = new Uint8Array(n); this.a = new Uint8Array(n); this.line = new Uint8Array(n);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, o = i * 4;
        // a cell is two dots wide and two tall: average them, so thin leaves keep their shape
        let R = 0, G = 0, B = 0, A = 0;
        for (const j of [o, x + 1 < W ? o + 4 : o, y + 1 < H ? o + W * 4 : o, x + 1 < W && y + 1 < H ? o + W * 4 + 4 : o]) { const a = src[j + 3]; R += src[j] * a; G += src[j + 1] * a; B += src[j + 2] * a; A += a; }
        if (!A) continue;
        this.r[i] = R / A; this.g[i] = G / A; this.b[i] = B / A; this.a[i] = A / 4;
        if (ln[o + 3] > 90) { const p = ln[o] > 110, q = ln[o + 1] > 110; this.line[i] = p && q ? 4 : p ? 1 : q ? 2 : ln[o + 2] > 110 ? 3 : 0; }
      }
      // Rooted plants hold still at the edge of the screen and swing more the further in they reach.
      const reach = 0.3 * Math.min(cols * b.cw, rows * b.ch), list = [], flex = [], tone = [];
      const mx = Math.ceil((how.sway * 1.3) / b.cw) + 1, my = Math.ceil((how.sway * 1.3) / b.ch) + 1;
      // which cells a leaf can ever reach: the rest are never looked at again
      const near = new Uint8Array(cols * rows);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (this.a[y * W + x] < 40) continue;
        const q = (x >> 1) - EDGE, r = (y >> 1) - EDGE;
        near[clamp(r, 0, rows - 1) * cols + clamp(q, 0, cols - 1)] = 1;
      }
      const row = new Uint8Array(cols * rows);
      for (let r = 0; r < rows; r++) for (let q = 0, to = -1; q < cols + mx; q++) {
        if (q < cols && near[r * cols + q]) { for (let k = to < q ? Math.max(0, q - mx) : q; k <= q; k++) row[r * cols + k] = 1; to = q + mx; }
        else if (q <= to && q < cols) row[r * cols + q] = 1;
      }
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        let on = 0;
        for (let k = Math.max(0, r - my); k <= Math.min(rows - 1, r + my) && !on; k++) on = row[k * cols + q];
        if (!on) continue;
        const d = Math.min(q * b.cw, (cols - q) * b.cw, r * b.ch, (rows - r) * b.ch);
        list.push(r * cols + q);
        flex.push(how.still ? smooth(0, reach, d) : 1);
        // the bank and the branches sit in their own shade toward the edge of the screen
        tone.push(how.still ? mix(0.66, 1.04, smooth(0, reach * 0.8, d)) : 1);
      }
      this.list = Int32Array.from(list); this.flex = Float32Array.from(flex); this.tone = Float32Array.from(tone);
      this.cell = new Int32Array(list.length); this.dot = new Int32Array(list.length); this.lum = new Float32Array(list.length);
      this.n = 0;
      this.rowX = new Float32Array(rows); this.rowY = new Float32Array(rows); this.colX = new Float32Array(cols); this.colY = new Float32Array(cols);
    }
    // Where the leaves are at this moment: which dot of the picture each cell shows.
    settle(t, nudges) {
      const { list, flex, tone, cols, rows, cw, ch, W, sway, pace, a, cell, dot, lum, rowX, rowY, colX, colY } = this, s = t * pace, kx = 2 / cw, ky = 2 / ch;
      for (let r = 0; r < rows; r++) { const y = r * ch; rowX[r] = sway * kx * 0.6 * Math.sin(s + y * 0.011); rowY[r] = sway * ky * 0.3 * Math.sin(s * 0.83 + y * 0.013 + 2); }
      for (let q = 0; q < cols; q++) { const x = q * cw; colX[q] = sway * kx * 0.4 * Math.sin(s * 0.61 + x * 0.009 + 1); colY[q] = sway * ky * 0.6 * Math.sin(s * 0.9 + x * 0.008); }
      let n = 0;
      for (let j = 0; j < list.length; j++) {
        const i = list[j], r = (i / cols) | 0, q = i - r * cols, f = flex[j];
        let ox = (rowX[r] + colX[q]) * f, oy = (rowY[r] + colY[q]) * f;
        if (nudges.length && this.still) for (const p of nudges) {
          const dx = (q + 0.5) * cw - p.x, dy = (r + 0.5) * ch - p.y, d2 = dx * dx + dy * dy;
          if (d2 > 19600) continue;
          const k = p.now * (1 - d2 / 19600) * (0.35 + 0.65 * f) * 0.012;
          ox += dx * k * kx; oy += dy * k * ky;
        }
        const o = Math.round((r + EDGE) * 2 + oy) * W + Math.round((q + EDGE) * 2 + ox);
        if (a[o] === undefined || a[o] < 40) continue;
        cell[n] = i; dot[n] = o; lum[n++] = tone[j];
      }
      this.n = n;
    }
    covers(x, y) {
      const i = Math.floor(y / this.ch) * this.cols + Math.floor(x / this.cw);
      for (let j = 0; j < this.n; j++) if (this.cell[j] === i) return this.a[this.dot[j]] > 128;
      return false;
    }
  }

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      // The graphics card path when the browser has WebGL; otherwise the canvas draws text as before.
      this.gpu = GlyphGL.make(canvas);
      this.ctx = this.gpu ? null : canvas.getContext("2d");
      this.tileCanvas = document.createElement("canvas");
      this.tileCtx = this.tileCanvas.getContext("2d");
      this.styles = new Map();
      this.night = 0;
      this.season = "summer";
    }
    resize(w, h, dpr, cell) {
      this.w = w;
      this.h = h;
      this.dpr = dpr;
      this.cw = cell || clamp(Math.round(w / 150), 7, 10);
      this.ch = Math.round(this.cw * 1.6);
      this.cols = Math.ceil(w / this.cw);
      this.rows = Math.ceil(h / this.ch);
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
      this.tileCanvas.width = this.cols;
      this.tileCanvas.height = this.rows;
      this.img = this.tileCtx.createImageData(this.cols, this.rows);
      const n = this.cols * this.rows;
      this.tr = new Float32Array(n);
      this.tg = new Float32Array(n);
      this.tb = new Float32Array(n);
      this.gl = new Array(n).fill("");
      this.gr = new Float32Array(n);
      this.gg = new Float32Array(n);
      this.gb = new Float32Array(n);
      this.shadow = new Float32Array(n);
      this.high = new Float32Array(n); // how high the ripples lift the water in each cell, all rings together
      this.tallest = new Float32Array(n); // the tallest single ring there, and which way it is heading
      this.acrossX = new Float32Array(n);
      this.acrossY = new Float32Array(n);
      this.crackMap = this.buildCracks();
      // Parts of the water and ice that never change: worked out once per size, not every frame.
      this.deep = new Float32Array(n);
      this.speck = new Uint8Array(n);
      this.drift = new Float32Array(n);
      this.light = new Float32Array(n); // how much of the web of light falls on each cell this frame
      this.blur = new Float32Array(n);
      this.shade = new Float32Array(n); // shade that the branches throw on everything below them
      this.shadeLow = new Float32Array(n); // and with the plants on the bank added, for what lies lower still
      this.dry = new Uint8Array(n); // cells under a leaf above the water: 1 mostly covered, 2 hidden completely
      this.leaves = null;
      buildWeb();
      const wide = Math.max(w, h) * 0.3;
      for (let r = 0; r < this.rows; r++) {
        for (let q = 0; q < this.cols; q++) {
          const i = r * this.cols + q, x = q * this.cw, y = r * this.ch;
          // deeper toward the edges of the screen, shallower in broad uneven patches in the middle
          const ex = (x / w - 0.5) * 2, ey = (y / h - 0.5) * 2;
          const lie = 0.62 * patch(x / wide, y / wide, 5) + 0.27 * patch(x / wide * 2.3, y / wide * 2.3, 40) + 0.11 * patch(x / wide * 6, y / wide * 6, 90);
          this.deep[i] = clamp(smooth(0.22, 0.78, lie) * 0.75 + 0.32 * (ex * ex * 0.6 + ey * ey * 0.5), 0, 1);
          this.speck[i] = hash2(q, r) < 0.012 ? (hash2(r, q) < 0.25 ? 2 : 1) : 0;
          this.drift[i] = smooth(0.78, 0.97, 0.5 + 0.25 * Math.sin(x * 0.006 + Math.sin(y * 0.004) * 2) + 0.25 * Math.sin(y * 0.009 - x * 0.002 + 1.7));
        }
      }
      if (this.gpu) this.gpu.resize(this);
    }

    // A few long jagged cracks in the ice, with the odd branch, laid out once per size.
    buildCracks() {
      const { cols, rows, cw, ch, w, h } = this;
      const map = new Array(cols * rows).fill("");
      let seed = 11;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const walk = (x, y, ang, steps, branch) => {
        for (let k = 0; k < steps; k++) {
          ang += (rnd() - 0.5) * 0.9;
          const len = 10 + rnd() * 16;
          const nx = x + Math.cos(ang) * len, ny = y + Math.sin(ang) * len;
          const n = Math.ceil(len / (cw * 0.5));
          for (let j = 0; j <= n; j++) {
            const px = x + (nx - x) * (j / n), py = y + (ny - y) * (j / n);
            const q = Math.floor(px / cw), r = Math.floor(py / ch);
            if (q >= 0 && r >= 0 && q < cols && r < rows) map[r * cols + q] = lineGlyph(nx - x, ny - y);
          }
          x = nx; y = ny;
          if (branch && rnd() < 0.12) walk(x, y, ang + (rnd() < 0.5 ? -1 : 1) * (0.7 + rnd() * 0.6), 4 + Math.floor(rnd() * 8), false);
        }
      };
      const count = Math.max(2, Math.round((w * h) / 260000));
      for (let c = 0; c < count; c++) walk(rnd() * w, rnd() * h, rnd() * TAU, 14 + Math.floor(rnd() * 16), true);
      return map;
    }

    water(t) {
      const { cols, rows, tr, tg, tb, gl, gr, gg, gb, deep, speck, shadow, light } = this;
      const n = this.night, W1 = WEB, calm = this.season === "winter" ? 0.4 : 0.88; // little light gets through the ice
      const cr = mix(128, 30, n), cg = mix(200, 58, n), cb = mix(198, 82, n);
      const glowOk = n > 0.5, sr = mix(70, 26, n), sg = mix(140, 50, n), sb = mix(156, 66, n);
      // shallow and deep water, and the colour of the light on the bottom, by day fading to night
      const s0 = mix(44, 6, n), s1 = mix(146, 18, n), s2 = mix(152, 32, n), d0 = mix(10, 3, n), d1 = mix(78, 9, n), d2 = mix(108, 19, n);
      const l0 = mix(66, 9, n), l1 = mix(76, 19, n), l2 = mix(60, 28, n);
      // the two copies of the web and how far each has drifted, in cells; the fractions are the same for every
      // cell, so sliding between cells is only a weighted sum of four neighbours
      const k = 5 / this.cw;
      const ax = t * 0.9 * k + 6 * Math.sin(t * 0.05), ay = t * 0.42 * k, bx = -t * 0.7 * k + 91, by = t * 0.5 * k + 5 * Math.sin(t * 0.043) + 57;
      const fl = Math.floor, wrap = (v, m) => ((v % m) + m) % m;
      const ax0 = fl(ax), ay0 = fl(ay), bx0 = fl(bx), by0 = fl(by), afx = ax - ax0, afy = ay - ay0, bfx = bx - bx0, bfy = by - by0;
      const a00 = (1 - afx) * (1 - afy), a10 = afx * (1 - afy), a01 = (1 - afx) * afy, a11 = afx * afy;
      const b00 = (1 - bfx) * (1 - bfy), b10 = bfx * (1 - bfy), b01 = (1 - bfx) * bfy, b11 = bfx * bfy;
      for (let r = 0, i = 0; r < rows; r++) {
        const ra = wrap(r + ay0, TH) * TW, ra1 = wrap(r + ay0 + 1, TH) * TW, rb = wrap(TH - 1 - r + by0, TH) * TW, rb1 = wrap(TH - r + by0, TH) * TW;
        let qa = wrap(ax0, TW), qb = wrap(bx0, TW);
        for (let q = 0; q < cols; q++, i++) {
          const qa1 = qa + 1 === TW ? 0 : qa + 1, qb1 = qb + 1 === TW ? 0 : qb + 1;
          const va = W1[ra + qa] * a00 + W1[ra + qa1] * a10 + W1[ra1 + qa] * a01 + W1[ra1 + qa1] * a11;
          const vb = W1[rb + qb] * b00 + W1[rb + qb1] * b10 + W1[rb1 + qb] * b01 + W1[rb1 + qb1] * b11;
          qa = qa1; qb = qb1;
          const lo = va < vb ? va : vb, d = deep[i], s = 1 - shadow[i];
          // thin bright lines over a soft glow; the light spreads and weakens in deep water
          let c = lo * 0.5 + va * vb * 1.1; if (c > 1) c = 1;
          c *= s * calm; light[i] = c;
          const f = c * (1 - 0.62 * d);
          tr[i] = (s0 + (d0 - s0) * d) * s + l0 * f; tg[i] = (s1 + (d1 - s1) * d) * s + l1 * f; tb[i] = (s2 + (d2 - s2) * d) * s + l2 * f;
          if (f > 0.42) {
            gl[i] = f > 0.66 ? "~" : "-";
            gr[i] = cr; gg[i] = cg; gb[i] = cb;
          } else if (speck[i]) {
            // Drifting specks; at night a few of them glow.
            const glowing = glowOk && speck[i] === 2;
            gl[i] = ".";
            gr[i] = glowing ? 90 : sr; gg[i] = glowing ? 220 : sg; gb[i] = glowing ? 230 : sb;
          } else gl[i] = "";
        }
      }
    }

    // The shadow a creature throws on the bottom: the same cells it covered a moment ago, moved over by how
    // high above the bottom it swims.
    castShadow(c, drop) {
      const m = c.mask;
      if (!m || m.cols !== this.cols || m.rows !== this.rows) return;
      const { cols, rows, shadow } = this, dq = Math.round((drop * 0.9) / this.cw), dr = Math.round(drop / this.ch), k = 0.36 - 0.12 * this.night;
      for (let j = 0; j < m.n; j++) {
        const i = m.cell[j], q = (i % cols) + dq, r = Math.floor(i / cols) + dr;
        if (q >= cols || r >= rows) continue;
        const o = r * cols + q, v = k * m.a[j];
        if (v > shadow[o]) shadow[o] = v;
      }
    }

    // Move the leaves to where they are now, and work out the shade they throw on what is below.
    settleLeaves(t, nudges) {
      const key = this.season;
      if (!this.leaves || this.leavesFor !== key) {
        this.leaves = paintPlants(this.w, this.h, this.cw, this.ch, this.cols, this.rows, key);
        this.leavesFor = key;
      }
      const [, pads, bank, over] = this.leaves, { shade, shadeLow, shadow, cols, rows, cw, ch } = this;
      for (const l of this.leaves) l.settle(t, nudges);
      const dry = this.dry;
      dry.fill(0);
      for (const l of [bank, over]) for (let j = 0; j < l.n; j++) {
        const v = l.a[l.dot[j]];
        if (v > 204) dry[l.cell[j]] = 2; else if (v > 127 && !dry[l.cell[j]]) dry[l.cell[j]] = 1;
      }
      const cast = (l, onto, drop, k) => {
        const dq = Math.round((drop * 0.8) / cw), dr = Math.round(drop / ch);
        for (let j = 0; j < l.n; j++) {
          const i = l.cell[j], r = ((i / cols) | 0) + dr, q = (i % cols) + dq;
          if (q >= cols || r >= rows) continue;
          const o = r * cols + q, v = (k * l.a[l.dot[j]]) / 255;
          if (v > onto[o]) onto[o] = v;
        }
      };
      const dim = 1 - 0.35 * this.night;
      shade.fill(0);
      cast(over, shade, over.drop * 0.55, 0.36 * dim);
      shadeLow.set(shade);
      cast(bank, shadeLow, bank.drop * 0.6, 0.34 * dim);
      if (this.season !== "winter") for (const l of [pads, bank, over]) cast(l, shadow, l.drop, l.dark * dim);
    }

    // Lay one layer of leaves over the picture. `above` is what shades it; `deep` is how much water lies over it.
    drawLeaves(l, above, deep) {
      const { tr, tg, tb, gl, gr, gg, gb, light, night, dry } = this;
      const { r, g, b, a, line, cell, dot, lum } = l, low = !l.still;
      const nr = mix(1, 0.36, night), ng = mix(1, 0.42, night), nb = mix(1, 0.56, night);
      const w0 = mix(24, 6, night) * deep, w1 = mix(104, 18, night) * deep, w2 = mix(122, 32, night) * deep, keep = 1 - deep;
      for (let j = 0; j < l.n; j++) {
        const i = cell[j], o = dot[j], cover = a[o] / 255;
        if (low && dry[i] === 2) continue; // out of sight under a leaf nearer the eye
        let k = lum[j];
        if (above) k *= 1 - above[i];
        if (deep) k *= 1 + 0.9 * light[i];
        const R = r[o] * k * nr * keep + w0, G = g[o] * k * ng * keep + w1, B = b[o] * k * nb * keep + w2;
        const m = Math.min(1, cover * 1.25) * (deep ? 0.86 : 1);
        tr[i] += (R - tr[i]) * m; tg[i] += (G - tg[i]) * m; tb[i] += (B - tb[i]) * m;
        if (cover < 0.5) {
          gl[i] = cover < 0.3 ? "." : ":";
          gr[i] = Math.min(255, R * 1.1); gg[i] = Math.min(255, G * 1.1); gb[i] = Math.min(255, B * 1.1);
        } else {
          // ribs are drawn with a line that follows them, a little brighter than the leaf; the rest is
          // etched darker, with denser characters in the shade
          const v = line[o];
          if (v) { gl[i] = LINE_CODES[v]; gr[i] = Math.min(255, tr[i] * 1.32 + 6); gg[i] = Math.min(255, tg[i] * 1.32 + 6); gb[i] = Math.min(255, tb[i] * 1.32 + 6); }
          else {
            const s = (r[o] * 0.3 + g[o] * 0.59 + b[o] * 0.11) * k / 190;
            gl[i] = RAMP[clamp(Math.floor((1 - s) * RAMP.length), 0, RAMP.length - 1)];
            gr[i] = tr[i] * 0.72; gg[i] = tg[i] * 0.72; gb[i] = tb[i] * 0.72;
          }
        }
      }
    }

    // Light spreads round things in the water, so their shadows have soft edges.
    softenShadows() {
      const { cols, rows, shadow, blur } = this;
      for (let pass = 0; pass < 2; pass++) {
        for (let r = 0; r < rows; r++) { const o = r * cols; blur[o] = shadow[o]; blur[o + cols - 1] = shadow[o + cols - 1]; for (let i = o + 1, e = o + cols - 1; i < e; i++) blur[i] = shadow[i] * 0.4 + (shadow[i - 1] + shadow[i + 1]) * 0.3; }
        for (let i = 0; i < cols; i++) { shadow[i] = blur[i]; shadow[(rows - 1) * cols + i] = blur[(rows - 1) * cols + i]; }
        for (let i = cols, e = (rows - 1) * cols; i < e; i++) shadow[i] = blur[i] * 0.56 + (blur[i - cols] + blur[i + cols]) * 0.22;
      }
    }

    // Sample a creature over the cells its bounding box covers.
    draw(c) {
      const { cols, rows, cw, ch, light, shadeLow, dry } = this;
      const sp = c.sp, night0 = this.night;
      const L = c.L;
      const scale = 1;
      const fog = c.depth * 0.42;
      const nodes = c.nodes;
      // Bounding box from spine plus reach.
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      // Radial creatures (jellies, lotus pads, leaves) only keep their first node up to date; the rest
      // stay where they were laid out, which made their boxes stretch back to where they started.
      const nn = sp.radial ? 1 : NODES;
      for (let i = 0; i < nn; i++) {
        x0 = Math.min(x0, nodes[i * 2]); x1 = Math.max(x1, nodes[i * 2]);
        y0 = Math.min(y0, nodes[i * 2 + 1]); y1 = Math.max(y1, nodes[i * 2 + 1]);
      }
      const pad = (sp.reach + 0.05) * L * scale;
      const c0 = Math.max(0, Math.floor((x0 - pad) / cw)), c1 = Math.min(cols - 1, Math.floor((x1 + pad) / cw));
      const r0 = Math.max(0, Math.floor((y0 - pad) / ch)), r1 = Math.min(rows - 1, Math.floor((y1 + pad) / ch));
      // the cells it covers are kept, for its shadow
      let mask = c.mask;
      if (!mask || mask.cols !== cols || mask.rows !== rows) mask = c.mask = { cols, rows, n: 0, cell: [], a: [] };
      mask.n = 0;
      // sunlight playing over its back: less the deeper it swims, none on what floats or glows
      const play = sp.surface || sp.glow ? 0 : mix(0.75, 0.16, night0) * (1 - c.depth * 0.7);
      // Head frame from the first spine segment.
      let htx = nodes[0] - nodes[2], hty = nodes[1] - nodes[3];
      const hl = Math.hypot(htx, hty) || 1;
      htx /= hl; hty /= hl;
      if (sp.radial) { htx = Math.cos(c.heading); hty = Math.sin(c.heading); }
      F.htx = htx; F.hty = hty;
      F.season = this.season;
      F.cell = cw / L; // so a thin tail is never thinner than a cell, which would leave gaps in it
      const night = night0;
      const sub = this.cw <= 6 ? CENTRE : SUB;
      const water = mixc([30, 112, 128], [8, 22, 38], night);
      // Along each row, only the stretch near some part of the spine can be covered: a long body lying
      // slantwise leaves most of its box empty.
      const near = pad * REACH + (sp.radial ? 0 : ((sp.len || 1) * L) / (NODES - 1) / 2) + cw;
      for (let r = r0; r <= r1; r++) {
        let xa = Infinity, xb = -Infinity;
        const ym = (r + 0.5) * ch;
        for (let i = 0; i < nn; i++) {
          const dy = ym - nodes[i * 2 + 1], h2 = near * near - dy * dy;
          if (h2 <= 0) continue;
          const h = Math.sqrt(h2), x = nodes[i * 2];
          if (x - h < xa) xa = x - h;
          if (x + h > xb) xb = x + h;
        }
        const qa = Math.max(c0, Math.floor(xa / cw)), qb = Math.min(c1, Math.floor(xb / cw));
        for (let q = qa; q <= qb; q++) {
          // Big cells take four samples so coverage can soften the outline; fine cells need only one.
          // The first hit gives the glyph.
          if (dry[r * cols + q] === 2) continue; // out of sight under a leaf
          let n = 0, R = 0, G = 0, B = 0, A = 0, L0 = 0, ch0 = "", glow = 0, ink0 = null, first = true;
          for (let k = 0; k < sub.length; k += 2) {
            const X = (q + sub[k]) * cw, Y = (r + sub[k + 1]) * ch;
            const dx = (X - nodes[0]) / L, dy = (Y - nodes[1]) / L;
            F.hx = dx * htx + dy * hty;
            F.hy = -dx * hty + dy * htx;
            if (!sp.radial) this.spineCoords(c, X, Y);
            if (!sp.shape(c)) continue;
            n++;
            R += hit.r; G += hit.g; B += hit.b; A += hit.a;
            if (first || (hit.ch && !ch0)) { L0 = hit.l; ch0 = hit.ch; glow = hit.glow; ink0 = hit.ink; first = false; }
          }
          if (!n) continue;
          const i = r * cols + q;
          const cover = (n * 2) / sub.length;
          mask.cell[mask.n] = i; mask.a[mask.n++] = (A / n) * cover;
          R /= n; G /= n; B /= n;
          // Glowing creatures stay bright at night; everything else dims with the water.
          const dim = mix(1, mix(0.62, 1, glow > 0 ? 0.85 : 0), night);
          const lit = 1 + play * light[i], under = 1 - shadeLow[i];
          R = (R * dim * lit + 22 * (lit - 1)) * under; G = (G * dim * lit + 30 * (lit - 1)) * under; B = (B * dim * lit + 26 * (lit - 1)) * under;
          R = mix(R, water[0], fog); G = mix(G, water[1], fog); B = mix(B, water[2], fog);
          const a = (A / n) * cover * (1 - c.depth * 0.15);
          this.tr[i] = mix(this.tr[i], R, a);
          this.tg[i] = mix(this.tg[i], G, a);
          this.tb[i] = mix(this.tb[i], B, a);
          if (ink0) {
            // Glyph-drawn: the character carries the colour; it fades with depth, and holds up at night.
            // At night jellies glow: brighter glyphs that swell with each pulse, over a faint wash of their colour.
            const beam = night * (0.75 + 0.35 * pulse(c.phase));
            const k = mix(1, 0.8, night) * (1 - c.depth * 0.3) + 0.45 * beam;
            const wash = 0.22 * beam * (1 - c.depth * 0.5);
            this.tr[i] = mix(this.tr[i], ink0[0] * 0.5, wash);
            this.tg[i] = mix(this.tg[i], ink0[1] * 0.5, wash);
            this.tb[i] = mix(this.tb[i], ink0[2] * 0.5, wash);
            this.gl[i] = ch0;
            this.gr[i] = Math.min(255, mix(ink0[0] * k, water[0], fog * 0.6));
            this.gg[i] = Math.min(255, mix(ink0[1] * k, water[1], fog * 0.6));
            this.gb[i] = Math.min(255, mix(ink0[2] * k, water[2], fog * 0.6));
          } else if (cover < 0.5 && !ch0) {
            // Soft edge: a light glyph instead of a block.
            this.gl[i] = cover < 0.3 ? "." : ":";
            this.gr[i] = Math.min(255, R * 1.1); this.gg[i] = Math.min(255, G * 1.1); this.gb[i] = Math.min(255, B * 1.1);
          } else if (a > 0.3 || ch0) {
            const glyph = ch0 === " " ? "" : ch0 || RAMP[clamp(Math.floor((1 - L0) * 1.45 * RAMP.length), 0, RAMP.length - 1)];
            this.gl[i] = glyph;
            // Etched glyphs: darker than the tile; translucent creatures glow lighter instead.
            const k = glow > 0 ? 1.3 + glow : ch0 ? 0.55 : 0.7;
            const add = glow > 0 ? 24 + 40 * night : 0;
            this.gr[i] = Math.min(255, this.tr[i] * k + add);
            this.gg[i] = Math.min(255, this.tg[i] * k + add);
            this.gb[i] = Math.min(255, this.tb[i] * k + add * 1.1);
          }
        }
      }
    }

    // Nearest point on the spine: arc position s, signed distance a, local tangent and right-hand normal.
    spineCoords(c, X, Y) {
      const n = c.nodes;
      const L = c.L;
      const span = (c.sp.len || 1);
      let best = Infinity, bs = 0, ba = 0, btx = 1, bty = 0;
      for (let i = 0; i < NODES - 1; i++) {
        const ax = n[i * 2], ay = n[i * 2 + 1], bx = n[i * 2 + 2], by = n[i * 2 + 3];
        const ex = bx - ax, ey = by - ay;
        const el = ex * ex + ey * ey || 1;
        const t = ((X - ax) * ex + (Y - ay) * ey) / el;
        const tc = clamp(t, i === 0 ? -1 : 0, i === NODES - 2 ? 2 : 1);
        const qx = ax + ex * tc, qy = ay + ey * tc;
        const d = (X - qx) ** 2 + (Y - qy) ** 2;
        if (d < best) {
          best = d;
          const len = Math.sqrt(el);
          const tx = -ex / len, ty = -ey / len; // pointing towards the head
          btx = tx; bty = ty;
          bs = ((i + tc) / (NODES - 1)) * span;
          // Right of the heading: (-ty, tx)
          ba = ((X - qx) * -ty + (Y - qy) * tx) / L;
        }
      }
      F.s = bs;
      F.a = ba;
      F.tx = btx; F.ty = bty;
      F.px = -bty; F.py = btx;
    }

    // Dawn and dusk: the pond mirrors the low sky, pink and orange, overhead colour at the top of the screen
    // fading to the glow of the horizon at the bottom, like Koi Valley's sky behind the island.
    sunGlow() {
      const wash = (this.warm || 0) * 0.5;
      if (wash < 0.01) return;
      const lo = this.warmCol, hi = this.warmTop || lo;
      const { cols, rows } = this;
      for (let r = 0; r < rows; r++) {
        const c = mixc(hi, lo, smooth(0, 1, r / rows));
        for (let q = 0; q < cols; q++) {
          const i = r * cols + q, a = this.dry[i] ? wash * 0.5 : wash;
          // Keep shapes readable: blend towards the sky but hold on to some of each tile's own shading.
          const lum = (this.tr[i] + this.tg[i] + this.tb[i]) / 380;
          const k = 0.75 + 0.5 * lum;
          this.tr[i] = mix(this.tr[i], c[0] * k, a);
          this.tg[i] = mix(this.tg[i], c[1] * k, a);
          this.tb[i] = mix(this.tb[i], c[2] * k, a);
          if (this.gl[i]) {
            this.gr[i] = Math.min(255, mix(this.gr[i], c[0] * 1.15, a * 0.5));
            this.gg[i] = Math.min(255, mix(this.gg[i], c[1] * 1.15, a * 0.5));
            this.gb[i] = Math.min(255, mix(this.gb[i], c[2] * 1.15, a * 0.5));
          }
        }
      }
    }

    present() {
      this.sunGlow();
      if (this.gpu) { this.gpu.present(this); return; }
      const { ctx, cols, rows, cw, ch, dpr, img } = this;
      const d = img.data;
      for (let i = 0, n = cols * rows; i < n; i++) {
        d[i * 4] = this.tr[i];
        d[i * 4 + 1] = this.tg[i];
        d[i * 4 + 2] = this.tb[i];
        d[i * 4 + 3] = 255;
      }
      this.tileCtx.putImageData(img, 0, 0);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.tileCanvas, 0, 0, cols * cw * dpr, rows * ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = `600 ${Math.max(5, Math.round(ch * 0.85))}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      let last = "";
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          const i = r * cols + q;
          const g = this.gl[i];
          if (!g) continue;
          const key = ((this.gr[i] >> 3) << 10) | ((this.gg[i] >> 3) << 5) | (this.gb[i] >> 3);
          let st = this.styles.get(key);
          if (!st) {
            st = `rgb(${(key >> 10) << 3},${((key >> 5) & 31) << 3},${(key & 31) << 3})`;
            this.styles.set(key, st);
          }
          if (st !== last) { ctx.fillStyle = st; last = st; }
          ctx.fillText(g, q * cw + cw / 2, r * ch + ch / 2 + 0.5);
        }
      }
    }

    // Rings spreading on the surface. Each is a small train of waves, and the heights of all of them are added
    // up first, so where two rings meet they pass through one another like real ones: crest on crest stands
    // taller, crest on trough goes flat. Only then is the water lit: crests catch the light, troughs sink darker.
    drawRipples(ripples) {
      if (!ripples.length) return;
      const { cols, rows, cw, ch, high, tallest, acrossX, acrossY } = this;
      high.fill(0); tallest.fill(0);
      let top = rows, bottom = -1;
      for (const rp of ripples) {
        const life = rp.age / rp.life;
        if (life >= 1) continue;
        const L = rp.wave, R = rp.speed * rp.age, reach = R + L * 2.3;
        const inner = Math.max(0, R - L * 2.3), near = inner * inner, far = reach * reach, step = 64 / L;
        const A = Math.pow(1 - life, 1.5) * Math.min(1, life * 9) * rp.strength;
        const c0 = Math.max(0, Math.floor((rp.x - reach) / cw)), c1 = Math.min(cols - 1, Math.floor((rp.x + reach) / cw));
        const r0 = Math.max(0, Math.floor((rp.y - reach) / ch)), r1 = Math.min(rows - 1, Math.floor((rp.y + reach) / ch));
        if (r0 < top) top = r0;
        if (r1 > bottom) bottom = r1;
        for (let r = r0; r <= r1; r++) {
          for (let q = c0; q <= c1; q++) {
            const dx = (q + 0.5) * cw - rp.x, dy = (r + 0.5) * ch - rp.y;
            const d2 = dx * dx + dy * dy;
            if (d2 > far || d2 < near) continue;
            const h = A * WAVE[(Math.abs(Math.sqrt(d2) - R) * step) | 0], i = r * cols + q;
            high[i] += h;
            if (h > tallest[i]) { tallest[i] = h; acrossX[i] = dx; acrossY[i] = dy; }
          }
        }
      }
      for (let i = top * cols, end = (bottom + 1) * cols; i < end; i++) {
        const h = high[i];
        if (h > -0.03 && h < 0.03) continue;
        if (h < 0) {
          const k = Math.min(0.36, -h * 0.44);
          this.tr[i] *= 1 - k; this.tg[i] *= 1 - k * 0.8; this.tb[i] *= 1 - k * 0.7;
          continue;
        }
        const k = Math.min(0.6, h * 0.46), f = Math.min(1, h * 1.4);
        this.tr[i] = mix(this.tr[i], 210, k); this.tg[i] = mix(this.tg[i], 240, k); this.tb[i] = mix(this.tb[i], 245, k);
        if (h < 0.12) continue;
        // Open water has no character to start from, so the line fades out into the water's own colour.
        if (!this.gl[i]) { this.gr[i] = this.tr[i]; this.gg[i] = this.tg[i]; this.gb[i] = this.tb[i]; }
        // The line runs along the tallest ring's crest; where crests cross and pile up there is a small peak instead.
        if (h > tallest[i] * 1.45) this.gl[i] = "+";
        else if (h > tallest[i] * 0.5) this.gl[i] = lineGlyph(-acrossY[i], acrossX[i]);
        this.gr[i] = mix(this.gr[i], 220, f); this.gg[i] = mix(this.gg[i], 255, f); this.gb[i] = mix(this.gb[i], 255, f);
      }
    }

    // Frozen over: tiles and glyphs frost towards the ice so creatures show only as shapes beneath it,
    // with long hairline cracks, drifts of snow and a sparkle of frost on top. The ice never moves.
    ice() {
      const { cols, rows, tr, tg, tb, gl, gr, gg, gb } = this;
      const n = this.night;
      const iceCol = mixc([200, 224, 236], [30, 46, 66], n);
      const cover = mix(0.66, 0.55, n);
      const snowCol = mixc([244, 247, 250], [70, 84, 104], n);
      const crackCol = mixc([255, 255, 255], [150, 176, 200], n);
      const dr = this.drift;
      for (let r = 0; r < rows; r++) {
        for (let q = 0; q < cols; q++) {
          const i = r * cols + q;
          const drift = dr[i];
          const k = cover + 0.22 * drift;
          const b0 = mix(iceCol[0], snowCol[0], drift), b1 = mix(iceCol[1], snowCol[1], drift), b2 = mix(iceCol[2], snowCol[2], drift);
          tr[i] = mix(tr[i], b0, k); tg[i] = mix(tg[i], b1, k); tb[i] = mix(tb[i], b2, k);
          if (gl[i]) { gr[i] = mix(gr[i], b0, k * 0.85); gg[i] = mix(gg[i], b1, k * 0.85); gb[i] = mix(gb[i], b2, k * 0.85); }
          const cg = this.crackMap && this.crackMap[i];
          if (cg && drift < 0.5) {
            gl[i] = cg;
            gr[i] = crackCol[0]; gg[i] = crackCol[1]; gb[i] = crackCol[2];
          } else if (drift > 0.2 && hash2(q, r) < 0.12) {
            gl[i] = hash2(r, q) < 0.5 ? "." : ":";
            gr[i] = snowCol[0] * 0.85; gg[i] = snowCol[1] * 0.85; gb[i] = snowCol[2] * 0.9;
          } else if (hash2(q + 7, r) < 0.01) {
            gl[i] = "*";
            gr[i] = crackCol[0]; gg[i] = crackCol[1]; gb[i] = crackCol[2];
          }
        }
      }
    }

    // A tap on the ice: cracks spread out from the point in a star, then slowly heal over.
    drawCracks(ripples) {
      const { cols, rows, cw, ch } = this;
      const col = mixc([255, 255, 255], [190, 210, 230], this.night);
      for (const rp of ripples) {
        const life = rp.age / rp.life;
        if (life >= 1) continue;
        const R = 70 * Math.min(1, rp.age / 0.35) * rp.strength;
        const fade = 1 - smooth(0.6, 1, life);
        const c0 = Math.max(0, Math.floor((rp.x - R) / cw)), c1 = Math.min(cols - 1, Math.floor((rp.x + R) / cw));
        const r0 = Math.max(0, Math.floor((rp.y - R) / ch)), r1 = Math.min(rows - 1, Math.floor((rp.y + R) / ch));
        for (let r = r0; r <= r1; r++) {
          for (let q = c0; q <= c1; q++) {
            const dx = (q + 0.5) * cw - rp.x, dy = (r + 0.5) * ch - rp.y;
            const d = Math.hypot(dx, dy);
            if (d > R) continue;
            const i = r * cols + q;
            if (d < cw * 1.2) { this.gl[i] = "*"; }
            else {
              const ang = Math.atan2(dy, dx);
              let hitSpoke = false;
              for (let k = 0; k < 6; k++) {
                const len = R * (0.55 + 0.45 * hash2(k, rp.seed));
                const a0 = rp.seed * 0.7 + k * (TAU / 6) + 0.25 * Math.sin(k * 3.1 + rp.seed) + 0.004 * d * Math.sin(k + rp.seed);
                const off = Math.abs(angleTo(a0, ang)) * d;
                if (d < len && off < cw * 0.55) { hitSpoke = true; break; }
              }
              if (!hitSpoke) continue;
              this.gl[i] = lineGlyph(dx, dy);
            }
            this.gr[i] = mix(this.gr[i], col[0], fade); this.gg[i] = mix(this.gg[i], col[1], fade); this.gb[i] = mix(this.gb[i], col[2], fade);
          }
        }
      }
    }

    // Snow drifting down over the ice.
    snow(flakes) {
      const { cols, rows, cw, ch } = this;
      const col = mixc([255, 255, 255], [200, 214, 232], this.night);
      for (const f of flakes) {
        const q = Math.floor(f.x / cw), r = Math.floor(f.y / ch);
        if (q < 0 || r < 0 || q >= cols || r >= rows) continue;
        const i = r * cols + q;
        this.gl[i] = f.big ? "*" : ".";
        this.gr[i] = col[0]; this.gg[i] = col[1]; this.gb[i] = col[2];
      }
    }

    // A small, soft glow around a jelly's bell after dark, breathing with its pulse.
    halo(c) {
      const { cols, rows, cw, ch } = this;
      const col = c.sp.glow;
      if (!col) return;
      const R = c.L * 0.55;
      const bx = c.x + Math.cos(c.heading) * c.L * 0.15, by = c.y + Math.sin(c.heading) * c.L * 0.15;
      const amt = 0.34 * this.night * (0.7 + 0.3 * pulse(c.phase)) * (1 - c.depth * 0.5);
      const q0 = Math.max(0, Math.floor((bx - R) / cw)), q1 = Math.min(cols - 1, Math.floor((bx + R) / cw));
      const r0 = Math.max(0, Math.floor((by - R) / ch)), r1 = Math.min(rows - 1, Math.floor((by + R) / ch));
      for (let r = r0; r <= r1; r++) {
        for (let q = q0; q <= q1; q++) {
          const d = Math.hypot((q + 0.5) * cw - bx, (r + 0.5) * ch - by) / R;
          if (d >= 1) continue;
          const f = amt * (1 - d * d) * (1 - d);
          const i = r * cols + q;
          this.tr[i] = mix(this.tr[i], col[0], f);
          this.tg[i] = mix(this.tg[i], col[1], f);
          this.tb[i] = mix(this.tb[i], col[2], f);
        }
      }
    }

    frame(creatures, t, ripples, flakes, nudges) {
      const winter = this.season === "winter";
      // Floating things belong to their season; nothing floats on the ice.
      creatures = creatures.filter((c) => !c.sp.surface || (!winter && (!c.sp.season || c.sp.season === this.season)));
      this.shadow.fill(0);
      // Shadows on the sea floor for anything near the surface: the shallower, the further it falls.
      if (!winter) for (const c of creatures) {
        if (c.depth < 0.5) this.castShadow(c, 8 + (0.5 - c.depth) * 46);
      }
      this.settleLeaves(t, nudges || []);
      const [weed, pads, bank, over] = this.leaves;
      if (!winter) this.softenShadows();
      this.water(t);
      this.drawLeaves(weed, this.shadeLow, 0.42);
      const order = [...creatures].sort((a, b) => b.depth - a.depth);
      if (winter) {
        // Everything swims under a sheet of ice: draw it all, frost it over, then crack and snow on top.
        for (const c of order) { if (this.night > 0.05 && c.sp.radial) this.halo(c); this.draw(c); }
        this.ice(t);
        if (ripples) this.drawCracks(ripples);
        this.drawLeaves(bank, this.shade, 0);
        this.drawLeaves(over, null, 0);
        if (flakes) this.snow(flakes);
        this.present();
        return;
      }
      // Ripples sit on the surface: under the floating flowers, over everything that swims.
      // The lily pads float there too, with the drifting lotus among them.
      let surfaced = false;
      const surface = () => { if (ripples) this.drawRipples(ripples); this.drawLeaves(pads, this.shadeLow, 0); surfaced = true; };
      for (const c of order) {
        if (!surfaced && c.depth <= 0.02) surface();
        if (this.night > 0.05 && c.sp.radial && !c.sp.surface) this.halo(c);
        this.draw(c);
      }
      if (!surfaced) surface();
      this.drawLeaves(bank, this.shade, 0);
      this.drawLeaves(over, null, 0);
      this.present();
    }
  }

  /* ── the tank ─────────────────────────────────────────────────────── */

  // How each species moves: cruising speed (body lengths per second is too fast for big ones,
  // so these are pixels per second at full size), turn rate, and how shy it is of the pointer.
  const MOVES = {
    whaleShark: { speed: 20, turn: 0.12, shy: 0 },
    hammerhead: { speed: 38, turn: 0.3, shy: 0.2 },
    turtle: { speed: 22, turn: 0.2, shy: 0.4 },
    stingray: { speed: 26, turn: 0.25, shy: 0.6 },
    manta: { speed: 28, turn: 0.18, shy: 0.2 },
    dolphin: { speed: 58, turn: 0.55, shy: 0.3 },
    sardine: { speed: 46, turn: 2.2, shy: 1.6 },
    moonJelly: { speed: 6, turn: 0.1, shy: 0 },
    seaNettle: { speed: 7, turn: 0.1, shy: 0 },
    blueJelly: { speed: 6, turn: 0.1, shy: 0 },
    lotus: { speed: 3, turn: 0.05, shy: 0 },
    maple: { speed: 5, turn: 0.1, shy: 0 },
  };
  const NAMES = {
    whaleShark: "Whale shark", hammerhead: "Hammerhead", turtle: "Sea turtle", stingray: "Blue-spotted stingray",
    manta: "Manta ray", dolphin: "Bottlenose dolphin", sardine: "Golden trevally", moonJelly: "Moon jellyfish",
    seaNettle: "Sea nettle", blueJelly: "Blue jellyfish", lotus: "Lotus", maple: "Maple leaf",
  };

  function angleTo(a, b) {
    let d = b - a;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    return d;
  }

  class Tank {
    constructor(canvas) {
      this.canvas = canvas;
      this.renderer = new Renderer(canvas);
      this.creatures = [];
      this.ripples = [];
      this.nudges = []; // leaves someone has tapped, still swinging
      this.pointer = { x: -9999, y: -9999, on: false };
      this.t = 0;
      this.night = 0;
      this.season = "summer";
      this.warm = 0;
      this.warmCol = [255, 160, 120];
      this.flakes = [];
      this.rainT = 0;
      this.resize();
    }

    resize() {
      const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = w; this.h = h;
      this.unit = clamp(Math.sqrt(w * h) / 1100, 0.5, 1.15);
      this.renderer.resize(w, h, dpr, w < 600 ? 4 : clamp(Math.round(w / 280), 4, 6));
      if (!this.creatures.length) this.populate();
    }

    rand(a, b) { return a + Math.random() * (b - a); }

    spawn(kind, L, depth, extra) {
      const shrink = 1 - 0.3 * depth;
      const c = makeCreature(kind, Object.assign({
        x: this.rand(0.1, 0.9) * this.w,
        y: this.rand(0.12, 0.88) * this.h,
        heading: this.rand(0, TAU),
        L: L * this.unit * shrink,
        baseL: L,
        depth,
        bend: 0.6,
        wanderSeed: Math.random() * 100,
      }, extra));
      c.move = MOVES[kind];
      c.speed = c.move.speed * (0.6 + 0.4 * this.unit) * this.rand(0.85, 1.15);
      c.target = c.heading;
      c.flee = 0;
      this.creatures.push(c);
      this.resetSpine(c);
      return c;
    }

    populate() {
      const small = this.w < 700;
      this.spawn("whaleShark", 560, 0.62, { bend: 0.5 });
      this.spawn("hammerhead", 320, 0.38, { bend: 0.8 });
      if (!small) this.spawn("hammerhead", 280, 0.55, { bend: 0.8 });
      this.spawn("turtle", 250, 0.22);
      this.spawn("stingray", 250, 0.72);
      this.spawn("manta", 260, 0.46);
      this.spawn("moonJelly", 150, 0.12, { spin: Math.random() * TAU });
      this.spawn("moonJelly", 110, 0.3, { spin: Math.random() * TAU });
      if (!small) this.spawn("moonJelly", 90, 0.44, { spin: Math.random() * TAU });
      this.spawn("seaNettle", 110, 0.26);
      this.spawn("blueJelly", 120, 0.18, { spin: Math.random() * TAU });
      if (!small) this.spawn("blueJelly", 85, 0.36, { spin: Math.random() * TAU });
      // A pod of dolphins travelling together, near the surface.
      {
        const cx = this.rand(0.25, 0.75) * this.w, cy = this.rand(0.3, 0.7) * this.h, hd = this.rand(0, TAU);
        for (let i = 0; i < (small ? 2 : 3); i++) {
          this.spawn("dolphin", 230 - i * 25, 0.1 + 0.06 * i, { x: cx + this.rand(-120, 120), y: cy + this.rand(-80, 80), heading: hd, school: 5, bend: 0.2 });
        }
      }
      // Schools of bait fish.
      for (let s = 0; s < (small ? 1 : 2); s++) {
        const cx = this.rand(0.2, 0.8) * this.w, cy = this.rand(0.25, 0.75) * this.h, hd = this.rand(0, TAU);
        const n = small ? 14 : 20;
        for (let i = 0; i < n; i++) {
          this.spawn("sardine", 46, 0.08 + 0.08 * s, { x: cx + this.rand(-90, 90), y: cy + this.rand(-60, 60), heading: hd, school: s, bend: 1 });
        }
      }
      // On the surface.
      this.spawn("lotus", 160, 0, { spin: Math.random() * TAU });
      if (!small) this.spawn("lotus", 110, 0, { spin: Math.random() * TAU });
      for (let i = 0; i < (small ? 3 : 6); i++) this.spawn("maple", this.rand(40, 62), 0, { spin: Math.random() * TAU, tint: i % 4 });
    }

    resetSpine(c) {
      layStraight(c);
      c.rest = new Float32Array(c.nodes);
    }

    // Follow-the-leader spine: each node trails the one ahead at a fixed spacing.
    trail(c) {
      const n = c.rest;
      const seg = ((c.sp.len || 1) * c.L) / (NODES - 1);
      n[0] = c.x; n[1] = c.y;
      for (let i = 1; i < NODES; i++) {
        let dx = n[i * 2] - n[i * 2 - 2], dy = n[i * 2 + 1] - n[i * 2 - 1];
        const d = Math.hypot(dx, dy) || 1;
        n[i * 2] = n[i * 2 - 2] + (dx / d) * seg;
        n[i * 2 + 1] = n[i * 2 - 1] + (dy / d) * seg;
      }
      // Render spine: the trail plus a swimming wave that grows towards the tail.
      for (let i = 0; i < NODES; i++) {
        const t = i / (NODES - 1);
        const j = Math.max(1, i);
        let tx = n[j * 2 - 2] - n[j * 2], ty = n[j * 2 - 1] - n[j * 2 + 1];
        const d = Math.hypot(tx, ty) || 1;
        tx /= d; ty /= d;
        const wave = Math.sin(c.phase - t * 4) * 0.05 * c.bend * t * c.L;
        c.nodes[i * 2] = n[i * 2] - ty * wave;
        c.nodes[i * 2 + 1] = n[i * 2 + 1] + tx * wave;
      }
    }

    step(dt) {
      this.t += dt;
      const { w, h, pointer } = this;
      // Schools: centre and average heading of each.
      const schools = [];
      for (const c of this.creatures) {
        if (c.school === undefined) continue;
        const S = (schools[c.school] ||= { x: 0, y: 0, hx: 0, hy: 0, n: 0 });
        S.x += c.x; S.y += c.y; S.hx += Math.cos(c.heading); S.hy += Math.sin(c.heading); S.n++;
      }
      for (const S of schools) if (S) { S.x /= S.n; S.y /= S.n; }

      for (const c of this.creatures) {
        const m = c.move;
        const surface = c.depth === 0;
        // Wander: a slowly drifting preferred heading.
        c.target += (Math.sin(this.t * 0.11 + c.wanderSeed) * 0.5 + Math.sin(this.t * 0.043 + c.wanderSeed * 2)) * dt * m.turn;
        let want = c.target;
        // Stay in the tank: big ones may slip partly off screen, then come back.
        const margin = surface ? 30 : Math.min(c.L * 0.25, 120);
        const inX = c.x < -margin ? 1 : c.x > w + margin ? -1 : 0;
        const inY = c.y < -margin ? 1 : c.y > h + margin ? -1 : 0;
        if (inX || inY) want = Math.atan2(inY || (h / 2 - c.y) / h, inX || (w / 2 - c.x) / w);
        // Schooling: steer towards the school's centre and heading.
        if (c.school !== undefined) {
          const S = schools[c.school];
          const toC = Math.atan2(S.y - c.y, S.x - c.x);
          const dist = Math.hypot(S.x - c.x, S.y - c.y);
          const align = Math.atan2(S.hy, S.hx);
          want = c.target = align + angleTo(align, toC) * clamp(dist / 160, 0, 0.8);
          if (inX || inY) want = Math.atan2(inY || (h / 2 - c.y) / h, inX || (w / 2 - c.x) / w);
          // Personal space.
          for (const o of this.creatures) {
            if (o === c || o.school !== c.school) continue;
            const dx = c.x - o.x, dy = c.y - o.y;
            if (Math.abs(dx) < c.L * 0.7 && Math.abs(dy) < c.L * 0.45) { c.x += dx * dt * 1.5; c.y += dy * dt * 1.5; }
          }
        }
        // Shy creatures turn away from the pointer; bait fish bolt.
        let boost = 1;
        if (pointer.on && m.shy > 0) {
          const dx = c.x - pointer.x, dy = c.y - pointer.y;
          const d = Math.hypot(dx, dy);
          const R = 90 + 60 * m.shy;
          if (d < R) {
            const away = Math.atan2(dy, dx);
            want = c.heading + angleTo(c.heading, away) * 0.9;
            c.flee = Math.max(c.flee, (1 - d / R) * m.shy);
          }
        }
        c.flee = Math.max(0, c.flee - dt * 0.8);
        boost += c.flee * 2.2;
        const turn = m.turn * (1 + c.flee * 3);
        c.heading += clamp(angleTo(c.heading, want), -turn * dt, turn * dt);
        const v = c.speed * boost;
        c.x += Math.cos(c.heading) * v * dt;
        c.y += Math.sin(c.heading) * v * dt;
        // Tail beat speeds up with speed; jellies pulse at their own calm pace.
        c.phase += dt * (c.sp.radial ? 1.1 : 1.6 + (v / Math.max(30, c.L)) * 3);
        if (c.sp.radial) c.spin += dt * (surface ? 0.04 : 0.02);
        // Floating flowers get nudged along by the pointer.
        if (surface && pointer.on) {
          const dx = c.x - pointer.x, dy = c.y - pointer.y, d = Math.hypot(dx, dy);
          if (d < c.L * 0.6 + 30) { c.x += (dx / (d || 1)) * 30 * dt; c.y += (dy / (d || 1)) * 30 * dt; if (Math.random() < dt * 2) this.ripple(c.x, c.y, 0.5); }
        }
        if (c.sp.radial) { c.nodes[0] = c.x; c.nodes[1] = c.y; } else this.trail(c);
      }
      this.weather(dt);
      for (const rp of this.ripples) rp.age += dt;
      this.ripples = this.ripples.filter((rp) => rp.age < rp.life);
      for (const p of this.nudges) { p.age += dt; p.now = 16 * Math.exp(-p.age * 1.5) * Math.sin(p.age * 6); }
      this.nudges = this.nudges.filter((p) => p.age < 3.5);
    }

    ripple(x, y, strength) {
      // Never so many that they cost much: the oldest makes room, so a tap always shows.
      if (this.ripples.length >= 24) this.ripples.shift();
      strength = strength || 1;
      // On ice a tap leaves cracks that take a while to heal, rather than a ring that spreads.
      const winter = this.season === "winter";
      this.ripples.push({ x, y, speed: 32, wave: 18 + 9 * strength, age: 0, life: winter ? 6 : 2.4 + 2.6 * strength, strength, seed: Math.random() * 10 });
    }

    // Seasonal weather: snow in winter, and in spring a shower of rain every so often, like Koi Valley.
    weather(dt) {
      const { w, h } = this;
      if (this.season === "winter") {
        const want = Math.round(clamp(w * h / 9000, 30, 140));
        while (this.flakes.length < want) this.flakes.push({ x: Math.random() * w, y: Math.random() * h, vx: this.rand(-6, 6), vy: this.rand(10, 22), big: Math.random() < 0.3, ph: Math.random() * TAU });
        for (const f of this.flakes) {
          f.ph += dt;
          f.x += (f.vx + 8 * Math.sin(f.ph * 0.7)) * dt;
          f.y += f.vy * dt;
          if (f.y > h + 10) { f.y = -10; f.x = Math.random() * w; }
          if (f.x < -10) f.x = w + 10; else if (f.x > w + 10) f.x = -10;
        }
      } else this.flakes.length = 0;
      if (this.season === "spring") {
        this.rainT += dt;
        const c = this.rainT % 60;
        if (c > 40 && c < 52 && Math.random() < dt * 9) this.ripple(Math.random() * w, Math.random() * h, 0.45);
      }
    }

    // What sits under a point, nearest the surface first.
    pick(x, y) {
      let best = null, bd = Infinity;
      for (const c of this.creatures) {
        if (c.kind === "sardine") continue;
        if (c.sp.surface && (this.season === "winter" || (c.sp.season && c.sp.season !== this.season))) continue;
        const n = c.nodes;
        const span = c.sp.radial ? 0 : NODES - 1;
        for (let i = 0; i <= span; i += 2) {
          const d = Math.hypot(n[i * 2] - x, n[i * 2 + 1] - y) / (c.L * 0.5);
          const score = d + c.depth * 0.3;
          if (d < 0.6 && score < bd) { bd = score; best = c; }
        }
      }
      return best;
    }

    tap(x, y) {
      // Leaves over the water take the tap themselves: they swing, and settle again.
      const [, , bank, over] = this.renderer.leaves || [];
      if (over && (over.covers(x, y) || bank.covers(x, y))) {
        if (this.nudges.length < 4) this.nudges.push({ x, y, age: 0, now: 0 });
        return null;
      }
      this.ripple(x, y, 1);
      const c = this.pick(x, y);
      // Everything nearby flinches a little.
      for (const o of this.creatures) {
        const d = Math.hypot(o.x - x, o.y - y);
        if (d < 160 && o.move.shy > 0) o.flee = Math.max(o.flee, o.move.shy * (1 - d / 160));
      }
      return c;
    }

    render() {
      this.renderer.night = this.night;
      this.renderer.season = this.season;
      this.renderer.warm = this.warm;
      this.renderer.warmCol = this.warmCol;
      this.renderer.warmTop = this.warmTop || this.warmCol;
      this.renderer.frame(this.creatures, this.t, this.ripples, this.flakes, this.nudges);
    }
  }

  // Seasons follow the visitor's date the same way Koi Valley does (southern-hemisphere time zones are flipped).
  function seasonFromDate(d) {
    let m = d.getMonth();
    try { if (/^(Australia|Pacific\/Auckland|America\/(Argentina|Santiago|Sao_Paulo|Montevideo)|Africa\/Johannesburg)/.test(Intl.DateTimeFormat().resolvedOptions().timeZone)) m = (m + 6) % 12; } catch (e) {}
    return ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][m];
  }

  // The light follows Koi Valley's sky: the same keyframes, so dawn and dusk turn the water pink and orange
  // at the same hours the island's sky does.
  // Island sky colours: [hour, top of the sky, two middle bands, horizon]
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
  // Island light: [hour, light]
  const LIGHT = [[0, 0.4], [5.0, 0.42], [6.0, 0.55], [7.0, 0.82], [9.5, 0.98], [13, 1.08], [16.5, 1.0], [18.2, 0.8], [19.2, 0.52], [20.3, 0.44], [24, 0.4]];
  function keyAt(T, h) {
    let i = 0;
    while (i < T.length - 2 && h >= T[i + 1][0]) i++;
    const a = T[i], b = T[i + 1];
    return [a, b, smooth(0, 1, (h - a[0]) / (b[0] - a[0]))];
  }
  function skyAt(h) {
    const [la, lb, lt] = keyAt(LIGHT, h), [a, b, t] = keyAt(SKY, h);
    const light = mix(la[1], lb[1], lt);
    // Warmth: how far the horizon colour leans red over blue, strongest around sunrise and sunset.
    const col = mixc(a[4], b[4], t), top = mixc(a[1], b[1], t);
    const warm = clamp((col[0] - col[2]) / 50, 0, 1) * clamp((1.02 - light) / 0.22, 0, 1);
    return { night: clamp((0.98 - light) / 0.54, 0, 1), warm, col, top };
  }
  // Same names as Koi Valley's clock.
  function phaseOf(h) {
    if (h < 5) return "Deep night"; if (h < 6.3) return "Before dawn"; if (h < 8) return "Sunrise";
    if (h < 11.5) return "Morning"; if (h < 14.5) return "Midday"; if (h < 17.3) return "Afternoon";
    if (h < 18.9) return "Golden hour"; if (h < 20.2) return "Dusk"; return "Night";
  }

  function boot() {
    const canvas = document.getElementById("aquarium");
    if (!canvas) return;
    const tank = new Tank(canvas);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const caption = document.getElementById("aq-caption");
    const timeEl = document.getElementById("aq-time");
    const phaseEl = document.getElementById("aq-phase");
    const slider = document.getElementById("aq-hour");
    // The day works like Koi Valley's: it follows the clock until someone scrubs, and 50 seconds after the
    // last scrub it time-lapses forward to the real time and follows the clock again. Koi Valley passes its
    // season, and its hour when someone was scrubbing the day there, so The Pond opens looking the same.
    const params = new URLSearchParams(location.search);
    const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };
    const hourParam = parseFloat(params.get("hour"));
    let live = !(hourParam >= 0 && hourParam < 24);
    let hourNow = live ? nowHour() : hourParam;
    let lastScrub = performance.now(), tween = null;
    const SEASONS = ["spring", "summer", "autumn", "winter"];
    tank.season = SEASONS.includes(params.get("season")) ? params.get("season") : seasonFromDate(new Date());
    const seasonChips = [...document.querySelectorAll("[data-season]")];
    function syncSeason() {
      for (const b of seasonChips) b.setAttribute("aria-pressed", b.dataset.season === tank.season ? "true" : "false");
      document.documentElement.dataset.season = tank.season;
      if (seasonNow) seasonNow.textContent = tank.season[0].toUpperCase() + tank.season.slice(1);
    }
    // On phones the panel folds into a pill showing the time and season, like Koi Valley's clock.
    const panel = document.querySelector(".aq-panel"), toggle = document.getElementById("aq-toggle"), seasonNow = document.getElementById("aq-season");
    if (panel && toggle) toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (innerWidth > 600) return;
      const open = !panel.classList.contains("open");
      panel.classList.toggle("open", open); toggle.setAttribute("aria-expanded", String(open));
    });
    syncSeason();
    for (const b of seasonChips) b.addEventListener("click", (e) => {
      e.stopPropagation();
      tank.season = b.dataset.season;
      tank.ripples.length = 0;
      syncSeason();
    });
    const sky = () => skyAt(hourNow);
    tank.night = sky().night;
    tank.warm = sky().warm; tank.warmCol = sky().col; tank.warmTop = sky().top;
    // The panel reads like Koi Valley's clock: the time, then what the light is doing.
    function setHour(h, fromSlider) {
      hourNow = ((h % 24) + 24) % 24;
      const hh = Math.floor(hourNow), mm = Math.floor((hourNow - hh) * 60);
      if (timeEl) timeEl.textContent = String(hh).padStart(2, "0") + ":" + String(mm).padStart(2, "0");
      if (phaseEl) phaseEl.textContent = phaseOf(hourNow);
      if (slider && !fromSlider) slider.value = hourNow.toFixed(2);
      document.documentElement.dataset.night = sky().night > 0.5 ? "1" : "0";
    }
    setHour(hourNow);
    function scrubTo(h) {
      live = false; tween = null; lastScrub = performance.now();
      setHour(h);
      // Follow the slider straight away rather than easing, so scrubbing feels direct.
      const sk = sky();
      tank.night = sk.night; tank.warm = sk.warm; tank.warmCol = sk.col; tank.warmTop = sk.top;
    }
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
        if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); scrubTo(hourNow + step); }
        else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); scrubTo(hourNow - step); }
      });
    }
    let clockTick = 0;
    function stepClock(now, dt) {
      if (tween) {
        const p = clamp((now - tween.t0) / tween.dur, 0, 1), e = p < 0.5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2;
        setHour(tween.from + tween.d * e);
        if (p >= 1) { tween = null; live = true; }
      } else if (live && (clockTick += dt) > 20) { clockTick = 0; setHour(nowHour()); }
      else if (!live && now - lastScrub > 50000) {
        const ahead = (((nowHour() - hourNow) % 24) + 24) % 24;
        tween = { from: hourNow, d: ahead, t0: now, dur: reduced.matches ? 1 : clamp(ahead * 450, 2500, 9000) };
      }
    }

    let captionTimer = 0;
    function showCaption(c, x, y) {
      if (!caption || !c) return;
      caption.textContent = NAMES[c.kind];
      caption.style.left = x + "px";
      caption.style.top = y + "px";
      caption.classList.add("on");
      clearTimeout(captionTimer);
      captionTimer = setTimeout(() => caption.classList.remove("on"), 1800);
    }

    const pos = (e) => {
      const r = canvas.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    window.addEventListener("pointermove", (e) => {
      const [x, y] = pos(e);
      tank.pointer.x = x; tank.pointer.y = y; tank.pointer.on = e.pointerType === "mouse" || e.buttons > 0;
    }, { passive: true });
    window.addEventListener("pointerdown", (e) => {
      if (e.target.closest && e.target.closest("a, button")) return;
      const [x, y] = pos(e);
      tank.pointer.x = x; tank.pointer.y = y; tank.pointer.on = true;
      showCaption(tank.tap(x, y), x, y);
    });
    window.addEventListener("pointerup", (e) => { if (e.pointerType !== "mouse") tank.pointer.on = false; });
    document.documentElement.addEventListener("pointerleave", () => { tank.pointer.on = false; });
    new ResizeObserver(() => tank.resize()).observe(canvas);

    // Draw up to 60 frames a second: every frame on a 60 or 90 Hz screen, every other one at 120 Hz.
    // A device that can't keep that up drops back to 30, which is even and still smooth for slow
    // swimmers, rather than stuttering somewhere between; it tries 60 again later if it has room.
    let last = performance.now(), acc = 0, raf = 0;
    const FAST = 1 / 95, SLOW = 1 / 31;
    let gap = FAST, cost = 0, gapAvg = 1 / 60, lastDrawn = 0, slowSince = 0, drops = 0;
    function loop(now) {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      acc += dt;
      if (acc < gap) return;
      const step = acc * (reduced.matches ? 0.35 : 1);
      acc = 0;
      if (global.__fpsDrew) global.__fpsDrew(); // tells the hidden FPS meter (/fps.js) this frame is drawn
      const t0 = performance.now();
      if (lastDrawn && now - lastDrawn < 100) gapAvg += ((now - lastDrawn) / 1000 - gapAvg) * 0.05;
      lastDrawn = now;
      stepClock(now, dt);
      const sk = sky();
      tank.night += clamp(sk.night - tank.night, -step * 0.8, step * 0.8);
      tank.warm += clamp(sk.warm - tank.warm, -step * 0.8, step * 0.8);
      tank.warmCol = sk.col; tank.warmTop = sk.top;
      tank.step(step);
      tank.render();
      cost += (performance.now() - t0 - cost) * 0.05;
      if (gap === FAST && (cost > 11 || gapAvg > 1 / 42)) { gap = SLOW; slowSince = now; drops++; }
      else if (gap === SLOW && drops < 4 && now - slowSince > 15000 && cost < 5) { gap = FAST; gapAvg = 1 / 60; }
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else { last = performance.now(); raf = requestAnimationFrame(loop); }
    });
    // Let the mono font arrive before the first glyphs are drawn.
    const start = () => {
      // The glyph sheet was drawn at load; draw it again now the mono font is here.
      const gpu = tank.renderer.gpu;
      if (gpu) gpu.resize(tank.renderer);
      tank.step(0.01); tank.render(); raf = requestAnimationFrame(loop);
    };
    if (document.fonts && document.fonts.load) document.fonts.load('600 14px "IBM Plex Mono"').then(start, start);
    else start();
    global.__tank = tank;
  }

  global.Aquarium = { SPECIES, makeCreature, layStraight, Renderer, Tank, NODES, TAU };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})(window);
