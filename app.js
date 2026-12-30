// 카드 방탈출 모음: 화면
'use strict';
{
const E = ENGINE;
let SC = E.SCENARIOS.storm, C = SC.cards;
const ORDER = ['love', 'storm'];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const TYPE_NAME = { red: '빨강 물건', blue: '파랑 물건', grey: '정보', machine: '기계', code: '코드', scene: '장소', result: '결과', penalty: '벌칙' };
const now = () => Date.now();

let st = null, sound = true, openCard = null, queue = [], timers = [], ac = null, comboPick = [];

function setScn(sid) {
  SC = E.SCENARIOS[sid] || E.SCENARIOS.storm; C = SC.cards;
  document.documentElement.dataset.game = SC.theme;
  $('#gtitle').textContent = SC.short || SC.title; $('#m0').textContent = SC.meter[0]; $('#m1').textContent = SC.meter[1];
}
function save() {
  if (!st) return;
  try { localStorage.setItem(E.SCENARIOS[st.sid || 'storm'].saveKey, JSON.stringify({ st, sound })); } catch (e) { /* 저장 못 해도 진행 */ }
}
function load(sid) {
  try {
    const d = JSON.parse(localStorage.getItem(E.SCENARIOS[sid].saveKey) || 'null');
    if (d && d.st && d.st.v === 1) { d.st.sid = d.st.sid || sid; return d; }
  } catch (e) { }
  return null;
}
function clearSave(sid) { try { localStorage.removeItem(E.SCENARIOS[sid].saveKey); } catch (e) { } }

// ---------- 소리 ----------
function audio() {
  if (!sound) return null;
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; }
  return ac;
}
function beep(ms, freq = 640) {
  const a = audio(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime;
  o.frequency.value = freq; o.type = 'sine';
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01);
  g.gain.setValueAtTime(0.25, t + ms / 1000 - 0.01); g.gain.linearRampToValueAtTime(0, t + ms / 1000);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
}
function thunder() {
  const a = audio(); if (!a) return;
  const len = 2.2, buf = a.createBuffer(1, a.sampleRate * len, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = buf; f.type = 'lowpass'; f.frequency.value = 260; g.gain.value = 0.9;
  s.connect(f).connect(g).connect(a.destination); s.start();
}

// ---------- 화면 전환 ----------
function show(id) { for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id; try { $('#' + id).scrollIntoView({ block: 'start' }); } catch (e) { } }

// 첫 화면: 게임 고르기
function intro() {
  st = null; document.documentElement.dataset.game = 'menu';
  $('#games').innerHTML = ORDER.map(id => {
    const S = E.SCENARIOS[id], d = load(id), can = d && !d.st.won && d.st.seen.length;
    return `<article class="game g-${S.theme}"><div class="gposter">${C_ART(S.poster)}</div><div class="gbody">
      <h2>${esc(S.title)}</h2><p class="gtag">${esc(S.tag)}</p><p class="gstory">${esc(S.story)}</p>
      <div class="row">${can ? `<button class="btn" data-go="${id}" data-mode="resume">이어서 하기</button>` : ''}<button class="btn ${can ? 'ghost' : ''}" data-go="${id}" data-mode="new">${can ? '처음부터' : '시작하기'}</button></div></div></article>`;
  }).join('');
  show('intro');
}
$('#games').addEventListener('click', e => {
  const b = e.target.closest('[data-go]'); if (!b) return;
  const id = b.dataset.go;
  if (b.dataset.mode === 'resume') { const d = load(id); if (d) { st = d.st; sound = d.sound !== false; lastPen = st.penalty; syncSound(); return begin(id, false); } }
  clearSave(id); st = null; lastPen = 0; begin(id, true);
});

function begin(sid, fresh) {
  setScn(sid);
  if (fresh || !st) { st = E.newState(now(), sid); E.start(st); }
  else { E.resume(st, now()); }
  show('game'); renderTable(); tick(); save();
}

// ---------- 시계 ----------
function fmt(ms) {
  const neg = ms < 0, t = Math.floor(Math.abs(ms) / 1000);
  return (neg ? '+' : '') + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
}
let lastPen = 0;
function tick() {
  if (!st) return;
  const left = E.timeLeft(st, now());
  const el = $('#clock');
  el.textContent = fmt(left);
  el.classList.toggle('over', left < 0);
  el.classList.toggle('low', left >= 0 && left < 10 * 60000);
  const p = Math.min(1, E.elapsed(st, now()) / E.LIMIT_MS);
  $('#storm i').style.width = (p * 100).toFixed(1) + '%';
  document.documentElement.style.setProperty('--rain', (0.25 + p * 0.75).toFixed(2));
  if (st.penalty !== lastPen) { if (st.penalty > lastPen) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 900); } lastPen = st.penalty; }
}
setInterval(() => { if (!$('#game').hidden) tick(); }, 500);
setInterval(() => { if (st && !st.won && !$('#game').hidden) save(); }, 5000);

