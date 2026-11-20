"""Pinned pass-one catalog. Run from anywhere; --create only creates missing IDs."""
import json
import os
import re
import subprocess as sp
import sys
from collections import defaultdict
from pathlib import Path

D = Path(__file__).resolve().parent
ROOT = D.parents[2]
U = Path(os.environ.get('EFFECT_ROOT', '~/a/Effect-TS/effect')).expanduser()
PIN = '82904fe2d693f175e1cad7e0d755d6538ae8490a'
BASE = 'https://github.com/Effect-TS/effect/blob/' + PIN + '/'
EFFNA_PIN = '9db1d51a7e7be75519a1dbfa5af8950fd2392584'
EFFNA_BASE = 'https://github.com/rektide/effna/blob/' + EFFNA_PIN + '/'
SRC = 'packages/effect/src/'
TEST = 'packages/effect/test/'
SESSION = 'ses_e08bcc178ffedVnH9dAJj9hwEj'
assert sp.check_output(['git', 'rev-parse', 'HEAD'], cwd=U, text=True).strip() == PIN
assert not sp.check_output(['git','diff','HEAD','--name-only'], cwd=U)
# Local cuts describe the pre-workspace snapshot, not today's test paths.
effna_tests = set(sp.check_output(
    ['git', 'ls-tree', '-r', '--name-only', EFFNA_PIN, '--', 'test/'], cwd=ROOT, text=True
).splitlines())

def rows(name):
    return [x.split('|') for x in (D/'contracts'/f'{name}.txt').read_text().splitlines() if x and not x.startswith('#')]

def front(file, title, desc):
    return f'''---
type: ArchitectureInventory
title: {json.dumps(title)}
description: {json.dumps(desc)}
resource: /design/port/atlas/{file}
status: draft
generated: {{ by: "model:openai/gpt-6.2-astra", at: 2026-11-20 }}
sources:
  - {{ resource: "opencode://{SESSION}", title: Pinned source audit and Beads decomposition }}
  - {{ resource: "{BASE}LLMS.md", title: Upstream guide at the audited revision }}
---

'''

def link(p, label=None, anchor=''):
    assert (U/p).is_file(), p
    return f'[{label or p}]({BASE}{p}{anchor})'

def linespec(p, needle):
    needle = needle.replace(r'\x20',' ')
    lines = (U/p).read_text().splitlines()
    assert any(needle in s for s in lines),(p,needle)
    return '#L' + str(next(n for n,s in enumerate(lines,1) if needle in s))

def oracle(ref):
    if ref.startswith(('LLMS:', 'DOC:')):
        kind, s = ref.split(':',1)
        p = 'LLMS.md' if kind=='LLMS' else 'packages/effect/SCHEMA.md'
        line = linespec(p,s)
        result = link(p,s,line)
        raw = (U/p).read_text().splitlines()[int(line[2:])-1]
        ex = re.search(r'\]\(\./(ai-docs/[^)]+)',raw)
        return result + (' · ' + link(ex[1],'worked example') if ex else '')
    name, _, needle = ref.partition('#')
    p = TEST + name + '.test.ts'
    return link(p,name + '.test.ts' + (' — '+needle if needle else ''),linespec(p,needle) if needle else '')

def cmds(*args):
    return sp.check_output(['bd',*args],cwd=ROOT,text=True)

epics, tasks, owners = {}, {}, defaultdict(list)
local = {i:(tests.split(),desc) for i,tests,desc in rows('local')}
for group in ('core','flow','protocols','detail'):
    for row in rows(group):
        if row[0].startswith('+'):
            epic='effna-'+row[0][1:]
            assert epic in epics
            continue
        if row[0].startswith('@'):
            key, title, desc, q = row
            epic = 'effna-' + key[1:]
            assert epic not in epics
            epics[epic] = (title,desc,q)
            continue
        key, modules, title, accept, ref = row
        id = epic+'-'+key
        assert id not in tasks and title not in [t[1] for t in tasks.values()] and accept
        family=[]
        for mod in modules.split():
            name,_,line=mod.partition('#')
            p=SRC+name+'.ts'
            family.append(link(p,name,linespec(p,line) if line else ''))
            if id not in owners[name]: owners[name].append(id)
        cut = local.get(id.removeprefix('effna-'))
        if cut:
            paths = [f'test/{test}_test.zena' for test in cut[0]]
            assert all(path in effna_tests for path in paths), paths
            status = 'Partial/adapted. '+cut[1]+' Evidence: '+', '.join(f'[{path}]({EFFNA_BASE}{path})' for path in paths)+'.'
        else:
            status='Absent as a public Effna capability at 9db1d51a (package manifest and src/ audit).'
        desc = f'{title}.\n\n4.1.4 operation boundary: ' + ', '.join(family) + '.\n\nUpstream witness: ' + oracle(ref) + '.\n\nEffna: ' + status + '\n\nZena boundary question: '+epics[epic][2]
        tasks[id]=(epic,title,desc,accept)
assert {'effna-'+k for k in local} <= tasks.keys()

def render():
    for epic,(title,desc,q) in epics.items():
        filename = 'strata/'+epic[6:]+'.md'
        page = front(filename,title,desc) + f'# {title}\n\n`{epic}` · [Atlas](../README.md)\n\n{desc}\n\n**Open Zena question:** {q}\n'
        for id,(parent,t,d,a) in tasks.items():
            if parent!=epic: continue
            body=d.split('\n\n',1)[1].rsplit('\n\n',1)[0]
            page+=f'\n## {id}\n\n**{t}.**\n\n{body}\n\n**Acceptance:** {a}\n'
        dest=D/filename
        dest.parent.mkdir(exist_ok=True)
        dest.write_text(page)

def expected():
    for id,(t,d,q) in epics.items(): yield id,'epic',t,d+'\n\nOpen Zena question: '+q,'',None
    for id,(ep,t,d,a) in tasks.items(): yield id,'task',t,d,a,ep

def create():
    assert cmds('config','get','issue_prefix').strip()=='effna'
    existing={x['id'] for x in json.loads(cmds('list','--all','--limit','0','--json'))}
    for id,kind,t,d,a,ep in expected():
        if id in existing: continue
        args=['create','--id',id,'--type',kind,'--title',t,'--description',d,'--labels','effect-atlas','--silent']
        if ep: args+=['--acceptance',a,'--deps','parent-child:'+ep]
        assert cmds(*args).strip()==id, id

def verify_inventory(export):
    live={v['id']:v for v in map(json.loads,export.splitlines())}
    assert {i for i,v in live.items() if 'effect-atlas' in v.get('labels',[])} == set(epics)|set(tasks)
    for id,kind,t,d,a,ep in expected():
        v=live[id]
        assert (v['title'],v['issue_type'],v['description'],v.get('acceptance_criteria',''))==(t,kind,d,a),id
        assert [(e['type'],e['depends_on_id']) for e in v.get('dependencies',[])]==([('parent-child',ep)] if ep else []),id
    print(f'Pass-one inventory matches: {len(epics)} epics, {len(tasks)} children, one parent each and no other edges.')

def verify():
    if (D/'dependencies/decisions.json').exists():
        sp.run([sys.executable,'-B',str(D/'dependencies/graph.py'),'--verify'],check=True)
    else:
        verify_inventory(cmds('export'))

if __name__=='__main__':
    if '--render' in sys.argv: render()
    if '--create' in sys.argv: create()
    if '--verify' in sys.argv: verify()
    if '--verify-pass-one' in sys.argv:
        verify_inventory(sp.check_output(['git','show','d9ff6860:.beads/issues.jsonl'],cwd=ROOT,text=True))
