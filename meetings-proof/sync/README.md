# Meetings after the selected-language change

[Main](https://github.com/openclaw/openclaw/commit/097c604cd90270288a33a0bcadff0eed0cfe5b44) and [PR](https://github.com/htuyer121/openclaw/commit/f3da1c17d7c67606689c60a28c693bd8dbce3ca0) include the upstream change to group by local midnight and format in the selected UI language. This supersedes the earlier response-to-layout comparison against the browser-locale implementation.

## Reproduce

Run in a disposable, isolated environment with loopback networking, Node 24, pnpm 12.15.0, Python 3 and Git. The workload creates synthetic data and starts a local test Gateway with an ephemeral login. It does not need an existing Gateway, account, or configuration.

```sh
git clone --branch agent/codex/meetings-route-proof https://github.com/htuyer121/openclaw.git meetings-test
cd meetings-test
mkdir -p .artifacts
cp -R meetings-proof/sync .artifacts/workload
git switch --detach f3da1c17d7c67606689c60a28c693bd8dbce3ca0
pnpm install --frozen-lockfile --ignore-scripts
pnpm exec playwright install chromium
bash .artifacts/workload/run.sh
python3 .artifacts/workload/summary.py .artifacts/meetings-sync/observations.jsonl
```

Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to select an installed Chromium binary. Both builds use the same lockfile. I built the two versions with `pnpm ui:build` separately and used the same fixture and browser workload with the two output directories already in place. The only application source difference is the Meetings view. The other two changes extend the unit and browser tests.

## Protocol

The [Gateway fixture](route.test.ts) seeds 51 synthetic transcripts, including times around the New York daylight saving transition. The [browser workload](browser.mjs) verifies the delivered Meetings module using SHA-256. It checks the response and DOM order, local headings, clock labels and selected language for 50 rows. A request opens the list and one more refreshes it. All 50 row nodes must survive Refresh.

Each pair uses a fresh 390 × 840 context per build in Chromium with 4× CPU slowdown. The settings pair en-US with America/New_York, ar-KW with Asia/Kuwait and de-DE with Europe/Berlin. The UI selects en, ar and de respectively. A is main and B is the merged candidate. The first six visits collect formatter counts and profiles. The 20 timed pairs per setting then alternate AB and BA, with no profiler or formatter instrumentation.

The narrow interval starts when the browser receives the matching WebSocket response. It ends after a synchronous layout read when the list is no longer busy and contains all 50 timestamps. The wider intervals start at navigation or the Refresh click. Neither measures paint. These are local simulations. No physical phone or production Gateway was used.

The baseline makes three date calls and 50 clock calls per open. The candidate builds one day formatter, one clock formatter and one default formatter to read the time zone. Unchanged refreshes use no display formatters in either version. The candidate checks the time zone once on refresh.

[Results](results.md) · [Observations](observations.jsonl) · [Checks and summary](summary.py)

## Focus, time zones, invalid dates and paging

The [supplemental Chromium test](edge.ts) mounts 50 synthetic sessions. It checks an unchanged refresh, changes between New York and Kuwait in both directions while a meeting stays on the same calendar day, then selects German with an Arabic browser locale. It also checks an invalid timestamp, the next page and the return to the first page.

Run this after the commands above in the disposable checkout.

```sh
file=ui/src/pages/meetings/local-sync.browser.test.ts
test ! -e "$file" || exit 1
cp .artifacts/workload/edge.ts "$file"
pnpm --dir ui test src/pages/meetings/local-sync.browser.test.ts --maxWorkers=1
rm "$file"
```
