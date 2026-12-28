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
      <nav className="mi-low" aria-label="The Mind controls">
        {/* Koi Valley has its own root layout, so these are full page loads on purpose. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="mi-back" href="/">&larr; Back to Koi Valley</a>
        {/* The row folds the panel into a pill, like Koi Valley's clock on phones. */}
        <div className="mi-panel">
          <button className="row" id="mi-toggle" type="button" aria-expanded="false" aria-controls="mi-more">
            <span className="time" id="mi-time">--:--</span>
            <span className="phase" id="mi-phase">Night</span>
            <span className="chev" aria-hidden="true" />
          </button>
          <div className="more" id="mi-more">
            <label className="label" htmlFor="mi-hour">Scrub the day</label>
            <input id="mi-hour" type="range" min="0" max="23.99" step="0.05" defaultValue="12" />
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a className="mi-back" href="/">&larr; Back to Koi Valley</a>
          </div>
        </div>
      </nav>
      <Script src="/mind/mind.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
