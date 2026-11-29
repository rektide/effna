#!/bin/sh
set -eu

here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
zena=$(command -v "${ZENA:-zena}")
zena=$(cd "$(dirname "$zena")" && pwd)/$(basename "$zena")
case $("$zena" --version) in
  'zena 0.0.2-preview.1 '*) ;;
  *) echo 'Expected Zena 0.0.2-preview.1' >&2; exit 2 ;;
esac
command -v strace >/dev/null

scratch_root=${TMPDIR:-$HOME/.cache/opencode/tmp}
mkdir -p "$scratch_root"
scratch=$(mktemp -d "$scratch_root/effna-ndjson.XXXXXX")
printf 'Scratch: %s\n' "$scratch"
mkdir -p "$scratch/integration" "$scratch/packages/effna"
cp -R "$here" "$scratch/integration/ndjson"
cp -R "$root/packages/effna/src" "$root/packages/effna/zena-package.json" "$scratch/packages/effna/"
cd "$scratch/integration/ndjson"

"$zena" run --no-cache package-imports.zena > "$scratch/imports.log"
grep -Fx 'standalone package: main and effect subpath share type identity' "$scratch/imports.log"
cat > private-import.zena <<'EOF'
import {fork} from 'rektide:effna/internal/kernel';
export function main(): void {}
EOF
if "$zena" run --no-cache private-import.zena > "$scratch/private-import.log" 2>&1; then
  echo 'The private kernel resolved as a package subpath' >&2
  exit 1
fi
grep -F "Library not found: 'rektide:effna/internal/kernel'" "$scratch/private-import.log"

. "$here/trace.sh"

"$zena" run --no-cache --dir . main.zena fixtures/passes.ndjson > "$scratch/success.log"
grep -Fx 'fixtures/passes.ndjson: OK (2 records)' "$scratch/success.log"
status=0
"$zena" run --no-cache --dir . main.zena > "$scratch/usage.log" || status=$?
test "$status" = 2
grep -Fx 'usage: ndjson-check FILE ...' "$scratch/usage.log"
status=0
trace "$scratch/batch.strace" main.zena fixtures/passes.ndjson fixtures/rejects.ndjson \
  fixtures/no-such-file.ndjson fixtures/after.ndjson > "$scratch/batch.log" || status=$?
cat "$scratch/batch.log"
test "$status" = 1
grep -Fxq 'fixtures/passes.ndjson: OK (2 records)' "$scratch/batch.log"
grep -Fxq 'fixtures/rejects.ndjson:2: expected an object with a non-empty string id' "$scratch/batch.log"
grep -Fq 'fixtures/no-such-file.ndjson: open:' "$scratch/batch.log"
grep -Fxq 'fixtures/after.ndjson: OK (1 records)' "$scratch/batch.log"
joined_trace "$scratch/batch.strace" | grep -E 'openat2?\(.*"fixtures/no-such-file.ndjson".* = -1 ENOENT'
verify_file "$scratch/batch.strace" fixtures/passes.ndjson 'fixtures/passes.ndjson: OK'
verify_file "$scratch/batch.strace" fixtures/rejects.ndjson 'fixtures/rejects.ndjson:2:'
verify_file "$scratch/batch.strace" fixtures/after.ndjson 'fixtures/after.ndjson: OK'

status=0
trace "$scratch/bounded.strace" main.zena --concurrency=2 fixtures/passes.ndjson fixtures/rejects.ndjson \
  fixtures/no-such-file.ndjson fixtures/after.ndjson > "$scratch/bounded.log" || status=$?
test "$status" = 1
cmp "$scratch/batch.log" "$scratch/bounded.log"
joined_trace "$scratch/bounded.strace" | grep -E 'openat2?\(.*"fixtures/no-such-file.ndjson".* = -1 ENOENT'
# Bounded reporting begins only after every submitted file has settled.
verify_file "$scratch/bounded.strace" fixtures/passes.ndjson 'fixtures/passes.ndjson: OK'
verify_file "$scratch/bounded.strace" fixtures/rejects.ndjson 'fixtures/passes.ndjson: OK'
verify_file "$scratch/bounded.strace" fixtures/after.ndjson 'fixtures/passes.ndjson: OK'

