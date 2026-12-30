import sys
t=open('template.html').read()
for k,f in [('ENGINE','engine.js'),('ART','art.js'),('APP','app.js')]:
    t=t.replace('/*%s*/'%k, open(f).read())
open('index.html','w').write(t)
print(len(t))
