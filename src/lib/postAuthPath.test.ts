import { describe, expect, it } from "vitest";
import { FIRST_LESSON_PATH, JOURNEY_START_PATH, postAuthPath } from "./postAuthPath";

describe("postAuthPath", () => {
  it("sends a new member to Pansy's questions", () => {
    expect(postAuthPath(null)).toBe(JOURNEY_START_PATH);
    expect(postAuthPath({ onboarding_complete: false })).toBe(JOURNEY_START_PATH);
    expect(JOURNEY_START_PATH).toBe("/journey/start");
    expect(FIRST_LESSON_PATH).toBe("/lessons/reading-a-stock-chart");
  });

  it("returns to the journey pages after signing in", () => {
    expect(postAuthPath({ onboarding_complete: true }, "/journey")).toBe("/journey");
    expect(postAuthPath({ onboarding_complete: true }, "/journey/start")).toBe("/journey/start");
    expect(postAuthPath({ onboarding_complete: true }, "/journey/../admin")).toBe("/home");
  });

  it("sends a returning member home", () => {
    expect(postAuthPath({ onboarding_complete: true })).toBe("/home");
  });

  it("returns to the lesson the visitor came from", () => {
    expect(postAuthPath({ onboarding_complete: true }, "/lessons/why-gold-moves")).toBe("/lessons/why-gold-moves");
  });

  it("returns to the budget pages after signing in", () => {
    expect(postAuthPath({ onboarding_complete: true }, "/budget")).toBe("/budget");
    expect(postAuthPath({ onboarding_complete: false }, "/budget/setup")).toBe("/budget/setup");
    expect(postAuthPath({ onboarding_complete: true }, "/budget/../admin")).toBe("/home");
  });

  it("returns to the Income Academy after signing in", () => {
    expect(postAuthPath({ onboarding_complete: false }, "/income-academy")).toBe("/income-academy");
    expect(postAuthPath({ onboarding_complete: true }, "/income-academy/digital-products/pricing")).toBe("/income-academy/digital-products/pricing");
    expect(postAuthPath({ onboarding_complete: true }, "/income-academy/../admin")).toBe("/home");
  });

  it("ignores return paths that leave Bloom or lessons", () => {
    expect(postAuthPath({ onboarding_complete: true }, "https://evil.com")).toBe("/home");
    expect(postAuthPath({ onboarding_complete: true }, "//evil.com")).toBe("/home");
    expect(postAuthPath({ onboarding_complete: true }, "/lessons/..//evil.com")).toBe("/home");
    expect(postAuthPath({ onboarding_complete: true }, "/admin")).toBe("/home");
  });
});
