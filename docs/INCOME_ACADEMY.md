# SheBlooms Income Academy and Bloom Product Lab

Built on branch `feature/income-academy`. Backup tag of the starting point: `backup/pre-income-academy` (main at c44a9f4).

## Audit summary (what was already there)

- Next.js 15 Pages Router, TypeScript, Tailwind, Supabase auth and Postgres with row-level security, Anthropic SDK for Pansy.
- Journey with 7 stages in `src/lib/journey/stages.ts`. Stage 5 "Increase Your Income" had 9 steps that linked to Ask Pansy, `/work-from-home`, the budget and a side hustle calculator.
- Lessons (`/lessons`), work-from-home tutorials, 15 money calculators on a shared engine, certificates drawn in the browser.
- Brand: cream, plum and pastel tiles, DM Sans and Playfair Display, Pansy poses and Ras's icons. The spec's green palette was a proposal; the existing brand is kept.

## Phase 1: what was added

Nothing existing was removed. Stage and step ids are unchanged.

| Route | What it is |
| --- | --- |
| `/income-academy` | Hub: welcome, Side Hustle Finder, continue, Pansy's picks, 18 course cards with search and filters, business tools, masterclasses, achievements |
| `/income-academy/finder` | 8 questions, 3 to 5 pathways with reasons and a "worth knowing" note. Rules only, no AI, no income claims |
| `/income-academy/[course]` | Course overview, lessons, final assessment, practical tool, workbook, checklist, recommended tools, project |
| `/income-academy/[course]/[lesson]` | Lesson player: objectives, sections, example, Pansy tip, mistakes, quick check, assignment (saved on the device), mark done |
| `/income-academy/[course]/assessment` | One question per lesson, 70% to pass, retakes allowed, completion celebration (flagship: Launch Bloom Product Lab / View My Certificate) |
| `/income-academy/[course]/workbook` | Printable workbook with her saved answers |
| `/income-academy/[course]/certificate` | Certificate PDF drawn in the browser, only once the course is complete |
| `/income-academy/tools/[id]` | 13 planners that go with the pathways (saved on the device, printable) |
| `/tools/content-calendar`, `/tools/launch-planner`, `/tools/business-expenses` | Business tools (saved on the device, CSV export where useful) |
| `/tools/calculators/startup-cost`, `product-revenue`, `pricing`, `pod-profit`, `freelance-rate`, `affiliate-sim` | Business calculators on the existing engine. The affiliate one is labelled as a hypothetical example |
| `/lab` | Bloom Product Lab landing page for now, linking only to tools that work |

Entry points: Learn tab, Home block (Side Hustles block now opens the Income Academy), journey stage 5 (finder, explore pathways, tools list), Learn page card, signed-out homepage section, Pansy's persona.

## Data

- Course content: `src/data/income-academy/courses/*.ts` (18 courses, 8 to 12 lessons each; the flagship has 12). Tests check every lesson is complete and that selling text makes no income promises.
- Progress: `src/lib/income-academy/useIncomeAcademy.ts`. Saved to the `income_academy_progress` table when it exists and she's signed in, otherwise on the device. Device progress is copied up the first time the account row is empty.
- Migration (additive, not yet run): `supabase/migrations/20261215_income_academy_progress.sql`. Until it runs, progress stays on the device and nothing breaks.
- Assignment answers and planner answers stay on the device by design.

## Environment

No new environment variables for phase 1. Builds need the existing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Pansy uses the existing `ANTHROPIC_API_KEY`.

## External dependencies

None added in phase 1. Masterclass dates and EverPitch sign-up links are empty until the team adds them in `src/data/income-academy/masterclasses.ts`; empty ones show "Date to be announced".

## Still to do (later phases)

- Phase 2: Bloom Product Lab first version (workspace, problem finder, idea scoring with "Insufficient Data" where data is missing, product builder, milestones).
- Phase 3: research providers through official APIs only, with "Not Available" for missing metrics.
- Phase 4 to 6: creation tools, plans and payments (not switched on without approval), admin, full testing and release. The `lab.shebloomswealth.app` subdomain and Play Store changes need approval first.

## Bloom Product Lab, phase 2 (first version)

Routes: `/lab` (landing and project list), `/lab/niches` (niche discovery), `/lab/project?id=` (workspace: Problems, Ideas, Build, Launch).

