import { chromium, webkit } from "playwright";
import { createHash } from "node:crypto";
import { appendFile, cp, mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { join } from "node:path";

const root = import.meta.dirname;
const origin = process.env.MEETINGS_ORIGIN;
assert.match(origin, /^http:\/\/127\.0\.0\.1:[0-9]+$/);
const output = join(root, "focus.jsonl");
const shots = join(root, "captures");
const ny = "America/New_York";
const kw = "Asia/Kuwait";
const digest = data => createHash("sha256").update(data).digest("hex");
await writeFile(output, "");
await mkdir(shots, { recursive: true });

function observeResponses() {
  let requestId;
  window.lists = 0;
  window.WebSocket = new Proxy(WebSocket, {
    construct(target, args, clazz) {
      const ws = Reflect.construct(target, args, clazz);
      ws.send = new Proxy(ws.send, {
        apply(send, self, args) {
          if (typeof args[0] === "string" && args[0].includes("transcripts.list")) {
            const frame = JSON.parse(args[0]);
            if (frame.method === "transcripts.list") requestId = frame.id;
          }
          return Reflect.apply(send, self, args);
        },
      });
      ws.addEventListener("message", event => {
        if (!requestId || typeof event.data !== "string" || !event.data.includes(requestId)) return;
        const frame = JSON.parse(event.data);
        if (frame.id !== requestId || frame.type !== "res" || !frame.ok) return;
        const rows = frame.payload.sessions;
        if (rows.length === 1 && rows[0].sessionId === "fixture-0" &&
            rows[0].startedAt === "2026-08-27T09:00:00.000Z") window.lists++;
        requestId = undefined;
      });
      return ws;
    },
  });
}
async function run(engine, build, fallback = false) {
  const name = engine.name();
  const executablePath = engine === chromium ? process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH : process.env.PLAYWRIGHT_WEBKIT_EXECUTABLE_PATH;
  const browser = await engine.launch({executablePath});
  try {
    const page = await browser.newPage({locale: "en-US", timezoneId: engine === webkit ? ny : undefined, viewport:{ width: 1440, height: 900 }, serviceWorkers:"block"});
    const cdp = engine === chromium ? await page.context().newCDPSession(page) : null;
    const changeZone = async zone => {
      if (cdp) await cdp.send("Emulation.setTimezoneOverride", {timezoneId: zone});
      else await page._connection.toImpl(page).delegate._session.send("Page.setTimeZone", {timeZone: zone});
      assert.equal(await page.evaluate(() => new Intl.DateTimeFormat().resolvedOptions().timeZone), zone);
    };
    if (cdp) await changeZone(ny);
    if (fallback) await page.addInitScript(() => { Reflect.deleteProperty(globalThis, "Temporal"); });
    await page.addInitScript(observeResponses);
    let asset, connection;
    page.on("response", r => {
      if (/\/meetings-page-[^/]+\.js$/.test(r.url())) asset = r;
      if (/\/control-ui-connection-[^/]+\.js$/.test(r.url())) connection = r;
    });
    const result = await page.goto(origin+"/meetings#token="+process.env.MEETINGS_TOKEN, {waitUntil:"commit"});
    assert.equal(result.status(),200);
    await page.waitForFunction(() => window.openclawControlUi !== undefined);
    await page.waitForFunction(() => window.openclawControlUi.snapshot().routeReady && window.lists > 0 &&
      document.querySelector('.transcripts-library[aria-busy="false"] .meetings-row time'));
    const expected = join(root,build,"assets");
    const filename = (await readdir(expected)).find(file => /^meetings-page-.*\.js$/.test(file));
    const hash = digest(await readFile(join(expected,filename)));
    assert.equal(digest(await asset.body()), hash);
    assert.equal(await page.evaluate(() => typeof Temporal === "undefined"),fallback);
    const manager = await page.evaluateHandle(async url => {
      const mod = await import(url);
      const found = Object.values(mod).find(value => typeof value?.setLocale === "function" && typeof value?.getLocale === "function");
      if (!found) throw new Error("Cannot locate the Control UI locale manager");
      return found;
    },connection.url());
    const row = page.locator(".meetings-row");
    await page.keyboard.press("Tab");
    await row.focus();
    const original = await row.elementHandle();
    async function snapshot(step, locale, systemZone, expectedZone, stale = false) {
      await page.waitForFunction(lang => document.documentElement.lang === lang, locale);
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      const state = await original.evaluate((link, {locale,expectedZone}) => {
        const section = document.querySelector(".meetings-day");
        const time = section.querySelector("time");
        const date = new Date("2026-08-27T09:00:00.000Z");
        return {
          systemZone:new Intl.DateTimeFormat().resolvedOptions().timeZone,
          lang:document.documentElement.lang,
          lists:window.lists,
          sameLink:link === document.querySelector(".meetings-row"),
          focused:document.activeElement === link,
          date:section.querySelector("h2").textContent,
          clock:time.textContent,
          timestamp:time.getAttribute("datetime"),
          wantedDate:date.toLocaleDateString(locale,{timeZone:expectedZone,year:"numeric",month:"long",day:"numeric"}),
          wantedClock:date.toLocaleTimeString(locale,{timeZone:expectedZone,hour:"2-digit",minute:"2-digit"}),
        };
      },{locale,expectedZone});
      const label = [name,build,fallback?"fallback":"native",step].join("-");
      await appendFile(output,JSON.stringify({name,version:browser.version(),build,hash,fallback,step,...state})+"\n");
      if (!fallback) await page.locator(".meetings-day").screenshot({path:join(shots,label+".png"),animations:"disabled"});
      assert.equal(state.lang,locale);
      assert.equal(state.systemZone,systemZone);
      assert.equal(state.timestamp,"2026-08-27T09:00:00.000Z");
      assert(state.focused && state.sameLink,label+" lost focus");
      assert.equal(state.date,state.wantedDate);
      assert.equal(state.clock,stale ? "12:00" : state.wantedClock,label);
      if (stale) assert.notEqual(state.clock,state.wantedClock);
      return state.lists;
    }
    const refresh = async (automatic = false) => {
      const previous = await page.evaluate(() => window.lists);
      if (!automatic) await page.locator(".transcripts-actions .refresh-button").evaluate(button => {
        if (button.disabled) throw new Error("Refresh unavailable");
        button.click();
      });
      await page.waitForFunction(n => window.lists === n + 1 &&
        document.querySelector('.transcripts-library[aria-busy="false"]'),previous,{timeout:10000});
    };
    await snapshot("start","en",ny,ny);
    await refresh();
    const before = await page.evaluate(() => window.lists);
    await changeZone(kw);
    await manager.evaluate(m => m.setLocale("de"));
    assert.equal(await page.evaluate(() => window.lists),before);
    await changeZone(ny);
    await refresh();
    await snapshot("returned","de",ny,ny,build === "old");
    if (build === "old") return;
    await manager.evaluate(m => m.setLocale("en"));
    await snapshot("english","en",ny,ny);
    await manager.evaluate(m => m.setLocale("de"));
    await snapshot("german","de",ny,ny);
    await changeZone(kw);
    await refresh();
    await snapshot("kuwait","de",kw,kw);
    await changeZone(ny);
    await refresh(true);
    await snapshot("automatic","de",ny,ny);
  } finally { await browser.close(); }
}

try {
  for (const build of ["B","old"]) {
    const active = join(root,"active");
    await rm(active,{recursive:true,force:true});
    await cp(join(root,build),active,{recursive:true});
    for (const engine of [webkit,chromium]) {
      await run(engine,build);
      if (build === "B") await run(engine,build,true);
    }
  }
} catch (error) {
  console.error(String(error.stack).replaceAll(process.env.MEETINGS_TOKEN,"[omitted]").slice(0,1000));
  process.exitCode = 1;
}
