---
type: ArchitectureReview
title: Scheduled work from the Beads snapshot
description: Reproduce the combined atlas and Core-refinement schedule and check its recorded blockers and ready IDs against live Beads.
resource: /design/port/atlas/dependencies/scheduled.md
status: draft
generated: { by: "model:openai/gpt-6.2-sol", at: 2026-11-20 }
sources:
  - { resource: "opencode://ses_e085af84affeDyMDs5aXq80j6O", title: Combined snapshot projection, read-only live comparison, and scratch drift probe }
  - { resource: /.beads/issues.jsonl, title: Committed Beads snapshot, revision 7b2b8738 }
  - { resource: /design/port/atlas/consistency0.gpt62s.md, title: Mechanical versus semantic readiness audit }
---

# Scheduled work from the Beads snapshot

This is a separate view of **what Beads can schedule**, not an expansion of the [frozen 196-contract atlas waves](waves.md). [The tool](scheduled.py) derives a row for every `effect-atlas` or `core-refinement` task from the committed JSONL. Each row gives its cohort, status, earliest topological layer, whether it is mechanically ready, and its direct prerequisites (dependent → prerequisite). Epics supply parent links, not task rows. Layers use all recorded `blocks` edges regardless of status; the ready column uses status and active blockers. Neither can prove that every necessary edge was recorded.

## Reproduce the view and compare with live Beads

From the repository root (omit `--revision` to read the committed snapshot at `HEAD`, never the uncommitted JSONL):

```sh
python -B design/port/atlas/dependencies/scheduled.py --revision 7b2b8738
python -B design/port/atlas/dependencies/scheduled.py --revision 7b2b8738 --verify \
  --show effna-scope-cleanup-mixed-exit effna-outcome-cause-defect-election \
         effna-outcome-cause-ordered-combine
```

Without `--show`, verification prints a summary. It compares exact cohort membership, types, statuses, pins, parent links and direct blocker **sets**, not just counts. It separately compares snapshot-derived ready IDs to `bd --readonly ready --type task --limit 0 --json`, filtered locally to both cohorts. The tested `bd 1.0.3 (dev)` returned tasks even for a nonexistent `--label-any` value, so the check does not rely on that flag. Two read-only exports bracket `ready`; if the projected records change between them, the check aborts. The Git commit and blob ID identify the snapshot used; the bracketing checks live agreement, not a shared Git/Dolt revision or an atomic Dolt read transaction.

The projection models this tracker shape: tasks under one top-level atlas epic, plain `blocks` between the two task cohorts, no blockers on epics, and no timestamp-based deferrals or ephemeral work. An open, unpinned task is ready when all its direct prerequisites have status `closed` or `pinned`. The command returns **0** on agreement, **1** on drift (each missing/extra ID or edge and each changed field is reported), and **2** when the comparison cannot be made, including a cyclic or unsupported snapshot, a failed query, or a moving live read. It does not silently approximate other Beads scheduling shapes or reconcile any differences.

**Checkpoint at `7b2b8738`** (snapshot blob `c310f145109f831d956be24181306b845c3484da`): all 316 task records and 29 epics matched live for the fields above. The 173 blockers yield layers of `167, 75, 38, 17, 7, 9, 2, 1`. All **167 ready IDs** matched: 111/196 atlas tasks and 56/120 refinements. The combined graph has eight layers, compared with six in the frozen atlas.

### A ready row still needs semantic review

| Task | Layer | Snapshot and live ready? |
|---|---:|---|
| `effna-scope-cleanup-mixed-exit` | 1 | Yes; no blocker recorded |
| `effna-outcome-cause-defect-election` | 3 | No |
| `effna-outcome-cause-ordered-combine` | 3 | No |

For exact Effect Cause parity, the first task consumes behavior owned by the other two. This [known semantic false-ready case](../consistency0.gpt62s.md#1-cleanup-and-terminal-observation--p1-settle-the-parity-gate) is an honest **match** between snapshot and live scheduling. No edge was inserted or inferred; deciding whether a native projection can ship independently remains a separate acceptance decision.

## Scratch negative control

Remove one real cross-cohort edge **only in a temporary copy**: refinement `effna-services-memo-map-sharing` → atlas `effna-scope-drain`. Run from the repository root with live Beads still matching the checkpoint above:

```sh
python -B - <<'PY'
import json, subprocess, sys, tempfile
from pathlib import Path

raw = subprocess.check_output(['git', 'show', '7b2b8738:.beads/issues.jsonl'])
rows = [json.loads(line) for line in raw.splitlines()]
dependent = 'effna-services-memo-map-sharing'
prerequisite = 'effna-scope-drain'
row = next(r for r in rows if r['id'] == dependent)
edge, = [e for e in row['dependencies']
         if e['type'] == 'blocks' and e['depends_on_id'] == prerequisite]
row['dependencies'].remove(edge)
scratch_root = Path.home() / '.cache/opencode/tmp'
scratch_root.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=scratch_root) as scratch:
    copy = Path(scratch) / 'without-edge.jsonl'
    copy.write_text(''.join(json.dumps(r) + '\n' for r in rows))
    check = subprocess.run([
        sys.executable, '-B', 'design/port/atlas/dependencies/scheduled.py',
        '--snapshot', str(copy), '--verify',
    ], text=True, stderr=subprocess.PIPE)
    print(check.stderr, end='')
    assert check.returncode == 1
    assert f'ready task only in snapshot view: {dependent}' in check.stderr
    assert f'{dependent}: blocker only in live Beads: {prerequisite}' in check.stderr
PY
```

The removed edge makes the scratch refinement appear ready, so the verifier must report both the edge and the ready-set discrepancy. The live tracker and committed snapshot are never written.
