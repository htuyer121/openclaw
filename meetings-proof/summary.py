"""Validate the serial browser run and report the full distribution in milliseconds."""
from pathlib import Path
import json
import math
import statistics as stats
import sys

source = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name("observations.jsonl")
host, *rows = [json.loads(s) for s in source.read_text().splitlines()]
settings = ["en-US", "ar-KW", "de-DE"]
confirmation = {r["locale"] for r in rows} == {"de-DE"}
if confirmation:
    settings = ["de-DE"]
n = host["samples"]
assert n >= 20
assert [(r["round"], r["locale"], r["version"]) for r in rows] == [
    (i, setting, v)
    for i in range(-1, n)
    for setting in settings
    for v in (("B", "A") if confirmation and i >= 0 and i % 2 else ("A", "B"))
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
            actual = c["localDay"], c["localTime"], c["day"], c["clock"], c["defaults"]
            expected = {
                ("A", True): (50, 50, 0, 0, 0),
                ("A", False): (0, 0, 0, 0, 0),
                ("B", True): (0, 0, 1, 1, 0),
                ("B", False): (0, 0, 0, 0, 1),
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
    print("| Action | Browser | A | B | Median change | p95 change | Faster pairs |")
    print("|---|---|---:|---:|---:|---:|---:|")
    for action, label in (("first", "Open"), ("refresh", "Refresh")):
        for loc in settings:
            a, b = [[r[action][metric] for r in timed if r["locale"] == loc and r["version"] == v] for v in ("A", "B")]
            dm, dp = [100 * (f(b) / f(a) - 1) for f in (stats.median, p95)]
            wins = sum(y < x for x, y in zip(a, b))
            print(f"| {label} | {loc} | {cell(a)} | {cell(b)} | {dm:+.1f}% | {dp:+.1f}% | {wins}/{n} |")
            if max(dm, dp) >= 20:
                flags.append(f"{metric} {action} {loc}")
print("\nAll timestamps, local headings, clock labels, session identities and ordering matched. Each action issued one list request and all refreshes retained 50 rows.")
if flags:
    print("\nThe 20% slowdown flag was raised for " + ", ".join(flags) + ".")
