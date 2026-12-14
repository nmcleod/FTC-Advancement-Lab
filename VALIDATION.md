# Validation results

Release 1.0.0 · December 14, 2026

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
