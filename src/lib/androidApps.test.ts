import { describe, expect, it } from "vitest";
import { assetLinksFor } from "./androidApps";

describe("assetLinksFor", () => {
  it("lists Bloom Money with the existing listing's package and Play signing key", () => {
    const [statement] = assetLinksFor("money");
    expect(statement.target.package_name).toBe("app.shebloomswealth.mobile");
    expect(statement.target.sha256_cert_fingerprints[0]).toMatch(/^9A:D1/);
  });

  it("leaves out an app that has no fingerprints yet", () => {
    expect(assetLinksFor("income")).toEqual([]);
  });
});
