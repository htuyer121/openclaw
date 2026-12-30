"""Validate the serial browser run and report the full distribution in milliseconds."""
from pathlib import Path
import json
import math
import statistics as stats
import sys

source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("observations.jsonl")
host, *rows = [json.loads(s) for s in source.read_text().splitlines()]
settings = ["en-US", "ar-KW", "de-DE"]
n = host["samples"]
assert n == 24
assert [(r["round"], r["locale"], r["version"]) for r in rows] == [
    (i, setting, v)
    for i in range(-1, n)
    for setting in settings
    for v in ("AB" if i < 0 else ("ABC", "CBA", "BCA", "ACB", "CAB", "BAC")[i % 6])
]
for row in rows:
    a, b = row["first"], row["refresh"]
    assert a["requests"] == 1 and b["requests"] == 2 and b["retained"] == 50
    assert a["correct"] and b["correct"] and a["exact"] and b["exact"]
    assert not a["clicked"] and b["clicked"]
    assert 0 < a["render"] <= a["total"] and 0 < b["render"] <= b["total"]
    if row["round"] == -1:
        assert row["profile"]["samples"] > 0
        assert row["profile"]["routeFunctions"] > 0
        for action in (a, b):
            c = action["counters"]
            actual = c["localDay"], c["localTime"], c["day"], c["clock"], c["defaults"], c["zone"]
            expected = {
                ("A", True): (a["days"], 50, 0, 0, 0, 0),
                ("A", False): (0, 0, 0, 0, 0, 0),
                ("B", True): (0, 0, 1, 1, 0, 1),
                ("B", False): (0, 0, 0, 0, 0, 1),
            }[row["version"], action is a]
            assert actual == expected, (actual, expected)
    else:
        assert a["counters"] is None and b["counters"] is None

def p95(xs):
    return sorted(xs)[math.ceil(len(xs) * 0.95) - 1]

def cell(xs):
    return f"{stats.median(xs):.2f} / {p95(xs):.2f} ({min(xs):.1f}–{max(xs):.1f})"

timed = [r for r in rows if r["round"] >= 0]
loads = [r["load"][0] for r in timed]
print(f"Chromium {host['browser']} on {host['platform']}, {host['cpu']}, {host['cpus']} logical CPUs.")
print(f"One-minute host load during measurement ranged from {min(loads):.2f} to {max(loads):.2f} (median {stats.median(loads):.2f}).")
print(f"Each cell has {n} observations and shows median / nearest-rank p95 (min–max) in ms. Lower is better.")
print(f"The last column counts pairs in which B was faster. The {len(rows) - len(timed)} separate counting and profiling runs are excluded.")
flags = []
for metric, title in (("render", "WebSocket response to layout"), ("total", "Navigation or Refresh click to layout")):
    print(f"\n### {title}\n")
    print("| Action | Browser | A | B | C (same as A) | B vs A median | B vs A p95 | C vs A median | C vs A p95 | Faster B than A |")
    print("|---|---|---:|---:|---:|---:|---:|---:|---:|---:|")
    for action, label in (("first", "Open"), ("refresh", "Refresh")):
        for loc in settings:
            a, b, c = [[r[action][metric] for r in timed if r["locale"] == loc and r["version"] == v] for v in ("A", "B", "C")]
            dm, dp = [100 * (f(b) / f(a) - 1) for f in (stats.median, p95)]
            cm, cp = [100 * (f(c) / f(a) - 1) for f in (stats.median, p95)]
            wins = sum(y < x for x, y in zip(a, b))
            print(f"| {label} | {loc} | {cell(a)} | {cell(b)} | {cell(c)} | {dm:+.1f}% | {dp:+.1f}% | {cm:+.1f}% | {cp:+.1f}% | {wins}/{n} |")
            if max(dm, dp) >= 20:
                flags.append(f"{metric} {action} {loc}")
print("\nAll timestamps, local headings, clock labels, session identities and ordering matched. Each action issued one list request and all refreshes retained 50 rows.")
if flags:
    print("\nThe 20% slowdown flag was raised for " + ", ".join(flags) + ".")

from random import Random
random = Random(236097)
def bootstrap(xs):
    draws = sorted(stats.median(random.choices(xs, k=len(xs))) for _ in range(5000))
    return f"{stats.median(xs):+.2f} [{draws[125]:+.2f}, {draws[4874]:+.2f}]"

print("\n### Paired differences in milliseconds\n")
print("Each triplet contains one candidate (B) and two loads of the same main bundle (A and C). Each of the six possible orders occurs four times per setting.")
print("For each triplet, compare B to the mean of A and C. C minus A is the same-build control. Values show the median of the differences and a 95% percentile bootstrap interval from 5,000 resamples of the triplets (seed 236097). These intervals describe this workload, with no multiple-comparison adjustment.\n")
print("| Interval | Setting | B − mean(A, C) | C − A |")
print("|---|---|---:|---:|")
for metric in ("render", "total"):
    for action in ("first", "refresh"):
        for setting in [*settings, "all"]:
            data = {v: {(r["locale"], r["round"]): r[action][metric] for r in timed
                        if r["version"] == v and setting in ("all", r["locale"])} for v in "ABC"}
            assert set(data["A"]) == set(data["B"]) == set(data["C"])
            a, b, c = data["A"], data["B"], data["C"]
            delta = [b[i] - (a[i] + c[i]) / 2 for i in a]
            noise = [c[i] - a[i] for i in a]
            print(f"| {action} {metric} | {setting} | {bootstrap(delta)} | {bootstrap(noise)} |")
