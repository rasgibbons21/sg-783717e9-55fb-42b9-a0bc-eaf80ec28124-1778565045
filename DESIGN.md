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

## Color

| Token | Hex | Role |
|---|---|---|
| `--bloom-page` | #F7F6FA | Page background |
| `--bloom-surface` | #FFFFFF | Panels, rows, inputs |
| `--bloom-ink` | #1C1426 | Headings and body text (16.6:1 on page) |
| `--bloom-quiet` | #5E5668 | Secondary text (6.5:1 on page) |
| `--bloom-line` | #E4E0EA | Borders and dividers |
| `--bloom-plum` | #5A1446 | Primary: buttons, links, selected states (white text 12.9:1) |
| `--bloom-lilac` | #EEE6F4 | The one tinted block per page (hero panel, selected chip fill) |
| `--bloom-earned` | #1F7A4D | Money earned, done ticks, success (5.3:1 on white) |
| `--bloom-error` | #B3362F | Errors |

No gradients, no glass, no second accent. Dark mode: not offered yet.

## Typography

- Headings: Bricolage Grotesque, 600, letter-spacing -0.02em.
- Body and UI: Figtree, 400 and 600.
- Scale (px / line height): 13/18 small print, 15/22 UI, 17/28 body, 20/28 lead, 24/30 h3, 32/38 h2, 44/48 h1 mobile, 60/62 h1 desktop.
- Body lines stay under 70 characters. Sentence case everywhere. No all-caps labels, no eyebrows above every heading.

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

- Icons: lucide, 1.75 stroke, 20px, ink or plum. No emoji as icons.
- Pansy's photo is the only person image, used small beside her words. No stock photos.
