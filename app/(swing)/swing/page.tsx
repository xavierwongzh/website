import Script from "next/script";

// The wood is a self-contained canvas program (public/swing/swing.js);
// React only renders the frame around it.
export default function Swing() {
  return (
    <>
      <canvas id="swing" aria-label="A rope swing hanging from a big tree beside a lake, drawn as a screen of small coloured dots" role="img" />
      <header className="sw-head">
        <h1>The Swing</h1>
        <p>By the water</p>
        <p className="tagline">Push the swing, or tap the water.</p>
      </header>
      <nav className="sw-panel" aria-label="Swing controls">
        {/* On phones the row folds the panel into a pill, like Koi Valley's clock; on desktop it is just the heading. */}
        <button className="row" id="sw-toggle" type="button" aria-expanded="false" aria-controls="sw-more">
          <span className="time" id="sw-time">--:--</span>
          <span className="season-now" id="sw-season" />
          <span className="phase" id="sw-phase">Night</span>
          <span className="chev" aria-hidden="true" />
        </button>
        <div className="more" id="sw-more">
          <label className="label" htmlFor="sw-hour">Scrub the day</label>
          <input id="sw-hour" type="range" min="0" max="23.99" step="0.05" defaultValue="12" />
          <span className="label">Season</span>
          <div className="btns" role="group" aria-label="Season">
            <button className="chip" type="button" data-season="spring" aria-pressed="false">Spring</button>
            <button className="chip" type="button" data-season="summer" aria-pressed="false">Summer</button>
            <button className="chip" type="button" data-season="autumn" aria-pressed="false">Autumn</button>
            <button className="chip" type="button" data-season="winter" aria-pressed="false">Winter</button>
          </div>
          {/* Koi Valley has its own root layout, so this is a full page load on purpose. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="chip back" href="/">&larr; Back to Koi Valley</a>
        </div>
      </nav>
      <div id="sw-caption" aria-live="polite" />
      <div className="sw-status" id="sw-status" aria-hidden="true" />
      <Script src="/swing/swing.js" strategy="afterInteractive" />
    </>
  );
}
