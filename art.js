// 카드 그림 (인라인 SVG). 번호 배지는 카드 종류 색을 따라요.
'use strict';
const TYPE_COLOR = { red: '#e5483b', blue: '#2f7fe3', grey: '#8b95a7', machine: '#2fb36f', code: '#f0c23a', scene: '#8a6fe0', result: '#5fc3c9', penalty: '#ff7a1a' };

function badge(x, y, n, t) {
  const c = TYPE_COLOR[t] || '#888';
  return `<g class="bd" data-n="${n}" role="button" aria-label="${n}번 카드"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/><circle cx="${x}" cy="${y}" r="15" fill="${c}" stroke="#fff" stroke-width="2.5"/><text x="${x}" y="${y + 5.5}" text-anchor="middle" font-size="15" font-weight="800" fill="${t === 'code' ? '#2b2100' : '#fff'}">${n}</text></g>`;
}
const svg = (inner, vb = '0 0 400 260') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" font-family="'Noto Sans KR',sans-serif" role="img">${inner}</svg>`;
const rain = (x, y, w, h, n = 14, col = '#9fc3e0') => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const rx = x + ((i * 37) % w), ry = y + ((i * 53) % h);
    s += `<line x1="${rx}" y1="${ry}" x2="${rx - 6}" y2="${ry + 16}" stroke="${col}" stroke-width="1.5" opacity=".7"/>`;
  }
  return s;
};