- Projects are saved on the device per signed-in member (`sbw-lab-v1:<userId|guest>` in localStorage). No new tables yet.
- Opportunity score (`src/lib/lab/model.ts`, `scoreProblem`) uses only what the member records: evidence notes, her pain and fit ratings, the number of similar products she counted, and whether she noted a gap. It shows "Insufficient Data" until it has 3 notes, both ratings and the count. No search volume, market size or trend figures are shown anywhere.
- Idea starting points are built from her own problem text and a list of formats. The AI idea generator waits on a checked Anthropic key.
- Milestones: Seed Planted, First Sprout, Growing Roots, Budding Creator, Product in Bloom, Ready to Launch, Blooming Entrepreneur.
- Still to come: account sync, AI ideas, keyword and competition research through official APIs, plans and payments, the lab subdomain.

## Bloom Product Lab plans (phase 5 start)

Plans and limits live in `src/lib/lab/plans.ts`:

| Plan | Price | Projects | Ask Pansy idea sessions a day |
|---|---|---|---|
| Free | $0 | 3 | 5 |
| Pro | $9.99 a month | 50 | 40 |
| Founding Member Lifetime | $49 once | 50 | 25 |

How it works:
- `/lab/plans` shows the plans. `/api/lab/plan` tells the page the member's plan and whether checkout is open.
- `/api/lab/checkout` starts Stripe Checkout (subscription for Pro, one-time payment for Founding). It never grants a plan itself.
- `/api/lab/stripe-webhook` checks Stripe's signature and writes the plan to `lab_membership`. The main `/api/stripe/webhook` ignores Lab purchases, so a Lab purchase never turns on the app's own Pro.
- Ask Pansy's daily limit follows the plan. The project limit is checked on the Lab pages; nothing is ever deleted when a limit is reached.
- In the Android app (payment provider `google_play`) the checkout buttons are hidden, to keep to Google Play's payment rules.

Safety switch: checkout only runs with a Stripe **test** key. A live key is refused until `LAB_PAYMENTS_LIVE=true` is set, and live webhook events are ignored until then.

Setup for test mode:
1. Run `supabase/migrations/20261215_lab_membership.sql` in the Supabase SQL editor (additive).
2. In Stripe, switch to test mode and create a product "Bloom Product Lab Pro" with a $9.99 monthly price, and "Bloom Product Lab Founding Member" with a $49 one-time price.
3. In Stripe test mode, add a webhook endpoint `https://shebloomswealth.app/api/lab/stripe-webhook` for `checkout.session.completed`, `customer.subscription.updated` and `customer.subscription.deleted`.
4. In Vercel (project sbw-playstore), add: `LAB_STRIPE_SECRET_KEY` (the `sk_test_` key), `LAB_STRIPE_PRO_PRICE_ID`, `LAB_STRIPE_FOUNDING_PRICE_ID`, `LAB_STRIPE_WEBHOOK_SECRET` (the endpoint's `whsec_` secret). Redeploy.
5. Buy each plan on `/lab/plans` with Stripe's test card 4242 4242 4242 4242.

Going live later: swap in live keys, prices and a live webhook secret, then set `LAB_PAYMENTS_LIVE=true`. Only after Ras approves.

## Pansy's web scan (Bloom Product Lab)

On each problem card, "Scan the web" has Pansy run a few web searches (Anthropic's web search tool, with the existing `ANTHROPIC_API_KEY`) for pages where people ask about the problem and for digital products already selling for it.

- Honesty: the server keeps only pages that really came back from the search, and drops anything with figures in it. The score is worked out in code (`src/lib/lab/webScan.ts`) from those pages: people asking (up to 40), how recent the pages are (up to 30), room to sell from the number of products found (up to 30). Fewer than 2 pages of people asking gives Insufficient Data. No search volumes or sales figures are shown, because none are measured.
- Sites whose terms don't allow their data to be collected for research (Etsy, Amazon) are blocked from the search.
- Caps that keep the cost down: at most 4 searches a scan; a scan of the same topic in the last 7 days comes from the saved copy and doesn't count; daily scans per member by plan (`scansPerDay` in `src/lib/lab/plans.ts`: Free 1, Founding 5, Pro 10); and a daily limit for everyone together (`LAB_SCAN_DAILY_MAX`, default 30).
- Model: `claude-opus-5-5` at low effort, with server-side fallbacks on. Change it with `LAB_SCAN_MODEL`.
- Setup: run `supabase/migrations/20261215_lab_scans.sql` in the Supabase SQL editor (additive). Until it runs, the scan answers "Web scans aren't switched on yet." and nothing is spent.
- Each scan's searches and tokens are logged in `lab_scans`, so the real cost can be checked.
