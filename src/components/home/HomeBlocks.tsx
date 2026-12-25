import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HOME_SECTIONS, TINT_BG, type HomeSection } from "@/config/homeBlocks";
import { BloomIcon } from "@/components/brand/BloomIcon";
import { PansyAvatar } from "@/components/journey/JourneyBits";
import { T } from "@/i18n";

/** Pansy, one tap away. It reads like a message box because that is what it opens. */
export function AskPansyBanner() {
  return (
    <Link href="/ask-pansy" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 pr-4">
      <PansyAvatar size={48} pose="welcome" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-foreground">
          <T>Ask Pansy</T>
        </span>
        <span className="block text-sm text-muted-foreground">
          <T>What&apos;s on your mind about money?</T>
        </span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-primary" aria-hidden />
    </Link>
  );
}

function BlockSection({ section }: { section: HomeSection }) {
  return (
    <section aria-label={section.title}>
      <h3 className="px-1 text-base text-foreground">
        <T>{section.title}</T>
      </h3>
      <ul className="mt-2 grid grid-cols-3 gap-x-1 gap-y-2 sm:grid-cols-6 lg:grid-cols-3">
        {section.blocks.map(({ label, href, icon: Icon, bloomIcon, tint }) => (
          <li key={label}>
            <Link href={href} className="flex h-full flex-col items-center gap-1.5 rounded-2xl px-1 py-2 text-center hover:bg-secondary/60">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: TINT_BG[tint] }}>
                {bloomIcon ? (
                  <BloomIcon name={bloomIcon} size={38} />
                ) : (
                  <Icon className="h-6 w-6 text-primary" strokeWidth={1.75} aria-hidden />
                )}
              </span>
              <span className="text-[13px] font-semibold leading-tight text-foreground">
                <T>{label}</T>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Every tool, as a compact launcher rather than a wall of tiles. */
export function HomeBlocks() {
  return (
    <section aria-labelledby="all-tools">
      <h2 id="all-tools" className="text-2xl leading-tight text-foreground">
        <T>All your tools</T>
      </h2>
      <div className="mt-3 grid gap-6 rounded-3xl border border-border bg-card p-4 sm:p-5 lg:grid-cols-3">
        {HOME_SECTIONS.map((section) => (
          <BlockSection key={section.title} section={section} />
        ))}
      </div>
    </section>
  );
}
