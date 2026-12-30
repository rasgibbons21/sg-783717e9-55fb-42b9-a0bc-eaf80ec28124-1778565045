import Document, { Html, Head, Main, NextScript, type DocumentContext, type DocumentInitialProps } from "next/document";
import type { AppType } from "next/app";
import { SEOElements } from "@/components/SEO";
import { toLocale, type I18nPayload, type Locale } from "@/i18n";
import { BLOOM_INTRO_SCRIPT } from "@/lib/bloomIntro";
import { LESSON_MESSAGES, UI_MESSAGES } from "@/i18n/dictionaries";

interface Props extends DocumentInitialProps {
  locale: Locale;
  payload: I18nPayload;
}

/** JSON that is safe to put inside a <script> tag. */
const scriptJson = (value: unknown) => JSON.stringify(value).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");

export default class MyDocument extends Document<Props> {
  static async getInitialProps(ctx: DocumentContext): Promise<Props> {
    const locale = toLocale(ctx.locale);
    const payload: I18nPayload = {
      dict: UI_MESSAGES[locale],
      lessons: ctx.pathname.startsWith("/lessons/") ? LESSON_MESSAGES[locale] : {},
    };
    const originalRenderPage = ctx.renderPage;
    ctx.renderPage = () =>
      originalRenderPage({
        enhanceApp: (App: AppType) =>
          function WithI18n(props) {
            return <App {...props} {...{ i18n: payload }} />;
          },
      });
    const initialProps = await Document.getInitialProps(ctx);
    return { ...initialProps, locale, payload };
  }

  render() {
    const { locale, payload, head } = this.props;
    // Link previews read the first tag they find, so the site-wide defaults step aside for a page that sets its own.
    const pageHasSeo = (head ?? []).some((tag) => tag?.props?.property === "og:title");
    return (
      <Html lang={locale}>
        <Head>
          <SEOElements basicsOnly={pageHasSeo} />
          {locale !== "en" && <script dangerouslySetInnerHTML={{ __html: `window.__I18N__=${scriptJson(payload)}` }} />}

          {/* PWA Meta Tags */}
          <link rel="manifest" href="/manifest.json" />
          <meta name="theme-color" content="#F7F8F6" />
          <meta name="apple-mobile-web-app-capable" content="yes" />
          <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
          <meta name="apple-mobile-web-app-title" content="She Blooms Wealth" />
          <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />

          {/* Favicon */}
          <link rel="icon" href="/favicon.ico" sizes="any" />
          <link rel="icon" href="/icon-192.png" type="image/png" sizes="192x192" />
          <link rel="icon" href="/icon-512.png" type="image/png" sizes="512x512" />
        </Head>
        <body>
          {/* The flower that opens when an installed app starts. Inline and first, so it covers the page before it paints. */}
          <script dangerouslySetInnerHTML={{ __html: BLOOM_INTRO_SCRIPT }} />
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}
