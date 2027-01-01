# @이름을 카드 번호로 바꿔요. 결합 '@a+@b': @c 는 a+b=c가 되도록 번호를 찾아요.
import re,random,sys
def resolve(g):
    src=open(f'{g}/game.js').read(); art=open(f'{g}/art.js').read()
    if not re.search(r'@[A-Za-z]',src): return src,art
    names=re.findall(r"^\s*@([A-Za-z0-9_]+): (?:\{ type|(?:Red|Blu|Gry|Scn|Mch|Cod|Dol|Res|Pnl)\()",src,re.M); assert len(names)==len(set(names)),[n for n in names if names.count(n)>1]
    used=set(re.findall(r'@([A-Za-z0-9_]+)',src+art)); assert used<=set(names),used-set(names)
    combos=re.findall(r"'@([A-Za-z0-9_]+)\+@([A-Za-z0-9_]+)': @([A-Za-z0-9_]+)",src); rnd=random.Random(g); first=names[0]
    for t in range(200000):
        num={first:1}; free=set(range(2,100)); ok=True
        for a,b,c in combos:
            opts=[]
            for x in ([num[a]] if a in num else rnd.sample(sorted(free),min(14,len(free)))):
                for y in ([num[b]] if b in num else rnd.sample(sorted(free),min(14,len(free)))):
                    z=x+y
                    if x!=y and z<100 and (num.get(c)==z if c in num else z in free and z not in(x,y)): opts.append((x,y,z))
            if not opts: ok=False;break
            x,y,z=rnd.choice(opts); num[a],num[b],num[c]=x,y,z; free-={x,y,z}
        if ok: break
    assert ok,'번호 배정 실패 '+g
    rest=sorted(free); rnd.shuffle(rest)
    for n in names:
        if n not in num: num[n]=rest.pop()
    f=lambda s:re.sub(r'@([A-Za-z0-9_]+)',lambda m:str(num[m.group(1)]),s)
    return f(src),f(art)
