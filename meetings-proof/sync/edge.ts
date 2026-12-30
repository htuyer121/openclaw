import { expect, it, vi } from "vitest";
import { cdp, page as browserPage } from "vitest/browser";
import { i18n } from "../../i18n/index.ts";
import { waitForSolid } from "../../test-helpers/solid-settle.ts";
import { meetingEntry } from "../../test-helpers/transcripts.test-support.ts";
import { mount } from "./meetings-page.test-support.tsx";
import "../../test-helpers/load-styles.ts";

function list(n: number, offset = 0) {
  return Array.from({ length: n }, (_, i) => ({
    ...meetingEntry,
    selector: "session-" + (i + offset),
    sessionId: "session-" + (i + offset),
    title: "Meeting " + (i + offset),
    startedAt: new Date(Date.parse("2026-11-02T03:00:00Z") - (i + offset) * 3700000).toISOString(),
  }));
}
function check(page: Element, sessions: ReturnType<typeof list>) {
  const d = Map.groupBy(sessions, (entry) =>
    new Date(entry.startedAt).toLocaleDateString(i18n.getLocale(), {
      year: "numeric",
      month: "long",
      day: "numeric",
    }),
  );
  const read = [...page.querySelectorAll(".meetings-day")].map((sec) => [
    sec.querySelector("h2")?.textContent,
    [...sec.querySelectorAll("time")].map((t) => [t.getAttribute("datetime"), t.textContent]),
  ]);
  expect(read).toEqual(
    Array.from(d, ([day, rows]) => [
      day,
      rows.map((e) => [
        e.startedAt,
        new Date(e.startedAt).toLocaleTimeString(i18n.getLocale(), {
          hour: "2-digit",
          minute: "2-digit",
        }),
      ]),
    ]),
  );
}
it("keeps local dates and times as the gateway refreshes and pages change", async () => {
  await browserPage.viewport(1280, 840);
  const client = cdp();
  await client.send("Emulation.setTimezoneOverride", { timezoneId: "America/New_York" });
  const sessions = list(50);
  const next = list(50, 50);
  const request = vi.fn(async (method: string, params: { cursor?: string }) => {
    expect(method).toBe("transcripts.list");
    return {
      sessions: structuredClone(params.cursor ? next : sessions),
      nextCursor: params.cursor ? null : "more",
    };
  });
  const { page, unmount } = mount(request);
  async function settle(calls: number) {
    await waitForSolid(() => {
      expect(request).toHaveBeenCalledTimes(calls);
      expect(page.querySelectorAll(".meetings-row")).toHaveLength(50);
      expect(page.querySelector('[aria-busy="true"]')).toBeNull();
    });
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  try {
    await settle(1);
    check(page, sessions);
    const old = page.querySelector(".meetings-row");
    page.querySelector<HTMLButtonElement>(".refresh-button")!.click();
    await settle(2);
    check(page, sessions);
    expect(page.querySelector(".meetings-row")).toBe(old);
    const focused = page.querySelectorAll<HTMLAnchorElement>(".meetings-row")[12]!;
    focused.focus();
    await new Promise((resolve) => requestAnimationFrame(resolve));
    expect(document.activeElement).toBe(focused);
    await client.send("Emulation.setTimezoneOverride", { timezoneId: "Asia/Kuwait" });
    await new Promise((resolve) => requestAnimationFrame(resolve));
    {
      const nextCount = request.mock.calls.length + 1;
      page.querySelector<HTMLButtonElement>(".refresh-button")!.click();
      await settle(nextCount);
    }
    check(page, sessions);
    expect(document.activeElement).toBe(focused);
    await client.send("Emulation.setTimezoneOverride", { timezoneId: "America/New_York" });
    {
      const nextCount = request.mock.calls.length + 1;
      page.querySelector<HTMLButtonElement>(".refresh-button")!.click();
      await settle(nextCount);
    }
    check(page, sessions);
    expect(document.activeElement).toBe(focused);
    const target = page.querySelectorAll<HTMLAnchorElement>(".meetings-row")[12]!;
    target.focus();
    await client.send("Emulation.setLocaleOverride", { locale: "ar-KW" });
    await i18n.setLocale("de");
    {
      const nextCount = request.mock.calls.length + 1;
      page.querySelector<HTMLButtonElement>(".refresh-button")!.click();
      await settle(nextCount);
    }
    check(page, sessions);
    expect(document.activeElement).toBe(target);
    sessions[0].startedAt = "not-a-date";
    {
      const nextCount = request.mock.calls.length + 1;
      page.querySelector<HTMLButtonElement>(".refresh-button")!.click();
      await settle(nextCount);
    }
    check(page, sessions);
    {
      const nextCount = request.mock.calls.length + 1;
      page.querySelector<HTMLButtonElement>("nav.transcripts-actions button")!.click();
      await settle(nextCount);
    }
    check(page, next);
    {
      const nextCount = request.mock.calls.length + 1;
      page.querySelector<HTMLButtonElement>("nav.transcripts-actions button")!.click();
      await settle(nextCount);
    }
    check(page, sessions);
  } finally {
    unmount();
    await i18n.setLocale("en");
    await client.send("Emulation.setTimezoneOverride", { timezoneId: "" });
    await client.send("Emulation.setLocaleOverride", { locale: "" });
  }
}, 25000);
