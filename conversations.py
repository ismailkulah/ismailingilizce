from pathlib import Path
import json,re
scenes=[]
def expand(line):
    m=re.fullmatch(r'([^\[]*)\[([^/]+)/([^\]]+)\](.*)',line)
    if not m:
        raise ValueError(line)
    before,a,b,after=m.groups()
    return [before,a,b,after]

for block in Path('scenes.txt').read_text().strip().split('\n\n'):
    head,*lines=block.splitlines()
    band,group,icon,title,role=head.split('|')
    assert len(lines)==5
    steps=[]
    for line in lines:
        ask,tr,en,meaning=line.split('|')
        steps.append(dict(ask=ask,tr=tr,en=expand(en),meaning=expand(meaning)))
    scenes.append(dict(band=band,group=group,icon=icon,title=title,role=role,steps=steps))
tips=Path('tips.txt').read_text().splitlines()
assert len(tips)==len(scenes)
for scene,line in zip(scenes,tips):
    scene['pattern'],scene['tip']=line.split('|')
Path('scenes.js').write_text('const scenes = '+json.dumps(scenes,ensure_ascii=False)+';\n')
