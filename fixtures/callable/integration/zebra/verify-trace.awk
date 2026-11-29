# strace -f can split a syscall when another traced task runs. Recognize the
# result, not just entry to wait4 (WNOHANG reports 0 until the service exits).
/ <unfinished \.\.\.>$/ {
  pending[$1] = $0
  sub(/ <unfinished \.\.\.>$/, "", pending[$1])
  next
}
/^[0-9]+ +<\.\.\. [^ ]+ resumed>/ {
  if (!($1 in pending)) { next }
  tid = $1
  sub(/^[0-9]+ +<\.\.\. [^ ]+ resumed>/, "")
  $0 = pending[tid] $0
  delete pending[tid]
}

$0 ~ " kill\\(" pid ", 0\\) += 0$" { uses++; lastUse = NR }
$0 ~ " kill\\(-" pid ", SIGTERM\\) += 0$" { stops++; stop = NR }
$1 == pid && / \+\+\+ exited with 0 \+\+\+$/ { exited = NR }
$0 ~ " wait4\\(" pid ", \\[.*WEXITSTATUS\\(s\\) == 0.* = " pid "$" { reaps++; reap = NR }
$1 == pid && / write\(1, "READY\\n"/ { survivorReady = NR }
crasher != "" && $1 == crasher && / write\(1, "READY\\n"/ { crasherReady = NR }
crasher != "" && $0 ~ " kill\\(" crasher ", 0\\) += 0$" { crasherUses++; crasherUse = NR }
crasher != "" && $0 ~ " kill\\(-" crasher ", SIGTERM\\)" {
  crasherStops++
  if (/ = 0$/) { crasherStop = NR }
}
crasher != "" && $0 ~ " wait4\\(" crasher ", \\[.*WEXITSTATUS\\(s\\) == 0.* = " crasher "$" {
  crasherCleanReaps++
  crasherCleanReap = NR
}
crasher != "" && $0 ~ " pidfd_open\\(" crasher ", 0\\) += [0-9]+$" {
  helper = $1
  pidfd = $NF
}
helper != "" && $1 == helper && $0 ~ " pidfd_send_signal\\(" pidfd ", SIGUSR1, NULL, 0\\) += 0$" {
  crashSignal = NR
}
helper != "" && $1 == helper && / write\(1, "KERNEL_EXIT_CONFIRMED\\n"/ { confirmed = NR }
crasher != "" && $0 ~ " wait4\\(" crasher ", \\[.*WEXITSTATUS\\(s\\) == 17.* = " crasher "$" {
  crashReaps++
  crashReap = NR
}
report != "" && / (write|writev)\(1,/ && index($0, report) {
  reports++; published = NR
}

END {
  expectedUses = crasher != "" ? 1 : 2
  if (pid !~ /^[0-9]+$/ || uses != expectedUses || stops != 1 || lastUse >= stop || stop >= exited ||
      (report != "" && (reaps != 1 || stop >= reap || reports != 1 || reap >= published))) {
    printf "PID %s: uses=%d stops=%d reaps=%d reports=%d; last use/stop/reap/report lines=%d/%d/%d/%d\n", \
      pid, uses, stops, reaps, reports, lastUse, stop, reap, published > "/dev/stderr"
    exit 1
  }
  if (crasher != "") {
    if (crasher !~ /^[0-9]+$/ || crasher == pid || !survivorReady || survivorReady >= crasherReady ||
        crasherUses != 1) {
      print "Expected both fixture services to start in order and be used" > "/dev/stderr"
      exit 1
    }
    if (clean) {
      if (crashSignal || crashReaps || crasherStops != 1 || !crasherStop || crasherCleanReaps != 1 ||
          crasherUse >= crasherStop || lastUse >= crasherStop || crasherStop >= crasherCleanReap ||
          crasherCleanReap >= stop) {
        print "Expected both services to stop and reap with exit 0 in reverse startup order" > "/dev/stderr"
        exit 1
      }
      printf "both services (%s, %s) stopped and reaped before report\n", crasher, pid
      exit
    }
    if (crasherStops || crasherUse >= crashSignal || lastUse >= crashSignal ||
        crashReaps != 1 || crashSignal >= crashReap || crashReap >= stop ||
        crashSignal >= confirmed || confirmed >= stop) {
      printf "Crasher %s: ready/use/signal/confirmed/reap/survivor-stop = %d/%d/%d/%d/%d/%d; uses=%d stops=%d reaps=%d\n", \
        crasher, crasherReady, crasherUse, crashSignal, confirmed, crashReap, stop, \
        crasherUses, crasherStops, crashReaps > "/dev/stderr"
      exit 1
    }
    printf "crasher %s exited 17; survivor %s was stopped and reaped before report\n", crasher, pid
    exit
  }
  printf "PID %s used twice, sent SIGTERM once", pid
  if (report == "") {
    print ", exited 0 (" reaps+0 " recorded reaps); watch trapped"
  } else {
    print ", reaped with exit 0, then reported"
  }
}
