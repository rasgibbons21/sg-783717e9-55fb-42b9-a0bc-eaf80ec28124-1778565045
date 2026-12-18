import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HOME_SECTIONS, TINT_BG, type HomeSection } from "@/config/homeBlocks";
import { BloomIcon } from "@/components/brand/BloomIcon";
import { T } from "@/i18n";

export function AskPansyBanner() {
  return (
    <Link
      href="/ask-pansy"
      className="relative flex min-h-[168px] items-center overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground shadow-[var(--bloom-shadow)] transition-transform active:scale-[0.99] sm:p-6"
    >
      <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none absolute -left-8 -top-10 h-40 w-40 opacity-[0.16]">
        <path d="M100 190 C96 140 104 90 100 20" stroke="#FADDE1" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path
          d="M100 120 C70 104 52 112 44 128 C64 138 86 134 100 120Z M100 86 C130 70 148 78 156 94 C136 104 114 100 100 86Z M100 52 C78 38 64 44 58 58 C74 66 90 64 100 52Z"
          fill="#FADDE1"
        />
      </svg>
      <svg aria-hidden viewBox="0 0 60 60" className="pointer-events-none absolute bottom-4 left-[52%] h-10 w-10 opacity-30">
        <g fill="#E9B34C">
          <circle cx="30" cy="30" r="5" />
          <ellipse cx="30" cy="15" rx="5" ry="9" />
          <ellipse cx="30" cy="45" rx="5" ry="9" />
          <ellipse cx="15" cy="30" rx="9" ry="5" />
          <ellipse cx="45" cy="30" rx="9" ry="5" />
        </g>
      </svg>
      <div className="relative z-10 max-w-[60%]">
        <h2 className="text-3xl leading-tight sm:text-4xl"><T>Ask Pansy</T></h2>
        <p className="mt-1 text-sm opacity-90 sm:text-base"><T>What&apos;s on your mind about money?</T></p>
        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-[var(--bloom-ivory)] px-4 py-2 text-sm font-semibold text-foreground">
          <T>Start a chat</T> <ArrowRight className="h-4 w-4" />
        </span>
      </div>
      <div className="absolute inset-y-0 right-0 w-[42%]">
        <Image
          src="/pansy/pansy-welcome.png"
          alt="Pansy waving hello"
          fill
          sizes="(max-width: 640px) 45vw, 300px"
          className="object-contain object-bottom"
          priority
        />
      </div>
    </Link>
  );
}

export function BlockSection({ section }: { section: HomeSection }) {
  return (
    <section aria-label={section.title}>
      <h2 className="text-3xl leading-tight text-foreground"><T>{section.title}</T></h2>
      <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {section.blocks.map(({ label, href, icon: Icon, bloomIcon, tint }) => (
          <Link
            key={label}
            href={href}
            aria-label={`Open ${label}`}
            className="relative flex aspect-[5/4] flex-col justify-between rounded-3xl p-4 transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.96] sm:aspect-[4/3]"
            style={{ background: TINT_BG[tint] }}
          >
            {bloomIcon ? (
              <BloomIcon name={bloomIcon} size={60} className="-ml-1 -mt-1" />
            ) : (
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/70">
                <Icon className="h-8 w-8 text-foreground" strokeWidth={1.6} />
              </span>
            )}
            <ArrowUpRight className="absolute right-4 top-4 h-5 w-5 text-foreground" strokeWidth={2} aria-hidden />
            <span className="text-lg font-bold leading-tight text-[var(--bloom-plum)]"><T>{label}</T></span>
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
