# She Blooms Wealth platform upgrade: report and deployment guide

Last updated 14 December 2026. Covers the upgrade from commit `a7358d5` to the phase six branch `feature/upgrade-p6`.

## 1. Audit of the app before the upgrade

- Next.js 15 (Pages Router), TypeScript, Tailwind, Supabase (auth, Postgres with row level security), Anthropic for Pansy, deployed on Vercel from `main`.
- Already working and kept: sign-up and sign-in, stock lessons and quizzes, simulated practice trading, trading journal, markets and scanner, broker reports with labelled affiliate links, budget planner, options payoff tool, news, leaderboard, admin pages, Google Play billing guard (premium is switched off, the app is free).
- Gaps the upgrade filled: no guided journey, no personal next step, money tools scattered, no progress rewards, lessons not grouped into beginner paths, certificates not tied to verified completion.

## 2. Improvements, by phase

| Phase | Commit | What it added |
|---|---|---|
| Journey with Pansy | `8670f50` | Welcome sign-up, assessment, first stages, badges, weekly challenge |
| One | `6f7c24c`, `c6d3651` | New homepage, seven-stage journey, seven-question onboarding, Pansy's six poses, Ras's icon set |
| Two | `230ce3b` | Dashboard, five-tab phone menu, twelve illustrated blocks, in-app reminders |
| My Journey | `a0189ad` | Bloom Garden banner, current-stage card, stage list |
| Three | `9b06e7e` | Fifteen calculators, goals, yearly bills, net worth history, currency on money tools |
| Four | `b198d61` | Bloom Garden, Bloom Points (no cash value), achievements, money challenges, daily page, weekly review, monthly report |
| Five | `d7ebb7c` | Long-term investing path (12), trading path (16), try-it-yourself explanations, learning progress, eight certificate types with PDF download |
| Six | this branch | Phone and accessibility fixes, personal Pansy guidance, link checks, this document |

## 3. Files changed in phase six

- `src/components/Layout.tsx`: public top bar fits a 375px phone.
- `src/pages/disclaimer.tsx`, `src/pages/delete-account.tsx`, `src/styles/globals.css`, `src/pages/journey/index.tsx`, `src/pages/reset-password.tsx`: colour contrast, link and button labels.
- `src/pages/api/ask-pansy.ts`, `src/pages/ask-pansy.tsx`: Pansy knows the member's stage, next task, chosen topics and currency; server errors no longer reach the screen.
- New: `src/lib/pansy/context.ts` (+ test), `src/config/links.test.ts`, `docs/UPGRADE_REPORT.md`.

For earlier phases, `git diff --stat a7358d5..d7ebb7c` lists every file.

## 4. New components (whole upgrade)

Journey: `JourneyHomeCard`, `GardenPlant`, `GardenBanner`, stage cards and task sheet. Home: `Dashboard`, `SignedInHome`, `SignedOutHero`, `NotificationBell`. Pansy: `PansyPose`, `PansySays`, `PansyAvatar`. Tools: calculator library pages and charts. Engagement: garden, achievements, challenges, today, reviews pages and `src/lib/engagement`. Learning: `ExploreBlock`, certificate catalog and `CertificateGenerator`. Phase six: `src/lib/pansy/context.ts`.

## 5. Database migrations

All additive; none drops or rewrites data.

| File | Status | Rollback |
|---|---|---|
| `supabase/migrations/20261213_broker_clicks_source.sql` | Run by Ras (Dec 13) | Not needed (adds a column) |
| `supabase/migrations/20261213_journey_progress.sql` | Not confirmed; the app saves on the device without it | Drop table `journey_progress` (loses saved journey progress) |
| `supabase/migrations/20261214_journey_seven_stages.sql` | Run by Ras (Dec 13) | `supabase/rollback/20261214_journey_seven_stages_rollback.sql` |

Phases two to six need no database change. Calculators, goals, garden, challenges and reviews save on the device. Journey progress saves to the account when `journey_progress` exists, and on the device otherwise.

Row level security: every table has it on. Members can read and change only their own rows. `certificates_issued` has a read-own policy only, so certificates can be created only by the server after it checks real completion records.

