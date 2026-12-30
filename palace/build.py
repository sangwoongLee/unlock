p=open('page.html').read()
for k,f in(('ENGINE','engine.js'),('ART','art.js'),('UI','ui.js')):
    s=open(f).read()
    p=p.replace('/*%s*/'%k,s.strip())
open('index.html','w').write(p);print(len(p.encode()))
