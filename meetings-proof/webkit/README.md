# Meetings list on WebKit without Temporal

This answers the [fallback timing request on OpenClaw #236097](https://github.com/openclaw/openclaw/pull/236097#issuecomment-8211950371). [Results and formatter counts](results.md) · [Redacted browser observations](observations.jsonl) · [Browser workload](browser.mjs) · [Gateway fixture](route.test.ts) · [Validation and statistics](summary.py)

## Engine and builds

Playwright Core 1.59.1 ships WebKit 26.4 (build 2272). I used the headless WPE binary on Ubuntu 24.04 with the default CPU speed. OpenClaw documents [Safari 26.2 and later](https://github.com/openclaw/openclaw/blob/83d3e56755f4189d3486bc9b3372cbbbd25784c4/docs/web/control-ui.md#browser-requirements). This is a Linux WebKit measurement. I did not run Safari on Apple hardware.

The driver checks the Control UI's [two required browser features](https://github.com/openclaw/openclaw/blob/83d3e56755f4189d3486bc9b3372cbbbd25784c4/src/shared/control-ui-browser-requirements.ts) in an untouched page. It also checks that `typeof globalThis.Temporal` is `"undefined"` there, before the app starts in every new page, and after Refresh. The test does not delete or stub Temporal. The application takes its native Intl fallback.

- **A and C** serve the identical production UI from [main at the PR merge base](https://github.com/openclaw/openclaw/commit/097c604cd90270288a33a0bcadff0eed0cfe5b44).
- **B** serves the [reviewed PR revision](https://github.com/htuyer121/openclaw/commit/83d3e56755f4189d3486bc9b3372cbbbd25784c4).
- These are the same `pnpm ui:build` outputs used for [the Chromium comparison](../clock/observations.jsonl). The first line of each results file records the same two SHA-256 digests. The driver checks the full Meetings module received on **each** visit against the appropriate local bundle. The Gateway and lockfile are unchanged between the two revisions.

## Workload and acceptance rule

Keep the [original rule](../README.md#built-route-acceptance-rule). Look for a lower median on opening after the list response. Require correct grouping, labels, and exactly one list request per action, two shared display formatters on opening, no display formatter rebuilds or row replacements on unchanged Refresh. Check both actions at the median and p95 against same-build variation. Flag any 20% slowdown. A repeatable regression needs explicit owner acceptance.

The fixture starts one real Gateway on an isolated loopback port with temporary state and an ephemeral login. It seeds 51 synthetic meetings around the New York daylight saving transition. The first page contains 50 meetings across three days. No production service or account was used. The output excludes frame contents, credentials and URLs.

1. For each of en-US/New York, ar-KW/Kuwait and de-DE/Berlin, run separate counter visits on A and B. These six visits and an earlier driver smoke test are excluded from all timed comparisons. The instrumented visits count direct calls to `Date.toLocaleDateString` and `Date.toLocaleTimeString`, explicit `Intl.DateTimeFormat` constructors, the corresponding format calls and default formatter zone lookups. The test cannot count internal engine allocations inside native Date methods.
2. Run 48 rounds per setting in series, with one visit to each of A, B and C per round. Rotate through ABC, CBA, BCA, ACB, CAB and BAC eight times. This makes 432 timed visits. Each visit opens a fresh 390 × 840 context on the built `/meetings` route and clicks Refresh once in the mobile menu. No formatter instrumentation runs during timing.
3. Start the narrow timer when the browser receives the matching `transcripts.list` WebSocket response. End it after a synchronous layout read on the populated non-busy list. Also report elapsed time from navigation and from clicking Refresh. Neither interval measures paint. After the layout read, verify the session order, every timestamp, local heading and clock, and identity of all 50 links on refresh.
4. Report each build separately, including the second identical main visit. Use the median and nearest-rank p95 (46th sorted value of 48). Also report the paired differences between the candidate and the average of both controls, and between the controls. Timer resolution was 1 ms, so the decimal places in the summaries arise from aggregation. Rounding and the small number of observations in each tail limit interpretation of small changes.

## Reproduce

Use a disposable checkout, Node 24, pnpm 12.15.0, npm and Python 3. Install Playwright's Linux WebKit dependencies in that environment. Keep the matching Playwright driver separate from the app's own packages. After installing dependencies, run the workload with loopback networking only.

```sh
git clone --branch agent/codex/meetings-route-proof https://github.com/htuyer121/openclaw.git meetings-test
cd meetings-test
mkdir -p .artifacts/webkit-driver
cp -R meetings-proof/webkit .artifacts/workload
git switch --detach 83d3e56755f4189d3486bc9b3372cbbbd25784c4
pnpm install --frozen-lockfile --ignore-scripts
npm install --prefix .artifacts/webkit-driver --ignore-scripts --no-audit --no-fund playwright-core@1.59.1
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.artifacts/webkit-browsers"
node .artifacts/webkit-driver/node_modules/playwright-core/cli.js install webkit
bash .artifacts/workload/run.sh
python3 .artifacts/workload/summary.py .artifacts/meetings-webkit/observations.jsonl
```

The runner switches commits temporarily to build both UIs. I used the two already built directories, as in `run.sh --use-built`. The two directories are `.artifacts/meetings-webkit/A` and `.artifacts/meetings-webkit/B`. To verify the published report without a Gateway, run `python3 summary.py` from this proof directory. It validates the ordering, counts, capability checks, row identities, and recorded correctness assertions before printing the tables.