// ---------- 테이블 ----------
const THUMB = { log: '일지', morse: '·−', letter: '편지', chat: '메시지', recipe: '레시피', flowerwords: '꽃말', memo: '쪽지' };
function thumb(c) {
  if (THUMB[c.art]) return `<div class="thumbtxt">${THUMB[c.art]}</div>`;
  return C_ART(c.dark ? 'basement' : c.art);
}
function C_ART(name) { return (ART[name] || (() => ''))(st ? Math.floor(E.elapsed(st, now()) / 60000) : 0); }

function renderTable() {
  const order = n => ['scene', 'red', 'blue', 'machine', 'code', 'grey', 'result'].indexOf(C[n].type);
  const cards = st.table.filter(n => C[n].type !== 'result').sort((a, b) => order(a) - order(b) || a - b);
  $('#table').innerHTML = cards.map(n => {
    const c = C[n];
    return `<button class="tile t-${c.type}" data-n="${n}" aria-label="${n}번 ${esc(c.title)}">
      <span class="art">${thumb(c)}</span>
      <span class="head"><span class="num">${n}</span><span class="nm">${esc(c.title)}</span></span><span class="ty">${TYPE_NAME[c.type]}</span></button>`;
  }).join('');
  $('#count').textContent = `테이블 ${cards.length}장 · 힌트 ${st.hints.length}회`;
}
$('#table').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) viewCard(+b.dataset.n); });

// ---------- 카드 보기 ----------
function stopTimers() { timers.forEach(clearTimeout); timers = []; }
function sheet(html, cls = '') {
  const m = $('#modal');
  m.className = 'modal ' + cls; m.innerHTML = `<div class="panel">${html}</div>`; m.hidden = false;
  document.body.classList.add('sheet');
  // 페이지가 길게 늘어난 틀 안에서도 보이도록 카드 창을 화면 안으로 끌어와요
  try { m.scrollIntoView({ block: 'start' }); } catch (e) { }
}
function closeSheet() {
  stopTimers(); stopFog(); openCard = null; $('#modal').hidden = true; $('#modal').innerHTML = ''; document.body.classList.remove('sheet');
  if (queue.length) { const nx = queue.shift(); setTimeout(() => viewCard(nx.n, nx), 30); }
}
$('#modal').addEventListener('click', e => {
  // 그림 속 번호를 누르면 그 카드를 가져와요 (번호 입력과 같아요)
  const g = e.target.closest && e.target.closest('.bd[data-n], .pencil[data-n]');
  if (!g || !st) return;
  const n = +g.dataset.n;
  if (E.onTable(st, n)) return viewCard(n);
  if (E.seen(st, n)) return say(`${n}번은 이미 쓴 카드예요.`, true);
  const r = E.pull(st, n);
  if (!handle(r)) say(r.msg, true);
});

