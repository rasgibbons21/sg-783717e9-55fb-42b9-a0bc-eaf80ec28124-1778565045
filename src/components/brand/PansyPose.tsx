import { useEffect, useRef } from "react";
import { PANSY_FIGURES, PANSY_POSES, type PansyPoseName } from "@/config/pansyPoses";
import { animatePansy } from "@/lib/mascot/engine";
import { BOX_RATIO, placeFace, placeFigure, type Placement } from "@/lib/mascot/layout";

const pct = (n: number) => `${+(n * 100).toFixed(3)}%`;

/** Her still picture, with a canvas on top that takes over once she can move. */
function Figure({ pose, place, round, alt, priority }: { pose: PansyPoseName; place: Placement; round?: boolean; alt: string; priority?: boolean }) {
  const { figure } = PANSY_POSES[pose];
  const f = PANSY_FIGURES[figure];
  const img = useRef<HTMLImageElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const box = img.current?.parentElement;
    if (!box || !img.current || !canvas.current) return;
    return animatePansy({ box, img: img.current, canvas: canvas.current, figure, round, cheer: pose === "celebrating" });
  }, [figure, pose, round]);
  // The box is 100 units wide here, so these come out as percentages at any size.
  const height = round ? 100 : 100 * BOX_RATIO;
  return (
    <>
      {/* Already a small WebP, and the animation reads the same file. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={img}
        src={f.src}
        alt={alt}
        width={f.width}
        height={f.height}
        {...(priority ? { fetchpriority: "high" } : {})}
        draggable={false}
        style={{ position: "absolute", maxWidth: "none", left: pct(place.x / 100), top: pct(place.y / height), width: pct((f.width * place.scale) / 100), height: "auto" }}
      />
      <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute" style={{ opacity: 0, maxWidth: "none", width: 0, height: 0 }} />
    </>
  );
}

/** Pansy, head to toe. She breathes, blinks, watches a finger or mouse, and cheers. Width sets the size. */
export function PansyPose({
  pose,
  width = 160,
  className = "",
  priority = false,
  decorative = false,
}: {
  pose: PansyPoseName;
  width?: number;
  className?: string;
  priority?: boolean;
  decorative?: boolean;
}) {
  const p = PANSY_POSES[pose];
  return (
    <span className={`pansy-box ${className}`} style={{ width, aspectRatio: `1 / ${BOX_RATIO}` }}>
      <Figure key={p.figure} pose={pose} place={placeFigure(p.figure, 100)} alt={decorative ? "" : p.alt} priority={priority} />
    </span>
  );
}

/** Pansy's round portrait: her face, still watching and blinking. */
export function PansyFace({ size = 56, className = "", pose = "welcome" }: { size?: number; className?: string; pose?: PansyPoseName }) {
  const p = PANSY_POSES[pose];
  return (
    <span className={`relative block shrink-0 overflow-hidden rounded-full border-2 border-white bg-[var(--tile-lavender)] shadow-sm ${className}`} style={{ width: size, height: size }}>
      <span className="absolute inset-0">
        <Figure key={p.figure} pose={pose} place={placeFace(p.figure, 100)} round alt="Pansy" />
      </span>
    </span>
  );
}