"$zena" run --no-cache --dir . main.zena --concurrency=2 fixtures/passes.ndjson > "$scratch/bounded-success.log"
cmp "$scratch/success.log" "$scratch/bounded-success.log"
status=0
"$zena" run --no-cache --dir . main.zena --concurrency=2 > "$scratch/bounded-usage.log" || status=$?
test "$status" = 2
grep -Fx 'usage: ndjson-check --concurrency=2 FILE ...' "$scratch/bounded-usage.log"

trace "$scratch/faults.strace" faults-probe.zena
verify_file "$scratch/faults.strace" fixtures/rejects.ndjson 'typed line failure + release fault:'
verify_file "$scratch/faults.strace" fixtures/passes.ndjson 'native interruption + release fault:'

# Check the same typed-failure fixture in a separate process so each trace
# must contain exactly one open and close of the descriptor under test.
trace "$scratch/late-cancel.strace" faults-probe.zena late-cancel
verify_file "$scratch/late-cancel.strace" fixtures/rejects.ndjson 'late owner cancellation + release fault:'

trace "$scratch/sequence.strace" sequence-probe.zena
verify_file "$scratch/sequence.strace" fixtures/passes.ndjson 'NDJSON_INTERRUPTED_AFTER_CLOSE' 'NDJSON_FINAL_READ'

trace "$scratch/bounded-cancel.strace" bounded-probe.zena
verify_file "$scratch/bounded-cancel.strace" fixtures/passes.ndjson 'NDJSON_BOUNDED_INTERRUPTED_AFTER_CLOSES' 'NDJSON_BOUNDED_FINAL_READ_0'
verify_file "$scratch/bounded-cancel.strace" fixtures/rejects.ndjson 'NDJSON_BOUNDED_INTERRUPTED_AFTER_CLOSES' 'NDJSON_BOUNDED_FINAL_READ_1'
if joined_trace "$scratch/bounded-cancel.strace" | grep -E 'openat2?\(.*"fixtures/after.ndjson"'; then
  echo 'The cancelled batch opened the tail fixture' >&2
  exit 1
fi

# Many short records, one record spanning multiple host and guest reads,
# and a final record without LF. No large fixture is stored in the package.
awk 'BEGIN {
  print "{\"id\":\"first\"}"
  printf "{\"id\":\""
  for (i = 0; i < 270336; i++) { printf "x" }
  print "\"}"
  for (i = 0; i < 90000; i++) { print "{\"id\":\"another record\"}" }
  printf "{\"id\":\"tail\"}"
}' > fixtures/long.ndjson
{ printf '{"id":"ok"}\n\n{broken}\n'; cat fixtures/long.ndjson; } > fixtures/early-bad.ndjson
status=0
trace "$scratch/incremental.strace" main.zena --concurrency=2 fixtures/long.ndjson fixtures/early-bad.ndjson fixtures \
  > "$scratch/incremental.log" || status=$?
test "$status" = 1
cat > "$scratch/incremental.expected" <<'EOF'
fixtures/long.ndjson: OK (90003 records)
fixtures/early-bad.ndjson:3: invalid JSON
fixtures: read: read: is a directory
EOF
cat "$scratch/incremental.log"
cmp "$scratch/incremental.expected" "$scratch/incremental.log"
verify_file "$scratch/incremental.strace" fixtures/long.ndjson 'fixtures/long.ndjson: OK' '' full "$(wc -c < fixtures/long.ndjson)"
verify_file "$scratch/incremental.strace" fixtures/early-bad.ndjson 'fixtures/early-bad.ndjson:3:' '' stop "$(wc -c < fixtures/early-bad.ndjson)"

trace "$scratch/incremental-cancel.strace" faults-probe.zena cancel-long
verify_file "$scratch/incremental-cancel.strace" fixtures/long.ndjson 'native interruption + release fault:' '' stop "$(wc -c < fixtures/long.ndjson)"
