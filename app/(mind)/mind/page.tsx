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
        <p>Quiet outside. Riot inside.</p>
      </header>
      {/* Koi Valley has its own root layout, so this is a full page load on purpose. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a className="mi-back" href="/">&larr; Back to Koi Valley</a>
      <Script src="/mind/mind.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
