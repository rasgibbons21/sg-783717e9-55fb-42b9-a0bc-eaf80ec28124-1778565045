# Bloom apps design system

For the small She Blooms Wealth apps (Bloom Income first, then Bloom Money and Bloom Invest).
The main shebloomswealth.app keeps its own theme. Every Bloom app page sits inside `.theme-bloom`,
which sets the tokens below; pages use the token names, never raw values.

References compared (Dec 19 2026): maven.com (course marketplace: list rows over cards, quiet hairlines,
numbers only where they mean something) and gumroad.com (first-sale language, one loud colour, flat shapes,
plain words). UXKIN was not reachable, so these two were looked at directly.

Direction: a bright, cool page where the brand plum does the talking and green appears only where money
is earned. Plain grotesk type, no serif display, no cream. The hero of each app is the app itself
(Bloom Income opens on the first finder question), not a picture of it.

## Color ("Bold Bloom", Dec 25 2026)

The whole She Blooms Wealth family (main site, Bloom Money, Bloom Income, Bloom Invest) now shares one bold look:
white page, deep jade for structure, coral for the loud call to action, sunshine for wins.
Token names are kept from the older plum look so pages did not need rewriting: `--bloom-plum` holds jade.

| Token | Hex | Role |
|---|---|---|
| `--bloom-page` | #F7F8F6 | Page background |
| `--bloom-surface` | #FFFFFF | Panels, rows, inputs |
| `--bloom-ink` | #10211C | Headings and body text |
| `--bloom-quiet` | #4A5752 | Secondary text |
| `--bloom-line` | #E1E6E3 | Borders and dividers |
| `--bloom-plum` | #0E5A4A | Jade. Buttons, links, selected states (white text 8:1) |
| `--bloom-lilac` | #D6F5E3 | The tinted block (mint in Bloom Money, #FFE3DB coral tint in Bloom Income, #FFF2C2 sunshine tint in Bloom Invest) |
| `--bloom-coral` | #FF6B4A | `.bloom-cta`: the main call to action, always with ink text (5.6:1) |
| `--bloom-sun` | #FFD24D | Wins, streaks, highlights, with ink text |
| `--bloom-earned` | #1F7A4D | Money earned, done ticks, success |
| `--bloom-error` | #B3362F | Errors |

No gradients, no glass. Dark mode: not offered yet.

## Typography

- Headings: Bricolage Grotesque, 800, letter-spacing -0.025em.
- Body and UI: Inter, 400, 600 and 700.

## Spacing and layout

- 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- Sections: 64px apart on phones, 96px on desktop. Content width 1120px, text columns 640px.
- Left aligned. Lists of things (pathways, lessons) are rows with hairlines, not grids of identical cards.

## Shape and depth

- Radius by size: 8px inputs, chips and buttons; 14px rows and small panels; 24px the one hero panel.
- No drop shadows. Depth comes from the lilac block and 1px lines.

## Components

- Primary button: plum fill, white text, 44px tall, 8px radius. Hover darkens 8%. Focus: 2px plum ring, 2px offset. Disabled: 40% opacity.
- Secondary button: white fill, 1px ink line, ink text.
- Quiet link: plum text, underline on hover and focus.
- Chip (choices): white, 1px line; selected keeps white with a plum border, plum text and a tick (it sits on the lilac panel).
- Row: white, 1px line, 14px radius; title, one line of plain detail, facts on the right on desktop and below on phones.
- Header: wordmark left, three links, sign-in on the right. On phones the links sit in a scrolling row under the wordmark.
- Footer: one line saying the app is part of the She Blooms Wealth academy, then legal links.

## Imagery and icons

- Logos (Dec 30 2026): one pansy family in `public/brand/`, always through `BloomMark`. She Blooms Wealth is the violet pansy, Bloom Money the jade pansy with a coin, Bloom Income the coral pansy on rising stems, Bloom Invest the jade and coral pansy with a rising line, on sunshine. After changing one, run `node scripts/build-icons.mjs`.
- Icons: lucide, 1.75 stroke, 20px, ink or plum. No emoji as icons.
- Pansy is the pansy-flower mascot (Dec 2026 art), always through `PansyPose` or `PansyAvatar`: she breathes and blinks when idle, bobs while she answers (`mood="talking"`), hops when tapped, and the waving pose plays a short wave the first time she is seen. Call `cheerPansy()` when someone reaches a goal and she pops up to celebrate. Only person-like image on the site. No stock photos.

## Home screens (fintech pattern, Dec 25 2026)

From the fintech design guide Ras chose (qubstudio.com/blog/fintech-app-design). The same order is used in
She Blooms Wealth, the CinderVault Toolkit and the Academy's My Desk; each keeps its own brand colours.

1. One panel in the brand colour answers one question with one large number. For She Blooms Wealth that is
   "Left to spend until payday" (`MoneyPanel`). Three supporting figures sit under it.
2. Four quick actions for the things people come back to do.
3. One next step, with one button.
4. A simple bar view of where the money or time went. Bars start at zero and carry their values.
5. Everything else as compact rows or a small icon launcher, never a wall of large tiles.

- A figure is never invented. With no data, the panel says what it will show and how long set-up takes.
- Example numbers always carry the word "Example".
- What we ask for, and never ask for, is stated on the front page before sign-up.
- Labels are sentence case. No small capitals above headings.
- Coral stays reserved for the one main action on a screen.
