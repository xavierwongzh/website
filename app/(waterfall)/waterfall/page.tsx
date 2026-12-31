import Script from "next/script";
import FpsMeter from "@/components/FpsMeter";

const SEASONS = ["spring", "summer", "autumn", "winter"];

// The falls are a self-contained WebGL program (public/waterfall/waterfall.js);
// React only renders the frame around it.
export default function Waterfall() {
  return (
    <>
      <canvas id="falls" aria-label="A waterfall made of points of light between two cliffs that change with the season. The water parts around your hand. Koi swim in the pool and try to climb it. In winter it is frozen, and a tap breaks the ice or drops an icicle." role="img" />
      <header className="wf-head">
        <h1>The Waterfall</h1>
        <p>Falling into tranquility</p>
      </header>
      <nav className="wf-panel" aria-label="The Waterfall controls">
        {/* Koi Valley has its own root layout, so these are full page loads on purpose. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="wf-back" href="/">&larr; Back to Koi Valley</a>
        <button className="wf-pill" id="wf-toggle" type="button" aria-expanded="false" aria-controls="wf-more">
          <span className="time">--:--</span>
          <span className="phase">Night</span>
          <span className="close">Hide the clock</span>
          <span className="chev" aria-hidden="true" />
        </button>
        <div className="wf-more" id="wf-more">
          <div className="now">
            <span className="time">--:--</span>
            <span className="phase">Night</span>
          </div>
          <label className="label" htmlFor="wf-hour">Scrub the day</label>
          <input id="wf-hour" type="range" min="0" max="23.99" step="0.05" defaultValue="12" />
          <span className="label">Season</span>
          <div className="seasons" role="group" aria-label="Season">
            {SEASONS.map((s) => (
              <button key={s} type="button" data-season={s} aria-pressed="false">{s[0].toUpperCase() + s.slice(1)}</button>
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="wf-back" href="/">&larr; Back to Koi Valley</a>
        </div>
      </nav>
      <Script src="/waterfall/waterfall.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
