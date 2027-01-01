import json,sys
# 게임 정보: 이름, 글꼴, 설명, 색, 이야기, 모으는 것, 끝 제목
def meta(g,title,font,about,colors,story,doll,end):
    k=['bg','deep','line','ink','mute','gold','goldink','teal','paper','pink','pmute','pline']
    json.dump({'title':title,'font':font,'fontname':font.split(':')[0].replace('+',' '),'about':about+' 카드 60장, 제한 시간 90분이에요. 번호 카드를 펼치고 빨강과 파랑 카드를 결합해요. 언락류 협력 퍼즐 보드게임을 폰이나 컴퓨터 한 대로 즐기는 한국어 웹 게임이에요.','vars':';'.join(f'--{a}:{b}' for a,b in zip(k,colors.split())),'story':story,'dollhow':f'<b>{doll}</b> 셋을 모두 찾으면 마지막 장소가 열려요.','credit':'장소와 인물, 퍼즐은 모두 지어낸 거예요.','endtitle':end,'props':1},open(g+'/meta.json','w'),ensure_ascii=False,indent=0)
exec(open('metas.py').read())
