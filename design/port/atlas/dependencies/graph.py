"""Reconcile the upstream implementation receipts with the child-ticket DAG."""
import argparse
from collections import defaultdict
from functools import cache
from graphlib import TopologicalSorter
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import atlas

def read_json(path):
    def unique(pairs):
        result = dict(pairs)
        assert len(result) == len(pairs), f'Duplicate key in {path}'
        return result
    return json.loads(path.read_text(), object_pairs_hook=unique)

@cache
def line_count(path):
    assert re.fullmatch(r'(packages|ai-docs)/[\w./@-]+',path) and '..' not in Path(path).parts,path
    return len((atlas.U/path).read_text().splitlines())

def verify_reference(s):
    m = re.fullmatch(r'([^#]+)#L(\d+)(?:-L(\d+))?',s)
    assert m, s
    path,a,b = m.groups()
    assert 1 <= int(a) <= int(b or a) <= line_count(path),s

def receipts():
    result = {}
    for epic in atlas.epics:
        data = read_json(HERE/'reviews'/f'{epic[6:]}.gpt61t.json')
        assert set(data) == {i for i,t in atlas.tasks.items() if t[0]==epic},epic
        for i,r in data.items():
            assert set(r)=={'trace','evidence','requires','boundary'} and all(r[k].strip() for k in ('trace','boundary')),i
            assert any('/src/' in s for s in r['evidence']),i
            for s in r['evidence']: verify_reference(s)
            assert i not in r['requires'] and set(r['requires']) <= atlas.tasks.keys() and all(v.strip() for v in r['requires'].values()),i
        result.update(data)
    return result

def waves(adj):
    topo=TopologicalSorter(adj); topo.prepare(); result=[]
    while topo.is_active():
        ready=sorted(topo.get_ready()); result.append(ready); topo.done(*ready)
    return result

def reduce_edges(adj):
    """Keep a direct edge iff another immediate prerequisite doesn't already imply it."""
    closure={}; direct={}
    for wave in waves(adj):
        for i in wave:
            indirect=set().union(*(closure[p] for p in adj[i]))
            closure[i]=indirect|set(adj[i]); direct[i]=set(adj[i])-indirect
    assert waves(direct)==waves(adj)
    return direct

def reconcile(data):
    decisions = read_json(HERE/'decisions.json')
    adj={i:dict(r['requires']) for i,r in data.items()}; demoted=defaultdict(dict)
    for i,changes in decisions.items():
        assert i in data and changes.keys() <= {'omit','add','clarification'},i
        for p,because in changes.get('omit',{}).items():
            assert p in adj[i] and because.strip(),(i,p)
            del adj[i][p]; demoted[i][p]=because
        for p,because in changes.get('add',{}).items():
            assert p in data and p!=i and p not in adj[i] and because.strip(),(i,p)
            adj[i][p]=because
    return adj,demoted,decisions

def make_notes(data,adj,direct,demoted,decisions):
    notes={}
    for i,r in data.items():
        out=['**Upstream implementation — Effect 4.1.4 (`82904fe2`)**',r['trace'], 'Evidence: '+', '.join(f'[{s}]({atlas.BASE}{s})' for s in r['evidence']), '**Port boundary.** '+r['boundary']]
        if clarify:=decisions.get(i,{}).get('clarification'): out+=['**Lead clarification.** '+clarify]
        out+=['**Direct prerequisites (dependent → prerequisite):**']
        out+=[f'- `{p}`: {adj[i][p]}' for p in sorted(direct[i])] or ['No whole-ticket prerequisite. See the implementation and port boundary above.']
        for p in sorted(set(adj[i])-direct[i]): out.append(f'Also needed via an existing prerequisite path: `{p}` — {adj[i][p]}')
        for p,why in demoted[i].items(): out.append(f'Reviewed, not a blocker: `{p}` — {why}')
        notes[i]='\n\n'.join(out)
    return notes

def live_issues():
    # bd may print status text to stdout. Read the explicit JSONL destination.
    cache_dir=Path.home()/'.cache/opencode/tmp'; cache_dir.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryDirectory(dir=cache_dir) as work:
        dest=Path(work)/'live.jsonl'; atlas.cmds('export','-o',str(dest))
        with dest.open() as lines: return {r['id']:r for r in map(json.loads,lines)}