function viewCard(n, info = {}) {
  stopTimers(); stopFog();
  const c = C[n]; openCard = n;
  const isNew = info.isNew ? `<div class="newtag">${c.type === 'penalty' ? '벌칙 카드' : '새 카드'}</div>` : '';
  let body = '';
  if (c.machine === 'fog') body = fogHTML(c);
  else if (c.dark) body = `<div class="art big dark" id="darkart">${C_ART('basement')}</div><p class="small center">카드를 열어 둔 채 기다리면 번개가 쳐요. 번개가 칠 때 번호를 누르거나 번호 입력에 넣어요.</p>`;
  else body = `<div class="art big">${C_ART(c.art)}</div>${c.links ? '<p class="small center">그림 속 번호를 누르면 그 카드를 가져와요.</p>' : ''}`;
  let controls = '';
  if (c.type === 'red' || c.type === 'blue') controls = `<button class="btn" data-act="combine">다른 카드와 결합하기</button>`;
  if (c.type === 'code') controls = codeHTML();
  if (c.machine === 'vane') controls = vaneHTML();
  if (c.machine === 'tape') controls = tapeHTML();
  if (c.machine === 'freq') controls = freqHTML(n);
  if (c.machine === 'select') controls = selectHTML(n);
  if (c.machine === 'keys') controls = keysHTML(n);
  if (c.type === 'penalty') controls = `<p class="pen">−${c.penalty / 60}분</p>`;
  const hintBtn = c.hints ? `<button class="btn ghost" data-act="hint">힌트</button>` : '';
  sheet(`${isNew}<div class="cardhead t-${c.type}"><span class="num">${n}</span><div><h3>${esc(c.title)}</h3><span class="ty">${TYPE_NAME[c.type]}</span></div></div>
    ${body}<p class="text">${esc(c.text)}</p><div class="msg" id="msg" role="status"></div>${controls}
    <div class="row">${hintBtn}<button class="btn ghost" data-act="close">${queue.length ? '다음 카드' : '닫기'}</button></div>`, 'card');
  bindCard(n);
  if (c.dark) lightning();
  if (c.machine === 'fog') startFog();
}

function say(t, bad) { const m = $('#msg'); if (m) { m.textContent = t; m.className = 'msg' + (bad ? ' bad' : ' good'); } }

function bindCard(n) {
  const c = C[n], m = $('#modal');
  m.querySelector('[data-act=close]').onclick = closeSheet;
  const h = m.querySelector('[data-act=hint]'); if (h) h.onclick = () => hintFor(n);
  const cb = m.querySelector('[data-act=combine]'); if (cb) cb.onclick = () => { comboPick = [n]; combineSheet(); };
  if (c.type === 'code') bindCode(n);
  if (c.machine === 'vane') bindVane(n);
  if (c.machine === 'tape') bindTape(n);
  if (c.machine === 'freq') bindFreq(n);
  if (c.machine === 'select') bindSelect(n);
  if (c.machine === 'keys') bindKeys(n);
}

// 결과 처리: 새로 나온 카드를 차례로 보여 줘요
function handle(res) {
  save(); renderTable(); tick();
  if (!res.ok) return false;
  if (res.win) { finish(); return true; }
  queue = (res.out || []).map(o => ({ n: o.n, isNew: true }));
  closeSheetSilently();
  if (queue.length) { const f = queue.shift(); viewCard(f.n, f); }
  return true;
}
function closeSheetSilently() { stopTimers(); stopFog(); $('#modal').hidden = true; $('#modal').innerHTML = ''; document.body.classList.remove('sheet'); }

// ---------- 번개 (지하실) ----------
function lightning() {
  const box = $('#darkart'); if (!box) return;
  const left = E.timeLeft(st, now());
  const gap = () => (left < 15 * 60000 ? 3500 : 5500) + Math.random() * 4000;
  const flash = () => {
    if (!openCard || !C[openCard].dark || !$('#darkart')) return;
    box.innerHTML = C_ART('basementLit'); box.classList.add('lit');
    timers.push(setTimeout(() => { box.innerHTML = C_ART('basement'); box.classList.remove('lit'); }, 1300));
    timers.push(setTimeout(thunder, 350));
    timers.push(setTimeout(flash, gap()));
  };
  timers.push(setTimeout(flash, 1800));
}

