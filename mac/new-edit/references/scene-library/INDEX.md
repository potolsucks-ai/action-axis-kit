# Scene library - pick a recipe for EVERY graphic cue

Each recipe is a full build spec learned from real top-tier work (Vox, Johnny Harris, Ali Abdaal, FT / Bloomberg / Economist data teams, Apple, School of Motion, Bart_VFX, dnyxstudios) and from what OUR clients approved or rejected (`LESSONS.md`).
Read the recipe file before mocking up or building the scene: layout in px, beat table in frames, easing, camera, premium DO / slop DON'T, 3 variants, SFX.

**How to use (rule 16):** every graphic cue in `cues.json` gets `"recipe": "<id>"`, `"variant": "A"|"B"|"C"` and `"ref"` (the recipe reference URL it copies, or a still). `real_media: required` = the cue also needs `"asset"` (the real screenshot / photo / map / B-roll file); no file = ask the client (missing-assets list), never invent a stand-in. `aa_variety.py` checks all of this.
Same recipe max 3 times per video, never the same recipe + variant twice. Client kit colours and fonts always win over the recipe's colour roles.

Gap: only 2 overlay recipes so far (the 10 % on-A-roll share). For other overlays use the overlay variants inside the recipes and devices 13-15 in `animation-ideas.md`; keep heads clear.

## Data and numbers

| id | scene | kind | real media | use when the host says... |
|---|---|---|---|---|
| [allocation-split-bar](data/allocation-split-bar.md) | Part-of-whole / allocation (split bar, waffle or blocks, never a pie) | full | optional | the host splits one whole into shares |
| [bar-chart-build](data/bar-chart-build.md) | Bar chart that builds on the words | full | optional | the host walks through 2-5 values of the same kind, one after another |
| [before-after-comparison](data/before-after-comparison.md) | Before vs after / A vs B comparison | full | optional | the host contrasts two states or two options with numbers or facts |
| [big-number-counter](data/big-number-counter.md) | Big number (one key figure, counted on the word) | full | optional | the host lands one figure that is the point of the sentence |
| [line-chart-annotated](data/line-chart-annotated.md) | Line / growth chart with annotation | full | optional | the host describes change over time and one moment in it |
| [map-route-region](data/map-route-region.md) | Map with route or highlighted region | full | required | the host names a place, a move, a trade route or a market |
| [money-breakdown-receipt](data/money-breakdown-receipt.md) | Money breakdown / receipt / cost stack (waterfall) | full | optional | the host adds up or takes apart a sum of money step by step |
| [ranking-top-n](data/ranking-top-n.md) | Ranking / leaderboard / top-N | full | optional | the host names an order |
| [ratio-dot-grid](data/ratio-dot-grid.md) | Percentage / ratio as a unit grid ("1 in 100") | full | optional | the host gives a share, a rate or odds that the viewer should feel as people or things |
| [timeline-years](data/timeline-years.md) | Timeline / years | full | optional | the host walks through dated events or a span of years |

## Story and text

| id | scene | kind | real media | use when the host says... |
|---|---|---|---|---|
| [chapter-title](story/chapter-title.md) | Chapter or section title | full | optional | the host moves into a new named part of the video |
| [definition-term](story/definition-term.md) | Definition of a term | full | optional | the host stops to define a word the viewer may not know, or a word he uses in a special way |
| [document-page-highlight](story/document-page-highlight.md) | Document or book page with highlighted lines | full | required | the host quotes or points to a specific line inside a real document: a book, a study, a report, a contract, a letter, a tax form, a law, a shareholder... |
| [framework-diagram](story/framework-diagram.md) | Framework or model diagram (loop, pyramid, pillars, flow) | full | optional | the host explains how parts relate as a structure |
| [headline-article-highlight](story/headline-article-highlight.md) | Headline / news clipping / article highlight (real article) | full | required | the host cites the news or an article as proof |
| [kinetic-key-line](story/kinetic-key-line.md) | Kinetic key line (the one sentence that matters) | full | none | the host says the one sentence the whole section hangs on, usually a turn or a verdict |
| [list-build](story/list-build.md) | List or checklist that builds item by item | full | optional | the host names 3-6 things of the same kind, one after another, or recaps them |
| [myth-vs-fact](story/myth-vs-fact.md) | Myth vs fact / wrong vs right | full | optional | the host sets a common belief against the truth, or the wrong way against the right way |
| [question-card](story/question-card.md) | Question or hook question | full | none | the host asks the viewer a question to think about, or poses the question the video or section will answer |
| [quote-testimonial](story/quote-testimonial.md) | Quote or testimonial from a real person | full | optional | the host repeats what a named person said or wrote, or a client/customer result |
| [step-process](story/step-process.md) | Step-by-step process / how-to | full | optional | the host explains an ordered method where each step leads to the next |

