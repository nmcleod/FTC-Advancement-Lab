# Validation results

## v1.1.0 review candidate

Local run on the cloud machine with Chromium 156, Node.js 24 and Python 3. The browser runner started an HTTP server and used a fresh profile. Both commands exited 0.

```sh
python3 tests/qualification.py
mkdir -p /workspace/review
CAPTURES=/workspace/review CHROME_PATH=/usr/bin/chromium node tests/browser.cjs
```

| Check | Observed result |
| --- | --- |
| Qualification scoring | All 2,079 table entries for fields 2–64 matched the independent Python normal-quantile calculation with alpha 1.07 and ceiling. The UI supports 4–64. |
| Calculator and benchmarks | Default 16, maximum 136, bracket and award boundaries, rank and target validation, sample scenarios, eight allocations totaling 48, settings reload, manual slots and reference URLs passed. |
| Tournament | 24 snapshots × 26 teams = 624 row comparisons. Checked the displayed order, position, category values, earned and recorded totals, eligibility and completion against a separate fixture. |
| Conflicts and corrections | Rejected duplicate numbers, ranks, alliance membership, excess finishes, replacement of occupied award placements and multiple awards for one team. Checked incomplete finalization, clearing results, exclusion from Inspire choices and revised standings. |
| Data | Uploaded a CSV with quotes, verified exported blanks and formula escaping, created a second event sharing a team number, switched back and reloaded. |
| Display | Chromium at 1280 × 800 and emulated 390 × 844. Checked all three tabs and mobile editor widths, corrected an award and reopened a playoff on mobile. Captured desktop and phone standings. Preview loaded over local HTTP with 26 rows and a tied cutoff. Managed Chromium blocked direct file navigation. |

### Simulation and expected results

The fixture uses synthetic teams 41001–41026, six KC West slots and six alliances. Expected qualification points are fixed independently of the app at runtime. The test assigns explicit selection and finish values, sums available categories separately, and counts opponents ahead of each team to calculate positions. It exercises a partial ranking, reverse order, corrected final order, incomplete and complete selections, each elimination, individual award announcements and finalization.

Team 41001 is excluded. Its partner 41002 earns 15 + 20 + 40 + 0 = 75. Team 41009 earns 11 + 0 + 0 + 60 = 71. Teams 41007 and 41008 both record 12 + 18 + 10 + 0 = 40 and share sixth with one slot remaining. Assigning Design first to 41008 breaks the tie. An earlier 35-point playoff tie stays unresolved while one finish is unknown.

### Outstanding release checks

- The cloud network returned HTTP 403 for the [official manual](https://ftc-resources.firstinspires.org/ftc/game/cm-html) and [FTC Events](https://ftc-events.firstinspires.org/). The prior release recorded a TU13 review. This run checked inherited scoring assumptions and did not independently verify the current manual. Recheck Sections 4, 6 and 13, especially award names, attendance thresholds, discretionary placements, Inspire restrictions, eligibility, alliance handling and remaining tiebreakers before release. Officials must confirm team-specific eligibility.
- No official historical event replay was possible. The January 17, 2026 KC West benchmark contains 33 totals without individual inputs or an official result file. The regression checks its row count and sixth-place value only. Obtain official rankings, alliances, finishes, awards, exclusions and advancement order for one event and compare each team before publication.
- Direct event roster retrieval could not be confirmed. A static page cannot safely bundle an API credential and would require a browser-readable endpoint with cross-origin access. This version accepts copied team numbers and names or a local two-column CSV. It makes no event-data requests.
- No physical handset or public deployment was tested for this candidate. Earlier public results below apply only to earlier releases.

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
