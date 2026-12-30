const { JSDOM, VirtualConsole } = require('jsdom');
const fs = require('fs');
const html = fs.readFileSync(require('path').join(__dirname, '..', 'index.html'), 'utf8');
const vc = new VirtualConsole(); const errs = [];
vc.on('jsdomError', e => { if (!/getContext|Not implemented/.test(e.message)) errs.push(e.message); });
vc.on('error', e => errs.push(String(e)));
const dom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole: vc, pretendToBeVisual: true, url: 'https://example.org/' });
const w = dom.window, d = w.document;
const $ = s => d.querySelector(s);
const click = el => { if (!el) throw new Error('missing element'); el.click(); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const msg = () => ($('#msg') || {}).textContent || '';
const title = () => ($('#modal h3') || {}).textContent || '';
async function closeAll() { for (let i = 0; i < 6 && !$('#modal').hidden; i++) { click($('#modal [data-act=close]') || $('#modal [data-act=back]')); await sleep(50); } }
async function pull(n) {
  await closeAll(); click($('#pullbtn'));
  for (const ch of String(n)) click([...d.querySelectorAll('#modal .key')].find(b => b.dataset.k === ch));
  click([...d.querySelectorAll('#modal .key')].find(b => b.dataset.k === '가져오기'));
  await sleep(40); const t = title(); return t;
}
async function combine(a, b) {
  await closeAll(); click($('#combbtn'));
  click($(`#modal [data-p="${a}"]`)); click($(`#modal [data-p="${b}"]`));
  const sum = $('#modal .sum').textContent; click($('#modal [data-act=go]')); await sleep(40);
  return sum + ' -> ' + title() + ' ' + msg();
}
async function openTile(n) { await closeAll(); click($(`.tile[data-n="${n}"]`)); await sleep(30); }
async function code(n, v) { await openTile(n); for (const ch of v) click([...d.querySelectorAll('#modal .key')].find(b => b.dataset.k === ch)); click([...d.querySelectorAll('#modal .key')].find(b => b.dataset.k === '확인')); await sleep(40); return title() + ' ' + msg(); }
(async () => {
  await sleep(100);
  console.log('intro visible', !$('#intro').hidden);
  click($('[data-go="storm"][data-mode="new"]')); await sleep(50);
  console.log('tiles', [...d.querySelectorAll('.tile')].map(t => t.dataset.n).join());
  for (const n of [14, 35, 48, 22, 3]) console.log('pull', n, await pull(n));
  console.log('bad pull 77:', await pull(77), msg());
  await openTile(3); console.log('dark open', !!$('#darkart')); await sleep(2000); console.log('lit?', $('#darkart').innerHTML.includes('60'));
  for (const n of [60, 17, 18]) console.log('pull', n, await pull(n));
  console.log(await combine(18, 60));
  console.log('clock', $('#clock').textContent);
  console.log(await combine(14, 35));
  // 큐: 49 다음 2
  click($('#modal [data-act=close]')); await sleep(80); console.log('next in queue', title());
  for (const n of [53, 64, 16, 27, 41]) console.log('pull', n, await pull(n));
  console.log('code wrong', await code(41, '1111'));
  console.log('code', await code(41, '7428'));
  click($('#modal [data-act=close]')); await sleep(80); console.log('queue', title());
  for (const n of [55, 70]) console.log('pull', n, await pull(n));
  await openTile(55); click($('#modal [data-v="-1"]')); console.log('dir', $('#vd').textContent); click($('#modal [data-v=lock]')); await sleep(40); console.log('vane', title(), msg());
  console.log(await combine(23, 70));
  await openTile(93); click($('#modal [data-f="0:1"]')); for (let i = 0; i < 4; i++) click($('#modal [data-f="1:1"]')); for (let i = 0; i < 5; i++) click($('#modal [data-f="2:1"]'));
  click($('#modal [data-f=send]')); await sleep(40); console.log('send no power:', msg());
  console.log(await combine(17, 60));
  await openTile(27); click($('#modal [data-t=play]')); await sleep(600); console.log('tape', msg(), $('#bulb').className);
  // 힌트
  await closeAll(); click($('#hintbtn')); click($('#modal [data-n="93"]')); click($('#modal [data-h="0"]')); console.log('hint', $('#modal .hint').textContent.trim());
  await openTile(93); console.log('dial now', [0,1,2].map(i=>$('#fd'+i).textContent).join(''));
  console.log('dial set', [0,1,2].map(i=>$('#fd'+i).textContent).join(''));
  click($('#modal [data-f=send]')); await sleep(60);
  console.log('end visible', !$('#end').hidden, $('#stars').textContent, $('#result').textContent);
  // 저장 후 이어하기
  const save = JSON.parse(w.localStorage.getItem('storm-hill-save-v1')); console.log('saved won', save.st.won);
  click($('#againbtn')); await sleep(30); console.log('resume hidden after win', !d.querySelector('[data-mode=resume][data-go=storm]'));
  console.log('errors', errs);
  process.exit(0);
})().catch(e => { console.error('FAIL', e, errs); process.exit(1); });
