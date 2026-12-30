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
  // A new Play listing: Play's app signing key, then the PWABuilder upload key.
  income: {
    packageId: "app.shebloomswealth.income",
    fingerprints: [
      "AF:BA:37:42:28:58:58:59:2A:FE:73:E8:CB:05:F3:1C:3D:1B:BC:E1:E0:3E:27:B0:84:65:48:B5:69:2C:09:DE",
      "FB:15:EA:35:11:9A:CF:1C:03:B7:ED:E3:C4:AA:5D:BF:1B:57:38:71:B3:52:24:12:79:31:91:CB:43:60:77:DB",
    ],
  },
  // Takes over the existing She Blooms listing, so it keeps that package and its Play signing key.
  // The last fingerprint is the new PWABuilder upload key (Dec 27 upload key reset).
  money: {
    packageId: "app.shebloomswealth.mobile",
    fingerprints: [
      "9A:D1:71:E5:C7:B3:FE:B6:D0:9D:42:C5:43:98:D9:12:62:7E:81:9E:B6:14:2A:67:08:DD:B5:A8:4D:5B:75:8A",
      "C5:56:12:9B:CE:19:29:BC:6C:CD:95:9C:82:2D:E6:FD:C3:93:03:D9:45:5B:4B:1C:CC:B3:BB:E2:A2:07:88:A5",
      "65:15:C3:DC:E4:95:4F:F4:C4:A7:25:EE:8A:D3:DA:BA:CC:AE:D9:43:96:2C:D4:55:58:A0:28:33:80:68:BD:18",
    ],
  },
  // A new Play listing: Play's app signing key, then the PWABuilder upload key.
  invest: {
    packageId: "app.shebloomswealth.invest",
    fingerprints: [
      "08:E3:42:52:AF:1D:3F:1A:DE:13:C2:87:1F:42:C9:E4:C9:3D:FF:FD:98:A7:38:F8:DE:86:E8:A8:F6:C1:1F:F4",
      "BC:38:8C:9C:CE:56:EA:60:4B:1A:E6:C2:B1:03:7F:DC:FF:7B:54:CA:C6:2D:0D:4E:D0:10:B1:5D:F6:2E:A2:A5",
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
