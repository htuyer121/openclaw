#!/usr/bin/env bash
# Run in the disposable checkout after run.sh built the candidate.
set -euo pipefail
proof=$(cd "$(dirname "$0")" && pwd)
old=f3da1c17d7c67606689c60a28c693bd8dbce3ca0
head=83d3e56755f4189d3486bc9b3372cbbbd25784c4
dest=.artifacts/meetings-focus
fixture=src/gateway/local-meetings-focus.test.ts
test "$(git rev-parse HEAD)" = "$head"
test ! -e "$fixture"
test -z "$(git status --porcelain --untracked-files=no)"
test -s .artifacts/meetings-r4/B/index.html
if [[ ${1:-} != --use-built ]]; then
  test ! -e "$dest"
  mkdir -p "$dest"
  cp -a .artifacts/meetings-r4/B "$dest/B"
  git switch --detach "$old"
  trap 'git switch --detach "$head"' EXIT
  pnpm ui:build
  cp -a dist/control-ui "$dest/old"
  git switch --detach "$head"
  trap - EXIT
fi
test -s "$dest/old/index.html"
test -s "$dest/B/index.html"
cp "$proof/focus.mjs" "$dest/focus.mjs"
cp "$proof/focus.test.ts" "$fixture"
trap 'rm -f -- "$fixture"' EXIT
node scripts/run-vitest.mjs run --config test/vitest/vitest.gateway-core.config.ts "$fixture" --maxWorkers=1 --pool=forks
