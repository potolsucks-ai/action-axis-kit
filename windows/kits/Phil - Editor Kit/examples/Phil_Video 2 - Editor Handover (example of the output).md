# Phil - Video 2 ("8 Seattle neighborhoods I'd buy in") - Editor handover (example, reconstructed)

**What this is:** an example of the handover note this kit asks for, written after the fact from the archived projects
(`F:\Archive\PR copy`, `F:\Archive\AE copy`). Everything below was read from those files. The client's written notes are not in the
archive, so the "why" of each change is given only where the files show it; the rest says "not recorded".

Status (21 Oct 2026, last save of the project): the delivered sequence is **`Phil_Video2_v2_Under18`** (16:15.57; client target: under
18 minutes) in `Phil_Video2_v2.prproj`, graphics in `Phil_Video2_v2.aep`. Made on a Mac in Premiere Pro 26.5 (2026) and After Effects 2026.
The export file and its settings are not in the archive.

## Open these
- Premiere: `Phil_Video2_v2.prproj`, sequence `Phil_Video2_v2_Under18`.
  Other sequences in it: `Main` (53:14 raw: A-roll on V1, `B-Roll a` + `b` on V2, in sync), `Phil_Video2_v2_Rebuild` (30:46.74, first full
  v2 cut), `Phil_Video2_v2_Under18_prev` (16:34.49, copy before the last pass).
- After Effects: `Phil_Video2_v2.aep` (75 named comps; folders `_assets`, `_precomps`).
- Older: `Phil Video 2.prproj` (v1: `A-Roll`, `A-Roll Refined` 30:03.67, `Main_v2`, `Main_v3` 29:47.85) with `Phil Video 2_AE.aep`;
  `Phil_Video2_v3.prproj` (`Phil_Video2_v3_Demo`, 16:33.99, a camera-only test cut that intercuts A-roll and B-Roll a/b on V1).
- The media is not archived. Relinking: `.claude\skills\ai-premiere-ae-pipeline\references\relink-mac-project.md`.

## Timeline of `Phil_Video2_v2_Under18`
| Track | What |
|---|---|
| V1 | `A-Roll.MP4`, 190 clips |
| V2 | 49 inserts: 41 from `B-Roll a.MP4`, 8 from `B-Roll b.MP4` (0.9-13 s, most 2-5 s) |
| V3 | 67 full-screen comps (Dynamic Link) |
| V4 | 2 CTA lower thirds (7:01.15, 16:07.17) |
| A1 | A-roll sound, 192 clips, 2-frame centred crossfades on the joins |
| A2 | 30 x `whoosh_v2.wav`, 7 x `hit_v2.wav`, 2 x `slide_v2.wav` |
| A3 | empty |
| A4 | `ES_My Moon and Your Sun - Hampus Naeselius_3.mp3`, 0:00-0:21.02 (hook only) |

No captions. No effects on the dialogue.

## Chapters (time of the Opener)
Hook 0:00-0:21 -> Setup "Seattle vs Eastside" 0:23.92 -> 01 Queen Anne 1:21.31 -> 02 West Seattle 3:24.64 -> 03 Magnolia 4:54.93 ->
CTA 7:01 -> 04 Lake Forest Park 7:12.23 -> 05 Bothell 9:29.84 -> 06 Issaquah 10:47.48 -> 07 Madison Park 12:18.04 -> 08 Blue Ridge
(no Opener; its Map at 13:58.00) -> Recap 15:56.46 -> CTA 16:07.17 -> end 16:15.57.

## v1 -> v2 (what changed, from the files)
| v1 (`Phil Video 2_AE.aep`, `Main_v3`) | v2 (`Phil_Video2_v2.aep`, `Under18`) |
|---|---|
| about 30 minutes | 16:15.57, under the client's 18-minute target |
| Drop Shadow, Gradient Ramp vignette, Text Animator typewriters (542 / 883 / 270 references) | none of them |
| 3-6 frame pops and 3-frame word reveals | `pe()` rise 40 px / 30 frames + Gaussian blur-to-sharp, on the word (672 expressions) |
| whip-outs, slide-ins, a diagonal orange brand wipe | hard cuts; comps butt each other or B-roll |
| Phil shrinks into a PiP hole in the hook comps | full-screen comps on V3, Phil in between |
| Statement / Chips / Corner-card text scenes | Map, Zones, Hill, Range, Tiers, Stats, Bignum, Photo, Cutaway scenes |
| mono text in IBM Plex Mono | mono text in **Menlo** (macOS font) - open question, see below |
| three pre-mixed SFX WAVs across the timeline | one clip per cue on A2 |
| comps `NN_Template_Text_v3` | comps `NNN_Chapter_Template_Text_u18<letter>` |

