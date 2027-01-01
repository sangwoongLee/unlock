// 골목 끝 헌책방 그림
const WALL = '#8a6a34', NIGHT = '#33406b', PAPER = '#f4e3b8', FL = '#a87a42';
const ghost = (x, y, k, sad = 0) => GR(x, y, k, P('M-34 48 V-6 Q-34 -46 0 -46 Q34 -46 34 -6 V48 L22 38 L11 48 L0 38 L-11 48 L-22 38Z', '#f4f6ff') + face(0, -8, 1.1) + O(-18, 2, 6, PINKC) + O(18, 2, 6, PINKC) + (sad ? P('M-12 2 q-5 10 0 12 q5 -2 0 -12', '#6fb8e0') : ''));
const hero4 = (i, x, y, k) => i === 0 ? GR(x, y, k, person(0, 0, 1, '#8fa0b4', '#7b8894', R(-20, -28, 40, 16, '#8fa0b4', 6) + P('M0 -28 q14 -20 22 -6', 'none', REDC, 6)) + P('M30 10 V62', 'none', STEEL, 6) + R(20, 40, 20, 5, GOLD)) : i === 1 ? GR(x, y, k, cat(0, 0, .95, '#e8a04e') + R(-22, 42, 18, 22, '#8a4a2a', 4) + R(4, 42, 18, 22, '#8a4a2a', 4) + P('M-26 -44 H26 L14 -62 H-14Z', '#3a5a8a')) : i === 2 ? ghost(x, y, k * 1.05) : GR(x, y, k, person(0, 0, 1, REDC, '#6a4028', P('M-24 6 Q-30 -34 0 -38 Q30 -34 24 6 Q20 -18 0 -20 Q-20 -18 -24 6Z', REDC)));
const bkm = (c, s) => P('M-26 -56 H26 V56 L0 36 L-26 56Z', '#dfe6ee') + P('M-20 -50 H20 V44 L0 28 L-20 44Z', c) + s + P('M0 -56 q10 -18 -6 -26', 'none', REDC, 5);
const BMS = { @b1: ['#3f7fc4', star(0, -8, 15, GOLD)], @b2: ['#4f9a58', P('M6 -24 a17 17 0 1 0 8 28 a14 14 0 0 1 -8 -28Z', GOLD)], @b3: ['#a8452f', heart(0, -8, 13, GOLD)] };
const bm = n => bkm(...BMS[n]);
const bookA = (x, y, k, c, s = '') => GR(x, y, k, R(-34, -46, 70, 92, '#fff', 3) + R(-38, -48, 70, 92, c, 5) + R(-38, -48, 12, 92, 'rgba(0,0,0,.25)', 4) + s);
const pic3 = [(x = 0, y = 0) => P(`M${x + 6} ${y - 16} a17 17 0 1 0 8 28 a14 14 0 0 1 -8 -28Z`, GOLD), (x = 0, y = 0) => star(x, y, 17, GOLD), (x = 0, y = 0) => P(`M${x - 18} ${y + 4} h36 l-8 12 h-20Z M${x} ${y + 2} v-22 l14 18Z`, GOLD)];
const redApple = k => GR(0, 0, k, P('M0 -22 Q-50 -44 -50 4 Q-46 50 -14 50 Q0 42 14 50 Q46 50 50 4 Q50 -44 0 -22Z', REDC) + P('M0 -20 Q-2 -42 10 -50', 'none', WOOD, 6) + P('M6 -36 Q24 -58 42 -42 Q26 -26 6 -36Z', GREENC) + P('M-34 0 Q-34 -18 -22 -22', 'none', '#fff', 6));
const openB = (x, y, k, inner = '') => GR(x, y, k, P('M-110 -60 Q-55 -78 0 -58 Q55 -78 110 -60 V60 Q55 42 0 62 Q-55 42 -110 60Z', PAPER) + P('M0 -58 V62', 'none', '#c9ae74', 4) + inner);
const dragonB = (x, y, k) => GR(x, y, k, P('M-60 40 Q-80 -10 -30 -14 Q-10 -60 30 -44 Q56 -34 48 -8 Q40 8 20 6 Q50 20 46 44Z', '#6fb06a') + P('M-30 -14 l-12 -22 l22 8 M-4 -34 l-6 -22 l18 12', '#4f8a4f') + O(30, -24, 5, INK) + P('M34 -6 h12', 'none', INK, 3) + O(62, -12, 7, '#f0843a') + O(78, -18, 5, '#ffcb45'));
const walls = (c = WALL) => R(0, 0, 400, 260, c) + [0, 1, 2].map(i => GR(68 + i * 132, 62, .88, shelfT([REDC, '#4f7fa8', GREENC, '#c98a2e', '#7a5a9a'], 11))).join('') + floorP(FL, 176);
const page0 = () => sv(R(0, 0, 400, 260, NIGHT) + dots(30, 130) + O(320, 52, 28, '#fff3c0') + P('M0 200 Q120 140 240 190 T400 170 V260 H0Z', '#4f8a5a') + P('M130 190 V110 h20 v-20 h20 v20 h30 v-34 h24 v34 h26 V190Z', '#9a8fb8') + R(176, 150, 24, 40, INK, 10) + tree(60, 190, .8) + hero4(3, 290, 180, .8) + hero4(1, 346, 196, .62), NIGHT);
const bkd = (v, x, y, k) => openB(x, y, k, [@b1, @b2, @b3].map((n, i) => GR(-72 + i * 72, 64, .34, v && seen(v, n) ? bm(n) : R(-26, -56, 52, 100, 'none', 4, 'stroke="#8a6a34" stroke-width="5" stroke-dasharray="10 8"'))).join(''));
const ART = {
  @shop: PLACE(R(0, 0, 400, 260, WALL) + GR(60, 60, .8, shelfT()) + floorP(FL, 186) + GR(300, 176, 1.2, tableT('#c98a52', 170)), [[176, 110, 1, doorT('#a8452f'), @gate], [300, 62, .7, R(-60, -44, 120, 88, GOLD, 4) + R(-48, -32, 96, 64, '#b9a98a'), @frame], [70, 216, .5, broomT('#c9b0d8'), @duster], [262, 146, .4, envT('#c9d8b0'), @ledger], [344, 140, .42, lensT(), @glass]]),
  @gate: LOCKP(WALL, GR(200, 130, 1.7, doorT('#a8452f'))),
  @frame: IT(R(-70, -50, 140, 100, GOLD, 4) + R(-56, -36, 112, 72, '#b9a98a') + rep(14, i => O(-50 + (i * 37) % 100, -30 + (i * 23) % 60, 7, '#d8ccb0')), WALL, 1.7, 130),
  @duster: IT(broomT('#c9b0d8'), WALL),
  @order: () => sv(R(14, 18, 372, 220, GOLD, 6) + R(28, 32, 344, 192, PAPER) + HERO.map((n, i) => hero4(i, 74 + i * 84, 124, .9) + T(74 + i * 84, 212, 15, n, INK)).join(''), WALL),
  @ledger: IT(R(-60, -44, 120, 90, '#8aa070', 5) + R(-50, -36, 100, 74, CREAM) + rep(9, i => P(`M-42 ${-28 + i * 7} h84`, 'none', '#9a8a6a', 1.5, 'stroke-dasharray="2 3"')), WALL),
  @glass: IT(lensT(), WALL),
  @count: () => note(T(200, 46, 17, '나오는 책의 수', REDC, 'middle', 900) + [[3, 5], [2, 1], [0, 2], [1, 7]].map(([k, n], i) => T(150, 92 + i * 42, 16, HERO[k], INK, 'end') + rep(n, j => R(166 + j * 25, 72 + i * 42, 17, 26, [REDC, BLUEC, GREENC, '#c98a2e'][i], 2))).join(''), '#8aa070'),
  @hall: PLACE(walls(), [[200, 176, .62, st => bkd(st, 0, 0, 1), @bigbook], [66, 180, .7, dragonB(0, 0, 1), @dragon], [122, 226, .42, cupT('#e0a03a', '#f0c060'), @honeytea], [332, 62, .72, R(-60, -40, 120, 80, GOLD, 3) + R(-52, -32, 104, 64, NIGHT) + P('M-52 20 Q0 -10 52 16 V32 H-52Z', '#4f8a5a') + O(28, -14, 9, '#fff3c0'), @tapestry], [344, 156, .52, shelfT([PAPER, '#c9b08a'], 6), @shelf], [284, 226, .36, scrollT(), @rulea], [352, 226, .5, P('M-40 16 q10 -40 24 -6 q12 30 24 -6 q10 -26 26 -10', 'none', '#8fc06a', 17) + O(36, -10, 14, '#8fc06a') + O(40, -13, 3, INK), @worm], [56, 234, .8, redApple(.5), @apple], [200, 46, .4, envT(), @letter]]),
  @bigbook: st => sv(walls() + (st ? bkd(st, 200, 140, 1.5) : openB(200, 140, 1.5)) + T(118, 130, 15, '그래서 그들은…', INK) + P('M220 112 h110 M220 140 h110', 'none', '#b9a070', 3)),
  @letter: MEMO('혹시 밤에 책이 들썩이면', ['은빛 책갈피 셋을 꽂고', '마지막 쪽의 봉인을 풀어라.', '누가, 어디서, 무엇을', '나눠 먹었는지 적으면 끝!'], '#a8452f'),
  @dragon: ON(dragonB(0, 0, 1), WALL, FL, 1.5),
  @honeytea: IT(cupT('#e0a03a', '#f0c060') + P('M-12 -46 q-8 -12 0 -20 M10 -46 q-8 -12 0 -20', 'none', '#fff', 4), WALL),
  @tapestry: () => page0(),
  @shelf: () => sv(R(0, 0, 400, 260, WALL) + R(60, 20, 280, 220, DWOOD, 6) + rep(3, i => R(72, 32 + i * 68, 256, 60, '#5a3a1c')) + GR(116, 66, 1, bookA(0, 0, .56, '#4f7fa8'), 20) + GR(190, 66, 1, bookA(0, 0, .56, '#c98a2e'), -14) + GR(260, 132, 1, bookA(0, 0, .56, '#7a5a9a'), 90) + GR(130, 204, 1, bookA(0, 0, .56, '#a8452f'), 16)),
  @rulea: MEMO('책 꽂기 규칙 앞장', ['지도책은 무거우니 아래 칸.', '시집은 동화책보다', '위에 있는 칸에 꽂을 것.', '위 칸은 비워 두지 말 것.'], '#4f7fa8'),
  @worm: ON(P('M-60 24 q14 -60 34 -8 q18 44 36 -8 q14 -38 38 -14', 'none', '#8fc06a', 25) + O(52, -14, 21, '#8fc06a') + face(54, -14, .9) + R(64, -8, 40, 30, CREAM, 2), WALL, FL),
  @apple: IT(redApple(1), WALL),
  @ruleb: MEMO('책 꽂기 규칙 뒷장', ['요리책은 지도책과', '꼭 같은 칸에 꽂을 것.', '가운데 칸에는', '딱 한 권만 꽂을 것.'], '#7a5a9a', O(360, 236, 26, '#7a5a9a') + O(338, 246, 16, '#7a5a9a')),
  @alley: PLACE(R(0, 0, 400, 260, '#7f9a6a') + R(0, 150, 400, 110, '#c9a56a') + R(20, 60, 230, 104, DWOOD, 4) + rep(8, i => bookA(44 + i * 26, 112, .52, [REDC, GREENC, BLUEC, '#c98a2e'][i % 4])) + P('M262 20 q20 20 40 0 t40 0 t40 0', 'none', '#fff', 3) + star(280, 40, 9, GOLD) + star(340, 36, 9, GOLD), [[130, 110, .1, '', @picks], [60, 204, .5, P('M-50 -34 L-6 -38 L-14 34 L-52 30Z M6 -32 L52 -36 L48 36 L0 38Z', CREAM), @scrap], [132, 218, .46, glueT(), @glue], [318, 130, .74, ghost(0, 0, 1, 1), @ghost0], [216, 218, .42, towelT('#8fb0d8'), @blanket], [326, 222, .5, R(-40, 0, 80, 26, REDC, 4) + R(-12, -40, 24, 40, WOOD, 8), @stamps]]),
  @picks: () => sv([0, 2, 8, 7].map((k, i) => GR(12 + i * 94, 66, 1, CARDS[@picks].draw(k))).join('') + R(0, 176, 400, 16, DWOOD), '#7f9a6a'),
  @scrap: IT(P('M-58 -40 L-6 -44 L-16 -10 L-4 8 L-14 40 L-60 36Z M8 -38 L60 -42 L56 42 L0 44 L10 10 L-2 -10Z', CREAM), '#7f9a6a'),
  @glue: IT(glueT(), '#7f9a6a'),
  @torn: MEMO('책갈피를 끼운 책', ['표지에 달이 그려져 있다.', '아래쪽 띠는 두 줄이다.', '색은 꼬마 유령이 안다.'], GREENC, P('M200 30 L186 90 L206 140 L190 232', 'none', '#d8cba8', 3)),
  @ghost0: ON(ghost(0, 0, 1, 1), '#7f9a6a', '#c9a56a', 1.7),
  @blanket: IT(towelT('#8fb0d8'), '#7f9a6a'),
  @ghostsay: TALK(GR(0, 0, 1, ghost(0, 0, 1) + P('M-40 10 Q0 30 40 10 L44 50 H-44Z', '#8fb0d8')), ['"책갈피 든 책은', '빨간색이 아니야.', '파란색도 아니고!', '나 똑똑하지?"'], '#7f9a6a', '#c9a56a'),
  @b2: TREAS(bm(@b2), '#a8853f'),
  @stamps: IT(R(-46, 4, 92, 34, REDC, 5) + R(-14, -44, 28, 48, WOOD, 9) + O(0, -48, 18, WOOD), '#7f9a6a'),
  @thread: IT(yarnA(0, 0, 46, '#c8432f'), '#7f9a6a'),
  @attic: PLACE(R(0, 0, 400, 260, NIGHT) + P('M0 0 H400 L200 -40Z M0 0 L0 120 L120 0Z M400 0 V120 L280 0Z', '#5a4020') + O(200, 50, 30, '#24305a') + star(200, 50, 12, GOLD) + floorP('#8a6236', 180), [[106, 100, .72, GR(0, 0, 1, P('M0 10 Q-50 -50 -86 -10 L-70 20 Q-30 -6 0 24 Q30 -6 70 20 L86 -10 Q50 -50 0 10Z', PAPER)), @flybook], [66, 216, .5, P('M-60 50 L20 -10', 'none', WOOD, 7) + O(40, -26, 26, 'none', 'stroke="#fff" stroke-width="6"'), @net0], [310, 110, .7, P('M-44 -20 L0 -56 L44 -20 V44 H-44Z', WOOD) + O(0, 8, 28, CREAM) + P('M0 8 V-10 M0 8 H14', 'none', INK, 5), @cuckoo], [210, 222, .42, scrollT(), @flipnote], [330, 216, .5, O(0, -14, 30, GOLD) + O(0, -14, 23, '#d6eef7') + R(-5, 16, 10, 36, GOLD, 4), @mirror]]),
  @flybook: IT(P('M0 10 Q-50 -50 -86 -10 L-70 20 Q-30 -6 0 24 Q30 -6 70 20 L86 -10 Q50 -50 0 10Z', PAPER) + P('M0 10 V24', 'none', '#a8452f', 5) + star(18, -2, 7, GOLD), NIGHT),
  @net0: IT(P('M-60 50 L20 -10', 'none', WOOD, 7) + O(40, -26, 28, 'none', 'stroke="#fff" stroke-width="6"') + P('M22 -44 l14 14 M58 -44 l-8 8 M22 -8 l10 -8', 'none', '#fff', 2), NIGHT),
  @net: IT(P('M-60 50 L20 -10', 'none', WOOD, 7) + O(40, -26, 28, 'none', 'stroke="#fff" stroke-width="6"') + P('M22 -44 L58 -8 M58 -44 L22 -8 M40 -52 V0 M14 -26 H66', 'none', REDC, 3), NIGHT),
  @b1: TREAS(bm(@b1), '#a8853f'),
  @cuckoo: IT(P('M-50 -20 L0 -62 L50 -20 V50 H-50Z', WOOD) + O(0, 10, 32, CREAM) + P('M0 10 V-10 M0 10 H16', 'none', INK, 5) + R(-10, -40, 20, 16, INK, 3), NIGHT, 1.7, 136),
  @flipnote: () => note(`<g transform="translate(400 0) scale(-1 1)">${LINES(200, 110, 32, 20, INK, ['이야기가', '시작된 시각'])}</g>`, NIGHT),
  @mirror: IT(O(0, -14, 42, GOLD) + O(0, -14, 33, '#d6eef7') + R(-6, 28, 12, 42, GOLD, 5) + P('M-16 -14 Q-14 -32 2 -36', 'none', '#fff', 5), NIGHT),
  @backnote: MEMO('이야기가 시작된 시각', ['그날 밤, 이야기는', '자정이 되기', '1시간 35분 전에 시작됐다.'], NIGHT),
  @featherkey: IT(keyT(GOLD, feather(0, 0, .5, '#fff')), NIGHT),
  @cellar: PLACE(R(0, 0, 400, 260, '#4a4038') + rep(4, r => rep(7, i => R(i * 62 - (r % 2) * 30, r * 46, 58, 42, '#5a4e44', 4))) + floorP('#7a6a58', 184), [[110, 176, .8, chestT('#4f7fa8', '#fff'), @box], [286, 128, .9, hero4(0, 0, 0, 1), @knight0], [216, 214, .5, lanT(), @lantern], [360, 216, .46, R(-30, -20, 60, 56, '#2f3f78', 8) + R(-16, -38, 32, 20, INK, 4), @inkb]]),
  @box: IT(chestT('#4f7fa8', '#fff') + feather(0, -6, .28, '#3a2e14'), '#4a4038'),
  @b3: TREAS(bm(@b3), '#a8853f'),
  @knight0: ON(hero4(0, 0, 0, 1), '#4a4038', '#7a6a58', 1.5, 124),
  @lantern: IT(lanT(), '#4a4038'),
  @where: () => note(R(54, 28, 292, 204, '#ead59c', 4) + P('M90 190 Q140 120 210 150 T320 90', 'none', '#a8752f', 4, 'stroke-dasharray="8 8"') + GR(96, 84, .5, P('M-30 40 V-20 h14 v-20 h32 v20 h14 V40Z', '#8a8fa8')) + tree(160, 96, .5) + tree(184, 102, .4) + E(290, 90, 40, 20, '#5fa8cf') + P('M276 84 a10 10 0 1 0 12 -12 a9 9 0 0 1 -12 12Z', '#fff3c0') + P('M282 62 l20 20 M302 62 l-20 20', 'none', REDC, 6) + R(238, 176, 34, 28, WOOD) + P('M230 178 L255 156 L280 178Z', REDC) + LINES(96, 124, 0, 14, INK, ['성']) + LINES(172, 126, 0, 14, INK, ['숲']) + LINES(290, 132, 0, 14, INK, ['달빛 연못']) + LINES(255, 222, 0, 14, INK, ['오두막']), '#4a4038'),
  @inkb: IT(R(-36, -22, 72, 66, '#2f3f78', 10) + R(-18, -42, 36, 22, INK, 4) + R(-24, -6, 48, 30, CREAM, 3) + T(0, 15, 16, '잉크', INK), '#4a4038'),
  @all: () => sv(rays(14, '#8a6a30') + openB(200, 170, 1.3) + GR(110, 76, .72, bm(@b1)) + GR(200, 60, .72, bm(@b2)) + GR(290, 76, .72, bm(@b3)), '#6f5320'),
  @last: PLACE(R(0, 0, 400, 260, PAPER) + P('M0 190 L60 150 L130 196 L220 140 L310 190 L400 150 V260 H0Z', '#d8bf84') + O(60, 54, 28, '#fff') + tree(40, 190, .7, '#a8b088', 0) + tree(366, 180, .8, '#a8b088', 0), [[200, 104, 1, R(-46, -74, 92, 150, NIGHT, 40) + star(0, -34, 10, GOLD) + star(-20, 6, 7, GOLD) + star(20, 12, 7, GOLD), @seal], [92, 218, .5, GR(0, 0, 1, R(-50, -8, 74, 16, '#2f3f78', 7) + P('M24 -8 L50 0 L24 8Z', GOLD), -30), @pen], [302, 200, .56, bookA(0, 0, 1, '#a8452f', O(0, -4, 24, '#4a3a2a')), @cover], [214, 230, .4, R(-40, -20, 80, 40, PINKC, 8) + R(-40, -20, 30, 40, BLUEC, 8), @eraser]]),
  @seal: () => sv(dots(30, 250) + P('M200 30 L90 100 H310Z M90 100 L130 226 H270 L310 100 M90 100 L270 226 M310 100 L130 226', 'none', '#9aa8d8', 3) + [[200, 30], [90, 100], [310, 100], [130, 226], [270, 226]].map(q => star(q[0], q[1], 16, GOLD)).join(''), NIGHT),
  @lit: () => sv(R(0, 0, 400, 260, PAPER) + R(110, 10, 180, 250, GOLD, 80) + R(122, 22, 156, 240, '#8fc8e8', 70) + P('M122 200 Q200 150 278 196 V260 H122Z', '#6fae6a') + E(220, 216, 34, 12, '#5fa8cf') + GR(170, 140, .6, P('M-30 40 V-20 h14 v-20 h32 v20 h14 V40Z', '#c9c0e0')) + star(60, 70, 16, GOLD) + star(340, 90, 16, GOLD)),
  @pen: IT(GR(0, 0, 1, R(-64, -10, 92, 20, '#2f3f78', 9) + R(-10, -11, 8, 22, GOLD) + P('M28 -10 L62 0 L28 10Z', GOLD), -30), '#b99a5c'),
  @who: MEMO('누가 잔치를 열었을까', ['그 주인공은 발이 없어서', '발자국이 남지 않았다.', '추위를 많이 타서', '늘 담요를 덮고 다녔다.'], '#2f3f78'),
  @cover: IT(bookA(0, 0, 1.25, '#a8452f', O(0, -6, 27, '#4a3a2a') + O(14, 8, 17, '#4a3a2a') + O(-14, 10, 14, '#4a3a2a')), '#b99a5c', 1.5, 130),
  @eraser: IT(R(-50, -24, 100, 48, PINKC, 9) + R(-50, -24, 38, 48, BLUEC, 9), '#b99a5c'),
  @what: () => sv(R(80, 10, 240, 240, '#a8452f', 8) + R(100, 30, 200, 160, PAPER, 6) + R(126, 128, 148, 46, '#f6c9d4', 6) + R(126, 106, 148, 30, '#fff', 10) + rep(4, i => P(`M${146 + i * 36} 84 q14 -4 12 8 q-4 16 -12 18 q-8 -2 -12 -18 q-2 -12 12 -8Z`, REDC) + P(`M${138 + i * 36} 84 h16`, 'none', GREENC, 5)) + T(200, 224, 20, '마지막 잔치', GOLD, 'middle', 900), '#b99a5c'),
  @p1: PENA(rep(7, i => O(-50 + i * 17, (i % 3) * 22 - 20, 24, '#d8ccb0')) + T(0, 12, 30, '에취!', INK, 'middle', 900)),
  @p2: PENA(E(0, 40, 80, 16, '#f0c060') + GR(-10, 0, 1, cupT('#e0a03a', '#f0c060'), 70)),
  @p3: PENA(ghost(0, 0, 1) + rep(5, i => R(-36 + i * 15, -30 + (i % 3) * 24, 17, 14, CREAM, 1, `transform="rotate(${i * 20} ${-28 + i * 15} 0)"`))),
  @p4: PENA(O(0, -8, 40, GOLD) + O(0, -8, 31, '#fff') + star(-50, -30, 15, GOLD) + star(54, -20, 18, GOLD) + star(40, 36, 12, GOLD)),
poster: () => sv(walls('#7a5a28') + openB(200, 206, 1.1) + hero4(0, 80, 158, .84) + hero4(1, 158, 128, .7) + hero4(2, 232, 104, .78) + hero4(3, 316, 158, .84) + star(200, 50, 15, GOLD) + star(126, 72, 8, '#fff') + star(286, 62, 9, '#fff')),
  ending: () => sv(R(0, 0, 400, 260, '#e8b868') + GR(70, 70, 1, shelfT()) + GR(330, 70, 1, shelfT()) + R(150, 10, 100, 160, '#fff3c0', 6) + P('M150 10 h100 v160 h-100Z', 'none', DWOOD, 8) + O(200, 70, 24, '#ffdf80') + floorP(FL, 176) + GR(132, 176, 1, puppet('#6a7a5a', '#e8e8e8')) + openB(260, 220, .5) + GR(206, 186, .84, kidA(0, 0, 1))),
};