## 6. Environment variables (names only, set in Vercel)

Required: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`.

Features: `FMP_API_KEY`, `FINNHUB_API_KEY` (market data), `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (rate limits), `RESEND_API_KEY` (email), `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `CRON_SECRET` (push reminders), `ADMIN_USER_IDS`, `ADMIN_PASSWORD` (admin), `NEXT_PUBLIC_GA_MEASUREMENT_ID`, `NEXT_PUBLIC_LOGO_DEV_KEY`, `NEXT_PUBLIC_CINDERVAULT_CAPITAL_URL`, `GOOGLE_PLAY_SERVICE_ACCOUNT_KEY`, `GOOGLE_PLAY_PACKAGE_NAME`.

Off by design (the app is free): `NEXT_PUBLIC_PREMIUM_ENABLED`, `NEXT_PUBLIC_PAYMENT_PROVIDER`, `NEXT_PUBLIC_PREMIUM_PRICE_MONTHLY`, `NEXT_PUBLIC_PREMIUM_PRICE_YEARLY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_ALLOWED_PRICE_IDS`.

Only `NEXT_PUBLIC_*` values reach the browser. Service-role and API keys stay on the server.

## 7. Testing results (phase six)

- Type check, lint: clean. Unit tests: 70 files, 882 tests pass (calculations, journey logic, Bloom Points with no duplicates, badges, certificates, Pansy context, links). Production build: passes.
- Links: every journey task and all 235 internal links in the code open a real page.
- Phone layout (375px) and accessibility (axe, WCAG 2 A and AA, serious and critical): 71 pages checked signed out and signed in. First pass found 8 pages with a too-wide top bar and 5 accessibility problems; all fixed, second pass clean.
- Sign-in and permissions: protected pages send visitors to sign-up; protected APIs require a signed-in member; admin APIs require an admin; Stripe webhook checks its signature; certificates are issued only after a server check.
- Signed-in checks ran locally with a test session and device storage. Account storage was checked live only signed out, because there is no member login for testing.

## 8. Screenshots

In the project files under `sbw-previews/` (phase five and six) and `she-blooms/journey-preview/`.

## 9. Outstanding issues and dependencies

- The legal pages (terms, privacy, disclaimer) still call the app "Bloom". Changing legal wording is left to Ras.
- Push reminders need `VAPID_*` keys and the cron; without them, reminders are in-app only.
- Market pages depend on FMP and Finnhub; when they fail, pages show an error state rather than made-up prices.
- `/api/stripe/create-checkout-session` returns an error when called, because Stripe has no key. It is unused while the app is free.

## 10. Deployment

1. Run any new SQL in Supabase (none for phases two to six).
2. `git checkout main && git merge --ff-only <commit> && git push origin main`. Vercel builds and deploys production.
3. Check the deployment state on GitHub or Vercel, then open shebloomswealth.app and check the changed pages.

## 11. Rollback

- Code: in Vercel, open Deployments and use "Promote to production" (instant rollback) on the previous deployment. Or `git revert <commit>` on `main` and push. Previous live commits are listed in section 2.
- Database: run the matching file in `supabase/rollback/`. Device-saved data is unaffected.

## Project checklist

| Item | State |
|---|---|
| Phases one to five | Done and live |
| Phase six checks and fixes | Done, waiting on Ras's go-live |
| Legal pages wording | Outstanding, Ras's call |
| Push reminders keys | Outstanding, optional |
| Live check of account-saved journey with a real member | Outstanding, needs a test member login |

## Final acceptance criteria

Met and tested: registration and sign-in kept; Pansy welcomes her; assessment saves; a starting stage is recommended; all seven stages open; every task has a working destination; Continue My Journey opens the right task; twelve blocks work; calculators validate input; garden follows real progress; Bloom Points cannot be duplicated; badges earned from real actions; stages can be skipped; lessons and simulated trading work; Pansy gives guidance in context; certificates generated from verified records; phone layouts tested; no secrets in browser code.

Partly verified: progress persisting across logout and login on the account (works on device; account path not tested live); notification preferences (in-app reminders only; push needs keys).
