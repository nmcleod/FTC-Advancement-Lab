# FTC Advancement Lab

A standalone planning calculator and tournament tracker for the 2026–27 FIRST Tech Challenge BIOBUZZ season. Developed by Neil McLeod for the USD 232 Robotics program and shared with the FTC community.

**v1.1.0** · [Open FTC Advancement Lab](https://nmcleod.github.io/FTC-Advancement-Lab/) See [rule audit, event replay and limitations](VALIDATION.md) and [version history](CHANGELOG.md).

Open `index.html` in a modern browser or run `python3 -m http.server 3000 --bind 127.0.0.1` from this directory and visit `http://127.0.0.1:3000/#track`. Use the same origin and browser profile throughout the event. There is no build, account, API, backend or database.

## Quick start in the review version

1. Choose a league or set the number of slots. Paste the FTC Events rankings table with **Rank** and **Team** as its first two tab-separated columns, including the header. Or paste team numbers separated by spaces and select their order. Use the full field.
2. Tap **Start tracking**. Recognized rankings start as provisional unless you choose **Final rankings**. A blank event name is filled in automatically.
3. Follow the suggested next step or use any stage button. In Awards, choose the award and place, enter the team number and tap **Add**. Use **View or correct awards** for edits and exclusions.

[Phone setup](tests/screenshots/start.png) · [Award entry](tests/screenshots/announce.png)

## Track a tournament

1. **Roster** — Choose New event for each tournament. Optionally name it under **Name, CSV & check-ins**, select a Missouri/Kansas league or enter manual slots, and paste or import 4–64 qualification-ranked teams. The initial settings come from the calculator. A saved tournament keeps its own settings. Use one team per line, with an optional name. For a quick import, copy the FTC Events roster table with its Number and Name headers and paste the tab-separated text. The tracker drops the location columns. Check the list against actual qualification participants. A two-column CSV header is optional. Quote names containing commas and double any embedded quotes.

   ```csv
   Team Number,Name
   41001,Orbit
   41002,"Blue Shift, Robotics"
   41003,Catalyst
   41004,Vector
   ```

2. **Qualifications** — Star your teams and flag advancement exclusions based on official information. Enter individual ranks or paste a rankings table with headers or a list of team numbers from first to last. Applying a list replaces the entire ranking, so omitted teams become pending. Finalize when all ranks are known. Editing ranks reopens them. At a league tournament use the official tournament ranks, which include league results. Exclude out-of-region teams, teams beyond their first three entry events and those already advanced as appropriate. Confirm exceptions with officials.
   - For remaining ties, expand **Optional match tiebreakers** in Qualifications. Enter one line per team, such as `31914,58.38,13.06` for team number, average match points and average AUTO. Append the two best match scores in descending order if known. Exclude foul points. Replace saves the entire list. Omitted teams lose their statistics. Leave uncertain or rounded ties for officials.
3. **Alliances** — Record the captain and accepted partner for each numbered alliance. Finalizing confirms zero selection and playoff points for unselected teams. Use the final lead after promotions. Select Vacant only for an officially unfilled spot. Leave unknown picks Pending. Clear a finish before correcting its members.
4. **Playoffs** — Record each finishing position when known. Both teams receive the points. Lower eliminations share the 5–6 and 7–8 groups when available. Select Pending to clear a result.
5. **Awards** — Enter actual check-ins in Roster if different from ranked attendance. Record only announced scoring awards. Check the manual for discretionary placements and team eligibility. Open Award exclusions to list teams by number. A prior Inspire winner at a qualifier or league tournament can still place second or third at another entry event. A missing portfolio excludes Inspire, Think and Control. An absent initial interview excludes all team judging. These controls are independent of advancement eligibility. Clear a placement before replacing its recipient. Finish awards only after announcements end to confirm zeros. Corrections reopen awards.

**Read the board.** Earned sums confirmed points. Total also counts provisional qualification points marked ~. A dash means pending and 0 means confirmed zero. Positions use available totals and can change. Excluded teams retain their points outside the slot count. The line marks the current cutoff. A highlighted tie across it requires an official decision. Final describes recorded points only. Official results govern advancement.

**Keep a copy.** Data stays in local storage for this origin. Export CSV before clearing browser data or switching devices. Exports are standings reports, not backups for reimport. Older points-only entries remain separately exportable. Changing roster numbers requires confirmation to clear results. Correct names without changing numbers to retain scores.

## Planning and references

The Planning Calculator models a hypothetical single-division result. The target is a personal goal. Points & Benchmarks includes official resources, the eight league allocations and the historical KC West snapshot. The eight presets total 48. Confirm local allocations at the event. The tracker covers a single ranked field and one destination. It cannot decide eligibility exceptions, award-only advancement, dual divisions or the final random draw.

## Development

Run `python3 tests/qualification.py`, `python3 tests/replay.py` and `CHROME_PATH=/usr/bin/chromium node tests/browser.cjs` from the repository root with Python 3.8+, Node 22+ and Chrome or Chromium. Set CHROME_PATH to your browser executable. The runner uses a temporary profile and starts a local server. Set CAPTURES to an existing output directory to generate screenshots and a standalone simulated preview. GitHub Pages serves the root of main.
