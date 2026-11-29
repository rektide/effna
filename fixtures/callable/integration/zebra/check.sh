#!/bin/sh
set -eu

here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
# shellcheck source=integration/zebra/scratch.sh
. "$here/scratch.sh"

for variant in original effna native; do
  snapshot_zebra "$variant"
done
enable_effna effna
(cd "$scratch/native" && git apply "$here/native-shield.patch")

check_trial() (
  cd "$scratch/$1/packages/zebra"
  trial=$2
  cp -R "$here/fixture" "$trial"
  printf 'first-iteration\n' > "$trial/input.txt"
  log="$scratch/$1-$trial.log"
  trace="$scratch/$1-$trial.strace"
  status=0
  trace_check "$scratch/$1/watch-check.wasm" "$trace" kill,wait4,write,writev "$trial" "$trial" \
    > "$log" 2>&1 || status=$?
  report='[zebra] :app'
  case "$1:$trial" in
    original:cancel)
      test "$status" = 1
      grep -Fq 'cannot remove owned resource while borrowed' "$log"
      if grep -q '^WATCH_' "$log"; then
        echo 'Unexpected original cancellation result' >&2
        exit 1
      fi
      report=''
      ;;
    *:cancel)
      test "$status" = 0
      grep -Fxq 'WATCH_CANCELLED' "$log"
      report=WATCH_CANCELLED
      ;;
    *:fail)
      test "$status" = 0
      grep -Fxq 'WATCH_RETURN=1' "$log"
      grep -Fq ':app: failed (exit 23)' "$log"
      grep -Fxq '│  dependent-selected-failure' "$log"
      grep -Fq 'build failed' "$log"
      ;;
    *:second-iteration)
      test "$status" = 0
      grep -Fxq 'WATCH_RETURN=0' "$log"
      grep -Fxq '│  second-iteration' "$log"
      grep -Fq 'build succeeded' "$log"
      ;;
  esac
  cmp "$trial/service.pid" "$trial/used.pid"
  pid=$(cat "$trial/service.pid")
  printf '%s/%s: ' "$1" "$trial"
  awk -v pid="$pid" -v report="$report" -f "$here/verify-trace.awk" "$trace"
)

for variant in original effna native; do
  build_check "$variant" watch-check
  for trial in second-iteration fail cancel; do
    check_trial "$variant" "$trial"
  done
done
