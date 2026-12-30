#!/usr/bin/env bash
# Run only in a clean, disposable OpenClaw clone with loopback networking.
set -euo pipefail
proof=$(cd "$(dirname "$0")" && pwd)
base=097c604cd90270288a33a0bcadff0eed0cfe5b44
head=83d3e56755f4189d3486bc9b3372cbbbd25784c4
dest=.artifacts/meetings-webkit
fixture=src/gateway/local-meetings-webkit.test.ts
test "$(git rev-parse HEAD)" = "$head"
test ! -e "$fixture"
test -z "$(git status --porcelain --untracked-files=no)"
if [[ ${1:-} != --use-built ]]; then
  test ! -e "$dest"
  mkdir -p "$dest"
  pnpm ui:build
  cp -a dist/control-ui "$dest/B"
  git switch --detach "$base"
  trap 'git switch --detach "$head"' EXIT
  pnpm ui:build
  cp -a dist/control-ui "$dest/A"
  git switch --detach "$head"
  trap - EXIT
fi
test -s "$dest/A/index.html"
test -s "$dest/B/index.html"
test ! -e "$dest/observations.jsonl"
test -f .artifacts/webkit-driver/node_modules/playwright-core/index.mjs
ln -sfn ../webkit-driver "$dest/driver"
cp "$proof/browser.mjs" "$dest/browser.mjs"
cp "$proof/route.test.ts" "$fixture"
trap 'rm -f -- "$fixture"' EXIT
MEETINGS_SAMPLES=48 node scripts/run-vitest.mjs run --config test/vitest/vitest.gateway-core.config.ts "$fixture" --maxWorkers=1 --pool=forks
