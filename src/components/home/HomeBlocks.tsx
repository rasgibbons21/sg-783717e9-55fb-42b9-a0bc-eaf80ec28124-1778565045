import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HOME_SECTIONS, TINT_BG, type HomeSection } from "@/config/homeBlocks";

export function AskPansyBanner() {
  return (
    <Link
      href="/ask-pansy"
      className="relative flex min-h-[168px] items-center overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-[var(--bloom-shadow)] transition-transform active:scale-[0.99] sm:p-6"
    >
      <div className="relative z-10 max-w-[60%]">
        <h2 className="text-3xl leading-tight sm:text-4xl">Ask Pansy</h2>
        <p className="mt-1 text-sm opacity-90 sm:text-base">What&apos;s on your mind about money?</p>
        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--bloom-ivory)] px-4 py-2 text-sm font-semibold text-foreground">
          Start a chat <ArrowRight className="h-4 w-4" />
        </span>
      </div>
      <div className="absolute inset-y-0 right-0 w-[42%]">
        <Image
          src="/pansy-coffee.png"
          alt="Pansy, your money guide"
          fill
          sizes="(max-width: 640px) 45vw, 300px"
          className="object-cover object-[60%_15%]"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--primary))] via-[hsl(var(--primary)/0.35)] to-transparent" />
      </div>
    </Link>
  );
}

export function BlockSection({ section }: { section: HomeSection }) {
  return (
    <section aria-label={section.title}>
      <h2 className="text-3xl leading-tight text-foreground">{section.title}</h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {section.blocks.map(({ label, href, icon: Icon, tint }) => (
          <Link
            key={label}
            href={href}
            className="relative flex aspect-[5/4] flex-col sm:aspect-[4/3] justify-between rounded-3xl p-4 transition-transform active:scale-[0.97]"
            style={{ background: TINT_BG[tint] }}
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70">
              <Icon className="h-8 w-8 text-foreground" strokeWidth={1.6} />
            </span>
            <ArrowUpRight className="absolute right-4 top-4 h-5 w-5 text-foreground" strokeWidth={2} />
            <span className="text-lg font-bold leading-tight text-foreground">{label}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HomeBlocks() {
  return (
    <div className="space-y-7">
      {HOME_SECTIONS.map((section) => (
        <BlockSection key={section.title} section={section} />
      ))}
    </div>
  );
}
