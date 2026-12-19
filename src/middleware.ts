import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { APP_COOKIE, INCOME_HOME, MAIN_ORIGIN, appForRequest, incomeAllows, isIncomeHost } from "@/lib/apps";

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";

  if (host.startsWith("academy.")) {
    return NextResponse.redirect("https://shebloomswealth.app/lessons", 308);
  }

  const url = req.nextUrl.clone();
  const path = url.pathname;

  // A preview browser switches apps with ?app=income or ?app=main.
  const choice = url.searchParams.get("app");
  if (choice === "income" || choice === "main") {
    url.searchParams.delete("app");
    if (choice === "income") url.pathname = "/";
    const res = NextResponse.redirect(url);
    if (choice === "income") res.cookies.set(APP_COOKIE, "income", { path: "/", sameSite: "lax" });
    else res.cookies.delete(APP_COOKIE);
    return res;
  }

  if (appForRequest(host, req.cookies.get(APP_COOKIE)?.value) !== "income") return NextResponse.next();

  // Files, API routes and Next's own assets are shared by every app.
  if (path.startsWith("/api/") || path.startsWith("/_next/") || /\.[a-z0-9]+$/i.test(path)) return NextResponse.next();

  if (path === "/") {
    url.pathname = INCOME_HOME;
    return NextResponse.rewrite(url);
  }

  if (incomeAllows(path)) return NextResponse.next();

  // Pages that belong to the main academy: send real visitors there, and preview visitors back home.
  if (isIncomeHost(host)) return NextResponse.redirect(`${MAIN_ORIGIN}${path}${url.search}`, 307);
  url.pathname = "/";
  url.search = "";
  return NextResponse.redirect(url, 307);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
