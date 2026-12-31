// 게임 고르기 페이지(index.html)를 만들어요: python3 build.py ... 다음에 node list.js
const fs=require('fs'),vm=require('vm');const L=[['park','#12235a'],['santa','#1f4a3a'],['attic','#7a3b2e'],['aqua','#0f5f73'],['balloon','#c9512f'],['forest','#3f4d1f']];
const items=L.map(([g,bg])=>{const m=JSON.parse(fs.readFileSync(g+'/meta.json','utf8'));const src=['kit/draw.js','dist/'+g+'/game.js','kit/core.js','kit/machines.js','dist/'+g+'/art.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n')+';ART.poster()';
 const p=vm.runInNewContext(src,{}).replace(/id="(\w+)"/g,`id="${g}-$1"`).replace(/url\(#(\w+)\)/g,`url(#${g}-$1)`);return `<a href="${g}/" style="background:${bg}">${p}<h2>${m.title}</h2><p>${m.story}</p></a>`}).join('\n');
fs.writeFileSync('index.html',`<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>따뜻한 카드 방탈출 모음</title>
<link href="https://fonts.googleapis.com/css2?family=Jua&family=Noto+Sans+KR:wght@400;700&display=swap" rel="stylesheet">
<style>*{box-sizing:border-box}body{margin:0;background:#fff4dc;color:#3a2a22;font:16px/1.6 'Noto Sans KR',system-ui,sans-serif;word-break:keep-all}main{max-width:1120px;margin:0 auto;padding:36px 16px 60px}h1,h2{font-family:Jua,'Noto Sans KR',sans-serif;font-weight:400;line-height:1.15;margin:0}h1{font-size:clamp(34px,8vw,52px)}main>p{margin:8px 0 26px}.g{display:grid;gap:18px;grid-template-columns:repeat(auto-fill,minmax(min(320px,100%),1fr))}.g a{color:#fff;text-decoration:none;border-radius:10px;overflow:hidden;padding-bottom:18px}.g a:focus-visible{outline:4px solid #d8392f;outline-offset:3px}.g svg{display:block;width:100%}.g h2{font-size:27px;padding:16px 18px 6px}.g p{margin:0;padding:0 18px;font-size:15px}.more a{color:#a8321f;font-weight:700}</style></head>
<body><main><h1>따뜻한 카드 방탈출</h1><p>한 게임에 카드 60장, 제한 시간 90분이에요. 혼자 해도 좋고 여럿이 함께 해도 좋아요.</p><div class="g">
${items}
</div><p class="more" style="margin-top:28px">다른 이야기: <a href="../palace/">멈춘 밤의 궁궐</a> · <a href="../">폭풍의 언덕, 두근두근 고백 작전</a></p></main></body></html>`);
