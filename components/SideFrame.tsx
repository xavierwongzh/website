import "./side-frame.css";

type Props = {
  /** what the page is called, such as "The Pond" */
  title: string;
  /** the small line under the title */
  line: string;
  /** a word on what to try, beside the line on wide screens */
  hint: string;
  /** the corner is white with snow or ice on winter days, so the words turn dark there */
  snowy?: boolean;
};

const SEASONS = ["spring", "summer", "autumn", "winter"];

// The words and the clock around The Pond, The Forest and The Swing, laid out like The Mind's: the title
// sits at the bottom left, the way back and the clock at the bottom right. Each page's own script runs the clock.
export default function SideFrame({ title, line, hint, snowy }: Props) {
  return (
    <>
      <header className={snowy ? "sf-head snowy" : "sf-head"}>
        <h1>{title}</h1>
        <div className="under">
          <p>{line}</p>
          <p className="hint">{hint}</p>
        </div>
      </header>
      <nav className="sf-panel" aria-label={`${title} controls`}>
        {/* Koi Valley has its own root layout, so these are full page loads on purpose. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className="sf-back" href="/">&larr; Back to Koi Valley</a>
        <button className="sf-pill" id="sf-toggle" type="button" aria-expanded="false" aria-controls="sf-more">
          <span className="time">--:--</span>
          <span className="phase">Day</span>
          <span className="close">Hide the clock</span>
          <span className="chev" aria-hidden="true" />
        </button>
        <div className="sf-more" id="sf-more">
          <div className="now">
            <span className="time">--:--</span>
            <span className="phase">Day</span>
          </div>
          <label className="label" htmlFor="sf-hour">Scrub the day</label>
          <input id="sf-hour" type="range" min="0" max="23.99" step="0.05" defaultValue="12" />
          <span className="label">Season</span>
          <div className="seasons" role="group" aria-label="Season">
            {SEASONS.map((s) => (
              <button key={s} type="button" data-season={s} aria-pressed="false">{s[0].toUpperCase() + s.slice(1)}</button>
            ))}
          </div>
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className="sf-back" href="/">&larr; Back to Koi Valley</a>
        </div>
      </nav>
    </>
  );
}
