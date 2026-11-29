#!/bin/sh
set -eu

here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
# shellcheck source=integration/zebra/scratch.sh
. "$here/scratch.sh"

check_fault() (
  variant=$1
  trial=$2
  expected_status=$3
  cd "$scratch/$variant/packages/zebra"
  cp -R "$here/fixture-fault" fault
  cp "$here/fixture/service.py" fault/
  app_exit=0
  clean=0
  [ "$trial" != build-and-stop-fail ] || app_exit=23
  [ "$trial" != clean ] || clean=1
  printf '%s\n' "$app_exit" > fault/app-exit
  log="$scratch/$variant-$trial.log"
  trace="$scratch/$variant-$trial.strace"
  status=0
  trace_check "$scratch/$variant/watch-fault-check.wasm" "$trace" \
    kill,wait4,pidfd_open,pidfd_send_signal,write,writev "$trial" > "$log" 2>&1 || status=$?
  if [ "$status" != "$expected_status" ]; then
    cat "$log" >&2
    printf '%s/%s: expected process exit %s, got %s\n' "$variant" "$trial" "$expected_status" "$status" >&2
    exit 1
  fi
  if [ "$app_exit" = 23 ]; then
    grep -Fq ':app: failed (exit 23)' "$log"
    grep -Fxq '│  dependent-selected-failure' "$log"
    grep -Eq '^└  build failed .*\(1 failed, 2 ran\)$' "$log"
  else
    grep -Fq ':app: ran' "$log"
    grep -Fxq '│  dependent-selected-success' "$log"
    grep -Eq '^└  build succeeded .*\(3 ran\)$' "$log"
    if grep -Eq '^.*:[[:alnum:]-]+: failed|build failed' "$log"; then
      echo 'Unexpected failed build step or summary' >&2
      exit 1
    fi
  fi
  if [ "$variant" != effna ] && [ "$clean" = 0 ]; then
    test "$(grep -cF 'watch shutdown:' "$log")" = 1
    grep -Fq 'watch shutdown: :crasher: stop failed' "$log"
    test "$(grep -cF 'service ":crasher" exited unexpectedly (exit 17)' "$log")" = 1
  elif grep -Eq 'watch shutdown|exited unexpectedly' "$log"; then
    echo 'Unexpected shutdown diagnostic' >&2
    exit 1
  fi
  printf '%s/%s (exit %s): ' "$variant" "$trial" "$status"
  awk -v pid="$(cat fault/survivor.pid)" -v crasher="$(cat fault/crasher.pid)" \
    -v report='[zebra] :app' -v clean="$clean" -f "$here/verify-trace.awk" "$trace"
  # Use a fresh fixture on the next run of the same driver.
  mv fault "$scratch/$variant-$trial.fixture"
)

for variant in effna retained policy; do
  snapshot_zebra "$variant"
  enable_effna "$variant"
  if [ "$variant" != effna ]; then
    (cd "$scratch/$variant" && git apply "$here/retain-stop-faults.patch")
  fi
  stop_fail_status=0
  if [ "$variant" = policy ]; then
    (cd "$scratch/$variant" && git apply "$here/watch-stop-status.patch")
    stop_fail_status=1
  fi
  build_check "$variant" watch-fault-check
  check_fault "$variant" build-and-stop-fail 1
  check_fault "$variant" stop-fail "$stop_fail_status"
  if [ "$variant" = policy ]; then
    check_fault "$variant" clean 0
  fi
done
