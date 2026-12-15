import { describe, expect, it } from "vitest";
import { checkoutMode, planFromRow, priceIdFor, LAB_PLANS } from "./plans";

const now = new Date("2026-12-15T12:00:00Z");

describe("planFromRow", () => {
  it("is free with no row or an inactive row", () => {
    expect(planFromRow(null, now)).toBe("free");
    expect(planFromRow({ plan: "pro", status: "canceled", current_period_end: null }, now)).toBe("free");
    expect(planFromRow({ plan: "gold", status: "active", current_period_end: null }, now)).toBe("free");
  });
  it("keeps founding members on founding", () => {
    expect(planFromRow({ plan: "founding", status: "active", current_period_end: "2020-01-01T00:00:00Z" }, now)).toBe("founding");
  });
  it("gives pro until the period ends, with a day's grace", () => {
    expect(planFromRow({ plan: "pro", status: "active", current_period_end: "2027-01-15T00:00:00Z" }, now)).toBe("pro");
    expect(planFromRow({ plan: "pro", status: "active", current_period_end: "2026-12-15T00:00:00Z" }, now)).toBe("pro");
    expect(planFromRow({ plan: "pro", status: "active", current_period_end: "2026-12-10T00:00:00Z" }, now)).toBe("free");
  });
});

describe("checkoutMode", () => {
  const base = { LAB_STRIPE_PRO_PRICE_ID: "price_a", LAB_STRIPE_FOUNDING_PRICE_ID: "price_b" };
  it("is off without a key or prices", () => {
    expect(checkoutMode({})).toBe("off");
    expect(checkoutMode({ LAB_STRIPE_SECRET_KEY: "sk_test_x" })).toBe("off");
  });
  it("runs test keys", () => {
    expect(checkoutMode({ ...base, LAB_STRIPE_SECRET_KEY: "sk_test_x" })).toBe("test");
  });
  it("blocks live keys until switched on", () => {
    expect(checkoutMode({ ...base, LAB_STRIPE_SECRET_KEY: "sk_live_x" })).toBe("blocked");
    expect(checkoutMode({ ...base, LAB_STRIPE_SECRET_KEY: "sk_live_x", LAB_PAYMENTS_LIVE: "true" })).toBe("live");
  });
  it("picks the right price", () => {
    expect(priceIdFor("pro", base)).toBe("price_a");
    expect(priceIdFor("founding", base)).toBe("price_b");
  });
  it("has sensible limits", () => {
    expect(LAB_PLANS.pro.projects).toBeGreaterThan(LAB_PLANS.free.projects);
    expect(LAB_PLANS.founding.ideasPerDay).toBeGreaterThan(LAB_PLANS.free.ideasPerDay);
    expect(LAB_PLANS.free.scansPerDay).toBeGreaterThan(0);
    expect(LAB_PLANS.pro.scansPerDay).toBeGreaterThan(LAB_PLANS.free.scansPerDay);
  });
});