// ---------- 김 서린 창문 ----------
let fogLoop = null;
function fogHTML(c) {
  return `<div class="fog" id="fog"><div class="fogtext" aria-label="창문 글씨">${c.fogText}</div><canvas id="fogc"></canvas></div>
    <p class="small center">손가락으로 문질러 닦아 보세요.</p>`;
}
function startFog() {
  const cv = $('#fogc'); if (!cv) return;
  const box = $('#fog'), dpr = window.devicePixelRatio || 1;
  const W = box.clientWidth, H = box.clientHeight;
  cv.width = W * dpr; cv.height = H * dpr;
  let g = null; try { g = cv.getContext('2d'); } catch (e) { }
  if (!g) return;
  g.scale(dpr, dpr);
  const fill = a => { g.globalCompositeOperation = 'source-over'; g.fillStyle = `rgba(214,226,234,${a})`; g.fillRect(0, 0, W, H); };
  fill(1);
  for (let i = 0; i < 120; i++) { g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 3 + 1, 0, 7); g.fill(); }
  let last = null;
  const rub = (x, y) => {
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 46;
    g.beginPath(); g.moveTo(last ? last[0] : x, last ? last[1] : y); g.lineTo(x, y); g.stroke(); last = [x, y];
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) { } last = null; rub(...pos(e)); };
  cv.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') rub(...pos(e)); };
  cv.onpointerup = () => { last = null; };
  fogLoop = setInterval(() => fill(0.03), 150);
}
function stopFog() { if (fogLoop) clearInterval(fogLoop); fogLoop = null; }

// ---------- 코드 ----------
function codeHTML() {
  return `<div class="code"><div class="slots" id="slots">${'<span></span>'.repeat(4)}</div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지움', 0, '확인'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}</div></div>`;
}
function bindCode(n) {
  let v = '';
  const draw = () => { $('#slots').innerHTML = [0, 1, 2, 3].map(i => `<span>${v[i] ?? ''}</span>`).join(''); };
  $('#modal').querySelectorAll('.key').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === '지움') v = v.slice(0, -1);
    else if (k === '확인') {
      if (v.length < 4) return say('숫자 네 개를 넣어요.', true);
      const r = E.enterCode(st, n, v);
      if (handle(r)) return;
      say(r.msg, true); v = '';
    } else if (v.length < 4) v += k;
    draw();
  });
}

// ---------- 풍향계 ----------
let vaneDir = 0;
function vaneSVG() {
  let t = '';
  C[openCard].dirs.forEach((d, i) => { const a = i * 45 * Math.PI / 180; t += `<text x="${(150 + 118 * Math.sin(a)).toFixed(1)}" y="${(150 - 118 * Math.cos(a) + 6).toFixed(1)}" text-anchor="middle" font-size="${d.length > 1 ? 15 : 19}" font-weight="700" fill="currentColor">${d}</text>`; });
  return `<svg viewBox="0 0 300 300" class="compass"><circle cx="150" cy="150" r="96" fill="none" stroke="currentColor" stroke-opacity=".3" stroke-width="2"/>${t}
    <g id="arrow" style="transform:rotate(${vaneDir * 45}deg);transform-origin:150px 150px"><line x1="150" y1="215" x2="150" y2="75" stroke="#b7791f" stroke-width="8"/><polygon points="150,58 136,86 164,86" fill="#b7791f"/><polygon points="150,200 130,232 170,232" fill="#8b6b3a"/></g>
    <circle cx="150" cy="150" r="9" fill="#8b6b3a"/></svg>`;
}
function vaneHTML() {
  return `<div class="vane">${vaneSVG()}<div class="row"><button class="btn ghost" data-v="-1">↺ 왼쪽으로</button><button class="btn ghost" data-v="1">오른쪽으로 ↻</button></div>
    <button class="btn" data-v="lock">이 방향으로 고정 (<span id="vd">${C[openCard].dirs[vaneDir]}</span>)</button></div>`;
}
function bindVane(n) {
  $('#modal').querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
    const v = b.dataset.v;
    if (v === 'lock') { const r = E.operate(st, n, vaneDir, now()); if (!handle(r)) say(r.msg, true); return; }
    vaneDir = (vaneDir + Number(v) + 8) % 8;
    $('#arrow').style.transform = `rotate(${vaneDir * 45}deg)`; $('#vd').textContent = C[n].dirs[vaneDir];
  });
}

