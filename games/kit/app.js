// 카드 방탈출 공통 화면
{
const C = CARDS, KEY = G.id + '-save-v1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const NAME = { red: '빨강 물건', blue: '파랑 물건', grey: '단서', machine: '장치', code: '자물쇠', scene: '장소', doll: G.dollKind, result: '결과', penalty: '벌칙' };
const now = () => Date.now();
let st = null, sound = true, open = null, back = null, queue = [], pick = [], ac = null, lastPen = 0, timers = [];
const save = () => { if (!st) return; if (!st.paused && !st.won) { const t = now(); st.activeMs += t - st.runFrom; st.runFrom = t; } try { localStorage.setItem(KEY, JSON.stringify({ st, sound })); } catch (e) { /* 저장이 막혀도 계속해요 */ } };
const load = () => { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.st && d.st.v === 1 ? d : null; } catch (e) { return null; } };
const wipe = () => { try { localStorage.removeItem(KEY); } catch (e) { } };

// ── 소리
function audio() { if (!sound) return null; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); } catch (e) { ac = null; } return ac; }
function tone(f, len, vol = .25, type = 'sine', drop = 0, wait = 0) {
  const a = audio(); if (!a) return; const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + wait;
  o.type = type; o.frequency.setValueAtTime(f, t); if (drop) o.frequency.exponentialRampToValueAtTime(drop, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(a.destination); o.start(t); o.stop(t + len + .02);
}
const click = () => tone(520, .06, .12, 'triangle'), good = () => [523, 659, 784].forEach((f, i) => tone(f, .35, .16, 'triangle', 0, i * .09)), bad = () => tone(150, .35, .2, 'sawtooth', 70);
const bellS = (w = 0) => (G.chime || [523, 659, 784, 1047]).forEach((f, i) => tone(f, 1.6 - i * .2, .15 / (i * .5 + 1), 'sine', 0, w + i * .06));

// ── 화면
function show(id) { for (const s of ['intro', 'game', 'end']) $('#' + s).hidden = s !== id; try { scrollTo(0, 0); $('#' + id).scrollIntoView({ block: 'start' }); } catch (e) { } }
function intro() { st = null; show('intro'); const d = load(); $('#resume').hidden = !(d && !d.st.won); $('#startbtn').classList.toggle('ghost', !$('#resume').hidden); }
function enter() { closeAll(); show('game'); table(); tick(); save(); }
const fmt = ms => { const t = Math.floor(Math.abs(ms) / 1000); return (ms < 0 ? '+' : '') + String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
function tick() {
  if (!st) return; const l = timeLeft(st, now()), e = $('#clock'); e.textContent = fmt(l); e.classList.toggle('over', l < 0); e.classList.toggle('low', l >= 0 && l < 6e5);
  if (st.penalty > lastPen) { e.classList.add('hit'); setTimeout(() => e.classList.remove('hit'), 900); } lastPen = st.penalty;
}
setInterval(() => { if (!$('#game').hidden) tick(); }, 500);
setInterval(() => { if (st && !st.won && !$('#game').hidden) save(); }, 5000);
const ORDER = ['scene', 'machine', 'code', 'red', 'blue', 'grey'];
function table() {
  const L = [...st.table].sort((a, b) => ORDER.indexOf(C[a].type) - ORDER.indexOf(C[b].type) || st.seen.indexOf(b) - st.seen.indexOf(a));
  $('#table').innerHTML = L.map(n => `<button class="tile t-${C[n].type}" data-n="${n}" aria-label="${n}번 ${C[n].title}">${ART[n](st)}<span class="h"><span class="num">${n}</span>${C[n].title}</span></button>`).join('');
  $('#dolls').innerHTML = `<span>${G.dollLabel}</span>` + DOLLS.map((d, i) => `<b class="${seen(st, d) ? 'on' : ''}">${G.dollNames[i]}</b>`).join('') + `<span>본 카드 ${st.seen.length}장</span>`;
}
$('#table').addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) { back = null; view(+b.dataset.n); } });

