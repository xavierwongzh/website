import Script from "next/script";
import FpsMeter from "@/components/FpsMeter";
import SideFrame from "@/components/SideFrame";

// The tank is a self-contained canvas program (public/aquarium/aquarium.js);
// React only renders the frame around it.
export default function Pond() {
  return (
    <>
      <canvas id="aquarium" aria-label="An ASCII pond with sharks, rays, dolphins, a turtle, jellyfish and lotus pads" role="img" />
      <SideFrame title="The Pond" line="Sea creatures in ASCII" hint="Tap the water, or tap a creature to see its name." snowy />
      <div id="aq-caption" aria-live="polite" />
      <Script src="/aquarium/aquarium.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
