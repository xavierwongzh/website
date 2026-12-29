import Script from "next/script";
import FpsMeter from "@/components/FpsMeter";
import SideFrame from "@/components/SideFrame";

// The wood is a self-contained canvas program (public/swing/swing.js);
// React only renders the frame around it.
export default function Swing() {
  return (
    <>
      <canvas id="swing" aria-label="A rope swing hanging from a big tree beside a lake, drawn as a screen of small coloured dots" role="img" />
      <SideFrame title="The Swing" line="By the water" hint="Push the swing, or tap the water." snowy />
      <div id="sw-caption" aria-live="polite" />
      <Script src="/swing/swing.js" strategy="afterInteractive" />
      <FpsMeter />
    </>
  );
}