// ---------- 테이프 (모스) ----------
const MORSE = ['-----', '.----', '..---', '...--', '....-', '.....', '-....', '--...', '---..', '----.'];
function tapeHTML() {
  return `<div class="tape"><div class="bulb" id="bulb"></div><div class="row"><button class="btn" data-t="play">▶ 재생</button><button class="btn ghost" data-t="slow">천천히 재생</button></div>
    <p class="small center">소리를 끄면 불빛으로만 나와요.</p></div>`;
}
function bindTape(n) {
  $('#modal').querySelectorAll('[data-t]').forEach(b => b.onclick = () => {
    const r = E.operate(st, n, null, now());
    if (!r.ok) return say(r.msg, true);
    stopTimers(); playMorse(C[n].morse, b.dataset.t === 'slow' ? 320 : 180); say('테이프가 돌아가요…');
  });
}
function playMorse(digits, u) {
  const bulb = $('#bulb'); let t = 400;
  const on = (d) => { timers.push(setTimeout(() => { bulb?.classList.add('on'); beep(d); }, t)); timers.push(setTimeout(() => bulb?.classList.remove('on'), t + d)); };
  for (let rep = 0; rep < 2; rep++) {
    for (const dg of digits) {
      for (const s of MORSE[dg]) { const d = s === '.' ? u : u * 3; on(d); t += d + u; }
      t += u * 5;
    }
    t += u * 8;
  }
  timers.push(setTimeout(() => say('테이프가 끝났어요. 다시 들을 수 있어요.'), t));
}

// ---------- 송신기 ----------
const freqs = {};
function freqHTML(n) {
  const freq = freqs[n] = freqs[n] || Array(C[n].digits || 3).fill(0);
  return `<div class="freq">${freq.map((d, i) => `<div class="dial"><button class="key" data-f="${i}:1">▲</button><span id="fd${i}">${d}</span><button class="key" data-f="${i}:-1">▼</button></div>`).join('')}</div>
    <button class="btn" data-f="send">송신</button>`;
}
function bindFreq(n) {
  const freq = freqs[n];
  $('#modal').querySelectorAll('[data-f]').forEach(b => b.onclick = () => {
    const v = b.dataset.f;
    if (v === 'send') { const r = E.operate(st, n, freq.join(''), now()); if (!handle(r)) say(r.msg, true); return; }
    const [i, d] = v.split(':').map(Number); freq[i] = (freq[i] + d + 10) % 10; $('#fd' + i).textContent = freq[i];
  });
}

// ---------- 고르기 기계 (오븐, 고백 무대) ----------
const sels = {};
function selectHTML(n) {
  const c = C[n], v = sels[n] = sels[n] || c.selectors.map(() => 0);
  return `<div class="sel">${c.selectors.map((s, i) => `<div class="selrow"><span class="sellbl">${esc(s.label)}</span>
    <button class="key" data-s="${i}:-1" aria-label="${esc(s.label)} 이전">◀</button><b id="sv${i}">${esc(s.options[v[i]])}</b><button class="key" data-s="${i}:1" aria-label="${esc(s.label)} 다음">▶</button></div>`).join('')}</div>
    <button class="btn" data-s="go">${c.win ? '이대로 준비 완료' : '확인'}</button>`;
}
function bindSelect(n) {
  const c = C[n], v = sels[n];
  $('#modal').querySelectorAll('[data-s]').forEach(b => b.onclick = () => {
    const k = b.dataset.s;
    if (k === 'go') { const r = E.operate(st, n, c.selectors.map((s, i) => s.options[v[i]]).join(','), now()); if (!handle(r)) say(r.msg, true); return; }
    const [i, d] = k.split(':').map(Number), L = c.selectors[i].options.length;
    v[i] = (v[i] + d + L) % L; $('#sv' + i).textContent = c.selectors[i].options[v[i]];
  });
}

