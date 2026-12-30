t=open('template.html').read()
for k,f in [('ENGINE','engine.js'),('SCN_STORM','scn_storm.js'),('SCN_LOVE','scn_love.js'),('ART','art.js'),('ART_LOVE','art_love.js'),('APP','app.js')]:
    t=t.replace('/*%s*/'%k, open(f).read())
open('index.html','w').write(t)
print(len(t))
