import type { BloomAppId } from "@/lib/apps";

/**
 * The Google Play apps that open each Bloom subdomain full screen (Trusted Web Activities).
 * Android checks https://<subdomain>/.well-known/assetlinks.json against the app's package
 * and signing certificate before it hides the browser bar.
 *
 * fingerprints: the SHA-256 of every certificate that signs the app. Copy them from
 * Play Console > Test and release > App integrity > App signing (both the app signing key
 * and the upload key). An app with no fingerprints yet is left out of the file.
 */
export interface AndroidApp {
  packageId: string;
  fingerprints: string[];
}

export const ANDROID_APPS: Record<BloomAppId, AndroidApp> = {
  // A new Play listing. Fill in after the app is created in Play Console.
  income: {
    packageId: "app.shebloomswealth.income",
    fingerprints: [],
  },
  // Takes over the existing She Blooms listing, so it keeps that package and its Play signing key.
  // Add the new upload key's fingerprint once Google accepts the upload key reset.
  money: {
    packageId: "app.shebloomswealth.mobile",
    fingerprints: [
      "9A:D1:71:E5:C7:B3:FE:B6:D0:9D:42:C5:43:98:D9:12:62:7E:81:9E:B6:14:2A:67:08:DD:B5:A8:4D:5B:75:8A",
      "C5:56:12:9B:CE:19:29:BC:6C:CD:95:9C:82:2D:E6:FD:C3:93:03:D9:45:5B:4B:1C:CC:B3:BB:E2:A2:07:88:A5",
    ],
  },
};

/** The Digital Asset Links statements for one app's subdomain. */
export function assetLinksFor(app: BloomAppId) {
  const { packageId, fingerprints } = ANDROID_APPS[app];
  if (fingerprints.length === 0) return [];
  return [
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: { namespace: "android_app", package_name: packageId, sha256_cert_fingerprints: fingerprints },
    },
  ];
}
