import { useEffect, useState } from "react";
import { PansyPose } from "@/components/brand/PansyPose";
import { CHEER_EVENT } from "@/lib/mascot/engine";

/** Pansy pops up from the bottom of the screen to celebrate a goal, then leaves. The page itself says what was achieved. */
export function PansyCheer() {
  const [run, setRun] = useState(0);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      setRun((n) => n + 1);
      clearTimeout(timer);
      timer = setTimeout(() => setRun(0), 3600);
    };
    window.addEventListener(CHEER_EVENT, show);
    return () => {
      clearTimeout(timer);
      window.removeEventListener(CHEER_EVENT, show);
    };
  }, []);
  if (!run) return null;
  return (
    <div key={run} aria-hidden="true" className="pointer-events-none fixed inset-x-0 bottom-0 z-[80] flex justify-center">
      <div className="pansy-popup">
        <PansyPose pose="celebrating" width={210} decorative priority mood="cheer" />
      </div>
    </div>
  );
}
