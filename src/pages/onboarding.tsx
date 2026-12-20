import { FormEvent, useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Circle, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { SEO } from "@/components/SEO";
import { BloomMark } from "@/components/brand/BloomMark";
import { RiskNote } from "@/components/RiskNote";
import { PansyPose } from "@/components/brand/PansyPose";
import { supabase } from "@/integrations/supabase/client";
import { authService } from "@/services/authService";
import { trackLogin, trackSignup } from "@/lib/analytics";
import { postAuthPath } from "@/lib/postAuthPath";
import { rememberGoalPick } from "@/lib/journey/goalPick";
import { friendlyAuthError, isValidEmail, passwordChecks, passwordOk } from "@/lib/authChecks";
import { T, useT } from "@/i18n";
import { authCallbackUrl, rememberReturnTo } from "@/lib/authRedirect";
import { useAppId } from "@/lib/useAppId";
import { BLOOM_APPS } from "@/lib/apps";
import { BloomWordmark } from "@/components/bloom/BloomShell";

type Mode = "signup" | "login";

const inputClass =
  "h-12 w-full rounded-2xl border border-border bg-card px-4 text-base text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20";

/** Marks the member as onboarded and returns where they should go next. */
async function finishAndGetPath(userId: string, returnTo: string | null): Promise<string> {
  const { data: profile } = await supabase.from("profiles").select("onboarding_complete").eq("id", userId).single();
  const path = postAuthPath(profile, returnTo);
  if (!profile?.onboarding_complete) {
    await supabase.from("profiles").update({ onboarding_complete: true }).eq("id", userId);
  }
  return path;
}

export default function SignUpPage() {
  const router = useRouter();
  const { t } = useT();
  const returnTo = typeof router.query.returnTo === "string" ? router.query.returnTo : null;
  const linkFailed = router.query.linkFailed === "1";
  const appId = useAppId();

  const [mode, setMode] = useState<Mode>("signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkEmail, setCheckEmail] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [resent, setResent] = useState<"idle" | "sending" | "sent">("idle");
  const submitLock = useRef(false);

  useEffect(() => {
    if (!router.isReady) return;
    if (router.query.mode === "login") setMode("login");
    rememberGoalPick(router.query.goal);
    (async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session) router.replace(await finishAndGetPath(session.user.id, returnTo));
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router.isReady]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitLock.current) return;
    setError(null);

    setTouched({ email: true, password: true });
    if (mode === "signup" && !name.trim()) return setError("Please tell us your first name.");
    if (!isValidEmail(email)) return setError("Please check your email address. It should look like name@example.com.");
    if (mode === "signup" && !passwordOk(password)) return setError("Please choose a password that meets the checks below it.");
    if (mode === "login" && !password) return setError("Please enter your password.");
    if (mode === "signup" && !accepted) return setError("Please accept the Terms and Privacy Policy to continue.");

    submitLock.current = true;
    setSubmitting(true);
    try {
      if (mode === "signup") {
        rememberReturnTo(returnTo);
        const { user, error: signUpError } = await authService.signUp(email.trim(), password, name.trim());
        if (signUpError || !user) {
          setError(friendlyAuthError(signUpError?.message, "signup"));
          return;
        }
        trackSignup("email");
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) {
          setCheckEmail(true);
          return;
        }
        window.location.href = await finishAndGetPath(user.id, returnTo);
        return;
      }

      const { user, error: loginError } = await authService.signIn(email.trim(), password);
      if (loginError || !user) {
        setError(friendlyAuthError(loginError?.message, "login"));
        return;
      }
      trackLogin("email");
      window.location.href = await finishAndGetPath(user.id, returnTo);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      submitLock.current = false;
      setSubmitting(false);
    }
  };

  return (
    <>
      <SEO
        title="Start free - She Blooms Wealth"
        description="Join She Blooms Wealth free and start your money journey with Pansy, one small step at a time. No card, nothing to pay."
      />
      <div className="relative min-h-screen overflow-hidden bg-background px-4 py-8">
        <main className="relative mx-auto flex max-w-md flex-col">
          {appId === "main" ? (
            <Link href="/" className="mb-8 flex items-center gap-2 self-start">
              <BloomMark size={36} />
              <span className="font-serif text-2xl font-semibold text-foreground"><T>She Blooms Wealth</T></span>
            </Link>
          ) : (
            <Link href="/" aria-label={`${BLOOM_APPS[appId].name} home`} className="mb-8 self-start">
              <BloomWordmark app={appId} />
            </Link>
          )}

          {checkEmail ? (
            <section className="rounded-3xl bg-card p-6 text-center shadow-[var(--bloom-shadow)]">
              <MailCheck className="mx-auto mb-3 h-8 w-8 text-primary" />
              <h1 className="text-3xl font-semibold text-foreground"><T>Check your email</T></h1>
              <p className="mt-3 text-base text-muted-foreground">
                <T>We sent a link to</T> <strong className="text-foreground"><T>{email}</T></strong><T>. Tap it and Pansy will be waiting to start your journey.</T>
              </p>
              <p className="mt-3 text-sm text-muted-foreground"><T>Can&apos;t find it? Check your spam or promotions folder.</T></p>
              <button
                type="button"
                disabled={resent !== "idle"}
                onClick={async () => {
                  setResent("sending");
                  await supabase.auth.resend({ type: "signup", email: email.trim(), options: { emailRedirectTo: authCallbackUrl(window.location.origin) } });
                  setResent("sent");
                }}
                className="mt-4 inline-flex min-h-[44px] items-center justify-center rounded-full border-2 border-primary px-5 text-sm font-semibold text-primary disabled:opacity-60"
              >
                <T>{resent === "sent" ? "Sent again" : resent === "sending" ? "Sending..." : "Send the link again"}</T>
              </button>
              <button
                type="button"
                onClick={() => {
                  setCheckEmail(false);
                  setMode("login");
                }}
                className="mt-3 block w-full text-sm text-muted-foreground underline underline-offset-2"
              >
                <T>Already confirmed? Sign in</T>
              </button>
            </section>
          ) : (
            <>
              {mode === "signup" && (
                <section className="mb-4 flex items-end gap-2 overflow-hidden rounded-3xl bg-primary pl-5 pt-5 text-primary-foreground shadow-[var(--bloom-shadow)]">
                  <div className="min-w-0 flex-1 pb-5">
                    <p className="font-serif text-2xl font-semibold leading-tight"><T>Hi, I&apos;m Pansy!</T></p>
                    <p className="mt-1 text-sm leading-snug opacity-90">
                      <T>Wherever you are financially, you&apos;re welcome here. Together, we&apos;ll take small steps towards a more confident financial future.</T>
                    </p>
                  </div>
                  <PansyPose pose="welcome" width={118} priority className="-mb-1 shrink-0" />
                </section>
              )}
              {mode === "login" && linkFailed && (
                <p role="status" className="mb-4 rounded-2xl bg-accent px-4 py-3 text-sm text-foreground">
                  <T>We couldn&apos;t finish signing you in from that link, often because it opened in a different browser. If you just confirmed your email, it&apos;s done: sign in below.</T>
                </p>
              )}
              <section className="rounded-3xl bg-card p-6 shadow-[var(--bloom-shadow)]">
                <h1 className="text-3xl font-semibold leading-tight text-foreground">
                  <T>{mode === "signup" ? "Create Your Account" : "Welcome back"}</T>
                </h1>
                <p className="mt-2 text-base text-muted-foreground">
                  <T>{mode === "signup"
                    ? "Free, with no card and nothing to pay. I'll guide you one step at a time."
                    : "Sign in and pick up where you left off."}</T>
                </p>

                <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                  {mode === "signup" && (
                    <label className="block text-sm font-medium text-foreground">
                      <T>First name</T>
                      <input className={`${inputClass} mt-1`} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
                    </label>
                  )}
                  <label className="block text-sm font-medium text-foreground">
                    <T>Email</T>
                    <input
                      className={`${inputClass} mt-1`}
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                      autoComplete="email"
                      aria-invalid={touched.email && !isValidEmail(email)}
                      required
                    />
                    {touched.email && email && !isValidEmail(email) && (
                      <span className="mt-1 block text-sm font-normal text-[var(--bloom-alert)]">
                        <T>That doesn&apos;t look like an email address yet.</T>
                      </span>
                    )}
                  </label>
                  <label className="block text-sm font-medium text-foreground">
                    <T>Password</T>
                    <span className="relative mt-1 block">
                      <input
                        className={`${inputClass} pr-12`}
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                        aria-describedby={mode === "signup" ? "password-checks" : undefined}
                        autoComplete={mode === "signup" ? "new-password" : "current-password"}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={t(showPassword ? "Hide password" : "Show password")}
                        className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground"
                      >
                        {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                      </button>
                    </span>
                    {mode === "signup" && (
                      <ul id="password-checks" className="mt-2 space-y-1 text-sm font-normal">
                        {passwordChecks(password).map((c) => (
                          <li
                            key={c.label}
                            className={`flex items-center gap-2 ${c.ok ? "text-[var(--bloom-sage-text)]" : "text-muted-foreground"}`}
                          >
                            {c.ok ? <Check className="h-4 w-4" /> : <Circle className="h-3.5 w-3.5" />} <T>{c.label}</T>
                          </li>
                        ))}
                      </ul>
                    )}
                  </label>

                  {mode === "signup" && (
                    <label className="flex items-start gap-3 text-sm text-muted-foreground">
                      <input
                        type="checkbox"
                        className="mt-1 h-4 w-4 accent-[var(--bloom-sage)]"
                        checked={accepted}
                        onChange={(e) => setAccepted(e.target.checked)}
                      />
                      <span>
                        <T>I agree to the</T><T>{" "}</T>
                        <Link href="/terms" className="underline underline-offset-2">
                          <T>Terms</T>
                        </Link><T>{" "}</T>
                        <T>and</T><T>{" "}</T>
                        <Link href="/privacy" className="underline underline-offset-2">
                          <T>Privacy Policy</T>
                        </Link>
                        .
                      </span>
                    </label>
                  )}

                  {error && (
                    <p role="alert" className="rounded-2xl bg-accent px-4 py-3 text-sm text-foreground">
                      <T>{error}</T>
                    </p>
                  )}

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    disabled={submitting}
                    className="flex h-12 w-full items-center justify-center rounded-full bg-primary text-base font-semibold text-primary-foreground disabled:opacity-70"
                  >
                    {submitting ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : mode === "signup" ? (
                      <span className="flex items-center gap-2">
                        <T>Start My Journey</T> <ArrowRight className="h-4 w-4" />
                      </span>
                    ) : (
                      "Sign in"
                    )}
                  </motion.button>
                </form>

                <div className="mt-5 flex flex-col items-center gap-2 text-sm text-muted-foreground">
                  <button
                    type="button"
                    className="underline underline-offset-2"
                    onClick={() => {
                      setError(null);
                      setMode(mode === "signup" ? "login" : "signup");
                    }}
                  >
                    <T>{mode === "signup" ? "Already a member? Sign in" : "New here? Create a free account"}</T>
                  </button>
                  {mode === "login" && (
                    <Link href="/forgot-password" className="underline underline-offset-2">
                      <T>Forgot your password?</T>
                    </Link>
                  )}
                </div>
              </section>
            </>
          )}

          <div className="mt-6">
            <RiskNote />
          </div>
        </main>
      </div>
    </>
  );
}