## Real things, app screens and overlays

| id | scene | kind | real media | use when the host says... |
|---|---|---|---|---|
| [app-ui-zoom-callout](real/app-ui-zoom-callout.md) | App / software UI with zoom-in callout | full | required | host names a feature, button, setting or number inside a real app - "so you click Export here", "this toggle is the whole trick", "look at the cost co... |
| [broll-type-overlay](real/broll-type-overlay.md) | B-roll with a type overlay | full | required | host makes a short, quotable statement while real footage of the topic plays - "Tokyo, 2019 |
| [dashboard-key-number](real/dashboard-key-number.md) | Dashboard / analytics screen with the key number highlighted | full | required | host cites a real metric from a real dashboard - "Stripe showed $41,200 that month", "YouTube Studio says 2.3 million views", "our churn dropped to 3 ... |
| [email-notification](real/email-notification.md) | Email / inbox / notification | full | required | host talks about a real message arriving or an inbox state - "I got an email from Stripe saying...", "my inbox was 4,000 unread", "the rejection email... |
| [overlay-lower-third](real/overlay-lower-third.md) | Overlay on the host - lower-third / name or key-term label | overlay | optional | the host appears for the first time ("I'm Mark, I'm a CPA"); a guest speaks for the first time; he coins or defines a key term ("this is called the ca... |
| [overlay-side-panel-list](real/overlay-side-panel-list.md) | Overlay on the host - side panel that builds a short list | overlay | optional | host lists 2-5 short items while staying on camera - "you need three things: cash, time and a buyer", "the four accounts are...", "step one, step two.... |
| [person-intro](real/person-intro.md) | Person intro (real photo + name + role) | full | required | host introduces someone who is not on camera - "I called Sam Altman's old co-founder", "my first mentor, a guy called Dave", "Morgan Housel says...", ... |
| [phone-message-thread](real/phone-message-thread.md) | Phone mockup with a message thread / DMs | full | required | host quotes a real conversation - "she texted me at 2 a.m.", "a client DM'd me asking...", "my co-founder sent this", "the reply was one word", "I got... |
| [photo-stack-collage](real/photo-stack-collage.md) | Real photo stack / collage of real photos | full | required | host lists real moments, places or people - "I've lived in Lisbon, Bali and Dubai", "the first office was a garage", "we did 40 events that year", "my... |
| [product-showcase](real/product-showcase.md) | Product showcase (real product shot) | full | required | host names a real physical or digital product - "I use the Sony A7 IV", "this is the notebook I write in", "the M4 MacBook changed my workflow", "our ... |
| [social-post-real](real/social-post-real.md) | Real social post (X / LinkedIn / Instagram) shown for real | full | required | host cites a post - "Naval tweeted...", "this LinkedIn post got 2 million views", "a founder posted this last week", "the top comment said...", "Elon ... |
| [website-scroll-tour](real/website-scroll-tour.md) | Website scroll / page tour | full | required | host talks about a real website or landing page - "go to their homepage", "look how they sell it", "the pricing page says...", "scroll down and you'll... |

**House look:** [SOFT-WHITE-UI.md](SOFT-WHITE-UI.md) — owner-picked soft white UI style; 6 built templates.
