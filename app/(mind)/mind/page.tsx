import Script from "next/script";
import FpsMeter from "@/components/FpsMeter";

// The tree is a self-contained WebGL program (public/mind/mind.js);
// React only renders the frame around it.
export default function Mind() {
  return (
    <>
      <canvas id="mind" aria-label="A massive tree grown like a neuron, glowing in every colour on black, with a small person at the bottom left looking up at it" role="img" />
      <header className="mi-head">
        <h1>The Mind</h1>
        <p>Tree of Wonders</p>
      </header>
      <nav className="mi-panel" aria-label="The Mind controls">
        {/* Koi Valley has its own root layout, so these are full page loads on purpose. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="mi-back" href="/">&larr; Back to Koi Valley</a>
        <button className="mi-pill" id="mi-toggle" type="button" aria-expanded="false" aria-controls="mi-more">
          <span className="time">--:--</span>
          <span className="phase">Night</span>
          <span className="close">Hide the clock</span>
          <span className="chev" aria-hidden="true" />
        </button>
        <div className="mi-more" id="mi-more">
          <div className="now">
            <span className="time">--:--</span>
            <span className="phase">Night</span>
          </div>
          <label htmlFor="mi-hour">Scrub the day</label>
          <input id="mi-hour" type="range" min="0" max="23.99" step="0.05" defaultValue="12" />
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="mi-back" href="/">&larr; Back to Koi Valley</a>
        </div>
      </nav>
      <Script src="/mind/mind.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
