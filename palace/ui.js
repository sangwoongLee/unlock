// 멈춘 밤의 궁궐: 화면
'use strict';
{
const C = CARDS, KEY = 'moon-palace-save-v1';
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const NAME = { red: '빨강 물건', blue: '파랑 물건', grey: '단서', machine: '장치', code: '자물쇠', scene: '장소', doll: '인형', result: '결과', penalty: '벌칙' };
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
const bellS = (w = 0) => [196, 392, 523, 784].forEach((f, i) => tone(f, 2.4 - i * .4, .16 / (i + 1), 'sine', 0, w));
const drumS = i => { if (i < 2) tone(130, .32, .5, 'sine', 60); if (i === 0 || i === 2) tone(620, .07, .2, 'square', 300); if (i === 3) [0, .07, .14, .21].forEach(w => tone(600, .05, .13, 'square', 320, w)); };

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
  $('#table').innerHTML = L.map(n => `<button class="tile t-${C[n].type}" data-n="${n}" aria-label="${n}번 ${C[n].title}">${C[n].dark ? sv(T(200, 142, 26, '캄캄해요', '#a4825f'), '#0d0705') : ART[n](st)}<span class="h"><span class="num">${n}</span>${C[n].title}</span></button>`).join('');
  $('#dolls').innerHTML = '<span>되찾은 인형</span>' + DOLLS.map((d, i) => `<b class="${seen(st, d) ? 'on' : ''}">${['종', '북', '징'][i]}</b>`).join('') + `<span>본 카드 ${st.seen.length}장</span>`;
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
  const c = C[n], M = MACH[c.type === 'code' ? 'code' : c.machine]; open = n;
  const canBack = !queue.length && back && back !== n && onTable(st, back);
  const art = c.dark ? `<div class="art torch" id="torch">${ART[n]()}<div class="dk"></div></div><p class="small c">등불을 끌어서 비추고, 밝아진 번호를 누르세요.</p>` : M && M.own ? '' : `<div class="art">${ART[n](st)}</div>`;
  sheet(`<div class="ch t-${c.type}"><span class="num">${n}</span><div><h3>${c.title}</h3><small>${NAME[c.type]}</small></div>${isNew ? `<span class="new">${c.type === 'penalty' ? '벌칙 카드' : '새 카드'}</span>` : ''}</div>
    ${art}<p>${n === 8 && seen(st, 99) ? (seen(st, 93) ? '인형 셋이 제자리에 섰고 물도 흘러요. 이제 경과 짐승을 맞추고 종을 칠 차례예요.' : '인형 셋이 제자리에 섰어요. 이제 관천대에서 물을 채우고 때를 알아내야 해요.') : c.text}</p>${c.type === 'penalty' ? `<p class="pen">−${c.penalty / 60}분</p>` : ''}<div id="mach"></div>${MSG}
    ${c.type === 'red' || c.type === 'blue' ? '<button class="btn" data-a="comb">다른 카드와 결합하기</button>' : ''}
    <div class="row">${c.hints ? '<button class="btn ghost" data-a="hint">힌트</button>' : ''}${canBack ? `<button class="btn ghost" data-a="back">${C[back].title}</button>` : ''}<button class="btn ghost" data-a="close">${queue.length ? '다음 카드' : '테이블로'}</button></div>`);
  if (M) M(n, c, $('#mach'));
  if (c.dark) torch();
}
$('#card').addEventListener('click', e => {
  const a = e.target.closest('[data-a]');
  if (a) return ({ close, back: goBack, hint: () => hint(open), comb: () => { pick = [open]; comb(); } })[a.dataset.a]();
  const g = e.target.closest('.art [data-n]'); if (!g || !st || open == null) return;
  if (C[open].dark && !lit) return;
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
// 등불: 손가락을 따라 밝아져요. 이미 밝혀 둔 번호만 누를 수 있어요
let lit = false, torchAt = [.5, .5];
function torch() {
  const b = $('#torch'), put = () => { b.style.setProperty('--r', b.clientWidth + 'px'); b.style.setProperty('--x', torchAt[0] * 100 + '%'); b.style.setProperty('--y', torchAt[1] * 100 + '%'); }; put();
  const at = e => { const r = b.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r.height / r.width]; };
  b.onpointerdown = e => { const [x, y, k] = at(e); lit = e.pointerType === 'mouse' || Math.hypot(x - torchAt[0], (y - torchAt[1]) * k) < .15; torchAt = [x, y]; put(); };
  b.onpointermove = e => { if (e.pointerType !== 'mouse' && !e.buttons && e.pointerType !== 'touch') return; torchAt = at(e).slice(0, 2); put(); };
}

// ── 장치 (own: 그림 대신 장치가 화면을 채워요)
const mem = (n, init) => st.m[n] = st.m[n] || init;
const MACH = {
  lamps(n, c, m) {
    let a = mem(n, [0, 0, 0, 0, 0, 0]);
    const draw = () => { m.innerHTML = `<div class="art">${sv(R(0, 0, 400, 260, '#5a2119') + R(199, 0, 3, 260, '#2b0f0b') + R(0, 34, 400, 9, TEAL) + a.map((v, i) => `<g class="tap" data-i="${i}" role="button" aria-label="${i + 1}번째 초롱 ${v ? '켜짐' : '꺼짐'}"><rect x="${i * 66 + 2}" y="44" width="66" height="180" fill="transparent"/>${lantern(35 + i * 66, 128, v, 1.75)}</g>`).join(''))}</div><button class="btn ghost" id="off" style="width:100%;margin-top:10px">모두 끄기</button>`;
      m.querySelectorAll('.tap').forEach(g => g.onclick = () => { a = st.m[n] = pressLamp(a, +g.dataset.i); click(); draw(); if (a.join() === c.goal.join()) timers.push(setTimeout(() => attempt(n, a), 550)); else save(); });
      $('#off').onclick = () => { a = st.m[n] = [0, 0, 0, 0, 0, 0]; draw(); }; };
    draw();
  },
  zodiac(n, c, m) {
    let v = mem(n, 0); if (typeof v !== 'number') v = 0;
    const draw = () => { m.innerHTML = `<div class="art">${sv(R(0, 0, 400, 260, '#2f5e54') + `<g transform="rotate(${-v * 30} 200 136)">` + wheel(200, 136, 112, 0, () => '') + rep(12, i => { const t = i * 30 * Math.PI / 180, x = 200 + 85 * Math.sin(t), y = 136 - 85 * Math.cos(t); return `<g transform="rotate(${v * 30} ${x} ${y})">${T(x.toFixed(1), (y + 5).toFixed(1), 14, ANIMALS[i], i === v ? RED : INK, 'middle', 900)}</g>`; }) + '</g>' + P('M200 34 L188 10 H212Z', GOLD) + T(200, 143, 20, ANIMALS[v], '#fff', 'middle', 900))}</div>
      <div class="row" style="margin-top:10px"><button class="key" data-d="-1" aria-label="이전 짐승">◀</button><button class="key" data-d="1" aria-label="다음 짐승">▶</button><button class="key go" data-d="0" style="flex-basis:100%">${ANIMALS[v]}에 맞추고 열기</button></div>`;
      m.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = +b.dataset.d; if (!d) return attempt(n, v); v = st.m[n] = (v + d + 12) % 12; click(); draw(); m.querySelector(`[data-d="${d}"]`).focus({ preventScroll: true }); }); };
    draw();
  },
  keys(n, c, m) {
    let s = []; const L = c.drum ? 5 : 4;
    m.innerHTML = `<div class="seq" id="seq"></div><div class="bigkeys" style="margin:10px 0">${c.keys.map((k, i) => `<button data-i="${i}" class="${k.n === '백' ? 'dark' : ''}" style="background:${k.c}">${k.n}<small>${k.s}</small></button>`).join('')}</div><div class="row"><button class="key sm" id="del">하나 지우기</button><button class="key go" id="go">${c.go}</button></div>`;
    const draw = () => { $('#seq').innerHTML = rep(L, i => s[i] == null ? `<i class="e">${i + 1}</i>` : `<i class="${c.keys[s[i]].n === '백' ? 'dark' : ''}" style="background:${c.keys[s[i]].c}">${c.keys[s[i]].n}</i>`); }; draw();
    m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { c.drum ? drumS(+b.dataset.i) : click(); if (s.length < L) s.push(+b.dataset.i); draw(); });
    $('#del').onclick = () => { s.pop(); draw(); };
    $('#go').onclick = () => { if (s.length < L) return say(`${L}칸을 모두 채워 주세요.`, true); if (!attempt(n, s.map(i => c.keys[i].n).join(''))) { s = []; draw(); } };
  },
  scale(n, c, m) {
    const v = mem(n, [0, 5]);
    const draw = () => { const [name, w, col] = c.items[v[0]], d = Math.sign(w - v[1]), a = -d * 9, k = a * Math.PI / 180, lx = 200 - 118 * Math.cos(k), ly = 66 - 118 * Math.sin(k), rx = 200 + 118 * Math.cos(k), ry = 66 + 118 * Math.sin(k);
      const pan = (x, y, inner) => P(`M${x} ${y} L${x - 38} ${y + 82} M${x} ${y} L${x + 38} ${y + 82}`, 'none', '#caa15a', 2.5) + inner(x, y + 82) + P(`M${x - 48} ${y + 82} h96 q-8 24 -48 24 q-40 0 -48 -24Z`, '#a7853b');
      m.innerHTML = `<div class="art">${sv(R(0, 226, 400, 34, WOOD) + R(192, 60, 16, 166, GOLD) + R(150, 220, 100, 12, '#94691c', 4) + P(`M${lx} ${ly} L${rx} ${ry}`, 'none', '#c99a35', 9) + O(200, 64, 11, GOLD) + pan(lx, ly, (x, y) => O(x, y - 20, 23, col) + R(x - 9, y - 50, 18, 9, '#caa15a') + T(x, y - 14, 17, name, name === '쌀' ? INK : '#fff', 'middle', 900)) + pan(rx, ry, (x, y) => R(x - 22, y - 36, 44, 36, '#59606c', 4) + T(x, y - 11, 19, v[1] + '냥', '#fff', 'middle', 900)), '#4a2d22')}</div>
      <p class="c" style="font-weight:900;margin:8px 0" role="status">${d ? (d > 0 ? `${name} 쪽이 더 무거워요` : '추 쪽이 더 무거워요') : '딱 수평이에요!'}</p>
      <div class="row" style="flex-wrap:nowrap">${c.items.map((t, i) => `<button class="pick ${i === v[0] ? 'on' : ''}" style="--c:${t[2]};flex:1;justify-content:center" data-i="${i}">${t[0]}</button>`).join('')}</div>
      <div class="row" style="margin-top:8px;flex-wrap:nowrap"><button class="key sm" data-w="-1">추 가볍게</button><button class="key sm" data-w="1">추 무겁게</button></div>`;
      m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { v[0] = +b.dataset.i; v[1] = 5; click(); draw(); });
      m.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { v[1] = Math.min(9, Math.max(1, v[1] + +b.dataset.w)); click(); draw(); }); };
    draw();
  },
  overlay(n, c, m) {
    // 홀수 줄무늬와 짝수 줄무늬로 나눈 글씨. 어긋난 만큼 서로 반대로 밀려요
    const g = 'repeating-linear-gradient(90deg,#000 0 9px,transparent 9px 18px)', h = 'repeating-linear-gradient(90deg,transparent 0 9px,#000 9px 18px)';
    m.innerHTML = `<div class="ov" aria-label="겹친 조리서 글씨"><div class="w" style="--m:${g}">${c.word}</div><div class="w" id="o2" style="--m:${h}">${c.word}</div></div><p class="small c">겹친 종이 밀기</p><input type="range" id="rg" min="0" max="100" value="${mem(n, [8])[0]}" aria-label="겹친 종이 밀기">`;
    const f = () => { const v = +$('#rg').value; st.m[n] = [v]; const d = v - 71; $('#o2').style.transform = Math.abs(d) <= 2 ? 'none' : `translateX(${d * 1.6}px)`; }; $('#rg').oninput = f; f();
  },
  stones(n, c, m) {
    const v = [];
    const draw = () => { m.innerHTML = `<div class="art">${sv(waves(20) + waves(140) + rep(5, r => { const y = 226 - r * 48; return c.rows[r].split('').map((p, i) => { const x = 90 + i * 110, on = v[r] === p; return `<g class="tap" data-r="${r}" data-p="${p}" role="button" aria-label="${r + 1}번째 줄 ${i + 1}번째 돌"><rect x="${x - 52}" y="${y - 23}" width="104" height="46" fill="transparent"/><ellipse cx="${x}" cy="${y}" rx="46" ry="20" fill="${on ? GOLD : r === v.length ? '#c3c8cf' : '#7f868f'}"/>${moonP(x, y, 15, p)}</g>`; }).join('') + T(22, y + 5, 13, r + 1, '#cfe6f5'); }) + T(378, 20, 12, '정자', '#cfe6f5') + T(378, 252, 12, '물가', '#cfe6f5'), '#2c5273')}</div><button class="key sm" id="re" style="width:100%;margin-top:10px">물가로 돌아가기</button>`;
      m.querySelectorAll('.tap').forEach(g => g.onclick = () => { if (+g.dataset.r !== v.length) return say(v.length < 5 ? `지금은 아래에서 ${v.length + 1}번째 줄을 밟을 차례예요.` : '', true); say(''); v.push(g.dataset.p); tone(300 + v.length * 60, .15, .2); draw(); if (v.length === 5) timers.push(setTimeout(() => { if (!attempt(n, v.join(''))) { v.length = 0; draw(); } }, 500)); });
      $('#re').onclick = () => { stop(); v.length = 0; draw(); }; };
    draw();
  },
  stars(n, c, m) {
    let v = [];
    const draw = () => { m.innerHTML = `<div class="art">${sv(specks(40, 255).replace(/opacity=".75"/g, 'opacity=".2"') + SKY.map((q, i) => `<g class="tap" data-i="${i}" role="button" aria-label="별 ${i + 1}"><circle cx="${q[0]}" cy="${q[1]}" r="19" fill="transparent"/>${v.includes(i) ? O(q[0], q[1], 13, 'none', `stroke="${GOLD}" stroke-width="3"`) : ''}${O(q[0], q[1], 6, v.includes(i) ? GOLD : '#ffeeb8')}</g>`).join(''), '#0b1430')}</div><p class="c" style="font-weight:700;margin:8px 0">고른 별 ${v.length} / 7</p><div class="row"><button class="key sm" id="re">다시 고르기</button><button class="key go" id="go">이 별들이에요</button></div>`;
      m.querySelectorAll('.tap').forEach(g => g.onclick = () => { const i = +g.dataset.i; if (v.includes(i)) v = v.filter(x => x !== i); else if (v.length < 7) v.push(i); else return say('일곱 개를 모두 골랐어요. 고른 별을 다시 누르면 빠져요.', true); say(''); tone(700 + i * 30, .2, .12); draw(); });
      $('#re').onclick = () => { v = []; draw(); }; $('#go').onclick = () => { if (v.length < 7) return say('별 일곱 개를 골라 주세요.', true); attempt(n, v); }; };
    draw();
  },
  jugs(n, c, m) {
    let v = mem(n, [0, 0]);
    m.innerHTML = `<div class="jugs">${[[3, 'a'], [5, 'b']].map(([q, k], i) => `<div class="jug" style="grid-template-rows:170px auto auto auto"><div class="tub" style="height:${q * 33}px"><i></i><b></b></div><span class="small">${q}되들이</span><button class="key sm" data-j="f${k}">가득 채우기</button><button class="key sm" data-j="e${k}">비우기</button></div>`).join('')}</div>
      <div class="row" style="margin:8px 0"><button class="key sm" data-j="ab">작은 통 → 큰 통</button><button class="key sm" data-j="ba">큰 통 → 작은 통</button></div><button class="key go" id="go" style="width:100%">큰 통의 물을 자격루에 붓기</button>`;
    const draw = () => m.querySelectorAll('.tub').forEach((t, i) => { t.children[0].style.height = v[i] / [3, 5][i] * 100 + '%'; t.children[1].textContent = v[i] + '되'; }); draw();
    m.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { v = st.m[n] = jug(v, b.dataset.j); tone(380, .22, .12, 'sine', 180); say(''); draw(); save(); });
    $('#go').onclick = () => attempt(n, v);
  },
  clock(n, c, m) {
    const S = [['경', ['초경', '이경', '삼경', '사경', '오경']], ['짐승', ANIMALS], ['종', ['3번', '12번', '28번', '33번', '60번']]], v = mem(n, [0, 0, 0]);
    m.innerHTML = `<div class="sel">${S.map((s, i) => `<div class="sr"><span>${s[0]}</span><button class="key" data-s="${i}:-1" aria-label="${s[0]} 이전">◀</button><b id="v${i}">${s[1][v[i]]}</b><button class="key" data-s="${i}:1" aria-label="${s[0]} 다음">▶</button></div>`).join('')}</div><button class="key go" id="go" style="width:100%;margin-top:10px">자격루 움직이기</button>`;
    m.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.s.split(':').map(Number), L = S[i][1].length; v[i] = (v[i] + d + L) % L; $('#v' + i).textContent = S[i][1][v[i]]; click(); });
    $('#go').onclick = () => attempt(n, S.map((s, i) => s[1][v[i]]).join());
  },
  code(n, c, m) { pad(m, 4, '확인', v => attempt(n, v)); },
};
for (const k of ['lamps', 'zodiac', 'scale', 'overlay', 'stones', 'stars', 'jugs']) MACH[k].own = true;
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
  $('#res').innerHTML = `<div><b>${fmt(used)}</b>걸린 시간</div><div><b>${st.penalty / 60}분</b>벌칙</div><div><b>${st.hints.length}번</b>힌트</div>`;
  $('#endmsg').textContent = (used <= LIMIT_MS ? '서른세 번의 종소리가 궁궐 가득 울려 퍼지자 멈춰 있던 달이 스르르 기울었어요.' : '많이 늦었지만, 서른세 번의 종소리에 멈춰 있던 달이 마침내 기울었어요.') + ' 닫혔던 문이 열리고 동쪽 하늘이 밝아 와요. 세 인형이 손을 흔들고, 도깨비가 담장 너머로 외쳐요. "떡 사 들고 또 와!"';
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
