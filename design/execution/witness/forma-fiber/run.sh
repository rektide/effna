#!/usr/bin/env bash
set -euo pipefail

experiment="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
forma_repo="${FORMA_REPO:-https://github.com/bjacobso/forma.git}"
forma_commit=535cd41ec7f81f3229b810df6f374ebfa04c16c7
host_effect=4.1.1

cache="${XDG_CACHE_HOME:-$HOME/.cache}/effna-forma-fiber"
mkdir -p -- "$cache"
sandbox="$(mktemp -d "$cache/run.XXXXXXXX")"
trap 'rm -rf -- "$sandbox"' EXIT

git -C "$sandbox" init -q --template=
git -C "$sandbox" fetch -q --no-tags --depth=1 -- "$forma_repo" "$forma_commit"
actual_commit="$(git -C "$sandbox" rev-parse 'FETCH_HEAD^{commit}')"
if [[ "$actual_commit" != "$forma_commit" ]]; then
  printf 'Expected Forma %s, fetched %s\n' "$forma_commit" "$actual_commit" >&2
  exit 1
fi
git -C "$sandbox" archive "$actual_commit" packages/ts/src preludes | tar -xf - -C "$sandbox"

printf '{"private":true,"type":"module","dependencies":{"effect":"%s"}}\n' "$host_effect" \
  > "$sandbox/package.json"
bun install --cwd "$sandbox" --ignore-scripts --no-progress
cp -- "$experiment/probe.ts" "$experiment/fiber.lisp" "$experiment/read-race.lisp" "$sandbox/"
printf 'Forma %s\n' "$actual_commit"
bun "$sandbox/probe.ts" "$host_effect"
