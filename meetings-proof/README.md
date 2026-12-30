# Meetings route measurement for OpenClaw [#236097](https://github.com/openclaw/openclaw/pull/236097)

## Built route acceptance rule

Compare the PR with its merge base using the same 50 synthetic meetings served by an isolated Gateway. Chromium runs serially at 390 × 840 with 4× CPU throttling in English/New York, Arabic/Kuwait and German/Berlin. Each setting gets at least 20 alternating pairs. Each fresh browser context opens `/meetings` and uses Refresh once.

A win requires correct day groups and clocks, one list request per action, two shared display formatters on first load, no display formatter rebuild or row replacement on unchanged refresh, and lower median response-to-layout time on open. I will check median and p95 for both actions against the observed spread, investigate any repeated regression and flag any 20% slowdown. Page navigation and click timing will be reported separately from the interval starting at the WebSocket response.

The timed section starts in the first browser message listener for the matching `transcripts.list` response. It ends on the DOM update with 50 timestamp elements, a nonbusy list and a synchronous layout read. The wider times start at browser navigation or capture of the actual menu-item click. Neither is a paint measurement. Loads use a fresh Chromium context with a cold HTTP cache and an already running Gateway. Refresh uses the same page. Separate instrumented passes count explicit formatter constructions and native locale calls, outside the timing runs. The mounted renderer replays in the original PR are separate experiments.
