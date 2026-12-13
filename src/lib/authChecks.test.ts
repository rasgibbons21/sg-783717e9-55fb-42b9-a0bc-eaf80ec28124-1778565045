import { describe, expect, it } from "vitest";
import { friendlyAuthError, isValidEmail, passwordOk } from "./authChecks";

describe("sign-up checks", () => {
  it("accepts ordinary emails and rejects broken ones", () => {
    expect(isValidEmail("pansy@example.com")).toBe(true);
    expect(isValidEmail(" pansy@example.co.uk ")).toBe(true);
    expect(isValidEmail("pansy@example")).toBe(false);
    expect(isValidEmail("pansy example.com")).toBe(false);
  });
  it("needs 8 characters with a letter and a number", () => {
    expect(passwordOk("bloom2026")).toBe(true);
    expect(passwordOk("bloomwealth")).toBe(false);
    expect(passwordOk("12345678")).toBe(false);
    expect(passwordOk("b1oom")).toBe(false);
  });
  it("gives kind words for known errors", () => {
    expect(friendlyAuthError("User already registered", "signup")).toMatch(/already has an account/);
    expect(friendlyAuthError("Invalid login credentials", "login")).toMatch(/don't match/);
    expect(friendlyAuthError(undefined, "login")).toMatch(/couldn't sign you in/);
  });
});
