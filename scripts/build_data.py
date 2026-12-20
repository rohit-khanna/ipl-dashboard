"""Build the IPL dashboard data.

Usage:
    uv run scripts/build_data.py          # rebuild JSON from the local CSV
    uv run scripts/build_data.py --fetch  # download Cricsheet data, update CSV, rebuild JSON
"""

import argparse
import csv
import io
import json
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "backend/ipl_dashboard/src/main/resources/match_data.csv"
OUT_DIR = ROOT / "frontend/my-ipl-dashboard/public/data"
CRICSHEET_URL = "https://cricsheet.org/downloads/ipl_json.zip"

# Same order as FIELD_ARRAY in BatchConfig.java. The CSV has no header row.
COLUMNS = ["id", "city", "date", "player_of_match", "venue", "neutral_venue", "team1", "team2",
           "toss_winner", "toss_decision", "winner", "result", "result_margin", "eliminator",
           "method", "umpire1", "umpire2"]

# Old team names mapped to the current name. Pune Warriors stays separate.
RENAMED_TEAMS = {
    "Delhi Daredevils": "Delhi Capitals",
    "Kings XI Punjab": "Punjab Kings",
    "Royal Challengers Bangalore": "Royal Challengers Bengaluru",
    "Rising Pune Supergiants": "Rising Pune Supergiant",
}


def team_name(name):
    return RENAMED_TEAMS.get(name, name)


def match_to_row(match_id, info):
    outcome = info["outcome"]
    by = outcome.get("by", {})
    umpires = (info.get("officials", {}).get("umpires", []) + ["NA", "NA"])[:2]
    city = info.get("city", "NA")
    venue = info["venue"]
    if city != "NA" and venue.endswith(", " + city):
        venue = venue[: -len(city) - 2]

    if "runs" in by:
        result, margin = "runs", str(by["runs"])
    elif "wickets" in by:
        result, margin = "wickets", str(by["wickets"])
    else:
        result, margin = outcome.get("result", "NA"), "NA"

    winner = outcome.get("winner") or outcome.get("eliminator", "NA")
    teams = [team_name(t) for t in info["teams"]]

    return {
        "id": match_id,
        "city": city,
        "date": info["dates"][0],
        "player_of_match": (info.get("player_of_match") or ["NA"])[0],
        "venue": venue,
        "neutral_venue": "0",
        "team1": teams[0],
        "team2": teams[1],
        "toss_winner": team_name(info["toss"]["winner"]),
        "toss_decision": info["toss"]["decision"],
        "winner": team_name(winner) if winner != "NA" else "NA",
        "result": result,
        "result_margin": margin,
        "eliminator": "Y" if "eliminator" in outcome else "N",
        "method": outcome.get("method", "NA"),
        "umpire1": umpires[0],
        "umpire2": umpires[1],
    }


def fill_missing_cities(rows):
    # Use the city of another match at the same venue.
    city_by_venue = {r["venue"]: r["city"] for r in rows if r["city"] != "NA"}
    for r in rows:
        if r["city"] == "NA":
            r["city"] = city_by_venue.get(r["venue"], "NA")
    return rows


def fetch_cricsheet():
    with urllib.request.urlopen(CRICSHEET_URL, timeout=120) as response:
        archive = zipfile.ZipFile(io.BytesIO(response.read()))
    rows = []
    for name in archive.namelist():
        if name.endswith(".json"):
            info = json.loads(archive.read(name))["info"]
            rows.append(match_to_row(name[: -len(".json")], info))
    rows.sort(key=lambda r: (r["date"], int(r["id"])))
    return fill_missing_cities(rows)


def read_csv():
    with open(CSV_PATH, newline="", encoding="utf-8") as f:
        return [dict(zip(COLUMNS, row)) for row in csv.reader(f)]


def write_csv(rows):
    with open(CSV_PATH, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f, lineterminator="\n")
        for r in rows:
            writer.writerow([r[c] for c in COLUMNS])


def build_json(rows):
    matches = []
    for r in rows:
        # Same rule as MatchDataProcessor.java: team1 batted first.
        other = r["team2"] if r["toss_winner"] == r["team1"] else r["team1"]
        if r["toss_decision"] == "bat":
            first, second = r["toss_winner"], other
        else:
            first, second = other, r["toss_winner"]
        matches.append({
            "id": int(r["id"]),
            "city": r["city"],
            "date": r["date"],
            "playerOfMatch": r["player_of_match"],
            "venue": r["venue"],
            "team1": first,
            "team2": second,
            "tossWinner": r["toss_winner"],
            "tossDecision": r["toss_decision"],
            "matchWinner": r["winner"],
            "result": r["result"],
            "resultMargin": r["result_margin"],
            "umpire1": r["umpire1"],
            "umpire2": r["umpire2"],
        })
    matches.sort(key=lambda m: (m["date"], m["id"]))

    stats = {}
    for m in matches:
        for name in (m["team1"], m["team2"]):
            stats.setdefault(name, {"matches": 0, "wins": 0})["matches"] += 1
        if m["matchWinner"] in stats:
            stats[m["matchWinner"]]["wins"] += 1

    teams = [
        {"id": i, "name": name, "totalMatches": s["matches"], "totalWins": s["wins"]}
        for i, (name, s) in enumerate(sorted(stats.items()), start=1)
    ]
    years = sorted({int(m["date"][:4]) for m in matches})
    meta = {
        "years": years,
        "defaultYear": years[-1],
        "latestDate": matches[-1]["date"],
    }

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for name, data in (("teams.json", teams), ("matches.json", matches), ("meta.json", meta)):
        with open(OUT_DIR / name, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Wrote {len(teams)} teams and {len(matches)} matches to {OUT_DIR}")


def main():
    parser = argparse.ArgumentParser(description="Build IPL dashboard data files.")
    parser.add_argument("--fetch", action="store_true",
                        help="download the latest data from Cricsheet and update the CSV first")
    args = parser.parse_args()

    if args.fetch:
        rows = fetch_cricsheet()
        write_csv(rows)
        print(f"Wrote {len(rows)} matches to {CSV_PATH}")
    else:
        rows = read_csv()
    build_json(rows)


if __name__ == "__main__":
    main()
