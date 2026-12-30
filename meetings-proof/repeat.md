# Controlled repeat for Arabic Refresh and German navigation

[Review on the measured revision](https://github.com/openclaw/openclaw/pull/236097#issuecomment-8211950371) · [Original protocol, revisions and setup](README.md)

## Plan

Use the original acceptance rule. Keep the 20% stop and flag slower cells for the Control UI owner. The repeat adds information for that decision. The original measurements remain in the record.

Use the same Chromium configuration, synthetic data and builds as the initial series. Start each trial with a new browser context, open the real route, then use Refresh once. Run only Arabic/Kuwait and German/Berlin. The two questions are whether the Arabic median from Refresh response to layout increases again, and whether the German p95 from navigation to layout increases again.

For each locale run 20 blocks of four trials, alternating ABBA and BAAB. A is the merge base, B is the proposed change. Both versions take each of the four positions ten times. Measure 40 independent browser contexts per version per locale following a separate instrumented pass per version and locale. Keep all timed observations and the same label, request and retained-row checks. Each four-trial block provides two measurements of the original build to estimate ordinary variation over the same time window.

Show both versions' medians, nearest-rank p95s and ranges for each interval, including the two original measurements within each block as a separate A/A comparison. A small or reversed difference on repeat cannot rule out a slowdown. The host is shared and the number of tail observations is limited.

Run from the [disposable clone](README.md) with the harness in the ignored workload directory and the product checkout at the pinned B revision. If both builds are already available, keep any earlier observations under a different name, then run

```sh
MEETINGS_REPEAT=1 bash .artifacts/meetings-workload/run.sh --use-built
```

On a fresh clone omit `--use-built` to build both revisions first.
