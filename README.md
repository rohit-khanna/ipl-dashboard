# IPL Dashboard

Win records, season charts and every match for all IPL teams since 2008.

Live site: https://rohit-khanna.github.io/ipl-dashboard/

It is a React app that reads static JSON files, so no server is needed.

## Run locally

You need Node.js.

```sh
./start.sh
```

Then open http://localhost:3005.

## Update the match data

You need [uv](https://docs.astral.sh/uv/).

```sh
uv run scripts/build_data.py --fetch
```

This downloads the latest matches from Cricsheet and rebuilds the JSON files in
`frontend/my-ipl-dashboard/public/data/`. Please commit the changed files.

The medal wall (`/#/medals`) uses `awards.json` and `appearances.json`, which are only rebuilt with `--fetch`.
Full player names come from `scripts/player_names.json`. Please add new players there if needed.

## Deploy

Every push to `static` builds the app and updates the live site
(see `.github/workflows/deploy.yml`).

## Java backend

`backend/ipl_dashboard` is the original Spring Boot API. The app no longer uses it, and it is not maintained.

## Credits

- Match data from [Cricsheet](https://cricsheet.org), available under the [Open Data Commons Attribution License](http://opendatacommons.org/licenses/by/1.0/). Modified for this site.
- Started as a code-along with the [Java Brains YouTube series](https://youtu.be/aL1oP4GJR7M).
- All sources are listed in [REFERENCES.md](REFERENCES.md).
