// 두근두근 고백 작전 카드 그림과 첫 화면 포스터
'use strict';
{
const sv = (inner, vb = '0 0 400 260') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" font-family="'Noto Sans KR',sans-serif" role="img">${inner}</svg>`;
const heart = (x, y, s, c) => `<path d="M${x} ${y + s * .3} C${x} ${y - s * .2} ${x - s * .6} ${y - s * .2} ${x - s * .6} ${y + s * .2} C${x - s * .6} ${y + s * .55} ${x} ${y + s * .8} ${x} ${y + s} C${x} ${y + s * .8} ${x + s * .6} ${y + s * .55} ${x + s * .6} ${y + s * .2} C${x + s * .6} ${y - s * .2} ${x} ${y - s * .2} ${x} ${y + s * .3}Z" fill="${c}"/>`;
const bulbs = (x1, x2, y, n = 9) => { let s = `<path d="M${x1} ${y} Q${(x1 + x2) / 2} ${y + 26} ${x2} ${y}" fill="none" stroke="#7a5a4a" stroke-width="2"/>`; for (let i = 1; i < n; i++) { const t = i / n, x = x1 + (x2 - x1) * t, yy = y + 26 * 4 * t * (1 - t) * .5 * 2 * .5; s += `<circle cx="${x}" cy="${yy + 6}" r="5" fill="${['#ffd23f', '#ff8fb1', '#9be7c4'][i % 3]}"/>`; } return s; };
// 하준 얼굴 (cx, cy 중심)
const hajun = (cx, cy, k = 1) => `<g transform="translate(${cx} ${cy}) scale(${k})">
  <rect x="-34" y="40" width="68" height="70" rx="20" fill="#fff"/><rect x="-30" y="56" width="60" height="54" rx="8" fill="#f4e9dc" stroke="#d9c6ae"/>
  <circle r="38" fill="#ffd9bf"/><path d="M-38 -6 Q-36 -44 0 -44 Q36 -44 38 -6 Q30 -26 0 -26 Q-24 -26 -38 -6Z" fill="#3b2a24"/>
  <circle cx="-13" cy="2" r="4" fill="#3b2a24"/><circle cx="13" cy="2" r="4" fill="#3b2a24"/>
  <ellipse cx="-22" cy="14" rx="8" ry="5" fill="#ff8fa0" opacity=".8"/><ellipse cx="22" cy="14" rx="8" ry="5" fill="#ff8fa0" opacity=".8"/>
  <path d="M-7 18 Q0 23 7 18" fill="none" stroke="#7a3b2e" stroke-width="2.5" stroke-linecap="round"/>
  <path d="M30 -30 q6 -6 12 0" stroke="#7ab8ff" stroke-width="3" fill="none"/></g>`;
const grandma = (cx, cy, k = 1) => `<g transform="translate(${cx} ${cy}) scale(${k})">
  <rect x="-36" y="40" width="72" height="70" rx="22" fill="#8fd3b6"/><circle r="36" fill="#ffe0c8"/>
  <circle cy="-40" r="16" fill="#d9d9de"/><path d="M-36 -2 Q-34 -40 0 -38 Q34 -40 36 -2 Q26 -22 0 -22 Q-26 -22 -36 -2Z" fill="#d9d9de"/>
  <circle cx="-13" cy="2" r="9" fill="none" stroke="#6b4a2f" stroke-width="2.5"/><circle cx="13" cy="2" r="9" fill="none" stroke="#6b4a2f" stroke-width="2.5"/><line x1="-4" y1="2" x2="4" y2="2" stroke="#6b4a2f" stroke-width="2.5"/>
  <circle cx="-13" cy="2" r="2.5" fill="#3b2a24"/><circle cx="13" cy="2" r="2.5" fill="#3b2a24"/>
  <path d="M-9 18 Q0 25 9 18" fill="none" stroke="#a0523d" stroke-width="2.5" stroke-linecap="round"/>
  <ellipse cx="-22" cy="14" rx="6" ry="4" fill="#ffb0a0" opacity=".7"/><ellipse cx="22" cy="14" rx="6" ry="4" fill="#ffb0a0" opacity=".7"/></g>`;
const seoyeon = (cx, cy, k = 1) => `<g transform="translate(${cx} ${cy}) scale(${k})">
  <path d="M-42 -10 Q-46 60 -30 90 L30 90 Q46 60 42 -10Z" fill="#5a3326"/>
  <rect x="-32" y="40" width="64" height="70" rx="22" fill="#ffc83d"/><circle r="36" fill="#ffe0c8"/>
  <path d="M-38 -2 Q-36 -42 0 -42 Q36 -42 38 -2 Q20 -30 -6 -24 Q-26 -20 -38 -2Z" fill="#5a3326"/>
  <circle cx="26" cy="-30" r="8" fill="#ffc83d"/><circle cx="26" cy="-30" r="3.5" fill="#7a4a1f"/>
  <path d="M-17 2 q4 -5 8 0" stroke="#3b2a24" stroke-width="2.5" fill="none"/><path d="M9 2 q4 -5 8 0" stroke="#3b2a24" stroke-width="2.5" fill="none"/>
  <ellipse cx="-21" cy="13" rx="7" ry="4.5" fill="#ff8fa0" opacity=".8"/><ellipse cx="21" cy="13" rx="7" ry="4.5" fill="#ff8fa0" opacity=".8"/>
  <path d="M-8 17 Q0 25 8 17" fill="#d9485f"/></g>`;
const cat = (cx, cy, k = 1) => `<g transform="translate(${cx} ${cy}) scale(${k})">
  <ellipse cy="26" rx="34" ry="22" fill="#a9744f"/><path d="M28 30 q30 -6 22 -34" stroke="#a9744f" stroke-width="9" fill="none" stroke-linecap="round"/>
  <circle r="24" fill="#b98258"/><polygon points="-22,-10 -16,-34 -4,-20" fill="#b98258"/><polygon points="22,-10 16,-34 4,-20" fill="#b98258"/>
  <polygon points="-18,-14 -15,-28 -8,-19" fill="#ffb3c1"/><polygon points="18,-14 15,-28 8,-19" fill="#ffb3c1"/>
  <path d="M-12 -2 q4 4 8 0" stroke="#3b2a24" stroke-width="2.5" fill="none"/><path d="M4 -2 q4 4 8 0" stroke="#3b2a24" stroke-width="2.5" fill="none"/>
  <path d="M-3 6 l3 3 l3 -3" fill="#ff8fa0"/><line x1="-20" y1="8" x2="-34" y2="6" stroke="#5a3b2a"/><line x1="20" y1="8" x2="34" y2="6" stroke="#5a3b2a"/>
  <rect x="-10" y="18" width="20" height="5" rx="2" fill="#ff5c8a"/></g>`;
const box = (x, y, w, h, c, lid) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}"/><rect x="${x - 4}" y="${y - 8}" width="${w + 8}" height="12" rx="4" fill="${lid}"/>`;
const flower = (x, y, kind) => {
  if (kind === '해바라기') { let p = ''; for (let i = 0; i < 12; i++) { const a = i * 30 * Math.PI / 180; p += `<ellipse cx="${x + 12 * Math.cos(a)}" cy="${y + 12 * Math.sin(a)}" rx="7" ry="4" transform="rotate(${i * 30} ${x + 12 * Math.cos(a)} ${y + 12 * Math.sin(a)})" fill="#ffc83d"/>`; } return p + `<circle cx="${x}" cy="${y}" r="8" fill="#7a4a1f"/>`; }
  if (kind === '안개꽃') return `<circle cx="${x}" cy="${y}" r="4" fill="#fff"/><circle cx="${x - 5}" cy="${y + 3}" r="3" fill="#fff"/><circle cx="${x + 5}" cy="${y + 2}" r="3" fill="#fff"/>`;
  const col = { 장미: '#e5395b', 튤립: '#ff8a3d', 국화: '#f6d32d', 카네이션: '#ff7ab0' }[kind] || '#e5395b';
  return `<circle cx="${x}" cy="${y}" r="8" fill="${col}"/><circle cx="${x}" cy="${y}" r="3.5" fill="#fff" opacity=".35"/>`;
};
const VASES = [['장미', 3], ['튤립', 5], ['해바라기', 1], ['안개꽃', 8], ['국화', 6], ['카네이션', 2]];
const vase = (x, base, kind, n, small) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const spread = n === 1 ? 0 : (i / (n - 1) - .5) * (small ? 34 : 46), h = 60 + (i % 3) * 12;
    const tx = x + spread, ty = base - h;
    s += `<line x1="${x}" y1="${base}" x2="${tx}" y2="${ty}" stroke="#3f9b5a" stroke-width="2.5"/>` + flower(tx, ty, kind);
  }
  return s + `<path d="M${x - 16} ${base} h32 l-5 36 h-22 z" fill="#9fd3e8" opacity=".9"/>`;
};

