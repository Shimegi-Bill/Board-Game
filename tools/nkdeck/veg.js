/* 神經衰弱程式畫：蔬菜 15 款（米白麻布底） */
(function () {
  const N = window.NKD, { sm, RG, LG, shadow, hl, r1, rng, polar, deg } = N;
  const V = (defs, body) => N.wrap('veg', defs, body);
  const cards = [], names = [];
  const add = (nm, fn) => { names.push(nm); cards.push(fn); };
  const interp = (prof, y) => { for (let i = 1; i < prof.length; i++) if (y <= prof[i][0]) { const [y0, w0] = prof[i - 1], [y1, w1] = prof[i]; return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0); } return prof[prof.length - 1][1]; };
  /* 由半闊表（y, w）整條直身嘢嘅輪廓：右邊落、左邊上；bend(y) 左右彎 */
  const body = (prof, bend = () => 0, jit = 0, seed = 1) => {
    const R = rng(seed), j = () => (R() - 0.5) * jit, rt = prof.map(([y, w]) => [bend(y) + w + j(), y]), lt = prof.slice().reverse().map(([y, w]) => [bend(y) - w + j(), y]);
    return rt.concat(lt);
  };
  /* 細葉（紅蘿蔔、香芹嗰種碎葉） */
  const sprig = (x, y, a, s, fill) => `<path transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(a)}) scale(${s})" d="${sm(polar(0, -10, (t) => 12 * (0.62 + 0.38 * Math.abs(Math.cos(1.5 * t))) * (1 - 0.35 * Math.cos(t)), 36))}" fill="${fill}"/>`;

  /* 1 紅蘿蔔 */
  add('紅蘿蔔', () => {
    const prof = [[-214, 30], [-204, 54], [-184, 63], [-140, 62], [-80, 56], [-20, 48], [40, 39], [100, 29], [160, 18], [205, 8], [232, 0]];
    const pts = body(prof.slice(0, -1), () => 0, 2.5, 3); pts.splice(prof.length - 1, 0, [0, 234]); pts.push([0, -219]);
    const d = sm(pts), R = rng(5);
    let ridges = '';
    for (let y = -176; y < 200; y += 34) {
      const w = interp(prof, y), s = R(), a = s < 0.4 ? [-0.95, -0.2] : s < 0.8 ? [0.15, 0.95] : [-0.75, 0.55];
      const x0 = a[0] * w, x1 = a[1] * w;
      ridges += `<path d="M${r1(x0)} ${y}Q${r1((x0 + x1) / 2)} ${y + 7} ${r1(x1)} ${y + 1}" stroke="#9c3806" stroke-opacity=".55" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M${r1(x0 + 3)} ${y + 4}Q${r1((x0 + x1) / 2)} ${y + 11} ${r1(x1 - 3)} ${y + 5}" stroke="#ffd09a" stroke-opacity=".45" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    }
    let hair = '';
    for (const [y, sd] of [[-40, -1], [30, 1], [90, -1], [140, 1]]) { const w = interp(prof, y); hair += `<path d="M${r1(sd * w)} ${y}q${sd * 14} 4 ${sd * 22} 14" stroke="#c4834a" stroke-width="1.6" fill="none"/>`; }
    let leaves = '';
    const st = [[-44, 190], [-24, 214], [-6, 226], [14, 206], [34, 184]];
    for (const [a, L] of st) {
      const ar = a * deg, ex = L * Math.sin(ar), ey = -214 - L * Math.cos(ar), cx = ex * 0.4 + (a < 0 ? -12 : 12), cy = -214 - L * 0.55;
      leaves += `<path d="M0 -212Q${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}" stroke="#3f7a1e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      for (const t of [0.42, 0.6, 0.76, 0.9, 1]) {
        const x = (1 - t) * (1 - t) * 0 + 2 * (1 - t) * t * cx + t * t * ex, y = (1 - t) * (1 - t) * -212 + 2 * (1 - t) * t * cy + t * t * ey, s = 1.25 - t * 0.35;
        for (const sd of t === 1 ? [0] : [-1, 1]) leaves += sprig(x + sd * 8, y, a + sd * 62, s, t > 0.7 ? 'url(#cl1)' : 'url(#cl2)');
      }
    }
    const defs = LG('cb', [[0, '#b2420a'], [0.18, '#e66812'], [0.42, '#ff9a32'], [0.55, '#ffad4c'], [0.8, '#ec7414'], [1, '#a23a06']], -64, 0, 64, 0, true)
      + RG('cl1', [[0, '#8fcf4e'], [0.7, '#4f9a26'], [1, '#2f6a16']], { fx: 0.4, fy: 0.3 }) + RG('cl2', [[0, '#7cbf40'], [0.7, '#3f8a1e'], [1, '#245a10']], { fx: 0.4, fy: 0.3 });
    const T = 'translate(258 372) rotate(-33) scale(.8) translate(0 103)';
    return V(defs, `<g transform="translate(270 390) rotate(-33) scale(.8) translate(0 103)"><path d="${d}" fill="#3a2410" opacity=".25" filter="url(#b12)"/></g><g transform="${T}">${leaves}<path d="${d}" fill="url(#cb)"/>${ridges}${hair}<ellipse cx="-26" cy="-70" rx="9" ry="105" fill="#fff" opacity=".3" filter="url(#b4)"/><ellipse cx="0" cy="-214" rx="34" ry="9" fill="#5f7f22"/></g>`);
  });

  /* 2 番茄 */
  add('番茄', () => {
    const d = sm(polar(250, 388, (t) => (1 / Math.sqrt((Math.sin(t) / 160) ** 2 + (Math.cos(t) / 138) ** 2)) * (1 + 0.022 * Math.cos(5 * t)) - 12 * Math.exp(-((t / 0.32) ** 2)), 90));
    let sep = '';
    for (let i = 0; i < 6; i++) { const a = i * 60 + 18 + (i % 2) * 8, L = 70 + (i % 3) * 8; sep += `<path transform="translate(250 262) scale(1 .5) rotate(${a})" d="M0 0C12 -18 16 -${L * 0.6} 5 -${L}C-1 -${L * 0.6} -12 -22 0 0Z" fill="url(#ts)"/>`; }
    const defs = RG('tg', [[0, '#ff8c68'], [0.22, '#f84a2e'], [0.55, '#d6221a'], [0.85, '#a0110e'], [1, '#6c0808']], { cx: 0.44, cy: 0.42, r: 0.62, fx: 0.36, fy: 0.3 }) + LG('ts', [[0, '#3a6a1a'], [1, '#86c044']]) + `<clipPath id="tc"><path d="${d}"/></clipPath>`;
    return V(defs, `${shadow(258, 528, 150, 24, 0.35)}<path d="${d}" fill="url(#tg)"/><g clip-path="url(#tc)"><path d="M250 268Q196 300 168 392M250 268Q304 300 334 392M250 268Q238 330 236 420" stroke="#7a0a08" stroke-opacity=".22" stroke-width="7" fill="none" filter="url(#b3)"/><ellipse cx="262" cy="500" rx="100" ry="22" fill="#ff9a7a" opacity=".3" filter="url(#b8)"/></g>${hl(196, 320, 36, 20, -35, 0.7, 4)}${hl(190, 314, 11, 6, -35, 0.9, 2)}${sep}<path d="M246 266C243 242 250 222 262 205L275 212C264 228 259 246 258 266Z" fill="#4f8424"/><ellipse cx="268" cy="208" rx="8" ry="4.5" transform="rotate(30 268 208)" fill="#a8d070"/>`);
  });

  /* 3 茄子 */
  add('茄子', () => {
    const prof = [[-196, 26], [-150, 44], [-100, 60], [-40, 80], [20, 96], [80, 106], [130, 104], [170, 88], [200, 60], [216, 26]];
    const bend = (y) => -20 * Math.sin((Math.PI * (y + 196)) / 420);
    const pts = body(prof, bend, 1.5, 7); pts.splice(prof.length, 0, [bend(222), 224]); pts.push([bend(-200), -202]);
    const d = sm(pts);
    const cap = sm([[-10, -212], [12, -212], [34, -194], [48, -162], [62, -110], [42, -136], [28, -116], [16, -148], [2, -100], [-12, -146], [-26, -114], [-38, -138], [-58, -108], [-48, -160], [-34, -194]], true, 0.55);
    const defs = RG('eg', [[0, '#a66ece'], [0.18, '#7c3ca6'], [0.5, '#4c176a'], [0.8, '#2a0a3e'], [1, '#160420']], { cx: 0.36, cy: 0.56, r: 0.72, fx: 0.28, fy: 0.5 }) + LG('ec', [[0, '#9ac85a'], [1, '#3e6e1e']]);
    return V(defs, `${shadow(270, 590, 130, 22, 0.32)}<g transform="translate(252 372) rotate(26)"><path d="${d}" fill="url(#eg)"/><ellipse cx="-50" cy="40" rx="11" ry="96" transform="rotate(6 -50 40)" fill="#fff" opacity=".42" filter="url(#b4)"/><ellipse cx="-52" cy="0" rx="4" ry="34" fill="#fff" opacity=".8" filter="url(#b2)"/><ellipse cx="46" cy="120" rx="18" ry="50" fill="#c88ae8" opacity=".25" filter="url(#b8)"/><path d="${cap}" fill="url(#ec)"/><path d="M-6 -150Q0 -180 4 -205" stroke="#c8e09a" stroke-opacity=".5" stroke-width="3" fill="none"/><path d="M-8 -206C-8 -230 -2 -250 4 -268L20 -264C14 -248 10 -230 12 -206Z" fill="#6a9a38"/><ellipse cx="12" cy="-266" rx="9" ry="5" fill="#cfe2a8"/></g>`);
  });

  /* 4 西蘭花 */
  add('西蘭花', () => {
    const R = rng(4), stalk = sm([[212, 612], [288, 612], [286, 560], [282, 500], [300, 462], [338, 428], [322, 418], [290, 446], [266, 430], [256, 408], [244, 408], [234, 430], [208, 446], [176, 416], [160, 428], [198, 462], [218, 500], [214, 560]], true, 0.8);
    const fl = [];
    for (let y = 172, row = 0; y <= 420; y += 26, row++) {
      let hw = 192 * Math.sqrt(Math.max(0, 1 - ((y - 330) / 166) ** 2)); if (y > 380) hw *= Math.max(0.2, (440 - y) / 60);
      for (let x = -hw + (row % 2) * 17; x <= hw; x += 35) fl.push([250 + x + (R() - 0.5) * 10, y + (R() - 0.5) * 8, 24 + R() * 11]);
    }
    fl.sort((a, b) => a[1] - b[1]);
    let fs = '';
    for (const [x, y, r] of fl) {
      fs += `<circle cx="${r1(x)}" cy="${r1(y + 3)}" r="${r1(r * 1.02)}" fill="#163a10"/>`;
      const a0 = R() * 6.28;
      for (let k = 0; k < 6; k++) { const a = a0 + (k * 6.28) / 6, q = r * 0.5; fs += `<circle cx="${r1(x + q * Math.cos(a))}" cy="${r1(y + q * Math.sin(a) * 0.9)}" r="${r1(r * (0.46 + R() * 0.1))}" fill="url(#bf)"/>`; }
      fs += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r * 0.5)}" fill="url(#bf)"/>`;
      for (let k = 0; k < 9; k++) { const a = R() * 6.28, q = R() * r * 0.85; fs += `<circle cx="${r1(x + q * Math.cos(a))}" cy="${r1(y + q * Math.sin(a))}" r="${r1(1.6 + R() * 1.6)}" fill="${k % 3 ? '#1e4818' : '#c4e48c'}" opacity="${k % 3 ? 0.4 : 0.65}"/>`; }
    }
    const defs = LG('bs', [[0, '#86a84a'], [0.35, '#d4e6a0'], [0.6, '#b2cc76'], [1, '#6e8e36']], 205, 0, 295, 0, true) + RG('bf', [[0, '#94c85c'], [0.45, '#4f8c2c'], [0.85, '#2c5e1a'], [1, '#1a400e']], { fx: 0.38, fy: 0.32 });
    return V(defs, `${shadow(252, 616, 110, 16, 0.32)}<path d="${stalk}" fill="url(#bs)"/><path d="M238 600L240 470M262 600L262 470" stroke="#eef6cc" stroke-opacity=".45" stroke-width="3"/><ellipse cx="250" cy="428" rx="150" ry="26" fill="#173a0e" opacity=".4" filter="url(#b8)"/>${fs}<ellipse cx="200" cy="230" rx="90" ry="40" transform="rotate(-20 200 230)" fill="#e8ffb0" opacity=".18" filter="url(#b16)"/>`);
  });

  /* 5 粟米 */
  add('粟米', () => {
    const w = (y) => 78 * Math.min(1, Math.max(0.05, (y + 262) / 84) ** 0.55) * (1 - 0.1 * ((y + 262) / 450));
    const prof = []; for (let y = -262; y <= 182; y += 12) prof.push([y, w(y)]);
    const cob = sm(body(prof, () => 0, 0, 1).concat([[0, -266]]));
    let ker = '';
    for (let y = -244, row = 0; y <= 176; y += 21, row++) {
      const wy = w(y);
      for (let p = -80 + (row % 2) * 8; p <= 80; p += 16) {
        const a = p * deg, x = wy * Math.sin(a), kw = wy * 0.27 * Math.cos(a), sh = (1 - Math.cos(a)) * 0.6;
        if (kw < 2.5) continue;
        ker += `<rect x="${r1(x - kw / 2)}" y="${r1(y - 9.5)}" width="${r1(kw)}" height="19" rx="${r1(Math.min(kw, 19) * 0.42)}" fill="url(#ck)"/>${sh > 0.05 ? `<rect x="${r1(x - kw / 2)}" y="${r1(y - 9.5)}" width="${r1(kw)}" height="19" rx="${r1(Math.min(kw, 19) * 0.42)}" fill="#6a3c00" opacity="${r1(sh * 100) / 100}"/>` : ''}`;
      }
    }
    const hL = sm([[-8, 204], [-62, 150], [-112, 60], [-146, -40], [-160, -128], [-118, -58], [-80, 24], [-36, 116]], true, 0.8);
    const hL2 = sm([[-4, 206], [-34, 130], [-58, 40], [-70, -40], [-48, 20], [-20, 110]], true, 0.8);
    const hR = sm([[8, 208], [72, 150], [114, 60], [134, -30], [150, -96], [108, -30], [66, 62], [24, 140]], true, 0.8);
    const veins = (pts) => pts.map(([a, b, c, e]) => `<path d="M${a} ${b}Q${c} ${e}" stroke="#eef6c8" stroke-opacity=".5" stroke-width="2" fill="none"/>`).join('');
    const defs = RG('ck', [[0, '#fff8c4'], [0.35, '#ffd94c'], [0.8, '#f0ae12'], [1, '#c88608']], { cx: 0.42, cy: 0.36, fx: 0.38, fy: 0.3 }) + LG('ch', [[0, '#8ab048'], [0.5, '#c8e08c'], [1, '#e2eeb4']], 0, 1, 0, 0) + LG('ch2', [[0, '#6e9a36'], [1, '#b6d47a']], 0, 1, 0, 0);
    return V(defs, `${shadow(262, 606, 120, 18, 0.32)}<g transform="translate(250 372) rotate(12)"><path d="${hL}" fill="url(#ch2)"/><path d="${cob}" fill="#d49a0c"/>${ker}<path d="M0 -266q-6 -22 6 -40M-6 -262q-14 -18 -8 -38M6 -262q14 -14 12 -34" stroke="#c89a4a" stroke-width="2" fill="none"/><path d="${hL2}" fill="url(#ch)"/><path d="${hR}" fill="url(#ch)"/>${veins([[-20, 190, -56, 60], [-40, 160, -120, -40], [30, 190, 90, 40], [50, 170, 120, -40]])}<path d="M-22 196L-18 262L18 262L22 196Z" fill="#7a9a3e"/><ellipse cx="0" cy="262" rx="18" ry="6" fill="#c8d89a"/></g>`);
  });

  /* 6 黃燈籠椒 */
  add('黃燈籠椒', () => {
    const d = sm([[250, 236], [312, 218], [378, 240], [408, 302], [414, 382], [402, 462], [374, 530], [332, 558], [292, 540], [250, 562], [208, 540], [168, 558], [126, 530], [98, 462], [86, 382], [92, 302], [122, 240], [188, 218]]);
    const defs = RG('pg', [[0, '#fff09a'], [0.25, '#ffd52e'], [0.65, '#f2aa06'], [0.9, '#b87600'], [1, '#7a4c00']], { cx: 0.42, cy: 0.42, r: 0.62, fx: 0.34, fy: 0.32 }) + `<clipPath id="pc"><path d="${d}"/></clipPath>` + LG('pst', [[0, '#3c7420'], [0.5, '#6aa63a'], [1, '#2e5e18']], 0, 0, 1, 0);
    return V(defs, `${shadow(254, 566, 160, 24, 0.33)}<path d="${d}" fill="url(#pg)"/><g clip-path="url(#pc)"><path d="M190 232Q176 400 208 548M310 232Q326 400 292 548" stroke="#b47000" stroke-opacity=".45" stroke-width="16" fill="none" filter="url(#b6)"/><path d="M196 236Q184 400 214 544M304 236Q318 400 286 544" stroke="#ffe88a" stroke-opacity=".35" stroke-width="4" fill="none" filter="url(#b2)"/></g>${hl(140, 360, 14, 80, 4, 0.55, 4)}${hl(250, 340, 12, 70, 0, 0.45, 4)}${hl(360, 360, 10, 60, -4, 0.3, 4)}<path d="M216 236Q250 214 284 236Q264 252 250 248Q236 252 216 236Z" fill="#3e7a22"/><path d="M240 238C236 210 238 186 252 160C258 150 270 146 278 152C266 170 262 196 264 236Z" fill="url(#pst)"/><ellipse cx="270" cy="154" rx="9" ry="6" transform="rotate(30 270 154)" fill="#b8d888"/>`);
  });

  /* 7 南瓜 */
  add('南瓜', () => {
    const seg = [-3, 3, -2, 2, -1, 1, 0].map((k) => `<ellipse cx="${250 + k * 44}" cy="${410 + Math.abs(k) * 7}" rx="${76 - Math.abs(k) * 4}" ry="${142 - Math.abs(k) * 14}" fill="url(#${Math.abs(k) > 1 ? 'pb' : 'pa'})"/>`).join('');
    const defs = RG('pa', [[0, '#ffc678'], [0.35, '#fb9028'], [0.8, '#dc6410'], [1, '#a04208']], { cx: 0.45, cy: 0.42, r: 0.6, fx: 0.4, fy: 0.32 }) + RG('pb', [[0, '#f5a050'], [0.4, '#e27218'], [0.85, '#b8500c'], [1, '#7c3206']], { cx: 0.45, cy: 0.42, r: 0.6, fx: 0.4, fy: 0.32 }) + LG('ps', [[0, '#5a6a28'], [0.5, '#8a8a42'], [1, '#4a5420']], 0, 0, 1, 0);
    const clip = `<clipPath id="pkc">${seg.replace(/ fill="url\(#p[ab]\)"/g, '')}</clipPath>`;
    return V(defs + clip, `${shadow(252, 556, 190, 26, 0.33)}${seg}<g clip-path="url(#pkc)"><ellipse cx="250" cy="290" rx="86" ry="18" fill="#7a3006" opacity=".4" filter="url(#b6)"/></g>${hl(214, 340, 14, 70, 4, 0.4, 4)}<path d="M236 294C230 254 236 216 248 190L278 194C268 222 266 256 270 294Z" fill="url(#ps)"/><path d="M246 290L254 196M258 292L266 198" stroke="#3a4418" stroke-opacity=".5" stroke-width="2"/><ellipse cx="263" cy="192" rx="16" ry="6" fill="#cdbf86"/><path d="M272 262C304 246 336 258 332 282C328 304 298 302 302 282C306 268 322 270 320 282" stroke="#5a7a2a" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
  });

  /* 8 紫洋蔥 */
  add('紫洋蔥', () => {
    const d = sm([[250, 192], [288, 240], [344, 292], [384, 362], [388, 432], [362, 502], [312, 546], [250, 560], [188, 546], [138, 502], [112, 432], [116, 362], [156, 292], [212, 240]], true, 0.95);
    let st = '';
    for (let k = -5; k <= 5; k++) { const x = 250 + k * 27 * 1.38; st += `<path d="M250 198Q${r1(x)} 372 250 554" stroke="#f6c2de" stroke-opacity=".32" stroke-width="2.2" fill="none"/><path d="M250 198Q${r1(250 + (k + 0.5) * 27 * 1.38)} 372 250 554" stroke="#4a0a2a" stroke-opacity=".22" stroke-width="3" fill="none"/>`; }
    let roots = '';
    for (let i = -4; i <= 4; i++) roots += `<path d="M${250 + i * 5} 554q${i * 3 + 4} 14 ${i * 3 - 2} 26q-6 10 ${i * 2 + 2} 22" stroke="#d6bf9a" stroke-width="2" fill="none"/>`;
    const defs = RG('og', [[0, '#e070a8'], [0.3, '#b03a7a'], [0.7, '#741850'], [1, '#3e0a28']], { cx: 0.44, cy: 0.55, r: 0.62, fx: 0.36, fy: 0.45 }) + `<clipPath id="oc"><path d="${d}"/></clipPath>`;
    return V(defs, `${shadow(256, 572, 140, 20, 0.33)}${roots}<path d="${d}" fill="url(#og)"/><g clip-path="url(#oc)">${st}</g>${hl(186, 360, 18, 60, 18, 0.45, 6)}${hl(180, 356, 5, 22, 18, 0.7, 2)}<path d="M242 204C238 172 244 146 254 116L264 120C256 148 256 176 258 204Z" fill="#c8a070"/><path d="M248 196L256 124" stroke="#8a6a40" stroke-width="1.5" opacity=".6"/>`);
  });

  /* 9 蒜頭 */
  add('蒜頭', () => {
    const clove = (ox, w) => sm([[250 + ox * 0.12, 218], [250 + ox * 0.6 - w * 0.22, 300], [250 + ox - w / 2, 420], [250 + ox * 0.8 - w * 0.32, 518], [250 + ox * 0.35, 556], [250 + ox * 0.8 + w * 0.32, 518], [250 + ox + w / 2, 420], [250 + ox * 0.6 + w * 0.22, 300]]);
    const cl = [[-112, 78], [112, 78], [-62, 104], [62, 104], [0, 128]].map(([o, w]) => { const d = clove(o, w); return `<path d="${d}" fill="url(#gg)" stroke="#b8a488" stroke-width="1.5"/><path d="${d}" fill="url(#gp)"/><path d="M${250 + o * 0.5} 250Q${250 + o * 0.95} 420 ${250 + o * 0.4} 548" stroke="#c4b294" stroke-opacity=".5" stroke-width="1.4" fill="none"/>`; }).join('');
    let roots = '';
    for (let i = -7; i <= 7; i++) roots += `<path d="M${250 + i * 3} 552q${i * 3} 16 ${i * 5} 30" stroke="#c9b28a" stroke-width="1.8" fill="none"/>`;
    const defs = RG('gg', [[0, '#ffffff'], [0.5, '#f7f0e4'], [0.85, '#ddceb6'], [1, '#b8a68a']], { cx: 0.42, cy: 0.42, fx: 0.36, fy: 0.34 }) + LG('gp', [[0, '#b06a98', 0], [0.55, '#b06a98', 0], [1, '#a85a8c', 0.45]]);
    return V(defs, `${shadow(254, 570, 150, 22, 0.35)}${roots}${cl}<path d="M238 226C236 194 240 164 242 128L254 126C256 160 260 192 262 226Z" fill="#efe2c8" stroke="#c4b090" stroke-width="1.2"/>${hl(200, 380, 10, 60, 6, 0.6, 4)}`);
  });

  /* 10 椰菜 */
  add('椰菜', () => {
    let cid = 0;
    const leaf = (a, L, W) => {
      const o = { x0: 250, y0: 410, L, tilt: a };
      const pts = N.bilat({ ...o, wL: (t) => W * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** 0.6 * (1 + 0.06 * Math.sin(t * 34)) });
      let v = `<path d="M${r1(N.mid(o, 0.1)[0])} ${r1(N.mid(o, 0.1)[1])}L${r1(N.mid(o, 0.95)[0])} ${r1(N.mid(o, 0.95)[1])}" stroke="#eef6d0" stroke-width="7" stroke-linecap="round"/>`;
      for (const t of [0.35, 0.55, 0.75]) for (const sd of [-1, 1]) { const m = N.mid(o, t), e = N.rot([250 + sd * W * 0.8, 410 - L * (t + 0.12)], a * deg, 250, 410); v += `<path d="M${r1(m[0])} ${r1(m[1])}Q${r1((m[0] + e[0]) / 2)} ${r1((m[1] + e[1]) / 2 + 6)} ${r1(e[0])} ${r1(e[1])}" stroke="#eef6d0" stroke-opacity=".7" stroke-width="2.5" fill="none"/>`; }
      const id = 'kc' + (cid++);
      return `<clipPath id="${id}"><path d="${sm(pts)}"/></clipPath><path d="${sm(pts)}" fill="url(#kl)" stroke="#5e8a2e" stroke-width="2"/><g clip-path="url(#${id})">${v}</g>`;
    };
    const defs = RG('kl', [[0, '#e6f2b8'], [0.55, '#a8cc64'], [1, '#6e9a34']], { cx: 0.5, cy: 0.9, r: 0.9 }) + RG('kh', [[0, '#f2f9cc'], [0.5, '#bcdc78'], [0.85, '#88b448'], [1, '#5c8a2c']], { fx: 0.4, fy: 0.32 });
    return V(defs, `${shadow(252, 570, 190, 24, 0.3)}${leaf(-118, 220, 110)}${leaf(118, 220, 110)}${leaf(-68, 240, 120)}${leaf(68, 240, 120)}${leaf(-22, 230, 115)}${leaf(22, 230, 115)}<circle cx="250" cy="398" r="134" fill="url(#kh)"/><path d="M250 528Q190 440 206 300M250 528Q310 440 296 300M250 528Q150 470 132 380M250 528Q352 470 368 380M250 528Q250 420 250 270" stroke="#f6fbdc" stroke-opacity=".5" stroke-width="3.5" fill="none"/><path d="M128 430C150 336 224 292 304 302C352 310 386 360 384 424C340 382 280 364 220 378C180 388 150 408 128 430Z" fill="#cfe692" opacity=".55" stroke="#86b046" stroke-width="2"/>${hl(206, 330, 40, 22, -30, 0.35, 8)}`);
  });

  /* 11 冬菇 */
  add('冬菇', () => {
    const mush = (x, y, s, seed) => {
      const R = rng(seed), cap = sm([[-140, 20], [-126, -50], [-72, -106], [0, -122], [72, -106], [126, -50], [140, 20], [100, 42], [0, 52], [-100, 42]].map(([a, b]) => [x + a * s, y + b * s]));
      let cr = '';
      for (let i = 0; i < 26; i++) {
        let a = R() * Math.PI - Math.PI, rr = Math.sqrt(R()) * 0.85, px = x + Math.cos(a) * 125 * s * rr, py = y - 40 * s + Math.sin(a) * 70 * s * rr, dd = `M${r1(px)} ${r1(py)}`;
        for (let k = 0; k < 3; k++) { px += (R() - 0.5) * 22 * s; py += (R() - 0.5) * 14 * s; dd += `L${r1(px)} ${r1(py)}`; }
        cr += `<path d="${dd}" stroke="#f0dcc0" stroke-opacity=".6" stroke-width="${r1(2.4 * s)}" fill="none" stroke-linecap="round"/>`;
      }
      const stem = `<path d="M${x - 32 * s} ${y + 30 * s}C${x - 36 * s} ${y + 100 * s} ${x - 40 * s} ${y + 150 * s} ${x - 30 * s} ${y + 172 * s}L${x + 32 * s} ${y + 172 * s}C${x + 40 * s} ${y + 150 * s} ${x + 36 * s} ${y + 100 * s} ${x + 32 * s} ${y + 30 * s}Z" fill="url(#ms)"/><ellipse cx="${x}" cy="${y + 172 * s}" rx="${31 * s}" ry="${7 * s}" fill="#cbb48c"/>`;
      return `${shadow(x + 10, y + 176 * s, 120 * s, 18 * s, 0.32)}${stem}<ellipse cx="${x}" cy="${y + 30 * s}" rx="${118 * s}" ry="${28 * s}" fill="url(#mg)"/><path d="${cap}" fill="url(#mc)"/>${cr}<path d="${cap}" fill="none" stroke="#c8966c" stroke-opacity=".45" stroke-width="${r1(5 * s)}"/>`;
    };
    const defs = RG('mc', [[0, '#b88458'], [0.5, '#8a5632'], [0.9, '#5a341c'], [1, '#432410']], { cx: 0.45, cy: 0.35, r: 0.62, fx: 0.4, fy: 0.25 }) + LG('ms', [[0, '#d8c49c'], [0.4, '#fbf2de'], [1, '#c8b088']], 0, 0, 1, 0) + RG('mg', [[0, '#a08060'], [1, '#e8d6b8']]);
    return V(defs, `${mush(340, 452, 0.62, 21)}${mush(224, 330, 1, 12)}`);
  });

  /* 12 青瓜 */
  add('青瓜', () => {
    const prof = []; for (let x = -214; x <= 214; x += 14) prof.push([x, 48 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 216) ** 3.2))]);
    const top = prof.map(([x, w]) => [x, -w - 6 * Math.sin((x + 214) / 136)]), bot = prof.slice().reverse().map(([x, w]) => [x, w - 6 * Math.sin((x + 214) / 136)]);
    const d = sm(top.concat(bot)), R = rng(8);
    let bumps = '';
    for (let i = 0; i < 60; i++) { const x = -200 + R() * 400, wy = 46 * Math.sqrt(Math.max(0, 1 - (Math.abs(x) / 216) ** 3.2)), y = (R() * 2 - 1) * wy * 0.85 - 6 * Math.sin((x + 214) / 136); bumps += `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.6" fill="#d8eeb0" opacity=".75"/><circle cx="${r1(x + 0.8)}" cy="${r1(y + 0.8)}" r="1" fill="#1a3a10"/>`; }
    let seeds = '';
    for (let i = 0; i < 9; i++) { const a = (i / 9) * Math.PI * 2, rr = 26; seeds += `<ellipse cx="${r1(Math.cos(a) * rr)}" cy="${r1(Math.sin(a) * rr)}" rx="7" ry="3.6" transform="rotate(${r1((a * 180) / Math.PI)} ${r1(Math.cos(a) * rr)} ${r1(Math.sin(a) * rr)})" fill="#f6f8e0"/>`; }
    const defs = LG('cg', [[0, '#1c3e12'], [0.25, '#3c7426'], [0.45, '#7cb652'], [0.6, '#4c8a30'], [1, '#183a10']], 0, -50, 0, 50, true) + `<clipPath id="cc"><path d="${d}"/></clipPath>` + RG('cs', [[0, '#eef8d4'], [0.6, '#cfe8a0'], [0.85, '#a8d27a'], [1, '#86bc5a']]);
    return V(defs, `${shadow(250, 560, 190, 22, 0.32)}<g transform="translate(236 330) rotate(-32)"><path d="${d}" fill="url(#cg)"/><g clip-path="url(#cc)"><path d="M-214 -14L214 -14M-214 14L214 14" stroke="#a8d27a" stroke-opacity=".25" stroke-width="6" filter="url(#b3)"/>${bumps}</g><ellipse cx="-30" cy="-24" rx="150" ry="7" fill="#fff" opacity=".3" filter="url(#b4)"/><circle cx="-218" cy="-1" r="8" fill="#e8c040"/><path d="M212 -2l18 -4l2 8z" fill="#7a6a30"/></g><g transform="translate(344 520)"><circle r="74" fill="#2c5a1c"/><circle r="66" fill="url(#cs)"/><path d="M0 -40L34 22L-34 22Z" fill="#e6f4c4" opacity=".6" filter="url(#b6)"/>${seeds}<ellipse cx="-22" cy="-26" rx="20" ry="10" transform="rotate(-30 -22 -26)" fill="#fff" opacity=".35" filter="url(#b3)"/></g>`);
  });

  /* 13 薯仔 */
  add('薯仔', () => {
    const spud = (cx, cy, rx, ry, rot, seed) => {
      const R = rng(seed), d = sm(polar(cx, cy, (t) => (1 / Math.sqrt((Math.sin(t) / rx) ** 2 + (Math.cos(t) / ry) ** 2)) * (1 + 0.05 * Math.sin(3 * t + 1) + 0.03 * Math.sin(5 * t + 2)), 48));
      let s = '';
      for (let i = 0; i < 40; i++) { const a = R() * 6.28, q = Math.sqrt(R()) * 0.85; s += `<circle cx="${r1(cx + Math.cos(a) * rx * q)}" cy="${r1(cy + Math.sin(a) * ry * q)}" r="${r1(1 + R() * 1.6)}" fill="#7a5428" opacity=".45"/>`; }
      for (let i = 0; i < 4; i++) { const a = R() * 6.28, q = 0.3 + R() * 0.5, x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q; s += `<path d="M${r1(x - 9)} ${r1(y)}q9 7 18 0" stroke="#6a4420" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="${r1(x)}" cy="${r1(y + 2)}" r="2" fill="#f0d8a8"/>`; }
      return `<g transform="rotate(${rot} ${cx} ${cy})">${shadow(cx + 8, cy + ry * 0.85, rx * 0.95, ry * 0.2, 0.33)}<path d="${d}" fill="url(#sg)"/>${s}${hl(cx - rx * 0.4, cy - ry * 0.45, rx * 0.3, ry * 0.16, -20, 0.35, 6)}</g>`;
    };
    const defs = RG('sg', [[0, '#ecd09c'], [0.4, '#cfa468'], [0.8, '#9a6c38'], [1, '#5e3e1c']], { cx: 0.44, cy: 0.42, r: 0.6, fx: 0.38, fy: 0.32 });
    return V(defs, `${spud(350, 486, 86, 66, 20, 3)}${spud(232, 372, 156, 112, -16, 7)}`);
  });

  /* 14 櫻桃蘿蔔 */
  add('櫻桃蘿蔔', () => {
    const leaf = (x0, y0, a, L, W, seed) => {
      const o = { x0, y0, L, tilt: a }, R = rng(seed);
      const pts = N.bilat({ ...o, wL: (t) => W * t ** 0.7 * (1 - t) ** 0.4 * 1.9 * (1 + 0.08 * Math.sin(t * 26 + R())) });
      const m0 = N.mid(o, 0), m1 = N.mid(o, 0.92);
      return `<path d="${sm(pts)}" fill="url(#rl)" stroke="#2e6a1a" stroke-width="1.5"/><path d="M${r1(m0[0])} ${r1(m0[1])}L${r1(m1[0])} ${r1(m1[1])}" stroke="#d8eab0" stroke-width="3" stroke-opacity=".7"/>`;
    };
    const rad = (x, y, r, tail) => `<path d="M${x - r * 0.18} ${y + r * 0.8}Q${x - 6} ${y + r + tail * 0.6} ${x + 4} ${y + r + tail}Q${x + 4} ${y + r + tail * 0.5} ${x + r * 0.2} ${y + r * 0.8}Z" fill="url(#rw)"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#rr)"/><path d="M${x - r * 0.5} ${y + r * 0.62}Q${x} ${y + r * 1.02} ${x + r * 0.5} ${y + r * 0.62}Q${x} ${y + r * 0.86} ${x - r * 0.5} ${y + r * 0.62}Z" fill="#fff" opacity=".6"/>${hl(x - r * 0.38, y - r * 0.38, r * 0.28, r * 0.16, -40, 0.6, 4)}`;
    const stems = (x, y, r, as) => as.map((a) => { const e = N.rot([x, y - r - 110], a * deg, x, y - r); return `<path d="M${x} ${y - r + 6}Q${r1((x + e[0]) / 2)} ${r1(y - r - 50)} ${r1(e[0])} ${r1(e[1])}" stroke="url(#rst)" stroke-width="6" fill="none" stroke-linecap="round"/>`; }).join('');
    const defs = RG('rr', [[0, '#ff7f9c'], [0.35, '#ec2c58'], [0.8, '#b0103c'], [1, '#7e0828']], { fx: 0.36, fy: 0.32 }) + LG('rw', [[0, '#ffffff'], [1, '#e8d8dc']], 0, 0, 1, 0) + LG('rl', [[0, '#3e8a22'], [1, '#8cc858']], 0, 1, 0, 0) + LG('rst', [[0, '#7cb048'], [1, '#d23a5a']], 0, 0, 0, 1);
    return V(defs, `${leaf(324, 300, 36, 210, 54, 2)}${leaf(206, 316, -30, 230, 60, 4)}${leaf(260, 300, 4, 250, 58, 6)}${stems(330, 430, 60, [14, 34])}${stems(214, 466, 82, [-26, -4, 18])}${shadow(250, 600, 140, 16, 0.3)}${rad(330, 430, 60, 70)}${rad(214, 466, 82, 96)}`);
  });

  /* 15 豌豆 */
  add('豌豆', () => {
    const back = 'M-224 0C-150 -84 120 -90 222 -14C130 66 -140 72 -224 0Z';
    const front = 'M-224 0C-140 30 120 34 222 -14C130 72 -140 80 -224 0Z';
    let peas = '';
    for (let i = 0; i < 6; i++) { const x = -150 + i * 58, y = -4 - 10 * Math.sin(((i + 0.5) / 6) * Math.PI); peas += `<circle cx="${x}" cy="${r1(y)}" r="31" fill="url(#pe)"/><ellipse cx="${x - 10}" cy="${r1(y - 12)}" rx="9" ry="5" transform="rotate(-30 ${x - 10} ${r1(y - 12)})" fill="#fff" opacity=".6" filter="url(#b2)"/>`; }
    const defs = LG('pb2', [[0, '#4e8a22'], [1, '#8ec84c']], 0, 0, 0, 1) + LG('pf', [[0, '#b6e472'], [1, '#5e9e28']], 0, 0, 0, 1) + RG('pe', [[0, '#dcf8a4'], [0.4, '#92d24a'], [0.85, '#4e9a1e'], [1, '#2e6a10']], { fx: 0.38, fy: 0.32 });
    return V(defs, `${shadow(256, 520, 200, 22, 0.3)}<g transform="translate(252 370) rotate(-30)"><path d="${back}" fill="url(#pb2)"/><path d="M-210 -6C-140 -70 110 -76 210 -16" stroke="#c8ec8c" stroke-opacity=".5" stroke-width="3" fill="none"/>${peas}<path d="${front}" fill="url(#pf)"/><path d="M-214 4C-140 34 120 38 212 -10" stroke="#e8fbc0" stroke-opacity=".7" stroke-width="3" fill="none"/><path d="M-224 0l-18 -10l-6 12l10 6l-12 14l14 -2l4 14l8 -14z" fill="#5a9a2a"/><path d="M-240 -6C-262 -24 -270 -54 -250 -74" stroke="#5a8a2a" stroke-width="5" fill="none" stroke-linecap="round"/></g>`);
  });

  N.decks.veg = { cards, names };
})();
