import { useRouter } from "next/router";
import { Languages } from "lucide-react";
import { LOCALES, LOCALE_NAMES, toLocale, useT, type Locale } from "@/i18n";
import { cn } from "@/lib/utils";

/** Switches the page to another language and remembers the choice for next time. */
export function LanguagePicker({ className, compact = false }: { className?: string; compact?: boolean }) {
  const router = useRouter();
  const { t } = useT();
  const current = toLocale(router.locale);

  const change = (next: Locale) => {
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; samesite=lax`;
    // A full load, so the page arrives with the new language's wording already in it.
    window.location.assign(`${next === "en" ? "" : `/${next}`}${router.asPath === "/" && next !== "en" ? "" : router.asPath}`);
  };

  return (
    <label className={cn("relative inline-flex items-center", className)}>
      <span className="sr-only">{t("Language")}</span>
      <Languages className="pointer-events-none absolute left-2.5 h-4 w-4 text-muted-foreground" aria-hidden />
      <select
        value={current}
        onChange={(e) => change(e.target.value as Locale)}
        className={cn(
          "h-10 appearance-none rounded-full border border-border bg-secondary pl-8 pr-3 text-sm font-medium text-foreground",
          compact && "w-[4.5rem] pr-1 uppercase",
        )}
        aria-label={t("Language")}
      >
        {LOCALES.map((l) => (
          <option key={l} value={l}>
            {compact ? l.toUpperCase() : LOCALE_NAMES[l]}
          </option>
        ))}
      </select>
    </label>
  );
}