// ── 카드 창
function sheet(html) { stop(); const m = $('#card'); m.innerHTML = html; m.hidden = false; document.body.classList.add('sheet'); try { m.scrollIntoView({ block: 'start' }); } catch (e) { } }
function stop() { timers.forEach(clearTimeout); timers = []; }
function closeAll() { stop(); open = null; back = null; queue = []; $('#card').hidden = true; $('#card').innerHTML = ''; document.body.classList.remove('sheet'); }
function close() { if (queue.length) return view(queue.shift(), true); closeAll(); }
function goBack() { const b = back; back = null; onTable(st, b) ? view(b) : closeAll(); }
const say = (t, b) => { const m = $('#msg'); if (m) { m.textContent = t || ''; m.className = 'msg' + (b ? ' bad' : ''); } };
const MSG = '<p class="msg" id="msg" role="status"></p>';
function view(n, isNew) {
  const c = C[n], M = kind(c); open = n;
  const canBack = !queue.length && back && back !== n && onTable(st, back);
  const pic = M && M.own ? '' : `<div class="art">${ART[n](st)}</div>`;
  sheet(`<div class="ch t-${c.type}"><span class="num">${n}</span><div><h3>${c.title}</h3><small>${NAME[c.type]}</small></div>${isNew ? `<span class="new">${c.type === 'penalty' ? '벌칙 카드' : '새 카드'}</span>` : ''}</div>
    ${pic}<p>${c.say && c.say(st) || c.text}</p>${c.type === 'penalty' ? `<p class="pen">−${c.penalty / 60}분</p>` : ''}<div id="mach"></div>${MSG}
    ${c.type === 'red' || c.type === 'blue' ? '<button class="btn" data-a="comb">다른 카드와 결합하기</button>' : ''}
    <div class="row">${c.hints ? '<button class="btn ghost" data-a="hint">힌트</button>' : ''}${canBack ? `<button class="btn ghost" data-a="back">${C[back].title}</button>` : ''}<button class="btn ghost" data-a="close">${queue.length ? '다음 카드' : '테이블로'}</button></div>`);
  if (c.type === 'code') pad($('#mach'), 4, '확인', v => attempt(n, v)); else if (M) M.ui($('#mach'), c, api(n));
}
$('#card').addEventListener('click', e => {
  const a = e.target.closest('[data-a]');
  if (a) return ({ close, back: goBack, hint: () => hint(open), comb: () => { pick = [open]; comb(); } })[a.dataset.a]();
  const g = e.target.closest('.art [data-n]'); if (!g || !st || open == null) return;
  take(+g.dataset.n);
});
function take(n) { // 그림 속 번호를 누르면 번호 입력과 똑같이 가져와요
  const from = open; if (onTable(st, n)) { back = from; click(); return view(n); }
  const r = pull(st, n); if (!r.ok) return say(r.msg, true); done(r, from);
}
function done(r, from = null) { // 새로 나온 카드를 차례로 보여 줘요
  save(); tick();
  if (r.win) return finish();
  table(); queue = [...r.out]; back = from;
  C[queue[0]]?.type === 'penalty' ? bad() : queue.some(n => C[n].type === 'doll') ? (bellS(), bellS(.8)) : good();
  if (queue.length) view(queue.shift(), true); else closeAll();
}
function attempt(n, v) { const r = operate(st, n, v, now()); if (r.ok) { done(r); return true; } const p = st.penalty > lastPen; save(); tick(); if (r.msg) say(r.msg, true); if (p) bad(); return false; }
// 장치가 쓰는 도구: 답 내기, 말하기, 저장되는 상태
const api = n => ({ go: v => attempt(n, v), say, save, click, tone, later: (f, ms) => timers.push(setTimeout(f, ms)), mem: v => { if (st.m[n] == null) st.m[n] = v; return st.m[n]; }, set: v => { st.m[n] = v; save(); return v; },
  fine: (sec, msg) => { st.penalty += sec; save(); tick(); bad(); say(msg, true); } });
function pad(m, L, label, go) {
  let v = '';
  m.innerHTML = `<div class="slots" id="sl"></div><div class="pad" style="margin-top:10px">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '지움', 0, label].map(k => `<button class="key ${k === label ? 'go' : k === '지움' ? 'sm' : ''}" data-k="${k}">${k}</button>`).join('')}</div>`;
  const draw = () => { $('#sl').innerHTML = rep(L, i => `<span>${v[i] ?? ''}</span>`); }; draw();
  m.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const k = b.dataset.k; if (k === '지움') v = v.slice(0, -1); else if (k === label) { if (!v || L === 4 && v.length < 4) return say(L === 4 ? '숫자 네 개를 넣어요.' : '번호를 넣어요.', true); if (go(v)) return; v = ''; } else if (v.length < L) { v += k; click(); } draw(); });
}

// ── 번호 입력, 결합, 힌트
$('#pullbtn').onclick = () => { open = null; back = null; sheet(`<h3>번호 입력</h3><p>그림 속에서 찾은 번호를 넣으세요.</p><div id="mach"></div>${MSG}<button class="btn ghost" data-a="close">테이블로</button>`);
  pad($('#mach'), 2, '펼치기', v => { const r = pull(st, v); if (!r.ok) { say(r.msg, true); return false; } done(r); return true; }); };
