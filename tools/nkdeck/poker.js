/* 神經衰弱程式畫：一般卡牌 52 張（第 i 張：花色 i/13 = 葵扇、紅心、階磚、梅花；點數 i%13 = A、2–10、J、Q、K） */
(function () {
  const N = window.NKD, { LG } = N;
  const SUITS = ['葵扇', '紅心', '階磚', '梅花'], RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
  /* 花色（中心 0,0，大約 100 高） */
  const SP = {
    s: '<path d="M0 -52C18 -30 52 -10 52 14C52 36 30 46 13 37C9 35 6 31 4 27C6 41 12 50 24 55L-24 55C-12 50 -6 41 -4 27C-6 31 -9 35 -13 37C-30 46 -52 36 -52 14C-52 -10 -18 -30 0 -52Z"/>',
    h: '<path d="M0 50C-22 30 -52 8 -52 -17C-52 -38 -36 -50 -21 -50C-9 -50 -2 -42 0 -33C2 -42 9 -50 21 -50C36 -50 52 -38 52 -17C52 8 22 30 0 50Z"/>',
    d: '<path d="M0 -55Q15 -26 41 0Q15 26 0 55Q-15 26 -41 0Q-15 -26 0 -55Z"/>',
    c: '<circle cx="0" cy="-25" r="22.5"/><circle cx="-25" cy="9" r="22.5"/><circle cx="25" cy="9" r="22.5"/><circle cx="0" cy="4" r="12"/><path d="M-4 8Q-2 40 -22 55L22 55Q2 40 4 8Z"/>',
  };
  const KEY = ['s', 'h', 'd', 'c'];
  const pip = (k, x, y, s, flip, fill) => `<g transform="translate(${x} ${y}) scale(${s})${flip ? ' rotate(180)' : ''}" fill="${fill}">${SP[k]}</g>`;
  /* 點數牌排位（x：160/250/340） */
  const L = 160, C = 250, R = 340;
  const LAY = {
    2: [[C, 170], [C, 530]], 3: [[C, 170], [C, 350], [C, 530]], 4: [[L, 170], [R, 170], [L, 530], [R, 530]],
    5: [[L, 170], [R, 170], [C, 350], [L, 530], [R, 530]], 6: [[L, 170], [R, 170], [L, 350], [R, 350], [L, 530], [R, 530]],
    7: [[L, 170], [R, 170], [C, 260], [L, 350], [R, 350], [L, 530], [R, 530]], 8: [[L, 170], [R, 170], [C, 260], [L, 350], [R, 350], [C, 440], [L, 530], [R, 530]],
    9: [[L, 170], [R, 170], [L, 290], [R, 290], [C, 350], [L, 410], [R, 410], [L, 530], [R, 530]],
    10: [[L, 170], [R, 170], [C, 230], [L, 290], [R, 290], [L, 410], [R, 410], [C, 470], [L, 530], [R, 530]],
  };
  const FONT = "font-family=\"'Liberation Serif','DejaVu Serif','FreeSerif',serif\" font-weight=\"bold\"";
  /* 皇冠、后冠、劍同羽毛（上半，中心 250,200） */
  const EMB = {
    K: (c) => `<path d="M178 252L168 168L206 206L226 150L250 196L274 150L294 206L332 168L322 252Z" fill="url(#gd)" stroke="#8a6410" stroke-width="2" stroke-linejoin="round"/><rect x="174" y="250" width="152" height="20" rx="4" fill="url(#gd)" stroke="#8a6410" stroke-width="2"/>${[168, 226, 274, 332].map((x, i) => `<circle cx="${x}" cy="${[168, 150, 150, 168][i]}" r="7" fill="#fff6d0" stroke="#8a6410" stroke-width="1.5"/>`).join('')}<circle cx="250" cy="226" r="11" fill="${c}"/><circle cx="208" cy="236" r="7" fill="${c}"/><circle cx="292" cy="236" r="7" fill="${c}"/>${[200, 225, 250, 275, 300].map((x) => `<circle cx="${x}" cy="260" r="4" fill="${c}"/>`).join('')}`,
    Q: (c) => `<path d="M176 262C176 220 196 196 212 210C214 180 236 160 250 176C264 160 286 180 288 210C304 196 324 220 324 262Z" fill="url(#gd)" stroke="#8a6410" stroke-width="2" stroke-linejoin="round"/>${[[192, 214], [214, 196], [250, 172], [286, 196], [308, 214]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#fffaf0" stroke="#b8a070" stroke-width="1.2"/>`).join('')}<path d="M250 200C242 214 242 228 250 240C258 228 258 214 250 200Z" fill="${c}"/><rect x="176" y="256" width="148" height="12" rx="6" fill="url(#gd)" stroke="#8a6410" stroke-width="1.5"/>${[196, 222, 250, 278, 304].map((x) => `<circle cx="${x}" cy="262" r="3.5" fill="${c}"/>`).join('')}`,
    J: (c) => `<g transform="rotate(-38 250 210)"><path d="M246 140L254 140L256 262L244 262Z" fill="#dfe4ee" stroke="#6a7088" stroke-width="1.5"/><path d="M250 128L256 142L244 142Z" fill="#dfe4ee" stroke="#6a7088" stroke-width="1.5"/><rect x="222" y="260" width="56" height="10" rx="4" fill="url(#gd)" stroke="#8a6410" stroke-width="1.5"/><rect x="245" y="270" width="10" height="26" fill="${c}"/><circle cx="250" cy="300" r="7" fill="url(#gd)" stroke="#8a6410" stroke-width="1.5"/></g><g transform="rotate(38 250 210)"><path d="M250 300C246 250 230 200 250 130C270 200 254 250 250 300Z" fill="${c}"/><path d="M250 296L250 140" stroke="#fff" stroke-opacity=".7" stroke-width="2"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M250 ${160 + i * 20}l-12 -8M250 ${160 + i * 20}l12 -8" stroke="#fff" stroke-opacity=".45" stroke-width="1.5"/>`).join('')}</g>`,
  };
  const card = (i) => {
    const sk = KEY[Math.floor(i / 13)], rk = RANKS[i % 13], red = sk === 'h' || sk === 'd', col = red ? '#c8142a' : '#16161e', fill = red ? 'url(#pr)' : 'url(#pk)';
    const defs = LG('pr', [[0, '#ea3446'], [1, '#b00c20']]) + LG('pk', [[0, '#40404e'], [1, '#0c0c12']]) + LG('gd', [[0, '#fff0a0'], [0.45, '#e8b83a'], [1, '#a87810']]) + `<pattern id="fp" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="22" fill="none"/><rect x="9" y="9" width="4" height="4" fill="${col}" opacity=".09"/></pattern>`;
    const fs = rk === '10' ? 58 : 66, ls = rk === '10' ? ' letter-spacing="-5"' : '';
    const idx = `<text x="${rk === '10' ? 60 : 62}" y="102" ${FONT} font-size="${fs}"${ls} text-anchor="middle" fill="${col}">${rk}</text>${pip(sk, 62, 142, 0.36, false, fill)}`;
    let mid = '';
    if (rk === 'A') {
      mid = `<circle cx="250" cy="350" r="150" fill="none" stroke="${col}" stroke-opacity=".16" stroke-width="2"/><circle cx="250" cy="350" r="162" fill="none" stroke="${col}" stroke-opacity=".22" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`
        + [0, 90, 180, 270].map((a) => `<g transform="rotate(${a} 250 350)"><path d="M250 178l8 10l-8 10l-8 -10z" fill="${col}" opacity=".35"/></g>`).join('')
        + pip(sk, 250, 350, sk === 's' ? 2.3 : 2.05, false, fill)
        + (sk === 's' ? `<g transform="translate(250 350) scale(1.05)" fill="#fff">${SP.s}</g><g transform="translate(250 350) scale(.82)" fill="${fill}">${SP.s}</g>` : '');
    } else if (LAY[rk]) {
      mid = LAY[rk].map(([x, y]) => pip(sk, x, y, 0.62, y > 350, fill)).join('');
    } else {
      const half = `<g transform="translate(0 -14)">${EMB[rk](col)}</g><text x="250" y="${rk === 'Q' ? 314 : 322}" ${FONT} font-size="${rk === 'Q' ? 84 : 92}" text-anchor="middle" fill="${col}">${rk}</text>${pip(sk, 170, 296, 0.3, false, fill)}${pip(sk, 330, 296, 0.3, false, fill)}`;
      mid = `<rect x="104" y="112" width="292" height="476" rx="12" fill="#fffdf4"/><rect x="104" y="112" width="292" height="476" rx="12" fill="url(#fp)"/>`
        + `<g clip-path="url(#fc)">${half}<g transform="rotate(180 250 350)">${half}</g></g>`
        + `<path d="M120 350L380 350" stroke="${col}" stroke-opacity=".35" stroke-width="1.5"/>`
        + `<rect x="104" y="112" width="292" height="476" rx="12" fill="none" stroke="${col}" stroke-width="3"/><rect x="113" y="121" width="274" height="458" rx="8" fill="none" stroke="#c8a040" stroke-width="1.5"/>`;
    }
    const clip = '<clipPath id="fc"><rect x="106" y="114" width="288" height="472" rx="11"/></clipPath>';
    return N.wrap('poker', defs + clip, `${mid}${idx}<g transform="rotate(180 250 350)">${idx}</g>`);
  };
  const names = [], cards = [];
  for (let i = 0; i < 52; i++) { names.push(`${SUITS[Math.floor(i / 13)]} ${RANKS[i % 13]}`); cards.push(() => card(i)); }
  N.decks.poker = { cards, names };
})();
