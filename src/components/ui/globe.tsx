import { useEffect, useRef } from "react";
import createGlobe from "cobe";

// Magic UI Globe, adapted for a static dashboard illustration.
export function Globe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const painting = canvas.getContext("2d");
    const source = document.createElement("canvas");
    const attrs = { preserveDrawingBuffer: true, alpha: true };
    if (!painting || (!source.getContext("webgl2", attrs) && !source.getContext("webgl", attrs))) return;
    source.style.cssText = "position:fixed;visibility:hidden;width:256px;height:256px";
    source.setAttribute("aria-hidden", "true");
    document.body.append(source);

    let capture = false;
    const globe = createGlobe(source, {
      width: 256,
      height: 256,
      devicePixelRatio: 1,
      phi: 2.5,
      theta: 0.22,
      dark: 1,
      diffuse: 0.7,
      mapSamples: 5000,
      mapBrightness: 4,
      mapBaseBrightness: 0,
      baseColor: [0.53, 0.43, 0.85],
      markerColor: [0, 0, 0],
      glowColor: [0.43, 0.65, 0.78],
      markers: [],
      onRender: () => {
        if (!capture) return;
        painting.drawImage(source, 0, 0);
        globe.toggle(false);
      },
    });
    // COBE loads its map texture after the first frame.
    const pause = window.setTimeout(() => { capture = true; }, 750);
    return () => {
      window.clearTimeout(pause);
      globe.destroy();
      source.remove();
    };
  }, []);

  return <canvas ref={canvasRef} className="streak-globe" width={256} height={256} aria-hidden="true" />;
}
