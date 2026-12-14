# FTC Advancement Lab

A free, standalone calculator and tournament tracker for the 2026–27 FIRST Tech Challenge BIOBUZZ season. Open [FTC Advancement Lab](https://nmcleod.github.io/FTC-Advancement-Lab/) or open `index.html` in a modern browser. Use a local static server for consistent browser-storage behavior during development.

- **Planning calculator** — Choose a 2026–27 Missouri/Kansas league preset for its confirmed slot allocation, or use manual event settings. Enter your single-division event’s qualification field size, final rank, alliance selection position, playoff finish and eligible award. The points total is hypothetical. The planning target is a personal goal.
- **Tournament tracker** — Enter confirmed results, using zero for a confirmed zero and a blank for an unknown result. Enter each ranked team once and flag anyone ineligible to advance. Enter the published number of slots. Sort the leaderboard or export CSV. The tracker estimates a cutoff from the entered field and flags unresolved cutoff ties.
- **Points & benchmarks** — Read the official scoring and award links and compare with the separately labeled historical KC West snapshot. Named KC West scenarios and sample team rows are optional.

The app uses HTML, CSS and JavaScript with no build step, dependencies, accounts, backend or database. Tracker data and event settings are stored in the current browser for this site. Export CSV to keep a copy. Clearing browser data or switching browser profiles or origins can make prior entries unavailable.

The calculator supports standard single-division brackets with 4–64 qualification-ranked teams. It uses the qualification field size to estimate which award placements are available. Confirm actual check-ins, discretionary awards and special rules in the manual. Tracker standings use the point-based tiebreakers, and official results govern remaining ties, eligibility, allocation and advancement. See [validation results](VALIDATION.md) and [version history](CHANGELOG.md).

GitHub Pages publishes the root of `main`. The app entry point is `index.html`.
