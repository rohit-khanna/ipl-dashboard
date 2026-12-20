# IPL Dashboard: static JSON version on GitHub Pages

Status: all steps done. The site is live at https://rohit-khanna.github.io/ipl-dashboard/. Update the checkboxes and the progress log after each step.

## Goal

Run the dashboard without a Java server. A Python script turns match data into JSON,
and GitHub Pages hosts the React app. The Java backend stays in the repo, but the app no longer uses it.

## Decisions

- Branch: `static`
- Data source: Cricsheet IPL JSON (https://cricsheet.org/downloads/ipl_json.zip)
- Hosting: GitHub Pages, deployed by GitHub Actions, with `/#/` page addresses
- Python: standard library only, run with `uv run`
- Java code stays unchanged

## Facts checked (2026-12-20)

- CSV: 816 matches, 2008-2020. All match IDs exist in Cricsheet.
- Cricsheet: 1,243 matches, up to 2026-05-31.
- The CSV wrongly lists Pune Warriors as Rising Pune Supergiant.
- Cricsheet venue names often include the city, and some matches have no city.
- Not yet compared: ties, super overs, rain-rule results.

## Steps

### 1. Setup
- [x] Create branch `static` from `main`
- [x] Copy this plan to `PLAN.md` in the repo and keep it updated there

### 2. Data script (`scripts/build_data.py`)
- [x] `--fetch`: download from Cricsheet and rewrite `match_data.csv` (same columns)
- [x] Without `--fetch`: use the local CSV
- [x] Merge renamed teams: Delhi Capitals, Punjab Kings, Royal Challengers Bengaluru,
      Rising Pune Supergiant. Keep Pune Warriors separate.
- [x] Remove repeated city from venue names, and fill missing cities
- [x] Apply the same batting order rule as the Java code
- [x] Write `teams.json`, `matches.json` and `meta.json` (years, latest date) to `public/data/`
- [x] Check: 2008-2020 results match the old CSV. Differences: renamed teams, Pune Warriors fix,
      venue city suffix removed, umpire order, team1/team2 order, 4 no-result rows.
- [ ] Check: Java reads the new CSV (not run: Java is not installed here). File format
      was checked: 1,243 rows, 17 columns, no header, commas quoted.

### 3. Frontend
- [x] `services/index.js`: read JSON by default, use the Java API if `REACT_APP_API_URL` is set
- [x] `.env`: turn off the API URL by default (`REACT_APP_API_URL=` is empty)
- [x] Take the header label, year list and default year from the data (`meta.json`).
      Default year is now the latest year (2026), not 2020. "More >>" uses the default year.
- [x] Check: data functions tested in Node with the real JSON: 15 teams; RCB 286 matches,
      145 wins; latest 5 matches; 2020 has 15 matches; unknown team returns {}.
- [x] Check in the browser: team page and match list

### 4. Build tools
- [x] Replace `node-sass` with `sass`
- [x] Upgrade `react-scripts` to 5 and update `yarn.lock`
- [x] Remove the three unused unpkg.com script tags from `public/index.html`
- [x] Upgrade lodash to 4.18.0 and axios to 1.x (lodash 4.18.1 and axios 1.22.0 installed;
      `resolutions` forces lodash for the copy used by react-bootstrap)
- [x] Rerun the audit after the upgrades and record the result here
- [x] Mark the Java backend as unmaintained in its README (option a)
- Check: `yarn build` works (done, with warnings: one unused import in Content.js, and a
      Bootstrap SVG warning from the CSS minimizer that does not stop the build)
- Check: `yarn build` works and the app runs locally

### Security audit (2026-12-20, checked against OSV.dev)

npm (`yarn.lock`, 1,568 packages): 118 with known advisories.
- lodash 4.17.21: 2 advisories. Fix: 4.18.0 (code injection in `_.template`).
- axios 0.21.1: 24 advisories. Fix: 1.15.2 (or 0.31.1 on the 0.x line).
- node-sass 5.0.0: certificate validation issue. Fix: remove, use `sass` (step 4).
- 115 transitive packages, mostly from react-scripts 4.0.3. Upgrading to react-scripts 5 fixes most.

Maven (Spring Boot 2.4.5, Java 16):
- Spring Boot 2.4.5 is out of support. Its parent POM and Spring Framework 5.3.6 are old.
- tomcat-embed-core 9.0.45: 45 advisories.
- spring-web 5.3.6: 8. spring-core 5.3.6: 4.
- hsqldb 2.5.2: 1 critical-class issue (remote code execution with untrusted input). Fix: 2.7.1.
- Fix path: Spring Boot 3.5.x, which needs Java 17 and a `javax` to `jakarta` import change
  in the Java code. This is a larger change. Decision needed (see below).

Decision (2026-12-20): option (a). The Java backend stays for local use only. It is marked
as unmaintained with known old dependencies, and it is not deployed. Spring Boot is not upgraded.
(Rejected: upgrade to Spring Boot 3.5.x, which needs Java 17 and a jakarta migration.)

Step 4 will also upgrade lodash and axios, then rerun the audit to confirm the results.

### 4a. Scoreboard redesign
- [x] Rebuild the home, team and season match pages from the Scoreboard mockups
- [x] Read JSON only. The app no longer uses the Java API or `REACT_APP_API_URL`
- [x] Show the Cricsheet credit in the footer
- [x] Check in the browser: all 15 teams at 1360, 800 and 390 px, links, filters, unknown team
- [x] Remove packages the app no longer uses: axios, bootstrap, react-bootstrap, lodash, redux, react-redux
- [x] Remove the old images in `src/resources/`

### 5. GitHub Pages
- [x] Use `HashRouter` and set `homepage` to `.` so the build works under any path
- [x] Add `.github/workflows/deploy.yml` to build and publish on push to `static`
- [x] Settings > Pages > Source: "GitHub Actions"
- [x] Allow `static` in the `github-pages` environment (not needed)
- [x] Push the branch
- [x] Check: the live site loads, and refreshing a team page works

### 6. Documentation
- [x] README: refresh data, run locally, Java backend status, deploy, credit Cricsheet

## UX improvements

From the UX review of 2026-12-20. One commit for each phase.

- [x] 1. Data: match stage, merged city names
- [x] 2. Match list and page basics: filters in the URL, "No result", "All seasons", team in the heading,
      previous/next season, page titles, focus and scroll on page changes
- [ ] 3. Links: head-to-head rows and results open the matches between two teams, opponents open the team page
- [ ] 4. Champions and ranking: champions on home, finals and playoffs labelled, title years marked,
      "All time / Last 5 seasons / 2026" switch (default: last 5 seasons)
- [ ] 5. Mobile: wider season bars, tappable season strip, player of the match and opponent names on phones
- [ ] 6. Medal wall: selected player's awards under the wall, player search, filters in the URL, same player
      names on every page, links to and from matches, larger dots to tap, no details on hover only

## Open items

Not done yet, or not verified:

- [ ] Java backend: not run (Java not installed). CSV format only checked.
- [ ] `App.test.js` is the default test and fails (it looks for "learn react"). Not run; ask before running tests.
- [ ] 46 transitive npm advisories remain, all build tooling. Not checked one by one.
- [ ] Java backend: Spring Boot 2.4.5 advisories accepted (option a). Keep the unmaintained note.
- [x] Cricsheet licence is ODC-By 1.0 (see REFERENCES.md). Credit is in the app footer and the README.
- [ ] Old CSV came from Kaggle (CC BY-NC-SA, non-commercial). The new data is from Cricsheet. Confirm this is fine for a public site.

## Later (not in scope)

- Weekly automatic data refresh

## Progress log

- 2026-12-20: Plan written. Source data format checked.
- 2026-12-20: Step 1 done. Created branch `static` and added PLAN.md.
- 2026-12-20: Step 2 done. `scripts/build_data.py` added. Ran with `--fetch`: CSV now has
  1,243 matches (2008-2026); JSON written to `public/data/`. 15 teams. Not committed.
  Open: Java not run; "NA" results still show in the UI (see Later).
- 2026-12-20: Step 4 done. node-sass removed; sass, react-scripts 5, axios 1.22, lodash 4.18.1
  installed. `yarn build` passes. Audit after upgrade: npm direct deps clean; 46 transitive
  advisories remain, all from build tooling (not checked one by one). Java backend marked
  unmaintained. Java still has the Spring Boot 2.4.5 advisories (accepted, option a).
- 2026-12-20: Step 3 done. Services read JSON (or Java if REACT_APP_API_URL is set). Header,
  year list and default year come from meta.json. Data functions tested in Node. Browser check
  pending step 4. Not committed.
- 2026-12-20: Static JSON work committed. Scoreboard redesign built and checked in the browser.
  `yarn build` passes with no warnings.
- 2026-12-20: Switched to a light design with team color bands. Checked all 15 teams at 1360, 800 and 390 px.
- 2026-12-20: Step 5 done. Site deployed with GitHub Actions and checked live in the browser.
- 2026-12-20: Step 6 done. README rewritten.
