"""Run against the static deployment bundle."""
import sys,json
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent/'docs'))
import game

def run(op,host=True,**fields):
    result=json.loads(game.dispatch(json.dumps(dict(op=op,turn=g.turn,**fields)),host))
    assert 'error' not in result,(op,result)
    return result

for level in game.PACKS:
    for mode in game.MODES+['mix','chain']:
        g=game.game=game.Game()
        guest=run('join',False,name='Ada')['key']
        assert run('state')['online']==2
        run('level',level=level)
        v=run('start',mode=mode,total=5)
        if mode=='chain':
            assert v['mine']
            hint=run('hint')['suggestion']
            assert not run('state',False,key=guest)['suggestion']
            assert not run('answer',value=hint)['mine']
            repeated=json.loads(game.dispatch(json.dumps(dict(op='answer',turn=g.turn,key=guest,value=hint)),False))
            assert 'error' in repeated
            assert run('state',False,key=guest)['mine']
            run('finish')
        else:
            for i in range(5):
                if g.kind=='memory':g.end-=7.1
                if g.kind=='clue':
                    assert ('secret' in v)!=('secret' in run('state',False,key=guest))
                if g.kind in ('dictate','listen'):assert v['spoken']
                if g.speaker!=g.owner:run('answer',value=g.answer)
                if not g.speaker or g.speaker==g.owner:run('answer',False,key=guest,value=g.answer)
                assert g.phase=='reveal'
                assert run('state')['points']>=100
                v=run('next')
        assert g.phase=='final'
        run('reset')
        assert run('participate',playing=False)['online']==1
        assert run('participate',playing=True)['online']==2
print('15 modes x 3 levels, guest and owner scores, rounds, hints, repeats and reset passed')
