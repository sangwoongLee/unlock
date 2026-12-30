const path = require('path'), root = path.join(__dirname, '..');
const E = require(path.join(root, 'engine.js'));
E.addScenario(require(path.join(root, 'scn_storm.js'))); E.addScenario(require(path.join(root, 'scn_love.js')));
const assert = require('assert');
const ok = r => { assert(r.ok, JSON.stringify(r)); return r; };
function check(sid) {
  const S = E.SCENARIOS[sid], C = S.cards, all = Object.keys(C).map(Number);
  for (const n of all) for (const l of [...(C[n].links || []), ...(C[n].reveals || []), ...(C[n].discards || []), C[n].onSolve].filter(x => x != null)) assert(C[l], sid + ' missing ' + l + ' from ' + n);
  for (const [k, v] of Object.entries({ ...S.combos, ...S.penaltyCombos })) { const [a, b] = k.split('+').map(Number); assert(a + b === v, k); assert(C[a] && C[b] && C[v], k); }
  for (const n of all) { const c = C[n]; if (!['result', 'penalty'].includes(c.type)) assert(c.hints && c.hints.length === 2, sid + ' hints ' + n); assert(ART_NAMES.includes(c.art), sid + ' art ' + n + ' ' + c.art); }
}
const vm = require('vm'), fs = require('fs');
const ctx = { ENGINE: E, console }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'art.js'), 'utf8') + ';this.ART=ART;this.badge=badge;', ctx);
vm.runInContext(fs.readFileSync(path.join(root, 'art_love.js'), 'utf8'), ctx);
const ART_NAMES = Object.keys(ctx.ART);
for (const k of ART_NAMES) { const out = ctx.ART[k](30); if (typeof out !== 'string' || out.length < 20 || /undefined|NaN/.test(out)) throw new Error('art ' + k); }
// storm
{ const st = E.newState(0, 'storm'); E.start(st);
  for (const n of [14, 35, 48, 22, 3, 60, 17, 18]) ok(E.pull(st, n));
  ok(E.combine(st, 17, 35)); assert(!E.combine(st, 17, 35).ok && st.penalty === 60);
  ok(E.combine(st, 14, 35)); for (const n of [53, 64, 16, 27, 41]) ok(E.pull(st, n));
  assert(!E.operate(st, 27, null, 0).ok); ok(E.enterCode(st, 41, '7428')); ok(E.pull(st, 55)); ok(E.pull(st, 70));
  ok(E.operate(st, 55, 7, 0)); ok(E.combine(st, 23, 70)); assert(!E.operate(st, 93, '145', 0).ok);
  ok(E.combine(st, 17, 60)); ok(E.operate(st, 27, null, 0)); assert(ok(E.operate(st, 93, '145', 1000)).win);
  console.log('storm won, unseen', Object.keys(E.SCENARIOS.storm.cards).map(Number).filter(n => !st.seen.includes(n)));
}
// love
{ const st = E.newState(0, 'love'); E.start(st);
  for (const n of [11, 31, 16, 22, 2]) ok(E.pull(st, n));
  ok(E.pull(st, 45));
  for (const n of [24, 19, 15, 40, 37, 50]) ok(E.pull(st, n));
  let r = E.operate(st, 22, '200도,8분', 0); assert(!r.ok && st.penalty === 60);
  ok(E.operate(st, 22, '180도,12분', 0)); assert(E.onTable(st, 13));
  ok(E.combine(st, 13, 50)); assert(st.penalty === 120);
  r = E.enterCode(st, 37, '1111'); assert(!r.ok);
  ok(E.enterCode(st, 37, '2813')); assert(E.onTable(st, 39));
  ok(E.combine(st, 39, 40)); // penalty 79
  ok(E.combine(st, 13, 40)); assert(E.onTable(st, 54));
  assert(!E.operate(st, 54, '도레미파솔라시', 0).ok);
  ok(E.operate(st, 54, '도도솔솔라라솔', 0)); assert(E.onTable(st, 62));
  ok(E.combine(st, 39, 50)); assert(E.onTable(st, 3));
  ok(E.pull(st, 72)); ok(E.pull(st, 70));
  r = E.operate(st, 70, '장미,딸기,당신만 바라봐 왔어요', 0); assert(!r.ok);
  assert(ok(E.operate(st, 70, '해바라기,딸기,당신만 바라봐 왔어요', 20 * 60000)).win);
  console.log('love won, penalty', st.penalty, 'unseen', Object.keys(E.SCENARIOS.love.cards).map(Number).filter(n => !st.seen.includes(n)));
}
if (ART_NAMES) { check('storm'); check('love'); console.log('art/links OK'); } else { console.log('art not loaded'); }
