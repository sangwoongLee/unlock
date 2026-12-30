const E = require(require('path').join(__dirname, '..', 'engine.js'));
const assert = require('assert');
let t = 0; const st = E.newState(0); E.start(st);
const ok = r => { assert(r.ok, JSON.stringify(r)); return r; };
// 현관
assert(!E.pull(st, 49).ok);
ok(E.pull(st, 14)); ok(E.pull(st, 35)); ok(E.pull(st, 48)); ok(E.pull(st, 22)); ok(E.pull(st, 3));
// 지하
ok(E.pull(st, 60)); ok(E.pull(st, 17)); ok(E.pull(st, 18));
// 함정
let r = E.combine(st, 17, 35); assert(r.ok && st.penalty === 60, 'pen52');
assert(!E.combine(st, 14, 60).ok); // 아무 일 없음
assert(!E.combine(st, 14, 17).ok);
ok(E.combine(st, 14, 35)); assert(E.onTable(st, 2) && !E.onTable(st, 14));
ok(E.pull(st, 53)); ok(E.pull(st, 64)); ok(E.pull(st, 16)); ok(E.pull(st, 27)); ok(E.pull(st, 41));
assert(!E.operate(st, 27, null, 0).ok, 'no power yet');
r = E.enterCode(st, 41, '1234'); assert(!r.ok && st.penalty === 120);
ok(E.enterCode(st, 41, '7428')); assert(E.onTable(st, 4));
ok(E.pull(st, 55)); ok(E.pull(st, 70));
r = E.operate(st, 55, 0, 0); assert(!r.ok && st.penalty === 180);
ok(E.operate(st, 55, 7, 0)); assert(E.onTable(st, 23));
ok(E.combine(st, 23, 70)); assert(E.onTable(st, 93));
r = E.operate(st, 93, '145', 1000); assert(!r.ok && /전기/.test(r.msg));
ok(E.combine(st, 17, 60)); assert(E.hasPower(st));
ok(E.operate(st, 27, null, 0));
r = E.operate(st, 93, '146', 1000); assert(!r.ok);
r = ok(E.operate(st, 93, '145', 25 * 60000)); assert(r.win && st.won);
console.log('won, elapsed min', E.elapsed(st, 0) / 60000, 'stars', E.stars(st, 0), 'penalty', st.penalty);
// 모든 카드가 도달 가능한지
const reach = new Set(st.seen); const all = Object.keys(E.CARDS).map(Number);
console.log('unseen', all.filter(n => !reach.has(n)));
// 숫자 중복 없음, 모든 링크가 존재
for (const n of all) for (const l of E.CARDS[n].links || []) assert(E.CARDS[l], 'missing ' + l);
for (const [k, v] of Object.entries({ ...E.COMBOS, ...E.PENALTY_COMBOS })) { const [a, b] = k.split('+').map(Number); assert(a + b === v, k); }
console.log('OK');
