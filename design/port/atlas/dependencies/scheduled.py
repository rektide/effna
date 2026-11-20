"""Project the two scheduled-work cohorts from a committed Beads snapshot."""

import argparse
from collections import Counter
from dataclasses import dataclass
from graphlib import CycleError, TopologicalSorter
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile


ROOT = Path(__file__).resolve().parents[4]
SNAPSHOT = '.beads/issues.jsonl'
COHORTS = ('effect-atlas', 'core-refinement')
LABELS = set(COHORTS)
STATUSES = {'open', 'in_progress', 'blocked', 'deferred', 'hooked', 'closed', 'pinned'}
INACTIVE = {'closed', 'pinned'}


@dataclass(frozen=True)
class Item:
    cohort: str
    kind: str
    status: str
    pinned: bool
    parents: frozenset[str]
    blocks: frozenset[str]


def index(rows):
    result = {}
    for row in rows:
        i = row['id']
        if i in result:
            raise ValueError(f'duplicate ID: {i}')
        result[i] = row
    return result


def cohorts(row):
    return LABELS.intersection(row.get('labels', []))


def project(raw):
    items = {}
    for i, row in index(map(json.loads, raw.splitlines())).items():
        labels = cohorts(row)
        if not labels:
            continue
        kind, status = row['issue_type'], row['status']
        if len(labels) != 1 or kind not in {'task', 'epic'} or status not in STATUSES:
            raise ValueError(f'{i}: unsupported cohort/type/status: {sorted(labels)}, {kind}, {status}')
        if row.get('ephemeral') or row.get('defer_until'):
            raise ValueError(f'{i}: ephemeral or time-deferred scheduling is outside this projection')
        deps = set()
        for e in row.get('dependencies', []):
            dep = e['type'], e['depends_on_id']
            if e['issue_id'] != i or dep[0] not in {'blocks', 'parent-child'} or dep in deps:
                raise ValueError(f'{i}: unsupported, misowned or duplicate dependency: {dep}')
            deps.add(dep)
        items[i] = Item(
            labels.pop(), kind, status, bool(row.get('pinned', False)),
            frozenset(p for t, p in deps if t == 'parent-child'),
            frozenset(p for t, p in deps if t == 'blocks'),
        )
    return items


def calculate(items):
    epics = {i for i, r in items.items() if r.kind == 'epic'}
    tasks = {i: r for i, r in items.items() if r.kind == 'task'}
    if {r.cohort for r in tasks.values()} != LABELS:
        raise ValueError('snapshot does not contain tasks from both scheduling cohorts')
    for i in sorted(epics):
        if items[i].cohort != COHORTS[0] or items[i].parents or items[i].blocks:
            raise ValueError(f'{i}: expected a top-level atlas epic with no scheduling edges')
    for i, r in sorted(tasks.items()):
        if len(r.parents) != 1 or not r.parents <= epics:
            raise ValueError(f'{i}: expected one atlas epic parent, got {sorted(r.parents)}')
        if outside := r.blocks - tasks.keys():
            raise ValueError(f'{i}: blockers outside the two task cohorts: {sorted(outside)}')

    # Topological layers ignore status and are not today's ready set.
    topo = TopologicalSorter({i: r.blocks for i, r in tasks.items()})
    topo.prepare()
    layers = {}
    wave = 1
    while topo.is_active():
        batch = topo.get_ready()
        layers.update(dict.fromkeys(batch, wave))
        topo.done(*batch)
        wave += 1
    ready = {
        i for i, r in tasks.items()
        if r.status == 'open' and not r.pinned and all(items[p].status in INACTIVE for p in r.blocks)
    }
    return tasks, layers, ready


def run(*args):
    return subprocess.check_output(args, cwd=ROOT)


def live_ready():
    scratch = Path.home() / '.cache/opencode/tmp'
    scratch.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=scratch) as directory:
        dest = Path(directory) / 'live.jsonl'

        def export():
            run('bd', '--readonly', 'export', '-o', str(dest))
            return project(dest.read_bytes())

        before = export()
        # Filter by label here: the tested bd build can ignore --label-any.
        rows = json.loads(run('bd', '--readonly', 'ready', '--type', 'task', '--limit', '0', '--json'))
        if not isinstance(rows, list):
            raise ValueError('expected a JSON array from bd ready')
        ready = {i for i, row in index(rows).items() if i in before or cohorts(row)}
        after = export()
    if before != after:
        raise ValueError('live scheduling records changed during ready query; rerun the check')
    return before, ready


