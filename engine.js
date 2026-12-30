// 폭풍의 언덕: 카드 방탈출 엔진 (화면과 분리된 순수 로직)
'use strict';

const LIMIT_MS = 60 * 60 * 1000;

// type: scene 장소, red 빨강 물건, blue 파랑 물건, grey 회색 정보, machine 초록 기계,
//       code 노랑 코드, result 결과, penalty 벌칙
const CARDS = {
  1: { type: 'scene', title: '관측소 현관', art: 'hall',
    text: '비바람에 떠밀려 들어온 낡은 현관. 물이 뚝뚝 떨어지는 우산꽂이, 김이 잔뜩 서린 창문, 2층으로 가는 철문, 멈춘 벽시계가 보여요. 구석에는 지하로 내려가는 계단이 있어요.',
    links: [14, 22, 35, 48, 3],
    hints: ['빨강과 파랑 카드가 하나씩 보이나요? 둘을 결합할 수 있어요.', '갈고리 우산(14)과 철문(35)을 결합해 보세요.'] },
  14: { type: 'red', title: '갈고리 우산', art: 'umbrella',
    text: '손잡이가 갈고리처럼 휘어진 길쭉한 장우산이에요.',
    hints: ['갈고리는 무언가를 걸어 당기기 좋아요.', '철문(35)과 결합하세요.'] },
  35: { type: 'blue', title: '걸쇠 잠긴 철문', art: 'door',
    text: '2층 계단으로 가는 철문이에요. 문 꼭대기에 걸쇠가 걸려 있는데, 너무 높아서 손이 닿지 않아요.',
    hints: ['손이 닿지 않으면 긴 물건을 써 보세요.', '갈고리 우산(14)과 결합하세요.'] },
  48: { type: 'grey', title: '멈춘 벽시계', art: 'clock',
    text: '유리에 금이 간 채 멈춰 있어요. 폭풍이 시작된 순간 벼락 소리에 멈춘 걸까요?',
    hints: ['지금 당장 쓰이지는 않아요. 멈춘 시각을 잘 기억해 두세요.', '10시 30분. 짧은 바늘은 10과 11 사이를 가리켜요. 나중에 "방향"과 이어져요.'] },
  22: { type: 'machine', machine: 'fog', title: '김 서린 창문', art: 'window',
    text: '창문에 김이 하얗게 서려 있어요. 손가락으로 문질러 닦을 수 있어요. 손을 떼면 김이 다시 서려요.',
    hints: ['카드를 열고 창문을 손가락으로 문질러 보세요. 글씨가 뒤집혀 있어요.', '거울에 비추거나 오른쪽부터 읽어 보세요. "바람개비는 시계가 멈춘 그 순간 짧은 바늘을 따른다. 12시는 북쪽."'] },
  3: { type: 'scene', title: '깜깜한 지하실', art: 'basement', dark: true,
    text: '전기가 나간 지하실은 한 치 앞도 안 보여요. 천장 가까이 난 좁은 창으로 이따금 번개가 비쳐요.',
    links: [60, 17, 18],
    hints: ['카드를 열어 둔 채 잠시 기다리면 번개가 쳐요. 그 순간을 놓치지 마세요.', '번개가 치면 발전기(60), 크랭크 손잡이(17), 끊어진 전선(18)이 보여요.'] },
  60: { type: 'blue', title: '수동 발전기', art: 'generator',
    text: '비상용 수동 발전기예요. 옆구리에 손잡이를 끼우는 구멍이 비어 있어요.',
    hints: ['돌릴 손잡이가 필요해요.', '크랭크 손잡이(17)와 결합하세요. 전선은 위험해요.'] },
  17: { type: 'red', title: '크랭크 손잡이', art: 'crank',
    text: 'ㄱ자로 꺾인 쇠 손잡이예요. 끝이 육각형이에요.',
    hints: ['어딘가에 끼워서 돌리는 손잡이예요.', '수동 발전기(60)와 결합하세요.'] },
  18: { type: 'red', title: '끊어진 전선', art: 'wire',
    text: '물웅덩이 옆에 끊어진 전선이 늘어져 있어요. 끝에서 파란 불꽃이 튀어요.',
    hints: ['전선은 함부로 만지면 안 돼요.', '이 카드는 쓸 데가 없어요. 결합하면 벌칙이에요.'] },
  49: { type: 'result', title: '열린 철문', art: 'opendoor',
    text: '우산 갈고리를 걸쇠에 걸어 끌어내리자 철문이 삐걱 열렸어요. 계단 위로 2층 관측실이 보여요.',
    reveals: [2], discards: [14, 35] },
  77: { type: 'result', title: '발전기 가동', art: 'power',
    text: '크랭크를 끼워 힘껏 돌리자 발전기가 덜덜거리며 깨어났어요. 관측소 곳곳에 희미한 불이 들어와요. 이제 전기 기계를 쓸 수 있어요.',
    discards: [17, 60] },
  2: { type: 'scene', title: '2층 관측실', art: 'office',
    text: '책상 위에 관측 일지와 테이프 녹음기가 있어요. 벽에는 커다란 기압계, 천장에는 사다리로 올라가는 지붕 해치가 있어요. 해치에는 숫자 자물쇠가 달려 있어요.',
    links: [53, 27, 16, 41],
    hints: ['지붕 해치(41)의 비밀번호는 이 방 안에 있어요.', '관측 일지(53)의 메모와 기압계(16)를 함께 보세요.'] },
  53: { type: 'grey', title: '관측 일지', art: 'log', hidden: [64],
    text: '마지막으로 쓴 관측 일지예요. 아래에 관측소장의 메모가 있어요.',
    hints: ['메모의 "꼬리"는 숫자의 끝자리예요. 그리고 책장 귀퉁이를 자세히 보세요.', '천둥번개 친 날(19일 997, 21일 984, 23일 992)의 끝자리 7, 4, 2에 오늘 기압의 끝자리를 이어 붙여요. 귀퉁이 연필 숫자 64도 가져오세요.'],
    links: [64] },
  64: { type: 'grey', title: '모스 부호 숫자표', art: 'morse',
    text: '일지 뒷장에 연필로 그려 둔 표예요. 점(짧게)과 선(길게)으로 숫자를 나타내요.',
    hints: ['소리나 불빛이 길고 짧게 나오는 기계에 써요.', '점은 짧게, 선은 길게예요. 한 숫자는 늘 다섯 칸이에요.'] },
  16: { type: 'grey', title: '기압계', art: 'barometer',
    text: '놋쇠 테두리의 아날로그 기압계예요. 빨간 바늘은 지금 기압, 놋쇠 바늘은 어제 맞춰 둔 기압이에요. 단위는 hPa.',
    hints: ['큰 눈금은 10, 작은 눈금은 2씩이에요. 놋쇠 바늘(어제)은 일지와 같아요.', '빨간 바늘은 978을 가리켜요.'] },
  27: { type: 'machine', machine: 'tape', title: '테이프 녹음기', art: 'tape',
    text: '카세트테이프가 꽂혀 있어요. 라벨에는 "구조대 호출 주파수 — 잊지 않게 녹음해 둠".',
    hints: ['전기가 들어와야 재생돼요. 소리와 불빛이 길고 짧게 깜빡여요.', '모스 부호 숫자표(64)로 풀면 1, 4, 5. 주파수는 145예요.'] },
  41: { type: 'code', code: '7428', title: '지붕 해치 자물쇠', art: 'hatch',
    text: '네 자리 숫자 자물쇠가 걸린 지붕 해치예요. 자물쇠 옆에 "번개는 꼬리로 기억한다"라고 새겨져 있어요.',
    hints: ['관측 일지(53) 아래의 메모를 따라 네 자리를 만들어요.', '정답은 7428이에요.'] },
  42: { type: 'result', title: '열린 해치', art: 'openhatch',
    text: '철컥! 해치가 열리자 비바람이 쏟아져 들어와요. 사다리를 타고 지붕으로 올라가요.',
    reveals: [4], discards: [41] },
  4: { type: 'scene', title: '폭풍 치는 지붕', art: 'roof',
    text: '몸이 휘청일 만큼 바람이 세요. 녹슨 풍향계와 안테나가 달린 낡은 송신기가 있어요.',
    links: [55, 70],
    hints: ['풍향계(55)를 맞추면 무언가 나와요.', '방향 단서는 현관 창문(22)의 글씨와 벽시계(48)에 있어요.'] },
  55: { type: 'machine', machine: 'vane', answer: 7, title: '녹슨 풍향계', art: 'vane',
    text: '화살표를 돌려 한 방향에 고정할 수 있어요. 받침대에 작은 서랍 같은 홈이 보여요.',
    hints: ['현관 창문(22)의 글씨와 벽시계(48)를 떠올려 보세요.', '10시 30분의 짧은 바늘은 북서쪽이에요. 북서로 고정하세요.'] },
  66: { type: 'result', title: '받침대 속 비밀 칸', art: 'drawer',
    text: '풍향계가 북서를 가리키자 받침대에서 딸깍 소리가 나며 작은 칸이 열렸어요. 기름종이에 싼 부품이 들어 있어요.',
    reveals: [23], discards: [55] },
  23: { type: 'red', title: '수정 진동자', art: 'crystal',
    text: '"송신기 예비 부품"이라고 적힌 작은 금속 부품이에요.',
    hints: ['송신기 부품이에요.', '낡은 송신기(70)와 결합하세요.'] },
  70: { type: 'blue', title: '낡은 송신기', art: 'radio',
    text: '안테나가 달린 무전 송신기예요. 뒤판을 열어 보니 부품 하나가 빠진 자리가 있어요.',
    hints: ['빠진 부품을 찾아야 해요.', '수정 진동자(23)와 결합하세요.'] },
  93: { type: 'machine', machine: 'freq', answer: '145', title: '고친 송신기', art: 'radio2',
    text: '부품을 끼우자 다이얼 불빛이 깜빡여요. 주파수 세 자리를 맞추고 송신 버튼을 누르면 돼요.',
    discards: [23, 70],
    hints: ['전기가 들어와 있어야 하고, 주파수는 테이프에 녹음돼 있어요.', '주파수를 145에 맞추고 송신하세요.'] },
  78: { type: 'penalty', penalty: 180, title: '감전!', art: 'shock',
    text: '물웅덩이 옆 전선을 발전기에 대려다 찌릿! 한참 동안 손이 저려요.' },
  52: { type: 'penalty', penalty: 60, title: '손목을 삐끗', art: 'ouch',
    text: '크랭크로 철문을 억지로 비틀다가 손목만 삐끗했어요.' },
  88: { type: 'penalty', penalty: 120, title: '합선', art: 'shock',
    text: '끊어진 전선을 송신기에 대자 펑! 연기가 나요. 다행히 고장 나진 않았지만 놀란 가슴을 진정시켜야 해요.' },
};

