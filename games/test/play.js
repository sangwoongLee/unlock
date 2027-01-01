// 화면 자동 진행: node test/play.js <게임> <desk|mob> [주소]
const {chromium}=require('playwright'),fs=require('fs');const [,,g,dev='desk',url]=process.argv;const mob=dev=='mob',S=__dirname+`/../shots/${g}-${dev}-`;fs.mkdirSync(__dirname+'/../shots',{recursive:true});
(async()=>{const b=await chromium.launch();const c=await b.newContext(mob?{viewport:{width:360,height:740},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:860}});const p=await c.newPage();p.setDefaultTimeout(6000);let errs=0,shot=0;
p.on('console',m=>{if(['error','warning'].includes(m.type())){errs++;console.log(g,dev,'CONSOLE',m.text())}});p.on('pageerror',e=>{errs++;console.log(g,dev,'ERR',e.message)});
await p.route(/googleapis|gstatic/,r=>r.fulfill({contentType:'text/css',body:''}));
await p.addInitScript(()=>{window.claude={hot:{snapshot(f){window.__s=f}}}});
if(!url)await p.route('http://t.test/**',r=>r.fulfill({contentType:'text/html; charset=utf-8',body:r.request().url()=='http://t.test/'?fs.readFileSync(__dirname+`/../${g}/index.html`,'utf8'):''}));
await p.goto(url||'http://t.test/');
const act=async s=>{const l=p.locator(s).first();mob?await l.tap():await l.click()},cur=()=>p.evaluate(()=>+(document.querySelector('#card .ch .num')?.textContent||0));
const want=n=>p.waitForFunction(n=>document.querySelector('#card .ch .num')?.textContent==n,String(n)).catch(async()=>{throw Error('want '+n+' got '+(await p.evaluate(()=>document.querySelector('#card').innerText)).slice(0,200))});
const pic=async k=>{await p.waitForTimeout(120);await p.screenshot({path:S+String(++shot).padStart(2,'0')+'-'+k+'.png'});const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)console.log(g,dev,'가로 넘침',k,o)};
const closeAll=async()=>{for(let i=0;i<9&&await p.evaluate(()=>!document.querySelector('#card').hidden);i++){await act('#card [data-a=close]');await p.waitForTimeout(45)}};
const times=async(s,n)=>{for(let i=0;i<n;i++)await act(s)};
const PLAY={code:async c=>{for(const d of c.code)await act(`#card .pad [data-k="${d}"]`);await act('#card .pad .go')},
 keys:async(c)=>{for(const t of c.answer.split(','))await act(`#card .bigkeys [data-i="${c.keys.findIndex(k=>k.n==t)}"]`);await pic('keys');await act('#go')},
 pick:async c=>{await act(`#card [data-i="${c.answer}"]`);await pic('pick');await act('#go')},
 sum:async(c,s)=>{for(const x of s)await act(`#card .tap[data-x="${x}"]`);await pic('sum');await act('#go')},
 rails:async(c,s)=>{for(let i=0;i<s.length;i++)await times(`#card .tap[data-i="${i}"]`,(s[i]-c.rail.rot[i]+4)%4)},
 laser:async(c,s)=>{for(const k in s)if(s[k]!=c.laser.m[k])await act(`#card .tap[data-i="${k}"]`)},
 maze:async c=>{const n=c.maze.n,P=c.maze.path;for(let i=1;i<P.length;i++){const d=P[i]-P[i-1];await act(`[data-d="${d==-n?0:d==1?1:d==n?2:3}"]`)}},
 simon:async c=>{await act('#hear');await p.waitForTimeout(500+c.tune.length*650);for(const k of c.tune)await act(`#card [data-i="${k}"]`)},
 swap:async c=>{const v=[...c.start];for(let i=0;i<9;i++)if(v[i]!=i){const j=v.indexOf(i);await act(`#card [data-i="${i}"]`);await act(`#card [data-i="${j}"]`);[v[i],v[j]]=[v[j],v[i]]}},
 rings:async(c,s,mv)=>{for(const k of mv)await act(`[data-k="${k}"]`)},sort:async(c,s,mv)=>{for(const[x,y]of mv){await act(`#card .tap[data-i="${x}"]`);await act(`#card .tap[data-i="${y}"]`)}},
 frog:async(c,s,mv)=>{for(const i of mv)await act(`#card .tap[data-i="${i}"]`)},slide:async(c,s,mv)=>{for(const d of mv)await act(`[data-d="${d}"]`)},wind:async(c,s,mv)=>{for(const k of mv)await act(`[data-k="${k}"]`)},
 nono:async(c,s)=>{for(let i=0;i<s.length;i++)if(s[i])await act(`#card .tap[data-i="${i}"]`);await pic('nono2');await act('#go')},
 sudoku:async(c,s)=>{for(let i=0;i<16;i++)if(!c.given[i])await times(`#card [data-i="${i}"]`,s[i]);await pic('sudoku2');await act('#go')},
 stroke:async(c,s)=>{for(const i of s)await act(`#card .tap[data-i="${i}"]`)},
 clock:async c=>{await times('[data-h="1"]',c.time[0]%12);await times('[data-q="5"]',c.time[1]/5);await act('#go')},
 pairs:async c=>{for(const k of new Set(c.deck)){for(let i=0;i<c.deck.length;i++)if(c.deck[i]==k)await act(`#card [data-i="${i}"]`)}},
 spot:async c=>{for(const[x,y]of c.diffs){const bb=await p.locator('#card .spot').first().boundingBox();const X=bb.x+x/400*bb.width,Y=bb.y+y/260*bb.height;mob?await p.touchscreen.tap(X,Y):await p.mouse.click(X,Y);await p.waitForTimeout(40)}},
 safe:async c=>{for(const t of c.answer.split(' ')){const[,d,n]=t.match(/(\D+)(\d+)/);await times(`[data-t="${d}"]`,+n)}await act('#go')},
 sliders:async c=>{await p.evaluate(a=>document.querySelectorAll('#card input').forEach((e,i)=>{e.value=a[i];e.oninput()}),c.answer);await act('#go')},
 assign:async(c,s)=>{for(let i=0;i<s.length;i++)await act(`#card [data-i="${i}"][data-k="${s[i]}"]`);await pic('assign2');await act('#go')},
 bags:async(c,s)=>{for(let i=0;i<s.length;i++)if(s[i])await act(`#card .tap[data-i="${i}"]`);await act('#go')},
 paint:async(c,s)=>{for(let i=0;i<s.length;i++)if(c.fixed[i]==null){await act(`[data-c="${s[i]}"]`);await act(`#card .tap[data-i="${i}"]`)}await pic('paint2');await act('#go')},
 needle:async()=>{for(let i=1;i<=3;i++){await p.evaluate(()=>new Promise(r=>{const f=()=>{const n=document.querySelector('#nd');if(!n)return r();if(n.dataset.in=='1'){document.querySelector('#hit').click();return r()}setTimeout(f,5)};f()}))}},
 hanoi:async(c,s,mv)=>PLAY.sort(c,s,mv),
 flow:async(c,s)=>{for(let k=1;k<=c.ends.length;k++){await act(`[data-c="${k}"]`);for(let i=0;i<s.length;i++)if(s[i]==k&&!c.ends.flat().includes(i))await act(`#card .tap[data-i="${i}"]`)}await pic('flow2');await act('#go')},
 tents:async(c,s)=>{for(let i=0;i<s.length;i++)if(s[i])await act(`#card .tap[data-i="${i}"]`);await pic('tents2');await act('#go')},
 mirror:async(c,s)=>{for(let k=1;k<=c.colors.length;k++){await act(`[data-c="${k}"]`);for(let i=0;i<s.length;i++)if(s[i]==k)await act(`#card .tap[data-i="${i}"]`)}await pic('mirror2');await act('#go')},
 hop:async(c,s,mv)=>{for(const d of mv)await act(`[data-d="${d}"]`)},
 seesaw:async(c,s)=>{for(let i=1;i<c.w.length;i++)await act(`[data-q="R"][data-i="${i}"]`);for(const i of s)await act(`[data-o="${i}"]`);await pic('seesaw2');await act('#go')},
 river:async(c,s,mv)=>{for(const i of mv)await act(`#card [data-i="${i}"]`)},slidep:async(c,s,mv)=>{for(const i of mv)await act(`#card [data-i="${i}"]`)},lights:async(c,s,mv)=>{for(const i of mv)await act(`#card [data-i="${i}"]`)},
 honey:async(c)=>{for(const i of c.hid)await act(`#card .tap[data-i="${i}"]`);await pic('honey2');await act('#go')},walk:async(c,s,mv)=>{for(const d of mv)await act(`[data-d="${d}"]`)},flip:async(c,s,mv)=>{for(const k of mv)await act(`#card .tap[data-k="${k}"]`)},
 pour:async(c,s,mv)=>PLAY.sort(c,s,mv),blocks:async(c,s,mv)=>{let f=-1;for(const[i,d]of mv){if(f!=i){await act(`#card .tap[data-i="${i}"]`);f=i}await act(`[data-m="${d}"]`)}},
 magic:async(c,s)=>{for(let i=0;i<9;i++)if(!c.given[i]){await act(`#card [data-x="${s[i]}"]`);await act(`#card [data-i="${i}"]`)}await pic('magic2');await act('#go')},untangle:async(c,s,mv)=>PLAY.sort(c,s,mv),
 final:async c=>{const w=c.answer.split(',');for(let i=0;i<w.length;i++)await times(`[data-s="${i}:1"]`,c.selectors[i][1].indexOf(w[i]));await pic('final');await act('#go')}};
