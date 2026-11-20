"""Rebuild the guide and public-surface ledger. Fails on an unassigned core module."""
from atlas import BASE, D, PIN, SRC, U, epics, front, link, owners, re, json, rows, sp, tasks
from collections import Counter, defaultdict
from pathlib import PurePosixPath

def refs(ids):
    ids=sorted(set(ids))
    assert ids
    return ', '.join(f'[{i}](strata/{tasks[i][0][6:]}.md#{i})' for i in ids)

def short(ids): return refs(['effna-'+s for s in ids.split()])

def write(file,title,desc,body):
    (D/file).write_text(front(file,title,desc)+f'# {title}\n\n'+body)

# Heading spans, not titles alone: the three 'More examples' sections are distinct.
guide=(U/'LLMS.md').read_text().splitlines()
mapping={int(n):r.split() for n,r in rows('guide')}
headings=[(n,len(m[1]),m[2]) for n,l in enumerate(guide,1) if (m:=re.match(r'^(#+) (.*)',l))]
g=['Each heading owns the linked examples below it; nested section totals roll up. The root is the guide index.\n', '| Guide heading | Child contracts |','|---|---|']
for n,level,t in headings:
    end=next((i for i,j,_ in headings if i>n and j<=level),len(guide)+1)
    assigned=set(s for i in mapping if n<=i<end for s in mapping[i]); assert assigned,(n,t)
    g.append(f'| {link("LLMS.md",t,"#L"+str(n))} | {short(" ".join(sorted(assigned)))} |')
g+=['','## Linked evidence','', '| Reference at the pin | Child contracts |','|---|---|']
links=0
for n,l in enumerate(guide,1):
    for p in re.findall(r'\]\(([^)]+)\)',l):
        p=p.removeprefix('./').replace('https://github.com/Effect-TS/effect/blob/main/','')
        assert n in mapping,(n,p)
        g.append(f'| {link(p)} | {short(" ".join(mapping[n]))} |');links+=1
write('guide.md','Guide crosswalk','Every heading and outbound worked reference of the pinned LLMS guide.','\n'.join(g)+'\n')

files=set(sp.check_output(['git','ls-files'],text=True,cwd=U).splitlines())
patterns=re.findall(r'^  - (\S+)\s*$',(U/'pnpm-workspace.yaml').read_text().split('\n\n')[0],re.M)
manifests=sorted(p for p in files if p.endswith('/package.json') and any(PurePosixPath(p).parent.match(pat) and len(PurePosixPath(pat).parts)==len(PurePosixPath(p).parent.parts) for pat in patterns))
assert set(manifests)=={p for p in files if p.endswith('/package.json')}

def match(pattern,s):
    return re.fullmatch(re.escape(pattern).replace(r'\*','(.+)'),s)

def exports(pkg,d):
    """Expand against tracked target files. Node subpath stars capture slashes;
    exact keys win, then longest literal prefix and longest pattern."""
    exp=d.get('exports',{}); candidates=set()
    for key,target in exp.items():
        if target is None: continue
        if '*' not in key: candidates.add(key);continue
        for p in files:
            if not p.startswith(pkg+'/'): continue
            m=match(target,'./'+p[len(pkg)+1:]);
            if m: candidates.add(key.replace('*',m[1]))
    out={}
    for c in sorted(candidates):
        key=c if c in exp else max((k for k in exp if '*' in k and match(k,c)),key=lambda k:(k.index('*'),len(k)))
        target=exp[key]
        if target is None: continue
        if '*' in key: target=target.replace('*',match(key,c)[1])
        p=pkg+'/'+target.removeprefix('./'); assert p in files,p
        out[c]=p
    return out

def policy(pkg,name):
    if pkg=='packages/effect': return 'Behavior owners in [effect entry points](#effect).'
    if pkg=='ai-docs': return 'X-docs: worked TypeScript programs are evidence, not a second implementation; see [guide](guide.md).'
    if pkg=='scratchpad': return 'X-scratch: development experiments, no runtime API.'
    if pkg=='scripts': return 'X-build: monorepo maintenance and release automation, no runtime API.'
    if '/platform/' in pkg: return 'X-host: '+name+' binds a specific JS host/ABI. Port the abstract host capabilities (e.g. '+short('host-main host-files host-process')+'); select concrete Zena bindings separately.'
    if '/sql/' in pkg: return 'X-driver: concrete database driver and dialect bindings, not required to reproduce the portable statement/session contracts '+short('sql-compile sql-session sql-migrate')+'.'
    if '/ai/' in pkg: return 'X-provider: provider-specific wire schemas, models and credentials. Portable behavior: '+short('ai-generate ai-tools ai-specialists')+'.'
    if '/atom/' in pkg: return 'X-view: JS frontend lifecycle bindings; portable graph and hydration: '+short('reactive-registry reactive-results')+'.'
    if '/chat/' in pkg: return 'X-messenger: messaging-platform adapter, credentials and webhooks; portable events and replies: '+short('chat-dispatch chat-render')+'.'
    if pkg=='packages/vitest': return 'X-runner: Vitest extension API is JS-specific; scoped/live tests and fixtures: '+short('observe-test-services observe-test-runner')+'.'
    if pkg=='packages/opentelemetry': return 'X-sdk: JS OTel SDK integration; portable span/metric/export semantics: '+short('observe-spans observe-metric observe-export')+'.'
    if name=='@effect/eventlog-server': return 'X-executable: example/deployable JS replication server; server protocol: '+short('eventlog-replicate eventlog-secure')+'.'
    if '/tools/' in pkg: return 'X-tool: development, generation or release utility for the TS workspace. Its CLI, metadata and emitted JS/TS are not portable runtime contracts.'
    raise AssertionError(pkg)

