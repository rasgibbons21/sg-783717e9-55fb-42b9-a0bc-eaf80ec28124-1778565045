# Bloom Income and Bloom Money on Google Play

## The plan

- **Bloom Money takes over the existing She Blooms listing** (package `app.shebloomswealth.mobile`). That listing was renamed "She Blooms: Budget & Savings" with budgeting screenshots on Dec 26, so it already is the budget app; a second budget listing would look like a duplicate to Google, and the existing listing keeps its downloads and reviews.
  - The signing key used for the last build is lost. Play keeps the real app signing key, so the fix is an **upload key reset** in Play Console, not a new app.
  - Once the new build is live, people who have the current app get Bloom Money. The lessons and trading tools stay on shebloomswealth.app.
- **Bloom Income gets a new listing** (package `app.shebloomswealth.income`).
- Both apps are Trusted Web Activities: the Play app opens the subdomain full screen. Content changes ship from Vercel with no new app build.

## What's in the repo

| What | Where |
| --- | --- |
| Web manifest per app (served at `/manifest.json` on each subdomain) | `public/apps/income/manifest.json`, `public/apps/money/manifest.json` |
| App icons (any + maskable) | `public/apps/<app>/` (rebuild with `node scripts/build-bloom-app-icons.mjs`) |
| Android app links (`/.well-known/assetlinks.json` per subdomain) | `src/lib/androidApps.ts`, `src/pages/api/assetlinks.ts`, rewrite in `src/middleware.ts` |
| Play listing text and form answers | `play-store/bloom-<app>/listing.md` |
| Play icon (512), feature graphic (1024x500), phone screenshots | `play-store/bloom-<app>/` |
| Bubblewrap settings, if you build with the CLI instead of PWABuilder | `android-apps/bloom-<app>/twa-manifest.json` |
| Privacy policy covering all three apps | `/privacy` on every subdomain |
| Account deletion page | `/delete-account` on every subdomain |

## Steps in Play Console (Ras)

Merge and deploy first, because PWABuilder reads each app's manifest from the live site.

### Bloom Money (existing listing)

1. On pwabuilder.com, enter `https://money.shebloomswealth.app`, choose Package for stores > Android, and set: package ID `app.shebloomswealth.mobile`, app name Bloom Money, version code 35, version name 2.0.0, signing key "New". Download the zip and keep it somewhere safe: it holds the new key and its passwords.
2. Make the upload certificate from the key in the zip (alias and password are in `signing-key-info.txt`):
   `keytool -export -rfc -keystore signing.keystore -alias <alias> -file upload_certificate.pem`
3. Play Console > Test and release > App integrity > App signing > Request upload key reset, and upload `upload_certificate.pem`. Wait for Google's email saying the new key is active.
4. Create a production release with the `.aab` from the zip.
5. Update the store listing from `play-store/bloom-money/listing.md` (title, short and full description). The Dec 26 budgeting screenshots can stay.
6. Send Claude the new upload key's SHA-256 from App integrity, to add to `src/lib/androidApps.ts`.

### Bloom Income (new listing)

1. Play Console > Create app: Bloom Income: Side Hustles, App, Free.
2. On pwabuilder.com, enter `https://income.shebloomswealth.app` and package with ID `app.shebloomswealth.income`, version code 1, version name 1.0.0, signing key "New". Keep the zip safe.
3. Upload the `.aab` to Internal testing first. This turns on Play App Signing.
4. Send Claude both SHA-256 fingerprints from App integrity (app signing key and upload key). They go in `src/lib/androidApps.ts` and in the main site's `public/.well-known/assetlinks.json`; until they're live the app shows a browser bar.
5. Fill in the listing, graphics and forms from `play-store/bloom-income/listing.md`. In App access, give the review account (review@shebloomswealth.app) and its password.
6. If the developer account is a personal account, Google asks for a closed test with 12 testers for 14 days before production. An organization account skips this.
