import Image from "next/image";
import { PANSY_POSES, type PansyPoseName } from "@/config/pansyPoses";
import { T } from "@/i18n";

/** Pansy's round portrait, drawn from one of her illustrated poses (head and shoulders). */
export function PansyAvatar({ size = 56, className = "", pose = "welcome" }: { size?: number; className?: string; pose?: PansyPoseName }) {
  const p = PANSY_POSES[pose];
  return (
    <span
      className={`relative block shrink-0 overflow-hidden rounded-full border-2 border-white bg-[var(--tile-lavender)] shadow-sm ${className}`}
      style={{ width: size, height: size }}
    >
      <Image src={p.src} alt="Pansy" fill sizes={`${size * 2}px`} className="object-cover object-[50%_8%] scale-[1.35] origin-top" />
    </span>
  );
}

/** Pansy with a speech bubble. */
export function PansySays({ children, size = 52, pose = "welcome" }: { children: React.ReactNode; size?: number; pose?: PansyPoseName }) {
  return (
    <div className="flex items-start gap-3">
      <PansyAvatar size={size} pose={pose} />
      <p className="relative min-w-0 flex-1 rounded-2xl rounded-tl-md bg-card px-4 py-3 text-base leading-snug text-foreground shadow-[var(--bloom-shadow)]">
        {children}
      </p>
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div>
      <div
        className="h-2.5 w-full overflow-hidden rounded-full bg-muted"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progress"}
      >
        <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      {label && <p className="mt-1.5 text-sm text-muted-foreground"><T>{label}</T></p>}
    </div>
  );
}

const PETAL_COLORS = ["#F4B6C6", "#B9D8B0", "#F5D98C", "#F7B9A2", "#A9C8EA", "#CDB6EC"];

/**
 * A flower that opens as steps are finished: a closed bud at 0, all twelve petals out at 1.
 * Petals use the stage colours in turn.
 */
export function BloomFlower({ fraction, size = 120 }: { fraction: number; size?: number }) {
  const f = Math.max(0, Math.min(1, fraction));
  const petals = 12;
  const shown = Math.round(f * petals);
  const stemTop = 64;
  return (
    <svg viewBox="0 0 120 150" width={size} height={(size * 150) / 120} role="img" aria-label={`Flower ${Math.round(f * 100)}% in bloom`}>
      <path d={`M60 ${stemTop} C58 95 62 120 60 148`} stroke="#6E9B72" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M60 118 C44 108 34 112 30 120 C40 126 52 124 60 118Z" fill="#8DBB8F" />
      <path d="M60 104 C76 94 86 98 90 106 C80 112 68 110 60 104Z" fill="#8DBB8F" />
      {Array.from({ length: petals }).map((_, i) => {
        const open = i < shown;
        const angle = (i * 360) / petals;
        const len = open ? 26 : 9;
        return (
          <ellipse
            key={i}
            cx={60}
            cy={stemTop - 16 - len / 2 + 9}
            rx={open ? 9 : 5}
            ry={len / 2 + 4}
            fill={PETAL_COLORS[i % PETAL_COLORS.length]}
            opacity={open ? 0.95 : 0.45}
            transform={`rotate(${angle} 60 ${stemTop - 16})`}
            style={{ transition: "all 600ms ease" }}
          />
        );
      })}
      <circle cx={60} cy={stemTop - 16} r={f >= 1 ? 11 : 8} fill="#E9B34C" style={{ transition: "all 600ms ease" }} />
    </svg>
  );
}
