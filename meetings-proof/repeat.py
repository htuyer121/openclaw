"""Report every timing cell, baseline variation and stratified block bootstrap intervals."""
import json
import math
from pathlib import Path
import random
from statistics import median
import sys

source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("repeat.jsonl")
host, *rows = [json.loads(line) for line in source.read_text().splitlines()]
locales = {"ar-KW": "Asia/Kuwait", "de-DE": "Europe/Berlin"}
n = host["samples"]
assert n == 20
assert host["expected"]["A"] != host["expected"]["B"]
assert [(r["round"], r["locale"], r["version"]) for r in rows] == [
    (i, locale, version)
    for i in range(-1, n)
    for locale in locales
    for version in ("AB" if i < 0 else "BAAB" if i % 2 else "ABBA")
]
for row in rows:
    assert row["timezoneId"] == locales[row["locale"]]
    opened, refreshed = row["first"], row["refresh"]
    assert opened["requests"] == 1 and refreshed["requests"] == 2
    assert not opened["clicked"] and refreshed["clicked"] and refreshed["retained"] == 50
    for action in (opened, refreshed):
        assert action["correct"] and action["exact"] and action["days"] >= 2
        assert 0 < action["render"] <= action["total"]
        counts = action["counters"]
        if row["round"] == -1:
            assert row["profile"]["samples"] > 0 and row["profile"]["routeFunctions"] > 0
            keys = ("localDay", "localTime", "day", "clock", "defaults")
            expected = {
                "A": [(50, 50, 0, 0, 0), (0, 0, 0, 0, 0)],
                "B": [(0, 0, 1, 1, 0), (0, 0, 0, 0, 1)],
            }
            assert tuple(counts[k] for k in keys) == expected[row["version"]][int(action["clicked"])]
        else:
            assert counts is None and "profile" not in row

timed = [r for r in rows if r["round"] >= 0]
loads = [r["load"][0] for r in timed]
rng = random.Random(236097)
# Resample complete blocks within each order, retaining the two A and two B runs together.
draws = [
    rng.choices(range(0, n, 2), k=n // 2) + rng.choices(range(1, n, 2), k=n // 2)
    for _ in range(10000)
]

def p95(values):
    return sorted(values)[math.ceil(0.95 * len(values)) - 1]

def cell(values):
    return f"{median(values):.2f} / {p95(values):.2f} ({min(values):.1f}–{max(values):.1f})"

def grouped(blocks, indices):
    return [[x for i in indices for x in blocks[i][v]] for v in "AB"]

def changes(blocks, indices):
    aa, bb = grouped(blocks, indices)
    return median(bb) - median(aa), p95(bb) - p95(aa)

def interval(values):
    xs = sorted(values)
    return f"[{xs[249]:+.2f}, {xs[9749]:+.2f}]"

def delta(a, b):
    if abs(b - a) < 1e-6:
        return "0.00 (0.0%)"
    pct = 100 * (b / a - 1)
    label = f"{b-a:+.2f} ({pct:+.1f}%)"
    if pct >= 20:
        return "**STOP " + label + "**"
    return f"**{label}**" if b > a else label

print("# Controlled Meetings timings\n")
print(f"Chromium {host['browser']} on {host['platform']}, {host['cpu']}, {host['cpus']} logical CPUs.")
print(f"One-minute host load ranged from {min(loads):.2f} to {max(loads):.2f}, median {median(loads):.2f}.")
print(f"All {len(timed)} timed opens and {len(timed)} refreshes passed the correctness checks.")
print("Four extra instrumented contexts verified the original formatter counts and are excluded from timing.\n")
print("Times in milliseconds. Each A and B cell gives the median / nearest-rank p95 (range) for 40 trials.")
print("Changes are B minus A. Bold values mark increases. STOP marks increases of at least 20%.\n")
print("| Browser and interval | A | B | Median change | p95 change |")
print("|---|---:|---:|---:|---:|")
controls, estimates = [], []
for locale in locales:
    for action, metric, label in [
        ("first", "render", "Open from response"),
        ("refresh", "render", "Refresh from response"),
        ("first", "total", "Open from navigation"),
        ("refresh", "total", "Refresh from click"),
    ]:
        name = f"{locale} {label}"
        blocks = [
            {v: [r[action][metric] for r in timed
                 if r["round"] == i and r["locale"] == locale and r["version"] == v] for v in "AB"}
            for i in range(n)
        ]
        a, b = [[t for block in blocks for t in block[v]] for v in "AB"]
        dm, dp = delta(median(a), median(b)), delta(p95(a), p95(b))
        print(f"| {name} | {cell(a)} | {cell(b)} | {dm} | {dp} |")
        first, second = zip(*(block["A"] for block in blocks))
        differences = [y - x for x, y in zip(first, second)]
        controls.append(
            f"| {name} | {median(first):.2f} / {p95(first):.2f} | {median(second):.2f} / {p95(second):.2f} "
            f"| {median(second)-median(first):+.2f} / {p95(second)-p95(first):+.2f} "
            f"| {median(differences):+.2f} / {median(map(abs, differences)):.2f} |"
        )
        medians, tails = zip(*(changes(blocks, indices) for indices in draws))
        by_order = []
        for i in (0, 1):
            aa, bb = grouped(blocks, range(i, n, 2))
            by_order.append(" / ".join(delta(f(aa), f(bb)) for f in (median, p95)))
        estimates.append(
            f"| {name} | {interval(medians)} | {interval(tails)} "
            f"| {by_order[0]} | {by_order[1]} |"
        )
print("\n## Baseline against itself\n")
print("First and second A refer to the earlier and later runs of the original build in each block. Each has 20 trials.")
print("The last column reports the median signed and median absolute difference within a block.\n")
print("| Browser and interval | First A median / p95 | Second A median / p95 | Change in median / p95 | Within-block signed / absolute |")
print("|---|---:|---:|---:|---:|")
print(*controls, sep="\n")
print("\n## Sampling uncertainty and order\n")
print("Approximate 95% percentile intervals for B minus A use 10,000 resamples of complete blocks within each order, seed 236097.")
print("The last two columns split the observed changes by order, with 20 observations per version in each split.\n")
print("| Browser and interval | Median interval | p95 interval | ABBA median / p95 change | BAAB median / p95 change |")
print("|---|---:|---:|---:|---:|")
print(*estimates, sep="\n")
print("\nThese estimates describe this run. An interval spanning zero leaves the direction uncertain.")
print("The p95 is the third-largest of 40 timings. The split samples have just 20 timings each.")
print("Order balancing cannot remove every time trend on a shared host. A/A differences do not prove equivalence.")
