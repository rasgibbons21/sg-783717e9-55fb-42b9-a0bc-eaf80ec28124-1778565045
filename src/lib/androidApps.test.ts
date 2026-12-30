import { describe, expect, it } from "vitest";
import { assetLinksFor } from "./androidApps";

describe("assetLinksFor", () => {
  it("lists Bloom Money with the existing listing's package and Play signing key", () => {
    const [statement] = assetLinksFor("money");
    expect(statement.target.package_name).toBe("app.shebloomswealth.mobile");
    expect(statement.target.sha256_cert_fingerprints[0]).toMatch(/^9A:D1/);
  });

  it("lists Bloom Income with its own package", () => {
    const [statement] = assetLinksFor("income");
    expect(statement.target.package_name).toBe("app.shebloomswealth.income");
    expect(statement.target.sha256_cert_fingerprints).toHaveLength(2);
  });

  it("lists Bloom Invest with its Play signing key and upload key", () => {
    const [statement] = assetLinksFor("invest");
    expect(statement.target.package_name).toBe("app.shebloomswealth.invest");
    expect(statement.target.sha256_cert_fingerprints[0]).toMatch(/^08:E3/);
    expect(statement.target.sha256_cert_fingerprints).toHaveLength(2);
  });
});
