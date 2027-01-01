// 카드 방탈출 공통 규칙 (화면과 분리된 순수 로직). 게임 데이터는 G에 있어요.
const LIMIT_MS = 90 * 60 * 1000, WRONG = 60;
const { cards: CARDS, dolls: DOLLS } = G;
const COMBOS = Object.fromEntries(Object.entries(G.combos).map(([k, v]) => [k.split('+').map(Number).sort((a, b) => a - b).join('+'), v]));
// 결합하면 재료를 치우고, 장치를 풀면 장치와 단서를 치워요. 빠진 힌트도 채워요
for (const [k, r] of Object.entries(COMBOS)) { const p = k.split('+').map(Number); if (CARDS[r].type !== 'penalty') { CARDS[r].drop ||= p; p.forEach((n, i) => { const h = CARDS[n].hints; if (h && !h[1]) h[1] = `"${CARDS[p[1 - i]].title}"(${p[1 - i]}) 카드와 결합하세요.`; }); } }
for (const n in CARDS) { const c = CARDS[n]; if ((c.type === 'code' || c.type === 'machine') && c.machine !== 'final') c.clear ||= [+n, ...(G.clues[n] || [])]; }
function newState(now) { return { v: 1, table: [], seen: [], gone: [], penalty: 0, hints: [], m: {}, activeMs: 0, runFrom: now, paused: false, won: false, wonMs: 0, wrong: 0 }; }
function elapsed(st, now) { return st.won ? st.wonMs : st.activeMs + (st.paused || st.runFrom == null ? 0 : now - st.runFrom) + st.penalty * 1000; }
const timeLeft = (st, now) => LIMIT_MS - elapsed(st, now);
function pause(st, now) { if (st.paused || st.won) return; st.activeMs += now - st.runFrom; st.paused = true; st.runFrom = null; }
function resume(st, now) { if (!st.paused || st.won) return; st.paused = false; st.runFrom = now; }
const onTable = (st, n) => st.table.includes(n), seen = (st, n) => st.seen.includes(n);
function discard(st, n) { st.table = st.table.filter(x => x !== n); if (!st.gone.includes(n)) st.gone.push(n); }
function reveal(st, n, out) {
  if (seen(st, n)) return;
  const c = CARDS[n]; st.seen.push(n); out.push(n);
  if (c.type === 'penalty') { st.penalty += c.penalty; return; }
  if (c.type !== 'result' && c.type !== 'doll') st.table.push(n);
  for (const d of [...(c.drop || []), ...(c.type === 'result' ? c.clear || [] : [])]) discard(st, d);
  for (const r of c.reveals || []) reveal(st, r, out);
  if (c.type === 'doll' && DOLLS.every(d => seen(st, d))) reveal(st, G.all, out);
}
function start(st) { const out = []; reveal(st, 1, out); return out; }
function visible(st) { const s = new Set(); for (const n of st.table) for (const l of CARDS[n].links || []) s.add(l); return s; }
function pull(st, n) {
  n = Number(n);
  if (onTable(st, n)) return { ok: false, msg: `${n}번은 이미 펼쳐 놓았어요.` };
  if (seen(st, n)) return { ok: false, msg: `${n}번은 이미 쓴 카드예요.` };
  if (!CARDS[n] || !visible(st).has(n)) return { ok: false, msg: `${n}번은 지금 어디에도 보이지 않아요. 그림을 더 살펴보세요.` };
  const out = []; reveal(st, n, out); return { ok: true, out };
}
function combine(st, a, b) {
  a = Number(a); b = Number(b);
  if (!onTable(st, a) || !onTable(st, b)) return { ok: false, msg: '테이블에 있는 카드 두 장을 골라요.' };
  if ([CARDS[a].type, CARDS[b].type].sort().join() !== 'blue,red') return { ok: false, msg: '빨강 한 장과 파랑 한 장만 결합할 수 있어요.' };
  const r = COMBOS[[a, b].sort((x, y) => x - y).join('+')];
  if (!r) return { ok: false, msg: `${a} + ${b} = ${a + b}. 이 둘은 서로 맞지 않아요.` };
  if (seen(st, r)) return { ok: false, msg: '그건 이미 해 봤다가 혼났잖아요. 다른 짝을 찾아요.' };
  const out = []; reveal(st, r, out); return { ok: true, out };
}
function solved(st, n) { const c = CARDS[n], out = []; for (const d of c.clear || []) discard(st, d); for (const r of c.solve || []) reveal(st, r, out); return { ok: true, out }; }
function wrong(st, msg) { st.penalty += WRONG; st.wrong++; return { ok: false, msg: msg + ' 1분이 깎였어요.' }; }
const kind = c => MACHINES[c.type === 'code' ? 'code' : c.machine];
function operate(st, n, val, now) {
  const c = CARDS[n], m = kind(c);
  if (!onTable(st, n) || !m) return { ok: false, msg: '지금은 만질 수 없어요.' };
  if (c.machine === 'final') {
    const miss = DOLLS.filter(d => !seen(st, d)).length;
    if (miss) return { ok: false, msg: G.missDoll(miss) };
    const need = G.need.find(x => !seen(st, x)); if (need) return { ok: false, msg: G.missNeed[need] || G.missNeed };
    if (m.ok(val, c)) { st.wonMs = elapsed(st, now); st.won = true; return { ok: true, win: true, out: [] }; }
    return wrong(st, c.fail);
  }
  if (m.ok(val, c)) return solved(st, n);
  return m.free ? { ok: false, msg: c.fail || '' } : wrong(st, typeof c.fail === 'function' ? c.fail(val) : c.fail || '철컥… 열리지 않아요.');
}
function useHint(st, n, lv) { const id = n + ':' + lv; if (!st.hints.includes(id)) st.hints.push(id); const h = CARDS[n].hints[lv]; return typeof h === 'function' ? h(CARDS[n]) : h; }
function stars(st, now) { const left = timeLeft(st, now) / 60000; return Math.max(1, (left >= 30 ? 5 : left >= 15 ? 4 : left >= 0 ? 3 : 2) - Math.floor(st.hints.length / 4)); }
