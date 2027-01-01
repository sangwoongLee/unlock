# 카드와 그림을 한 줄에 적은 src.js를 game.js와 art.js로 나눠요: python3 split.py <게임>
# 형식: [머리] %% [그림 도우미] %% [G 필드와 combos] %% @번호이름: 카드(...) ## 그림 %% poster, ending
import sys,re
for g in sys.argv[1:]:
    head,helpers,fields,cards,extra=open(f'{g}/src.js').read().split('\n%%\n')
    C=[l.split(' ## ') for l in cards.strip().split('\n')]; assert all(len(c)==2 for c in C),[c for c in C if len(c)!=2]
    A=[re.match(r'(@\w+):',c[0]).group(1)+': '+c[1].rstrip(',')+',' for c in C]
    open(f'{g}/game.js','w').write(head+'\nconst G = {\n'+fields+'\n  cards: {\n'+'\n'.join('  '+c[0].rstrip(',')+',' for c in C)+'\n  },\n};\n')
    open(f'{g}/art.js','w').write(head.split('\n')[0]+' 그림\n'+helpers+'\nconst ART = {\n'+'\n'.join('  '+a for a in A)+'\n'+extra.strip()+'\n};\n')
