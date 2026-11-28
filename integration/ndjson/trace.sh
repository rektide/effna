# Shared Linux descriptor trace checks. Source from a consumer test with $zena set.
trace() {
  log=$1
  shift
  timeout 60s strace -f -yy -s 256 -e trace=openat,openat2,read,pread64,close,write \
    -o "$log" "$zena" run --no-cache --dir . "$@"
}

joined_trace() {
  awk '
    / <unfinished \.\.\.>$/ {
      pending[$1] = $0; sub(/ <unfinished \.\.\.>$/, "", pending[$1]); next
    }
    /^[0-9]+ +<\.\.\. [^ ]+ resumed>/ {
      if (!($1 in pending)) { next }
      tid = $1; sub(/^[0-9]+ +<\.\.\. [^ ]+ resumed>/, "")
      $0 = pending[tid] $0; delete pending[tid]
    }
    { print }
  ' "$1"
}

# Match descriptor number AND path, including the last read even if it is EOF.
verify_file() {
  joined_trace "$1" | awk -v path="$2" -v report="$3" -v before_read="${4:-}" \
    -v mode="${5:-}" -v file_bytes="${6:-0}" -v after_close="${7:-}" '
    /openat2?\(/ && index($0, "\"" path "\"") && / = [0-9]+</ {
      opens++; fd = $0; sub(/^.* = /, "", fd); sub(/>.*/, ">", fd)
    }
    fd && / (read|pread64)\(/ && index($0, "(" fd ",") {
      if (!first_read_at) { first_read_at = NR }
      last_read_at = NR
      if (/ = [1-9]/) { reads++; bytes += $NF }
      if (/ = 0$/) { eof++ }
    }
    fd && / close\(/ && index($0, "(" fd ")") {
      closes++; closed_at = NR
      if (/ = 0$/) { closed++ }
    }
    before_read != "" && / write\(1</ && index($0, before_read) { starts++; started_at = NR }
    after_close != "" && / write\(1</ && index($0, after_close) { drops++; dropped_at = NR }
    / write\(1</ && index($0, report) { reports++; reported_at = NR }
    END {
      if (opens != 1 || !reads || closes != 1 || closed != 1 || reports != 1 ||
          last_read_at >= closed_at || closed_at >= reported_at ||
          (before_read != "" && (starts != 1 || started_at >= first_read_at)) ||
          (after_close != "" && (drops != 1 || closed_at >= dropped_at || dropped_at >= reported_at))) {
        print "Missing host evidence for " path ": open/read/close/report = " opens+0 "/" reads+0 "/" closes+0 "/" reports+0
        exit 1
      }
      if ((mode == "full" && (reads < 2 || bytes != file_bytes || eof != 1)) ||
          (mode == "stop" && (bytes <= 0 || bytes >= file_bytes || eof != 0))) {
        print "Unexpected read coverage for " path ": reads/bytes/EOF = " reads+0 "/" bytes+0 "/" eof+0
        exit 1
      }
      print path ": host opened " fd ", read, closed once, then reported"
      if (mode != "") { print path ": read " bytes+0 "/" file_bytes " bytes, EOF reads=" eof+0 }
    }
  '
}
