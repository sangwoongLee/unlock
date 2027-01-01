import json,sys,os,re
from resolve import resolve
def build(g):
    m=json.load(open(f'{g}/meta.json')); p=open('kit/page.html').read(); game,art=resolve(g); os.makedirs(f'dist/{g}',exist_ok=True)
    open(f'dist/{g}/game.js','w').write(game); open(f'dist/{g}/art.js','w').write(art)
    js=["'use strict';\n"+open('kit/draw.js').read()+'\n'+game+'\n'+open('kit/core.js').read()]+[ "'use strict';\n"+x for x in (open('kit/machines.js').read(),(open('kit/props.js').read()+'\n' if m.pop('props',0) else '')+art,open('kit/app.js').read())]
    m['js']='\n</script>\n<script>\n'.join(js)
    for k,v in m.items(): p=p.replace('{{%s}}'%k,v)
    assert '{{' not in p.replace('{{','{{',0) or not re.search(r'\{\{\w+\}\}',p), re.findall(r'\{\{\w+\}\}',p)
    os.makedirs(f'dist/{g}',exist_ok=True); open(f'{g}/index.html','w').write(p); print(g,len(p.encode()))
for g in sys.argv[1:]: build(g)
