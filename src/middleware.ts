import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { APP_COOKIE, BLOOM_APPS, MAIN_ORIGIN, appAllows, appForRequest, bloomAppForHost, isBloomAppId } from "@/lib/apps";

/** Tab, home-screen and notification icons: each app has its own at the same address. */
const APP_ICONS = /^\/(favicon\.ico|favicon\.png|apple-touch-icon\.png|icon-192\.png|icon-512\.png)$/;

export function middleware(req: NextRequest) {
  const host = req.headers.get("host") ?? "";

  if (host.startsWith("academy.")) {
    return NextResponse.redirect("https://shebloomswealth.app/lessons", 308);
  }

  const url = req.nextUrl.clone();
  const path = url.pathname;

  // A preview browser switches apps with ?app=income, ?app=money, ?app=invest or ?app=main.
  const choice = url.searchParams.get("app");
  if (isBloomAppId(choice) || choice === "main") {
    url.searchParams.delete("app");
    url.pathname = "/";
    const res = NextResponse.redirect(url);
    if (isBloomAppId(choice)) res.cookies.set(APP_COOKIE, choice, { path: "/", sameSite: "lax" });
    else res.cookies.delete(APP_COOKIE);
    return res;
  }

  const app = appForRequest(host, req.cookies.get(APP_COOKIE)?.value);
  if (app === "main") return NextResponse.next();

  // Each app installs on its own: its own web manifest and icons, and its own Android app link file on its subdomain.
  if (path === "/manifest.json" || APP_ICONS.test(path)) {
    url.pathname = `/apps/${app}${path}`;
    return NextResponse.rewrite(url);
  }
  if (path === "/.well-known/assetlinks.json" && bloomAppForHost(host)) {
    url.pathname = "/api/assetlinks";
    return NextResponse.rewrite(url);
  }

  // Files, API routes and Next's own assets are shared by every app.
  if (path.startsWith("/api/") || path.startsWith("/_next/") || /\.[a-z0-9]+$/i.test(path)) return NextResponse.next();

  if (path === "/") {
    url.pathname = BLOOM_APPS[app].home;
    return NextResponse.rewrite(url);
  }

  if (appAllows(app, path)) return NextResponse.next();

  // Pages that belong to another part of the academy: send real visitors to the main site, preview visitors home.
  if (bloomAppForHost(host)) return NextResponse.redirect(`${MAIN_ORIGIN}${path}${url.search}`, 307);
  url.pathname = "/";
  url.search = "";
  return NextResponse.redirect(url, 307);
}

// The root is listed on its own: with language routing on, the catch-all pattern can miss "/".
export const config = {
  matcher: ["/", "/((?!_next/static|_next/image).*)"],
};
