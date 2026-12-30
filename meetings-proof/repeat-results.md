# Controlled Meetings timings

Chromium 161.0.8219.4 on linux, AMD Ryzen 9 5900X 12-Core Processor, 24 logical CPUs.
One-minute host load ranged from 2.11 to 3.60, median 2.77.
All 160 timed opens and 160 refreshes passed the correctness checks.
Four extra instrumented contexts verified the original formatter counts and are excluded from timing.

Times in milliseconds. Each A and B cell gives the median / nearest-rank p95 (range) for 40 trials.
Changes are B minus A. Bold values mark increases. STOP marks increases of at least 20%.

| Browser and interval | A | B | Median change | p95 change |
|---|---:|---:|---:|---:|
| ar-KW Open from response | 99.85 / 112.60 (92.6–113.5) | 74.35 / 85.20 (67.6–94.1) | -25.50 (-25.5%) | -27.40 (-24.3%) |
| ar-KW Refresh from response | 12.25 / 16.00 (10.4–18.8) | 13.60 / 17.50 (11.4–18.7) | **+1.35 (+11.0%)** | **+1.50 (+9.4%)** |
| ar-KW Open from navigation | 1438.55 / 1619.10 (1285.9–1706.8) | 1423.95 / 1577.40 (1280.8–1693.7) | -14.60 (-1.0%) | -41.70 (-2.6%) |
| ar-KW Refresh from click | 82.20 / 114.00 (72.9–115.9) | 86.25 / 112.60 (74.4–125.0) | **+4.05 (+4.9%)** | -1.40 (-1.2%) |
| de-DE Open from response | 87.20 / 99.90 (78.4–104.8) | 61.60 / 71.80 (57.6–74.0) | -25.60 (-29.4%) | -28.10 (-28.1%) |
| de-DE Refresh from response | 12.85 / 16.30 (10.6–18.2) | 13.35 / 17.70 (11.5–19.7) | **+0.50 (+3.9%)** | **+1.40 (+8.6%)** |
| de-DE Open from navigation | 1416.10 / 1533.00 (1315.3–1655.7) | 1395.70 / 1562.10 (1280.8–1646.4) | -20.40 (-1.4%) | **+29.10 (+1.9%)** |
| de-DE Refresh from click | 85.40 / 104.60 (71.3–110.1) | 85.70 / 106.70 (74.7–119.3) | **+0.30 (+0.4%)** | **+2.10 (+2.0%)** |

## Baseline against itself

First and second A refer to the earlier and later runs of the original build in each block. Each has 20 trials.
The last column reports the median signed and median absolute difference within a block.

| Browser and interval | First A median / p95 | Second A median / p95 | Change in median / p95 | Within-block signed / absolute |
|---|---:|---:|---:|---:|
| ar-KW Open from response | 101.30 / 112.60 | 99.25 / 111.00 | -2.05 / -1.60 | -1.05 / 4.50 |
| ar-KW Refresh from response | 12.10 / 17.50 | 12.30 / 16.00 | +0.20 / -1.50 | +0.40 / 1.00 |
| ar-KW Open from navigation | 1445.20 / 1637.60 | 1430.05 / 1560.30 | -15.15 / -77.30 | +10.00 / 88.60 |
| ar-KW Refresh from click | 81.60 / 114.00 | 82.95 / 96.00 | +1.35 / -18.00 | +1.10 / 4.35 |
| de-DE Open from response | 88.75 / 101.00 | 86.50 / 90.90 | -2.25 / -10.10 | -1.85 / 3.05 |
| de-DE Refresh from response | 13.80 / 16.30 | 12.50 / 15.80 | -1.30 / -0.50 | -1.10 / 2.05 |
| de-DE Open from navigation | 1462.55 / 1588.10 | 1376.80 / 1477.70 | -85.75 / -110.40 | -63.85 / 78.90 |
| de-DE Refresh from click | 90.80 / 108.80 | 84.65 / 97.70 | -6.15 / -11.10 | -3.25 / 6.50 |

## Sampling uncertainty and order

Approximate 95% percentile intervals for B minus A use 10,000 resamples of complete blocks within each order, seed 236097.
The last two columns split the observed changes by order, with 20 observations per version in each split.

| Browser and interval | Median interval | p95 interval | ABBA median / p95 change | BAAB median / p95 change |
|---|---:|---:|---:|---:|
| ar-KW Open from response | [-29.05, -24.30] | [-35.40, -16.90] | -24.05 (-24.3%) / -28.70 (-26.0%) | -27.75 (-27.4%) / -27.40 (-24.3%) |
| ar-KW Refresh from response | [+0.50, +3.00] | [-1.40, +3.30] | **STOP +2.45 (+20.6%)** / **+1.60 (+10.4%)** | **+0.50 (+3.9%)** / **+1.50 (+9.4%)** |
| ar-KW Open from navigation | [-59.85, +12.00] | [-193.70, +90.10] | -13.05 (-0.9%) / -90.50 (-5.6%) | -24.70 (-1.7%) / -60.20 (-3.7%) |
| ar-KW Refresh from click | [-0.20, +8.90] | [-17.20, +23.60] | **+8.50 (+10.8%)** / **STOP +25.00 (+28.5%)** | 0.00 (0.0%) / -4.20 (-3.6%) |
| de-DE Open from response | [-28.00, -23.90] | [-34.60, -19.80] | -25.15 (-28.9%) / -29.70 (-29.7%) | -25.90 (-29.6%) / -26.50 (-27.0%) |
| de-DE Refresh from response | [-0.80, +1.50] | [-1.10, +3.50] | **+0.50 (+3.9%)** / **+1.50 (+9.3%)** | **+0.25 (+1.9%)** / 0.00 (0.0%) |
| de-DE Open from navigation | [-57.40, +76.80] | [-103.20, +114.00] | -2.90 (-0.2%) / **+57.30 (+3.8%)** | -12.45 (-0.9%) / -35.60 (-2.2%) |
| de-DE Refresh from click | [-6.05, +3.80] | [-10.00, +14.70] | **+1.05 (+1.2%)** / **+3.00 (+2.9%)** | -0.30 (-0.3%) / -3.30 (-3.0%) |

These estimates describe this run. An interval spanning zero leaves the direction uncertain.
The p95 is the third-largest of 40 timings. The split samples have just 20 timings each.
Order balancing cannot remove every time trend on a shared host. A/A differences do not prove equivalence.
