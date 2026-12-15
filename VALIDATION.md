# Validation results

## v1.1.0 review candidate · December 15, 2026 UTC

**Recommendation — ready for review.** The standard single-division scoring and replay passed. Before release, reconfirm the regional announcement and try the paste, correction, reload and CSV flow on a physical phone. This candidate was tested locally. It has not been merged or deployed.

### Official rule audit

The [manual](https://ftc-resources.firstinspires.org/ftc/game/cm-html) resolved to BIOBUZZ TU13 and [FTC Events](https://ftc-events.firstinspires.org/) returned HTTP 200, both over verified HTTPS. Both hosts are on the cloud allowlist. No additional network change was needed for these sites. The [FIRST revision index](https://ftc-resources.firstinspires.org/ftc/game) lists the full manual as December 10, 2026, §§3, 4, 13 and 14 as V1, September 12, and §6 as TU06, October 22.

| Source | Finding and implementation |
| --- | --- |
| [§4.1.1, Tables 4-1 and 4-3](https://ftc-resources.firstinspires.org/ftc/game/manual-04) | For N qualification participants and published rank R, use the ceiling of `9 + 7 × erf⁻¹((N − 2R + 2)/(1.07N)) / erf⁻¹(1/1.07)`. Verified the embedded equation and lookup. A 28-team event gives 16, 15, 14, 14 at the top and 6, 5, 5, 4 at the bottom. |
| [§13.6.3 and §13.7](https://ftc-resources.firstinspires.org/ftc/game/manual-13), [§14](https://ftc-resources.firstinspires.org/ftc/game/manual-14) | Start with official ranks. A league tournament includes the top ten league meet matches plus tournament qualifications, with missing meet matches scored as zeros. Use qualification participants including playoff opt-outs, excluding award-only participants. Fields of 4–10, 11–20, 21–40 and 41–64 form 2, 4, 6 and 8 alliances. |
| §§4.1.2–3, 13.7.1–2 | Lead and accepted partner each receive 21 minus final alliance position. Record promotions after an acceptance. No backup teams (T703). Vacant covers confirmed gaps, including a single-team alliance. A two-alliance field goes straight to finals. Winner, finalist, third and fourth receive 40, 20, 10 and 5 per team. Lower finishes earn zero. An incomplete selection stays pending until confirmed. |
| [§6, A211, Table 6-1](https://ftc-resources.firstinspires.org/ftc/game/manual-06), §4.1.4 | Check-ins set award availability. Inspire pays 60/30/15, other scoring team awards 12/6/3. Maximum 136. Judges’ Choice is optional, first only. In BIOBUZZ [Athens awards](https://ftc-events.firstinspires.org/2026/USALATQ/awards), team 30403 received Judges’ Choice. Its [report](https://ftc-events.firstinspires.org/2026/USALATQ/advancementpoints) shows 12 judging and 10 qualification for 22. Individual, alliance, local and externally judged honors add no judging points. |
| [§3](https://ftc-resources.firstinspires.org/ftc/game/manual-03), A203, A213–215, §6.3 | One judged team award including runner-up. An initial interview is required. Inspire, Think and Control require portfolios. Home region governs all Inspire placements except FIRST Championship and Premier Events. A prior QT/LT Inspire winner cannot win first again at another QT/LT, but can place second or third or win at the next level. Apply the prior-win exclusion only at entry events. Officials assess portfolio contents and other qualitative criteria. |
| §4, I101, §14 | Exclude teams already advanced, outside their assigned region, beyond their first three chronological QT/LT events combined or otherwise ineligible. One league and one league tournament per season. Registration, reassignment, event history and eligibility are manual. A declined invitation or playoff opt-out alone does not remove advancement eligibility. |
| Table 4-2 | Descending total, judged points, playoff points, selection points, qualification points, average match excluding fouls, average AUTO, highest and second highest match excluding fouls. Use official statistics only for complete tied scores. A missing required statistic leaves the subgroup tied. Only event software makes a final random selection. Shared positions never use team number to break ties. |

**Award menu by actual check-ins** — Think, Connect, Reach, Sustain, Design, Innovate and Control are the seven standard non-Inspire categories. Judges’ Choice is optional throughout.

| Check-ins | Inspire | Other placements |
| --- | --- | --- |
| 4–10 | First | Think first, one of Connect/Reach/Sustain and one of Design/Innovate/Control, first only |
| 11–20 | First and second | All seven firsts |
| 21–40 | First through third | All seven firsts, Think second and discretionary seconds for the other six |
| 41–64 | First through third | All seven firsts and seconds, discretionary thirds |

**Allocations** — §4.2 assigns regional decisions to the Program Delivery Partner and calls for public minimums by alliance selection. The [Missouri/Kansas championship feed](https://ftc-events.firstinspires.org/2026/USMOKSCMP/advancement) showed “Advancement not yet finalized” eight times. The eight individual event pages linked there supplied no allocation counts. The prior release recorded the partner announcement. The presets still sum to 48, but this audit could not independently authenticate the split. Confirm locally or use Manual. A planning target never determines advancement.

### Historical replay · January 17, 2026

[KC West event and roster](https://ftc-events.firstinspires.org/2025/USMOKSKCWLT1) · [Rankings](https://ftc-events.firstinspires.org/2025/USMOKSKCWLT1/rankings) · [Playoffs and draft](https://ftc-events.firstinspires.org/2025/USMOKSKCWLT1/playoffs) · [Awards](https://ftc-events.firstinspires.org/2025/USMOKSKCWLT1/awards) · [Advancement report](https://ftc-events.firstinspires.org/2025/USMOKSKCWLT1/advancementpoints)

The [33-row comparison fixture](tests/kc-west.tsv) records the inputs and published expectations by team. The browser enters teams in number order, imports ranks independently of advancement order, assigns captains, partners, finishes and awards, finalizes zeros and adds the published Match Points and Auto Points. It compares every rendered row with the official report. A separate [Python calculation](tests/replay.py) derives qualification points independently, sums each team's inputs and counts teams ahead. Neither algorithm uses official advancement rank to sort.

- **Season** — January 2026 was DECODE. The [archived manual](https://ftc-resources.firstinspires.org/ftc/archive/2026/game/cm-html) is the later TU32, April 16, 2026. The [archive](https://ftc-resources.firstinspires.org/ftc/archive/2026/game) dates TU19 to January 16. We used the actual event report as the scoring authority. The archived Tables 4-1 and 4-2 agree on these point values and tie order. DECODE qualification sorting included BASE where BIOBUZZ uses TIPS. We used published league tournament ranks, without reconstructing game rankings from raw matches.
- **Eligibility** — All 33 linked 2025 team profiles showed Missouri/Kansas and KC West. KC West was each team's first listed non-meet tournament. No earlier advancement was evident. We assumed all 33 eligible. FIRST does not expose a separate eligibility certification here. The report lists three direct championship advances. Later Super Qualifier participation is outside this comparison.
- **Playoffs** — A4 and A5 lost M5 and M6 for shared fifth, A3 lost M8 for fourth, A6 lost M9 for third, A2 beat A1 in M10. All 12 selections and 18 scoring award recipients were entered. Alliance awards, leadership nominations and volunteer recognition were excluded from judging.
- **Discrepancies corrected** — The original menu omitted Judges’ Choice, costing 19996 twelve points (10 instead of 22, official rank 13). Without match statistics, positions 19–21, 22–24, 25–26, 27–29 and 30–31 remain shared. Published match averages separate all five groups. At 17 total, 23957 outranks 30526 on judging, 12 to 6.
- **Result** — 132/132 category scores, 33/33 totals, 33/33 positions and 33/33 direct advancement outcomes matched. No residual numerical differences. Teams 6547, 10173 and 20181 scored 96, 86 and 78. Sixth was 23414 at 58. Six slots and a 60-point planning target apply to the current preset only.

### Regression and phone review

Chromium 156, Node 24.22.3 and Python 3, served locally in a fresh profile. The command sandbox prevented Chromium startup. The suite ran successfully outside it using the installed browser.

```sh
python3 tests/qualification.py
python3 tests/replay.py
mkdir -p /tmp/ftc-review
CAPTURES=/tmp/ftc-review CHROME_PATH=/usr/bin/chromium node tests/browser.cjs
```

| Check | Result |
| --- | --- |
| Scoring and planning | 2,079/2,079 independent qualification cases (2–64, UI 4–64). Default 16, maximum 136, all bracket and award boundaries, scenario preset, invalid rank and target, eight allocations and saved settings passed. |
| Synthetic tournament | 24 stages × 26 teams = 624 row comparisons passed. Six alliances, six slots. Excluded 41001 retains points. Team 41002 earns 15 + 20 + 40 = 75 and 41009 earns 11 + 60 = 71. Teams 41007 and 41008 share sixth at 12 + 18 + 10 = 40. Design first moves 41008 to 52. An earlier 35-point tie stays open with a missing finish. |
| Entry and corrections | CSV upload and quoted names, table paste with simulated location columns, partial ranks, duplicate checks, late selections, vacancy, progressive finishes, award exclusions, small-event limits, check-in changes, conflicting edits, award correction and reopened playoffs passed. Tested missing and equal match statistics through second highest. |
| Storage and output | Two tournaments sharing a number survived switching and reload. Stars, exclusions, pending blanks, confirmed zeros and CSV formula protection passed. The generated simulation loaded with 26 teams and a tied cutoff. |
| Display | 1280×800 desktop, 390×844 phone emulation, 320×720 editor widths. Chromium touch events opened Qualifications, starred a team and closed the panel. All three screens fit at 390px. [Desktop](tests/screenshots/standings.png) · [Mobile](tests/screenshots/mobile.png) · [Cutoff](tests/screenshots/cutoff.png) · [Replay](tests/screenshots/kc-west.png) |

The tracker is practical for a designated student with a prepared roster. Number-order paste is faster than editing dozens of ranks. Use the same device and origin, finalize each phase after announcements and export regularly. On-screen keyboards, clipboard formats, mobile file saving and browser storage eviction still need a handset check.

**Roster access** — A GET of the KC West event page with `Origin: https://nmcleod.github.io` returned 200 without an Access-Control-Allow-Origin header. Browser scripts cannot read that response cross-origin. The [official API](https://ftc-events.firstinspires.org/services/API) requires a username and token. The application makes no network requests for data. Paste the tab-separated Number/Name table with headers or use a local CSV. Verify registrations against actual participants.

**Scope** — One ranked field and one destination per event. No dual-division §13.8 calculations, award-only rows, automatic eligibility checks, live sync or random tie resolution. The calculator uses field size as a check-in proxy. The tracker accepts a larger check-in count. Rounded match averages can conceal differences. A CSV is a standings report, not a backup.

## Earlier releases

Release 1.0.0 · December 14, 2026

## Release 1.0.2 · December 14, 2026

The eight league allocations were transcribed from the FIRST in Missouri 2026–27 BIOBUZZ League Tournament advancement announcement supplied for this release. A direct public link to that announcement could not be verified. The [FIRST in Missouri season overview](https://www.firstinmissouri.org/ftc-season-overview) corroborates the total of 48 teams across eight leagues. The [FTC Events advancement page](https://ftc-events.firstinspires.org/2026/USMOKSCMP/advancement) still displayed “Advancement not yet finalized” for the individual tournaments when checked.

| Check | Result |
| --- | --- |
| Eight presets and reference table | Passed: KC East 6, KC West 6, KC Metro 7, SW 5, SE 4, STL North 6, STL Mid 7, STL South 7. The preset values and displayed table sum to 48. |
| KC West recommendation | Passed: KC West alone shows 60 points as the suggested planning target and 58 points as the historical sixth-place result beside the preset. No preset writes a planning target. |
| Manual mode and storage | Passed: selecting a league populates a read-only slot count. Returning to manual mode restores the saved manual count. The selected league and user-entered target survive a reload. |
| Existing regressions | All 2,079 qualification equation comparisons and seven existing Chrome groups passed locally. All eight browser groups, including the new league allocation group, also passed on the public GitHub Pages deployment. The served HTML matched the release and all four resource destinations returned HTTP 200. The browser groups cover the calculator, tracker, leaderboard, storage, CSV, official link URLs, and viewport checks at 1280 × 800 and 390 × 844. |

Run `node tests/browser.cjs` from the project root using Node.js 22 or later and Chrome. Set `CHROME_PATH` if Chrome is installed at a different path. To test Pages, pass the public app URL as the first argument.

## Rules and scoring

Reviewed the BIOBUZZ Competition Manual TU13, dated December 10, 2026. Section 4 is V1 and Section 6 is TU06. [Official season materials](https://ftc-resources.firstinspires.org/ftc/game)

| Check | Result |
| --- | --- |
| Qualification points, §4.1.1 | Passed all 2,079 rank and field-size combinations in the inherited table using an independent inverse-erf calculation with alpha 1.07 and ceiling. The supported UI uses field sizes 4–64. The published 28-team examples also match. |
| Selection, playoffs and awards, Table 4-1 | Verified 21 minus lead or accepted draft position, playoff points of 40/20/10/5, Inspire points of 60/30/15, and other eligible award points of 12/6/3. Maximum 136 points. |
| Eligibility and sorting, §4 and Table 4-2 | Tracker flags ineligible teams manually and sorts complete eligible results by total, award, playoff, alliance and qualification points. An unresolved tie across the cutoff is flagged for official resolution. |
| Award placement and bracket availability | Verified calculator ranges against A211, A215 and Tables 6-1 and 13-2. Award availability uses the ranked field size as a proxy for check-ins. Third-place non-Inspire awards are discretionary, and some second-place awards are discretionary. |

## Browser checks

All seven groups passed in Chrome headless with desktop and mobile viewport emulation, both on local HTTP and on the public HTTPS GitHub Pages site. The public page and all three official destinations returned HTTP 200.

| Test group | Result |
| --- | --- |
| Calculator and desktop layout | Default 16 and maximum 136, desktop 1280 × 800, no page-level horizontal overflow |
| Dropdowns and validation | Checked all bracket boundary sizes, playoff and award availability, KC West preset total of 63, clearing selection, invalid rank and blank target |
| Results and leaderboard | Checked points sort, ineligible team exclusion, 69-point cutoff, tie handling, invalid and partial rows |
| CSV | Downloaded and inspected the file for headers, blank fields, quoted/escaped names and spreadsheet formula protection |
| Local storage | Confirmed settings, rows and eligibility persist through reload |
| Mobile and references | At 390 × 844, all three screens fit the viewport and the leaderboard scrolls within its container. All three distinct official link destinations were separately opened and resolved to the season materials, TU13 HTML manual and KC West standings. |
| Tracker controls | Confirmed add, remove, repeat sample loading without duplicates, and confirmed reset |

[Public deployment](https://nmcleod.github.io/FTC-Advancement-Lab/) · [GitHub Pages build for the verified application](https://github.com/nmcleod/FTC-Advancement-Lab/actions/runs/49373056799)

## Legacy tracker limits (v1.0.x)

The tracker is manual and stores one field per browser origin. It does not pull official data or calculate match-stat tiebreakers. It estimates a cutoff only for a complete set of uniquely named qualification-ranked teams. Use official standings when award-only participants can advance, for special event formats, and whenever eligibility or allocations change. Mobile checks use browser emulation. The historical figures were retained from the prototype. The referenced historical workbook was absent from the workspace.
