Chromium 161.0.8219.4 on linux, AMD Ryzen 9 5900X 12-Core Processor, 24 logical CPUs.
One-minute host load during measurement ranged from 2.27 to 3.33 (median 2.81).
Each cell has 20 observations and shows median / nearest-rank p95 (min–max) in ms. Lower is better.
The last column counts pairs in which B was faster. The 6 separate counting and profiling runs are excluded.

### WebSocket response to layout

| Action | Browser | A | B | Median change | p95 change | Faster pairs |
|---|---|---:|---:|---:|---:|---:|
| Open | en-US | 84.50 / 97.20 (74.4–99.7) | 68.40 / 80.30 (62.0–82.4) | -19.1% | -17.4% | 19/20 |
| Open | ar-KW | 93.90 / 113.70 (83.7–114.9) | 79.60 / 86.30 (72.0–104.4) | -15.2% | -24.1% | 18/20 |
| Open | de-DE | 81.45 / 88.00 (72.5–94.8) | 67.60 / 78.60 (62.5–91.9) | -17.0% | -10.7% | 19/20 |
| Refresh | en-US | 13.45 / 17.00 (10.8–18.4) | 13.95 / 19.20 (11.1–19.4) | +3.7% | +12.9% | 6/20 |
| Refresh | ar-KW | 12.60 / 15.50 (10.5–18.0) | 13.55 / 18.40 (10.7–22.6) | +7.5% | +18.7% | 7/20 |
| Refresh | de-DE | 13.25 / 16.20 (10.4–17.0) | 14.80 / 18.70 (11.1–19.4) | +11.7% | +15.4% | 8/20 |

### Navigation or Refresh click to layout

| Action | Browser | A | B | Median change | p95 change | Faster pairs |
|---|---|---:|---:|---:|---:|---:|
| Open | en-US | 1463.50 / 1742.20 (1276.9–1980.7) | 1469.70 / 1663.90 (1341.4–1669.4) | +0.4% | -4.5% | 10/20 |
| Open | ar-KW | 1517.60 / 1718.60 (1368.2–1746.0) | 1485.70 / 1604.90 (1344.1–1859.4) | -2.1% | -6.6% | 15/20 |
| Open | de-DE | 1486.20 / 1627.90 (1361.6–1703.2) | 1473.60 / 1665.30 (1378.0–2090.8) | -0.8% | +2.3% | 10/20 |
| Refresh | en-US | 82.95 / 98.40 (71.7–111.1) | 86.05 / 106.00 (74.1–112.8) | +3.7% | +7.7% | 7/20 |
| Refresh | ar-KW | 84.90 / 106.60 (72.2–109.2) | 81.40 / 111.00 (72.0–120.5) | -4.1% | +4.1% | 11/20 |
| Refresh | de-DE | 87.85 / 96.50 (72.0–112.3) | 89.00 / 112.30 (72.8–120.7) | +1.3% | +16.4% | 10/20 |

All timestamps, local headings, clock labels, session identities and ordering matched. Each action issued one list request and all refreshes retained 50 rows.
