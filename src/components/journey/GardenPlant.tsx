import { GARDEN_STAGES } from "@/lib/dashboard/dashboard";

const LEAF = "#6BAA5F";
const LEAF_DARK = "#3F7A3E";
const STEM = "#4E8A47";
const PETAL_BACK = "#5B2D8E";
const PETAL = "#7E4FC0";
const PETAL_LIGHT = "#9C72D6";
const YELLOW = "#F5C84C";
const EYE = "#3A1A4F";

/** How tall the stem is at each of the eight garden levels (smaller y is taller). Level 1 is only a seed. */
const STEM_TOP = [0, 0, 118, 104, 88, 74, 60, 58, 56];

function Leaf({ x, y, angle, size }: { x: number; y: number; angle: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <path
        d={`M0 0 C${size * 0.3} ${-size * 0.45} ${size * 0.8} ${-size * 0.42} ${size} 0 C${size * 0.8} ${size * 0.4} ${size * 0.3} ${size * 0.42} 0 0Z`}
        fill={LEAF}
      />
      <path d={`M0 0 L${size * 0.92} 0`} stroke={LEAF_DARK} strokeWidth={1.2} strokeLinecap="round" opacity={0.7} />
    </g>
  );
}

/** A pansy flower: two back petals, two side petals and a yellow-eyed front petal, like the She Blooms Wealth mark. */
function Pansy({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx} ${cy}) scale(${scale})`}>
      <ellipse cx={-11} cy={-12} rx={15} ry={17} fill={PETAL_BACK} transform="rotate(-22 -11 -12)" />
      <ellipse cx={11} cy={-12} rx={15} ry={17} fill={PETAL_BACK} transform="rotate(22 11 -12)" />
      <ellipse cx={-17} cy={4} rx={13} ry={11} fill={PETAL} />
      <ellipse cx={17} cy={4} rx={13} ry={11} fill={PETAL} />
      <ellipse cx={0} cy={13} rx={17} ry={14} fill={PETAL_LIGHT} />
      <ellipse cx={0} cy={7} rx={11} ry={9} fill={YELLOW} />
      <ellipse cx={-10} cy={3} rx={5} ry={4} fill={YELLOW} />
      <ellipse cx={10} cy={3} rx={5} ry={4} fill={YELLOW} />
      <g stroke={EYE} strokeWidth={1.3} strokeLinecap="round">
        <path d="M0 4 L0 13" />
        <path d="M-3 4 L-6 11" />
        <path d="M3 4 L6 11" />
        <path d="M-4 2 L-11 3" />
        <path d="M4 2 L11 3" />
      </g>
      <circle cx={0} cy={2} r={3.2} fill={EYE} />
      <circle cx={0} cy={1.5} r={1.3} fill="#FFFFFF" opacity={0.85} />
    </g>
  );
}

function Bud({ cx, cy, open = 0 }: { cx: number; cy: number; open?: number }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {open > 0 && (
        <>
          <ellipse cx={-6} cy={-9} rx={7} ry={11} fill={PETAL_BACK} transform="rotate(-24 -6 -9)" />
          <ellipse cx={6} cy={-9} rx={7} ry={11} fill={PETAL_BACK} transform="rotate(24 6 -9)" />
          <ellipse cx={0} cy={-10} rx={6} ry={12} fill={PETAL} />
        </>
      )}
      <path d="M-8 2 C-8 -10 -2 -18 0 -20 C2 -18 8 -10 8 2 Z" fill={open > 0 ? PETAL_LIGHT : "#7BB86C"} opacity={open > 0 ? 0.9 : 1} />
      <path d="M-9 3 C-6 -4 -3 -6 0 -2 C3 -6 6 -4 9 3 C4 6 -4 6 -9 3Z" fill={LEAF} />
    </g>
  );
}

/**
 * Her Bloom Garden: one pansy that grows through the eight garden levels, from a seed in the soil to a full bloom.
 * Level comes from gardenLevel(), which follows her saved journey progress.
 */
export function GardenPlant({ level, size = 120, className = "" }: { level: number; size?: number; className?: string }) {
  const lv = Math.max(1, Math.min(8, Math.round(level)));
  const top = STEM_TOP[lv];
  const name = GARDEN_STAGES[lv - 1];
  return (
    <svg
      viewBox="0 0 120 150"
      width={size}
      height={(size * 150) / 120}
      role="img"
      aria-label={`My Bloom Garden: ${name}`}
      className={className}
    >
      <g key={lv} className="motion-safe:animate-[garden-grow_700ms_ease-out]" style={{ transformOrigin: "60px 140px" }}>
        {lv >= 2 && (
          <path
            d={`M60 136 C58 ${(136 + top) / 2 + 6} 62 ${(136 + top) / 2 - 6} 60 ${top}`}
            stroke={STEM}
            strokeWidth={lv >= 5 ? 4 : 3}
            fill="none"
            strokeLinecap="round"
          />
        )}

        {lv === 2 && (
          <>
            <path d="M60 128 C57 124 55 121 52 120" stroke={STEM} strokeWidth={2.4} fill="none" strokeLinecap="round" />
            <ellipse cx={52} cy={120} rx={4} ry={2.4} fill={LEAF} transform="rotate(-25 52 120)" />
          </>
        )}
        {lv >= 3 && (
          <>
            <Leaf x={60} y={lv === 3 ? top + 4 : 122} angle={200} size={lv === 3 ? 16 : 20} />
            <Leaf x={60} y={lv === 3 ? top + 4 : 122} angle={-20} size={lv === 3 ? 16 : 20} />
          </>
        )}
        {lv >= 4 && (
          <>
            <Leaf x={60} y={106} angle={215} size={22} />
            <Leaf x={60} y={102} angle={-35} size={22} />
          </>
        )}
        {lv >= 5 && (
          <>
            <Leaf x={60} y={88} angle={225} size={20} />
            <Leaf x={60} y={84} angle={-45} size={20} />
          </>
        )}
        {lv >= 6 && lv < 8 && <Bud cx={60} cy={top + 2} open={lv === 7 ? 1 : 0} />}
        {lv === 8 && (
          <>
            <path d="M60 102 C70 96 80 90 86 84" stroke={STEM} strokeWidth={2.4} fill="none" strokeLinecap="round" />
            <g transform="rotate(38 88 84)">
              <Bud cx={88} cy={84} />
            </g>
            <Pansy cx={58} cy={42} scale={1.15} />
          </>
        )}
      </g>

      <ellipse cx={60} cy={140} rx={36} ry={8} fill="#7A4E2D" />
      <ellipse cx={60} cy={137} rx={30} ry={4.5} fill="#9B6A40" />
      {lv === 1 && (
        <g>
          <ellipse cx={60} cy={133} rx={9} ry={6} fill="#C79A5B" stroke="#7A4E2D" strokeWidth={1} />
          <path d="M56 131 C58.5 128.5 61.5 128.5 64 131" stroke="#7A4E2D" strokeWidth={0.8} fill="none" />
        </g>
      )}
      {lv === 2 && <ellipse cx={63} cy={135} rx={5} ry={3} fill="#C79A5B" stroke="#7A4E2D" strokeWidth={1} />}
    </svg>
  );
}
