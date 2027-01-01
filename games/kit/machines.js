// 장치 모음. ok: 풀렸는지, sol: 풀이(검사용), free: 틀려도 벌칙 없음, own: 그림 대신 장치가 화면을 채움
// ui(m, c, a): m에 그리고 a.go(값)으로 답을 내요. a.mem(처음값)은 저장되는 상태예요.
const on = (m, sel, f) => m.querySelectorAll(sel).forEach(e => e.onclick = () => f(e.dataset, e));
const tap = (attrs, label, inner) => `<g class="tap" ${attrs} role="button" aria-label="${label}">${inner}</g>`;
const art = inner => `<div class="art">${inner}</div>`;
const btn = (attrs, t, cls = 'sm') => `<button class="key ${cls}" ${attrs}>${t}</button>`;
const row = (...b) => `<div class="row mt">${b.join('')}</div>`;
const same = (a, b) => a.join() === b.join();
// 너비 우선 탐색: 처음 상태에서 끝까지 가는 가장 짧은 조작 목록
function search(s0, acts, step, done, cap = 300000) {
  const seenS = new Set([JSON.stringify(s0)]); let q = [[s0, []]];
  while (q.length && seenS.size < cap) { const nx = []; for (const [s, p] of q) { if (done(s)) return p; for (const x of acts(s)) { const t = step(s, x); if (!t) continue; const k = JSON.stringify(t); if (!seenS.has(k)) { seenS.add(k); nx.push([t, [...p, x]]); } } } q = nx; }
  return null;
}
const DIRS4 = [['위', 0, -1, '▲'], ['오른쪽', 1, 0, '▶'], ['아래', 0, 1, '▼'], ['왼쪽', -1, 0, '◀']];
const pad4 = () => `<div class="pad4 mt">${DIRS4.map(([n, , , s], i) => `<button class="key" data-d="${i}" style="grid-area:${'urdl'[i]}" aria-label="${n}">${s}</button>`).join('')}</div>`;

