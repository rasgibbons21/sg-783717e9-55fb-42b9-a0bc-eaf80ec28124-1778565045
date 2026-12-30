import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { PANSY_POSES, PANSY_WAVE_INTRO, type PansyPoseName } from "@/config/pansyPoses";
import { blinkRhythm } from "@/lib/pansyRhythm";

/**
 * idle: breathes and blinks on her own. talking: bobs along while she answers. cheer: hops now and then.
 * Tapping or hovering her makes her hop; the waving pose replays her wave.
 */
export type PansyMood = "idle" | "talking" | "cheer";

/** Transparent WebM plays in Chrome, Edge, Firefox and the Android apps; Safari can't show its transparency, so it keeps the still. */
function canPlayIntro() {
  if (typeof window === "undefined" || typeof document === "undefined") return false;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return false;
  const ua = navigator.userAgent;
  const safari = /Safari\//.test(ua) && !/(Chrome|Chromium|CriOS|Android|Edg|Firefox|FxiOS)\//.test(ua);
  if (safari || /iPhone|iPad|iPod/.test(ua)) return false;
  return document.createElement("video").canPlayType('video/webm; codecs="vp9"') !== "";
}

/** Pansy in one of her poses, alive: she breathes, blinks, and reacts when tapped. Width sets the size. */
export function PansyPose({
  pose,
  width = 160,
  className = "",
  priority = false,
  decorative = false,
  mood = "idle",
  still = false,
  intro = true,
}: {
  pose: PansyPoseName;
  width?: number;
  className?: string;
  priority?: boolean;
  decorative?: boolean;
  mood?: PansyMood;
  /** No movement at all. */
  still?: boolean;
  /** Let the waving pose play her wave the first time she comes into view. */
  intro?: boolean;
}) {
  const p = PANSY_POSES[pose];
  const id = useId();
  const { period, delay } = blinkRhythm(id);
  const [hop, setHop] = useState(false);
  const [clip, setClip] = useState<"off" | "loading" | "playing">("off");
  const ref = useRef<HTMLSpanElement>(null);
  const hasIntro = p.art === "wave" && !still;

  useEffect(() => {
    if (!hasIntro || !intro || !canPlayIntro() || !ref.current || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setClip("loading");
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(ref.current);
    return () => io.disconnect();
  }, [hasIntro, intro]);

  function react() {
    if (still) return;
    if (hasIntro && clip === "off" && canPlayIntro()) {
      setClip("loading");
      return;
    }
    setHop(true);
    window.setTimeout(() => setHop(false), 750);
  }

  const classes = ["pansy-mascot", `pansy-${mood}`, hop && "pansy-hop", still && "pansy-still", clip === "playing" && "pansy-intro", className]
    .filter(Boolean)
    .join(" ");

  return (
    <span
      ref={ref}
      className={classes}
      style={{
        width,
        aspectRatio: `${p.width} / ${p.height}`,
        ["--blink-period" as string]: `${period.toFixed(2)}s`,
        ["--blink-delay" as string]: `${delay.toFixed(2)}s`,
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && react()}
      onClick={react}
    >
      <span className="pansy-body">
        <Image
          src={p.src}
          alt={decorative ? "" : p.alt}
          fill
          priority={priority}
          loading={priority ? undefined : "eager"}
          sizes={`${Math.ceil(width)}px`}
          className="pansy-layer pansy-base"
          draggable={false}
        />
        {!still && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.blinkHalf} alt="" aria-hidden className="pansy-layer pansy-lid pansy-lid-half" draggable={false} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.blink} alt="" aria-hidden className="pansy-layer pansy-lid pansy-lid-closed" draggable={false} />
          </>
        )}
        {clip !== "off" && (
          <video
            src={PANSY_WAVE_INTRO}
            muted
            playsInline
            autoPlay
            preload="auto"
            aria-hidden
            className="pansy-layer pansy-video"
            onPlaying={() => setClip("playing")}
            onEnded={() => setClip("off")}
            onError={() => setClip("off")}
          />
        )}
      </span>
    </span>
  );
}

/** Pansy's round portrait: her face framed from the pose, still blinking. */
export function PansyFace({ pose = "welcome", size = 56, mood = "idle" }: { pose?: PansyPoseName; size?: number; mood?: PansyMood }) {
  const p = PANSY_POSES[pose];
  const [[lx, ly], [rx, ry]] = p.eyes;
  const eyeGap = Math.hypot((rx - lx) * p.width, (ry - ly) * p.height);
  const radius = eyeGap * 1.55;
  const scale = size / (2 * radius);
  const w = p.width * scale;
  const cx = ((lx + rx) / 2) * p.width * scale;
  const cy = (((ly + ry) / 2) * p.height + eyeGap * 0.38) * scale;
  return (
    <span className="pointer-events-none absolute" style={{ left: size / 2 - cx, top: size / 2 - cy }}>
      <PansyPose pose={pose} width={w} decorative mood={mood} intro={false} className="pansy-in-avatar" />
    </span>
  );
}
