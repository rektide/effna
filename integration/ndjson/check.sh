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

trace() {
  log=$1
  shift
  timeout 60s strace -f -yy -s 256 -e trace=openat,openat2,read,pread64,close,write \
    -o "$log" "$zena" run --no-cache --dir . "$@"
}

# Match the same successful descriptor at open, read and close, then
# require the guest's stdout report after that specific close.
verify_file() {
  awk -v path="$2" -v report="$3" -v before_read="${4:-}" '
    / <unfinished \.\.\.>$/ {
      pending[$1] = $0; sub(/ <unfinished \.\.\.>$/, "", pending[$1]); next
    }
    /^[0-9]+ +<\.\.\. [^ ]+ resumed>/ {
      if (!($1 in pending)) { next }
      tid = $1; sub(/^[0-9]+ +<\.\.\. [^ ]+ resumed>/, "")
      $0 = pending[tid] $0; delete pending[tid]
    }
    /openat2?\(/ && index($0, "\"" path "\"") && / = [0-9]+</ {
      opens++; fd = $0; sub(/^.* = /, "", fd); sub(/>.*/, ">", fd)
    }
    fd && / (read|pread64)\(/ && index($0, "(" fd ",") && / = [1-9]/ { reads++; read_at = NR }
    fd && / close\(/ && index($0, "(" fd ")") && / = 0$/ { closes++; closed_at = NR }
    before_read != "" && / write\(1</ && index($0, before_read) { markers++; marked_at = NR }
    / write\(1</ && index($0, report) { reports++; reported_at = NR }
    END {
      if (opens != 1 || !reads || closes != 1 || reports != 1 || read_at >= closed_at || closed_at >= reported_at ||
          (before_read != "" && (markers != 1 || marked_at >= read_at))) {
        print "Missing host evidence for " path ": open/read/close/report = " opens+0 "/" reads+0 "/" closes+0 "/" reports+0
        exit 1
      }
      print path ": host opened, read, closed once, then reported"
    }
  ' "$1"
}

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
grep -E 'openat2?\(.*"fixtures/no-such-file.ndjson".* = -1 ENOENT' "$scratch/batch.strace"
verify_file "$scratch/batch.strace" fixtures/passes.ndjson 'fixtures/passes.ndjson: OK'
verify_file "$scratch/batch.strace" fixtures/rejects.ndjson 'fixtures/rejects.ndjson:2:'
verify_file "$scratch/batch.strace" fixtures/after.ndjson 'fixtures/after.ndjson: OK'

status=0
trace "$scratch/bounded.strace" main.zena --concurrency=2 fixtures/passes.ndjson fixtures/rejects.ndjson \
  fixtures/no-such-file.ndjson fixtures/after.ndjson > "$scratch/bounded.log" || status=$?
test "$status" = 1
cmp "$scratch/batch.log" "$scratch/bounded.log"
grep -E 'openat2?\(.*"fixtures/no-such-file.ndjson".* = -1 ENOENT' "$scratch/bounded.strace"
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
if grep -E 'openat2?\(.*"fixtures/after.ndjson"' "$scratch/bounded-cancel.strace"; then
  echo 'The cancelled batch opened the tail fixture' >&2
  exit 1
fi
