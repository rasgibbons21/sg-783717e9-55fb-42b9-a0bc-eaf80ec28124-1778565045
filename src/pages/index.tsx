import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { SignedOutHero } from "@/components/home/SignedOutHero";
import { supabase } from "@/integrations/supabase/client";
import { T } from "@/i18n";

export default function LandingPage() {
  const router = useRouter();
  const [confirmationFailed, setConfirmationFailed] = useState(false);

  useEffect(() => {
    setConfirmationFailed(new URLSearchParams(window.location.search).get("error") === "confirmation_failed");
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.replace("/home");
    });
  }, [router]);

  return (
    <>
      <SEO
        title="She Blooms Wealth - It's Your Time to Bloom"
        description="A free, beginner-friendly money journey with Pansy, your AI companion: budgeting, saving, debt payoff, side income, investing and trading education. No credit card, nothing to pay."
      />
      <Layout>
        {confirmationFailed && (
          <p role="alert" className="bg-accent px-4 py-3 text-center text-sm text-foreground">
            <T>That confirmation link has expired. Please sign in or start again and we&apos;ll send a new one.</T>
          </p>
        )}
        <SignedOutHero />
      </Layout>
    </>
  );
}