const COMBOS = { '14+35': 49, '17+60': 77, '23+70': 93 };
const PENALTY_COMBOS = { '17+35': 52, '18+60': 78, '18+70': 88 };
const WRONG_PENALTY = 60; // 틀린 코드·기계 조작
const DIRS = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'];

function newState(now) {
  return { v: 1, table: [], seen: [], discarded: [], penalty: 0, hints: [], log: [],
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
const hasPower = st => seen(st, 77);

function reveal(st, n, out) {
  if (seen(st, n)) return;
  const c = CARDS[n];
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

function start(st) { const out = []; reveal(st, 1, out); return out; }

function visibleNumbers(st) {
  const s = new Set();
  for (const n of st.table) for (const l of CARDS[n].links || []) s.add(l);
  return s;
}

// 번호로 카드 가져오기
function pull(st, n) {
  n = Number(n);
  if (!CARDS[n] || !visibleNumbers(st).has(n)) {
    if (seen(st, n)) return { ok: false, msg: `${n}번은 이미 쓴 카드예요.` };
    return { ok: false, msg: `${n}번은 지금 테이블 어디에도 보이지 않아요. 그림을 더 살펴보세요.` };
  }
  if (seen(st, n)) return { ok: false, msg: `${n}번은 이미 펼쳐 놓았어요.`, n };
  const out = []; reveal(st, n, out);
  return { ok: true, out };
}

function combine(st, a, b) {
  a = Number(a); b = Number(b);
  if (!onTable(st, a) || !onTable(st, b) || a === b) return { ok: false, msg: '테이블에 있는 서로 다른 카드 두 장을 골라요.' };
  const ta = CARDS[a].type, tb = CARDS[b].type;
  const types = [ta, tb].sort().join();
  if (types !== 'blue,red') return { ok: false, msg: '빨강 카드 한 장과 파랑 카드 한 장만 결합할 수 있어요.' };
  const key = [a, b].sort((x, y) => x - y).join('+');
  const sum = a + b;
  const res = COMBOS[key] || PENALTY_COMBOS[key];
  if (!res) return { ok: false, sum, msg: `${a} + ${b} = ${sum}. 그런 번호의 카드는 없어요. 이 둘은 서로 맞지 않나 봐요.` };
  const out = []; reveal(st, res, out);
  return { ok: true, sum, out };
}

function enterCode(st, n, val) {
  const c = CARDS[n];
  if (!onTable(st, n) || c.type !== 'code') return { ok: false, msg: '코드를 넣을 수 없는 카드예요.' };
  if (String(val) === c.code) { const out = []; reveal(st, 42, out); return { ok: true, out }; }
  st.penalty += WRONG_PENALTY; st.wrong++;
  return { ok: false, wrong: true, msg: `딸깍… 열리지 않아요. 1분이 깎였어요.` };
}

function operate(st, n, val, now) {
  const c = CARDS[n];
  if (!onTable(st, n) || c.type !== 'machine') return { ok: false, msg: '조작할 수 없어요.' };
  if (c.machine === 'vane') {
    if (Number(val) === c.answer) { const out = []; reveal(st, 66, out); return { ok: true, out }; }
    st.penalty += WRONG_PENALTY; st.wrong++;
    return { ok: false, wrong: true, msg: `${DIRS[val] || '그'}쪽으로 고정하자 돌풍에 바람개비가 휙 돌아가 버렸어요. 1분이 깎였어요.` };
  }
  if (c.machine === 'freq') {
    if (!hasPower(st)) return { ok: false, msg: '다이얼에 불이 들어오지 않아요. 송신하려면 전기가 필요해요.' };
    if (String(val) === c.answer) {
      win(st, now);
      return { ok: true, win: true };
    }
    st.penalty += WRONG_PENALTY; st.wrong++;
    return { ok: false, wrong: true, msg: `${val} 주파수에서는 지직거리는 잡음뿐이에요. 1분이 깎였어요.` };
  }
  if (c.machine === 'tape') {
    if (!hasPower(st)) return { ok: false, msg: '전원 램프가 꺼져 있어요. 전기가 들어와야 재생돼요.' };
    return { ok: true, play: true };
  }
  return { ok: true };
}

// 승리 시각을 정확히 남기기 위해 화면 쪽에서 now를 넘길 수 있게
function win(st, now) { st.won = true; st.wonMs = st.activeMs + (st.paused ? 0 : now - st.runFrom) + st.penalty * 1000; }

function useHint(st, n, level) {
  const id = n + ':' + level;
  if (!st.hints.includes(id)) st.hints.push(id);
  return (CARDS[n].hints || [])[level] || '이 카드는 이야기를 알려 줄 뿐이에요.';
}

function stars(st, now) {
  const left = timeLeft(st, now) / 60000;
  let s = left >= 20 ? 5 : left >= 10 ? 4 : left >= 0 ? 3 : 2;
  s -= Math.floor(st.hints.length / 3);
  return Math.max(1, s);
}

const ENGINE = { LIMIT_MS, CARDS, COMBOS, PENALTY_COMBOS, DIRS, newState, elapsed, timeLeft, pause, resume,
  start, pull, combine, enterCode, operate, win, useHint, stars, visibleNumbers, hasPower, onTable, seen };
if (typeof module !== 'undefined') module.exports = ENGINE;
