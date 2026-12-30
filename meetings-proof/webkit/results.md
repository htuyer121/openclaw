WebKit 26.4 on linux, AMD Ryzen 9 5900X 12-Core Processor, 24 logical CPUs.
One-minute host load during measurement ranged from 2.44 to 5.47 (median 3.89).
Each cell has 48 observations and shows median / nearest-rank p95 (min–max) in ms. Lower is better.
The last column counts pairs in which B was faster than A. Differences below 0.00000001 ms from integer times were rounded to remove floating point errors. The 6 separate instrumented visits are excluded.

The native Temporal type was `undefined` on every visit. The minimum positive timer step was 1.000 ms.

### Formatter counts per response

Counts matched across all three settings. Display calls on main use Date locale methods and the PR calls the shared formatters. Default constructors read the time zone.

| Build | Action | Day calls | Clock calls | Day constructors | Clock constructors | Default constructors | Zone reads |
|---|---|---:|---:|---:|---:|---:|---:|
| A | first | 3 | 50 | 0 | 0 | 0 | 0 |
| A | refresh | 0 | 0 | 0 | 0 | 0 | 0 |
| B | first | 3 | 50 | 1 | 1 | 1 | 1 |
| B | refresh | 0 | 0 | 0 | 0 | 1 | 1 |

### WebSocket response to layout

| Action | Browser | A | B | C (same as A) | B vs A median | B vs A p95 | C vs A median | C vs A p95 | Faster B than A |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Open | en-US | 46.00 / 53.00 (43.0–54.0) | 42.00 / 51.00 (39.0–67.0) | 46.00 / 53.00 (43.0–55.0) | -8.7% | -3.8% | +0.0% | +0.0% | 37/48 |
| Open | ar-KW | 66.50 / 73.00 (60.0–85.0) | 60.00 / 75.00 (57.0–81.0) | 65.00 / 73.00 (61.0–75.0) | -9.8% | +2.7% | -2.3% | +0.0% | 37/48 |
| Open | de-DE | 47.00 / 58.00 (41.0–59.0) | 44.00 / 52.00 (38.0–59.0) | 48.00 / 57.00 (43.0–58.0) | -6.4% | -10.3% | +2.1% | -1.7% | 32/48 |
| Refresh | en-US | 16.00 / 18.00 (3.0–19.0) | 17.00 / 18.00 (4.0–22.0) | 16.00 / 19.00 (3.0–19.0) | +6.2% | +0.0% | +0.0% | +5.6% | 15/48 |
| Refresh | ar-KW | 23.00 / 26.00 (4.0–29.0) | 23.00 / 26.00 (4.0–33.0) | 23.00 / 28.00 (4.0–34.0) | +0.0% | +0.0% | +0.0% | +7.7% | 20/48 |
| Refresh | de-DE | 17.00 / 18.00 (3.0–19.0) | 16.00 / 19.00 (4.0–20.0) | 16.00 / 18.00 (3.0–20.0) | -5.9% | +5.6% | -5.9% | +0.0% | 19/48 |

### Navigation or Refresh click to layout

| Action | Browser | A | B | C (same as A) | B vs A median | B vs A p95 | C vs A median | C vs A p95 | Faster B than A |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Open | en-US | 793.50 / 861.00 (758.0–880.0) | 798.00 / 877.00 (749.0–933.0) | 793.50 / 833.00 (750.0–853.0) | +0.6% | +1.9% | +0.0% | -3.3% | 24/48 |
| Open | ar-KW | 914.50 / 1010.00 (866.0–1021.0) | 902.50 / 1007.00 (855.0–1061.0) | 918.50 / 980.00 (861.0–1033.0) | -1.3% | -0.3% | +0.4% | -3.0% | 28/48 |
| Open | de-DE | 877.00 / 959.00 (805.0–983.0) | 886.50 / 946.00 (802.0–973.0) | 877.50 / 958.00 (811.0–1034.0) | +1.1% | -1.4% | +0.1% | -0.1% | 21/48 |
| Refresh | en-US | 29.00 / 34.00 (27.0–38.0) | 30.00 / 38.00 (27.0–42.0) | 30.00 / 34.00 (27.0–39.0) | +3.4% | +11.8% | +3.4% | +0.0% | 12/48 |
| Refresh | ar-KW | 35.00 / 41.00 (32.0–44.0) | 37.00 / 43.00 (33.0–48.0) | 35.50 / 44.00 (32.0–47.0) | +5.7% | +4.9% | +1.4% | +7.3% | 18/48 |
| Refresh | de-DE | 29.00 / 35.00 (27.0–50.0) | 30.50 / 36.00 (27.0–43.0) | 29.50 / 36.00 (26.0–39.0) | +5.2% | +2.9% | +1.7% | +2.9% | 16/48 |

All timestamps, local headings, clock labels, session identities and ordering matched. Each action issued one list request and all refreshes retained 50 rows.

### Paired differences in milliseconds

Each triplet contains one candidate (B) and two loads of the same main bundle (A and C). Each of the six possible orders occurs eight times per setting.
For each triplet, compare B to the mean of A and C. C minus A is the same-build control. Values show the median of the differences and a 95% percentile bootstrap interval from 5,000 resamples of the triplets (seed 236097). These intervals describe this workload, with no multiple-comparison adjustment.

| Interval | Setting | B − mean(A, C) | C − A |
|---|---|---:|---:|
| first render | en-US | -4.50 [-5.25, -4.00] | +0.50 [-0.50, +1.50] |
| first render | ar-KW | -5.50 [-6.50, -4.00] | -1.00 [-4.00, +1.00] |
| first render | de-DE | -4.50 [-5.00, -1.50] | +0.00 [-1.50, +3.00] |
| first render | all | -4.50 [-5.25, -4.00] | +0.00 [-1.00, +1.00] |
| refresh render | en-US | +0.25 [-1.00, +1.00] | +0.00 [+0.00, +0.50] |
| refresh render | ar-KW | +0.00 [-4.75, +3.00] | +0.00 [-1.00, +1.00] |
| refresh render | de-DE | +0.00 [-5.00, +1.00] | +0.00 [-0.50, +1.00] |
| refresh render | all | +0.00 [-0.75, +0.50] | +0.00 [+0.00, +0.00] |
| first total | en-US | +4.25 [-6.75, +20.00] | -2.00 [-10.00, +7.00] |
| first total | ar-KW | -6.00 [-20.00, -2.25] | +4.50 [-6.00, +19.00] |
| first total | de-DE | +1.50 [-5.00, +13.00] | +1.00 [-16.00, +12.00] |
| first total | all | -2.25 [-5.00, +3.25] | +1.50 [-6.00, +6.50] |
| refresh total | en-US | +0.75 [+0.00, +2.50] | +0.50 [+0.00, +1.50] |
| refresh total | ar-KW | +0.25 [-1.50, +1.00] | +1.00 [+0.00, +3.00] |
| refresh total | de-DE | +0.50 [-0.50, +1.50] | +0.00 [-1.00, +1.50] |
| refresh total | all | +0.50 [+0.00, +1.00] | +1.00 [+0.00, +1.00] |
