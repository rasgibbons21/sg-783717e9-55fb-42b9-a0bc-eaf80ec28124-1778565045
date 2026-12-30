import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

const request = (host: string, path: string) =>
  new NextRequest(`https://${host}${path}`, { headers: { host } });

describe("middleware", () => {
  it("sends the old academy subdomain to the lessons", () => {
    const response = middleware(request("academy.shebloomswealth.app", "/patterns"));
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("https://shebloomswealth.app/lessons");
  });

  it("leaves the main site alone", () => {
    const response = middleware(request("shebloomswealth.app", "/lessons"));
    expect(response.headers.get("location")).toBeNull();
  });
});

describe("Bloom Income", () => {
  it("shows the Bloom Income front page at the subdomain's root", () => {
    const response = middleware(request("income.shebloomswealth.app", "/"));
    expect(response.headers.get("x-middleware-rewrite")).toContain("/income");
  });

  it("keeps Income Academy pages on the subdomain", () => {
    const response = middleware(request("income.shebloomswealth.app", "/income-academy/digital-products"));
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-rewrite")).toBeNull();
  });

  it("sends main academy pages back to shebloomswealth.app", () => {
    const response = middleware(request("income.shebloomswealth.app", "/budget"));
    expect(response.headers.get("location")).toBe("https://shebloomswealth.app/budget");
  });

  it("lets a preview browser opt in with ?app=income", () => {
    const response = middleware(request("sbw-preview.vercel.app", "/?app=income"));
    expect(response.headers.get("set-cookie")).toContain("sbw_app=income");
  });

  it("shows the Bloom Money front page at money.shebloomswealth.app", () => {
    const response = middleware(request("money.shebloomswealth.app", "/"));
    expect(response.headers.get("x-middleware-rewrite")).toContain("/money");
  });

  it("keeps the budget on Bloom Money and sends trading back to the main site", () => {
    expect(middleware(request("money.shebloomswealth.app", "/budget")).headers.get("location")).toBeNull();
    expect(middleware(request("money.shebloomswealth.app", "/practice")).headers.get("location")).toBe("https://shebloomswealth.app/practice");
  });

  it("leaves the main site alone without the cookie", () => {
    const response = middleware(request("sbw-preview.vercel.app", "/budget"));
    expect(response.headers.get("location")).toBeNull();
  });
});

describe("Bloom Invest", () => {
  it("shows the Bloom Invest front page at invest.shebloomswealth.app", () => {
    const response = middleware(request("invest.shebloomswealth.app", "/"));
    expect(response.headers.get("x-middleware-rewrite")).toContain("/invest");
  });

  it("keeps the investing lessons, practice and certificate on the subdomain", () => {
    for (const path of ["/invest/lessons", "/lessons/what-is-investing", "/lessons/simulated-portfolios", "/practice", "/certificates", "/app/certificate", "/brokers"]) {
      expect(middleware(request("invest.shebloomswealth.app", path)).headers.get("location")).toBeNull();
    }
  });

  it("sends trading lessons and the budget back to the main site", () => {
    expect(middleware(request("invest.shebloomswealth.app", "/lessons/candles-and-volume")).headers.get("location")).toBe("https://shebloomswealth.app/lessons/candles-and-volume");
    expect(middleware(request("invest.shebloomswealth.app", "/budget")).headers.get("location")).toBe("https://shebloomswealth.app/budget");
  });

  it("lets a preview browser opt in with ?app=invest", () => {
    const response = middleware(request("sbw-preview.vercel.app", "/?app=invest"));
    expect(response.headers.get("set-cookie")).toContain("sbw_app=invest");
  });

  it("gives Bloom Invest its own web manifest", () => {
    expect(middleware(request("invest.shebloomswealth.app", "/manifest.json")).headers.get("x-middleware-rewrite")).toContain("/apps/invest/manifest.json");
  });
});

describe("Google Play apps", () => {
  it("gives each subdomain its own web manifest", () => {
    expect(middleware(request("income.shebloomswealth.app", "/manifest.json")).headers.get("x-middleware-rewrite")).toContain("/apps/income/manifest.json");
    expect(middleware(request("money.shebloomswealth.app", "/manifest.json")).headers.get("x-middleware-rewrite")).toContain("/apps/money/manifest.json");
  });

  it("gives each subdomain its own tab and home-screen icons", () => {
    for (const icon of ["/favicon.ico", "/apple-touch-icon.png", "/icon-192.png"]) {
      expect(middleware(request("money.shebloomswealth.app", icon)).headers.get("x-middleware-rewrite")).toContain(`/apps/money${icon}`);
      expect(middleware(request("shebloomswealth.app", icon)).headers.get("x-middleware-rewrite")).toBeNull();
    }
  });

  it("serves each subdomain's Android app links from the asset links route", () => {
    const response = middleware(request("money.shebloomswealth.app", "/.well-known/assetlinks.json"));
    expect(response.headers.get("x-middleware-rewrite")).toContain("/api/assetlinks");
  });

  it("leaves the main site's manifest and app links file alone", () => {
    expect(middleware(request("shebloomswealth.app", "/manifest.json")).headers.get("x-middleware-rewrite")).toBeNull();
    expect(middleware(request("shebloomswealth.app", "/.well-known/assetlinks.json")).headers.get("x-middleware-rewrite")).toBeNull();
  });
});
