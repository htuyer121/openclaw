#!/usr/bin/env bash
# Run only in a clean, disposable OpenClaw clone with loopback networking.
set -euo pipefail
proof=$(cd "$(dirname "$0")" && pwd)
base=69abbb1333dc07fb227450085b0a078dbafa8ce8
head=fe704064b36e45ed7c9bc743b302cbcc2c39692c
dest=.artifacts/meetings-route
fixture=src/gateway/local-meetings-route.test.ts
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
cp "$proof/browser.mjs" "$dest/browser.mjs"
cp "$proof/route.test.ts" "$fixture"
trap 'rm -f -- "$fixture"' EXIT
MEETINGS_SAMPLES=20 node scripts/run-vitest.mjs run --config test/vitest/vitest.gateway-core.config.ts "$fixture" --maxWorkers=1 --pool=forks