$('#combbtn').onclick = () => { pick = []; back = null; comb(); };
function comb(msg) {
  open = null; const L = t => st.table.filter(n => C[n].type === t), r = pick.find(n => C[n].type === 'red'), b = pick.find(n => C[n].type === 'blue');
  const col = (t, name) => `<div><b style="color:var(--${t})">${name}</b>${L(t).map(n => `<button class="pick t-${t} ${pick.includes(n) ? 'on' : ''}" data-p="${n}"><span class="num">${n}</span>${C[n].title}</button>`).join('') || '<p class="small">아직 없어요</p>'}</div>`;
  sheet(`<h3>카드 결합</h3><div class="cols">${col('red', '빨강')}${col('blue', '파랑')}</div><p class="sum">${r && b ? `${r} + ${b} = ${r + b}` : '한 장씩 골라요'}</p>${MSG}<div class="row"><button class="btn" id="go" ${r && b ? '' : 'disabled'}>결합하기</button><button class="btn ghost" data-a="close">테이블로</button></div>`);
  if (msg) say(msg, true);
  $$('#card [data-p]').forEach(e => e.onclick = () => { const n = +e.dataset.p; pick = pick.filter(x => C[x].type !== C[n].type).concat(n); click(); comb(); });
  $('#go').onclick = () => { const x = combine(st, r, b); if (x.ok) { pick = []; done(x); } else { bad(); comb(x.msg); } };
}
function hint(n) {
  const has = l => st.hints.includes(n + ':' + l), was = back; open = n;
  sheet(`<h3>${n}번 ${C[n].title}</h3>${[0, 1].map(l => has(l) ? `<p class="hint">${C[n].hints[l]}</p>` : l === 0 || has(0) ? `<button class="btn" data-l="${l}">${l ? '답에 가까운 힌트 보기' : '작은 힌트 보기'}</button>` : '').join('')}<p class="small">힌트를 네 번 볼 때마다 별이 하나 줄어요. 지금까지 ${st.hints.length}번 봤어요.</p><button class="btn ghost" id="bk">카드로 돌아가기</button>`);
  $$('#card [data-l]').forEach(b => b.onclick = () => { useHint(st, n, +b.dataset.l); save(); hint(n); });
  $('#bk').onclick = () => { back = was; view(n); };
}
$('#hintbtn').onclick = () => { open = null; back = null; sheet(`<h3>어떤 카드가 막혔나요?</h3><div class="cols">${[...st.table].reverse().map(n => `<button class="pick t-${C[n].type}" data-p="${n}"><span class="num">${n}</span>${C[n].title}</button>`).join('')}</div><button class="btn ghost" data-a="close">테이블로</button>`); $$('#card [data-p]').forEach(b => b.onclick = () => hint(+b.dataset.p)); };

// ── 멈춤, 끝, 시작
function halt() { if (!st || st.won) return; pause(st, now()); save(); tick(); $('#pause').hidden = false; }
$('#pausebtn').onclick = halt;
$('#resumebtn').onclick = () => { resume(st, now()); $('#pause').hidden = true; save(); tick(); };
$('#homebtn').onclick = () => { $('#pause').hidden = true; save(); intro(); };
document.addEventListener('visibilitychange', () => { if (document.hidden && !$('#game').hidden) halt(); });
function finish() {
  closeAll(); const s = stars(st, now()), used = st.wonMs;
  $('#endart').innerHTML = ART.ending(); $('#stars').textContent = '★'.repeat(s) + '☆'.repeat(5 - s); $('#stars').setAttribute('aria-label', `별 ${s}개`);
  $('#res').innerHTML = `<div><b>${fmt(used)}</b>걸린 시간</div><div><b>${+(st.penalty / 60).toFixed(1)}분</b>벌칙</div><div><b>${st.hints.length}번</b>힌트</div>`;
  $('#endmsg').textContent = used <= LIMIT_MS ? G.win : G.late;
  show('end'); [0, .9, 1.8].forEach(bellS); wipe();
}
$('#again').onclick = () => { wipe(); intro(); };
$('#startbtn').onclick = () => { wipe(); st = newState(now()); start(st); lastPen = 0; enter(); view(1, true); };
$('#resume').onclick = () => { const d = load(); if (!d) return intro(); st = d.st; sound = d.sound !== false; lastPen = st.penalty; snd(); st.runFrom = now(); resume(st, now()); enter(); };
function snd() { $('#soundbtn').textContent = sound ? '소리 켬' : '소리 끔'; $('#soundbtn').setAttribute('aria-pressed', sound); }
$('#soundbtn').onclick = () => { sound = !sound; snd(); save(); click(); };
$('#hero').innerHTML = ART.poster(); intro();
// 새 판이 올라와 페이지가 다시 열려도 하던 게임을 이어 가요
let booted = false;
const boot = d => { if (booted || st) return; booted = true; if (d && d.st && d.st.v === 1 && !d.st.won) { st = d.st; sound = d.sound !== false; lastPen = st.penalty; snd(); enter(); $('#pause').hidden = !st.paused; } };
try { window.claude?.hot?.snapshot?.(() => ({ st, sound })); if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data); } catch (e) { console.warn(e); }
}