Backups the editor made before each pass (names only; contents of the client notes not recorded): v1 `PRE-CUTALIGN`, `PRE-NOINOUT`,
`PRE-CORNERSPLIT`, `PRE-ANIMEXTEND`, `PRE-DEADBOARDS`, `PRE-HOOK`, `PRE-NOWIGGLE`; v2 `before-angle2-track`, `before-under18`, `before-u18f`,
`before-card-cut`, `before-footage-pass`, `before-hero-footage`, `before-audit-fixes`, `before-4card-fix`, `before-rev-u18j`;
AE `before-cleanup`.

## Not done / open (for the next editor)
- **Mono font:** brand board says IBM Plex Mono; the delivered `.aep` uses Menlo-Regular. Which is approved? Ask the senior editor.
- **Blue Ridge has no Opener** although the other seven chapters do. Choice or oversight: not recorded.
- **`B-Roll a` / `b`:** probably a second camera angle (they run the length of the A-roll, in sync); confirm.
- **Licences:** the `Real example` YouTube videos used inside comps (5 in the `.aep`) have no recorded permission.
- **Export:** settings and delivered file not in the archive.
- The v2 graphics builder script is not in the archive; only the v1 scripts (`tools\ae\`) are.

## Fonts used
Archivo Narrow Bold (`ArchivoNarrow-Bold`, 211 references) and Menlo-Regular (255) in the v2 `.aep`; v1 also had IBM Plex Mono.

## Where the files were
Everything on the Mac drive `/Volumes/1TB /Action Axis/Phil/Phil Video 2/` (`Footage`, `Proxies`, `SFX/rebuild_v2`, `AE`, `B-Roll Video (CC licensed)`,
`B-Roll Web (free licensed)`, `Real example`, `Logs`), plus the music in `/Volumes/1TB /EDITING TOOLS/SFX/My SFX/My Pack/`.

## Every graphic on the delivered timeline (69 clips; 68 comps, `101_MadisonPark_Tiles` is used twice)
| Track | In | Out | Length (s) | Comp |
|---|---|---|---|---|
| V3 | 0:01.50 | 0:04.80 | 3.30 | `001_Hook_PreviewGrid_8_neighborhoods_at45_u18l` |
| V3 | 0:07.47 | 0:09.68 | 2.20 | `H02_Hook_AreaMap_I_know_the_area_u18f` |
| V3 | 0:11.11 | 0:16.08 | 4.97 | `H03_Hook_FitTiles_centered_u18g` |
| V3 | 0:16.08 | 0:18.82 | 2.74 | `H04_Hook_Range_What_your_money_buys_u18f` |
| V3 | 0:18.82 | 0:21.05 | 2.24 | `H05_Hook_Pick_The_one_Id_pick_u18f` |
| V3 | 0:23.92 | 0:29.63 | 5.71 | `005_Setup_Vs_Seattle_u18g` |
| V3 | 0:36.40 | 0:44.58 | 8.17 | `007_Setup_Tiles_Built_for_a_time_before_cars_u18j` |
| V3 | 0:44.58 | 0:53.49 | 8.91 | `010_Setup_Map_The_Eastside_u18g` |
| V3 | 0:56.72 | 1:06.67 | 9.94 | `011_Setup_Tiles_Downtown_Bellevue_u18g` |
| V3 | 1:13.04 | 1:21.31 | 8.27 | `013_Setup_Vs_Shiny_newer_modern_u18g` |
| V3 | 1:21.31 | 1:24.88 | 3.57 | `014_QueenAnne_Opener_Queen_Anne_u18g` |
| V3 | 1:24.88 | 1:29.62 | 4.74 | `015_QueenAnne_Map_Directly_north_of_downtown_u18f` |
| V3 | 1:37.63 | 1:46.27 | 8.64 | `016_QueenAnne_Tiles_What_they_left_behind_u18i` |
| V3 | 1:46.27 | 1:57.78 | 11.51 | `018_QueenAnne_Photo_photo_u18g` |
| V3 | 2:11.30 | 2:20.51 | 9.21 | `020_QueenAnne_Range_South_slope_prices_u18f` |
| V3 | 2:20.51 | 2:26.11 | 5.61 | `021_QueenAnne_Zones_Queen_Anne_four_parts_u18f` |
| V3 | 2:34.29 | 2:38.59 | 4.30 | `023_QueenAnne_Tiles_Queen_Anne_Ave_u18h` |
| V3 | 2:38.59 | 2:47.60 | 9.01 | `024_QueenAnne_Stats_On_the_crown_u18f` |
| V3 | 2:54.54 | 2:59.78 | 5.24 | `028_QueenAnne_Photo_photo_u18g` |
| V3 | 2:59.78 | 3:10.42 | 10.64 | `029_QueenAnne_Hill_hill_u18f` |
| V3 | 3:10.42 | 3:24.64 | 14.21 | `032_QueenAnne_Checklist_A_little_less_than_the_rest__u18i` |
| V3 | 3:24.64 | 3:30.68 | 6.04 | `034_WestSeattle_Opener_West_Seattle_u18g` |
| V3 | 3:30.68 | 3:41.92 | 11.24 | `035_WestSeattle_Map_Out_there_on_its_own_u18f` |
| V3 | 3:57.67 | 4:03.61 | 5.94 | `BR05_Cutaway_dt_67_u18f` |
| V3 | 4:36.28 | 4:50.26 | 13.98 | `040_WestSeattle_Vs_Queen_Anne_u18f` |
| V3 | 4:50.26 | 4:54.93 | 4.67 | `041_WestSeattle_Stats_Under_1M_in_West_Seattle_u18i` |
| V3 | 4:54.93 | 4:56.90 | 1.97 | `043_Magnolia_Opener_Magnolia_u18g` |
| V3 | 5:17.75 | 5:24.26 | 6.51 | `046_Magnolia_Map_A_little_more_removed_u18j` |
| V3 | 5:24.26 | 5:37.10 | 12.85 | `047_Magnolia_Zones_Magnolia_two_hills_u18j` |
| V3 | 5:37.10 | 5:44.01 | 6.91 | `048_Magnolia_Tiles_Magnolia_Village_u18j` |
| V3 | 5:46.65 | 5:56.26 | 9.61 | `051_Magnolia_Stats_The_bluff_u18j` |
| V3 | 5:56.26 | 6:00.63 | 4.37 | `052_Magnolia_Range_The_bluff_u18j` |
| V3 | 6:12.17 | 6:22.82 | 10.64 | `055_Magnolia_Range_Near_the_village_u18f` |
| V3 | 7:12.23 | 7:20.81 | 8.58 | `060_LakeForestPark_Opener_Lake_Forest_Park_u18g` |
| V3 | 7:20.81 | 7:40.13 | 19.32 | `061_LakeForestPark_Map_Just_past_the_city_line_u18f` |
| V3 | 7:51.44 | 7:55.14 | 3.70 | `065_LakeForestPark_Bignum_LAKE_FOREST_PARK_u18i` |
| V3 | 7:55.14 | 8:07.39 | 12.25 | `066_LakeForestPark_Tiles_Sheridan_Beach_Club_u18g` |
| V3 | 8:07.39 | 8:17.00 | 9.61 | `067_LakeForestPark_Bignum_SHERIDAN_BEACH_CLUB_u18i` |
| V3 | 8:17.00 | 8:36.98 | 19.99 | `068_LakeForestPark_Tiers_Sheridan_Beach_Sheridan_Heig_u18f` |
| V3 | 8:36.98 | 8:45.36 | 8.38 | `069_LakeForestPark_Vs_Sheridan_Beach_Club_u18g` |
| V3 | 8:45.36 | 8:50.70 | 5.34 | `070_LakeForestPark_Tiles_Lake_Forest_Park_Civic_Club_u18g` |
| V3 | 8:58.57 | 9:29.84 | 31.26 | `072_LakeForestPark_Tiers_Lake_Forest_Park_prices_u18j` |
| V3 | 9:29.84 | 9:39.11 | 9.28 | `074_Bothell_Opener_Bothell_u18j` |
| V3 | 9:39.11 | 9:46.15 | 7.04 | `075_Bothell_Map_The_dual_commute_u18j` |
| V3 | 9:50.66 | 10:00.67 | 10.01 | `076_Bothell_Vs_25_years_ago_u18j` |
| V3 | 10:00.67 | 10:14.51 | 13.85 | `079_Bothell_Vs_Seattle_u18g` |
| V3 | 10:30.33 | 10:47.48 | 17.15 | `081_Bothell_Tiers_Bothell_prices_u18g` |
| V3 | 10:47.48 | 10:52.28 | 4.80 | `083_Issaquah_Opener_Issaquah_u18g` |
| V3 | 10:52.28 | 10:58.16 | 5.87 | `084_Issaquah_Map_Just_east_of_Bellevue_u18f` |
| V3 | 11:35.36 | 11:42.03 | 6.67 | `092_Issaquah_Stats_Mid_1Ms_buys_u18i` |
| V3 | 11:44.80 | 11:51.98 | 7.17 | `093_Issaquah_Tiles_Issaquah_Highlands_u18h` |
| V3 | 11:57.68 | 12:13.90 | 16.22 | `094_Issaquah_Map_The_location_u18h` |
| V3 | 12:18.04 | 12:23.18 | 5.14 | `096_MadisonPark_Opener_Madison_Park_u18g` |
| V3 | 12:31.38 | 12:39.66 | 8.27 | `098_MadisonPark_Map_One_road_downtown_u18f` |
| V3 | 12:47.90 | 13:12.79 | 24.89 | `100_MadisonPark_Range_Madison_Park_prices_u18f` |
| V3 | 13:12.79 | 13:17.83 | 5.04 | `101_MadisonPark_Tiles_A_really_nice_downtown_u18g` |
| V3 | 13:17.83 | 13:21.57 | 3.74 | `101_MadisonPark_Tiles_A_really_nice_downtown_u18g` |
| V3 | 13:21.57 | 13:28.97 | 7.41 | `BR11_Cutaway_tac_135_u18f` |
| V3 | 13:38.15 | 13:42.89 | 4.74 | `103_MadisonPark_Checklist_Madison_Park_the_verdict_u18g` |
| V3 | 13:58.00 | 14:06.75 | 8.74 | `106_BlueRidge_Map_The_northwest_corner_u18f` |
| V3 | 14:21.73 | 14:31.67 | 9.94 | `110_BlueRidge_Tiles_What_the_HOA_gets_you_u18g` |
| V3 | 14:44.22 | 14:49.46 | 5.24 | `113_BlueRidge_Bignum_BLUE_RIDGE_ENTRY_POINT_u18k` |
| V3 | 14:49.46 | 14:55.46 | 6.01 | `115_BlueRidge_Range_With_2_4M_u18k` |
| V3 | 14:58.86 | 15:21.69 | 22.82 | `116_BlueRidge_Hill_hill_u18f` |
| V3 | 15:29.63 | 15:39.57 | 9.94 | `117_BlueRidge_Numbered_Why_the_northwest_corner_u18k` |
| V3 | 15:50.42 | 15:56.46 | 6.04 | `118_BlueRidge_Checklist_Blue_Ridge_the_verdict_u18g` |
| V3 | 15:56.46 | 16:01.49 | 5.04 | `119_Outro_Recap_8_neighborhoods_u18f` |
| V4 | 7:01.15 | 7:05.76 | 4.60 | `901_CTA_LowerThird_CTA_A_u18f` |
| V4 | 16:07.17 | 16:13.54 | 6.37 | `902_Outro_LowerThird_CTA_A_u18f` |
