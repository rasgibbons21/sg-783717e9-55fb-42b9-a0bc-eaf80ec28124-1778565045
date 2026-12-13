import { BloomIcon, type BloomIconName } from "@/components/brand/BloomIcon";
import type { StageIcon as StageIconKey } from "@/lib/journey/stages";

/** The seven stage keys map onto Ras's journey icons; any other name is one of his icons directly. */
const STAGE_ART: Record<StageIconKey, BloomIconName> = {
  seed: "plant-the-seed",
  sprout: "grow-your-roots",
  jar: "build-your-safety-net",
  card: "break-free-from-debt",
  briefcase: "increase-your-income",
  chart: "learn-to-invest-and-trade",
  flower: "in-full-bloom",
};

export type IllustrationName = StageIconKey | BloomIconName;

export function StageIcon({ name, size = 48, className = "" }: { name: IllustrationName; size?: number; className?: string }) {
  const art = name in STAGE_ART ? STAGE_ART[name as StageIconKey] : (name as BloomIconName);
  return <BloomIcon name={art} size={size} className={className} />;
}
