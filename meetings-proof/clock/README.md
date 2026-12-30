# Meetings list verification

[OpenClaw PR #236097](https://github.com/openclaw/openclaw/pull/236097) changes how the list formats dates and times. The reader and the Gateway have no code changes. These tests use compiled assets from `pnpm ui:build` and an isolated Gateway on loopback with synthetic transcripts and a temporary login. No account data, browser history, credentials or Gateway frames are included.

## Reproduce

Use a clean disposable checkout with Node 24, pnpm 12.15.0, Python 3 and the Playwright browser dependencies. The scripts switch commits and build the UI in that checkout. After installing dependencies, run the tests with only loopback networking.

```sh
git clone --branch agent/codex/meetings-route-proof https://github.com/htuyer121/openclaw.git meetings-test
cd meetings-test
mkdir -p .artifacts
cp -R meetings-proof/clock .artifacts/workload
git switch --detach 83d3e56755f4189d3486bc9b3372cbbbd25784c4
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec playwright install chromium webkit
bash .artifacts/workload/run.sh
python3 .artifacts/workload/summary.py .artifacts/meetings-r4/observations.jsonl
bash .artifacts/workload/focus.sh
python3 .artifacts/workload/verify-focus.py .artifacts/meetings-focus/focus.jsonl
```

The observation files record browser versions. To use specific binaries, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` or `PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH`. For my runs I built the outputs separately in advance, as in the `--use-built` path. Each test checks the SHA-256 of the served Meetings module against the corresponding build on disk.

## Clock and focus

[Read the browser observations](focus.jsonl), [test](focus.mjs) and [fixture](focus.test.ts). The test opens the built `/meetings` page at 1440 × 900 with a single synthetic meeting starting at 09:00 UTC on August 27. It focuses the meeting once. It checks DOM identity and `document.activeElement` against the original link along with the localized heading, timestamp and clock. The browser locale remains en-US.

1. In New York, load the list in English. After a successful refresh, switch the browser to Kuwait and select German before any new list response. Switch back to New York and refresh. The [previous PR revision](https://github.com/htuyer121/openclaw/commit/f3da1c17d7c67606689c60a28c693bd8dbce3ca0) leaves a stale 12:00. The [revised PR](https://github.com/htuyer121/openclaw/commit/83d3e56755f4189d3486bc9b3372cbbbd25784c4) shows 05:00.
2. On the revised PR, switch English → German while New York stays selected. Check both the heading and clock in each language.
3. Switch to Kuwait and invoke Refresh. Verify 12:00 on the same calendar day. Return to New York and let the next automatic list response restore 05:00. Keep the original meeting focused throughout.

To test a change while the link has focus, the driver calls the production locale manager's `setLocale` method and the actual Refresh button's `click()` method. Navigating into Settings or tabbing to the button would intentionally move focus. Chromium uses the DevTools time-zone override. WebKit uses its Page.setTimeZone protocol via Playwright's in-process session. Both change the browser time zone without remounting the page. A second run on both engines hides Temporal before boot to exercise the Intl fallback. The test never rewrites dates, clocks or rendered content. The captures use just the synthetic day section. No physical device or Safari installation was tested.

## Speed

[Results](results.md) · [Raw trials](observations.jsonl) · [Browser code](browser.mjs) · [Gateway fixture](route.test.ts) · [Analysis](summary.py)

Use the [original acceptance rule](../README.md#built-route-acceptance-rule). Require a lower median for opening the list after the response, correct rows and local times, one request per action, two shared display formatters on open, and no display formatter rebuilds or row replacements on unchanged refresh. Check median and nearest-rank p95 for both actions. A 20% slowdown triggers a stop. A repeatable regression needs explicit owner acceptance.

A and C both load [the same main build](https://github.com/openclaw/openclaw/commit/097c604cd90270288a33a0bcadff0eed0cfe5b44). B loads [the revised PR](https://github.com/htuyer121/openclaw/commit/83d3e56755f4189d3486bc9b3372cbbbd25784c4). Each setting runs 24 serial triplets, four cycles of the six possible orders. The two main loads measure normal variation. Each fresh Chromium context runs at 390 × 840 and 4× CPU slowdown. The settings pair en-US with America/New_York, ar-KW with Asia/Kuwait and de-DE with Europe/Berlin. The English, Arabic and German settings use the corresponding selected UI language.

The fixture seeds 51 synthetic transcripts around the New York daylight saving transition, with 50 on the first page. The driver validates every row and label, then clicks Refresh via the mobile menu and validates all 50 again. The narrow interval starts with the matching WebSocket list response and ends with a layout read on the populated non-busy list. The wider interval starts at navigation or the Refresh click. Neither measures paint. Round −1 collects counters and profiles separately. None of the 216 timed visits use those probes.

The [supplemental mounted Chromium test](edge.ts) covers a 50-row list with some meetings crossing local midnight, a focused meeting that stays on the same day, a German selection with an Arabic browser locale, an invalid timestamp, and paging forward and back.

```sh
file=ui/src/pages/meetings/local-sync.browser.test.ts
test ! -e "$file" || exit 1
cp .artifacts/workload/edge.ts "$file"
pnpm --dir ui test src/pages/meetings/local-sync.browser.test.ts --maxWorkers=1
rm "$file"
```