const MACHINES = {
  code: { ok: (v, c) => String(v) === c.code, sol: c => c.code },
  final: { ok: (v, c) => v === c.answer, sol: c => c.answer,
    ui(m, c, a) {
      const S = c.selectors, v = a.mem(S.map(() => 0));
      m.innerHTML = `<div class="sel">${S.map((s, i) => `<div class="sr"><span>${s[0]}</span>${btn(`data-s="${i}:-1" aria-label="${s[0]} 이전"`, '◀', '')}<b id="v${i}">${s[1][v[i]]}</b>${btn(`data-s="${i}:1" aria-label="${s[0]} 다음"`, '▶', '')}</div>`).join('')}</div>${row(btn('id="go"', c.go, 'go'))}`;
      on(m, '[data-s]', d => { const [i, k] = d.s.split(':').map(Number), L = S[i][1].length; v[i] = (v[i] + k + L) % L; m.querySelector('#v' + i).textContent = S[i][1][v[i]]; a.click(); a.save(); });
      on(m, '#go', () => a.go(S.map((s, i) => s[1][v[i]]).join()));
    } },
  // 차례대로 누르기
  keys: { ok: (v, c) => v === c.answer, sol: c => c.answer,
    ui(m, c, a) {
      let s = []; const L = c.answer.split(',').length, lt = k => k.lt ? 'dark' : '';
      m.innerHTML = `<div class="seq"></div><div class="bigkeys mt">${c.keys.map((k, i) => `<button data-i="${i}" class="${lt(k)}" style="background:${k.c}${k.n.length > 2 ? ';font-size:14px' : ''}">${k.n}${k.s ? `<small>${k.s}</small>` : ''}</button>`).join('')}</div>${row(btn('id="del"', '하나 지우기'), btn('id="go"', c.go, 'go'))}`;
      const draw = () => { m.querySelector('.seq').innerHTML = rep(L, i => s[i] == null ? `<i class="e">${i + 1}</i>` : `<i class="${lt(c.keys[s[i]])}" style="background:${c.keys[s[i]].c}">${c.keys[s[i]].n}</i>`); }; draw();
      on(m, '[data-i]', d => { c.keys[d.i].f ? a.tone(c.keys[d.i].f, .4, .22, 'triangle') : a.click(); if (s.length < L) s.push(+d.i); draw(); });
      on(m, '#del', () => { s.pop(); draw(); });
      on(m, '#go', () => { if (s.length < L) return a.say(`${L}칸을 모두 채워 주세요.`, true); if (!a.go(s.map(i => c.keys[i].n).join())) { s = []; draw(); } });
    } },
  // 여럿 중 하나 집기
  pick: { ok: (v, c) => v === c.answer, sol: c => c.answer, own: true,
    ui(m, c, a) {
      let v = null;
      m.innerHTML = `<div class="grid" style="--n:${c.cols}">${c.items.map((t, i) => `<button class="cell" data-i="${i}" aria-label="${t}" aria-pressed="false">${svb(c.draw(i), '', '0 0 100 100')}</button>`).join('')}</div>${row(btn('id="go"', c.go, 'go'))}`;
      on(m, '[data-i]', (d, e) => { v = +d.i; a.click(); m.querySelectorAll('.cell').forEach(x => { x.classList.toggle('on', x === e); x.setAttribute('aria-pressed', x === e); }); });
      on(m, '#go', () => v == null ? a.say('먼저 하나를 골라 주세요.', true) : a.go(v));
    } },
  // 더해서 목표 만들기
  sum: { ok: (v, c) => v.length === c.count && v.reduce((x, y) => x + y, 0) === c.target, sol: c => { const f = (s, i, k) => k === 0 ? (s === 0 ? [] : null) : i >= c.nums.length ? null : ((r => r && [c.nums[i], ...r])(f(s - c.nums[i], i + 1, k - 1)) || f(s, i + 1, k)); return f(c.target, 0, c.count); }, own: true,
    ui(m, c, a) {
      let v = []; const draw = () => { m.innerHTML = art(c.board(v)) + row(btn('id="re"', '다시 고르기'), btn('id="go"', c.go, 'go'));
        on(m, '.tap', d => { const x = +d.x; if (v.includes(x)) v = v.filter(y => y !== x); else if (v.length < c.count) v.push(x); else return a.say(`${c.count}개까지만 고를 수 있어요.`, true); a.say(''); a.click(); draw(); });
        on(m, '#re', () => { v = []; draw(); }); on(m, '#go', () => v.length < c.count ? a.say(`${c.count}개를 골라 주세요.`, true) : a.go(v)); }; draw();
    } },
  // 선로 돌리기. 방향 0 위, 1 오른쪽, 2 아래, 3 왼쪽
  rails: { free: true, own: true, run(rot, c) {
      const { w, h, t, from, to } = c.rail, D = [-w, 1, w, -1], PO = { s: [1, 3], c: [0, 1] }; let i = from, enter = 3; const got = [];
      for (;;) { const p = PO[t[i]].map(x => (x + rot[i]) % 4); if (!p.includes(enter) || got.includes(i)) return { got, ok: false }; got.push(i); const out = p.find(x => x !== enter); if (i === to && out === 1) return { got, ok: true };
        if (out === 1 && i % w === w - 1 || out === 3 && i % w === 0 || out === 0 && i < w || out === 2 && i >= w * (h - 1)) return { got, ok: false }; i += D[out]; enter = (out + 2) % 4; } },
    ok(v, c) { return this.run(v, c).ok; },
    sol(c) { const { w, h, from, to, t } = c.rail, PO = { s: [1, 3], c: [0, 1] }, D = [-w, 1, w, -1], rot = [...c.rail.rot], f = (i, en, vis) => { for (let r = 0; r < 4; r++) { const p = PO[t[i]].map(x => (x + r) % 4); if (!p.includes(en)) continue; const out = p.find(x => x !== en); if (i === to && out === 1) { rot[i] = r; return true; } if (out === 1 && i % w === w - 1 || out === 3 && i % w === 0 || out === 0 && i < w || out === 2 && i >= w * (h - 1)) continue; const j = i + D[out]; if (vis.includes(j)) continue; if (f(j, (out + 2) % 4, [...vis, j])) { rot[i] = r; return true; } } return false; }; return f(from, 3, [from]) ? rot : null; },
    ui(m, c, a) {
      let r = a.mem([...c.rail.rot]); const { w, h, t } = c.rail, s = 74, ox = 200 - w * s / 2, oy = 130 - h * s / 2;
      const draw = () => { const { got } = this.run(r, c); m.innerHTML = art(sv(P(`M0 ${oy + s / 2} H${ox}`, 'none', '#fff3dc', 9) + P(`M${ox + w * s} ${oy + (h - .5) * s} H400`, 'none', '#fff3dc', 9) + t.map((k, i) => { const x = ox + i % w * s, y = oy + (i / w | 0) * s, col = got.includes(i) ? '#ffc93c' : '#fff3dc'; return tap(`data-i="${i}"`, `선로 ${i + 1}`, R(x + 2, y + 2, s - 4, s - 4, '#3f6b4c', 6) + GR(x + s / 2, y + s / 2, 1, P(k === 's' ? 'M-35 0 H35' : 'M0 -35 Q0 0 35 0', 'none', '#8a5430', 20) + P(k === 's' ? 'M-35 0 H35' : 'M0 -35 Q0 0 35 0', 'none', col, 9), r[i] * 90)); }).join('') + c.ends(ox, oy, s, w, h), '#4b7a52'));
        on(m, '.tap', d => { r = a.set(r.map((x, i) => i === +d.i ? (x + 1) % 4 : x)); a.click(); draw(); if (this.ok(r, c)) a.later(() => a.go(r), 500); }); }; draw();
    } },
  // 빛 튕기기. 거울 0은 / , 1은 \
  laser: { free: true, own: true, run(m, c) {
      const { n, row: y0, out } = c.laser; let x = 0, y = y0, dx = 1, dy = 0; const pts = [[-1, y]];
      for (let k = 0; k < 60; k++) { if (x < 0 || y < 0 || x >= n || y >= n) { pts.push([x, y]); return { pts, ok: x === n && y === out }; } const v = m[y * n + x]; if (v != null) { pts.push([x, y]); [dx, dy] = v ? [dy, dx] : [-dy, -dx]; } x += dx; y += dy; }
      return { pts, ok: false }; },
    ok(v, c) { return this.run(v, c).ok; },
    sol(c) { const ks = Object.keys(c.laser.m); let best = null, bn = 99; for (let k = 0; k < 1 << ks.length; k++) { const m = { ...c.laser.m }; let n = 0; ks.forEach((q, i) => { if (k >> i & 1) { m[q] = 1 - m[q]; n++; } }); if (n < bn && this.ok(m, c)) { best = m; bn = n; } } return best; },
    ui(m, c, a) {
      let v = a.mem({ ...c.laser.m }); const n = c.laser.n, s = 46, ox = 85, oy = 15, q = ([x, y]) => `${Math.max(20, Math.min(380, ox + (x + .5) * s))} ${Math.max(6, Math.min(254, oy + (y + .5) * s))}`;
      const draw = () => { const r = this.run(v, c); m.innerHTML = art(sv(rep(n * n, i => R(ox + i % n * s + 1, oy + (i / n | 0) * s + 1, s - 2, s - 2, '#2c3f86', 3)) + star(352, oy + (c.laser.out + .5) * s, 22, r.ok ? '#ffc93c' : '#66718a') + R(4, oy + (c.laser.row + .5) * s - 17, 48, 34, '#66718a', 6) + P('M' + r.pts.map(q).join('L'), 'none', '#ff6f91', 9, 'opacity=".35"') + P('M' + r.pts.map(q).join('L'), 'none', '#fff', 3) + Object.keys(v).map(k => { const x = ox + k % n * s, y = oy + (k / n | 0) * s; return tap(`data-i="${k}"`, `거울 ${(k / n | 0) + 1}줄 ${k % n + 1}칸`, R(x, y, s, s, 'transparent') + P(v[k] ? `M${x + 9} ${y + 9} L${x + s - 9} ${y + s - 9}` : `M${x + s - 9} ${y + 9} L${x + 9} ${y + s - 9}`, 'none', '#cfeaf5', 8)); }).join('')));
        on(m, '.tap', d => { v = a.set({ ...v, [d.i]: 1 - v[d.i] }); a.click(); draw(); if (this.ok(v, c)) a.later(() => a.go(v), 700); }); }; draw();
    } },
  // 보이지 않는 미로
  maze: { free: true, own: true, open(c, x, y) { const z = c.maze; if (!z.s) { z.s = new Set(); const add = (p, q) => { z.s.add(p + '-' + q); z.s.add(q + '-' + p); }; z.path.forEach((v, i) => i && add(z.path[i - 1], v)); z.more.forEach(([p, q]) => add(p, q)); } return z.s.has(x + '-' + y); },
    ok: (v, c) => v === c.maze.path[c.maze.path.length - 1], sol: c => c.maze.path[c.maze.path.length - 1],
    ui(m, c, a) {
      const z = c.maze, n = z.n, s = 46, ox = 85, oy = 15, st0 = z.path[0], end = this.sol(c); let v = a.mem([st0]);
      const draw = () => { const p = v[v.length - 1], X = i => ox + (i % n + .5) * s, Y = i => oy + ((i / n | 0) + .5) * s; m.innerHTML = art(sv(rep(n * n, i => R(ox + i % n * s + 1, oy + (i / n | 0) * s + 1, s - 2, s - 2, '#bfe0f0', 3)) + P('M' + v.map(i => X(i) + ' ' + Y(i)).join('L'), 'none', '#ff8fb0', 6) + star(X(end), Y(end), 15, '#ffc93c') + GR(X(p), Y(p) - 4, .3, person(0, 0, 1, '#d8392f', '#3a2a22')))) + pad4();
        on(m, '[data-d]', d => { const [, dx, dy] = DIRS4[d.d], x = p % n + dx, y = (p / n | 0) + dy, q = y * n + x; if (x < 0 || y < 0 || x >= n || y >= n || !this.open(c, p, q)) { v = a.set([st0]); a.fine(30, '쿵! 유리 벽이에요. 처음으로 돌아가요. 30초가 깎였어요.'); return draw(); } a.say(''); a.click(); const k = v.indexOf(q); v = a.set(k >= 0 ? v.slice(0, k + 1) : [...v, q]); draw(); if (q === end) a.later(() => a.go(q), 300); }); }; draw();
    } },
  // 함께 도는 세 바퀴
  rings: { free: true, own: true, turn: (v, k) => v.map((x, i) => [[1, 1, 0], [0, 1, 1], [1, 0, 1]][k][i] ? (x + 1) % 8 : x), ok: v => v.every(x => !x), sol: () => [0, 0, 0], moves(c) { return search(c.start, () => [0, 1, 2], this.turn, this.ok); },
    ui(m, c, a) {
      let v = a.mem([...c.start]);
      const draw = () => { m.innerHTML = art(sv([112, 80, 48].map((r, i) => GR(200, 138, 1, O(0, 0, r, ['#8b97b8', '#66718a', '#b9c4df'][i]) + rep(8, k => R(-2, -r + 2, 4, 9, G.bg, 1, `transform="rotate(${k * 45})"`)) + star(0, -r + 17, 13, ['#e8433a', '#ffc93c', '#4a90f0'][i]), v[i] * 45)).join('') + O(200, 138, 17, G.bg) + P('M200 30 L186 4 H214Z', '#ffc93c'))) + row(...['가', '나', '다'].map((t, i) => btn(`data-k="${i}"`, `${t} 손잡이`))) + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '[data-k]', d => { v = a.set(this.turn(v, +d.k)); a.tone(240, .12, .2, 'square'); draw(); if (this.ok(v)) a.later(() => a.go(v), 500); }); on(m, '#re', () => { v = a.set([...c.start]); draw(); }); }; draw();
    } },
  // 조각 바꿔 맞추기
  swap: { free: true, own: true, ok: v => v.every((x, i) => x === i), sol: () => [0, 1, 2, 3, 4, 5, 6, 7, 8],
    ui(m, c, a) {
      let v = a.mem([...c.start]), f = null; const pic = c.pic().replace(/^<svg[^>]*>|<\/svg>$/g, '');
      const draw = () => { m.innerHTML = `<div class="grid tight" style="--n:3">${v.map((k, i) => `<button class="cell ${f === i ? 'on' : ''}" data-i="${i}" aria-label="${i + 1}번째 조각">${svb(pic, '', `${k % 3 * 133.33} ${(k / 3 | 0) * 86.67} 133.33 86.67`)}</button>`).join('')}</div>`;
        on(m, '[data-i]', d => { const i = +d.i; a.click(); if (f == null) f = i; else { const w = [...v]; [w[f], w[i]] = [w[i], w[f]]; v = a.set(w); f = null; } draw(); if (this.ok(v)) a.later(() => a.go(v), 500); }); }; draw();
    } },
  // 따라 하기
  simon: { free: true, own: true, ok: (v, c) => same(v, c.tune), sol: c => c.tune,
    ui(m, c, a) {
      let v = [], busy = false; const F = [392, 494, 587, 784];
      m.innerHTML = `<div class="grid" style="--n:2">${c.pads.map(([n, col], i) => `<button class="pad1" data-i="${i}" style="background:${col}">${n}</button>`).join('')}</div><p class="c mt" id="cnt"></p>${row(btn('id="hear"', '들어 보기', 'go'), btn('id="re"', '다시 누르기'))}`;
      const cnt = () => m.querySelector('#cnt').textContent = `누른 횟수 ${v.length} / ${c.tune.length}`; cnt();
      const glow = i => { const b = m.querySelector(`[data-i="${i}"]`); b.classList.add('lit'); a.tone(F[i], .35, .25, 'triangle'); a.later(() => b.classList.remove('lit'), 380); };
      on(m, '#hear', () => { if (busy) return; busy = true; v = []; cnt(); a.say(''); c.tune.forEach((k, i) => a.later(() => glow(k), 300 + i * 650)); a.later(() => { busy = false; }, 300 + c.tune.length * 650); });
      on(m, '[data-i]', d => { if (busy) return; v.push(+d.i); glow(+d.i); cnt(); if (v.length === c.tune.length) a.later(() => { if (!a.go(v)) { v = []; cnt(); } }, 450); }); on(m, '#re', () => { if (!busy) { v = []; cnt(); } });
    } },
  // 네모 로직
  nono: { free: true, own: true, clue: L => { const r = L.join('').split('0').filter(Boolean).map(s => s.length); return r.length ? r : [0]; },
    lines(g, n) { return { R: Array.from({ length: n }, (_, r) => this.clue(g.slice(r * n, r * n + n))), C: Array.from({ length: n }, (_, k) => this.clue(Array.from({ length: n }, (_, r) => g[r * n + k]))) }; },
    goal: c => [...c.goal.join('')].map(Number), ok(v, c) { const n = c.goal.length; return JSON.stringify(this.lines(v, n)) === JSON.stringify(this.lines(this.goal(c), n)); }, sol(c) { return this.goal(c); },
    ui(m, c, a) {
      const n = c.goal.length, L = this.lines(this.goal(c), n), s = 34, ox = 150, oy = 74; let v = a.mem(Array(n * n).fill(0));
      const draw = () => { const N = this.lines(v, n); m.innerHTML = art(sv(L.C.map((q, k) => q.map((x, j) => T(ox + (k + .5) * s, oy - 10 - (q.length - 1 - j) * 18, 16, x, same(q, N.C[k]) ? '#8fd8a8' : '#fff', 'middle', 900)).join('')).join('') + L.R.map((q, r) => T(ox - 12, oy + (r + .5) * s + 6, 16, q.join('  '), same(q, N.R[r]) ? '#8fd8a8' : '#fff', 'end', 900)).join('') + v.map((x, i) => tap(`data-i="${i}"`, `${(i / n | 0) + 1}줄 ${i % n + 1}칸`, R(ox + i % n * s + 1, oy + (i / n | 0) * s + 1, s - 2, s - 2, x ? c.ink : '#fff8ea', 3))).join(''))) + row(btn('id="re"', '모두 지우기'), btn('id="go"', '다 칠했어요', 'go'));
        on(m, '.tap', d => { v = a.set(v.map((x, i) => i === +d.i ? 1 - x : x)); a.click(); draw(); }); on(m, '#re', () => { v = a.set(v.map(() => 0)); draw(); }); on(m, '#go', () => a.go(v)); }; draw();
    } },
  // 색깔별로 나눠 담기
  sort: { free: true, own: true, move: (t, [x, y]) => { const A = t[x], B = t[y], k = A[A.length - 1]; if (x === y || !A.length || B.length >= 4 || B.length && B[B.length - 1] !== k) return null; const n = t.map(q => [...q]); while (n[x].length && n[x][n[x].length - 1] === k && n[y].length < 4) n[y].push(n[x].pop()); return n; },
    ok: t => t.every(q => !q.length || q.length === 4 && q.every(x => x === q[0])), moves(c) { const n = c.tubes.length, A = []; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) A.push([i, j]); return search(c.tubes, () => A, this.move, this.ok); }, sol(c) { return (this.moves(c) || []).reduce((t, x) => this.move(t, x), c.tubes); },
    ui(m, c, a) {
      let t = a.mem(c.tubes.map(q => [...q])), f = null; const w = 340 / c.tubes.length;
      const draw = () => { m.innerHTML = art(sv(t.map((q, i) => { const x = 30 + i * w, dy = f === i ? -14 : 0; return tap(`data-i="${i}"`, `${i + 1}번 통`, R(x, 20, w, 226, 'transparent') + P(`M${x + 8} ${40 + dy} V${220 + dy} a10 10 0 0 0 10 10 h${w - 36} a10 10 0 0 0 10 -10 V${40 + dy}`, 'rgba(255,255,255,.14)', f === i ? '#ffc93c' : '#fff', 4) + q.map((k, j) => c.piece(x + w / 2, 204 + dy - j * 42, k)).join('')); }).join(''))) + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '.tap', d => { const i = +d.i; if (f == null) { if (t[i].length) f = i; } else { const n = this.move(t, [f, i]); if (n) { t = a.set(n); a.tone(420, .12, .16); } else if (f !== i) a.say('같은 색 위나 빈 통에만 옮길 수 있어요.', true); if (n) a.say(''); f = null; } draw(); if (this.ok(t)) a.later(() => a.go(t), 500); }); on(m, '#re', () => { t = a.set(c.tubes.map(q => [...q])); f = null; draw(); }); }; draw();
    } },
  // 4×4 한 번씩 놓기
  sudoku: { own: true, ok: (v, c) => c.given.every((g, i) => !g || g === v[i]) && [0, 1, 2, 3].every(k => [[...Array(4)].map((_, j) => v[k * 4 + j]), [...Array(4)].map((_, j) => v[j * 4 + k]), [0, 1, 4, 5].map(j => v[(k >> 1) * 8 + (k & 1) * 2 + j])].every(q => new Set(q).size === 4 && !q.includes(0))),
    all(c) { const out = [], v = [...c.given], f = i => { if (i === 16) { if (this.ok(v, c)) out.push([...v]); return; } if (c.given[i]) return f(i + 1); for (let k = 1; k < 5; k++) { let bad = false; for (let j = 0; j < 16; j++) if (j !== i && v[j] === k && ((j >> 2) === (i >> 2) || (j & 3) === (i & 3) || (j >> 3) === (i >> 3) && ((j & 3) >> 1) === ((i & 3) >> 1))) bad = true; if (!bad) { v[i] = k; f(i + 1); v[i] = 0; } } }; f(0); return out; }, sol(c) { return this.all(c)[0]; },
    ui(m, c, a) {
      let v = a.mem([...c.given]);
      const draw = () => { m.innerHTML = `<div class="grid box4" style="--n:4">${v.map((k, i) => `<button class="cell ${c.given[i] ? 'fix' : ''}" data-i="${i}" aria-label="${(i >> 2) + 1}줄 ${(i & 3) + 1}칸 ${k ? c.names[k - 1] : '빈칸'}">${svb(k ? c.sym(k) : '', '', '0 0 100 100')}</button>`).join('')}</div>${row(btn('id="re"', '다시 놓기'), btn('id="go"', c.go, 'go'))}`;
        on(m, '[data-i]', d => { if (c.given[d.i]) return a.say('처음부터 놓여 있던 칸은 바꿀 수 없어요.', true); v = a.set(v.map((k, i) => i === +d.i ? (k + 1) % 5 : k)); a.say(''); a.click(); draw(); }); on(m, '#re', () => { v = a.set([...c.given]); draw(); }); on(m, '#go', () => v.includes(0) ? a.say('빈칸이 남아 있어요.', true) : a.go(v)); }; draw();
    } },
  // 한 붓 그리기
  stroke: { free: true, own: true, ok(p, c) { const u = new Set(); for (let i = 1; i < p.length; i++) { const e = c.edges.findIndex(([x, y]) => x === p[i - 1] && y === p[i] || y === p[i - 1] && x === p[i]); if (e < 0 || u.has(e)) return false; u.add(e); } return u.size === c.edges.length; },
    sol(c) { const f = p => { if (p.length === c.edges.length + 1) return p; const L = p[p.length - 1], used = p.slice(1).map((q, i) => [p[i], q].sort((x, y) => x - y).join()); for (const [x, y] of c.edges) for (const [s, e] of [[x, y], [y, x]]) if (s === L && !used.includes([s, e].sort((q, r) => q - r).join())) { const r = f([...p, e]); if (r) return r; } return null; }; for (let i = 0; i < c.nodes.length; i++) { const r = f([i]); if (r) return r; } return null; },
    ui(m, c, a) {
      let p = [];
      const draw = () => { const used = p.slice(1).map((q, i) => [p[i], q].sort((x, y) => x - y).join()); m.innerHTML = art(sv((c.back || '') + c.edges.map(([x, y]) => P(`M${c.nodes[x].join(' ')} L${c.nodes[y].join(' ')}`, 'none', used.includes([x, y].sort((q, r) => q - r).join()) ? c.ink : '#8b93a8', used.includes([x, y].sort((q, r) => q - r).join()) ? 11 : 5)).join('') + c.nodes.map((q, i) => tap(`data-i="${i}"`, `점 ${i + 1}`, O(q[0], q[1], 26, 'transparent') + O(q[0], q[1], 13, p[p.length - 1] === i ? '#ffc93c' : '#fff', `stroke="${c.ink}" stroke-width="4"`))).join(''))) + row(btn('id="un"', '한 번 되돌리기'), btn('id="re"', '처음부터'));
        on(m, '.tap', d => { const i = +d.i, L = p[p.length - 1]; if (p.length) { const k = [L, i].sort((x, y) => x - y).join(); if (!c.edges.some(e => [...e].sort((x, y) => x - y).join() === k)) return i !== L && a.say('이어진 줄이 없어요.', true); if (used.includes(k)) return a.say('이미 지나간 줄이에요.', true); } a.say(''); p.push(i); a.click(); draw(); if (this.ok(p, c)) a.later(() => a.go(p), 500); });
        on(m, '#un', () => { p.pop(); draw(); }); on(m, '#re', () => { p = []; draw(); }); }; draw();
    } },
  // 시곗바늘 맞추기 (분은 5분 단위)
  clock: { own: true, ok: (v, c) => same(v, c.time), sol: c => c.time,
    ui(m, c, a) {
      let v = a.mem([12, 0]);
      const draw = () => { const ha = (v[0] % 12 + v[1] / 60) * 30, ma = v[1] * 6; m.innerHTML = art(sv(O(200, 130, 122, '#8a5430') + O(200, 130, 108, '#fff8ea') + rep(12, i => { const q = i * 30 * Math.PI / 180; return T((200 + 88 * Math.sin(q)).toFixed(1), (138 - 88 * Math.cos(q)).toFixed(1), 21, i || 12, '#3a2a22', 'middle', 900); }) + R(195, 78, 10, 56, '#3a2a22', 5, `transform="rotate(${ha} 200 130)"`) + R(197, 48, 6, 86, '#d8392f', 3, `transform="rotate(${ma} 200 130)"`) + O(200, 130, 9, '#3a2a22'))) + row(btn('data-h="-1"', '시 −'), btn('data-h="1"', '시 +'), btn('data-q="-5"', '분 −'), btn('data-q="5"', '분 +')) + row(btn('id="go"', c.go || '이 시각에 맞추기', 'go'));
        on(m, '[data-h]', d => { v = a.set([(v[0] - 1 + +d.h + 12) % 12 + 1, v[1]]); a.click(); draw(); }); on(m, '[data-q]', d => { v = a.set([v[0], (v[1] + +d.q + 60) % 60]); a.click(); draw(); }); on(m, '#go', () => a.go(v)); }; draw();
    } },
  // 짝 맞추기
  pairs: { free: true, own: true, ok: (v, c) => v.length === c.deck.length, sol: c => c.deck.map((_, i) => i),
    ui(m, c, a) {
      let got = a.mem([]), up = [], busy = false;
      const draw = () => { m.innerHTML = `<div class="grid" style="--n:4">${c.deck.map((k, i) => { const s = got.includes(i) || up.includes(i); return `<button class="cell ${s ? '' : 'back'} ${got.includes(i) ? 'fix' : ''}" data-i="${i}" aria-label="${s ? c.names[k] : '뒤집힌 카드 ' + (i + 1)}">${svb(s ? c.sym(k) : star(50, 50, 24, '#fff', 'opacity=".5"'), '', '0 0 100 100')}</button>`; }).join('')}</div>`;
        on(m, '[data-i]', d => { const i = +d.i; if (busy || got.includes(i) || up.includes(i)) return; up.push(i); a.click(); if (up.length === 2) { if (c.deck[up[0]] === c.deck[up[1]]) { got = a.set([...got, ...up]); up = []; a.tone(784, .2, .15); if (this.ok(got, c)) a.later(() => a.go(got), 500); } else { busy = true; a.later(() => { up = []; busy = false; draw(); }, 800); } } draw(); }); }; draw();
    } },
  // 다른 곳 찾기
  spot: { free: true, own: true, ok: (v, c) => v.length === c.diffs.length, sol: c => c.diffs.map((_, i) => i),
    ui(m, c, a) {
      let got = a.mem([]);
      const draw = () => { const mk = got.map(i => O(c.diffs[i][0], c.diffs[i][1], c.diffs[i][2], 'none', 'stroke="#d8392f" stroke-width="5"')).join(''); m.innerHTML = [0, 1].map(k => `<div class="art spot ${k ? 'mt' : ''}">${c.scene(k).replace('</svg>', mk + '</svg>')}</div>`).join('') + `<p class="c mt">찾은 곳 ${got.length} / ${c.diffs.length}</p>`;
        m.querySelectorAll('.spot').forEach(b => b.onclick = e => { const r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 400, y = (e.clientY - r.top) / r.height * 260, i = c.diffs.findIndex((q, j) => !got.includes(j) && Math.hypot(q[0] - x, q[1] - y) < q[2] + 8); if (i < 0) return a.say('여기는 똑같아요. 다시 찾아보세요.', true); got = a.set([...got, i]); a.say(''); a.tone(700, .2, .15); draw(); if (this.ok(got, c)) a.later(() => a.go(got), 500); }); }; draw();
    } },
  // 금고 다이얼: 왼쪽 몇 칸, 오른쪽 몇 칸
  safe: { own: true, ok: (v, c) => v === c.answer, sol: c => c.answer,
    ui(m, c, a) {
      let L = [], ang = 0; const val = () => L.map(([d, n]) => d + n).join(' ');
      const draw = () => { m.innerHTML = art(sv(R(60, 6, 280, 248, '#66718a', 12) + O(200, 126, 98, '#3a4258') + GR(200, 126, 1, O(0, 0, 84, '#b9c4df') + rep(20, i => R(-1.5, -82, 3, i % 2 ? 8 : 15, '#3a4258', 0, `transform="rotate(${i * 18})"`)) + O(0, 0, 34, '#8b97b8') + R(-5, -34, 10, 34, '#d8392f', 3), ang * 18) + P('M200 22 L190 4 H210Z', '#ffc93c'))) + `<p class="c mt" style="font-weight:900;min-height:1.6em">${L.map(([d, n]) => `${d} ${n}칸`).join('  →  ') || '아직 돌리지 않았어요'}</p>` + row(btn('data-t="왼쪽"', '↺ 왼쪽 한 칸'), btn('data-t="오른쪽"', '오른쪽 한 칸 ↻')) + row(btn('id="re"', '처음부터'), btn('id="go"', '손잡이 당기기', 'go'));
        on(m, '[data-t]', d => { ang += d.t === '왼쪽' ? -1 : 1; const q = L[L.length - 1]; q && q[0] === d.t ? q[1]++ : L.push([d.t, 1]); a.tone(900, .04, .12, 'square'); draw(); }); on(m, '#re', () => { L = []; ang = 0; draw(); }); on(m, '#go', () => { if (!a.go(val())) { L = []; ang = 0; draw(); } }); }; draw();
    } },
  // 눈금 맞추기
  sliders: { own: true, ok: (v, c) => same(v, c.answer), sol: c => c.answer,
    ui(m, c, a) {
      const v = a.mem(c.sl.map(s => s.min));
      m.innerHTML = c.sl.map((s, i) => `<label class="sld"><span><b>${s.n}</b><b id="q${i}">${v[i]}${s.u}</b></span><input type="range" data-i="${i}" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${v[i]}"></label>`).join('') + row(btn('id="go"', c.go, 'go'));
      m.querySelectorAll('input').forEach(e => e.oninput = () => { const i = +e.dataset.i; v[i] = +e.value; m.querySelector('#q' + i).textContent = v[i] + c.sl[i].u; a.save(); }); on(m, '#go', () => a.go([...v]));
    } },
  // 자리 바꾸기 뜀뛰기
  frog: { free: true, own: true, start: c => [...Array(c.k).fill(1), 0, ...Array(c.k).fill(2)], ok: (v, c) => same(v, [...Array(c.k).fill(2), 0, ...Array(c.k).fill(1)]),
    move: (v, i) => { const z = v.indexOf(0), d = z - i; if (!v[i] || Math.abs(d) > 2 || v[i] === 1 && d < 0 || v[i] === 2 && d > 0) return null; const n = [...v]; n[z] = v[i]; n[i] = 0; return n; }, moves(c) { const s = this.start(c); return search(s, () => s.map((_, i) => i), this.move, v => this.ok(v, c)); }, sol: c => [...Array(c.k).fill(2), 0, ...Array(c.k).fill(1)],
    ui(m, c, a) {
      let v = a.mem(this.start(c)); const w = 380 / v.length;
      const draw = () => { m.innerHTML = art(sv(c.back + v.map((k, i) => tap(`data-i="${i}"`, `${i + 1}번째 자리`, R(10 + i * w, 50, w, 170, 'transparent') + c.spot(10 + (i + .5) * w, 178) + (k ? c.piece(10 + (i + .5) * w, 140, k) : ''))).join(''))) + row(btn('id="re"', '처음부터 다시'));
        on(m, '.tap', d => { const n = this.move(v, +d.i); if (!n) return a.say(v[d.i] ? '앞의 빈자리로 한 칸 가거나, 하나를 뛰어넘을 수만 있어요.' : '', true); a.say(''); a.tone(480, .1, .16); v = a.set(n); draw(); if (this.ok(v, c)) a.later(() => a.go(v), 500); }); on(m, '#re', () => { v = a.set(this.start(c)); draw(); }); }; draw();
    } },
  // 멈출 때까지 미끄러지기
  slide: { free: true, own: true, at: (c, x, y) => (c.map[y] || '')[x] || '#', find: (c, ch) => { for (let y = 0; y < c.map.length; y++) if (c.map[y].includes(ch)) return [c.map[y].indexOf(ch), y]; }, move(c, [x, y], d) { const [, dx, dy] = DIRS4[d]; let k = 0; while (this.at(c, x + dx, y + dy) !== '#') { x += dx; y += dy; k++; } return k ? [x, y] : null; },
    ok(v, c) { return same(v, this.find(c, 'E')); }, sol(c) { return this.find(c, 'E'); }, moves(c) { return search(this.find(c, 'S'), () => [0, 1, 2, 3], (s, d) => this.move(c, s, d), s => this.ok(s, c)); },
    ui(m, c, a) {
      let v = a.mem(this.find(c, 'S')); const W = c.map[0].length, H = c.map.length, s = Math.min(380 / W, 248 / H), ox = 200 - W * s / 2, oy = 130 - H * s / 2, e = this.find(c, 'E');
      const draw = () => { m.innerHTML = art(sv(R(ox, oy, W * s, H * s, c.floor, 6) + c.map.map((r, y) => [...r].map((q, x) => q === '#' ? c.block(ox + (x + .5) * s, oy + (y + .5) * s, s) : '').join('')).join('') + c.goalArt(ox + (e[0] + .5) * s, oy + (e[1] + .5) * s, s) + c.hero(ox + (v[0] + .5) * s, oy + (v[1] + .5) * s, s))) + pad4() + row(btn('id="re"', '처음 자리로'));
        on(m, '[data-d]', d => { const n = this.move(c, v, +d.d); if (!n) return a.say('그쪽은 막혀 있어요.', true); a.say(''); a.tone(360, .16, .15, 'sine', 520); v = a.set(n); draw(); if (this.ok(v, c)) a.later(() => a.go(v), 400); }); on(m, '#re', () => { v = a.set(this.find(c, 'S')); draw(); }); }; draw();
    } },
  // 조건에 맞게 나누기
  assign: { own: true, ok: (v, c) => c.rule(v), all: c => { const k = c.bins.length, n = c.items.length, out = []; for (let q = 0; q < k ** n; q++) { const v = c.items.map((_, i) => Math.floor(q / k ** i) % k); if (c.rule(v)) out.push(v); } return out; }, sol(c) { return this.all(c)[0]; },
    ui(m, c, a) {
      let v = a.mem(c.items.map(() => 0));
      const draw = () => { m.innerHTML = c.items.map((t, i) => `<div class="asg"><span class="ic">${svb(c.draw(i), '', '0 0 100 100')}</span><b>${t}</b><div>${c.bins.map((b, k) => `<button class="${v[i] === k ? 'on' : ''}" data-i="${i}" data-k="${k}" aria-pressed="${v[i] === k}">${b}</button>`).join('')}</div></div>`).join('') + row(btn('id="go"', c.go, 'go'));
        on(m, '[data-k]', d => { v = a.set(v.map((x, i) => i === +d.i ? +d.k : x)); a.click(); draw(); }); on(m, '#go', () => a.go(v)); }; draw();
    } },
  // 양쪽 무게 똑같이
  bags: { own: true, ok: (v, c) => v.filter(x => x).length === c.count && c.w.reduce((s, w, i) => s + (v[i] ? w : -w), 0) === 0, all(c) { const o = []; for (let q = 0; q < 1 << c.w.length; q++) { const v = c.w.map((_, i) => q >> i & 1); if (this.ok(v, c)) o.push(v); } return o; }, sol(c) { return this.all(c)[0]; },
    ui(m, c, a) {
      let v = a.mem(c.w.map(() => 0));
      const draw = () => { const S = k => c.w.map((w, i) => [w, i]).filter(([, i]) => v[i] === k), side = (k, x) => S(k).map(([w, i], j) => tap(`data-i="${i}"`, `${w}킬로 ${k ? '오른쪽' : '왼쪽'}`, c.bag(x + (j % 3 - 1) * 52, 210 - (j / 3 | 0) * 52, w))).join(''); m.innerHTML = art(sv(c.back + side(0, 104) + side(1, 296))) + `<p class="c mt">왼쪽 ${S(0).length}개 · 오른쪽 ${S(1).length}개</p>` + row(btn('id="go"', c.go, 'go'));
        on(m, '.tap', d => { v = a.set(v.map((x, i) => i === +d.i ? 1 - x : x)); a.click(); draw(); }); on(m, '#go', () => a.go(v)); }; draw();
    } },
  // 높이마다 다른 바람 타기
  wind: { free: true, own: true, step(c, [x, y, h], k) { h += k; if (h < 0 || h >= c.winds.length) return null; const [, dx, dy] = DIRS4[c.winds[h]]; x += dx; y += dy; return x < 0 || y < 0 || x >= c.size[0] || y >= c.size[1] || c.rocks.some(r => r[0] === x && r[1] === y) ? null : [x, y, h]; },
    ok: (v, c) => v[0] === c.goal[0] && v[1] === c.goal[1], sol: c => [...c.goal, 0], moves(c) { return search(c.start, () => [1, 0, -1], (s, k) => this.step(c, s, k), s => this.ok(s, c)); },
    ui(m, c, a) {
      let v = a.mem([...c.start]); const [W, H] = c.size, s = Math.min(290 / W, 250 / H), ox = 100, oy = 130 - H * s / 2;
      const draw = () => { m.innerHTML = art(sv(rep(W * H, i => R(ox + i % W * s + 1, oy + (i / W | 0) * s + 1, s - 2, s - 2, 'rgba(255,255,255,.28)', 4)) + c.rocks.map(r => c.rock(ox + (r[0] + .5) * s, oy + (r[1] + .5) * s, s)).join('') + c.goalArt(ox + (c.goal[0] + .5) * s, oy + (c.goal[1] + .5) * s, s) + c.hero(ox + (v[0] + .5) * s, oy + (v[1] + .5) * s, s) + c.winds.map((d, h) => { const y = 218 - h * 56; return R(8, y - 24, 78, 48, h === v[2] ? '#ffc93c' : '#fff', 8) + T(32, y + 6, 15, `${h + 1}층`, '#1d2546', 'middle', 900) + T(66, y + 8, 22, c.known ? ['↑', '→', '↓', '←'][d] : '?', '#1d2546', 'middle', 900); }).join(''))) + row(btn('data-k="1"', '올라가기'), btn('data-k="0"', '그대로'), btn('data-k="-1"', '내려가기')) + row(btn('id="re"', '출발점으로'));
        on(m, '[data-k]', d => { const n = this.step(c, v, +d.k); if (!n) return a.say(v[2] + +d.k < 0 || v[2] + +d.k >= c.winds.length ? '더는 갈 수 없는 높이예요.' : '그 바람을 타면 부딪히거나 벗어나요.', true); a.say(''); a.tone(300 + n[2] * 90, .2, .14); v = a.set(n); draw(); if (this.ok(v, c)) a.later(() => a.go(v), 400); }); on(m, '#re', () => { v = a.set([...c.start]); draw(); }); }; draw();
    } },
  // 이웃과 다른 색 칠하기
  paint: { own: true, ok: (v, c) => v.every(x => x >= 0) && c.adj.every(([x, y]) => v[x] !== v[y]) && Object.entries(c.fixed).every(([i, k]) => v[i] === k), all(c) { const n = c.regions.length, k = c.colors.length, o = [], v = Array(n).fill(-1); const f = i => { if (i === n) return o.push([...v]); for (let q = 0; q < k; q++) { if (c.fixed[i] != null && c.fixed[i] !== q) continue; if (c.adj.some(([x, y]) => x === i && y < i && v[y] === q || y === i && x < i && v[x] === q)) continue; v[i] = q; f(i + 1); } v[i] = -1; }; f(0); return o; }, sol(c) { return this.all(c)[0]; },
    ui(m, c, a) {
      let v = a.mem(c.regions.map((_, i) => c.fixed[i] ?? -1)), k = 0;
      const draw = () => { m.innerHTML = art(sv((c.back || '') + c.regions.map((d, i) => tap(`data-i="${i}"`, `${i + 1}번째 천 ${v[i] < 0 ? '빈칸' : c.colors[v[i]][0]}`, P(d, v[i] < 0 ? '#fff' : c.colors[v[i]][1], '#3a2a22', 3))).join('') + (c.front || ''))) + `<div class="row mt nowrap">${c.colors.map(([n, col], i) => `<button class="pick ${i === k ? 'on' : ''}" style="--c:${col};flex:1;justify-content:center" data-c="${i}"><i class="chip" style="background:${col}"></i>${n}</button>`).join('')}</div>` + row(btn('id="go"', c.go, 'go'));
        on(m, '[data-c]', d => { k = +d.c; a.click(); draw(); }); on(m, '.tap', d => { if (c.fixed[d.i] != null) return a.say('이 천은 이미 꿰매져 있어요.', true); a.say(''); v = a.set(v.map((x, i) => i === +d.i ? k : x)); a.click(); draw(); }); on(m, '#go', () => v.includes(-1) ? a.say('아직 하얀 천이 남아 있어요.', true) : a.go(v)); }; draw();
    } },
  // 바늘이 알맞은 곳에 왔을 때 누르기
  needle: { free: true, own: true, ok: v => v === 3, sol: () => 3,
    ui(m, c, a) {
      let hit = 0, t = 0, dir = 1; const Z = [[58, 78], [22, 40], [64, 78]];
      m.innerHTML = art(sv(c.back + P('M60 210 A140 140 0 0 1 340 210', 'none', '#fff', 26) + `<path id="zone" fill="none" stroke="#36a868" stroke-width="26"/>` + `<g id="nd" style="transform-origin:200px 210px"><path d="M194 210 L200 82 L206 210Z" fill="#d8392f"/></g>` + O(200, 210, 16, '#3a2a22'))) + `<p class="c mt" id="cnt"></p>` + row(btn('id="hit"', c.go, 'go'));
      const pt = q => { const r = Math.PI * (1 - q / 100); return `${(200 + 140 * Math.cos(r)).toFixed(1)} ${(210 - 140 * Math.sin(r)).toFixed(1)}`; };
      const zone = () => { m.querySelector('#cnt').textContent = `성공 ${hit} / 3`; if (hit < 3) m.querySelector('#zone').setAttribute('d', `M${pt(Z[hit][0])} A140 140 0 0 1 ${pt(Z[hit][1])}`); }; zone();
      const step = () => { if (hit >= 3) return; t += dir * (1.3 + hit * .35); if (t > 100 || t < 0) { dir = -dir; t = Math.max(0, Math.min(100, t)); } const n = m.querySelector('#nd'); if (!n) return; n.style.transform = `rotate(${t * 1.8 - 90}deg)`; n.dataset.in = t > Z[hit][0] && t < Z[hit][1] ? 1 : 0; a.later(step, 30); }; step();
      on(m, '#hit', () => { if (hit >= 3) return; if (t > Z[hit][0] - 1 && t < Z[hit][1] + 1) { hit++; m.querySelector('#nd').dataset.in = 0; a.tone(500 + hit * 150, .25, .2); a.say(''); zone(); if (hit === 3) a.later(() => a.go(3), 400); } else { hit = 0; a.say('앗, 빗나갔어요. 처음부터 다시 세 번!', true); a.tone(150, .25, .15); zone(); } });
    } },
  // 큰 것 위에 작은 것 쌓기
  hanoi: { free: true, own: true, start: c => [Array.from({ length: c.k }, (_, i) => c.k - i), [], []], move: (t, [x, y]) => { const A = t[x], B = t[y]; if (x === y || !A.length || B.length && B[B.length - 1] < A[A.length - 1]) return null; const n = t.map(q => [...q]); n[y].push(n[x].pop()); return n; }, ok: (t, c) => t[2].length === c.k, sol(c) { return [[], [], this.start(c)[0]]; }, moves(c) { return search(this.start(c), () => [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]], this.move, t => this.ok(t, c)); },
    ui(m, c, a) {
      let t = a.mem(this.start(c)), f = null;
      const draw = () => { m.innerHTML = art(sv(c.back + t.map((q, i) => { const x = 70 + i * 130; return tap(`data-i="${i}"`, `${i + 1}번째 자리`, R(x - 62, 20, 124, 220, 'transparent') + c.base(x, 218, i) + q.map((k, j) => c.piece(x, 200 - j * 30 - (f === i && j === q.length - 1 ? 18 : 0), k)).join('')); }).join(''))) + row(btn('id="re"', '처음부터 다시'));
        on(m, '.tap', d => { const i = +d.i; if (f == null) { if (t[i].length) f = i; } else { const n = this.move(t, [f, i]); if (n) { t = a.set(n); a.say(''); a.tone(300, .1, .18, 'triangle'); } else if (f !== i) a.say('작은 것 위에 큰 것을 올릴 수 없어요.', true); f = null; } draw(); if (this.ok(t, c)) a.later(() => a.go(t), 500); }); on(m, '#re', () => { t = a.set(this.start(c)); f = null; draw(); }); }; draw();
    } },
  // 같은 색끼리 길 잇기. 값은 칸마다 색 번호(0은 빈칸)
  flow: { free: true, own: true, ok(v, c) { const n = c.n; return c.ends.every(([s, e], k) => { const q = [s], w = new Set(q); while (q.length) { const x = q.pop(); if (x === e) return true; for (const y of [x % n ? x - 1 : -1, x % n < n - 1 ? x + 1 : -1, x - n, x + n]) if (y >= 0 && y < n * n && !w.has(y) && (v[y] === k + 1 || y === e)) { w.add(y); q.push(y); } } return false; }) && c.ends.every(([s, e], k) => v[s] === k + 1 && v[e] === k + 1); },
    base: c => { const v = Array(c.n * c.n).fill(0); c.ends.forEach(([s, e], k) => { v[s] = v[e] = k + 1; }); return v; }, sol(c) { const n = c.n, v = this.base(c), nb = x => [x % n ? x - 1 : -1, x % n < n - 1 ? x + 1 : -1, x - n, x + n].filter(y => y >= 0 && y < n * n); const f = (k, x) => { if (k === c.ends.length) return true; const e = c.ends[k][1]; for (const y of nb(x)) { if (y === e) { if (f(k + 1, c.ends[k + 1]?.[0])) return true; } else if (!v[y]) { v[y] = k + 1; if (f(k, y)) return true; v[y] = 0; } } return false; }; return f(0, c.ends[0][0]) ? v : null; },
    ui(m, c, a) {
      let v = a.mem(this.base(c)), k = 1; const n = c.n, s = 248 / n, ox = 200 - n * s / 2, fix = c.ends.flat(), X = i => ox + (i % n + .5) * s, Y = i => 6 + ((i / n | 0) + .5) * s;
      const draw = () => { m.innerHTML = art(sv(v.map((q, i) => tap(`data-i="${i}"`, `${(i / n | 0) + 1}줄 ${i % n + 1}칸`, R(ox + i % n * s + 1, 6 + (i / n | 0) * s + 1, s - 2, s - 2, q ? c.colors[q - 1][1] : 'rgba(255,255,255,.14)', 5, q && !fix.includes(i) ? 'opacity=".72"' : '') + (fix.includes(i) ? c.end(X(i), Y(i), s, q) : ''))).join(''))) + `<div class="row mt nowrap">${c.colors.map(([t, col], i) => `<button class="pick ${i + 1 === k ? 'on' : ''}" style="--c:${col};flex:1;justify-content:center" data-c="${i + 1}"><i class="chip" style="background:${col}"></i>${t}</button>`).join('')}</div>` + row(btn('id="re"', '모두 지우기'), btn('id="go"', c.go, 'go'));
        on(m, '[data-c]', d => { k = +d.c; draw(); }); on(m, '.tap', d => { const i = +d.i; a.click(); if (fix.includes(i)) k = v[i]; else v = a.set(v.map((q, j) => j === i ? (q === k ? 0 : k) : q)); draw(); }); on(m, '#re', () => { v = a.set(this.base(c)); draw(); }); on(m, '#go', () => a.go(v)); }; draw();
    } },
  // 나무 옆 텐트. 줄마다 정해진 수, 텐트끼리는 대각선으로도 닿지 않게
  tents: { own: true, rule(v, c) { const n = c.n, T = v.map((x, i) => x ? i : -1).filter(i => i >= 0); if (T.length !== c.trees.length || T.some(i => c.trees.includes(i))) return false; for (const i of T) for (const j of T) if (i < j && Math.abs(i % n - j % n) < 2 && Math.abs((i / n | 0) - (j / n | 0)) < 2) return false; const near = (i, j) => Math.abs(i % n - j % n) + Math.abs((i / n | 0) - (j / n | 0)) === 1, f = (k, u) => k === c.trees.length || T.some(t => !u.includes(t) && near(t, c.trees[k]) && f(k + 1, [...u, t])); return f(0, []); },
    count(v, c) { const n = c.n; return { R: Array.from({ length: n }, (_, r) => v.slice(r * n, r * n + n).filter(Boolean).length), C: Array.from({ length: n }, (_, k) => v.filter((x, i) => x && i % n === k).length) }; }, ok(v, c) { return this.rule(v, c) && JSON.stringify(this.count(v, c)) === JSON.stringify({ R: c.R, C: c.C }); },
    all(c) { const n = c.n * c.n, o = [], v = Array(n).fill(0), f = (i, k) => { if (!k) { if (this.ok(v, c)) o.push([...v]); return; } if (n - i < k) return; if (!c.trees.includes(i)) { v[i] = 1; f(i + 1, k - 1); v[i] = 0; } f(i + 1, k); }; f(0, c.trees.length); return o; }, sol(c) { return this.all(c)[0]; },
    ui(m, c, a) {
      let v = a.mem(Array(c.n * c.n).fill(0)); const n = c.n, s = 214 / n, ox = 110, oy = 38;
      const draw = () => { const k = this.count(v, c), col = (x, y) => x === y ? '#8fd8a8' : y > x ? '#ff9a7a' : '#fff'; m.innerHTML = art(sv((c.back || '') + c.C.map((x, i) => T(ox + (i + .5) * s, oy - 10, 19, x, col(x, k.C[i]), 'middle', 900)).join('') + c.R.map((x, i) => T(ox - 16, oy + (i + .5) * s + 7, 19, x, col(x, k.R[i]), 'middle', 900)).join('') + v.map((q, i) => { const x = ox + i % n * s, y = oy + (i / n | 0) * s; return tap(`data-i="${i}"`, `${(i / n | 0) + 1}줄 ${i % n + 1}칸`, R(x + 1, y + 1, s - 2, s - 2, '#5f9e5a', 4) + (c.trees.includes(i) ? c.tree(x + s / 2, y + s / 2, s) : q ? c.tent(x + s / 2, y + s / 2, s) : '')); }).join(''))) + row(btn('id="re"', '모두 치우기'), btn('id="go"', c.go, 'go'));
        on(m, '.tap', d => { if (c.trees.includes(+d.i)) return; v = a.set(v.map((q, i) => i === +d.i ? 1 - q : q)); a.click(); draw(); }); on(m, '#re', () => { v = a.set(v.map(() => 0)); draw(); }); on(m, '#go', () => a.go(v)); }; draw();
    } },
  // 반쪽 무늬를 거울처럼 채우기
  mirror: { free: true, own: true, goal: c => c.half.flatMap(r => [...r].reverse().map(Number)), ok(v, c) { return same(v, this.goal(c)); }, sol(c) { return this.goal(c); },
    ui(m, c, a) {
      const w = c.half[0].length, h = c.half.length, s = Math.min(190 / w, 236 / h), oy = 130 - h * s / 2; let v = a.mem(Array(w * h).fill(0)), k = 1;
      const col = q => q ? c.colors[q - 1][1] : '#fff8ea';
      const draw = () => { m.innerHTML = art(sv(c.half.map((r, y) => [...r].map((q, x) => R(200 - (w - x) * s + 1, oy + y * s + 1, s - 2, s - 2, col(+q), 3)).join('')).join('') + v.map((q, i) => tap(`data-i="${i}"`, `${(i / w | 0) + 1}줄 ${i % w + 1}칸`, R(200 + i % w * s + 1, oy + (i / w | 0) * s + 1, s - 2, s - 2, col(q), 3))).join('') + P('M200 6 V254', 'none', '#ffc93c', 4, 'stroke-dasharray="2 9"'))) + `<div class="row mt nowrap">${c.colors.map(([t, x], i) => `<button class="pick ${i + 1 === k ? 'on' : ''}" style="--c:${x};flex:1;justify-content:center" data-c="${i + 1}"><i class="chip" style="background:${x}"></i>${t}</button>`).join('')}</div>` + row(btn('id="re"', '모두 지우기'), btn('id="go"', c.go, 'go'));
        on(m, '[data-c]', d => { k = +d.c; draw(); }); on(m, '.tap', d => { v = a.set(v.map((q, i) => i === +d.i ? (q === k ? 0 : k) : q)); a.click(); draw(); }); on(m, '#re', () => { v = a.set(v.map(() => 0)); draw(); }); on(m, '#go', () => a.go(v)); }; draw();
    } },
  // 적힌 수만큼 뛰기
  hop: { free: true, own: true, move(c, p, d) { const n = c.n, k = c.nums[p], [, dx, dy] = DIRS4[d], x = p % n + dx * k, y = (p / n | 0) + dy * k; return x < 0 || y < 0 || x >= n || y >= n ? null : y * n + x; }, ok: (v, c) => v === c.nums.length - 1, sol: c => c.nums.length - 1, moves(c) { return search(0, () => [0, 1, 2, 3], (p, d) => this.move(c, p, d), p => this.ok(p, c)); },
    ui(m, c, a) {
      let v = a.mem([0]); const n = c.n, s = 246 / n, ox = 200 - n * s / 2, X = i => ox + (i % n + .5) * s, Y = i => 7 + ((i / n | 0) + .5) * s;
      const draw = () => { const p = v[v.length - 1]; m.innerHTML = art(sv(c.nums.map((k, i) => c.pad(X(i), Y(i), s, i === p ? 2 : v.includes(i) ? 1 : 0) + (i === c.nums.length - 1 ? c.goalArt(X(i), Y(i), s) : T(X(i) + (i === p ? s * .3 : 0), Y(i) + 7 + (i === p ? s * .2 : 0), 19, k, c.ink, 'middle', 900))).join('') + c.hero(X(p), Y(p), s))) + `<p class="c mt">지금 칸의 수 <b>${c.nums[p]}</b> · ${v.length - 1}번 뛰었어요</p>` + pad4() + row(btn('id="un"', '한 번 되돌리기'), btn('id="re"', '처음으로'));
        on(m, '[data-d]', d => { const q = this.move(c, p, +d.d); if (q == null) return a.say(`그쪽으로는 ${c.nums[p]}칸을 뛸 수 없어요.`, true); a.say(''); a.tone(420, .14, .16, 'sine', 640); v = a.set([...v, q]); draw(); if (this.ok(q, c)) a.later(() => a.go(q), 400); }); on(m, '#un', () => { if (v.length > 1) { v = a.set(v.slice(0, -1)); draw(); } }); on(m, '#re', () => { v = a.set([0]); draw(); }); }; draw();
    } },
  // 시소로 견주어 가벼운 차례대로 세우기
  seesaw: { own: true, ok: (v, c) => same(v, c.w.map((_, i) => i).sort((x, y) => c.w[x] - c.w[y])), sol: c => c.w.map((_, i) => i).sort((x, y) => c.w[x] - c.w[y]),
    ui(m, c, a) {
      const st = a.mem({ L: 0, R: 1 }); let o = [];
      const draw = () => { const d = Math.sign(c.w[st.R] - c.w[st.L]), r = d * 9, k = r * Math.PI / 180, pt = x => [200 + x * Math.cos(k), 176 + x * Math.sin(k)], [lx, ly] = pt(-130), [rx, ry] = pt(130);
        m.innerHTML = art(sv(R(0, 226, 400, 34, c.ground) + P('M200 176 L170 228 H230Z', '#7a4a2c') + P(`M${pt(-170).join(' ')} L${pt(170).join(' ')}`, 'none', '#c98a52', 13) + c.draw(lx, ly - 7, st.L) + c.draw(rx, ry - 7, st.R))) +
          ['L', 'R'].map(q => `<p class="mt" style="font-weight:900">${q === 'L' ? '왼쪽' : '오른쪽'} 자리</p><div class="row nowrap">${c.names.map((t, i) => `<button class="key sm ${st[q] === i ? 'go' : ''}" data-q="${q}" data-i="${i}" aria-pressed="${st[q] === i}">${t}</button>`).join('')}</div>`).join('') + `<p class="mt" style="font-weight:900">가벼운 차례대로</p><div class="seq">${c.names.map((_, i) => o[i] == null ? `<i class="e">${i + 1}</i>` : `<i style="background:#5b7a3a">${c.names[o[i]]}</i>`).join('')}</div><div class="row nowrap mt">${c.names.map((t, i) => `<button class="key sm" data-o="${i}" ${o.includes(i) ? 'disabled' : ''}>${t}</button>`).join('')}</div>` + row(btn('id="re"', '차례 지우기'), btn('id="go"', c.go, 'go'));
        on(m, '[data-q]', d => { const i = +d.i, other = d.q === 'L' ? 'R' : 'L'; if (st[other] === i) st[other] = st[d.q]; st[d.q] = i; a.save(); a.tone(300, .12, .15); draw(); }); on(m, '[data-o]', d => { o.push(+d.o); a.click(); draw(); }); on(m, '#re', () => { o = []; draw(); }); on(m, '#go', () => o.length < c.w.length ? a.say('모두 차례대로 골라 주세요.', true) : a.go(o) || (o = [], draw())); }; draw();
    } },
  // 강 건너기: 한 번에 하나만 태워요. 값은 [건너간 것 목록, 배가 건너편인지]
  river: { free: true, own: true, safe: (c, a, b) => c.bad.every(([x, y]) => [0, 1].every(s => s === b || !(a[x] === s && a[y] === s))), step(c, [a, b], i) { if (i >= 0 && a[i] !== b) return null; const n = [...a]; if (i >= 0) n[i] = 1 - b; return this.safe(c, n, 1 - b) ? [n, 1 - b] : null; }, start: c => [c.items.map(() => 0), 0], ok: v => v[0].every(x => x), sol: c => [c.items.map(() => 1), 1], moves(c) { return search(this.start(c), () => [-1, ...c.items.keys()], (s, i) => this.step(c, s, i), this.ok); },
    ui(m, c, a) {
      let v = a.mem(this.start(c));
      const draw = () => { const [p, b] = v, side = s => c.items.map((t, i) => p[i] === s ? [t, i] : null).filter(Boolean).map(([t, i], k) => tap(`data-i="${i}"`, t, R((s ? 282 : 8) + (k % 2) * 56, 34 + (k / 2 | 0) * 84, 54, 82, 'transparent') + GR((s ? 310 : 36) + (k % 2) * 56, 72 + (k / 2 | 0) * 84, .5, c.draw(i)))).join(''); m.innerHTML = art(sv(c.back + side(0) + side(1) + GR(b ? 246 : 154, 176, .8, c.boat))) + row(btn('data-i="-1"', '혼자 건너기'), btn('id="re"', '처음부터'));
        on(m, '[data-i]', d => { const i = +d.i; if (i >= 0 && v[0][i] !== v[1]) return a.say('배와 같은 쪽에 있는 친구만 태울 수 있어요.', true); const n = this.step(c, v, i); if (!n) return a.say(c.warn, true); a.say(''); a.tone(300, .2, .14); v = a.set(n); draw(); if (this.ok(v)) a.later(() => a.go(v), 500); }); on(m, '#re', () => { v = a.set(this.start(c)); draw(); }); }; draw();
    } },
  // 밀어 맞추기 3×3 (8이 빈칸)
  slidep: { free: true, own: true, ok: v => v.every((x, i) => x === i), sol: () => [0, 1, 2, 3, 4, 5, 6, 7, 8], move(v, i) { const z = v.indexOf(8); if (Math.abs(i % 3 - z % 3) + Math.abs((i / 3 | 0) - (z / 3 | 0)) !== 1) return null; const n = [...v]; n[z] = v[i]; n[i] = 8; return n; }, moves(c) { return search(c.start, () => [0, 1, 2, 3, 4, 5, 6, 7, 8], this.move, this.ok); },
    ui(m, c, a) {
      let v = a.mem([...c.start]); const pic = c.pic().replace(/^<svg[^>]*>|<\/svg>$/g, '');
      const draw = () => { m.innerHTML = `<div class="grid tight" style="--n:3">${v.map((k, i) => `<button class="cell ${k === 8 ? 'back' : ''}" data-i="${i}" aria-label="${k === 8 ? '빈칸' : (k + 1) + '번 조각'}">${k === 8 ? svb('', '', '0 0 133.33 86.67') : svb(pic + `<circle cx="${k % 3 * 133.33 + 14}" cy="${(k / 3 | 0) * 86.67 + 15}" r="11" fill="#fff" opacity=".85"/>` + T(k % 3 * 133.33 + 14, (k / 3 | 0) * 86.67 + 20, 14, k + 1, '#222', 'middle', 900), '', `${k % 3 * 133.33} ${(k / 3 | 0) * 86.67} 133.33 86.67`)}</button>`).join('')}</div>` + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '[data-i]', d => { const n = this.move(v, +d.i); if (!n) return; v = a.set(n); a.click(); draw(); if (this.ok(v)) a.later(() => a.go(v), 500); }); on(m, '#re', () => { v = a.set([...c.start]); draw(); }); }; draw();
    } },
  // 숫자를 보고 숨은 것 찾기: 숫자는 둘레 여덟 칸에 숨은 수
  honey: { own: true, near: (c, i) => { const n = c.n, o = []; for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) { const a = i % n + x, b = (i / n | 0) + y; if ((x || y) && a >= 0 && b >= 0 && a < n && b < n) o.push(b * n + a); } return o; }, num(c, i) { return this.near(c, i).filter(j => c.hid.includes(j)).length; }, ok: (v, c) => v.every((x, i) => !!x === c.hid.includes(i)), sol: c => Array.from({ length: c.n * c.n }, (_, i) => c.hid.includes(i) ? 1 : 0),
    all(c) { const un = [...Array(c.n * c.n).keys()].filter(i => !c.show.includes(i)), need = c.show.map(s => [this.num(c, s), this.near(c, s)]), o = [], f = (k, S) => { if (o.length > 1) return; for (const [q, nb] of need) { const h = nb.filter(j => S.has(j)).length; if (h > q || h + nb.filter(j => un.indexOf(j) >= k).length < q) return; } if (S.size > c.hid.length) return; if (k === un.length) { if (S.size === c.hid.length) o.push([...S]); return; } f(k + 1, new Set([...S, un[k]])); f(k + 1, S); }; f(0, new Set()); return o; },
    ui(m, c, a) {
      const n = c.n, s = 246 / n, ox = 200 - n * s / 2; let v = a.mem(Array(n * n).fill(0));
      const draw = () => { m.innerHTML = art(sv(v.map((q, i) => { const x = ox + (i % n + .5) * s, y = 7 + ((i / n | 0) + .5) * s, sh = c.show.includes(i); return sh ? c.cell(x, y, s, 1) + T(x, y + 8, 23, this.num(c, i), c.ink, 'middle', 900) : tap(`data-i="${i}"`, `${(i / n | 0) + 1}줄 ${i % n + 1}칸`, c.cell(x, y, s, 0) + (q ? c.mark(x, y, s) : '')); }).join(''))) + `<p class="c mt">고른 곳 ${v.filter(Boolean).length} / ${c.hid.length}</p>` + row(btn('id="re"', '모두 지우기'), btn('id="go"', c.go, 'go'));
        on(m, '.tap', d => { v = a.set(v.map((q, i) => i === +d.i ? 1 - q : q)); a.click(); draw(); }); on(m, '#re', () => { v = a.set(v.map(() => 0)); draw(); }); on(m, '#go', () => v.filter(Boolean).length !== c.hid.length ? a.say(`${c.hid.length}곳을 골라 주세요.`, true) : a.go(v)); }; draw();
    } },
  // 모든 칸을 한 번씩 지나기
  walk: { free: true, own: true, cells: c => c.map.join('').split('').map((x, i) => x === '#' ? -1 : i).filter(i => i >= 0), nb: (c, i) => { const w = c.map[0].length, h = c.map.length, x = i % w, y = i / w | 0; return [[x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]].map(([a, b]) => a < 0 || b < 0 || a >= w || b >= h || c.map[b][a] === '#' ? -1 : b * w + a); }, ok(p, c) { return p.length === this.cells(c).length && new Set(p).size === p.length; }, sol(c) { const N = this.cells(c).length, f = p => { if (p.length === N) return p; for (const q of this.nb(c, p[p.length - 1])) if (q >= 0 && !p.includes(q)) { const r = f([...p, q]); if (r) return r; } return null; }; return f([c.map.join('').indexOf('S')]); }, moves(c) { const p = this.sol(c); return p && p.slice(1).map((q, i) => this.nb(c, p[i]).indexOf(q)); },
    ui(m, c, a) {
      const w = c.map[0].length, h = c.map.length, s = Math.min(380 / w, 246 / h), ox = 200 - w * s / 2, oy = 130 - h * s / 2, X = i => ox + (i % w + .5) * s, Y = i => oy + ((i / w | 0) + .5) * s, st0 = c.map.join('').indexOf('S'), N = this.cells(c).length; let p = a.mem([st0]);
      const draw = () => { const L = p[p.length - 1]; m.innerHTML = art(sv(this.cells(c).map(i => tap(`data-i="${i}"`, `${(i / w | 0) + 1}줄 ${i % w + 1}칸`, c.cell(X(i), Y(i), s, p.includes(i)))).join('') + P('M' + p.map(i => X(i) + ' ' + Y(i)).join('L'), 'none', c.ink, s * .16) + c.hero(X(L), Y(L), s))) + `<p class="c mt">지나온 칸 ${p.length} / ${N}</p>` + pad4() + row(btn('id="un"', '한 칸 되돌리기'), btn('id="re"', '처음부터'));
        const go = q => { if (q < 0) return a.say('그쪽은 막혀 있어요.', true); if (p.includes(q)) { if (p[p.length - 2] === q) { p = a.set(p.slice(0, -1)); return draw(); } return a.say('이미 지나간 칸이에요.', true); } a.say(''); a.click(); p = a.set([...p, q]); draw(); if (this.ok(p, c)) a.later(() => a.go(p), 400); };
        on(m, '[data-d]', d => go(this.nb(c, L)[d.d])); on(m, '.tap', d => { if (this.nb(c, L).includes(+d.i)) go(+d.i); }); on(m, '#un', () => { if (p.length > 1) { p = a.set(p.slice(0, -1)); draw(); } }); on(m, '#re', () => { p = a.set([st0]); draw(); }); }; draw();
    } },
  // 위에서부터 몇 장을 한꺼번에 뒤집기
  flip: { free: true, own: true, move: (v, k) => [...v.slice(0, k).reverse(), ...v.slice(k)], ok: v => v.every((x, i) => x === i + 1), sol: c => [...c.start].sort((a, b) => a - b), moves(c) { return search(c.start, () => c.start.map((_, i) => i + 1).slice(1), this.move, this.ok); },
    ui(m, c, a) {
      let v = a.mem([...c.start]); const n = v.length, h = Math.min(40, 220 / n);
      const draw = () => { m.innerHTML = art(sv(c.back + v.map((k, i) => tap(`data-k="${i + 1}"`, `위에서 ${i + 1}번째까지 뒤집기`, R(60, 22 + i * h, 280, h, 'transparent') + c.piece(200, 22 + (i + .5) * h, k, h))).join(''))) + `<p class="small c">조각을 누르면 그 조각과 위에 있는 것이 한꺼번에 뒤집혀요.</p>` + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '.tap', d => { if (+d.k < 2) return a.say('맨 위 하나만 뒤집으면 그대로예요.', true); a.say(''); v = a.set(this.move(v, +d.k)); a.tone(330, .15, .16); draw(); if (this.ok(v)) a.later(() => a.go(v), 500); }); on(m, '#re', () => { v = a.set([...c.start]); draw(); }); }; draw();
    } },
  // 그릇 셋으로 나눠 담기
  pour: { free: true, own: true, move: (c, v, [i, j]) => { const t = Math.min(v[i], c.caps[j] - v[j]); if (i === j || !t) return null; const n = [...v]; n[i] -= t; n[j] += t; return n; }, ok: (v, c) => same(v, c.goal), sol: c => c.goal, moves(c) { const A = [0, 1, 2].flatMap(i => [0, 1, 2].filter(j => j !== i).map(j => [i, j])); return search(c.start, () => A, (s, x) => this.move(c, s, x), s => this.ok(s, c)); },
    ui(m, c, a) {
      let v = a.mem([...c.start]), f = null;
      const draw = () => { m.innerHTML = art(sv(v.map((q, i) => { const x = 74 + i * 126, H = c.caps[i] * 20 + 10, y = 222 - H; return tap(`data-i="${i}"`, `${c.caps[i]}${c.unit}짜리 그릇, ${q}${c.unit} 들어 있음`, R(x - 58, 10, 116, 246, 'transparent') + R(x - 44, y, 88, H, 'rgba(255,255,255,.16)', 8) + R(x - 40, 218 - q * 20, 80, q * 20, c.fill, 4) + P(`M${x - 44} ${y} V${214} q0 8 8 8 h72 q8 0 8 -8 V${y}`, 'none', f === i ? '#ffc93c' : '#fff', 5) + T(x, 246, 17, `${q} / ${c.caps[i]}${c.unit}`, '#fff', 'middle', 900)); }).join(''))) + `<p class="small c">따를 그릇을 먼저 누르고, 받을 그릇을 누르세요.</p>` + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '.tap', d => { const i = +d.i; if (f == null) { if (v[i]) f = i; } else { const n = this.move(c, v, [f, i]); if (n) { v = a.set(n); a.tone(380, .22, .12, 'sine', 180); } f = null; } draw(); if (this.ok(v, c)) a.later(() => a.go(v), 500); }); on(m, '#re', () => { v = a.set([...c.start]); f = null; draw(); }); }; draw();
    } },
  // 누르면 위아래 양옆이 함께 바뀌는 3×3
  lights: { free: true, own: true, move: (v, i) => v.map((x, j) => Math.abs(i % 3 - j % 3) + Math.abs((i / 3 | 0) - (j / 3 | 0)) < 2 ? 1 - x : x), ok: v => v.every(x => x), sol: () => Array(9).fill(1), moves(c) { return search(c.start, () => [0, 1, 2, 3, 4, 5, 6, 7, 8], this.move, this.ok); },
    ui(m, c, a) {
      let v = a.mem([...c.start]);
      const draw = () => { m.innerHTML = `<div class="grid" style="--n:3">${v.map((x, i) => `<button class="cell" style="background:${x ? c.on : c.off}" data-i="${i}" aria-label="${i + 1}번째 ${x ? '켜짐' : '꺼짐'}">${svb(c.draw(x), '', '0 0 100 64')}</button>`).join('')}</div>` + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '[data-i]', d => { v = a.set(this.move(v, +d.i)); a.click(); draw(); if (this.ok(v)) a.later(() => a.go(v), 500); }); on(m, '#re', () => { v = a.set([...c.start]); draw(); }); }; draw();
    } },
  // 길 터 주기: 조각 [x, y, 길이, 방향(0 가로, 1 세로)]. 0번이 오른쪽 문으로 나가면 끝
  blocks: { free: true, own: true, cells: ([x, y, l, d]) => Array.from({ length: l }, (_, i) => d ? [x, y + i] : [x + i, y]), step(c, v, [i, s]) { const p = [...v[i]]; p[p[3] ? 1 : 0] += s; const q = this.cells(p); if (q.some(([x, y]) => x < 0 || y < 0 || x > 5 || y > 5)) return null; const o = new Set(v.flatMap((b, j) => j === i ? [] : this.cells(b).map(String))); return q.some(z => o.has(String(z))) ? null : v.map((b, j) => j === i ? p : b); }, ok: v => v[0][0] + v[0][2] === 6, sol(c) { const p = this.moves(c); return p && p.reduce((s, x) => this.step(c, s, x), c.start); }, moves(c) { const A = c.start.flatMap((_, i) => [[i, 1], [i, -1]]); return search(c.start, () => A, (s, x) => this.step(c, s, x), this.ok, 60000); },
    ui(m, c, a) {
      let v = a.mem(c.start.map(b => [...b])), f = 0; const s = 41, ox = 70, oy = 7;
      const draw = () => { m.innerHTML = art(sv(R(ox - 5, oy - 5, 6 * s + 10, 6 * s + 10, c.frame, 8) + R(ox, oy, 6 * s, 6 * s, c.floor, 4) + R(ox + 6 * s - 1, oy + v[0][1] * s, 14, s, c.floor) + T(354, oy + v[0][1] * s + 27, 15, '나가는 문', '#fff') + v.map((b, i) => { const w = b[3] ? s : b[2] * s, h = b[3] ? b[2] * s : s; return tap(`data-i="${i}"`, i ? `${i}번 조각` : c.heroName, R(ox + b[0] * s + 2, oy + b[1] * s + 2, w - 4, h - 4, i ? c.cols[i % c.cols.length] : c.heroCol, 8, f === i ? 'stroke="#fff" stroke-width="4"' : '') + (i ? '' : c.hero(ox + b[0] * s + w / 2, oy + b[1] * s + h / 2, s))); }).join(''))) + `<p class="small c">조각을 고르고 화살표로 밀어요.</p>` + row(btn('data-m="-1"', v[f][3] ? '▲ 위로' : '◀ 왼쪽으로'), btn('data-m="1"', v[f][3] ? '▼ 아래로' : '오른쪽으로 ▶')) + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '.tap', d => { f = +d.i; a.click(); draw(); }); on(m, '[data-m]', d => { const n = this.step(c, v, [f, +d.m]); if (!n) return a.say('그쪽은 막혀 있어요.', true); a.say(''); a.tone(260, .1, .16, 'triangle'); v = a.set(n); draw(); if (this.ok(v)) a.later(() => a.go(v), 400); }); on(m, '#re', () => { v = a.set(c.start.map(b => [...b])); draw(); }); }; draw();
    } },
  // 가로, 세로, 대각선의 합이 같은 3×3
  magic: { own: true, L: [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], ok(v, c) { return this.L.every(l => l.reduce((s, i) => s + v[i], 0) === c.total) && new Set(v).size === 9 && v.every(x => c.nums.includes(x)) && c.given.every((g, i) => !g || g === v[i]); }, all(c) { const un = c.nums.filter(x => !c.given.includes(x)), e = c.given.map((g, i) => g ? -1 : i).filter(i => i >= 0); return permsOf(un).map(p => { const v = [...c.given]; e.forEach((i, k) => { v[i] = p[k]; }); return v; }).filter(v => this.ok(v, c)); }, sol(c) { return this.all(c)[0]; },
    ui(m, c, a) {
      let v = a.mem([...c.given]), k = null;
      const draw = () => { m.innerHTML = `<div class="grid" style="--n:3;max-width:330px;margin:0 auto">${v.map((x, i) => `<button class="cell ${c.given[i] ? 'fix' : ''}" data-i="${i}" aria-label="${i + 1}번째 자리 ${x || '빈칸'}">${svb(c.draw(x), '', '0 0 100 84')}</button>`).join('')}</div><p class="c mt">줄마다 합이 <b>${c.total}</b></p><div class="row mt">${c.nums.filter(x => !c.given.includes(x)).map(x => `<button class="key ${k === x ? 'go' : ''}" style="flex:1 1 44px" data-x="${x}" ${v.includes(x) ? 'disabled' : ''}>${x}</button>`).join('')}</div>` + row(btn('id="re"', '다시 놓기'), btn('id="go"', c.go, 'go'));
        on(m, '[data-x]', d => { k = +d.x; a.click(); draw(); }); on(m, '[data-i]', d => { const i = +d.i; if (c.given[i]) return a.say('처음부터 놓여 있던 자리예요.', true); if (v[i]) v = a.set(v.map((x, j) => j === i ? 0 : x)); else if (k) { v = a.set(v.map((x, j) => j === i ? k : x)); k = null; } else return a.say('아래에서 숫자를 먼저 고르세요.', true); a.say(''); a.click(); draw(); }); on(m, '#re', () => { v = a.set([...c.given]); draw(); }); on(m, '#go', () => v.includes(0) ? a.say('빈자리가 남아 있어요.', true) : a.go(v)); }; draw();
    } },
  // 엉킨 줄 풀기: 두 매듭의 자리를 바꿔 줄이 겹치지 않게. v[i]는 i번 매듭이 있는 자리
  untangle: { free: true, own: true, cross(c, v) { const X = [], s = (p, q, r) => Math.sign((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])); c.edges.forEach(([a, b], i) => c.edges.slice(i + 1).forEach(([x, y], j) => { if ([a, b].includes(x) || [a, b].includes(y)) return; const [p, q, r, t] = [a, b, x, y].map(k => c.spots[v[k]]); if (s(p, q, r) * s(p, q, t) <= 0 && s(r, t, p) * s(r, t, q) <= 0) X.push(i, i + 1 + j); })); return new Set(X); }, ok(v, c) { return !this.cross(c, v).size; }, sol: c => c.answer, moves(c) { const n = c.start.length, A = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) A.push([i, j]); return search(c.start, () => A, (v, [i, j]) => { const w = [...v]; [w[i], w[j]] = [w[j], w[i]]; return w; }, v => this.ok(v, c), 50000); },
    ui(m, c, a) {
      let v = a.mem([...c.start]), f = null;
      const draw = () => { const X = this.cross(c, v), at = i => c.spots[v[i]]; m.innerHTML = art(sv(c.edges.map(([p, q], i) => P(`M${at(p).join(' ')} L${at(q).join(' ')}`, 'none', X.has(i) ? '#ff7a5a' : '#8fe0a8', 6)).join('') + v.map((_, i) => tap(`data-i="${i}"`, `${i + 1}번 매듭`, O(...at(i), 26, 'transparent') + O(...at(i), 17, f === i ? '#ffc93c' : '#fff', `stroke="${c.ink}" stroke-width="4"`) + T(at(i)[0], at(i)[1] + 6, 16, i + 1, c.ink, 'middle', 900))).join(''))) + `<p class="c mt">${X.size ? '겹친 줄이 있어요' : '모두 풀렸어요!'}</p>` + row(btn('id="re"', '처음으로 되돌리기'));
        on(m, '.tap', d => { const i = +d.i; a.click(); if (f == null) f = i; else { if (f !== i) { const w = [...v]; [w[f], w[i]] = [w[i], w[f]]; v = a.set(w); } f = null; } draw(); if (this.ok(v, c)) a.later(() => a.go(v), 600); }); on(m, '#re', () => { v = a.set([...c.start]); f = null; draw(); }); }; draw();
    } },
};