// ---------- 건반 기계 (오르골) ----------
function keysHTML(n) {
  const c = C[n];
  return `<div class="keysm"><div class="notes" id="notes" aria-live="polite"></div>
    <div class="piano">${c.keys.map((k, i) => `<button class="pk" data-k="${i}" style="--kc:${k.c}"><span>${k.n}</span></button>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-k="del">한 음 지우기</button><button class="btn" data-k="go">이대로 연주</button></div></div>`;
}
function bindKeys(n) {
  const c = C[n]; let seq = [];
  const draw = () => { $('#notes').innerHTML = seq.length ? seq.map(i => `<i style="background:${c.keys[i].c}">${c.keys[i].n}</i>`).join('') : `<span class="small">건반을 ${c.length}번 눌러요</span>`; };
  draw();
  $('#modal').querySelectorAll('[data-k]').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === 'del') seq.pop();
    else if (k === 'go') {
      if (seq.length !== c.length) return say(`음 ${c.length}개를 쳐 주세요.`, true);
      const r = E.operate(st, n, seq.map(i => c.keys[i].n).join(''), now()); if (handle(r)) return; say(r.msg, true); seq = [];
    } else if (seq.length < c.length) { seq.push(+k); beep(260, c.keys[+k].f); }
    draw();
  });
}

// ---------- 번호로 가져오기 ----------
function pullSheet() {
  let v = '';
  sheet(`<h3>번호로 카드 가져오기</h3><p class="small">장소 카드나 그림 속에 보이는 번호를 넣어요. 숨은 숫자도 돼요.</p>
    <div class="code"><div class="slots two" id="pslots"><span></span><span></span></div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지움', 0, '가져오기'].map(k => `<button class="key" data-k="${k}">${k}</button>`).join('')}</div></div>
    <div class="msg" id="msg" role="status"></div><div class="row"><button class="btn ghost" data-act="close">닫기</button></div>`);
  $('#modal [data-act=close]').onclick = closeSheet;
  const draw = () => { $('#pslots').innerHTML = [0, 1].map(i => `<span>${v[i] ?? ''}</span>`).join(''); };
  $('#modal').querySelectorAll('.key').forEach(b => b.onclick = () => {
    const k = b.dataset.k;
    if (k === '지움') v = v.slice(0, -1);
    else if (k === '가져오기') {
      if (!v) return;
      const r = E.pull(st, v);
      if (handle(r)) return;
      say(r.msg, true); v = '';
    } else if (v.length < 2) v += k;
    draw();
  });
}

// ---------- 결합 ----------
function combineSheet() {
  const items = st.table.filter(n => C[n].type === 'red' || C[n].type === 'blue');
  const reds = items.filter(n => C[n].type === 'red'), blues = items.filter(n => C[n].type === 'blue');
  const col = (arr, t) => arr.length ? arr.map(n => `<button class="pick t-${t} ${comboPick.includes(n) ? 'on' : ''}" data-p="${n}"><b>${n}</b> ${esc(C[n].title)}</button>`).join('') : '<p class="small">없어요</p>';
  const r = comboPick.find(n => C[n].type === 'red'), b = comboPick.find(n => C[n].type === 'blue');
  sheet(`<h3>카드 결합</h3><p class="small">빨강 한 장과 파랑 한 장을 골라요. 두 번호를 더한 카드를 찾아요.</p>
    <div class="cols"><div><h4 class="rd">빨강</h4>${col(reds, 'red')}</div><div><h4 class="bl">파랑</h4>${col(blues, 'blue')}</div></div>
    <div class="sum">${r && b ? `${r} + ${b} = <b>${r + b}</b>` : '두 장을 골라요'}</div>
    <div class="msg" id="msg" role="status"></div>
    <div class="row"><button class="btn" data-act="go" ${r && b ? '' : 'disabled'}>결합하기</button><button class="btn ghost" data-act="close">닫기</button></div>`);
  $('#modal [data-act=close]').onclick = () => { comboPick = []; closeSheet(); };
  $('#modal').querySelectorAll('[data-p]').forEach(el => el.onclick = () => {
    const n = +el.dataset.p, t = C[n].type;
    comboPick = comboPick.filter(x => C[x].type !== t); comboPick.push(n); combineSheet();
  });
  $('#modal [data-act=go]').onclick = () => {
    const res = E.combine(st, r, b); comboPick = [];
    if (!handle(res)) { say(res.msg, true); }
  };
}

// ---------- 힌트 ----------
function hintFor(n) {
  const has = lv => st.hints.includes(n + ':' + lv);
  const c = C[n];
  sheet(`<h3>${n}번 ${esc(c.title)} 힌트</h3>
    <div class="hint">${has(0) ? esc(E.useHint(st, n, 0)) : '<button class="btn ghost" data-h="0">작은 힌트 보기</button>'}</div>
    <div class="hint">${has(1) ? esc(E.useHint(st, n, 1)) : has(0) ? '<button class="btn ghost" data-h="1">답에 가까운 힌트 보기</button>' : ''}</div>
    <p class="small">힌트를 세 번 볼 때마다 별이 하나 줄어요. 지금까지 ${st.hints.length}회.</p>
    <div class="row"><button class="btn ghost" data-act="back">카드로 돌아가기</button></div>`);
  $('#modal').querySelectorAll('[data-h]').forEach(b => b.onclick = () => { E.useHint(st, n, +b.dataset.h); save(); renderTable(); hintFor(n); });
  $('#modal [data-act=back]').onclick = () => viewCard(n);
}
function hintSheet() {
  const cards = st.table.filter(n => C[n].hints);
  sheet(`<h3>어떤 카드의 힌트를 볼까요?</h3><div class="hintlist">${cards.map(n => `<button class="pick t-${C[n].type}" data-n="${n}"><b>${n}</b> ${esc(C[n].title)}</button>`).join('')}</div>
    <div class="row"><button class="btn ghost" data-act="close">닫기</button></div>`);
  $('#modal [data-act=close]').onclick = closeSheet;
  $('#modal').querySelectorAll('[data-n]').forEach(b => b.onclick = () => hintFor(+b.dataset.n));
}

// ---------- 일시정지·끝 ----------
function pauseGame() {
  E.pause(st, now()); save(); tick();
  $('#pause').hidden = false;
  try { $('#game').scrollIntoView({ block: 'start' }); } catch (e) { }
}
$('#pausebtn').onclick = pauseGame;
$('#resumebtn').onclick = () => { E.resume(st, now()); $('#pause').hidden = true; save(); tick(); };
$('#homebtn').onclick = () => { $('#pause').hidden = true; save(); intro(); };
$('#menubtn').onclick = () => { if (st && !st.won) { E.pause(st, now()); save(); } intro(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && st && !st.won && !$('#game').hidden && !st.paused) pauseGame(); });

function finish() {
  closeSheetSilently(); queue = [];
  save();
  const s = E.stars(st, now()), used = E.elapsed(st, now());
  $('#stars').textContent = '★'.repeat(s) + '☆'.repeat(5 - s);
  $('#result').innerHTML = `<div><b>${fmt(used).replace('+', '')}</b><span>걸린 시간</span></div><div><b>${Math.round(st.penalty / 60)}분</b><span>벌칙</span></div><div><b>${st.hints.length}회</b><span>힌트</span></div>`;
  $('#endtitle').textContent = SC.winTitle;
  $('#endart').innerHTML = C_ART(SC.endArt || SC.poster);
  $('#endmsg').textContent = used <= E.LIMIT_MS ? SC.endWin : SC.endLate;
  show('end');
}

$('#againbtn').onclick = () => { if (st) clearSave(st.sid || 'storm'); st = null; intro(); };
$('#pullbtn').onclick = pullSheet;
$('#combbtn').onclick = () => { comboPick = []; combineSheet(); };
$('#hintbtn').onclick = hintSheet;
function syncSound() { $('#soundbtn').textContent = sound ? '소리 켬' : '소리 끔'; $('#soundbtn').setAttribute('aria-pressed', sound); }
$('#soundbtn').onclick = () => { sound = !sound; syncSound(); save(); if (sound) audio(); };

// 시작
const hotBoot = d => {
  if (st) { syncSound(); return; } // 이미 시작했으면 그대로 둬요
  if (d && d.st && d.st.v === 1) { setScn(d.st.sid || 'storm'); st = d.st; st.sid = st.sid || 'storm'; sound = d.sound !== false; lastPen = st.penalty; syncSound(); if (!st.won) { show('game'); renderTable(); tick(); if (st.paused) $('#pause').hidden = false; return; } }
  syncSound(); intro();
};
// 화면을 먼저 띄우고, 저장된 진행은 그다음에 불러와요. 미리보기 환경이 달라도 버튼은 늘 동작하게.
let booted = false;
const boot = d => { if (booted) return; booted = true; try { hotBoot(d); } catch (e) { console.error(e); if (!st) intro(); } };
try { window.claude?.hot?.snapshot?.(() => ({ st, sound })); } catch (e) { }
try { if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? null); } catch (e) { boot(null); }
setTimeout(() => boot(null), 1200);
$('#ready').textContent = '준비 완료 · 6판';
}
