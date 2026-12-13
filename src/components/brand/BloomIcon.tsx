import { useState } from "react";
import { type BloomIconName } from "@/config/icons";

export type { BloomIconName } from "@/config/icons";

/**
 * One reusable icon. Uses the transparent SVG, falls back to the 512px PNG, and leaves
 * an empty space of the same size if both are missing, so layouts never jump.
 * Pass `label` only when the icon stands alone; next to text it is decorative.
 */
export function BloomIcon({
  name,
  size = 48,
  label,
  className = "",
}: {
  name: BloomIconName;
  size?: number;
  label?: string;
  className?: string;
}) {
  const [stage, setStage] = useState<"svg" | "png" | "none">("svg");
  if (stage === "none") return <span aria-hidden className={`inline-block shrink-0 ${className}`} style={{ width: size, height: size }} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/icons/${stage}/${name}.${stage}`}
      width={size}
      height={size}
      alt={label ?? ""}
      aria-hidden={label ? undefined : true}
      decoding="async"
      draggable={false}
      onError={() => setStage((s) => (s === "svg" ? "png" : "none"))}
      className={`inline-block shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
