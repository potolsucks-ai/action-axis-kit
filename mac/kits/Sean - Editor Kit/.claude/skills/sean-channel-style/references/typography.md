# Sean - typography

Two families only.

| Use | Font (PostScript name) | Size @1920x1080 | Tracking | Colour |
|---|---|---|---|---|
| Big numbers / counters | Montserrat ExtraBold (`Montserrat-ExtraBold`) | 96-150 px (hero 210 px for "98%") | -30 | Simply Green (positive) or Off White |
| Headlines / lesson titles | Montserrat ExtraBold | 60-92 px (lesson card 76-84) | -25 | Off White |
| Secondary headline / card heads | Montserrat Bold (`Montserrat-Bold`) | 44-64 px | -20 | Off White |
| Kicker (small caps label above a title) | Inter Bold (`Inter-Bold`), ALL CAPS | 22-32 px | +220 | Simply Green |
| Body labels, chips, notes | Inter SemiBold / Bold | 24-42 px | -5 to 0 | Off White / Green |
| Small axis/day/month labels | Inter Medium (`Inter-Medium`) | 22-28 px | +20 to +40 | Off White @ 45-55% |
| Captions (subtitles) | Inter Bold | 56 px | -10 | Off White |

**Montserrat must be installed** (Google Fonts, free). Inter ExtraBold is the fallback only if Montserrat is missing on a
machine - fix the install rather than shipping the fallback.

## Rules

- **Hierarchy per scene:** kicker -> title -> one sub line -> the visual. Never two titles.
- **Sentence case** for titles and labels. ALL CAPS only for kickers (e.g. `LESSON 03`, `PROSPECT THEORY`) and tiny stamps.
- **Line length:** titles max ~32 characters per line, max 2 lines. Captions one line (break long sentences into
  two caption events rather than two lines).
- **Lesson numbers** are two digits in the kicker: `LESSON 01` ... `LESSON 09`.
- **Money:** `$10,000` (comma thousands), `+$10K / mo` in tight chips, `-$40,000` for losses (Off White).
  Ratios: `1 : 1`, `40 : 1` with spaces. Percent: `98%`.
- **Never** let text touch or overlap another element; keep >= 24 px clear space around text blocks.
- **Text animation is minimal** (see `animation-language.md`): soft fade-up with a slight blur-to-sharp. Never letter
  tracking / spread-in animations, typewriters, or per-letter bounces.

## Layout anchors (1920x1080)

- Title safe: 96 px from each edge. Kicker y ~150-200, title y ~240-300 on full-screen scenes.
- Captions: bottom centre, baseline y ~935.
- Widgets beside Sean (he sits centre frame): left third, centre x ~370-390, y ~470-600, max width ~560 px.
