import "@/styles/globals.css";
import type { AppProps } from "next/app";
import { Toaster } from "@/components/ui/toaster";
import { useEffect } from "react";
import { InstallPrompt } from "@/components/InstallPrompt";
import { ReviewPrompt } from "@/components/ReviewPrompt";
import { PansyCheer } from "@/components/brand/PansyCheer";
import { SubscriptionProvider } from "@/contexts/SubscriptionContext";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { Analytics } from "@vercel/analytics/react";
import { I18nProvider, type I18nPayload } from "@/i18n";

export default function App({ Component, pageProps, i18n }: AppProps & { i18n?: I18nPayload }) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js");
    }
  }, []);

  return (
    <>
      <GoogleAnalytics />
      <Analytics />
      <I18nProvider payload={i18n}>
        <SubscriptionProvider>
          <Component {...pageProps} />
        </SubscriptionProvider>
        <Toaster />
        <PansyCheer />
        <InstallPrompt />
        <ReviewPrompt />
      </I18nProvider>
    </>
  );
}
