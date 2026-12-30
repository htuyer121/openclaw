# Controlled repeat for Arabic Refresh and German navigation

[Review on the measured revision](https://github.com/openclaw/openclaw/pull/236097#issuecomment-8211950371) · [Original protocol, revisions and setup](README.md)

## Findings for the Control UI owner

[All timings, order effects and baseline comparisons](repeat-results.md) · [Redacted observations](repeat.jsonl) · [Analysis script](repeat.py) · [Plan committed before timing](https://github.com/htuyer121/openclaw/blob/e45d22811f4d68294262681086bf4bfd6d15edf2/meetings-proof/repeat.md)

A is the [original build](https://github.com/openclaw/openclaw/commit/69abbb1333dc07fb227450085b0a078dbafa8ce8). B is [the reviewed revision](https://github.com/htuyer121/openclaw/commit/fe704064b36e45ed7c9bc743b302cbcc2c39692c). Both module digests and the Chromium version match the initial study.

- **Arabic Refresh showed a repeatable cost.** Median response to layout rose from 12.25 to 13.60 ms (+1.35 ms, +11.0%). It rose in both orders. The approximate 95% interval for the median difference was +0.50 to +3.00 ms. Comparing the earlier and later original builds' runs gave a +0.20 ms gap in medians. The wider click-to-layout median rose by 4.05 ms, with a difference interval of −0.20 to +8.90 ms.
- **German navigation p95 was sensitive to order.** It rose from 1533.00 to 1562.10 ms (+1.9%). The differences by order were +57.30 and −35.60 ms. The two sets of original-build runs differed by 110.40 ms at p95. The overall difference interval of −103.20 to +114.00 ms leaves the direction uncertain.
- **First render improved in both orders.** The median from the list response to layout fell by 25.50 ms in Arabic and 25.60 ms in German. German Refresh rose by 0.50 ms at the median. All 160 measured opens and 160 refreshes returned the expected page and labels, issued one request per action and retained all 50 rows on Refresh.

**The performance hold remains for owner review.** No combined cell increased by 20% in this repeat. Two order-specific results crossed that threshold in the Arabic ABBA subset of 20 observations per build. Refresh response-to-layout median rose from 11.90 to 14.35 ms (+20.6%) and click-to-layout p95 rose from 87.60 to 112.60 ms (+28.5%). In BAAB the corresponding changes were +3.9% and −3.6%. Both subsets and the earlier German flag are part of the evidence. The repeat cannot isolate the cause of the Refresh cost.

The isolated test Gateway emitted socket listener count warnings at startup as in the earlier trials. All browser checks and the Gateway test passed. Only generated session data was used.

## Plan

Use the original acceptance rule. Keep the 20% stop and flag slower cells for the Control UI owner. The repeat adds information for that decision. The original measurements remain in the record.

Use the same Chromium configuration, synthetic data and builds as the initial series. Start each trial with a new browser context, open the real route, then use Refresh once. Run only Arabic/Kuwait and German/Berlin. The two questions are whether the Arabic median from Refresh response to layout increases again, and whether the German p95 from navigation to layout increases again.

For each locale run 20 blocks of four trials, alternating ABBA and BAAB. A is the merge base, B is the proposed change. Both versions take each of the four positions ten times. Measure 40 fresh browser contexts per version per locale following a separate instrumented pass per version and locale. Keep all timed observations and the same label, request and retained-row checks. Each four-trial block provides two measurements of the original build to estimate ordinary variation over the same time window.

Show both versions' medians, nearest-rank p95s and ranges for each interval, including the two original measurements within each block as a separate A/A comparison. A small or reversed difference on repeat cannot rule out a slowdown. The host is shared and the number of tail observations is limited.

Run from the [disposable clone](README.md) with the harness in the ignored workload directory and the product checkout at the pinned B revision. If both builds are already available, keep any earlier observations under a different name, then run

```sh
MEETINGS_REPEAT=1 bash .artifacts/meetings-workload/run.sh --use-built
```

On a fresh clone omit `--use-built` to build both revisions first.

Validate and summarize a new run with

```sh
python3 .artifacts/meetings-workload/repeat.py .artifacts/meetings-route/observations.jsonl
```

To check the published numbers without running a Gateway, use `python3 meetings-proof/repeat.py` on the evidence branch. The analysis retains every timed block and excludes only the four planned instrumented contexts.
