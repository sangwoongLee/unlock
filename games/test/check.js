// 규칙 검사: node test/check.js <게임>
const fs=require('fs'),vm=require('vm');const g=process.argv[2],N=+process.argv[3]||3000;let bad=0;const no=m=>{bad++;console.log(g,'문제:',m)};
const src=['kit/draw.js','dist/'+g+'/game.js','kit/core.js','kit/machines.js',...(JSON.parse(fs.readFileSync(__dirname+'/../'+g+'/meta.json')).props?['kit/props.js']:[]),'dist/'+g+'/art.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n')+'\n;({G,CARDS,COMBOS,DOLLS,ART,MACHINES,kind,newState,start,visible,seen,onTable,pull,combine,operate})';
const E=vm.runInNewContext(src,{console}),{G,CARDS:C,COMBOS,ART}=E;const ids=Object.keys(C).map(Number);if(ids.length!==60)no('카드 '+ids.length+'장');
for(const[k,r]of Object.entries(COMBOS)){const[a,b]=k.split('+').map(Number);if(!C[a]||!C[b]||!C[r]){no('결합 '+k);continue}if(a+b!==r)no(k+'≠'+r);if([C[a].type,C[b].type].sort().join()!='blue,red')no(k+' 색')}
for(const n of ids){const c=C[n];for(const l of['links','solve','drop','clear','reveals'].flatMap(k=>c[k]||[]))if(!C[l])no(n+'→'+l);if(!['result','doll','penalty'].includes(c.type)&&c.hints?.length!==2)no(n+' 힌트');
 if(!ART[n]){no('그림 없음 '+n);continue}const s=ART[n](E.newState(0));if(/NaN|undefined|\[object/.test(s))no('그림 이상 '+n);for(const l of c.links||[])if(!s.includes(`data-n="${l}"`))no('배지 없음 '+n+':'+l);
 const M=E.kind(c);if(['machine','code'].includes(c.type)&&!M){no('장치 없음 '+n);continue}
 if(M){const v=M.sol(c);if(v==null||!M.ok(v,c))no('풀이 없음 '+n+' '+c.machine);if(M.all){const k=M.all(c).length;if(k!==1&&!c.many)no(n+' '+c.machine+' 답이 '+k+'개')}if(M.moves){const p=M.moves(c);if(!p)no(n+' 조작 풀이 없음');else console.log(g,n,c.title,c.machine,'최소',p.length,'번',JSON.stringify(p).slice(0,150))}if(c.sayHint!==0&&c.machine=='stroke')console.log(g,n,'한붓',JSON.stringify(v))}}
for(const n of ids)if(C[n].machine=='keys')for(const t of C[n].answer.split(','))if(!C[n].keys.some(k=>k.n===t))no(n+' 건반에 없는 답 '+t);
for(const n of ids)if(C[n].machine=='final')C[n].answer.split(',').forEach((t,i)=>{if(!C[n].selectors[i][1].includes(t))no('마지막 답 '+t)});
for(const k of['poster','ending'])if(!ART[k]||/NaN|undefined/.test(ART[k]()))no(k);
if(G.unique)for(const[t,f]of Object.entries(G.unique)){const r=f();if(r!==1)no('유일하지 않음 '+t+' '+r)}
const got=new Set();let mt=0,sol={};for(let i=0;i<N&&!bad;i++){const st=E.newState(0);E.start(st);let k=0;while(!st.won&&k++<250){const m=[];for(const n of E.visible(st))if(!E.seen(st,n))m.push(['p',n]);for(const q in COMBOS){const[a,b]=q.split('+').map(Number);if(E.onTable(st,a)&&E.onTable(st,b)&&!E.seen(st,COMBOS[q]))m.push(['c',a,b])}
 for(const n of st.table){const c=C[n],M=E.kind(c);if(!M||(G.clues[n]||[]).some(q=>!E.seen(st,q)))continue;if(c.machine=='final'&&!(E.DOLLS.every(d=>E.seen(st,d))&&G.need.every(d=>E.seen(st,d))))continue;m.push(['o',n])}
 const L=m.filter(x=>C[x[1]].machine!='final'),Q=L.length?L:m;if(!Q.length){no('막힘 '+st.table);break}const x=Q[Math.random()*Q.length|0];const r=x[0]=='p'?E.pull(st,x[1]):x[0]=='c'?E.combine(st,x[1],x[2]):E.operate(st,x[1],sol[x[1]]??=E.kind(C[x[1]]).sol(C[x[1]]),1000);if(!r.ok){no('실패 '+x+' '+r.msg);break}
 for(const q in G.clues)if(E.onTable(st,+q))for(const w of G.clues[q])if(E.seen(st,w)&&!E.onTable(st,w))no(w+' 단서가 '+q+' 전에 사라짐');mt=Math.max(mt,st.table.length)}st.seen.forEach(n=>got.add(n))}
const un=ids.filter(n=>!got.has(n));if(un.length&&!bad)no('안 쓰는 카드 '+un);console.log(g,'무작위',N,'판, 테이블 최대',mt,bad?'문제 '+bad:'모두 통과');process.exitCode=bad?1:0;
