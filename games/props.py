# 앞서 만든 게임의 그림을 새 게임에서도 쓸 수 있게 모아요: python3 props.py
import re
W={'park':'horse bear rabbit cat robot candy mallet coin winder giraffe organ cake awning bulbs wheelA',
'santa':'heart tree cookie elf deer gift catA snowmanA stoveA kettleA shovelA caneA needlesA yarnA cocoaA sock',
'attic':'flower dancerA dogA house sew biscuitA',
'aqua':'weed fish whale crab pengu conch otter turtle gullA shellArt',
'balloon':'bal feather cloud barnA gooseA hornA cornA appleA kidA treeA bikeA pumpWell kiteArt',
'forest':'ff pine oak fox owlA frogA hog rabbitA squirrel badger raccoonA snailA turtleA birdA lily tentA fireA noteUp berryA'}
out=['// 여러 게임이 함께 쓰는 그림 모음 (props.py가 만들어요)']
for g,n in W.items():
    s=open(f'dist/{g}/art.js').read(); s=s[:s.index('const ART = {')]
    if g=='park': s=re.sub(r'(?m)^const (mapInner|mazeSvg|PHOTO|dartBoard|toy).*\n','',s)
    out.append('const { %s } = (() => {\n%s\nreturn { %s };\n})();'%(', '.join(n.split()),s,', '.join(n.split())))
out.append(open('kit/things.js').read())
open('kit/props.js','w').write('\n'.join(out)); print(len('\n'.join(out)))
