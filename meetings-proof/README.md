# Meetings route measurement for OpenClaw [#236097](https://github.com/openclaw/openclaw/pull/236097)

[Controlled Arabic and German repeat with baseline variation and timing tradeoffs](repeat.md)

## Built route acceptance rule

Compare the PR with its merge base using the same 50 synthetic meetings served by an isolated Gateway. Chromium runs serially at 390 × 840 with 4× CPU throttling in English/New York, Arabic/Kuwait and German/Berlin. Each setting gets at least 20 alternating pairs. Each fresh browser context opens `/meetings` and uses Refresh once.

A win requires correct day groups and clocks, one list request per action, two shared display formatters on first load, no display formatter rebuild or row replacement on unchanged refresh, and lower median response-to-layout time on open. I will check median and p95 for both actions against the observed spread, investigate any repeated regression and flag any 20% slowdown. Page navigation and click timing will be reported separately from the interval starting at the WebSocket response.

The timed section starts in the first browser message listener for the matching `transcripts.list` response. It ends on the DOM update with 50 timestamp elements, a nonbusy list and a synchronous layout read. The wider times start at browser navigation or capture of the actual menu-item click. Neither is a paint measurement. Loads use a fresh Chromium context with a cold HTTP cache and an already running Gateway. Refresh uses the same page. Separate instrumented passes count explicit formatter constructions and native locale calls, outside the timing runs. The mounted renderer replays in the original PR are separate experiments.


## Reproduce the comparison

Use a clean disposable clone, Node 24.22.1, pnpm 12.15.0, Python 3 and Chromium. The runner temporarily switches commits. Keep the workload in the ignored artifact directory so that it survives the switch.

```sh
git clone --branch agent/codex/meetings-route-proof --single-branch https://github.com/htuyer121/openclaw.git meetings-benchmark
cd meetings-benchmark
mkdir -p .artifacts
cp -R meetings-proof .artifacts/meetings-workload
git switch --detach fe704064b36e45ed7c9bc743b302cbcc2c39692c
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec playwright install chromium
bash .artifacts/meetings-workload/run.sh
python3 .artifacts/meetings-workload/summary.py .artifacts/meetings-route/observations.jsonl
```

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to select an installed Chromium binary. I used the binary version in [the results](results.md) and ran the two pinned `pnpm ui:build` commands ahead of the browser test. The runner's `--use-built` option reuses those builds.

- **A** is the [merge base](https://github.com/openclaw/openclaw/commit/69abbb1333dc07fb227450085b0a078dbafa8ce8).
- **B** is the [PR with the test lint fix](https://github.com/htuyer121/openclaw/commit/fe704064b36e45ed7c9bc743b302cbcc2c39692c).

The only changes in B are the Meetings library and its regression test. The same loopback Gateway serves both bundles. The fixture starts a real Gateway in temporary test state, disables plugins and cron, creates an ephemeral login and seeds 51 synthetic sessions. The first 50 cover the New York daylight saving transition. The browser checks the received Meetings module against each build's SHA-256 digest, opens the mobile menu and clicks Refresh. Tests compare all session IDs and times in the response and all headings, clock labels and ordered timestamps in the DOM against independently computed browser-local values.

The [per-trial data](observations.jsonl) starts with host and browser information. Round −1 profiles each version and locale once. Rounds 0 through 19 have no counters or CPU profiler. Each locale uses A then B in every round, so this is a serial, fixed-order comparison. The `requests` field is cumulative within a context. Each open has one request and Refresh brings the count to two. The `render` and `total` fields use the narrower and wider intervals respectively.

## Formatter counts

All three locale settings gave the same counts in separate instrumented runs.

| Action | A | B |
|---|---|---|
| Open | 50 native date calls and 50 native time calls, zero explicit display constructors | One day and one clock constructor, zero per-row native locale calls |
| Unchanged Refresh | Zero display constructors or native locale calls | Zero display constructors or native locale calls, one default formatter to check browser settings |

Native locale calls do not expose engine-internal allocation counts. The numbers here describe calls intercepted in JavaScript. All 50 row nodes survived each Refresh. The earlier mounted-page replays reported in the PR are excluded from this workload.

## German Refresh follow-up

The initial German Refresh median crossed the 20% slowdown flag. I ran a second independent series on the same pair of builds, limiting it to German and alternating which version goes first. There are ten A/B and ten B/A pairs. Both the [initial run](results.md) and [confirmation](confirmation.md) include all measured samples. The [confirmation data](confirmation.jsonl) is separate. The [original driver](https://github.com/htuyer121/openclaw/blob/34cefa05e60055320e20f38b93fcf5d35c1cc03e/meetings-proof/browser.mjs) used a directory swap after each trial. The follow-up driver swaps before a trial when the requested version changes. All swaps occur between browser contexts, outside the measurements.

After the first run, keep the same built assets and run the following in the same disposable clone.

```sh
mv .artifacts/meetings-route/observations.jsonl .artifacts/meetings-route/original.jsonl
MEETINGS_CONFIRM_GERMAN=1 bash .artifacts/meetings-workload/run.sh --use-built
python3 .artifacts/meetings-workload/summary.py .artifacts/meetings-route/observations.jsonl
```

## Interpretation

First-load response to layout fell by 21–32% at the median across the three locales. It improved in all 60 initial pairs and all 20 follow-up pairs. Full navigation medians in the initial series changed by −3.3% to +1.3%. These results support a narrower claim about list rendering. Refresh timing is mixed, including an increase in the initial Arabic median of 0.8 ms.

**Refresh follow-up.** The German median rose 25.7% (+3.20 ms), crossing the predeclared 20% flag. I ran 20 additional German pairs on the same builds, alternating which version went first. Refresh went from 13.65 to 13.25 ms at the median and 16.30 to 15.50 ms at p95. Click to layout went from 85.60 to 85.15 ms at the median. Opening still improved in every pair. The initial Refresh slowdown did not repeat. The wider navigation p95 rose 3.6% in the repeat. I’m claiming only the open response-to-layout improvement and flagging the slower cells for maintainer acceptance before merge.

To measure the cost of the settings check independently, run `node .artifacts/meetings-workload/settings.mjs` after setup. In a separate 4× throttled German context, 20 batches of 50 checks after one warm-up batch gave a [median batch average](settings.json) of 0.206 ms per check and p95 of 0.232 ms. This microbenchmark omits the reactive updates and DOM work. It cannot establish the cause of the initial 3.20 ms difference.

The isolated test Gateway emitted Node socket listener-count warnings during startup in both series. These occurred before the browser trials. The two test runs completed and all assertions passed. The published observations contain no raw network messages, meeting content, login material or browser traces.
