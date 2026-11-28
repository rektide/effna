#!/bin/sh
# Invoked by integration/package/check.ts from the isolated application's cwd.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
zena=$1
scratch=$2
command -v strace >/dev/null
. "$here/trace.sh"

# Trace the downstream binaries, not the Zena compiler and its file reads.
export RAYON_NUM_THREADS=2
"$zena" build --no-cache -o "$scratch/one-file.wasm" one-file.zena
"$zena" build --no-cache -o "$scratch/one-file-probe.wasm" one-file-probe.zena

trace "$scratch/success.strace" "$scratch/one-file.wasm" fixtures/passes.ndjson > "$scratch/success.log"
printf '%s\n' 'fixtures/passes.ndjson: OK (2 records)' | diff - "$scratch/success.log"
verify_file "$scratch/success.strace" fixtures/passes.ndjson 'fixtures/passes.ndjson: OK'

status=0
trace "$scratch/invalid.strace" "$scratch/one-file.wasm" fixtures/rejects.ndjson > "$scratch/invalid.log" || status=$?
test "$status" = 1
printf '%s\n' 'fixtures/rejects.ndjson:2: expected an object with a non-empty string id' | diff - "$scratch/invalid.log"
verify_file "$scratch/invalid.strace" fixtures/rejects.ndjson 'fixtures/rejects.ndjson:2:'

for mode in stop stop-fault; do
  outcome='NDJSON_ONE_OBSERVED Interrupt'
  if [ "$mode" = stop-fault ]; then outcome="$outcome, Die(close) (same Error)"; fi
  trace "$scratch/$mode.strace" "$scratch/one-file-probe.wasm" "$mode" > "$scratch/$mode.log"
  printf '%s\n' 'NDJSON_ONE_STOP' 'NDJSON_ONE_FINAL_READ' 'NDJSON_ONE_CLOSED' "$outcome" | diff - "$scratch/$mode.log"
  verify_file "$scratch/$mode.strace" fixtures/passes.ndjson "$outcome" 'NDJSON_ONE_FINAL_READ' '' 0 'NDJSON_ONE_CLOSED'
  printf '%s\n' "$outcome"
done
