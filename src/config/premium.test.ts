import { describe, expect, it } from "vitest";
import { canUse } from "./premium";

describe("premium entitlements", () => {
  it("lets everyone use everything while premium is off", () => {
    expect(canUse("optionsTool", "free", false)).toBe(true);
    expect(canUse("journalReport", "free", false)).toBe(true);
  });

  it("keeps premium features for paying members once premium is on", () => {
    expect(canUse("optionsTool", "free", true)).toBe(false);
    expect(canUse("optionsTool", "desk", true)).toBe(true);
    expect(canUse("journalReport", "pro", true)).toBe(true);
  });
});
