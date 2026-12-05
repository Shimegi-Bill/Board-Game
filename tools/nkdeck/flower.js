/* 神經衰弱程式畫：花 15 款（深綠底） */
(function () {
  const N = window.NKD, { sm, RG, LG, r1, rng, deg } = N;
  const SH = '<filter id="sh" x="-30%" y="-30%" width="160%" height="160%"><feColorMatrix type="matrix" values="0 0 0 0 0 0 0 0 0 .03 0 0 0 0 .02 0 0 0 .6 0"/><feGaussianBlur stdDeviation="9"/></filter>';
  /* body 入面 <g id="F">…</g> 會自動加落地影 */
  const V = (defs, body) => N.wrap('flower', SH + defs + `<g id="F">${body}</g>`, '<use href="#F" transform="translate(7 12)" filter="url(#sh)"/><use href="#F"/>');
  const cards = [], names = [];
  const add = (nm, fn) => { names.push(nm); cards.push(fn); };
  const P = (p) => `${r1(p[0])} ${r1(p[1])}`;
  const tr = (x, y, a, s = 1) => `translate(${r1(x)} ${r1(y)}) rotate(${r1(a)})${s !== 1 ? ` scale(${s})` : ''}`;
  /* 一圈花瓣 */
  const ring = (x, y, n, len, w, kind, a0, fill, R, jl = 0, ja = 0, ex = '') => {
    let s = '';
    for (let i = 0; i < n; i++) { const a = a0 + (360 * i) / n + (R ? (R() - 0.5) * ja : 0), L = len * (1 + (R ? (R() - 0.5) * jl : 0)); s += `<path transform="${tr(x, y, a)}" d="${N.petal(L, w, kind)}" fill="${fill}"${ex}/>`; }
    return s;
  };
  /* 一塊普通葉（中脈＋側脈） */
  const leaf = (x, y, a, L, W, fill, vein = '#b8e08a', teeth = 0) => {
    const o = { x0: x, y0: y, L, tilt: a }, wf = (t) => W * Math.sin(Math.PI * Math.min(1, t ** 0.85)) ** 0.9 * (teeth ? 1 - 0.08 + 0.08 * N.saw(t * teeth) : 1);
    const pts = N.bilat({ ...o, wL: wf, n: 160 }), m0 = N.mid(o, 0), m1 = N.mid(o, 0.95);
    let v = `<path d="M${P(m0)}L${P(m1)}" stroke="${vein}" stroke-width="2.4" stroke-opacity=".6"/>`;
    for (let k = 1; k <= 5; k++) { const t = k / 6.2; for (const sd of [-1, 1]) { const m = N.mid(o, t), e = N.rot([x + sd * wf(t + 0.1) * 0.85, y - L * (t + 0.12)], a * deg, x, y); v += `<path d="M${P(m)}L${P(e)}" stroke="${vein}" stroke-width="1.3" stroke-opacity=".45"/>`; } }
    return `<path d="${teeth ? N.pl(pts) : sm(pts)}" fill="${fill}"/>${v}`;
  };
  const stem = (d, w = 7, c = '#4f8a2e') => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#d8f0a8" stroke-opacity=".35" stroke-width="${r1(w * 0.3)}" fill="none" stroke-linecap="round" transform="translate(-1.5 0)"/>`;
  const LV = LG('lv', [[0, '#2e6a22'], [0.5, '#5a9e3a'], [1, '#8cc45a']], 0, 1, 0, 0) + LG('lv2', [[0, '#24561a'], [1, '#4e8a30']], 0, 1, 0, 0);

  /* 1 櫻花 */
  add('櫻花', () => {
    const flower = (x, y, R, rot) => {
      let s = ring(x, y, 5, R, R * 0.62, 'notch', rot, 'url(#sk)');
      for (let i = 0; i < 5; i++) s += `<path transform="${tr(x, y, rot + i * 72)}" d="M0 -8L0 ${r1(-R * 0.72)}M0 -10L${r1(-R * 0.18)} ${r1(-R * 0.62)}M0 -10L${r1(R * 0.18)} ${r1(-R * 0.62)}" stroke="#e66a98" stroke-opacity=".28" stroke-width="1.4" fill="none"/>`;
      s += `<circle cx="${x}" cy="${y}" r="${r1(R * 0.24)}" fill="#c8285e" opacity=".55" filter="url(#b4)"/>`;
      const Q = rng(x + y);
      for (let k = 0; k < 20; k++) { const a = Q() * 360, l = R * (0.28 + Q() * 0.16), e = N.rot([x, y - l], a * deg, x, y); s += `<path d="M${x} ${y}L${P(e)}" stroke="#ffd8e4" stroke-width="1.2"/><circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="2.6" fill="#f0b83a"/>`; }
      return s;
    };
    const bud = (x, y, a) => `<g transform="${tr(x, y, a)}"><path d="M0 0L0 26" stroke="#5a3a2a" stroke-width="3"/><ellipse cx="0" cy="-12" rx="13" ry="19" fill="url(#skb)"/><path d="M-12 2Q-8 -10 0 -6Q8 -10 12 2Q0 10 -12 2Z" fill="#6a3a2a"/></g>`;
    const br = 'M30 560C120 520 200 470 250 430C300 390 360 350 470 300M250 430C270 380 300 330 330 250M330 250C350 210 380 170 420 140';
    let len = '';
    const R = rng(5);
    for (let i = 0; i < 16; i++) { const t = R(), x = 40 + 400 * t, y = 556 - 250 * t; len += `<rect x="${r1(x - 5)}" y="${r1(y)}" width="10" height="2" fill="#8a6a5a" opacity=".55" transform="rotate(-28 ${r1(x)} ${r1(y)})"/>`; }
    const defs = LG('sk', [[0, '#e85a92'], [0.32, '#ffb4ce'], [0.75, '#fff0f5'], [1, '#ffffff']], 0, 1, 0, 0) + LG('skb', [[0, '#d83a72'], [1, '#ffb8d0']], 0, 1, 0, 0) + LG('skr', [[0, '#2a1a14'], [1, '#5a3a2c']], 0, 0, 0, 1);
    return V(defs, `<path d="${br}" stroke="url(#skr)" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${br}" stroke="#8a6050" stroke-opacity=".5" stroke-width="3" fill="none" transform="translate(-2 -4)"/>${len}${bud(420, 150, 30)}${bud(110, 520, -60)}${flower(190, 330, 92, 8)}${flower(360, 470, 80, 30)}${flower(370, 250, 58, -12)}`);
  });

  /* 2 向日葵 */
  add('向日葵', () => {
    const x = 250, y = 320, R = rng(2);
    let seeds = '';
    const n = 520;
    for (let i = 1; i <= n; i++) { const r = 84 * Math.sqrt(i / n), a = i * 137.508 * deg, sx = x + r * Math.cos(a), sy = y + r * Math.sin(a), sz = 1.6 + 1.6 * (r / 84); seeds += `<circle cx="${r1(sx)}" cy="${r1(sy)}" r="${r1(sz)}" fill="${r > 60 ? (i % 3 ? '#5a3010' : '#8a5a1a') : i % 2 ? '#2a1206' : '#4a2408'}"/>`; }
    const defs = LG('sfa', [[0, '#c87808'], [0.4, '#f0a810'], [1, '#ffc828']], 0, 1, 0, 0) + LG('sfb', [[0, '#e89a0a'], [0.35, '#ffd21a'], [0.8, '#ffe866'], [1, '#fff2a0']], 0, 1, 0, 0) + RG('sfd', [[0, '#2a1004'], [0.75, '#4a2408'], [1, '#6a3a0e']]);
    return V(LV + defs, `${stem('M250 400Q262 520 240 670', 12)}${leaf(246, 560, -62, 170, 62, 'url(#lv)', '#c8e89a', 26)}${leaf(250, 610, 58, 150, 54, 'url(#lv2)', '#b8d88a', 24)}${ring(x, y, 24, 168, 28, 'point', 7.5, 'url(#sfa)', R, 0.12, 4)}${ring(x, y, 24, 156, 30, 'point', 0, 'url(#sfb)', R, 0.1, 4)}<circle cx="${x}" cy="${y}" r="94" fill="#3a1a06"/><circle cx="${x}" cy="${y}" r="88" fill="url(#sfd)"/>${seeds}<circle cx="${x}" cy="${y}" r="88" fill="none" stroke="#c88a1a" stroke-width="3" opacity=".5"/><ellipse cx="${x - 30}" cy="${y - 36}" rx="40" ry="22" transform="rotate(-30 ${x - 30} ${y - 36})" fill="#fff" opacity=".1" filter="url(#b8)"/>`);
  });

  /* 3 玫瑰（上面望落去） */
  add('玫瑰', () => {
    const x = 250, y = 330, R = rng(3);
    let s = '';
    const rings = [[5, 162, 104, 0], [5, 136, 90, 36], [5, 110, 74, 10], [4, 84, 58, 50], [4, 62, 44, 15], [3, 42, 32, 70]];
    rings.forEach(([n, L, W, a0], k) => {
      for (let i = 0; i < n; i++) {
        const a = a0 + (360 * i) / n + (R() - 0.5) * 10, l = L * (1 + (R() - 0.5) * 0.08);
        s += `<path transform="${tr(x, y, a)}" d="${N.petal(l, W, 'wide')}" fill="url(#rp${Math.min(k, 3)})"/><path transform="${tr(x, y, a)}" d="M${r1(-W * 0.62)} ${r1(-l * 0.9)}C${r1(-W * 0.3)} ${r1(-l * 1.04)} ${r1(W * 0.3)} ${r1(-l * 1.04)} ${r1(W * 0.62)} ${r1(-l * 0.9)}" stroke="#ff8a96" stroke-opacity="${0.55 - k * 0.06}" stroke-width="${3 - k * 0.3}" fill="none"/>`;
      }
    });
    s += `<path d="M${x} ${y}m-6 0a6 6 0 1 1 12 0a12 12 0 1 1 -24 0a18 18 0 1 1 36 0" stroke="#4a000c" stroke-width="3" fill="none" opacity=".7"/>`;
    const defs = [0, 1, 2, 3].map((k) => LG('rp' + k, [[0, ['#5a0010', '#4a000c', '#3a0008', '#2a0006'][k]], [0.55, ['#b8101e', '#a80c1c', '#900818', '#7a0614'][k]], [0.9, ['#e8283a', '#dc2232', '#c81a2c', '#b01424'][k]], [1, '#ff5a64']], 0, 1, 0, 0)).join('');
    return V(LV + defs, `${leaf(150, 520, -128, 150, 52, 'url(#lv2)', '#a8d07a', 30)}${leaf(350, 530, 124, 140, 50, 'url(#lv2)', '#a8d07a', 30)}${leaf(250, 470, 180, 160, 54, 'url(#lv)', '#c0e08a', 30)}${s}`);
  });

  /* 4 鬱金香 */
  add('鬱金香', () => {
    const tulip = (x, y, s, h) => {
      const cup = (dx, w, ht, f) => `<path d="M${x + dx * s} ${y + 60 * s}C${x + (dx - w) * s} ${y + 40 * s} ${x + (dx - w * 1.05) * s} ${y - ht * 0.5 * s} ${x + (dx - w * 0.35) * s} ${y - ht * s}Q${x + dx * s} ${y - ht * 0.8 * s} ${x + (dx + w * 0.35) * s} ${y - ht * s}C${x + (dx + w * 1.05) * s} ${y - ht * 0.5 * s} ${x + (dx + w) * s} ${y + 40 * s} ${x + dx * s} ${y + 60 * s}Z" fill="${f}"/>`;
      return stem(`M${x} ${y + 50 * s}Q${x + h * 0.1} ${y + 300 * s} ${x - h * 0.15} 680`, 8 * s) + cup(-34, 50, 108, 'url(#tb)') + cup(34, 50, 108, 'url(#tb)') + cup(0, 46, 122, 'url(#tc2)') + cup(-40, 40, 92, 'url(#ta)') + cup(40, 40, 92, 'url(#ta)') + `<path d="M${x} ${y + 50 * s}L${x} ${y - 70 * s}" stroke="#ffe08a" stroke-opacity=".35" stroke-width="${4 * s}"/>${N.hl(x - 40 * s, y - 20 * s, 8 * s, 40 * s, 10, 0.3, 4)}`;
    };
    const defs = LG('ta', [[0, '#ffc21a'], [0.3, '#ff8a1e'], [0.8, '#f2481e'], [1, '#d82a18']], 0, 1, 0, 0) + LG('tb', [[0, '#d8900a'], [0.4, '#d85a14'], [1, '#a82012']], 0, 1, 0, 0) + LG('tc2', [[0, '#ffd23a'], [0.35, '#ff9a28'], [1, '#e84a1e']], 0, 1, 0, 0);
    const blade = (x, a, L, W, f) => leaf(x, 690, a, L, W, f, '#c8e8a0');
    return V(LV + defs, `${blade(200, -16, 380, 46, 'url(#lv2)')}${tulip(180, 250, 1.05, 30)}${tulip(340, 360, 0.9, -40)}${blade(300, 14, 330, 44, 'url(#lv)')}${blade(250, -4, 250, 36, 'url(#lv)')}`);
  });

  /* 5 雛菊 */
  add('雛菊', () => {
    const daisy = (x, y, R, a0, sd) => {
      const Q = rng(sd);
      let dots = '';
      for (let i = 0; i < 60; i++) { const r = R * 0.22 * Math.sqrt(i / 60), a = i * 137.5 * deg; dots += `<circle cx="${r1(x + r * Math.cos(a))}" cy="${r1(y + r * Math.sin(a))}" r="${r1(R * 0.014 + 0.8)}" fill="#c87808" opacity=".7"/>`; }
      return ring(x, y, 28, R, R * 0.1, 'round', a0 + 6, 'url(#db)', Q, 0.12, 6) + ring(x, y, 26, R * 0.94, R * 0.1, 'round', a0, 'url(#da)', Q, 0.12, 6) + `<circle cx="${x}" cy="${y}" r="${r1(R * 0.27)}" fill="#b86a08"/><circle cx="${x}" cy="${y}" r="${r1(R * 0.25)}" fill="url(#dc)"/>${dots}`;
    };
    const defs = LG('da', [[0, '#d8dce8'], [0.3, '#ffffff'], [1, '#ffffff']], 0, 1, 0, 0) + LG('db', [[0, '#a8acbc'], [0.4, '#e8eaf2'], [1, '#f6f6fa']], 0, 1, 0, 0) + RG('dc', [[0, '#fff27a'], [0.5, '#ffd21e'], [1, '#e89a0a']], { fx: 0.4, fy: 0.35 });
    return V(LV + defs, `${stem('M190 300Q170 500 196 680', 7)}${stem('M340 470Q360 580 330 680', 6)}${leaf(184, 600, -40, 110, 30, 'url(#lv)', '#c8e8a0', 14)}${leaf(342, 640, 36, 100, 26, 'url(#lv2)', '#c8e8a0', 14)}${daisy(190, 290, 128, 0, 5)}${daisy(345, 470, 92, 10, 9)}`);
  });

  /* 6 蓮花 */
  add('蓮花', () => {
    const bx = 250, by = 470;
    const pet = (a, L, W, f) => `<path transform="${tr(bx, by, a)}" d="${N.petal(L, W, 'point')}" fill="${f}"/><path transform="${tr(bx, by, a)}" d="M0 -10L0 ${-L * 0.85}M-6 -12Q${-W * 0.5} ${-L * 0.5} -4 ${-L * 0.86}M6 -12Q${W * 0.5} ${-L * 0.5} 4 ${-L * 0.86}" stroke="#ff8ab0" stroke-opacity=".3" stroke-width="1.4" fill="none"/>`;
    let s = '';
    for (const [a, L, W, f] of [[-78, 150, 50, 'url(#lb)'], [78, 150, 50, 'url(#lb)'], [-52, 190, 58, 'url(#lb)'], [52, 190, 58, 'url(#lb)'], [-24, 214, 62, 'url(#la)'], [24, 214, 62, 'url(#la)'], [0, 226, 64, 'url(#la)'], [-62, 176, 60, 'url(#la)'], [62, 176, 60, 'url(#la)'], [-34, 196, 64, 'url(#la)'], [34, 196, 64, 'url(#la)'], [-12, 170, 58, 'url(#la)'], [12, 170, 58, 'url(#la)']]) s += pet(a, L, W, f);
    const pad = `<path d="M250 548L250 520C160 510 60 520 52 560C44 610 150 642 250 640C350 642 456 610 448 560C440 520 340 510 254 520L254 548Z" fill="url(#lp)"/>` + [-150, -100, -50, 50, 100, 150].map((dx) => `<path d="M252 556L${252 + dx * 1.3} ${dx * dx > 9000 ? 584 : 620}" stroke="#a8d87a" stroke-opacity=".4" stroke-width="2"/>`).join('');
    const ripple = [0, 1, 2].map((i) => `<ellipse cx="250" cy="600" rx="${230 + i * 14}" ry="${66 + i * 8}" fill="none" stroke="#8ac0b0" stroke-opacity="${0.18 - i * 0.05}" stroke-width="2"/>`).join('');
    const defs = LG('la', [[0, '#fff8e8'], [0.35, '#fff0f4'], [0.75, '#ffb8d0'], [1, '#f2558e']], 0, 1, 0, 0) + LG('lb', [[0, '#f8d8e0'], [0.5, '#ffa8c4'], [1, '#e2407a']], 0, 1, 0, 0) + RG('lp', [[0, '#5a9a3a'], [0.7, '#3a7a2a'], [1, '#24561a']], { cy: 0.4 });
    return V(defs, `${ripple}${pad}${s}<ellipse cx="250" cy="420" rx="26" ry="10" fill="#e8c83a" opacity=".85"/>`);
  });

  /* 7 薰衣草 */
  add('薰衣草', () => {
    const R = rng(7);
    const tops = [[120, 150, -22], [190, 110, -10], [258, 96, 2], [326, 120, 14], [392, 168, 26]];
    let st = '', sp = '';
    for (const [tx, ty] of tops) st += stem(`M250 560Q${r1((tx + 250) / 2)} ${r1((ty + 560) / 2 + 40)} ${tx} ${ty}`, 4, '#5a8a4a');
    st += stem('M250 560Q244 620 230 680', 5, '#5a8a4a') + stem('M256 560Q262 620 276 676', 5, '#5a8a4a');
    for (const [tx, ty, a] of tops) {
      for (let k = 0; k < 13; k++) {
        const t = k / 13, cx = tx - (tx - 250) * t * 0.36, cy = ty + 210 * t * 0.92, sz = 1 - t * 0.25;
        for (let j = 0; j < 7; j++) { const ox = (R() - 0.5) * 26 * sz, oy = (R() - 0.5) * 12; sp += `<ellipse cx="${r1(cx + ox)}" cy="${r1(cy + oy)}" rx="${r1(6 * sz)}" ry="${r1(8.5 * sz)}" transform="rotate(${r1(a + ox * 2)} ${r1(cx + ox)} ${r1(cy + oy)})" fill="${['#6a3ab0', '#8a5ad0', '#a47ae6', '#5a2a98', '#b896f0'][Math.floor(R() * 5)]}"/>`; }
      }
    }
    const bow = `<path d="M250 548C210 500 160 520 176 552C190 580 232 566 250 556Z" fill="url(#rb)"/><path d="M252 548C292 500 342 520 326 552C312 580 270 566 252 556Z" fill="url(#rb)"/><path d="M246 558L214 640L232 632L240 648L252 562Z" fill="url(#rb)"/><path d="M256 558L290 636L272 630L264 646L252 562Z" fill="url(#rb)"/><rect x="236" y="540" width="30" height="26" rx="8" fill="#e8dcf6"/><path d="M190 540Q214 530 242 552M312 540Q290 530 262 552" stroke="#fff" stroke-opacity=".5" stroke-width="3" fill="none"/>`;
    return V(LG('rb', [[0, '#b89ae0'], [0.5, '#f2eafc'], [1, '#a088d0']], 0, 0, 1, 1), `${st}${sp}${bow}`);
  });

  /* 8 牽牛花 */
  add('牽牛花', () => {
    const x = 236, y = 290, Rr = 138;
    const rim = sm(N.polar(x, y, (t) => Rr * (1 + 0.05 * Math.cos(5 * t)), 60));
    let rays = '';
    for (let i = 0; i < 5; i++) { const a = i * 72; rays += `<path transform="${tr(x, y, a)}" d="M0 0L-16 ${-Rr * 0.95}Q0 ${-Rr * 1.04} 16 ${-Rr * 0.95}Z" fill="url(#mr)"/>`; }
    const heart = (hx, hy, a, s) => `<path transform="${tr(hx, hy, a, s)}" d="M0 0C-30 -20 -70 -10 -70 -60C-70 -100 -30 -110 0 -150C30 -110 70 -100 70 -60C70 -10 30 -20 0 0Z" fill="url(#lv)"/><path transform="${tr(hx, hy, a, s)}" d="M0 -4L0 -140M0 -40Q-30 -60 -50 -50M0 -40Q30 -60 50 -50M0 -80Q-24 -100 -40 -96M0 -80Q24 -100 40 -96" stroke="#c8e8a0" stroke-opacity=".5" stroke-width="2.5" fill="none"/>`;
    const side = `<g transform="translate(372 500) rotate(-30)"><path d="M0 70L-6 0C-30 -40 -80 -70 -86 -96Q0 -82 86 -96C80 -70 30 -40 6 0Z" fill="url(#ms)"/><ellipse cx="0" cy="-96" rx="86" ry="18" fill="url(#mg2)"/><path d="M-8 70Q0 90 8 70L4 40L-4 40Z" fill="#4f8a2e"/></g>`;
    const defs = RG('mg', [[0, '#ffffff'], [0.14, '#f4f0ff'], [0.3, '#b08af0'], [0.7, '#6a2ad8'], [1, '#4a14a8']], { fx: 0.5, fy: 0.5 }) + LG('mr', [[0, '#ffffff', 0.7], [0.5, '#e8d8ff', 0.4], [1, '#c0a0f8', 0.15]], 0, 1, 0, 0) + LG('ms', [[0, '#f8f0ff'], [0.6, '#a070e8'], [1, '#5a1ec0']], 0, 1, 0, 0) + RG('mg2', [[0, '#ffffff'], [0.3, '#c8a8f8'], [1, '#6a2ad8']]);
    const vine = 'M40 680C80 600 40 540 110 480C170 430 120 360 70 330M110 480C180 470 240 470 300 520M70 330C40 300 60 270 90 280';
    return V(LV + defs, `${stem(vine, 5, '#5a8a3a')}${heart(110, 480, -40, 0.9)}${heart(300, 640, 30, 0.75)}${side}<path d="${rim}" fill="url(#mg)"/>${rays}<circle cx="${x}" cy="${y}" r="18" fill="#e8f0c8" opacity=".9" filter="url(#b4)"/><circle cx="${x}" cy="${y}" r="7" fill="#f8f8e0"/><path d="${rim}" fill="none" stroke="#c8a8ff" stroke-opacity=".5" stroke-width="2"/>`);
  });

  /* 9 繡球花 */
  add('繡球花', () => {
    const R = rng(9), cx = 250, cy = 320, fl = [];
    for (let i = 0; i < 118; i++) { const a = i * 137.508 * deg + (R() - 0.5) * 0.3, r = 168 * Math.sqrt((i + 0.5) / 118) * (1 + (R() - 0.5) * 0.08); fl.push([cx + r * Math.cos(a), cy + r * Math.sin(a) * 0.86, R()]); }
    fl.sort((a, b) => a[1] - b[1]);
    const cols = ['#7aa0f6', '#9ab6ff', '#a898ee', '#8a8ae6', '#c4d0ff', '#6a8ae8', '#b8a8f6'];
    let s = '', clip = '';
    for (const [x, y, q] of fl) {
      const col = cols[Math.floor(q * cols.length)], rot = q * 90, sz = 26 + q * 6;
      clip += [0, 90, 180, 270].map((a) => `<path transform="${tr(x, y, rot)} rotate(${a})" d="${N.petal(sz, sz * 0.72, 'wide')}"/>`).join('');
      s += `<g transform="${tr(x, y, rot)}">${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" d="${N.petal(sz, sz * 0.72, 'wide')}" fill="${col}" stroke="#4a4ab0" stroke-opacity=".25" stroke-width="1"/>`).join('')}<circle r="3.4" fill="#eef0ff"/><circle r="1.6" fill="#5a5ac0"/></g>`;
    }
    const defs = RG('hs', [[0, '#000', 0], [0.6, '#000', 0], [1, '#101040', 0.55]], { cx: 0.45, cy: 0.35, r: 0.62 }) + `<clipPath id="hc">${clip}</clipPath>`;
    return V(LV + defs, `${leaf(180, 470, -128, 160, 64, 'url(#lv2)', '#a8d07a', 30)}${leaf(320, 470, 128, 160, 64, 'url(#lv2)', '#a8d07a', 30)}${leaf(250, 480, 180, 160, 60, 'url(#lv)', '#c0e08a', 28)}${s}<g clip-path="url(#hc)"><ellipse cx="${cx}" cy="${cy + 10}" rx="200" ry="182" fill="url(#hs)"/></g><ellipse cx="200" cy="240" rx="70" ry="40" transform="rotate(-25 200 240)" fill="#fff" opacity=".14" filter="url(#b16)"/>`);
  });

  /* 10 百合 */
  add('百合', () => {
    const x = 250, y = 330, R = rng(10);
    const pet = (a, L, W, f) => {
      let sp = '';
      for (let i = 0; i < 16; i++) { const t = 0.15 + R() * 0.45, ox = (R() - 0.5) * W * 0.9 * (1 - t); sp += `<ellipse cx="${r1(ox)}" cy="${r1(-L * t)}" rx="${r1(2 + R() * 2.5)}" ry="${r1(3 + R() * 3)}" fill="#8a0a3a" opacity=".75"/>`; }
      return `<g transform="${tr(x, y, a)}"><path d="${N.petal(L, W, 'point')}" fill="${f}"/><path d="M0 -6L0 ${-L * 0.9}" stroke="#ffffff" stroke-opacity=".5" stroke-width="3"/><path d="M0 -6L0 ${-L * 0.4}" stroke="#c8e88a" stroke-opacity=".6" stroke-width="5"/>${sp}<path d="${N.petal(L, W, 'point')}" fill="none" stroke="#ffffff" stroke-opacity=".75" stroke-width="5" filter="url(#b2)"/></g>`;
    };
    let s = '';
    for (let i = 0; i < 3; i++) s += pet(30 + i * 120, 196, 60, 'url(#lyb)');
    for (let i = 0; i < 3; i++) s += pet(90 + i * 120, 206, 64, 'url(#lya)');
    let stm = '';
    for (let i = 0; i < 6; i++) { const a = (i * 60 + 12) * deg, l = 120 + (i % 2) * 14, e = [x + l * Math.sin(a), y - l * Math.cos(a)], c = [x + l * 0.5 * Math.sin(a + 0.25), y - l * 0.5 * Math.cos(a + 0.25)]; stm += `<path d="M${x} ${y}Q${P(c)} ${P(e)}" stroke="#d8eab0" stroke-width="2.6" fill="none"/><ellipse cx="${r1(e[0])}" cy="${r1(e[1])}" rx="5" ry="13" transform="rotate(${r1(a / deg + 90)} ${r1(e[0])} ${r1(e[1])})" fill="#7a3a12"/>`; }
    stm += `<path d="M${x} ${y}Q${x - 20} ${y - 60} ${x - 10} ${y - 140}" stroke="#c8e09a" stroke-width="4" fill="none"/><circle cx="${x - 10}" cy="${y - 142}" r="8" fill="#9ab85a"/>`;
    const defs = LG('lya', [[0, '#b8084e'], [0.35, '#e8307a'], [0.8, '#ff8ab8'], [1, '#ffe4ef']], 0, 1, 0, 0) + LG('lyb', [[0, '#9a0640'], [0.4, '#d82a6e'], [0.85, '#ff7aac'], [1, '#ffd0e2']], 0, 1, 0, 0);
    return V(LV + defs, `${stem('M250 340Q262 520 240 690', 8)}${leaf(250, 520, -48, 170, 26, 'url(#lv2)')}${leaf(252, 590, 52, 160, 24, 'url(#lv)')}${s}<circle cx="${x}" cy="${y}" r="16" fill="#c8e08a" opacity=".8" filter="url(#b4)"/>${stm}`);
  });

  /* 11 菊花 */
  add('菊花', () => {
    const x = 250, y = 320, R = rng(11);
    let s = '';
    [[44, 170, 13, 'chb'], [40, 150, 14, 'cha'], [34, 124, 14, 'cha'], [28, 96, 13, 'chc'], [22, 70, 12, 'chc'], [16, 46, 11, 'chd'], [10, 26, 9, 'chd']].forEach(([n, L, W, g], k) => {
      for (let i = 0; i < n; i++) { const a = k * 9 + (360 * i) / n + (R() - 0.5) * 6, l = L * (1 + (R() - 0.5) * 0.1); s += `<path transform="${tr(x, y, a)}" d="${N.petal(l, W, 'round')}" fill="url(#${g})"/><path transform="${tr(x, y, a)}" d="M0 ${-l * 0.2}L0 ${-l * 0.9}" stroke="#b86a04" stroke-opacity=".35" stroke-width="1.6"/>`; }
    });
    const defs = LG('cha', [[0, '#c86a04'], [0.45, '#ffaa14'], [1, '#ffe05a']], 0, 1, 0, 0) + LG('chb', [[0, '#a85404'], [0.5, '#e88a0c'], [1, '#ffc23a']], 0, 1, 0, 0) + LG('chc', [[0, '#b86004'], [0.6, '#ffb21e'], [1, '#fff07a']], 0, 1, 0, 0) + LG('chd', [[0, '#c87a08'], [1, '#fff4a0']], 0, 1, 0, 0);
    return V(LV + defs, `${stem('M250 400Q240 540 256 690', 9)}${leaf(250, 560, -58, 150, 56, 'url(#lv2)', '#b8d88a', 18)}${leaf(254, 610, 64, 130, 50, 'url(#lv)', '#c8e89a', 16)}${s}<circle cx="${x}" cy="${y}" r="16" fill="#c87a08" opacity=".5" filter="url(#b4)"/>`);
  });

  /* 12 梅花 */
  add('梅花', () => {
    const flower = (x, y, Rr, rot) => {
      let s = ring(x, y, 5, Rr, Rr * 0.66, 'wide', rot, 'url(#pm)');
      s += `<circle cx="${x}" cy="${y}" r="${r1(Rr * 0.22)}" fill="#7a0a26" opacity=".7"/>`;
      const Q = rng(x * 7 + y);
      for (let k = 0; k < 26; k++) { const a = Q() * 360, l = Rr * (0.4 + Q() * 0.3), e = N.rot([x, y - l], a * deg, x, y); s += `<path d="M${x} ${y}L${P(e)}" stroke="#ffe0e8" stroke-width="1.1" stroke-opacity=".9"/><circle cx="${r1(e[0])}" cy="${r1(e[1])}" r="2.4" fill="#ffd23a"/>`; }
      return s + `<circle cx="${x}" cy="${y}" r="${r1(Rr * 0.1)}" fill="#d8e07a"/>`;
    };
    const bud = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#pmb)"/><path d="M${x - r * 0.7} ${y + r * 0.6}Q${x} ${y + r * 1.3} ${x + r * 0.7} ${y + r * 0.6}Z" fill="#4a1a12"/>`;
    const br = 'M70 680L110 560L90 470L170 380L150 300L230 210L260 120M170 380L290 350L360 260L440 230M110 560L230 530L320 560M150 300L80 230';
    const defs = RG('pm', [[0, '#8a0628'], [0.3, '#c8103a'], [0.75, '#ee2a52'], [1, '#ff6a84']], { cx: 0.5, cy: 1, r: 1 }) + RG('pmb', [[0, '#ff6a8a'], [1, '#a80a30']], { fx: 0.35, fy: 0.3 });
    return V(defs, `<path d="${br}" stroke="#1a0c08" stroke-width="16" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="${br}" stroke="#4a3024" stroke-width="5" fill="none" stroke-linejoin="round" transform="translate(-3 -2)"/>${bud(260, 118, 11)}${bud(440, 228, 10)}${bud(80, 228, 9)}${bud(320, 558, 10)}${flower(170, 380, 64, 10)}${flower(300, 340, 58, 40)}${flower(150, 560, 52, -10)}${flower(232, 212, 46, 20)}${flower(380, 260, 40, 0)}`);
  });

  /* 13 康乃馨 */
  add('康乃馨', () => {
    const bx = 250, by = 400, R = rng(13);
    const fan = (a0, a1, rr, n, fill, lift) => {
      const pts = [[bx, by + 4]];
      for (let i = 0; i <= n; i++) { const a = (a0 + ((a1 - a0) * i) / n) * deg, r = rr * (1 + (i % 2 ? -0.07 : 0.04) + (R() - 0.5) * 0.05); pts.push([bx + r * Math.sin(a), by - lift - r * Math.cos(a) * 0.82]); }
      return `<path d="${N.pl(pts)}" fill="${fill}"/>`;
    };
    let fr = '';
    for (const [a0, a1, rr, f, l] of [[-122, 122, 140, 'url(#ca2)', 0], [-104, 104, 142, 'url(#ca1)', 4], [-80, 80, 130, 'url(#ca2)', 4], [-62, 22, 112, 'url(#ca1)', 16], [-22, 62, 110, 'url(#ca1)', 14], [-46, 46, 88, 'url(#ca3)', 12], [-22, 22, 62, 'url(#ca3)', 14]]) fr += fan(a0, a1, rr, 56, f, l);
    let lines = '';
    for (let i = 0; i < 18; i++) { const a = (-80 + R() * 160) * deg, r = 60 + R() * 70; lines += `<path d="M${bx} ${by}L${r1(bx + r * Math.sin(a))} ${r1(by - r * Math.cos(a) * 0.82)}" stroke="#a8103a" stroke-opacity=".28" stroke-width="1.5"/>`; }
    const calyx = `<path d="M${bx - 26} ${by + 2}L${bx - 18} ${by + 100}Q${bx} ${by + 112} ${bx + 18} ${by + 100}L${bx + 26} ${by + 2}L${bx + 18} ${by - 24}L${bx + 8} ${by + 4}L${bx} ${by - 30}L${bx - 8} ${by + 4}L${bx - 18} ${by - 24}Z" fill="url(#cc2)"/><path d="M${bx - 8} ${by + 10}L${bx - 6} ${by + 96}M${bx + 8} ${by + 10}L${bx + 6} ${by + 96}" stroke="#c8e8b8" stroke-opacity=".4" stroke-width="2"/>`;
    const grass = (y, sd) => `<path d="M${bx} ${y}Q${bx + sd * 60} ${y - 10} ${bx + sd * 120} ${y - 60}Q${bx + sd * 60} ${y} ${bx} ${y + 8}Z" fill="#6a9a7a"/>`;
    const defs = LG('ca1', [[0, '#c8183e'], [0.5, '#f45a78'], [0.9, '#ff9aae'], [1, '#ffd0da']], 0, 1, 0, 0) + LG('ca2', [[0, '#a80c30'], [0.6, '#e8405e'], [1, '#ff7a92']], 0, 1, 0, 0) + LG('ca3', [[0, '#d02248'], [0.6, '#ff6a86'], [1, '#ffc0cc']], 0, 1, 0, 0) + LG('cc2', [[0, '#5a8a6a'], [0.5, '#8ab89a'], [1, '#4a7a5a']], 0, 0, 1, 0);
    return V(defs, `<g transform="translate(250 420) scale(1.32) translate(-250 -420)">${stem(`M${bx} ${by + 100}Q${bx + 10} 580 ${bx - 6} 640`, 8, '#6a9a7a')}${grass(550, -1)}${grass(590, 1)}${calyx}${fr}${lines}</g>`);
  });

  /* 14 虞美人 */
  add('虞美人', () => {
    const x = 250, y = 320;
    let s = '';
    for (const [a, L, W, f] of [[45, 168, 138, 'url(#pb)'], [225, 168, 138, 'url(#pb)'], [-45, 176, 146, 'url(#pa)'], [135, 176, 146, 'url(#pa)']]) {
      s += `<path transform="${tr(x, y, a)}" d="${N.petal(L, W, 'wide')}" fill="${f}"/>`;
      for (let k = -3; k <= 3; k++) s += `<path transform="${tr(x, y, a)}" d="M0 -20Q${k * 18} ${-L * 0.5} ${k * 26} ${-L * 0.94}" stroke="#7a0404" stroke-opacity=".22" stroke-width="2" fill="none"/>`;
      s += `<path transform="${tr(x, y, a)}" d="M${r1(-W * 0.7)} ${r1(-L * 0.88)}C${r1(-W * 0.35)} ${r1(-L * 1.05)} ${r1(W * 0.35)} ${r1(-L * 1.05)} ${r1(W * 0.7)} ${r1(-L * 0.88)}" stroke="#ff8a6a" stroke-opacity=".45" stroke-width="3" fill="none"/>`;
    }
    let stam = '';
    const R = rng(14);
    for (let i = 0; i < 70; i++) { const a = R() * 6.28, r = 40 + R() * 16; stam += `<circle cx="${r1(x + r * Math.cos(a))}" cy="${r1(y + r * Math.sin(a))}" r="${r1(2 + R() * 2)}" fill="#120606"/>`; }
    let rays = '';
    for (let i = 0; i < 9; i++) { const a = i * 40 * deg; rays += `<path d="M${x} ${y}L${r1(x + 24 * Math.cos(a))} ${r1(y + 24 * Math.sin(a))}" stroke="#1a0a0a" stroke-width="3"/>`; }
    const defs = RG('pa', [[0, '#120202'], [0.2, '#3a0404'], [0.28, '#c80c0a'], [0.7, '#f02a12'], [1, '#ff5a2a']], { cx: 0, cy: 0, r: 180, u: true }) + RG('pb', [[0, '#0a0202'], [0.22, '#2a0202'], [0.3, '#a80808'], [0.75, '#d81e0e'], [1, '#f2401e']], { cx: 0, cy: 0, r: 170, u: true }) + RG('pc', [[0, '#a8b878'], [1, '#5a6a3a']], { fx: 0.4, fy: 0.35 });
    const bud = `<g transform="translate(400 520) rotate(25)"><path d="M0 0L0 160" stroke="#6a8a4a" stroke-width="5"/><ellipse cx="0" cy="-22" rx="22" ry="32" fill="#7a9a5a"/><path d="M-4 -52Q-14 -20 -8 8" stroke="#c8e0a0" stroke-opacity=".4" stroke-width="2" fill="none"/></g>`;
    return V(defs, `${stem('M250 400Q236 560 250 690', 6, '#6a8a4a')}${bud}${s}${stam}<circle cx="${x}" cy="${y}" r="27" fill="url(#pc)"/>${rays}`);
  });

  /* 15 蝴蝶蘭 */
  add('蝴蝶蘭', () => {
    const orchid = (x, y, Rr, rot) => {
      const g = (k) => `transform="${tr(x, y, rot + k)}"`;
      let s = `<path ${g(0)} d="${N.petal(Rr * 0.95, Rr * 0.36, 'round')}" fill="url(#oa)"/><path ${g(140)} d="${N.petal(Rr * 0.9, Rr * 0.34, 'round')}" fill="url(#oa)"/><path ${g(-140)} d="${N.petal(Rr * 0.9, Rr * 0.34, 'round')}" fill="url(#oa)"/>`;
      s += `<path ${g(-72)} d="${N.petal(Rr, Rr * 0.72, 'wide')}" fill="url(#ob)"/><path ${g(72)} d="${N.petal(Rr, Rr * 0.72, 'wide')}" fill="url(#ob)"/>`;
      for (const k of [-72, 72]) for (let j = -2; j <= 2; j++) s += `<path ${g(k)} d="M0 -8Q${j * Rr * 0.12} ${-Rr * 0.5} ${j * Rr * 0.22} ${-Rr * 0.9}" stroke="#d84a9a" stroke-opacity=".28" stroke-width="1.4" fill="none"/>`;
      s += `<g transform="${tr(x, y, rot)}"><path d="M-${Rr * 0.22} 6C-${Rr * 0.4} ${Rr * 0.2} -${Rr * 0.2} ${Rr * 0.5} 0 ${Rr * 0.56}C${Rr * 0.2} ${Rr * 0.5} ${Rr * 0.4} ${Rr * 0.2} ${Rr * 0.22} 6Z" fill="url(#oc2)"/><ellipse cx="-${Rr * 0.2}" cy="2" rx="${Rr * 0.12}" ry="${Rr * 0.08}" fill="#f8c83a"/><ellipse cx="${Rr * 0.2}" cy="2" rx="${Rr * 0.12}" ry="${Rr * 0.08}" fill="#f8c83a"/><ellipse cx="0" cy="-${Rr * 0.08}" rx="${Rr * 0.09}" ry="${Rr * 0.16}" fill="#fff6fa"/><path d="M-6 ${Rr * 0.54}Q-14 ${Rr * 0.66} -18 ${Rr * 0.62}M6 ${Rr * 0.54}Q14 ${Rr * 0.66} 18 ${Rr * 0.62}" stroke="#a01060" stroke-width="2" fill="none"/></g>`;
      return s;
    };
    const st = 'M90 690C100 560 120 400 170 260C210 160 300 110 400 130C440 140 460 170 470 200';
    const defs = LG('oa', [[0, '#f4d8ea'], [0.4, '#fff6fb'], [1, '#ffffff']], 0, 1, 0, 0) + RG('ob', [[0, '#f2a8d0'], [0.35, '#fde6f2'], [1, '#ffffff']], { cx: 0.5, cy: 1, r: 1 }) + LG('oc2', [[0, '#b8105a'], [0.6, '#e03a88'], [1, '#c81868']], 0, 0, 0, 1);
    const big = (x, y, a, L, W) => `<path transform="${tr(x, y, a)}" d="${N.petal(L, W, 'round')}" fill="url(#lv2)"/><path transform="${tr(x, y, a)}" d="M0 -6L0 ${-L * 0.9}" stroke="#a8d07a" stroke-opacity=".5" stroke-width="3"/>`;
    return V(LV + defs, `${big(160, 640, -80, 150, 50)}${big(166, 650, -36, 150, 46)}${big(156, 650, 56, 110, 38)}${stem(st, 5, '#5a7a3a')}<circle cx="470" cy="204" r="10" fill="#c8e0a0"/><circle cx="458" cy="178" r="12" fill="#f0d8e8"/>${orchid(176, 300, 104, -10)}${orchid(316, 214, 84, 10)}${orchid(396, 360, 72, 20)}`);
  });

  N.decks.flower = { cards, names };
})();