def validate(live,direct,notes,publish=False):
    ids=set(atlas.epics)|set(atlas.tasks)
    assert {i for i,v in live.items() if 'effect-atlas' in v.get('labels',[])} == ids
    to_add=[]; to_note=[]
    for i,k,t,d,a,ep in atlas.expected():
        v=live[i]; assert (v['issue_type'],v['title'],v['description'],v.get('acceptance_criteria',''))==(k,t,d,a),i
        relations=v.get('dependencies',[])
        par=[e['depends_on_id'] for e in relations if e['type']=='parent-child']
        assert par==([ep] if ep else []), i
        got={e['depends_on_id'] for e in relations if e['type']=='blocks' and e['depends_on_id'] in ids}
        want=direct.get(i,set()); assert got<=want,(i,got-want)
        to_add.extend({'from':i,'to':p,'type':'blocks'} for p in sorted(want-got))
        if ep:
            existing=v.get('notes',''); count=existing.count('**Upstream implementation — Effect 4.1.4')
            if notes[i] in existing:
                assert count==1,f'Duplicate implementation notes on {i}'
            else:
                assert count==0,f'Prior findings differ for {i}; review before changing'
                to_note.append(i)
    if not publish:
        assert not to_add and not to_note,(to_add,to_note)
        return
    for i in to_note: atlas.cmds('update',i,'--append-notes',notes[i])
    if to_add:
        subprocess.run(['bd','dep','add','--file','-'],cwd=atlas.ROOT,input=''.join(json.dumps(e)+'\n' for e in to_add),text=True,check=True)

def render(direct,notes):
    def ticket(i): return f'[{i}](internals.md#{i})'
    levels=waves(direct)
    lines=[atlas.front('dependencies/waves.md','Build waves from reviewed prerequisites','Minimum topological layers of the ticket graph.'),'# Build waves\n',f'{len(notes)} behavior tickets, {sum(map(len,direct.values()))} direct blockers, {len(levels)} layers. Read each row as **ticket → direct prerequisite(s)**. Each wave is the earliest layer allowed by the graph. Open design questions and host/provider availability still apply. For the reason, pinned source, and relationships that do not impose an order, use `bd show <ticket>` or the [epic reviews](reviews/).']
    for n,level in enumerate(levels,1):
        lines += [f'\n## Wave {n} ({len(level)} tickets)\n','| Ticket | Direct prerequisites |','|---|---|']
        for i in level: lines.append(f'| {ticket(i)} | '+(', '.join(ticket(p) for p in sorted(direct[i])) or '—')+' |')
    (HERE/'waves.md').write_text('\n'.join(lines)+'\n')
    lines=[atlas.front('dependencies/internals.md','Upstream implementation notes by ticket','Pinned paths and port boundaries, as published to Beads.'),'# Implementation notes by ticket\n','These are the notes on the live Beads children. Follow the contract link for the original acceptance case and existing Effna evidence. [Review method](README.md) · [Prerequisite graph](waves.md)']
    for ep,(title,*_) in atlas.epics.items():
        lines += [f'\n## {title}\n']
        for i,(parent,t,*_) in atlas.tasks.items():
            if ep==parent:
                lines += [f'### {i}\n',f'[{t}](../strata/{ep[6:]}.md#{i})\n',notes[i]+'\n']
    (HERE/'internals.md').write_text('\n'.join(lines))

def main():
    p=argparse.ArgumentParser(description=__doc__)
    for k in ('verify','publish','render'): p.add_argument('--'+k,action='store_true')
    args=p.parse_args(); data=receipts(); adj,demoted,decisions=reconcile(data); direct=reduce_edges(adj)
    notes=make_notes(data,adj,direct,demoted,decisions)
    if args.render: render(direct,notes)
    if args.publish: validate(live_issues(),direct,notes,publish=True)
    if args.verify or args.publish: validate(live_issues(),direct,notes)
    print(f'{len(data)} source-backed notes; {sum(map(len,direct.values()))} direct blockers; wave sizes: {list(map(len,waves(direct)))}')

if __name__=='__main__': main()
