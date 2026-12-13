/* FPS meter for Koi Valley, The Pond, The Forest and The Swing.
   Hidden from visitors: components/FpsMeter.tsx only loads this file after ?fps=1 (remembered
   in localStorage until ?fps=0) or Shift+F. It reads each page's own animation loop by timing the
   requestAnimationFrame callbacks, so the scenes need no changes, except The Pond, which draws at
   about 30 fps on purpose and calls window.__fpsDrew() when it actually draws.

   Readout:  big number = frames drawn in the last second
             avg / 1% low = over the last 10 s (1% low = the frame rate of the slowest 1% of frames)
             script = ms of page script per drawn frame (avg, and the worst in the last second);
                    useful when fps is pinned at the screen's refresh rate and can't show a gain
             graph = time between frames, one bar per frame (newest on the right), lines at 60 and 30 fps
   Tap the meter to restart the numbers, x to switch it off. */
(function () {
  if (window.__fpsMeter) { window.__fpsMeter.show(); return; }
  const raw = window.requestAnimationFrame.bind(window);
  const now = () => performance.now();

  // Time every animation callback the page asks for. The cost is two clock reads per callback.
  let work = 0, tickT = 0;
  window.requestAnimationFrame = function (cb) {
    return raw(function (t) {
      tickT = t;
      const s = now();
      try { cb(t); } finally { work += now() - s; }
    });
  };
  // The Pond skips most browser frames; it tells us which ones it really drew.
  let hooked = false, drew = false;
  window.__fpsDrew = function () { hooked = true; drew = true; };

  // Ring buffer of frames: when it ended, gap since the previous drawn frame, script ms.
  const N = 2048, at = new Float64Array(N), gap = new Float32Array(N), ms = new Float32Array(N);
  let head = 0, count = 0, lastDraw = 0, pending = 0;
  function reset() { head = 0; count = 0; lastDraw = 0; pending = 0; work = 0; }

  // ---- the readout ----
  const css = `
#fps-meter { position: fixed; z-index: 2147483000; left: calc(14px + env(safe-area-inset-left, 0px));
  bottom: calc(14px + env(safe-area-inset-bottom, 0px)); width: 156px; box-sizing: border-box;
  padding: 8px 10px 8px; display: grid; gap: 3px; cursor: pointer; user-select: none; -webkit-user-select: none;
  font: 500 11px/1.25 var(--mono, "IBM Plex Mono", ui-monospace, Menlo, monospace); font-variant-numeric: tabular-nums;
  color: var(--ink, #efe6d6); background: var(--veil, rgba(18,22,40,.84));
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
  border: 1px solid var(--line, rgba(239,230,214,.16)); border-radius: 12px; box-shadow: 0 4px 14px rgba(0,0,0,.12);
  -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
#fps-meter .top { display: flex; align-items: baseline; gap: 5px; }
#fps-meter .big { font-size: 20px; font-weight: 500; line-height: 1; }
#fps-meter .unit { color: var(--ink-soft, #a9a3b8); letter-spacing: .08em; }
#fps-meter .x { margin-left: auto; font: inherit; font-size: 14px; line-height: 1; color: var(--ink-soft, #a9a3b8);
  background: none; border: 0; padding: 0 0 0 8px; cursor: pointer; }
#fps-meter .row { display: flex; justify-content: space-between; gap: 6px; white-space: nowrap; }
#fps-meter .k { color: var(--ink-soft, #a9a3b8); }
#fps-meter .warn { color: var(--maple, #f08a5d); }
#fps-meter canvas { width: 100%; height: 28px; display: block; margin-top: 2px; }
#fps-meter .res { color: var(--ink-soft, #a9a3b8); font-size: 10px; }
@media (max-width: 640px) { #fps-meter { bottom: calc(62px + env(safe-area-inset-bottom, 0px)); left: calc(10px + env(safe-area-inset-left, 0px)); } }`;
  const style = document.createElement("style");
  style.textContent = css;
  const box = document.createElement("div");
  box.id = "fps-meter";
  box.setAttribute("role", "status");
  box.title = "FPS meter: tap to restart the numbers";
  box.innerHTML =
    '<div class="top"><span class="big" data-f="fps">--</span><span class="unit">FPS</span>' +
    '<button class="x" type="button" aria-label="Turn off the FPS meter">&times;</button></div>' +
    '<div class="row"><span><span class="k">avg</span> <span data-f="avg">--</span></span>' +
    '<span><span class="k">1% low</span> <span data-f="low">--</span></span></div>' +
    '<div class="row"><span class="k">script</span><span><span data-f="work">--</span> ms <span class="k">max</span> <span data-f="max">--</span></span></div>' +
    '<canvas width="272" height="56" aria-hidden="true"></canvas>' +
    '<div class="res" data-f="res"></div>';
  const f = {};
  box.querySelectorAll("[data-f]").forEach((el) => { f[el.dataset.f] = el; });
  const graph = box.querySelector("canvas"), g = graph.getContext("2d");
  box.addEventListener("pointerdown", (e) => e.stopPropagation());
  box.addEventListener("click", (e) => {
    e.stopPropagation();
    if (e.target.closest(".x")) { hide(true); return; }
    reset(); paint(now());
  });

  let shown = false;
  function show() {
    if (shown) return;
    shown = true;
    document.head.appendChild(style);
    document.body.appendChild(box);
    reset();
    raw(tick);
  }
  function hide(forget) {
    shown = false;
    box.remove(); style.remove();
    if (forget) { try { localStorage.removeItem("fps-meter"); } catch { /* private mode */ } }
  }
  window.__fpsMeter = { show, hide, reset, get shown() { return shown; } };

  // One tick per browser frame, after (or before) the page's own callbacks; either way the
  // script time added up since the last tick is one frame's worth.
  let lastPaint = 0;
  function tick(t) {
    if (!shown) return;
    raw(tick);
    pending += work; work = 0;
    const drawnNow = hooked ? drew : true;
    drew = false;
    if (drawnNow) {
      const ft = tickT || t;
      if (lastDraw && ft - lastDraw < 1000) {
        at[head] = ft; gap[head] = ft - lastDraw; ms[head] = pending;
        head = (head + 1) % N; if (count < N) count++;
      }
      lastDraw = ft; pending = 0;
    }
    if (t - lastPaint > 250) paint(t);
  }

  const sorted = new Float32Array(N);
  function paint(t) {
    lastPaint = t;
    // walk back over the last 10 s
    let n1 = 0, w1 = 0, wMax = 0, n10 = 0, span10 = 0;
    for (let k = 0; k < count; k++) {
      const i = (head - 1 - k + N) % N, age = t - at[i];
      if (age > 10000) break;
      sorted[n10++] = gap[i]; span10 += gap[i];
      if (age <= 1000) { n1++; w1 += ms[i]; if (ms[i] > wMax) wMax = ms[i]; }
    }
    if (n10 < 3) { f.fps.textContent = "--"; f.avg.textContent = "--"; f.low.textContent = "--"; f.work.textContent = "--"; f.max.textContent = "--"; }
    else {
      const view = sorted.subarray(0, n10).sort();
      // 1% low: average gap of the slowest 1% of frames (at least one), as a frame rate
      const m = Math.max(1, Math.round(n10 * 0.01));
      let slow = 0; for (let k = n10 - m; k < n10; k++) slow += view[k];
      const avg = (n10 * 1000) / span10, low = (m * 1000) / slow;
      f.fps.textContent = String(n1);
      f.avg.textContent = avg.toFixed(0);
      f.low.textContent = low.toFixed(0);
      f.low.classList.toggle("warn", low < 30);
      f.fps.classList.toggle("warn", n1 < 30);
      f.work.textContent = n1 ? (w1 / n1).toFixed(1) : "--";
      f.max.textContent = wMax.toFixed(0);
      f.max.classList.toggle("warn", wMax > 16.7);
    }
    // the biggest canvas on the page is the scene: its pixel size is the main cost of a frame
    let cv = null;
    document.querySelectorAll("canvas").forEach((c) => { if (c !== graph && (!cv || c.width * c.height > cv.width * cv.height)) cv = c; });
    f.res.textContent = (cv ? cv.width + "×" + cv.height + " px · " : "") + (window.devicePixelRatio || 1).toFixed(2).replace(/\.?0+$/, "") + "x";
    drawGraph(t);
  }

  // time between frames, newest on the right: a soft area with a line on top, slow frames marked
  function drawGraph(t) {
    const W = graph.width / 2, H = graph.height / 2, cs = getComputedStyle(box);
    const ink = cs.getPropertyValue("--ink-soft").trim() || "#a9a3b8";
    const warn = cs.getPropertyValue("--maple").trim() || "#f08a5d";
    g.setTransform(2, 0, 0, 2, 0, 0);
    g.clearRect(0, 0, W, H);
    const yOf = (gp) => 1 + (H - 2) * (1 - Math.min(1, gp / 50)); // 50 ms (20 fps) or slower is the top
    g.fillStyle = ink;
    g.globalAlpha = 0.4;
    g.fillRect(0, Math.round(yOf(1000 / 60)), W, 1);
    g.fillRect(0, Math.round(yOf(1000 / 30)), W, 1);
    const px = [], py = [], slow = [];
    for (let k = 0, x = W; k < count && x >= 0; k++, x -= 1.5) {
      const i = (head - 1 - k + N) % N;
      if (t - at[i] > 6000) break;
      px.push(x); py.push(yOf(gap[i])); slow.push(gap[i] > 1000 / 30 + 2);
    }
    if (px.length < 2) { g.globalAlpha = 1; return; }
    g.beginPath();
    g.moveTo(px[0], H);
    for (let k = 0; k < px.length; k++) g.lineTo(px[k], py[k]);
    g.lineTo(px[px.length - 1], H);
    g.closePath();
    g.globalAlpha = 0.22; g.fill();
    g.beginPath();
    for (let k = 0; k < px.length; k++) k ? g.lineTo(px[k], py[k]) : g.moveTo(px[k], py[k]);
    g.globalAlpha = 0.9; g.strokeStyle = ink; g.lineWidth = 1; g.stroke();
    g.fillStyle = warn; g.globalAlpha = 1;
    for (let k = 0; k < px.length; k++) if (slow[k]) g.fillRect(px[k] - 1, py[k] - 1, 2, 2);
  }

  if (document.body) show();
  else document.addEventListener("DOMContentLoaded", show);
})();
