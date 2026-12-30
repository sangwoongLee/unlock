const E=require('../engine.js'),{CARDS:C,COMBOS}=E;let bad=0;const no=m=>{bad++;console.log('문제:',m)};
const ids=Object.keys(C).map(Number);console.log('카드 수',ids.length,JSON.stringify(ids.reduce((o,n)=>(o[C[n].type]=(o[C[n].type]||0)+1,o),{})));
for(const[k,r]of Object.entries(COMBOS)){const[a,b]=k.split('+').map(Number);if(a+b!==r)no(k+'≠'+r);if([C[a].type,C[b].type].sort().join()!='blue,red')no(k+' 색')}
for(const n of ids){for(const l of[...(C[n].links||[]),...(C[n].solve||[]),...(C[n].drop||[]),...(C[n].clear||[]),...(C[n].reveals||[])])if(!C[l])no(n+'→'+l);if(!['result','doll','penalty'].includes(C[n].type)&&C[n].hints?.length!==2)no(n+' 힌트')}
console.log('초롱',C[40].hints[1]);
const ans={lamps:c=>c.goal,zodiac:c=>c.answer,keys:c=>c.answer,stones:c=>c.answer,stars:()=>[0,1,2,3,4,5,6],jugs:()=>[0,4],clock:()=>E.FINAL};
function moves(st){const m=[];for(const n of E.visible(st))if(!E.seen(st,n))m.push(['p',n]);for(const k in COMBOS){const[a,b]=k.split('+').map(Number);if(E.onTable(st,a)&&E.onTable(st,b)&&!E.seen(st,COMBOS[k]))m.push(['c',a,b])}
 for(const n of st.table){const c=C[n];if(c.type=='code')m.push(['o',n,c.code]);else if(ans[c.machine]){if(c.machine=='clock'&&!(E.DOLLS.every(d=>E.seen(st,d))&&E.seen(st,93)))continue;m.push(['o',n,ans[c.machine](c)])}}return m}
let maxT=0;const need={40:[37],21:[83],46:[52],26:[98,82],68:[10,56],60:[74],20:[86,51],87:[90],8:[7,83,92]};const got=new Set();
for(let i=0;i<20000;i++){const st=E.newState(0);E.start(st);let g=0;while(!st.won&&g++<200){
 // 단서를 본 뒤에만 풀 수 있다고 보고 무작위로 진행
 const m=moves(st).filter(x=>x[0]!='o'||(need[x[1]]||[]).every(k=>E.seen(st,k))),hasClock=m.filter(x=>x[1]!=8);const L=hasClock.length?hasClock:m;if(!L.length){no('막힘 '+st.table);i=1e9;break}
 const x=L[Math.random()*L.length|0];const r=x[0]=='p'?E.pull(st,x[1]):x[0]=='c'?E.combine(st,x[1],x[2]):E.operate(st,x[1],x[2],1000);if(!r.ok){no('실패 '+x+' '+r.msg);i=1e9;break}
 // 단서가 필요한 장치보다 먼저 치워지지 않았는지
 for(const k in need)if(E.onTable(st,+k))for(const q of need[k])if(E.seen(st,q)&&!E.onTable(st,q)){no(q+' 단서가 '+k+' 전에 사라짐');i=1e9}
 maxT=Math.max(maxT,st.table.length)}st.seen.forEach(n=>got.add(n));if(!st.won&&i<1e9){no('미완');break}}
console.log('무작위 진행 20000판, 테이블 최대',maxT,'본 카드',got.size,'못 본',ids.filter(n=>!got.has(n)).join()||'없음');
// 물통 풀이 존재
let q=[[0,0]],s=new Set(['0,0']),ok=0;while(q.length){const v=q.shift();if(v[1]==4)ok=1;for(const a of['fa','fb','ea','eb','ab','ba']){const w=E.jug(v,a);if(!s.has(w+'')){s.add(w+'');q.push(w)}}}if(!ok)no('물통');
let v=[0,0];for(const a of['fb','ba','ea','ba','fb','ba'])v=E.jug(v,a);if(v[1]!=4)no('물통 힌트');
const c=C[20];c.rows.forEach((r,i)=>{if(!r.includes(c.answer[i]))no('돌 '+i)});
console.log(bad?'문제 '+bad:'모두 통과');
