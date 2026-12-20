import { useEffect } from "react";
import { useRouter } from "next/router";
import { supabase } from "@/integrations/supabase/client";
import { BloomMark } from "@/components/brand/BloomMark";
import { postAuthPath } from "@/lib/postAuthPath";
import { takeReturnTo } from "@/lib/authRedirect";

export default function AuthCallback() {
  const router = useRouter();

  useEffect(() => {
    const goToLearning = async (userId: string) => {
      const { data: profile } = await supabase.from("profiles").select("onboarding_complete").eq("id", userId).single();
      if (!profile?.onboarding_complete) {
        await supabase.from("profiles").update({ onboarding_complete: true }).eq("id", userId);
      }
      router.push(postAuthPath(profile, takeReturnTo()));
    };

    const handleCallback = async () => {
      const params = new URLSearchParams(window.location.search);
      const isRecovery = params.get("type") === "recovery";

      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) {
        if (isRecovery) return router.push("/reset-password");
        return goToLearning(session.user.id);
      }

      const code = params.get("code");
      if (!code) return router.push("/");

      const { data, error } = await supabase.auth.exchangeCodeForSession(code);
      if (error || !data.session) {
        if (isRecovery) return router.push("/?error=confirmation_failed");
        // Usually the link was opened in another browser or app than the one she signed up in.
        // Her email is confirmed by then, so a plain sign-in finishes the job.
        return router.push("/onboarding?mode=login&linkFailed=1");
      }
      if (isRecovery) return router.push("/reset-password");
      return goToLearning(data.session.user.id);
    };

    handleCallback();
  }, [router]);

  return (
    <div className="flex h-screen flex-col items-center justify-center gap-4 bg-background">
      <BloomMark size={48} />
      <p className="font-serif text-lg text-foreground">Setting things up for you...</p>
    </div>
  );
}
