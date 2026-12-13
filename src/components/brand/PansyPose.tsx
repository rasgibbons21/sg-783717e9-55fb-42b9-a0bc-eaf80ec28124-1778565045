import Image from "next/image";
import { PANSY_POSES, type PansyPoseName } from "@/config/pansyPoses";

/** Pansy in one of her illustrated poses. Width sets the size; height follows the image. */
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
    <Image
      src={p.src}
      alt={decorative ? "" : p.alt}
      width={p.width}
      height={p.height}
      priority={priority}
      loading={priority ? undefined : "eager"}
      sizes={`${width}px`}
      style={{ width, height: "auto" }}
      className={className}
    />
  );
}
