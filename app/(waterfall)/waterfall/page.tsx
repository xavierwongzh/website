import Script from "next/script";
import FpsMeter from "@/components/FpsMeter";

// The falls are a self-contained WebGL program (public/waterfall/waterfall.js);
// React only renders the frame around it.
export default function Waterfall() {
  return (
    <>
      <canvas id="falls" aria-label="A waterfall made of points of light between two flowering cliffs. The water parts around your hand. Koi try to swim up it, and one that reaches the top becomes a dragon." role="img" />
      <header className="wf-head">
        <h1>The Waterfall</h1>
        <p>Where dragons begin</p>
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
          <label htmlFor="wf-hour">Scrub the day</label>
          <input id="wf-hour" type="range" min="0" max="23.99" step="0.05" defaultValue="12" />
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="wf-back" href="/">&larr; Back to Koi Valley</a>
        </div>
      </nav>
      <Script src="/waterfall/waterfall.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
