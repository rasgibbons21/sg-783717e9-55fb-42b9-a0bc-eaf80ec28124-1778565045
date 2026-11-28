import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { Layout } from "@/components/Layout";
import { SEO } from "@/components/SEO";
import { SignedOutHero } from "@/components/home/SignedOutHero";
import { supabase } from "@/integrations/supabase/client";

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
        title="She Blooms Wealth - Learn, earn and invest with Pansy"
        description="A free learning journey for women: explore side hustles, build a budget, learn stock analysis and understand options basics with Pansy."
      />
      <Layout>
        {confirmationFailed && (
          <p role="alert" className="bg-accent px-4 py-3 text-center text-sm text-foreground">
            That confirmation link has expired. Please sign in or start again and we&apos;ll send a new one.
          </p>
        )}
        <SignedOutHero />
      </Layout>
    </>
  );
}
