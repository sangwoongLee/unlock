const {chromium}=require('playwright'),fs=require('fs');const [,,name,mode='']=process.argv;const mob=name=='mob',S=__dirname+'/../../shots/palace-'+name+'-';
(async()=>{const b=await chromium.launch();const c=await b.newContext(mob?{viewport:{width:360,height:740},hasTouch:true,isMobile:true}:{viewport:{width:1280,height:860}});const p=await c.newPage();p.setDefaultTimeout(5000);
let errs=0;const log=(...a)=>console.log(name,mode,...a);p.on('console',m=>{if(['error','warning'].includes(m.type())){errs++;log('CONSOLE',m.text())}});p.on('pageerror',e=>{errs++;log('ERR',e.message)});
await p.route('**/*',r=>{const u=r.request().url();if(/googleapis|gstatic/.test(u))return r.fulfill({contentType:'text/css',body:''});if(u=='http://t.test/')return r.fulfill({contentType:'text/html',body:'<body style="margin:0"><iframe src="/g" sandbox="allow-scripts" style="border:0;width:100%;height:100vh;display:block"></iframe>'});
 if(u=='http://t.test/g'){let h=fs.readFileSync(__dirname+'/../index.html','utf8');if(mode=='hot')h=h.replace('<head>','<head><script>window.claude={hot:{snapshot(f){window.__s=f},ready(f){setTimeout(()=>f({}),300)}}}</script>');return r.fulfill({contentType:'text/html; charset=utf-8',body:h})}return r.fulfill({status:204})});
const fr=mode=='sandbox';await p.goto('http://t.test/'+(fr?'':'g'));await p.waitForTimeout(500);const F=fr?p.frames()[1]:p.mainFrame();
const act=async s=>{const l=F.locator(s).first();mob?await l.tap():await l.click()};const shot=async k=>{if(!mode){await p.waitForTimeout(250);await p.screenshot({path:S+k+'.png'});const o=await F.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)log('가로 넘침',k,o)}};
const want=async n=>{await F.waitForFunction(n=>document.querySelector('#card .ch .num')?.textContent==n,String(n)).catch(async()=>{throw Error('want '+n+' got '+(await F.evaluate(()=>document.querySelector('#card').innerText)).slice(0,300))})};
const close=()=>act('#card [data-a=close]');const tile=async n=>{await act(`.tile[data-n="${n}"]`);await want(n)};
const get=async(s,n)=>{await tile(s);await act(`#card .art [data-n="${n}"]`);await want(n);await close()};
const comb=async(a,b,r)=>{await tile(a);await act('[data-a=comb]');await act(`[data-p="${b}"]`);await act('#go');await want(r)};
const code=async s=>{for(const d of s)await act(`#card .pad [data-k="${d}"]`);await act('#card .pad .go')};
const txt=s=>F.locator(s).first().textContent();
try{await shot('00intro');await act('#startbtn');await want(1);await shot('01scene');await close();
for(const n of[12,25,40,19,7])await get(1,n);
await comb(19,25,44);await shot('02pen');await close();await tile(19);await act('[data-a=comb]');await act('[data-p="25"]');await act('#go');await F.waitForFunction(()=>/이미 해 봤/.test(document.querySelector('#msg').textContent));await close();
await comb(12,25,37);await close();await tile(40);await shot('03lamps');for(const i of[1,2,3,4])await act(`#card .tap[data-i="${i}"]`);await want(2);await shot('04hall');await close();
for(const n of[8,11,21,83,34,46])await get(2,n);
await tile(21);await act('[data-d="0"]');await F.waitForFunction(()=>/1분이 깎/.test(document.querySelector('#msg').textContent));for(let i=0;i<3;i++)await act('[data-d="1"]');await shot('05zodiac');await act('[data-d="0"]');await want(3);await shot('06dark');
// 등불: 어두운 곳은 눌러도 안 열리고, 비춘 뒤에는 열려요
const lib=async n=>{const bb=await F.locator(`#card .bd[data-n="${n}"]`).boundingBox();const x=bb.x+bb.width/2,y=bb.y+bb.height/2;
 if(mob){await p.touchscreen.tap(x,y);await p.waitForTimeout(60);if((await txt('#card .ch .num'))!='3'&&n!=26&&n!=17)log('어두운데 열림',n);if((await txt('#card .ch .num'))=='3')await p.touchscreen.tap(x,y)}else{await p.mouse.move(x,y);await p.mouse.click(x,y)}await want(n)};
let first=1;for(const n of[52,17,48,33,82,26,24]){if(!first)await tile(3);first=0;await lib(n);if(n==52){await act('[data-a=back]');await want(3);await lib(17);await close();await get2(48)}else if(n!=17&&n!=48)await close();else await close()}
async function get2(n){await tile(3);await lib(n);await close()}
await comb(17,48,65);await close();await comb(65,33,98);await close();
await tile(26);await shot('07books');for(const i of[3,2,4,1])await act(`#card .bigkeys [data-i="${i}"]`);await act('#go');await want(61);await shot('08doll');await close();
await tile(8);await act('#go');await F.waitForFunction(()=>/2곳/.test(document.querySelector('#msg').textContent));await act('.hid');await want(23);await close();
await comb(23,34,57);await shot('09kitchen');await close();for(const n of[10,56,68,45,13,49])await get(57,n);
await tile(10);for(const [i,w]of[[0,7],[1,4],[2,9],[3,2]]){await act(`#card .pick[data-i="${i}"]`);for(let k=5;k!=w;k+=Math.sign(w-5))await act(`[data-w="${Math.sign(w-5)}"]`);if(!/수평/.test(await txt('#card [role=status]')))throw Error('저울 '+i)}await shot('10scale');await close();
await tile(56);await shot('11overlay-a');await F.evaluate(()=>{const r=document.querySelector('#rg');r.value=71;r.oninput()});await shot('11overlay-b');await close();
await tile(68);await code('9274');await want(15);await close();await want(74);await close();await comb(15,45,60);for(const i of[0,0,2,1,2])await act(`#card .bigkeys [data-i="${i}"]`);await shot('12drum');await act('#go');await want(63);await close();
await comb(13,49,62);await close();await comb(62,24,86);await close();
await tile(46);await shot('13rods');await code('6384');await want(5);await shot('14garden');await close();
await act('#pullbtn');await code('47');await want(47);await close();for(const n of[20,31,51])await get(5,n);await shot('15table');
await comb(19,47,66);await close();await comb(66,31,97);await close();await want(16);await close();
await tile(20);const an='acbde';for(let r=0;r<5;r++){if(r==3)await shot('16stones');await act(`#card .tap[data-r="${r}"][data-p="${an[r]}"]`)}await want(78);await close();
await comb(16,78,94);await close();await want(99);await shot('17three');await close();await want(6);await shot('18obs');await close();for(const n of[87,89,90])await get(6,n);
await tile(87);for(let i=0;i<7;i++)await act(`#card .tap[data-i="${i}"]`);await shot('19stars');await act('#go');await want(92);await shot('20when');await close();
await tile(89);for(const j of['fb','ba','ea','ba','fb','ba'])await act(`[data-j="${j}"]`);await shot('21jugs');await act('#go');await want(93);await close();
// 저장 후 새로고침
await act('#pausebtn');await act('#resumebtn');if(!mode){const a=await txt('#clock');await p.reload();await p.waitForTimeout(400);await act('#resume');log('이어하기',a,await txt('#clock'),await txt('#dolls span:last-child'))}
await tile(8);await act('[data-a=hint]');await act('[data-l="0"]');await act('#bk');await want(8);for(let i=0;i<4;i++)await act('[data-s="0:1"]');for(let i=0;i<2;i++)await act('[data-s="1:1"]');for(let i=0;i<3;i++)await act('[data-s="2:1"]');await shot('22clock');await act('#go');
await F.waitForSelector('#end:not([hidden])');await shot('23end');log('성공',(await F.evaluate(()=>document.querySelector('#res').innerText)).replace(/\n/g,' '),'오류',errs)}catch(e){log('FAIL',e.message.slice(0,600));process.exitCode=1;await p.screenshot({path:S+'fail.png'})}
await b.close()})()
