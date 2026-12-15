"""Independently score the KC West fixture without reading application code."""
import csv
import math
from pathlib import Path
from statistics import NormalDist

with Path(__file__).with_name("kc-west.tsv").open(encoding="utf-8") as source:
    teams = list(csv.DictReader(source, delimiter="\t"))
assert len(teams) == len({team["number"] for team in teams}) == 33
assert sorted(int(t["rank"]) for t in teams) == list(range(1, 34))


def calculate(team):
    n = len(teams)
    prob = 0.5 + (n + 2 - 2 * int(team["rank"])) / (2 * n * 1.07)
    quantile = NormalDist().inv_cdf
    qual = math.ceil(9 + 7 * quantile(prob) / quantile(0.5 + 0.5 / 1.07) - 1e-10)
    selection = 21 - int(team["seed"]) if team["role"] else 0
    playoff = {"1": 40, "2": 20, "3": 10, "4": 5, "5": 0, "": 0}[team["finish"]]
    award = team["award"]
    judging = 0
    if award:
        first = 60 if award.startswith("Inspire") else 12
        judging = first // (2 ** (int(award[-1]) - 1))
    total = qual + selection + playoff + judging
    keys = ("qual", "selection", "playoff", "judging", "total")
    assert [qual, selection, playoff, judging, total] == [int(team[k]) for k in keys], team
    return total, judging, playoff, selection, qual, float(team["match"])


scores = {t["number"]: calculate(t) for t in teams}
for team in teams:
    position = 1 + sum(v > scores[team["number"]] for v in scores.values())
    assert position == int(team["position"]), team
    assert team["advanced"] == (str(position) if position <= 3 else "-"), team
print("PASS independent KC West scores, positions and direct advancement for 33 teams")
