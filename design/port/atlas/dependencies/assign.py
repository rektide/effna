"""Return one epic at a time to each commissioned reviewer. Prior receipts must cover all children."""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
import atlas

LANES = {
    'A': 'fiber scope program outcome services time persistence',
    'B': 'values collections wire crypto cli graphql',
    'C': 'flow coord stm host reactive rpc cluster workflow',
    'D': 'schema observe ai http api sql eventlog chat',
}

if __name__ == '__main__':
    assert sorted('effna-'+e for lane in LANES.values() for e in lane.split()) == sorted(atlas.epics)
    for e in LANES[sys.argv[1]].split():
        ids = {i for i,(p,*_) in atlas.tasks.items() if p == 'effna-'+e}
        receipt = HERE/'reviews'/f'{e}.gpt61t.json'
        if receipt.exists():
            assert set(json.loads(receipt.read_text())) == ids, f'Finish {e} before advancing'
            continue
        print(f'Review only effna-{e}. Read strata/{e}.md; write {receipt}.')
        print('\n'.join(sorted(ids)))
        break
    else:
        print('DONE')