let at='';const t0=Date.now();
try{await p.waitForTimeout(250);await pic('intro');await act('#startbtn');await want(1);await pic('scene1');await closeAll();let pen=0,re=0;
for(let k=0;k<200;k++){const x=await p.evaluate(pen=>{const st=window.__s().st;if(!st||st.won)return null;const on=n=>onTable(st,n),sn=n=>seen(st,n);
  for(const s of st.table)for(const n of CARDS[s].links||[])if(!sn(n))return['p',s,n];
  for(const q in COMBOS){const[a,b]=q.split('+').map(Number),r=COMBOS[q];if(on(a)&&on(b)&&!sn(r)&&CARDS[r].type=='penalty')return['x',a,b,r]}
  for(const q in COMBOS){const[a,b]=q.split('+').map(Number),r=COMBOS[q];if(on(a)&&on(b)&&!sn(r))return['c',a,b,r]}
  const L=st.table.filter(n=>kind(CARDS[n])&&(G.clues[n]||[]).every(sn));const n=L.find(n=>CARDS[n].machine!='final')??L[0];if(n==null)return['?'];const c=CARDS[n],M=kind(c);return['o',n,c.type=='code'?'code':c.machine,JSON.parse(JSON.stringify(c)),M.sol(c),M.moves?M.moves(c):null]},pen);
 if(!x)break;at=JSON.stringify(x).slice(0,60);if(x[0]=='?')throw Error('막힘');
 if(x[0]=='p'){await act(`.tile[data-n="${x[1]}"]`);await want(x[1]);await act(`#card .art [data-n="${x[2]}"]`);await want(x[2]);if((await p.evaluate(n=>CARDS[n].type,x[2]))=='scene')await pic('scene'+x[2])}
 else if(x[0]=='o'){await act(`.tile[data-n="${x[1]}"]`);await want(x[1]);await pic('m'+x[1]);await PLAY[x[2]](x[3],x[4],x[5]);await p.waitForFunction(n=>{const s=window.__s().st;return s.won||!s.table.includes(n)||CARDS[n].type=='x'},x[1]);
   const s=await p.evaluate(()=>CARDS[+document.querySelector('#card .ch .num')?.textContent]?.type);if(s=='scene')await pic('scene')}
 else{const red=await p.evaluate(([a,b])=>CARDS[a].type=='red'?[a,b]:[b,a],[x[1],x[2]]);await act(`.tile[data-n="${red[0]}"]`);await want(red[0]);await act('[data-a=comb]');await act(`[data-p="${red[1]}"]`);await act('#go');await want(x[3]);if((await p.evaluate(n=>CARDS[n].type,x[3]))=='scene')await pic('scene'+x[3])}
 if(await p.evaluate(()=>window.__s().st?.won))break;await closeAll();
 if(k==40){await pic('table');await act('#pausebtn');await act('#homebtn');await act('#resume');re=1}}
 await p.waitForSelector('#end:not([hidden])');await pic('end');const n=await p.evaluate(()=>[window.__s().st.seen.length,document.querySelector('#res').innerText.replace(/\n/g,' ')]);console.log(g,dev,'성공 본 카드',n[0],n[1],'오류',errs,((Date.now()-t0)/1000|0)+'초');if(n[0]<54||errs)process.exitCode=1}
catch(e){console.log(g,dev,'FAIL',at,e.message.slice(0,400));process.exitCode=1;await p.screenshot({path:S+'fail.png'})}
await b.close()})()
