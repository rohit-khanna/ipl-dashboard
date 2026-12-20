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
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CSV_PATH = ROOT / "backend/ipl_dashboard/src/main/resources/match_data.csv"
OUT_DIR = ROOT / "frontend/my-ipl-dashboard/public/data"
NAMES_PATH = ROOT / "scripts/player_names.json"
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

# Cricsheet lists some grounds under two cities. Use the one at the end of the venue name.
VENUE_CITIES = ("Bengaluru", "New Chandigarh", "Navi Mumbai")

BOWLER_WICKETS = {"bowled", "caught", "caught and bowled", "lbw", "stumped", "hit wicket"}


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


def get_performance(innings, player):
    """Return the batting and bowling figures of a player, for example "57 off 35 and 1/21"."""
    runs = balls = wickets = conceded = 0
    bowled = False
    for inning in innings:
        if inning.get("super_over"):
            continue
        for over in inning.get("overs", []):
            for ball in over["deliveries"]:
                extras = ball.get("extras", {})
                if ball["batter"] == player:
                    runs += ball["runs"]["batter"]
                    balls += "wides" not in extras
                if ball["bowler"] == player:
                    bowled = True
                    conceded += ball["runs"]["total"] - sum(
                        extras.get(k, 0) for k in ("byes", "legbyes", "penalty"))
                    wickets += sum(w["kind"] in BOWLER_WICKETS for w in ball.get("wickets", []))
    parts = []
    if balls:
        parts.append(f"{runs} off {balls}")
    if bowled:
        parts.append(f"{wickets}/{conceded}")
    return " and ".join(parts)


def get_award(game, names):
    info = game["info"]
    player = info["player_of_match"][0]
    outcome = info["outcome"]
    team = next(t for t, players in info["players"].items() if player in players)
    opponent = next(t for t in info["teams"] if t != team)
    result = "Won" if team in (outcome.get("winner"), outcome.get("eliminator")) else "Lost"
    stage = info["event"].get("stage")
    return {
        "player": names.get(player, player),
        "season": int(info["dates"][0][:4]),
        "date": info["dates"][0],
        "stage": "League" if not stage else "Final" if stage == "Final" else "Playoff",
        "team": team_name(team),
        "opponent": team_name(opponent),
        "venue": info["venue"].split(",")[0],
        "did": get_performance(game["innings"], player),
        "result": f"{result} super over" if "eliminator" in outcome else result,
    }


def build_medals(games):
    names = json.loads(NAMES_PATH.read_text(encoding="utf-8"))
    awards = [get_award(g, names) for g in games if g["info"].get("player_of_match")]
    counts = Counter(
        (names.get(player, player), int(g["info"]["dates"][0][:4]), team_name(team))
        for g in games for team, players in g["info"]["players"].items() for player in players)
    appearances = [
        {"player": player, "season": season, "team": team, "matches": matches}
        for (player, season, team), matches in sorted(counts.items())
    ]
    write_json("awards.json", awards)
    write_json("appearances.json", appearances)
    print(f"Wrote {len(awards)} awards to {OUT_DIR}")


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
    games = {name[: -len(".json")]: json.loads(archive.read(name))
             for name in archive.namelist() if name.endswith(".json")}
    ids = sorted(games, key=lambda i: (games[i]["info"]["dates"][0], int(i)))
    rows = [match_to_row(i, games[i]["info"]) for i in ids]
    return fill_missing_cities(rows), [games[i] for i in ids]


def read_csv():
    with open(CSV_PATH, newline="", encoding="utf-8") as f:
        return [dict(zip(COLUMNS, row)) for row in csv.reader(f)]


def write_csv(rows):
    with open(CSV_PATH, "w", newline="", encoding="utf-8") as f:
        writer = csv.writer(f, lineterminator="\n")
        for r in rows:
            writer.writerow([r[c] for c in COLUMNS])


def write_json(name, data):
    with open(OUT_DIR / name, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)


def clean_place(city, venue):
    for name in VENUE_CITIES:
        if venue.endswith(", " + name):
            return name, venue[: -len(name) - 2]
    return ("Bengaluru" if city == "Bangalore" else city), venue


def read_stages():
    # Every final and playoff has an award, so awards.json gives the stage of each match.
    awards = json.loads((OUT_DIR / "awards.json").read_text(encoding="utf-8"))
    return {(a["date"], frozenset((a["team"], a["opponent"]))): a["stage"] for a in awards}


def build_json(rows):
    stages = read_stages()
    names = json.loads(NAMES_PATH.read_text(encoding="utf-8"))
    matches = []
    for r in rows:
        city, venue = clean_place(r["city"], r["venue"])
        # Same rule as MatchDataProcessor.java: team1 batted first.
        other = r["team2"] if r["toss_winner"] == r["team1"] else r["team1"]
        if r["toss_decision"] == "bat":
            first, second = r["toss_winner"], other
        else:
            first, second = other, r["toss_winner"]
        matches.append({
            "id": int(r["id"]),
            "city": city,
            "date": r["date"],
            "stage": stages.get((r["date"], frozenset((first, second))), "League"),
            "playerOfMatch": names.get(r["player_of_match"], r["player_of_match"]),
            "venue": venue,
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
        write_json(name, data)
    print(f"Wrote {len(teams)} teams and {len(matches)} matches to {OUT_DIR}")


def main():
    parser = argparse.ArgumentParser(description="Build IPL dashboard data files.")
    parser.add_argument("--fetch", action="store_true",
                        help="download the latest data from Cricsheet and update the CSV first")
    args = parser.parse_args()

    if args.fetch:
        rows, games = fetch_cricsheet()
        write_csv(rows)
        build_medals(games)
        print(f"Wrote {len(rows)} matches to {CSV_PATH}")
    else:
        rows = read_csv()
    build_json(rows)


if __name__ == "__main__":
    main()
