#!/bin/sh
set -eu

here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
# shellcheck source=integration/zebra/scratch.sh
. "$here/scratch.sh"

check_fault() (
  cd "$scratch/$1/packages/zebra"
  cp -R "$here/fixture-fault" fault
  cp "$here/fixture/service.py" fault/
  log="$scratch/$1.log"
  trace="$scratch/$1.strace"
  trace_check "$scratch/$1/watch-fault-check.wasm" "$trace" \
    kill,wait4,pidfd_open,pidfd_send_signal,write,writev > "$log" 2>&1
  grep -Fxq 'WATCH_RETURN=1' "$log"
  grep -Fq ':app: failed (exit 23)' "$log"
  grep -Fxq '│  dependent-selected-failure' "$log"
  grep -Fq 'build failed' "$log"
  if [ "$1" = retained ]; then
    grep -Fq 'watch shutdown: :crasher: stop failed' "$log"
    grep -Fq 'service ":crasher" exited unexpectedly (exit 17)' "$log"
  elif grep -Eq 'watch shutdown|exited unexpectedly' "$log"; then
    echo 'Expected the unchanged pool to discard the stop fault' >&2
    exit 1
  fi
  printf '%s: ' "$1"
  awk -v pid="$(cat fault/survivor.pid)" -v crasher="$(cat fault/crasher.pid)" \
    -v report='[zebra] :app' -f "$here/verify-trace.awk" "$trace"
)

for variant in effna retained; do
  snapshot_zebra "$variant"
  enable_effna "$variant"
  if [ "$variant" = retained ]; then
    (cd "$scratch/$variant" && git apply "$here/retain-stop-faults.patch")
  fi
  build_check "$variant" watch-fault-check
  check_fault "$variant"
done
