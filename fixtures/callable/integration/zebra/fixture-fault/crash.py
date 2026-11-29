import os
import select
import signal
from pathlib import Path

pid = int(Path("crasher.pid").read_text())
fd = os.pidfd_open(pid)
try:
    signal.pidfd_send_signal(fd, signal.SIGUSR1)
    poller = select.poll()
    poller.register(fd, select.POLLIN)
    if not poller.poll(4000):
        raise SystemExit("service did not exit after SIGUSR1")
    print("KERNEL_EXIT_CONFIRMED")
finally:
    os.close(fd)
