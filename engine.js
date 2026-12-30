// 카드 방탈출 엔진 (화면과 분리된 순수 로직). 시나리오 데이터는 scn_*.js에 있어요.
'use strict';

const LIMIT_MS = 60 * 60 * 1000;
const WRONG_PENALTY = 60; // 틀린 코드·기계 조작
const SCENARIOS = {};
function addScenario(s) { SCENARIOS[s.id] = s; }

// 카드 종류: scene 장소, red 빨강, blue 파랑, grey 회색 정보, machine 초록 기계,
//           code 노랑 코드, result 결과, penalty 벌칙
const scn = st => SCENARIOS[st.sid || 'storm'];
const cardsOf = st => scn(st).cards;

function newState(now, sid = 'storm') {
  return { v: 1, sid, table: [], seen: [], discarded: [], penalty: 0, hints: [], log: [],
    activeMs: 0, runFrom: now, paused: false, won: false, wonMs: 0, wrong: 0 };
}

function elapsed(st, now) {
  if (st.won) return st.wonMs;
  return st.activeMs + (st.paused || st.runFrom == null ? 0 : now - st.runFrom) + st.penalty * 1000;
}
function timeLeft(st, now) { return LIMIT_MS - elapsed(st, now); }
function pause(st, now) { if (st.paused || st.won) return; st.activeMs += now - st.runFrom; st.paused = true; st.runFrom = null; }
function resume(st, now) { if (!st.paused || st.won) return; st.paused = false; st.runFrom = now; }

const onTable = (st, n) => st.table.includes(n);
const seen = (st, n) => st.seen.includes(n);

function reveal(st, n, out) {
  if (seen(st, n)) return;
  const c = cardsOf(st)[n];
  st.seen.push(n);
  if (c.type === 'penalty') { st.penalty += c.penalty; out.push({ kind: 'penalty', n }); return; }
  st.table.push(n);
  out.push({ kind: 'card', n });
  for (const d of c.discards || []) discard(st, d);
  for (const r of c.reveals || []) reveal(st, r, out);
}
function discard(st, n) {
  st.table = st.table.filter(x => x !== n);
  if (!st.discarded.includes(n)) st.discarded.push(n);
}

function start(st) { const out = []; reveal(st, scn(st).startCard || 1, out); return out; }

function visibleNumbers(st) {
  const s = new Set(), C = cardsOf(st);
  for (const n of st.table) for (const l of C[n].links || []) s.add(l);
  return s;
}

// 번호로 카드 가져오기
function pull(st, n) {
  n = Number(n);
  const C = cardsOf(st);
  if (!C[n] || !visibleNumbers(st).has(n)) {
    if (seen(st, n)) return { ok: false, msg: `${n}번은 이미 쓴 카드예요.` };
    return { ok: false, msg: `${n}번은 지금 테이블 어디에도 보이지 않아요. 그림을 더 살펴보세요.` };
  }
  if (seen(st, n)) return { ok: false, msg: `${n}번은 이미 펼쳐 놓았어요.`, n };
  const out = []; reveal(st, n, out);
  return { ok: true, out };
}

function combine(st, a, b) {
  a = Number(a); b = Number(b);
  const C = cardsOf(st), S = scn(st);
  if (!onTable(st, a) || !onTable(st, b) || a === b) return { ok: false, msg: '테이블에 있는 서로 다른 카드 두 장을 골라요.' };
  const types = [C[a].type, C[b].type].sort().join();
  if (types !== 'blue,red') return { ok: false, msg: '빨강 카드 한 장과 파랑 카드 한 장만 결합할 수 있어요.' };
  const key = [a, b].sort((x, y) => x - y).join('+');
  const sum = a + b;
  const res = S.combos[key] || S.penaltyCombos[key];
  if (!res) return { ok: false, sum, msg: `${a} + ${b} = ${sum}. 그런 번호의 카드는 없어요. 이 둘은 서로 맞지 않나 봐요.` };
  if (seen(st, res)) return { ok: false, sum, msg: `${a} + ${b} = ${sum}. 이미 해 본 조합이에요.` };
  const out = []; reveal(st, res, out);
  return { ok: true, sum, out };
}

function enterCode(st, n, val) {
  const c = cardsOf(st)[n];
  if (!onTable(st, n) || c.type !== 'code') return { ok: false, msg: '코드를 넣을 수 없는 카드예요.' };
  if (String(val) === c.code) { const out = []; reveal(st, c.onSolve, out); return { ok: true, out }; }
  st.penalty += WRONG_PENALTY; st.wrong++;
  return { ok: false, wrong: true, msg: (c.wrongMsg || '딸깍… 열리지 않아요.') + ' 1분이 깎였어요.' };
}

// 기계 조작. val은 기계마다 달라요(방향 번호, 숫자 문자열, 선택 목록 등).
function operate(st, n, val, now) {
  const c = cardsOf(st)[n];
  if (!onTable(st, n) || c.type !== 'machine') return { ok: false, msg: '조작할 수 없어요.' };
  if (c.needs && !c.needs.every(x => seen(st, x))) return { ok: false, msg: c.needsMsg || '아직 쓸 수 없어요.' };
  if (c.answer === undefined) return { ok: true, play: true }; // 듣기·보기만 하는 기계
  if (String(val) === String(c.answer)) {
    if (c.win) { win(st, now); return { ok: true, win: true }; }
    const out = []; reveal(st, c.onSolve, out); return { ok: true, out };
  }
  st.penalty += WRONG_PENALTY; st.wrong++;
  const m = typeof c.wrongMsg === 'function' ? c.wrongMsg(val) : (c.wrongMsg || '아무 일도 일어나지 않았어요.');
  return { ok: false, wrong: true, msg: m + ' 1분이 깎였어요.' };
}

function win(st, now) { st.won = true; st.wonMs = st.activeMs + (st.paused ? 0 : now - st.runFrom) + st.penalty * 1000; }

function useHint(st, n, level) {
  const id = n + ':' + level;
  if (!st.hints.includes(id)) st.hints.push(id);
  return (cardsOf(st)[n].hints || [])[level] || '이 카드는 이야기를 알려 줄 뿐이에요.';
}

function stars(st, now) {
  const left = timeLeft(st, now) / 60000;
  let s = left >= 20 ? 5 : left >= 10 ? 4 : left >= 0 ? 3 : 2;
  s -= Math.floor(st.hints.length / 3);
  return Math.max(1, s);
}

const ENGINE = { LIMIT_MS, SCENARIOS, addScenario, scn, cardsOf, newState, elapsed, timeLeft, pause, resume,
  start, pull, combine, enterCode, operate, win, useHint, stars, visibleNumbers, onTable, seen };
if (typeof module !== 'undefined') module.exports = ENGINE;
