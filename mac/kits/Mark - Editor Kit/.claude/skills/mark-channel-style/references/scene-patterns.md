# Scene patterns: Mark Edler, CPA

Mark's videos are list-style education: **hook > roadmap teaser > point 1..N > recap > CTA**. Each point in the script follows the same
four beats (see the script outline in the Cashflow example): sub-hook ("Reason #1 is ..."), a story or example from his clients, the deeper
explanation, and "the number to watch / what to change". No offer or sales scene; a mid-video plug happens only when the recording has
one (8 Levels: the "Exit Ready" e-book after level 3).

Mix: ~70 % full-screen stage scenes, ~30 % overlay cards over the host. Full-screen scenes longer than 7 s carry a facecam PiP
(440 x 540, rounded 34 px, right side, x ~1420-1860, y ~560; no shadow, no ring glow).

## Layout grid (full-screen scene)

- Kicker x 150 / y 150, title x 146 / y 236, content from y 330 to y 1000, left margin 150.
- With a PiP the content is 150 to ~1400 px wide; without, 150 to 1770. Flow nodes squeeze left of the PiP.
- One idea per scene. Generous empty space; nothing touches the edges.

## Hook (highest effort; the client previews it)

- **Open on the host**, not on an animation; caption lines over him, one at a time.
- 4-7 quick beats, each a different practical visual. What was built:
  - Cashflow: profit bars every year vs "Cash in the bank $0"; name tag "Mark Edler - CPA - hundreds of business owners"; disclaimer pill;
    "5 reasons ... cash crisis mode" with the 5 roadmap cards blurred; a P&L ledger flipping to -$120,000; the 5 reason cards.
  - 9 Ways: host + captions with a red-pen underline under "pay less in taxes"; rule documents (IRC section cards) with AMENDED stamps and a
    document flood ("More complex, not less."); a phone with a real short-video UI swiping through bad tax tips, red-pen X; a CPA licence
    card with the live host as the photo, CPA seal, team avatars, "Hundreds of clients" grid, "Taxes saved" meter; the 3 x 3 roadmap of
    the 9 ways, names blurred, way 1 unblurs on "Let's jump in".
  - 8 Levels: host + caption lines + red-pen underline; an 8-step staircase with a struck "$0" tag at level 1 and a circled "$ millions" at
    level 8; the CPA licence card + "200+ M&A deals" counter + Buyers <-> Sellers; 8 level cards (names blurred, revenue bands sharp);
    host + disclaimer sheet with red-pen ticks; a "Work with Mark" card; level 01 unblurs.
- Tight pauses (every word still finishes). Hook graphics can be denser than the body.

## Roadmap (cumulative blur)

- Grid of N cards: number (Emerald / Red Pen), name (Deep Teal). Only the **names** are blurred (Gaussian Blur ~18-26), never the whole card.
- At "Strategy number N" / "Level N": a roadmap beat. Covered ways **1..N-1 stay sharp**, way **N unblurs**, its card fills Lamp Amber, a
  red-pen circle goes round it; ways **N+1..** stay blurred. (9 Ways note: "01 comes 2-9 blurred; 2 comes, 1 already unblurred, 2 unblurs,
  rest blurred".)
- Reusable: `roadmapGrid(c, tIn, step, focus, tFocus)` + precomps `RM_card_N` (9 Ways `build_hook.jsx` / `build_body.jsx`);
  8 Levels `parts.jsx` (cumulative 8-level grid) and `TPL.level`.
- Outro recap: all ways sharp, title, pill "Links below".

## Templates (data-driven, `TPL.*` in `ae/build_body.jsx`)

| Template | When | Look |
|---|---|---|
| `flow` | money or entity relationships | Card nodes 330 x 140, 3 px Deep Teal border, Emerald arrows drawn on, Amber pill labels beside the line (on the line only for long horizontal edges, above short ones, right of vertical ones), optional stamp bottom-left |
| `compare` | A vs B, wrong vs right | Two cards; the good one Amber 5 px border + check disc; the bad one red ring X |
| `bars` | amounts, savings, rates | Walnut labels, track `#EAE4D7`, fill Emerald / Amber / Red, value at the bar end (inside if long) |
| `checklist` | requirements, steps | Amber check discs (or red X rings) + 38 px rows, each row on its spoken word, optional pill |
| `timeline` | years, quarters, "plan early" | Deep Teal axis drawn on, tick dots, Amber markers with pills |
| `overlay` | short lists, definitions over the host | Corner card (bottom-left), kicker + up to 4 rows (transparent comp, V3) |
| `caption` | one key line over the host | White 56 px Medium, bottom centre, soft dark scrim |
| `cta` | "check the links below" | See CTA below |
| `roadmap` / `level` | each new way / level | Cumulative roadmap beat |
| `price` (8 Levels) | "what it's worth" | Revenue / SDE / EBITDA chip, multiple scale growing from the low to the high multiple as he says them, worked example only if he says it |
| `pyramid`, `grid` (8 Levels) | org layers, many units | |
| `outro` / `outro_host` | the end | recap of all ways; or host + comment card, Subscribe, links + arrow (8 Levels) |

Cashflow's practical number scenes (`ae/viz_lib.jsx`, `ae/viz2_lib.jsx`) are good models when the body deserves more than the templates:
16 month blocks filling ("16 months"), a red cash-cycle ring counting to 180+ days, a gauge with the 0-10 % zone, 12 months of revenue with
July towering, a $ coin travelling a dashed track (cash conversion cycle), a cash-balance line with high / low seasons, CapEx dropping onto
the balance sheet, a free-cash-flow waterfall, a 30-year axis, revenue vs fixed / variable cost bars, EBITDA / debt service = DSCR built
term by term, and the cash-cycle timeline that shrinks from 60 to 5 days.

**Never a card with just a number or a sentence on it.** Show the thing (document, UI, flow, chart).

## Problem / fix

Two scenes: "The problem" (e.g. C-corp > real estate > sale > you, red stamp "Taxed twice on the same sale") then "The fix" (C-corp > rent
> LLC > you, amber stamp "Taxed once"). From the 9 Ways note on 8:55.

## Real UI

When he names a platform (TikTok, a bank app ...), show a faithful recreation of its real UI (tabs, creator, like / comment / share rail,
caption, progress bar), not boxes. 9 Ways precomp `TT_FEED`.

## CTA (end, or wherever he says it)

Overlay card bottom-centre over the host: kicker "Want to learn more?" (Walnut), line "Check the links below" (Bold, Deep Teal) with a
red-pen underline, an Amber disc with a Deep Teal down-arrow that keeps gently bobbing (linear loop) until the end. Cap clicks on the card
and the arrow. 8 Levels also had a "Work with Mark" card in the hook.

## Effort

Hook: high effort. Body: medium by default (data-driven templates, consistent and clean, not bespoke per line), unless the senior editor
says otherwise. Cashflow's body got bespoke visuals after notes; 9 Ways' body was a "low-priority delivery" at medium effort.
