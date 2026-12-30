import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { cp, rm } from "node:fs/promises";
import path from "node:path";
import { expect, it } from "vitest";
import { withOpenClawTestState } from "../test-utils/openclaw-test-state.js";
import { createTranscriptsStore } from "../transcripts/store.js";
import { resetGatewayTestState } from "./gateway.test-support.js";
import { startGatewayServer } from "./server.js";
import { createAuthorityGatewayTestEnv } from "./test-helpers.env.js";
import { reserveGatewayTestListener } from "./test-helpers.listener.js";

it(
  "opens both production builds over the same isolated Gateway",
  { timeout: 1200000 },
  async () => {
    const proof = path.resolve(".artifacts/meetings-route");
    const root = path.join(proof, "active");
    const runner = path.join(proof, "browser.mjs");
    const samples = process.env.MEETINGS_SAMPLES ?? "20";
    const exe = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
    await withOpenClawTestState(
      {
        label: "meetings",
        env: { ...createAuthorityGatewayTestEnv(), OPENCLAW_SKIP_PROVIDERS: "1" },
      },
      async (state) => {
        const token = randomUUID();
        await rm(root, { recursive: true, force: true });
        await cp(path.join(proof, "A"), root, { recursive: true });
        const listener = await reserveGatewayTestListener();
        const origin = "http://127.0.0.1:" + listener.port;
        await state.writeConfig({
          gateway: {
            mode: "local",
            auth: { mode: "token", token },
            controlUi: { enabled: true, root, allowedOrigins: [origin] },
          },
          agents: {
            entries: { main: {} },
            defaults: { workspace: state.workspaceDir, skipBootstrap: true },
          },
          plugins: { enabled: false },
          cron: { enabled: false },
          diagnostics: { enabled: false },
          browser: { enabled: false },
          update: { checkOnStart: false },
          discovery: { mdns: { mode: "off" } },
        });
        const server = await listener.start(() =>
          startGatewayServer(listener.port, {
            bind: "loopback",
            controlUiEnabled: true,
            auth: { mode: "token", token },
          }),
        );
        try {
          await server.startupSettled;
          const store = createTranscriptsStore(state.stateDir);
          for (let i = 0; i < 51; i++) {
            const session = {
              sessionId: "fixture-" + i,
              source: { providerId: "manual-transcript" },
              startedAt: new Date(Date.parse("2026-11-02T03:00:00Z") - i * 3700000).toISOString(),
              metadata: { agentId: "main" },
            };
            await store.writeSession(session);
            await store.appendUtteranceForSession(session, {
              text: "Example meeting " + i,
              final: true,
            });
          }
          const child = spawn(process.execPath, [runner], {
            stdio: ["ignore", "inherit", "inherit"],
            env: {
              ...process.env,
              PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH: exe,
              MEETINGS_ORIGIN: origin,
              MEETINGS_TOKEN: token,
              MEETINGS_SAMPLES: samples,
            },
          });
          const [exit] = await once(child, "exit");
          expect(exit).toBe(0);
        } finally {
          await server.close({ reason: "done" });
          await listener.closeUnadopted();
          await resetGatewayTestState();
        }
      },
    );
  },
);