def describe(ids):
    return ', '.join(sorted(ids)) or '—'


def differences(snapshot, expected_ready, live, actual_ready):
    for label, left, right in (
        ('scheduled item', snapshot.keys(), live.keys()), ('ready task', expected_ready, actual_ready),
    ):
        if left - right:
            yield f'{label} only in snapshot view: {describe(left - right)}'
        if right - left:
            yield f'{label} only in live Beads: {describe(right - left)}'
    for i in sorted(snapshot.keys() & live.keys()):
        a, b = snapshot[i], live[i]
        for field in ('cohort', 'kind', 'status', 'pinned', 'parents'):
            x, y = getattr(a, field), getattr(b, field)
            if x != y:
                fmt = describe if field == 'parents' else str
                yield f'{i}: {field} differs (snapshot: {fmt(x)}; live: {fmt(y)})'
        if a.blocks - b.blocks:
            yield f'{i}: blocker only in snapshot: {describe(a.blocks - b.blocks)}'
        if b.blocks - a.blocks:
            yield f'{i}: blocker only in live Beads: {describe(b.blocks - a.blocks)}'


def render(tasks, layers, ready, selected):
    print('| Layer | Task | Cohort | Status | Mechanically ready | Direct prerequisites |')
    print('|---:|---|---|---|---|---|')
    for i in sorted(selected, key=lambda i: (layers[i], i)):
        r = tasks[i]
        print(f'| {layers[i]} | `{i}` | {r.cohort} | {r.status} | '
              f'{"yes" if i in ready else "no"} | {describe(r.blocks)} |')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    source = p.add_mutually_exclusive_group()
    source.add_argument('--revision', help=f'read {SNAPSHOT} at this Git revision (default HEAD)')
    source.add_argument('--snapshot', type=Path, help='read a scratch JSONL instead of a committed snapshot')
    p.add_argument('--verify', action='store_true', help='compare with read-only live Beads (summary only by default)')
    p.add_argument('--show', nargs='+', metavar='ID', help='show rows for these tasks instead of the default view')
    args = p.parse_args()
    try:
        if args.snapshot:
            raw = args.snapshot.read_bytes()
            origin = f'scratch {args.snapshot} (sha256 {hashlib.sha256(raw).hexdigest()})'
        else:
            commit = run('git', 'rev-parse', '--verify', '--end-of-options', f'{args.revision or "HEAD"}^{{commit}}').decode().strip()
            ref = f'{commit}:{SNAPSHOT}'
            raw = run('git', 'cat-file', 'blob', ref)
            origin = f'{ref} (blob {run("git", "rev-parse", ref).decode().strip()})'
        snapshot = project(raw)
        tasks, layers, ready = calculate(snapshot)
        if args.show and (unknown := set(args.show) - tasks.keys()):
            raise ValueError(f'unknown scheduled task: {describe(unknown)}')
        print(f'Scheduled-work snapshot: {origin}')
        print(f'{len(tasks)} tasks, {sum(len(r.blocks) for r in tasks.values())} recorded blockers; '
              f'topological layers: {[n for _, n in sorted(Counter(layers.values()).items())]}.')
        print('Mechanically ready: ' + ', '.join(
            f'{sum(i in ready for i, r in tasks.items() if r.cohort == c)}/'
            f'{sum(r.cohort == c for r in tasks.values())} {c}' for c in COHORTS
        ) + '. This does not establish semantic readiness.', flush=True)
        if args.verify:
            live, actual = live_ready()
            if errors := list(differences(snapshot, ready, live, actual)):
                for error in errors:
                    print(f'Drift: {error}', file=sys.stderr)
                return 1
            print(f'Live Beads matches: exact scheduled items, statuses, parent and blocker sets, and all {len(ready)} ready IDs.')
        if args.show or not args.verify:
            render(tasks, layers, ready, args.show or tasks)
        return 0
    except (CycleError, ValueError, KeyError, TypeError, OSError, subprocess.CalledProcessError) as error:
        print(f'Scheduled-work check could not complete: {error}', file=sys.stderr)
        return 2


if __name__ == '__main__':
    sys.exit(main())
