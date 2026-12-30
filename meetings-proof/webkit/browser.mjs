import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { appendFile, cp, rm, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { cpus, loadavg, platform } from "node:os";
import { join } from "node:path";
import { webkit } from "./driver/node_modules/playwright-core/index.mjs";

const dir = import.meta.dirname;
const samples = Number(process.env.MEETINGS_SAMPLES || 48);
const origin = process.env.MEETINGS_ORIGIN;
assert.match(origin, /^http:\/\/127\.0\.0\.1:[0-9]+$/);
const output = join(dir, "observations.jsonl");

const settings = [
  ["en-US", "America/New_York"],
  ["ar-KW", "Asia/Kuwait"],
  ["de-DE", "Europe/Berlin"],
];
const sha = (data) => createHash("sha256").update(data).digest("hex");
const expected = {};
for (const version of ["A", "B"]) {
  const assets = join(dir, version, "assets");
  const names = (await readdir(assets)).filter((s) => /^meetings-page-.*\.js$/.test(s));
  assert.equal(names.length, 1);
  expected[version] = sha(await readFile(join(assets, names[0])));
}
assert.notEqual(expected.A, expected.B);
const browser = await webkit.launch({ executablePath: webkit.executablePath() });
assert.equal(browser.version(), "26.4");
const blank = await browser.newPage();
const capabilities = await blank.evaluate(() => ({
  temporal: typeof globalThis.Temporal,
  anchor: CSS.supports("anchor-name: --a"),
  popover: typeof HTMLElement.prototype.showPopover,
  tickMs: Math.min(...Array.from({ length: 10 }, () => {
    const t = performance.now();
    while (performance.now() === t) {}
    return performance.now() - t;
  })).toFixed(3),
}));
await blank.close();
assert.equal(capabilities.temporal, "undefined");
assert(capabilities.anchor && capabilities.popover === "function");
await writeFile(
  output,
  JSON.stringify({
    platform: platform(),
    cpus: cpus().length,
    cpu: cpus()[0].model,
    load: loadavg(),
    browser: browser.version(),
    capabilities,
    samples,
    expected,
  }) + "\n",
);
function observe(count) {
  const temporal = typeof globalThis.Temporal;
  let pending,
    click = 0,
    work;
  const done = [];
  let requests = 0;
  const native = Intl.DateTimeFormat;
  const dayOptions = { year: "numeric", month: "long", day: "numeric" };
  const clockOptions = { hour: "2-digit", minute: "2-digit" };
  const selected = navigator.language.split("-")[0];
  const dayFmt = new native(selected, dayOptions),
    clockFmt = new native(selected, clockOptions);
  const increment = (key) => {
    if (work) work[key]++;
  };
  if (count) {
    for (const [key, method] of [
      ["localDay", "toLocaleDateString"],
      ["localTime", "toLocaleTimeString"],
    ]) {
      Date.prototype[method] = new Proxy(Date.prototype[method], {
        apply(fn, self, args) {
          if (args[1]?.month === "long" || args[1]?.minute === "2-digit") increment(key);
          return Reflect.apply(fn, self, args);
        },
      });
    }
    Intl.DateTimeFormat = new Proxy(native, {
      construct(target, args, clazz) {
        const opts = args[1];
        increment(
          opts?.month === "long"
            ? "day"
            : opts?.minute === "2-digit"
              ? "clock"
              : opts === undefined
                ? "defaults"
                : "other",
        );
        const fmt = Reflect.construct(target, args, clazz);
        if (work && opts === undefined) {
          const resolve = fmt.resolvedOptions.bind(fmt);
          Object.defineProperty(fmt, "resolvedOptions", {
            value() {
              increment("zone");
              return resolve();
            },
          });
        }
        if (work && (opts?.month === "long" || opts?.minute === "2-digit")) {
          const format = fmt.format;
          Object.defineProperty(fmt, "format", {
            value(value) {
              increment(opts.month === "long" ? "dateCalls" : "timeCalls");
              return format(value);
            },
          });
        }
        return fmt;
      },
    });
  }
  document.addEventListener(
    "click",
    (event) => {
      if (event.target.closest('[data-value="refresh"],.transcripts-actions .refresh-button'))
        click = performance.now();
    },
    true,
  );
  const row = ".transcripts-library .meetings-row";
  let previous;
  window.WebSocket = new Proxy(WebSocket, {
    construct(target, args, clazz) {
      const socket = Reflect.construct(target, args, clazz);
      socket.send = new Proxy(socket.send, {
        apply(fn, self, args) {
          const data = args[0];
          if (typeof data === "string" && data.includes("transcripts.list")) {
            const frame = JSON.parse(data);
            if (frame.method === "transcripts.list") {
              requests++;
              pending = frame.id;
            }
          }
          return Reflect.apply(fn, self, args);
        },
      });
      socket.addEventListener("message", (event) => {
        const begin = performance.now();
        if (!pending || typeof event.data !== "string" || !event.data.includes(pending)) return;
        const id = pending;

        pending = undefined;
        work = count
          ? { day: 0, clock: 0, dateCalls: 0, timeCalls: 0, zone: 0, defaults: 0, other: 0, localDay: 0, localTime: 0 }
          : null;
        const observer = new MutationObserver(() => {
          const section = document.querySelector('.transcripts-library[aria-busy="false"]');
          if (!section || section.querySelectorAll(".meetings-row time").length !== 50) return;
          observer.disconnect();
          void section.offsetHeight;
          const end = performance.now();
          const counters = work;
          work = null;
          const rows = [...document.querySelectorAll(row)];
          const retained = previous ? rows.filter((el, i) => el === previous[i]).length : null;
          previous = rows;
          const actual = [...section.querySelectorAll(".meetings-day")].map((group) => [
            group.querySelector("h2").textContent,
            [...group.querySelectorAll("time")].map((el) => [
              el.getAttribute("datetime"),
              el.textContent,
            ]),
          ]);
          const dates = Array.from(
            { length: 50 },
            (_, i) => new Date(Date.parse("2026-11-02T03:00:00Z") - i * 3700000),
          );
          const wanted = [...Map.groupBy(dates, (d) => dayFmt.format(d))].map(([label, group]) => [
            label,
            group.map((d) => [d.toISOString(), clockFmt.format(d)]),
          ]);
          const correct = JSON.stringify(wanted) === JSON.stringify(actual);
          const response = JSON.parse(event.data);
          const exact =
            response.id === id &&
            response.type === "res" &&
            response.ok &&
            response.payload.sessions.length === 50 &&
            response.payload.sessions.every(
              (s, i) => s.sessionId === "fixture-" + i && s.startedAt === dates[i].toISOString(),
            );
          done.push({
            render: end - begin,
            total: end - click,
            clicked: click > 0,
            requests,
            retained,
            correct,
            exact,
            days: actual.length,
            counters,
          });
        });
        observer.observe(document.documentElement, {
          subtree: true,
          attributes: true,
          attributeFilter: ["aria-busy"],
          childList: true,
        });
      });
      return socket;
    },
  });
  window.routeProof = {
    done,
    temporal,
    get requests() {
      return requests;
    },
    locale: dayFmt.resolvedOptions().locale,
    zone: dayFmt.resolvedOptions().timeZone,
  };
}
const active = join(dir, "active"),
  standby = join(dir, "standby"),
  temp = join(dir, "switch");
async function swapBuilds() {
  await rename(active, temp);
  await rename(standby, active);
  await rename(temp, standby);
}
async function trial(version, locale, timezoneId, round) {
  const count = round < 0;
  const ctx = await browser.newContext({
    locale,
    timezoneId,
    viewport: { width: 390, height: 840 },
    serviceWorkers: "block",
  });
  const page = await ctx.newPage();
  try {
    await page.addInitScript(observe, count);
    let asset;
    page.on("response", (response) => {
      if (/\/meetings-page-[^/]+\.js$/.test(response.url())) asset = response;
    });
    const result = await page.goto(origin + "/meetings#token=" + process.env.MEETINGS_TOKEN, {
      waitUntil: "commit",
    });
    assert.equal(result.status(), 200);
    await page.waitForFunction(() => window.routeProof?.done.length === 1, null, {
      timeout: 15000,
    });
    assert.equal(new URL(page.url()).pathname, "/meetings");
    assert(asset && sha(await asset.body()) === expected[version === "C" ? "A" : version], "wrong route bundle");
    await page.locator(".transcripts-page-menu__trigger:visible").first().click({ timeout: 5000 });
    await page.locator('[data-value="refresh"]:visible').first().click({ timeout: 5000 });
    await page.waitForFunction(() => window.routeProof.done.length === 2, null, { timeout: 8000 });
    const proof = await page.evaluate(() => JSON.parse(JSON.stringify(window.routeProof)));
    const [first, refresh] = proof.done;
    if (count) console.log("Counters", version, locale, JSON.stringify([first.counters, refresh.counters]));
    assert.equal(proof.locale, locale.split("-")[0]);
    assert.equal(await page.evaluate(() => document.documentElement.lang), proof.locale);
    assert.equal(proof.zone, timezoneId);
    assert.equal(proof.requests, 2);
    assert.equal(first.requests, 1);
    assert(!first.clicked && refresh.clicked);
    assert.equal(refresh.retained, 50);
    assert(first.correct && refresh.correct && first.exact && refresh.exact);
    assert.equal(proof.temporal, "undefined");
    assert.equal(await page.evaluate(() => typeof globalThis.Temporal), "undefined");
    await appendFile(
      output,
      JSON.stringify({
        version,
        round,
        locale,
        timezoneId,
        load: loadavg(),
        first,
        refresh,
        temporal: proof.temporal,
      }) + "\n",
    );
  } finally {
    await ctx.close();
  }
}
try {
  await rm(standby, { recursive: true, force: true });
  await cp(join(dir, "B"), standby, { recursive: true });
  let activeVersion = "A";
  for (let round = -1; round < samples; round++) {
    for (const [locale, timezoneId] of settings) {
      const order = round < 0 ? "AB" : ["ABC", "CBA", "BCA", "ACB", "CAB", "BAC"][round % 6];
      for (const version of order) {
        const build = version === "C" ? "A" : version;
        if (build !== activeVersion) {
          await swapBuilds();
          activeVersion = build;
        }
        await trial(version, locale, timezoneId, round);
      }
    }
    console.log("Finished triplet round", round);
  }
} catch (e) {
  console.error(String(e.stack).replaceAll(process.env.MEETINGS_TOKEN, "[omitted]").slice(0, 600));
  process.exitCode = 1;
} finally {
  await browser.close();
}
