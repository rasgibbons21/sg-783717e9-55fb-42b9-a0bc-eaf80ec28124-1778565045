/** Sign-up checks shared by the form and its tests. Existing members signing in are never held to these. */

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function passwordChecks(password: string): { label: string; ok: boolean }[] {
  return [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "At least one letter", ok: /[A-Za-z]/.test(password) },
    { label: "At least one number", ok: /\d/.test(password) },
  ];
}

export function passwordOk(password: string): boolean {
  return passwordChecks(password).every((c) => c.ok);
}

/** Turns auth errors into kind, plain words. Unknown errors get a gentle general message. */
export function friendlyAuthError(message: string | undefined, mode: "signup" | "login"): string {
  const m = (message ?? "").toLowerCase();
  if (m.includes("already registered") || m.includes("already exists")) return "That email already has an account. Please sign in instead.";
  if (m.includes("invalid login") || m.includes("invalid credentials"))
    return "That email and password don't match. Please try again, or reset your password.";
  if (m.includes("not confirmed")) return "Please confirm your email first. We sent you a link when you signed up.";
  if (m.includes("rate limit") || m.includes("too many")) return "Too many tries in a short time. Please wait a minute and try again.";
  if (m.includes("password")) return "Please choose a stronger password.";
  if (m.includes("network") || m.includes("fetch")) return "We couldn't reach the server. Please check your connection and try again.";
  return mode === "signup" ? "Something went wrong creating your account. Please try again." : "We couldn't sign you in. Please try again.";
}