Object.assign(ART, {
  poster_storm: () => sv(`<rect width="400" height="240" fill="#0a1220"/><path d="M268 0 L238 70 L262 70 L226 150" fill="none" stroke="#ffe680" stroke-width="5"/>
    <path d="M0 190 Q90 130 190 120 Q290 110 400 170 L400 240 L0 240 Z" fill="#141f33"/>
    <rect x="160" y="78" width="64" height="46" fill="#26344d"/><path d="M160 78 a32 26 0 0 1 64 0z" fill="#33456a"/><rect x="186" y="96" width="12" height="14" fill="#ffd23f"/>
    <g stroke="#9fc3e0" stroke-width="1.4" opacity=".55"><line x1="20" y1="20" x2="12" y2="42"/><line x1="70" y1="60" x2="62" y2="82"/><line x1="320" y1="40" x2="312" y2="62"/><line x1="360" y1="110" x2="352" y2="132"/><line x1="40" y1="130" x2="32" y2="152"/></g>`, '0 0 400 240'),
  poster_love: () => sv(`<defs><linearGradient id="pl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb38a"/><stop offset="1" stop-color="#ff8fb1"/></linearGradient></defs>
    <rect width="400" height="240" fill="url(#pl)"/><circle cx="310" cy="70" r="34" fill="#fff3c4" opacity=".9"/>
    ${bulbs(0, 400, 20, 12)}<rect y="186" width="400" height="54" fill="#c98a6b"/>
    ${heart(200, 40, 38, '#fff')}${heart(200, 50, 22, '#ff5c8a')}
    ${hajun(150, 120, .9)}${cat(260, 168, .8)}
    ${[60, 90, 340, 370].map((x, i) => `<line x1="${x}" y1="186" x2="${x}" y2="150" stroke="#3f9b5a" stroke-width="3"/>` + flower(x, 146, '해바라기')).join('')}`, '0 0 400 240'),

  bakery: () => sv(`<rect width="400" height="260" fill="#ffe9da"/><rect y="196" width="400" height="64" fill="#e8b48f"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="${i * 50}" y="196" width="25" height="64" fill="#dda07b"/>`).join('')}
    <rect x="12" y="30" width="80" height="60" rx="4" fill="#fff8f0" stroke="#c98a6b" stroke-width="3"/><text x="52" y="56" font-size="11" text-anchor="middle" fill="#8a5a3c">레시피</text>
    ${[0, 1, 2].map(i => `<line x1="24" y1="${66 + i * 7}" x2="80" y2="${66 + i * 7}" stroke="#d9b59b"/>`).join('')}
    <rect x="290" y="70" width="100" height="126" rx="10" fill="#c4c9d2"/><rect x="302" y="96" width="76" height="60" rx="6" fill="#4b3a30"/><rect x="308" y="102" width="64" height="48" rx="4" fill="#ff9f4a" opacity=".55"/>
    <circle cx="316" cy="82" r="6" fill="#555"/><circle cx="364" cy="82" r="6" fill="#555"/>
    <rect x="110" y="150" width="160" height="12" rx="3" fill="#a9744f"/><rect x="122" y="162" width="10" height="34" fill="#8a5a3c"/><rect x="248" y="162" width="10" height="34" fill="#8a5a3c"/>
    <rect x="200" y="128" width="26" height="22" rx="4" fill="#333"/><rect x="203" y="131" width="20" height="14" fill="#7ab8ff"/>
    ${hajun(150, 92, .78)}
    <rect x="4" y="110" width="40" height="86" fill="#fff" stroke="#c98a6b" stroke-width="3"/><circle cx="36" cy="154" r="3" fill="#c98a6b"/>
    <text x="24" y="104" font-size="11" text-anchor="middle" fill="#8a5a3c">꽃집</text>
    ${badge(150, 40, 11, 'grey')}${badge(214, 112, 31, 'grey')}${badge(52, 102, 16, 'grey')}${badge(340, 64, 22, 'machine')}${badge(24, 124, 2, 'scene')}`),

  hajun: () => sv(`<rect width="400" height="260" fill="#ffe9da"/>${hajun(200, 110, 1.35)}
    <rect x="214" y="190" width="30" height="24" fill="#fff" stroke="#c98a6b" transform="rotate(-8 229 202)"/>
    <text x="230" y="208" font-size="11" fill="#b08c78" text-anchor="middle" transform="rotate(-8 229 202)">45</text>
    <text x="300" y="60" font-size="34" fill="#ff5c8a">!</text><text x="320" y="80" font-size="22" fill="#ff8fb1">?</text>`),

  letter: () => `<div class="paper pink"><p>서연 씨,</p><p>늘 <b>감사해요</b>.<br>처음 만난 날부터 <b>맑은 마음</b>으로,<br><b>당신만 바라봐</b> 왔어요.</p><p><b>사랑해요</b>.</p><p class="sign">— 하준</p></div>`,

  chat: (mins = 0) => {
    const hearts = ['#e5483b', '#e5483b', '#2f7fe3', '#2f7fe3', '#8a5cf6', '#8a5cf6', '#2f7fe3'];
    const hy = [40, 40, 22, 22, 14, 14, 22];
    const pic = `<svg viewBox="0 0 230 70" class="chatpic">${hearts.map((c, i) => heart(18 + i * 32, hy[i], 22, c)).join('')}</svg>`;
    const M = [
      ['s', '하준 씨! 오늘 저녁에 옥상 정원 꽃 물 주러 같이 가요?'], ['h', '네… 네! 좋아요!!'],
      ['s', '장미는 너무 흔해요~ 저는 해님만 졸졸 따라 고개를 돌리는 꽃이 제일 좋더라'],
      ['s', '생일 케이크는 무조건 새빨간 과일 올라간 거! 초코는 반칙이에요 ㅎㅎ'],
      ['s', '고장 난 오르골 고치면 이 노래 넣어 줘요. 어릴 때 할머니가 불러 주던 별 노래예요'], ['s', pic],
      ['s', '모카 또 선반 꼭대기에 올라갔어요… 생선 과자만 보면 바로 내려오는데'], ['h', '생선 쿠키 구워 둘게요!'],
    ];
    for (const m of (ENGINE.SCENARIOS.love.liveChat || [])) if (mins >= m.at) M.push(['s', m.text, true]);
    return `<div class="chat"><div class="chathead">서연 <span>꽃집 봄날</span></div>${M.map(([w, t, live]) => `<div class="bub ${w}${live ? ' live' : ''}">${t}</div>`).join('')}</div>`;
  },

  recipe: () => `<div class="paper"><h4>하준의 쿠키 레시피</h4><ul class="recipe">
    <li><b>버터 쿠키</b> 160도 · 15분</li><li><b>초코 쿠키</b> 170도 · 10분</li><li><b>생선 쿠키</b> (모카 간식) 180도 · 12분</li><li><b>하트 쿠키</b> 190도 · 8분</li></ul></div>`,

  oven: () => sv(`<rect width="400" height="260" fill="#ffe9da"/><rect x="80" y="30" width="240" height="210" rx="16" fill="#c4c9d2"/>
    <rect x="104" y="80" width="192" height="130" rx="10" fill="#4b3a30"/><rect x="114" y="90" width="172" height="110" rx="6" fill="#ff9f4a" opacity=".5"/>
    <path d="M150 170 q20 -20 40 0 l14 -10 v20 l-14 -10 q-20 20 -40 0z" fill="#f0c89a"/><path d="M220 170 q20 -20 40 0 l14 -10 v20 l-14 -10 q-20 20 -40 0z" fill="#f0c89a"/>
    <circle cx="140" cy="54" r="12" fill="#666"/><circle cx="260" cy="54" r="12" fill="#666"/><text x="200" y="60" font-size="13" text-anchor="middle" fill="#333">온도 · 시간</text>`),

  cookie: () => sv(`<rect width="400" height="260" fill="#ffe9da"/><ellipse cx="200" cy="210" rx="120" ry="18" fill="#e8b48f"/>
    <path d="M120 140 q60 -70 140 0 l40 -30 v60 l-40 -30 q-80 70 -140 0z" fill="#e8a868"/><circle cx="150" cy="130" r="7" fill="#5a3b2a"/>
    <path d="M190 120 q10 20 0 40 M215 118 q10 22 0 44" stroke="#c98a4a" stroke-width="4" fill="none"/>
    <path d="M200 70 q-10 -20 0 -40 M230 74 q-10 -20 0 -40" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>`),

  flowershop: () => sv(`<rect width="400" height="260" fill="#f4fbf6"/><rect y="200" width="400" height="60" fill="#d8c3a5"/>
    <rect x="20" y="40" width="130" height="10" fill="#a9744f"/>${box(70, 22, 44, 18, '#ffd6e0', '#ff8fb1')}${cat(92, 8, .42)}
    <rect x="160" y="150" width="200" height="14" fill="#a9744f"/>
    ${VASES.map(([k, n], i) => vase(178 + i * 34, 150, k, Math.min(n, 4), true)).join('')}
    <rect x="20" y="150" width="120" height="50" rx="6" fill="#ffcfa8"/><rect x="40" y="164" width="80" height="24" rx="4" fill="#f0c23a"/>
    <rect x="58" y="110" width="42" height="34" rx="4" fill="#fff" stroke="#8fd3b6" stroke-width="3"/><text x="79" y="132" font-size="11" text-anchor="middle" fill="#3f9b5a">꽃말</text>
    ${grandma(290, 70, .55)}
    <rect x="366" y="96" width="30" height="104" fill="#fff" stroke="#c98a6b" stroke-width="3"/><text x="381" y="90" font-size="11" text-anchor="middle" fill="#8a5a3c">옥상</text>
    ${badge(120, 26, 40, 'blue')}${badge(320, 52, 24, 'grey')}${badge(260, 96, 19, 'grey')}${badge(79, 104, 15, 'grey')}${badge(80, 176, 37, 'code')}${badge(381, 150, 50, 'blue')}`),

  grandma: () => sv(`<rect width="400" height="260" fill="#f4fbf6"/>${grandma(200, 108, 1.35)}
    ${[60, 340].map(x => `<line x1="${x}" y1="250" x2="${x}" y2="190" stroke="#3f9b5a" stroke-width="4"/>` + flower(x, 186, '카네이션')).join('')}`),

  vases: () => sv(`<rect width="400" height="260" fill="#f4fbf6"/><rect y="200" width="400" height="60" fill="#a9744f"/>
    ${VASES.map(([k, n], i) => vase(40 + i * 64, 196, k, n) + `<rect x="${18 + i * 64}" y="210" width="44" height="18" rx="3" fill="#fff"/><text x="${40 + i * 64}" y="223" font-size="11" text-anchor="middle" fill="#3a2330">${k}</text>`).join('')}`),

  flowerwords: () => `<div class="paper mint"><h4>봄날 꽃말 노트</h4><ul class="fw">
    <li><b>장미</b> 사랑해요</li><li><b>튤립</b> 사랑의 고백</li><li><b>해바라기</b> 당신만 바라봐요</li><li><b>안개꽃</b> 맑은 마음</li>
    <li><b>국화</b> 진실</li><li><b>카네이션</b> 감사해요</li><li><b>백합</b> 순수한 사랑</li></ul></div>`,

  cat: () => sv(`<rect width="400" height="260" fill="#f4fbf6"/><rect x="60" y="150" width="280" height="14" fill="#a9744f"/>
    ${box(150, 108, 100, 42, '#ffd6e0', '#ff8fb1')}${cat(200, 58, 1.05)}<text x="300" y="50" font-size="20" fill="#8a7a9a">z z</text>`),
  catdown: () => sv(`<rect width="400" height="260" fill="#f4fbf6"/><rect y="210" width="400" height="50" fill="#d8c3a5"/>
    ${cat(140, 170, 1)}<path d="M200 200 q20 -14 36 0 l10 -8 v16 l-10 -8 q-16 14 -36 0z" fill="#e8a868"/>
    ${box(270, 150, 90, 56, '#ffd6e0', '#ff8fb1')}<text x="315" y="186" font-size="20" text-anchor="middle" fill="#ff5c8a">♪</text>`),

  musicbox: () => sv(`<rect width="400" height="260" fill="#fff3ea"/>${box(100, 90, 200, 120, '#ffd6e0', '#ff8fb1')}
    <rect x="120" y="150" width="160" height="40" rx="6" fill="#fff"/>
    ${['#e5483b', '#ff9f1a', '#f2c230', '#3fb950', '#2f7fe3', '#8a5cf6', '#e05aa8'].map((c, i) => `<rect x="${126 + i * 22}" y="156" width="18" height="28" rx="3" fill="${c}"/>`).join('')}
    <circle cx="320" cy="140" r="10" fill="#c9a24a"/><rect x="316" y="100" width="8" height="40" fill="#c9a24a"/>`),
  musicopen: () => sv(`<rect width="400" height="260" fill="#fff3ea"/><rect x="100" y="120" width="200" height="100" rx="6" fill="#ffd6e0"/>
    <polygon points="96,120 304,120 280,40 120,40" fill="#ff8fb1"/><rect x="170" y="130" width="60" height="44" rx="8" fill="#e05aa8"/>
    <text x="80" y="80" font-size="28" fill="#2f7fe3">♪</text><text x="320" y="60" font-size="24" fill="#8a5cf6">♫</text><text x="330" y="120" font-size="22" fill="#e5483b">♪</text>`),
  ring: () => sv(`<rect width="400" height="260" fill="#fff3ea"/><rect x="130" y="110" width="140" height="100" rx="14" fill="#e05aa8"/>
    <path d="M130 110 l20 -60 h100 l20 60z" fill="#ff8fb1"/><circle cx="200" cy="150" r="26" fill="none" stroke="#f2c230" stroke-width="7"/>
    ${(() => { let p = ''; for (let i = 0; i < 8; i++) { const a = i * 45 * Math.PI / 180; p += `<circle cx="${200 + 9 * Math.cos(a)}" cy="${118 + 9 * Math.sin(a)}" r="4" fill="#ffc83d"/>`; } return p; })()}<circle cx="200" cy="118" r="5" fill="#7a4a1f"/>`),
  drawer: () => sv(`<rect width="400" height="260" fill="#fff3ea"/><rect x="60" y="70" width="280" height="150" rx="10" fill="#ffcfa8"/>
    <rect x="100" y="110" width="200" height="70" rx="8" fill="#e8a868"/><rect x="160" y="128" width="80" height="34" rx="6" fill="#f0c23a"/>
    ${[0, 1, 2, 3].map(i => `<rect x="${166 + i * 18}" y="134" width="14" height="22" rx="2" fill="#2b2100"/>`).join('')}${flower(250, 120, '카네이션')}`),
  draweropen: () => sv(`<rect width="400" height="260" fill="#fff3ea"/><rect x="60" y="70" width="280" height="80" rx="10" fill="#ffcfa8"/>
    <polygon points="80,150 320,150 340,220 60,220" fill="#e8a868"/>${heart(250, 160, 30, '#ff5c8a')}<rect x="150" y="180" width="80" height="10" rx="4" fill="#c9a24a"/>`),
  key: () => sv(`<rect width="400" height="260" fill="#fff3ea"/>${heart(140, 90, 80, '#ff5c8a')}
    <circle cx="200" cy="130" r="10" fill="none" stroke="#c9a24a" stroke-width="5"/><rect x="208" y="125" width="130" height="12" rx="4" fill="#c9a24a"/>
    <rect x="300" y="137" width="10" height="20" fill="#c9a24a"/><rect x="320" y="137" width="10" height="14" fill="#c9a24a"/>
    <rect x="230" y="150" width="50" height="22" rx="4" fill="#fff" stroke="#c98a6b"/><text x="255" y="166" font-size="12" text-anchor="middle" fill="#8a5a3c">옥상</text>`),
  roofdoor: () => sv(`<rect width="400" height="260" fill="#f4fbf6"/><rect x="130" y="30" width="140" height="230" fill="#fff" stroke="#c98a6b" stroke-width="5"/>
    <circle cx="248" cy="150" r="8" fill="#c9a24a"/><rect x="244" y="164" width="8" height="14" rx="3" fill="#333"/>${heart(200, 70, 30, '#ffb3c1')}`),
  roofopen: () => sv(`<defs><linearGradient id="ro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb38a"/><stop offset="1" stop-color="#ff8fb1"/></linearGradient></defs>
    <rect width="400" height="260" fill="url(#ro)"/>${bulbs(0, 400, 30, 12)}<rect x="130" y="80" width="140" height="180" fill="#fff8f0" opacity=".25"/><polygon points="270,80 330,60 330,260 270,260" fill="#fff"/>`),
  rooftop: () => sv(`<defs><linearGradient id="rt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb38a"/><stop offset="1" stop-color="#ff9fb8"/></linearGradient></defs>
    <rect width="400" height="260" fill="url(#rt)"/><circle cx="320" cy="90" r="30" fill="#fff3c4" opacity=".8"/>${bulbs(0, 400, 24, 14)}
    <rect y="190" width="400" height="70" fill="#c98a6b"/>${[30, 70, 330, 370].map(x => `<rect x="${x - 14}" y="166" width="28" height="26" rx="4" fill="#e8a868"/><line x1="${x}" y1="166" x2="${x}" y2="130" stroke="#3f9b5a" stroke-width="3"/>` + flower(x, 126, x < 200 ? '해바라기' : '튤립')).join('')}
    <ellipse cx="200" cy="170" rx="80" ry="16" fill="#fff"/><rect x="192" y="170" width="16" height="34" fill="#fff"/>
    <rect x="236" y="150" width="30" height="20" fill="#fff8f0" stroke="#c98a6b" transform="rotate(10 251 160)"/>
    ${badge(200, 150, 70, 'machine')}${badge(270, 134, 72, 'grey')}`),
  memo: () => `<div class="paper"><h4>준비 순서!</h4><ol class="memo2"><li>서연이가 제일 좋아하는 <b>꽃</b>으로 꽃다발</li><li>서연이가 좋아하는 <b>케이크</b></li><li>첫 마디는 그 꽃의 <b>꽃말</b> 그대로</li></ol><p class="sign">떨지 말자, 하준!</p></div>`,
  stage: () => sv(`<defs><linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb38a"/><stop offset="1" stop-color="#ff9fb8"/></linearGradient></defs>
    <rect width="400" height="260" fill="url(#st)"/>${bulbs(0, 400, 20, 14)}<ellipse cx="200" cy="190" rx="150" ry="30" fill="#fff"/>
    <rect x="110" y="140" width="60" height="44" rx="6" fill="#fff8f0" stroke="#e8a868" stroke-width="3"/><text x="140" y="168" font-size="20" text-anchor="middle" fill="#c98a6b">?</text>
    <rect x="230" y="120" width="60" height="64" rx="6" fill="#fff8f0" stroke="#e8a868" stroke-width="3"/><text x="260" y="160" font-size="20" text-anchor="middle" fill="#c98a6b">?</text>
    ${heart(200, 60, 40, '#ff5c8a')}`),
  love_end: () => sv(`<defs><linearGradient id="le" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb38a"/><stop offset="1" stop-color="#ff8fb1"/></linearGradient></defs>
    <rect width="400" height="240" fill="url(#le)"/>${bulbs(0, 400, 16, 14)}<rect y="196" width="400" height="44" fill="#c98a6b"/>
    ${hajun(140, 110, .9)}${seoyeon(260, 110, .9)}${heart(200, 40, 34, '#fff')}${heart(200, 48, 20, '#ff5c8a')}
    ${[0, 1, 2].map(i => `<line x1="${220 + i * 8}" y1="200" x2="${226 + i * 8}" y2="168" stroke="#3f9b5a" stroke-width="2.5"/>` + flower(226 + i * 8, 164 - (i % 2) * 6, '해바라기')).join('')}${cat(336, 186, .55)}`, '0 0 400 240'),
  crumbs: () => sv(`<rect width="400" height="260" fill="#fff0e6"/>${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<circle cx="${120 + i * 20}" cy="${180 + (i % 3) * 8}" r="${4 + i % 3}" fill="#e8a868"/>`).join('')}
    <text x="200" y="120" font-size="50" text-anchor="middle" fill="#ff7a1a" font-weight="900">앗!</text>`),
  catrun: () => sv(`<rect width="400" height="260" fill="#fff0e6"/>${cat(220, 140, 1)}${heart(280, 150, 24, '#ff5c8a')}
    <path d="M40 140 h80 M60 120 h60 M70 160 h50" stroke="#ff7a1a" stroke-width="5" stroke-linecap="round"/>`),
});
}
