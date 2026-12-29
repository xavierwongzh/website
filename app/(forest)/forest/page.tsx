import Script from "next/script";
import FpsMeter from "@/components/FpsMeter";
import SideFrame from "@/components/SideFrame";

// The wood is a self-contained canvas program (public/forest/forest.js);
// React only renders the frame around it.
export default function Forest() {
  return (
    <>
      <canvas id="forest" aria-label="A dark forest beside still water, where animals made of flowers, autumn leaves or light come out one by one and wander between tall trees" role="img" />
      {/* The vignette sits over the canvas as a fixed layer, so the page doesn't repaint it every frame. */}
      <div id="fo-vignette" aria-hidden="true" />
      <SideFrame title="The Forest" line="Spirits of light" hint="Stay a while and the animals come out. Touch something." />
      <div id="fo-caption" aria-live="polite" />
      <Script src="/forest/forest.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
