Chromium 161.0.8219.4 on linux, AMD Ryzen 9 5900X 12-Core Processor, 24 logical CPUs.
One-minute host load during measurement ranged from 1.74 to 4.31 (median 2.60).
Each cell has 24 observations and shows median / nearest-rank p95 (min–max) in ms. Lower is better.
The last column counts pairs in which B was faster. The 6 separate counting and profiling runs are excluded.

### WebSocket response to layout

| Action | Browser | A | B | C (same as A) | B vs A median | B vs A p95 | C vs A median | C vs A p95 | Faster B than A |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Open | en-US | 79.20 / 87.80 (74.9–87.8) | 64.90 / 74.60 (60.7–77.5) | 79.20 / 89.80 (76.6–98.3) | -18.1% | -15.0% | +0.0% | +2.3% | 24/24 |
| Open | ar-KW | 89.10 / 103.90 (84.9–105.4) | 76.35 / 87.40 (70.5–90.7) | 91.90 / 98.30 (85.7–98.8) | -14.3% | -15.9% | +3.1% | -5.4% | 24/24 |
| Open | de-DE | 80.00 / 90.00 (74.6–99.8) | 67.40 / 74.10 (61.8–79.1) | 79.05 / 96.30 (74.6–106.0) | -15.8% | -17.7% | -1.2% | +7.0% | 23/24 |
| Refresh | en-US | 12.40 / 15.70 (10.4–15.9) | 12.15 / 15.40 (10.4–16.7) | 12.20 / 14.20 (10.6–16.0) | -2.0% | -1.9% | -1.6% | -9.6% | 11/24 |
| Refresh | ar-KW | 12.50 / 15.30 (10.0–22.9) | 12.35 / 15.60 (10.2–16.7) | 12.00 / 15.30 (10.4–16.0) | -1.2% | +2.0% | -4.0% | -0.0% | 12/24 |
| Refresh | de-DE | 12.70 / 17.10 (9.8–17.3) | 12.65 / 15.40 (11.5–17.7) | 12.40 / 16.10 (10.0–17.1) | -0.4% | -9.9% | -2.4% | -5.8% | 11/24 |

### Navigation or Refresh click to layout

| Action | Browser | A | B | C (same as A) | B vs A median | B vs A p95 | C vs A median | C vs A p95 | Faster B than A |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Open | en-US | 1420.35 / 1497.30 (1310.6–1559.7) | 1364.95 / 1452.10 (1294.3–1630.0) | 1386.85 / 1564.30 (1322.8–1586.8) | -3.9% | -3.0% | -2.4% | +4.5% | 15/24 |
| Open | ar-KW | 1470.85 / 1608.50 (1362.1–1741.4) | 1426.00 / 1573.60 (1332.2–1657.2) | 1478.50 / 1678.80 (1370.5–1700.1) | -3.0% | -2.2% | +0.5% | +4.4% | 15/24 |
| Open | de-DE | 1465.65 / 1574.30 (1358.7–1623.5) | 1433.35 / 1585.90 (1341.6–1586.0) | 1449.40 / 1665.00 (1314.0–1736.7) | -2.2% | +0.7% | -1.1% | +5.8% | 12/24 |
| Refresh | en-US | 79.45 / 89.80 (70.8–102.5) | 77.80 / 95.90 (71.3–113.6) | 80.80 / 99.20 (71.5–99.9) | -2.1% | +6.8% | +1.7% | +10.5% | 12/24 |
| Refresh | ar-KW | 79.25 / 114.50 (68.5–132.2) | 82.10 / 102.90 (69.5–110.0) | 81.75 / 97.30 (73.0–98.7) | +3.6% | -10.1% | +3.2% | -15.0% | 11/24 |
| Refresh | de-DE | 85.35 / 109.40 (72.8–110.0) | 84.80 / 100.00 (78.8–104.6) | 83.20 / 108.60 (70.2–109.8) | -0.6% | -8.6% | -2.5% | -0.7% | 13/24 |

All timestamps, local headings, clock labels, session identities and ordering matched. Each action issued one list request and all refreshes retained 50 rows.

### Paired differences in milliseconds

Each triplet contains one candidate (B) and two loads of the same main bundle (A and C). Each of the six possible orders occurs four times per setting.
For each triplet, compare B to the mean of A and C. C minus A is the same-build control. Values show the median of the differences and a 95% percentile bootstrap interval from 5,000 resamples of the triplets (seed 236097). These intervals describe this workload, with no multiple-comparison adjustment.

| Interval | Setting | B − mean(A, C) | C − A |
|---|---|---:|---:|
| first render | en-US | -15.42 [-17.50, -12.70] | -0.70 [-2.40, +4.00] |
| first render | ar-KW | -14.48 [-17.65, -12.35] | +2.60 [-0.40, +4.20] |
| first render | de-DE | -12.95 [-16.05, -12.15] | +1.20 [-2.70, +1.90] |
| first render | all | -14.48 [-16.17, -12.95] | +1.35 [-1.00, +2.45] |
| refresh render | en-US | -0.12 [-0.60, +0.65] | -0.05 [-1.20, +0.90] |
| refresh render | ar-KW | -0.30 [-0.85, +0.90] | -0.10 [-0.80, +0.90] |
| refresh render | de-DE | +0.05 [-0.80, +0.75] | -1.15 [-2.30, +0.20] |
| refresh render | all | -0.12 [-0.57, +0.23] | -0.45 [-0.95, +0.40] |
| first total | en-US | -24.73 [-73.65, -4.75] | -18.80 [-66.60, +27.70] |
| first total | ar-KW | -25.20 [-64.55, -10.10] | +21.50 [-64.60, +41.00] |
| first total | de-DE | -3.45 [-75.10, +13.90] | -0.95 [-57.80, +38.30] |
| first total | all | -22.33 [-50.22, -7.30] | +0.90 [-43.20, +25.20] |
| refresh total | en-US | -1.90 [-5.40, +3.05] | -1.65 [-5.00, +8.60] |
| refresh total | ar-KW | -3.02 [-6.40, +4.00] | +1.05 [-2.80, +6.10] |
| refresh total | de-DE | -0.18 [-4.00, +4.35] | -2.15 [-7.50, +0.80] |
| refresh total | all | -2.00 [-3.83, +1.35] | -0.75 [-3.35, +2.05] |
