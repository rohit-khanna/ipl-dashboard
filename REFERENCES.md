# References

Sources used in this project. Last checked: 2026-12-20.

## Match data

| Source | Used for | Licence |
|---|---|---|
| [Cricsheet IPL JSON](https://cricsheet.org/downloads/ipl_json.zip) | All current match data: 1,243 matches, 2008 to 31 May 2026 | [ODC-By 1.0](http://opendatacommons.org/licenses/by/1.0/) ([summary](https://cricsheet.org/licensing/)) |
| [Kaggle: nowke9/ipldata](https://www.kaggle.com/nowke9/ipldata) | Original CSV, 2008 to 2020. Replaced by Cricsheet | CC BY-NC-SA, as noted in `PLAN.md`. Not checked again |

Cricsheet asks for credit on any public use. Suggested text for the site:

> Match data from Cricsheet (https://cricsheet.org), available under the Open Data Commons Attribution License. Modified for this site.

Changes we make to the data in `scripts/build_data.py`:

- Old team names are changed to current names. Pune Warriors stays separate.
- A repeated city is removed from venue names, and missing cities are filled in where possible.
- Teams are put in batting order, using the toss result.
- Win totals are calculated from the match results.

## Team colors

The app keeps these colors in `frontend/my-ipl-dashboard/src/teams.js`. The Scoreboard mockups use the same ones.

Current teams: read from the team cards and background images on [iplt20.com/teams](https://www.iplt20.com/teams). "Main" and "accent" are our own labels. These are website colors, not published brand guidelines.

| Team | Main | Accent |
|---|---|---|
| Chennai Super Kings | `#F9ED25` | `#0668B3` |
| Delhi Capitals | `#253E8A` | `#F04945` |
| Gujarat Titans | `#0B1D34` | `#BD9E5E` |
| Kolkata Knight Riders | `#602F92` | `#F2C028` |
| Lucknow Super Giants | `#AA003B` | `#F1A348` |
| Mumbai Indians | `#005289` | `#EDCE83` |
| Punjab Kings | `#D52027` | `#FFDEAD` |
| Rajasthan Royals | `#ED1164` | `#26235E` |
| Royal Challengers Bengaluru | `#D6272E` | `#001F61` |
| Sunrisers Hyderabad | `#F04E23` | `#FF7D19` |

The app and mockups use `#DE0D5E` for Rajasthan Royals. It is a darker shade from the same image, and white text is easier to read on it.

Former teams: no official source was found. These are logo colors from brandpalettes.com, a third-party site.

| Team | Main | Accent | Source |
|---|---|---|---|
| Deccan Chargers | `#425170` | `#AE0B2C` | [Palette](https://brandpalettes.com/ipl-deccan-chargers-logo-colors/) |
| Kochi Tuskers Kerala | `#7F3F98` | `#03B3DC` | [Palette](https://brandpalettes.com/ipl-kochi-tuskers-kerala-logo-colors/) |
| Pune Warriors | `#EA4C2D` | `#FCF105` | [Palette](https://brandpalettes.com/ipl-pune-warriors-india-logo-colors/) |
| Rising Pune Supergiant | `#9E3495` | `#FBCE58` | [Palette](https://brandpalettes.com/ipl-rising-pune-supergiant-logo-colors/) |
| Gujarat Lions | `#A8480C` | None | Our own choice. No source found |

## Design

- Mockups: [IPL dashboard UX mockups](https://claude.ai/artifact/Swjwo8pysqH4NG3ZXneVQB) (private to the owner)
- Fonts, from Google Fonts: [Archivo](https://fonts.google.com/specimen/Archivo) (Blue tables mockups), [Barlow](https://fonts.google.com/specimen/Barlow) and [Barlow Condensed](https://fonts.google.com/specimen/Barlow+Condensed) (app and Scoreboard mockups)
- Images in `frontend/my-ipl-dashboard/src/resources/`: no longer used by the app. The logos came from [kreditings.com](https://kreditings.com/ipl-logo-png/). Other sources were not recorded, and usage rights were not checked.

## Code and security

- Original tutorial: [Java Brains video series](https://youtu.be/aL1oP4GJR7M)
- Package security advisories: [OSV.dev](https://osv.dev). Results are in `PLAN.md`.
