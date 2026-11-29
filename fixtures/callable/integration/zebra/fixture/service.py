import os
import signal
import sys
from pathlib import Path


def stop(_signal, _frame):
    raise SystemExit(0)


def crash(_signal, _frame):
    raise SystemExit(17)


name = sys.argv[1] if len(sys.argv) > 1 else "service"
signal.signal(signal.SIGTERM, stop)
if name == "crasher":
    signal.signal(signal.SIGUSR1, crash)
# Bound the lifetime even if a mutant omits the stop. This is a safety net,
# not a readiness or ordering assertion (the check requires SIGTERM and exit 0).
signal.alarm(10)
Path(f"{name}.pid").write_text(f"{os.getpid()}\n")
print("READY", flush=True)
while True:
    signal.pause()
