Chromium 161.0.8219.4 on linux, AMD Ryzen 9 5900X 12-Core Processor, 24 logical CPUs.
One-minute host load during measurement ranged from 3.29 to 5.18 (median 3.91).
Each cell has 20 observations and shows median / nearest-rank p95 (min–max) in ms. Lower is better.
The last column counts pairs in which B was faster. The 2 separate counting and profiling runs are excluded.

### WebSocket response to layout

| Action | Browser | A | B | Median change | p95 change | Faster pairs |
|---|---|---:|---:|---:|---:|---:|
| Open | de-DE | 87.50 / 94.50 (82.5–102.8) | 64.40 / 70.30 (60.2–76.5) | -26.4% | -25.6% | 20/20 |
| Refresh | de-DE | 13.65 / 16.30 (10.7–17.3) | 13.25 / 15.50 (11.2–16.3) | -2.9% | -4.9% | 8/20 |

### Navigation or Refresh click to layout

| Action | Browser | A | B | Median change | p95 change | Faster pairs |
|---|---|---:|---:|---:|---:|---:|
| Open | de-DE | 1410.05 / 1530.50 (1303.4–1532.2) | 1382.10 / 1585.90 (1243.0–1640.0) | -2.0% | +3.6% | 13/20 |
| Refresh | de-DE | 85.60 / 98.10 (77.0–112.1) | 85.15 / 95.60 (73.3–96.5) | -0.5% | -2.5% | 11/20 |

All timestamps, local headings, clock labels, session identities and ordering matched. Each action issued one list request and all refreshes retained 50 rows.
