import { describe, expect, it } from "vitest";
import { BLOOM_INTRO_SCRIPT, introMarkup } from "./bloomIntro";

describe("bloom intro", () => {
  it("draws five petals and a heart for every app", () => {
    for (const app of ["main", "money", "income", "invest"] as const) {
      expect(introMarkup(app).match(/class="bi"/g)).toHaveLength(6);
    }
  });

  it("is safe to put inside a script tag and parses", () => {
    expect(BLOOM_INTRO_SCRIPT).not.toContain("<");
    expect(() => new Function(BLOOM_INTRO_SCRIPT)).not.toThrow();
  });
});
