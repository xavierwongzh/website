import Script from "next/script";

// A hidden FPS meter for checking the scenes' performance (public/fps.js).
// Visitors never get it: this tiny loader only fetches fps.js after ?fps=1 is opened once
// (remembered on that browser until ?fps=0, or the meter's x) or Shift+F is pressed.
const LOADER = `(function () {
  var key = "fps-meter", q = new URLSearchParams(location.search).get("fps");
  try {
    if (q === "0" || q === "off") localStorage.removeItem(key);
    else if (q !== null) localStorage.setItem(key, "1");
  } catch (e) {}
  function wanted() { try { return localStorage.getItem(key) === "1"; } catch (e) { return q !== null && q !== "0" && q !== "off"; } }
  function load() {
    if (window.__fpsMeter) { window.__fpsMeter.show(); return; }
    var s = document.createElement("script"); s.src = "/fps.js"; s.async = true; document.head.appendChild(s);
  }
  if (wanted()) load();
  addEventListener("keydown", function (e) {
    if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey || (e.key !== "F" && e.key !== "f")) return;
    var t = e.target, tag = t && t.tagName;
    if (tag === "TEXTAREA" || (tag === "INPUT" && t.type !== "range") || (t && t.isContentEditable)) return;
    if (window.__fpsMeter && window.__fpsMeter.shown) { window.__fpsMeter.hide(true); return; }
    try { localStorage.setItem(key, "1"); } catch (err) {}
    load();
  });
})();`;

export default function FpsMeter() {
  return (
    <Script id="fps-meter-loader" strategy="afterInteractive">
      {LOADER}
    </Script>
  );
}
