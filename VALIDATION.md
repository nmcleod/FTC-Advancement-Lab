# Validation results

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

## Limits

The tracker is manual and stores one field per browser origin. It does not pull official data or calculate match-stat tiebreakers. It estimates a cutoff only for a complete set of uniquely named qualification-ranked teams. Use official standings when award-only participants can advance, for special event formats, and whenever eligibility or allocations change. Mobile checks use browser emulation. The historical figures were retained from the prototype. The referenced historical workbook was absent from the workspace.
