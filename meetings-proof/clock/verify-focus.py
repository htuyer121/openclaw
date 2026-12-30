"""Cross-check redacted measurements for both browsers without a UI driver."""
from pathlib import Path
import json
import sys

log = Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name("focus.jsonl")
rows = [json.loads(line) for line in log.read_text().splitlines()]
assert len(rows) == 28
assert {r["name"] for r in rows} == {"chromium", "webkit"}
assert len({r["hash"] for r in rows}) == 2
assert all(len({r["hash"] for r in rows if r["build"] == build}) == 1 for build in ("B","old"))
for engine in ["webkit", "chromium"]:
    for build, fallback in [("old", False), ("B", False), ("B", True)]:
        cases = [r for r in rows if (r["name"], r["build"], r["fallback"]) == (engine,build,fallback)]
        steps = ["start","returned"]
        if build == "B":
            steps += ["english","german","kuwait","automatic"]
        assert [c["step"] for c in cases] == steps
        for c in cases:
            assert c["focused"] and c["sameLink"]
            assert c["timestamp"] == "2026-08-27T09:00:00.000Z"
            en = c["step"] in ("start","english")
            assert c["lang"] == ("en" if en else "de")
            assert c["date"] == c["wantedDate"] == ("August 27, 2026" if en else "27. August 2026")
            kw = c["step"] == "kuwait"
            assert c["systemZone"] == ("Asia/Kuwait" if kw else "America/New_York")
            assert c["wantedClock"].split()[0] == ("12:00" if kw else "05:00")
            if build == "old" and c["step"] == "returned":
                assert c["clock"] == "12:00" != c["wantedClock"]
            else:
                assert c["clock"] == c["wantedClock"]
        assert cases[1]["lists"] >= cases[0]["lists"] + 2
        if build == "B":
            assert cases[4]["lists"] > cases[3]["lists"] and cases[5]["lists"] > cases[4]["lists"]
        print(engine, cases[0]["version"], build, "fallback" if fallback else "native", " → ".join(c["clock"] for c in cases))
