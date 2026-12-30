Chromium 161.0.8219.4 on linux, AMD Ryzen 9 5900X 12-Core Processor, 24 logical CPUs.
One-minute host load during measurement ranged from 2.75 to 5.27 (median 3.63).
Each cell has 20 observations and shows median / nearest-rank p95 (min–max) in ms. Lower is better.
The last column counts pairs in which B was faster. The 6 separate counting and profiling runs are excluded.

### WebSocket response to layout

| Action | Browser | A | B | Median change | p95 change | Faster pairs |
|---|---|---:|---:|---:|---:|---:|
| Open | en-US | 90.80 / 102.00 (82.5–102.7) | 61.50 / 67.10 (58.5–68.7) | -32.3% | -34.2% | 20/20 |
| Open | ar-KW | 100.05 / 110.20 (91.7–110.9) | 75.40 / 79.50 (67.6–81.6) | -24.6% | -27.9% | 20/20 |
| Open | de-DE | 85.90 / 93.40 (79.0–93.6) | 67.50 / 73.70 (59.8–89.6) | -21.4% | -21.1% | 20/20 |
| Refresh | en-US | 13.30 / 18.90 (10.4–19.1) | 13.00 / 16.20 (11.4–26.8) | -2.3% | -14.3% | 10/20 |
| Refresh | ar-KW | 12.45 / 16.00 (10.5–17.7) | 13.25 / 17.50 (11.7–18.7) | +6.4% | +9.4% | 5/20 |
| Refresh | de-DE | 12.45 / 15.40 (10.1–17.7) | 15.65 / 17.50 (11.7–18.2) | +25.7% | +13.6% | 3/20 |

### Navigation or Refresh click to layout

| Action | Browser | A | B | Median change | p95 change | Faster pairs |
|---|---|---:|---:|---:|---:|---:|
| Open | en-US | 1439.80 / 1591.60 (1346.5–1627.7) | 1392.50 / 1493.40 (1264.9–1493.7) | -3.3% | -6.2% | 13/20 |
| Open | ar-KW | 1445.15 / 1605.90 (1331.3–1612.3) | 1426.20 / 1589.70 (1284.5–1611.9) | -1.3% | -1.0% | 10/20 |
| Open | de-DE | 1405.05 / 1542.40 (1253.6–1572.7) | 1422.65 / 1548.60 (1307.7–1636.5) | +1.3% | +0.4% | 9/20 |
| Refresh | en-US | 87.70 / 108.50 (74.4–110.7) | 82.55 / 106.50 (73.9–129.7) | -5.9% | -1.8% | 12/20 |
| Refresh | ar-KW | 82.85 / 102.60 (74.6–110.5) | 83.40 / 101.00 (71.5–113.6) | +0.7% | -1.6% | 10/20 |
| Refresh | de-DE | 83.15 / 94.80 (72.3–98.3) | 88.80 / 109.00 (78.4–111.3) | +6.8% | +15.0% | 5/20 |

All timestamps, local headings, clock labels, session identities and ordering matched. Each action issued one list request and all refreshes retained 50 rows.

The 20% slowdown flag was raised for render refresh de-DE.
