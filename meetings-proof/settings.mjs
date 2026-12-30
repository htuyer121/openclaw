// Cost of the locale and time zone guard alone, outside the route measurements.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({
  executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
});
try {
  const page = await browser.newPage({
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    viewport: { width: 390, height: 840 },
  });
  const session = await page.context().newCDPSession(page);
  await session.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  const costs = await page.evaluate(() => {
    const day = new Intl.DateTimeFormat(undefined, { year: "numeric", month: "long", day: "numeric" });
    function check() {
      const current = new Intl.DateTimeFormat().resolvedOptions();
      const active = day.resolvedOptions();
      return current.locale === active.locale && current.timeZone === active.timeZone;
    }
    const result = [];
    for (let batch = -1; batch < 20; batch++) {
      const start = performance.now();
      for (let i = 0; i < 50; i++) {
        if (!check()) throw new Error("Settings changed");
      }
      if (batch >= 0) result.push((performance.now() - start) / 50);
    }
    return result;
  });
  assert.equal(costs.length, 20);
  const ordered = [...costs].sort((a, b) => a - b);
  console.log(JSON.stringify({
    browser: browser.version(),
    perCheckMs: costs,
    medianMs: (ordered[9] + ordered[10]) / 2,
    p95Ms: ordered[18],
  }));
} finally {
  await browser.close();
}
