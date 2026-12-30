import Head from "next/head";
import { useRouter } from "next/router";
import { useT } from "@/i18n";

export interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
  jsonLd?: Record<string, unknown>;
}

const SITE_URL = "https://shebloomswealth.app";
const SITE_NAME = "She Blooms Wealth";
const OG_LOCALES: Record<string, string> = { en: "en_US", es: "es_ES", fr: "fr_FR", pt: "pt_BR" };

const defaultSEO = {
  title: "She Blooms Wealth - Learn to read stocks with skill. Free.",
  description:
    "A free, premium place for women to learn stock analysis: fair value gaps, structure and liquidity, through interactive chart lessons and safe practice.",
  image: `${SITE_URL}/og-image.jpg`,
  url: SITE_URL,
};

/** The site-wide tags for every page. `basicsOnly` leaves out the title and link preview, for pages that use <SEO>. */
export function SEOElements({ basicsOnly = false }: { basicsOnly?: boolean }) {
  if (basicsOnly) {
    return (
      <>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </>
    );
  }
  return (
    <>
      <meta charSet="utf-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <title>{defaultSEO.title}</title>
      <meta name="description" content={defaultSEO.description} />
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_US" />
      <meta property="og:title" content={defaultSEO.title} />
      <meta property="og:description" content={defaultSEO.description} />
      <meta property="og:image" content={defaultSEO.image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={defaultSEO.url} />
      <meta property="og:type" content="website" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={defaultSEO.title} />
      <meta name="twitter:description" content={defaultSEO.description} />
      <meta name="twitter:image" content={defaultSEO.image} />
    </>
  );
}

export function SEO({ title, description, image, url, type, jsonLd }: SEOProps) {
  const router = useRouter();
  const { t, locale } = useT();
  const seoTitle = t(title || defaultSEO.title);
  const seoDescription = t(description || defaultSEO.description);
  const ogLocale = OG_LOCALES[locale] ?? "en_US";
  const localePrefix = locale === "en" ? "" : `/${locale}`;
  const seoImage = image
    ? image.startsWith("http")
      ? image
      : `${SITE_URL}${image}`
    : defaultSEO.image;
  const pathOnly = router.asPath.split("?")[0];
  const canonicalUrl = url || `${SITE_URL}${localePrefix}${pathOnly === "/" && localePrefix ? "" : pathOnly}`;

  return (
    <Head>
      <title>{seoTitle}</title>
      <meta name="description" content={seoDescription} />
      <link rel="canonical" href={canonicalUrl} />
      {(["en", "es", "fr", "pt"] as const).map((l) => (
        <link key={l} rel="alternate" hrefLang={l} href={`${SITE_URL}${l === "en" ? "" : `/${l}`}${pathOnly === "/" && l !== "en" ? "" : pathOnly}`} />
      ))}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content={ogLocale} />
      <meta property="og:title" content={seoTitle} />
      <meta property="og:description" content={seoDescription} />
      <meta property="og:image" content={seoImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content={type || "website"} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={seoTitle} />
      <meta name="twitter:description" content={seoDescription} />
      <meta name="twitter:image" content={seoImage} />
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
    </Head>
  );
}