exclusions={'Types':'X-types: TypeScript compiler type operators; Zena signatures must encode individual ticket requirements.', 'HKT':'X-types: TypeScript higher-kinded type encoding, not a runtime service.', 'Unify':'X-types: TypeScript union normalization machinery; target type inference is a separate design question.', 'Version':'X-version: upstream package version getter/override is release metadata; Effna has its own package identity.'}
aliases={'http/MultipartParser/HeadersParser':'http-multipart','http/MultipartParser/Search':'http-multipart','schema/SchemaAOTCompiler/Build':'schema-compile','schema/SchemaCompiler/runtime':'schema-compile','schema/SchemaJITCompiler/enable':'schema-compile'}
packages=[]; sections=[]; tally=Counter(); used=set()
for manifest in manifests:
    pkg=manifest.rsplit('/',1)[0];d=json.loads((U/manifest).read_text());name=d['name']; pol=policy(pkg,name); surface=exports(pkg,d)
    packages.append(f'| {link(manifest,name)} | {d["version"]} | {len(surface)} | {pol} |')
    tally['entry']+=len(surface);tally['bins']+=len(d.get('bin',{}));
    sections.append('\n## '+name+'\n\n'+pol+'\n')
    if pkg!='packages/effect':
        sections.append('All of these manifest-resolved imports inherit that disposition: '+(', '.join('`'+k+'`' for k in surface) or 'none (no exports map)')+'.\n')
        if d.get('bin'): sections.append('CLI: '+', '.join(link(pkg+'/'+v.removeprefix('./'),k) for k,v in d['bin'].items())+'.\n')
        continue
    sections+=['| Import relative to `effect` | Source / stability¹ | Work or exclusion |','|---|---|---|']
    for k,p in surface.items():
        m=p.removeprefix(SRC).removesuffix('.ts'); ids=owners.get(m,[])
        if ids: result=refs(ids);used.update(ids);tally['owned']+=1
        elif m in aliases: result=short(aliases[m]);tally['nested']+=1
        elif m in exclusions: result=exclusions[m];tally['excluded']+=1
        elif p==manifest: result='X-metadata: package identity, no executable behavior.';tally['metadata']+=1
        elif m=='index' or m.endswith('/index'): result='X-barrel: namespace/re-export route; contracts assigned to its member modules in this table.';tally['barrel']+=1
        else: raise AssertionError(f'No disposition for {p}')
        text=(U/p).read_text(); stability='/'.join(sorted(set(re.findall(r'@stability (\w+)',text)))) or 'unmarked'
        sections.append(f'| `{k}` | {link(p,m)} · {stability} | {result} |')
    tally['core']=len(surface)
assert used==tasks.keys(),sorted(tasks.keys()-used)
summary=f'{len(headings)} guide headings (including the title), {links} linked documents, {len(manifests)} member manifests, {tally["entry"]} distinct (package, export subpath) pairs, {tally["bins"]} additional bin declarations. Of the {tally["core"]} `effect` imports: {tally["owned"]+tally["nested"]} implementation-bearing imports assigned, {tally["excluded"]} explicit module exclusions, {tally["barrel"]} namespace barrels and {tally["metadata"]} manifest. {len(epics)} epics, {len(tasks)} children.'
write('coverage.md','Coverage ledger','Workspace packages, exports and named exclusions, expanded against tracked source files.',summary+'\n\n[Guide crosswalk](guide.md) · [Large-module operations](operations.md) · [Atlas and verification](README.md)\n\nSource manifests govern the audit, including private tooling: `.` is the root and `./x` the import `/x`. Package version is read per manifest, not assumed. External package sections list exact keys relative to the named package, including exposed nested files. Bins are separate even where their targets are not importable. Root `package.json` orchestrates the monorepo (X-build); only member manifests count. Workspace patterns with no tracked member add no phantom packages.\n\n¹ Stability labels are distinct `@stability` annotations found in that source file; `unmarked` is not a stability promise. An unstable module still has an owner. Null subpath exclusions are applied before counting.\n\n| Workspace manifest | Version | Imports | Disposition |\n|---|---|---:|---|\n'+'\n'.join(packages)+'\n'+'\n'.join(sections)+'\n')
print(summary)

categories=defaultdict(set); o=['These are the upstream JSDoc categories, grouped by semantic owner. For example `Effect.interruption` has both delivery/masking and child-lifetime work; the category is not a ticket. All public non-barrel modules over 4,200 source lines or with at least 130 exported const/function/class declarations are checked here, plus several smaller interpreter-facing modules. A ticket acceptance case is a falsifier, not an assertion that one test exhausts its family.\n','| Module | Operation categories | Child contracts |','|---|---|---|']
for m,s,ids in rows('operations'):
    cats=set(s.split(',')); assert not cats & categories[m],(m,cats & categories[m]); categories[m].update(cats)
    o.append(f'| {link(SRC+m+".ts",m)} | {s.replace(",",", ")} | {short(ids)} |')
for key,p in exports('packages/effect',json.loads((U/'packages/effect/package.json').read_text())).items():
    if not p.endswith('.ts') or p.endswith('/index.ts'): continue
    text=(U/p).read_text();mod=p[len(SRC):-3]
    if text.count('\n')>4200 or len(re.findall(r'^export (?:const|function|class) ',text,re.M))>=130: assert mod in categories,mod
    if mod in categories:
        actual=set(re.findall(r'^ \* @category (.*)$',text,re.M));assert categories[mod]==actual,(mod,categories[mod]^actual)
write('operations.md','Large-module operation families','Category-level audit of broad modules at the pinned release.','\n'.join(o)+'\n')