const ART = {
  hall: () => svg(`
    <rect width="400" height="260" fill="#253049"/>
    <rect y="200" width="400" height="60" fill="#3a2a20"/>
    <g opacity=".25">${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="${i * 55}" y1="200" x2="${i * 55 - 30}" y2="260" stroke="#000"/>`).join('')}</g>
    <rect x="22" y="48" width="88" height="110" rx="4" fill="#5b6f88"/>
    <rect x="28" y="54" width="76" height="98" fill="#9fb3c4"/>${rain(30, 56, 70, 90, 10, '#e8f2fb')}
    <rect x="28" y="54" width="76" height="98" fill="#d7e2ea" opacity=".78"/>
    <line x1="66" y1="54" x2="66" y2="152" stroke="#5b6f88" stroke-width="4"/>
    <rect x="150" y="62" width="96" height="140" fill="#4b5563" stroke="#2c323b" stroke-width="5"/>
    ${[0, 1, 2, 3].map(i => `<circle cx="160" cy="${80 + i * 34}" r="2.5" fill="#2c323b"/><circle cx="236" cy="${80 + i * 34}" r="2.5" fill="#2c323b"/>`).join('')}
    <rect x="186" y="64" width="24" height="9" fill="#9ca3af"/><circle cx="232" cy="134" r="5" fill="#9ca3af"/>
    <circle cx="198" cy="30" r="17" fill="#e8e1cf" stroke="#6b4a2f" stroke-width="4"/>
    <line x1="198" y1="30" x2="189" y2="21" stroke="#222" stroke-width="3"/><line x1="198" y1="30" x2="198" y2="45" stroke="#222" stroke-width="2"/>
    <rect x="268" y="150" width="36" height="52" rx="3" fill="#6b4a2f"/>
    <line x1="282" y1="152" x2="276" y2="96" stroke="#1f2937" stroke-width="4"/><path d="M276 96 q-2 -12 8 -12" fill="none" stroke="#1f2937" stroke-width="4"/>
    <path d="M330 200 l0 -18 l20 0 l0 -14 l20 0 l0 -14 l30 0 l0 46 z" fill="#1b2232"/>
    <path d="M350 120 l20 0 l0 14" fill="none" stroke="#c9a24a" stroke-width="3"/>
    <text x="358" y="114" font-size="12" fill="#c9a24a" text-anchor="middle">지하</text>
    ${badge(66, 103, 22, 'machine')}${badge(286, 136, 14, 'red')}${badge(198, 150, 35, 'blue')}${badge(226, 30, 48, 'grey')}${badge(372, 168, 3, 'scene')}`),

  umbrella: () => svg(`<rect width="400" height="260" fill="#1c2a40"/>
    <path d="M120 70 Q200 10 280 70 Z" fill="#2c4a6e"/><path d="M120 70 Q140 60 160 70 Q180 60 200 70 Q220 60 240 70 Q260 60 280 70" fill="none" stroke="#8fb3d9" stroke-width="3"/>
    <line x1="200" y1="30" x2="200" y2="200" stroke="#cbd5e1" stroke-width="5"/>
    <path d="M200 200 q0 28 -24 28 q-20 0 -20 -18" fill="none" stroke="#e5483b" stroke-width="9" stroke-linecap="round"/>
    ${rain(110, 100, 180, 120, 12)}`),

  door: () => svg(`<rect width="400" height="260" fill="#253049"/>
    <rect x="130" y="40" width="140" height="220" fill="#4b5563" stroke="#2c323b" stroke-width="6"/>
    <rect x="178" y="22" width="44" height="26" rx="3" fill="#9ca3af"/><rect x="172" y="30" width="14" height="10" fill="#6b7280"/>
    <circle cx="248" cy="160" r="8" fill="#9ca3af"/>
    <line x1="60" y1="250" x2="60" y2="150" stroke="#f1c27d" stroke-width="10" stroke-linecap="round"/>
    <circle cx="60" cy="140" r="12" fill="#f1c27d"/><text x="60" y="122" font-size="13" fill="#f1c27d" text-anchor="middle">손이 안 닿아요</text>
    <path d="M90 100 L165 40" stroke="#fff" stroke-dasharray="5 6" stroke-width="2"/>`),

  clock: () => {
    let ticks = '';
    for (let i = 0; i < 12; i++) {
      const a = i * 30 * Math.PI / 180, x = 200 + 82 * Math.sin(a), y = 130 - 82 * Math.cos(a);
      ticks += `<text x="${x.toFixed(1)}" y="${(y + 7).toFixed(1)}" font-size="20" font-weight="700" text-anchor="middle" fill="#2b2b2b">${i === 0 ? 12 : i}</text>`;
    }
    const h = (10.5 * 30) * Math.PI / 180, hx = 200 + 52 * Math.sin(h), hy = 130 - 52 * Math.cos(h);
    return svg(`<rect width="400" height="260" fill="#2a2420"/>
      <circle cx="200" cy="130" r="112" fill="#6b4a2f"/><circle cx="200" cy="130" r="100" fill="#efe7d4"/>${ticks}
      <line x1="200" y1="130" x2="${hx.toFixed(1)}" y2="${hy.toFixed(1)}" stroke="#111" stroke-width="9" stroke-linecap="round"/>
      <line x1="200" y1="130" x2="200" y2="214" stroke="#111" stroke-width="4" stroke-linecap="round"/>
      <circle cx="200" cy="130" r="7" fill="#c9a24a"/>
      <path d="M140 60 L175 105 L160 120 L215 175" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/>`);
  },

  window: () => svg(`<rect width="400" height="260" fill="#5b6f88"/><rect x="40" y="20" width="320" height="220" fill="#9fb3c4"/>
    ${rain(44, 24, 310, 200, 30, '#e8f2fb')}<rect x="40" y="20" width="320" height="220" fill="#dfe8ee" opacity=".85"/>
    <path d="M120 150 q30 -20 60 0" stroke="#fff" stroke-width="8" stroke-linecap="round" fill="none" opacity=".9"/>`),

  basement: () => svg(`<rect width="400" height="260" fill="#05070b"/>
    <rect x="300" y="18" width="70" height="20" fill="#1b2a44"/>
    <text x="200" y="140" text-anchor="middle" font-size="16" fill="#3b4656">너무 어두워요…</text>`),

  basementLit: () => svg(`<rect width="400" height="260" fill="#cfd8e6"/>
    <rect x="300" y="18" width="70" height="20" fill="#fff"/>
    <rect y="210" width="400" height="50" fill="#8d96a3"/>
    <rect x="60" y="110" width="140" height="100" rx="8" fill="#2f7fe3"/><circle cx="110" cy="160" r="30" fill="#1d4f91"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="110" y1="160" x2="${110 + 26 * Math.cos(i)}" y2="${160 + 26 * Math.sin(i)}" stroke="#9cc3f5" stroke-width="3"/>`).join('')}
    <rect x="176" y="150" width="20" height="20" fill="#0d2240"/>
    <path d="M232 232 l40 0 l0 -10 l10 0" stroke="#4b5563" stroke-width="7" fill="none" stroke-linecap="round"/>
    <ellipse cx="330" cy="236" rx="52" ry="10" fill="#5d7fa6"/>
    <path d="M340 160 q-20 40 -10 76" stroke="#111" stroke-width="5" fill="none"/>
    <path d="M342 158 l8 -10 l-4 10 l10 -6" stroke="#5ab0ff" stroke-width="3" fill="none"/>
    ${badge(130, 110, 60, 'blue')}${badge(262, 206, 17, 'red')}${badge(366, 170, 18, 'red')}`),

  generator: () => svg(`<rect width="400" height="260" fill="#1b2232"/>
    <rect x="80" y="60" width="240" height="160" rx="12" fill="#2f7fe3"/><circle cx="170" cy="140" r="52" fill="#1d4f91"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<line x1="170" y1="140" x2="${170 + 46 * Math.cos(i * .785)}" y2="${140 + 46 * Math.sin(i * .785)}" stroke="#9cc3f5" stroke-width="4"/>`).join('')}
    <polygon points="268,128 282,120 296,128 296,144 282,152 268,144" fill="#0d2240"/><text x="282" y="178" font-size="13" text-anchor="middle" fill="#dbeafe">손잡이 구멍</text>`),

  crank: () => svg(`<rect width="400" height="260" fill="#1b2232"/>
    <path d="M110 190 L110 80 L290 80" fill="none" stroke="#e5483b" stroke-width="18" stroke-linejoin="round" stroke-linecap="round"/>
    <polygon points="290,62 306,71 306,89 290,98 274,89 274,71" fill="#9ca3af"/><rect x="96" y="180" width="28" height="50" rx="8" fill="#6b4a2f"/>`),

  wire: () => svg(`<rect width="400" height="260" fill="#10151f"/><ellipse cx="220" cy="210" rx="140" ry="24" fill="#2d4a6b"/>
    <path d="M40 20 q60 80 160 150" stroke="#111" stroke-width="9" fill="none"/><path d="M200 170 l18 -12 l-6 16 l20 -8 l-10 14" stroke="#5ab0ff" stroke-width="4" fill="none"/>
    <text x="300" y="80" font-size="40" fill="#ffd23f">⚠</text>`),

  opendoor: () => svg(`<rect width="400" height="260" fill="#253049"/><rect x="130" y="40" width="140" height="220" fill="#151a24"/>
    <path d="M140 250 l0 -30 l30 0 l0 -30 l30 0 l0 -30 l30 0 l0 -30 l30 0" fill="none" stroke="#c9a24a" stroke-width="4"/>
    <polygon points="270,40 330,20 330,250 270,260" fill="#4b5563"/><line x1="170" y1="20" x2="250" y2="110" stroke="#e5483b" stroke-width="5"/>`),

  power: () => svg(`<rect width="400" height="260" fill="#16202f"/>
    <circle cx="200" cy="110" r="70" fill="#ffd23f" opacity=".25"/><circle cx="200" cy="110" r="40" fill="#ffe680"/>
    <path d="M212 60 L182 118 L204 118 L188 168 L226 100 L204 100 Z" fill="#ff9f1a"/>
    <text x="200" y="230" font-size="20" text-anchor="middle" fill="#ffe680" font-weight="700">전기가 들어왔어요</text>`),

  office: () => svg(`<rect width="400" height="260" fill="#2b3a52"/><rect y="200" width="400" height="60" fill="#3a2a20"/>
    <rect x="14" y="38" width="76" height="90" fill="#0e1625"/>${rain(18, 40, 66, 84, 9)}
    <rect x="40" y="160" width="210" height="14" fill="#6b4a2f"/><rect x="52" y="174" width="12" height="40" fill="#5a3d26"/><rect x="226" y="174" width="12" height="40" fill="#5a3d26"/>
    <rect x="68" y="140" width="64" height="20" fill="#e9e2cc" stroke="#6b4a2f"/><line x1="100" y1="140" x2="100" y2="160" stroke="#6b4a2f"/>
    <rect x="160" y="128" width="72" height="32" rx="4" fill="#3d3d3d"/><circle cx="180" cy="144" r="8" fill="#888"/><circle cx="212" cy="144" r="8" fill="#888"/>
    <circle cx="160" cy="68" r="32" fill="#c9a24a"/><circle cx="160" cy="68" r="26" fill="#efe7d4"/><line x1="160" y1="68" x2="146" y2="50" stroke="#c0392b" stroke-width="3"/>
    <rect x="290" y="0" width="80" height="18" fill="#1b2232"/><rect x="305" y="18" width="50" height="10" fill="#f0c23a"/>
    ${[0, 1, 2, 3, 4, 5].map(i => `<line x1="300" y1="${30 + i * 30}" x2="360" y2="${30 + i * 30}" stroke="#a87b4f" stroke-width="5"/>`).join('')}
    <line x1="300" y1="20" x2="300" y2="200" stroke="#a87b4f" stroke-width="6"/><line x1="360" y1="20" x2="360" y2="200" stroke="#a87b4f" stroke-width="6"/>
    ${badge(100, 124, 53, 'grey')}${badge(196, 112, 27, 'machine')}${badge(200, 50, 16, 'grey')}${badge(330, 46, 41, 'code')}`),

  log: () => `<div class="log"><div class="logpage">
    <h4>기상 관측 일지</h4>
    <table><thead><tr><th>날짜</th><th>날씨</th><th>바람</th><th>기압</th></tr></thead><tbody>
    <tr><td>18일</td><td>맑음</td><td>남서</td><td>1021</td></tr>
    <tr><td>19일</td><td>천둥번개</td><td>북</td><td>997</td></tr>
    <tr><td>20일</td><td>흐림</td><td>서</td><td>1013</td></tr>
    <tr><td>21일</td><td>천둥번개</td><td>북동</td><td>984</td></tr>
    <tr><td>22일</td><td>비</td><td>동</td><td>1006</td></tr>
    <tr><td>23일</td><td>천둥번개</td><td>남</td><td>992</td></tr>
    <tr><td>24일</td><td>천둥번개</td><td>?</td><td></td></tr></tbody></table>
    <p class="memo">해치 번호를 또 잊었냐고? 번개 치던 날들의 <b>꼬리</b>만 차례로 이으면 되지. 오늘 것도 빼먹지 말 것.<br><span>— 관측소장</span></p>
    <span class="pencil" data-n="64" aria-hidden="true">64</span></div></div>`,

  morse: () => {
    const D = ['−−−−−', '·−−−−', '··−−−', '···−−', '····−', '·····', '−····', '−−···', '−−−··', '−−−−·'];
    return `<div class="morse">${D.map((d, i) => `<div><b>${i}</b><span>${d}</span></div>`).join('')}<p>· 짧게 &nbsp; − 길게</p></div>`;
  },

  barometer: () => {
    const cx = 200, cy = 140, r = 104, lo = 940, hi = 1060, a0 = -120, a1 = 120;
    const ang = v => (a0 + (v - lo) / (hi - lo) * (a1 - a0)) * Math.PI / 180;
    let t = '';
    for (let v = lo; v <= hi; v += 2) {
      const a = ang(v), big = v % 10 === 0, r2 = big ? r - 16 : r - 8;
      t += `<line x1="${(cx + r * Math.sin(a)).toFixed(1)}" y1="${(cy - r * Math.cos(a)).toFixed(1)}" x2="${(cx + r2 * Math.sin(a)).toFixed(1)}" y2="${(cy - r2 * Math.cos(a)).toFixed(1)}" stroke="#2b2b2b" stroke-width="${big ? 2.5 : 1.2}"/>`;
      if (v % 20 === 0) t += `<text x="${(cx + (r - 32) * Math.sin(a)).toFixed(1)}" y="${(cy - (r - 32) * Math.cos(a) + 5).toFixed(1)}" font-size="13" font-weight="700" text-anchor="middle" fill="#2b2b2b">${v}</text>`;
    }
    const nd = (v, len, col, w) => { const a = ang(v); return `<line x1="${cx}" y1="${cy}" x2="${(cx + len * Math.sin(a)).toFixed(1)}" y2="${(cy - len * Math.cos(a)).toFixed(1)}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/>`; };
    return svg(`<rect width="400" height="260" fill="#2b3a52"/><circle cx="${cx}" cy="${cy}" r="${r + 12}" fill="#c9a24a"/><circle cx="${cx}" cy="${cy}" r="${r + 2}" fill="#f3ecd8"/>${t}
      <text x="${cx - 62}" y="${cy + 70}" font-size="12" fill="#555" text-anchor="middle">폭풍</text><text x="${cx + 62}" y="${cy + 70}" font-size="12" fill="#555" text-anchor="middle">맑음</text>
      <text x="${cx}" y="${cy + 46}" font-size="11" fill="#777" text-anchor="middle">hPa</text>
      ${nd(992, r - 22, '#a07a2c', 5)}${nd(978, r - 6, '#d22', 3)}<circle cx="${cx}" cy="${cy}" r="8" fill="#5b4a2f"/>`, '0 0 400 270');
  },

  tape: () => svg(`<rect width="400" height="260" fill="#1f2735"/><rect x="60" y="50" width="280" height="170" rx="14" fill="#3d3d3d"/>
    <rect x="96" y="76" width="208" height="84" rx="8" fill="#d9d2bd"/><circle cx="150" cy="118" r="22" fill="#333"/><circle cx="250" cy="118" r="22" fill="#333"/>
    <text x="200" y="98" font-size="12" text-anchor="middle" fill="#333">구조대 호출 주파수</text>
    ${[0, 1, 2, 3].map(i => `<rect x="${96 + i * 54}" y="178" width="44" height="22" rx="4" fill="#666"/>`).join('')}
    <circle cx="318" cy="70" r="7" fill="#444" class="lamp"/>`),

  hatch: () => svg(`<rect width="400" height="260" fill="#1b2232"/><rect x="80" y="40" width="240" height="160" fill="#4b5563" stroke="#2c323b" stroke-width="6"/>
    <rect x="160" y="150" width="80" height="70" rx="10" fill="#f0c23a"/><path d="M178 150 v-26 a22 22 0 0 1 44 0 v26" fill="none" stroke="#9ca3af" stroke-width="8"/>
    ${[0, 1, 2, 3].map(i => `<rect x="${168 + i * 17}" y="176" width="14" height="22" rx="2" fill="#2b2100"/>`).join('')}
    <text x="200" y="80" font-size="15" text-anchor="middle" fill="#e5e7eb">번개는 꼬리로 기억한다</text>`),

  openhatch: () => svg(`<rect width="400" height="260" fill="#0e1625"/>${rain(0, 0, 400, 200, 40)}
    <path d="M240 10 L210 80 L232 80 L200 150" fill="none" stroke="#ffe680" stroke-width="6"/>
    <rect x="110" y="170" width="180" height="90" fill="#4b5563"/><rect x="130" y="180" width="140" height="80" fill="#05070b"/>`),

  roof: () => svg(`<rect width="400" height="260" fill="#0e1625"/>${rain(0, 0, 400, 260, 46)}
    <path d="M300 0 L262 70 L288 70 L250 140" fill="none" stroke="#ffe680" stroke-width="5"/>
    <rect y="200" width="400" height="60" fill="#3b4656"/>
    <line x1="110" y1="200" x2="110" y2="90" stroke="#8b6b3a" stroke-width="6"/><path d="M60 90 L160 90 M150 80 L165 90 L150 100 M70 82 L60 90 L70 98" stroke="#b7791f" stroke-width="6" fill="none"/>
    <rect x="94" y="180" width="32" height="20" fill="#6b4a2f"/>
    <rect x="236" y="150" width="96" height="50" rx="6" fill="#2f4f7f"/><line x1="320" y1="150" x2="350" y2="40" stroke="#cbd5e1" stroke-width="4"/>
    ${badge(150, 130, 55, 'machine')}${badge(284, 140, 70, 'blue')}`),

  vane: () => svg(`<rect width="400" height="260" fill="#0e1625"/>${rain(0, 0, 400, 260, 30)}
    <line x1="200" y1="240" x2="200" y2="90" stroke="#8b6b3a" stroke-width="8"/><path d="M110 90 L290 90 M270 76 L292 90 L270 104 M126 78 L110 90 L126 102" stroke="#b7791f" stroke-width="8" fill="none"/>
    <rect x="176" y="210" width="48" height="30" fill="#6b4a2f"/><rect x="186" y="220" width="28" height="10" fill="#3a2a20"/>`),

  drawer: () => svg(`<rect width="400" height="260" fill="#1b2232"/><rect x="110" y="110" width="180" height="100" fill="#6b4a2f"/>
    <rect x="130" y="80" width="140" height="50" fill="#8a6a45"/><rect x="170" y="90" width="60" height="26" rx="6" fill="#efe7d4"/>`),

  crystal: () => svg(`<rect width="400" height="260" fill="#1b2232"/><rect x="150" y="80" width="100" height="70" rx="12" fill="#c0c7d2"/>
    <line x1="175" y1="150" x2="175" y2="200" stroke="#e5483b" stroke-width="6"/><line x1="225" y1="150" x2="225" y2="200" stroke="#e5483b" stroke-width="6"/>
    <text x="200" y="122" font-size="14" text-anchor="middle" fill="#333" font-weight="700">X-TAL</text>`),

  radio: () => svg(`<rect width="400" height="260" fill="#0e1625"/>${rain(0, 0, 400, 260, 26)}
    <rect x="90" y="110" width="220" height="120" rx="10" fill="#2f7fe3"/><line x1="290" y1="110" x2="330" y2="20" stroke="#cbd5e1" stroke-width="5"/>
    <rect x="120" y="130" width="110" height="40" rx="5" fill="#0d2240"/><circle cx="270" cy="150" r="20" fill="#1d4f91"/>
    <rect x="130" y="186" width="40" height="28" fill="#05070b" stroke="#e5483b" stroke-dasharray="4 4" stroke-width="2"/>`),

  radio2: () => svg(`<rect width="400" height="260" fill="#0e1625"/>
    <rect x="90" y="110" width="220" height="120" rx="10" fill="#2fb36f"/><line x1="290" y1="110" x2="330" y2="20" stroke="#cbd5e1" stroke-width="5"/>
    <rect x="120" y="130" width="110" height="40" rx="5" fill="#062b19"/><text x="175" y="158" font-size="20" text-anchor="middle" fill="#7dffb2" font-weight="700">_ _ _</text><circle cx="270" cy="150" r="20" fill="#1a6b43"/>`),

  shock: () => svg(`<rect width="400" height="260" fill="#2a1306"/><path d="M220 20 L160 130 L205 130 L170 240 L260 100 L214 100 Z" fill="#ff7a1a"/>
    <text x="200" y="250" font-size="16" text-anchor="middle" fill="#ffd2a8">시간이 깎였어요</text>`),
  ouch: () => svg(`<rect width="400" height="260" fill="#2a1306"/><circle cx="200" cy="120" r="60" fill="#ff7a1a"/><text x="200" y="138" font-size="54" text-anchor="middle" fill="#2a1306" font-weight="900">!</text>`),
};

if (typeof module !== 'undefined') module.exports = { ART, TYPE_COLOR };
