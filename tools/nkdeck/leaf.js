/* 神經衰弱程式畫：秋葉 15 款（和紙底） */
(function () {
  const N = window.NKD, { sm, pl, RG, LG, r1, rng, deg } = N;
  const V = (defs, body, sc = 1, cy = 360) => N.wrap('leaf', defs, sc === 1 ? body : `<g transform="translate(250 ${cy}) scale(${sc}) translate(-250 -${cy})">${body}</g>`);
  const cards = [], names = [];
  const add = (nm, fn) => { names.push(nm); cards.push(fn); };
  /* 闊度曲線：t^a (1-t)^b，最闊嗰點 = 1 */
  const taper = (a, b) => { const p = a / (a + b), nm = 1 / (p ** a * (1 - p) ** b); return (t) => nm * Math.max(0, t) ** a * Math.max(0, 1 - t) ** b; };
  /* 一塊葉／一個裂片：o = {x0,y0,L,tilt,W,a,b,teeth,depth,wmod,wmodR,bend,sharp} */
  const lobe = (o) => {
    const env = taper(o.a ?? 0.6, o.b ?? 1.1), tw = o.teeth || 0, dp = o.depth ?? 0.12;
    const tooth = (t, ph) => (tw ? 1 - dp + dp * N.saw(t * tw + ph) : 1);
    const wL = (t) => o.W * env(t) * tooth(t, 0) * (o.wmod ? o.wmod(t) : 1);
    const wR = (t) => o.W * env(t) * tooth(t, o.ph ?? 0.37) * (o.wmodR ? o.wmodR(t) : o.wmod ? o.wmod(t) : 1);
    const pts = N.bilat({ x0: o.x0, y0: o.y0, L: o.L, tilt: o.tilt || 0, n: o.n || 220, wL, wR, bend: o.bend || 0 });
    return { o, pts, wf: (t) => o.W * env(t) * (o.wmod ? o.wmod(t) : 1), d: o.sharp ? pl(pts) : sm(pts) };
  };
  const M = (o, t) => N.mid(o, t);
  const E = (lb, t, sd, f) => { const o = lb.o; return N.rot([o.x0 + (o.bend || 0) * Math.sin(Math.PI * t) + sd * f * lb.wf(t), o.y0 - o.L * t], (o.tilt || 0) * deg, o.x0, o.y0); };
  const P = (p) => `${r1(p[0])} ${r1(p[1])}`;
  /* 葉脈：中脈 + ns 對側脈（向葉尖斜） */
  const veins = (lb, ns, w0, t0 = 0, t1 = 0.93, sp = 0.13, f = 0.86) => {
    const o = lb.o;
    let s = `<path d="M${P(M(o, t0))}Q${P(M(o, (t0 + t1) / 2))} ${P(M(o, t1))}" stroke-width="${w0}"/>`;
    for (let k = 1; k <= ns; k++) {
      const t = t0 + 0.04 + ((t1 - t0 - 0.12) * k) / (ns + 0.6);
      for (const sd of [-1, 1]) { const m = M(o, t), e = E(lb, Math.min(0.97, t + sp), sd, f), c = E(lb, t + sp * 0.25, sd, f * 0.45); s += `<path d="M${P(m)}Q${P(c)} ${P(e)}" stroke-width="${r1(w0 * 0.45)}"/>`; }
    }
    return s;
  };
  /* 畫一塊葉：shape（幾條 path，無 fill）、漸變、斑、邊、葉脈、葉柄 */
  const paint = (id, shape, { g, mots = [], edge = '#5a2a10', edgeOp = 0.5, vein = '', veinCol = '#ffe2a0', veinOp = 0.55, stem = '', stemW = 6, stemCol = '#7a3a1a', gloss = '', extra = '' }) => {
    const grad = g.l ? LG(id + 'g', g.s, g.l[0], g.l[1], g.l[2], g.l[3], true) : RG(id + 'g', g.s, { cx: g.c[0], cy: g.c[1], r: g.r, u: true });
    const defs = grad + `<clipPath id="${id}c">${shape}</clipPath>` + mots.map(([fq, sd, rgb, k, o], i) => N.mot(id + 'm' + i, fq, sd, rgb, k * 0.6, o * 0.6)).join('');
    const st = stem ? `<path d="${stem}" stroke="${stemCol}" stroke-width="${stemW}" fill="none" stroke-linecap="round"/><path d="${stem}" stroke="#fff" stroke-opacity=".25" stroke-width="${r1(stemW * 0.3)}" fill="none" stroke-linecap="round" transform="translate(-1 -1)"/>` : '';
    const body = `<g transform="translate(9 13)" opacity=".3" filter="url(#b8)"><g fill="#3c2a12">${shape}</g>${stem ? `<path d="${stem}" stroke="#3c2a12" stroke-width="${stemW}" fill="none"/>` : ''}</g>${st}`
      + `<g fill="url(#${id}g)">${shape}</g><g clip-path="url(#${id}c)">${mots.map((_, i) => `<rect width="500" height="700" filter="url(#${id}m${i})"/>`).join('')}`
      + `<g fill="none" stroke="${edge}" stroke-width="16" opacity="${edgeOp}" filter="url(#b6)">${shape}</g>`
      + (vein ? `<g fill="none" stroke="#3a1a08" stroke-opacity=".22" stroke-linecap="round" transform="translate(1.3 1.3)">${vein}</g><g fill="none" stroke="${veinCol}" stroke-opacity="${veinOp}" stroke-linecap="round">${vein}</g>` : '')
      + gloss + extra + '</g>';
    return { defs, body };
  };
  const card = (...ls) => V(ls.map((l) => l.defs).join(''), ls.map((l) => l.body).join(''));
  const cardS = (sc, cy, ...ls) => V(ls.map((l) => l.defs).join(''), ls.map((l) => l.body).join(''), sc, cy);
  const shp = (...ds) => ds.map((d) => `<path d="${d}"/>`).join('');
  /* 掌狀葉：幾個裂片由同一點出 */
  const palm = (cx, cy, spec, base) => spec.map(([ang, L, W]) => lobe({ x0: cx, y0: cy, L, W, tilt: ang, ...base }));

  /* 1 紅楓（雞爪槭，7 裂、深紅） */
  add('紅楓', () => {
    const ls = palm(250, 345, [[-118, 122, 30], [-80, 168, 36], [-40, 202, 40], [0, 218, 42], [40, 202, 40], [80, 168, 36], [118, 122, 30]], { a: 0.55, b: 1.15, teeth: 15, depth: 0.15, sharp: true });
    const shape = shp(...ls.map((l) => l.d), N.sm(N.polar(250, 345, () => 40, 24)));
    return cardS(1.2, 330, paint('a', shape, {
      g: { c: [250, 330], r: 230, s: [[0, '#ff7a3a'], [0.35, '#e8321e'], [0.75, '#c01422'], [1, '#8a0a18']] },
      mots: [['0.018', 3, [0.45, 0, 0.06], 5, 2.5], ['0.03', 8, [1, 0.55, 0.15], 5, 2.7]], edge: '#5a0010', veinCol: '#ffb488', veinOp: 0.5,
      vein: ls.map((l) => veins(l, 0, 3.2, 0, 0.9)).join(''), stem: 'M250 350Q256 450 280 560', stemW: 5, stemCol: '#a82418',
    }));
  });

  /* 2 銀杏（扇形、金黃） */
  add('銀杏', () => {
    const bx = 250, by = 500, R = 236, a0 = -64 * deg, a1 = 64 * deg, R0 = rng(2), pts = [[bx, by]];
    for (let i = 0; i <= 140; i++) {
      const t = a0 + ((a1 - a0) * i) / 140, rr = R * (1 - 0.24 * Math.exp(-((t / 0.07) ** 2))) * (1 + 0.018 * Math.sin(t * 46) + 0.012 * (R0() - 0.5)) * (1 - 0.06 * (Math.abs(t) / a1) ** 6);
      pts.push([bx + rr * Math.sin(t), by - rr * Math.cos(t)]);
    }
    let d = `M${bx} ${by}Q${r1(bx - 60)} ${r1(by - 60)} ${P(pts[1])}` + pts.slice(2).map((p) => 'L' + P(p)).join('') + `Q${r1(bx + 60)} ${r1(by - 60)} ${bx} ${by}Z`;
    let v = '';
    for (let i = 0; i <= 34; i++) { const t = a0 + 0.04 + ((a1 - a0 - 0.08) * i) / 34, rr = R * 0.96 * (1 - 0.22 * Math.exp(-((t / 0.07) ** 2))); v += `<path d="M${bx} ${by - 6}Q${r1(bx + rr * 0.45 * Math.sin(t * 0.7))} ${r1(by - rr * 0.45)} ${r1(bx + rr * Math.sin(t))} ${r1(by - rr * Math.cos(t))}" stroke-width="1.3"/>`; }
    const l = paint('a', `<path d="${d}"/>`, {
      g: { c: [250, 470], r: 250, s: [[0, '#f0b21e'], [0.45, '#fbd23a'], [0.85, '#ffe26a'], [1, '#e8b020']] },
      mots: [['0.02', 5, [0.85, 0.55, 0.05], 5, 2.6], ['0.06', 9, [0.55, 0.32, 0.05], 6, 4.2]], edge: '#a06a08', edgeOp: 0.45, vein: v, veinCol: '#b88412', veinOp: 0.45,
      stem: 'M250 496Q246 560 226 628', stemW: 6, stemCol: '#b8902a',
    });
    return V(l.defs, `<g transform="rotate(-10 250 400)">${l.body}</g>`, 1.04, 380);
  });

  /* 3 橡樹（圓裂、啡紅） */
  add('橡樹', () => {
    const o = { x0: 250, y0: 556, L: 430, tilt: -8, W: 112, a: 0.95, b: 0.7, wmod: (t) => 0.4 + 0.6 * Math.abs(Math.sin(Math.PI * 4.4 * t + 0.25)) ** 0.55, wmodR: (t) => 0.4 + 0.6 * Math.abs(Math.sin(Math.PI * 4.4 * t + 1.6)) ** 0.55, n: 260 };
    const l = lobe(o);
    let v = `<path d="M${P(M(o, 0))}Q${P(M(o, 0.5))} ${P(M(o, 0.95))}" stroke-width="3.5"/>`;
    for (let k = 0; k < 5; k++) for (const [sd, ph] of [[-1, 0.25], [1, 1.6]]) { const t = (k + 0.5 - ph / Math.PI) / 4.4; if (t < 0.08 || t > 0.92) continue; const m = M(o, t - 0.05), e = E(l, t, sd, 0.82); v += `<path d="M${P(m)}L${P(e)}" stroke-width="1.8"/>`; }
    return cardS(1.08, 380, paint('a', shp(l.d), {
      g: { c: [250, 330], r: 240, s: [[0, '#d8873a'], [0.5, '#b8602a'], [1, '#7a3414']] },
      mots: [['0.025', 4, [0.86, 0.56, 0.2], 5, 2.7], ['0.05', 12, [0.3, 0.12, 0.04], 6, 3.9], ['0.012', 7, [0.55, 0.6, 0.2], 5, 2.9]], edge: '#4a1a08', vein: v, veinCol: '#f2c890', veinOp: 0.5,
      stem: `M${P(M(o, 0.02))}Q${r1(o.x0 + 4)} ${o.y0 + 40} ${r1(o.x0 - 6)} ${o.y0 + 70}`, stemW: 6, stemCol: '#7a3a18',
    }));
  });

  /* 4 楓香（五角星、紫紅到橙） */
  add('楓香', () => {
    const ls = palm(250, 350, [[-112, 172, 52], [-56, 186, 54], [0, 196, 55], [56, 186, 54], [112, 172, 52]], { a: 0.5, b: 1.25, teeth: 20, depth: 0.08, sharp: true });
    const shape = shp(...ls.map((l) => l.d), N.sm(N.polar(250, 350, () => 50, 24)));
    return cardS(1.2, 340, paint('a', shape, {
      g: { c: [250, 350], r: 210, s: [[0, '#5e1236'], [0.3, '#8e1a42'], [0.62, '#d23a3a'], [0.9, '#f2862e'], [1, '#f8a83a']] },
      mots: [['0.02', 6, [1, 0.75, 0.2], 5, 2.9], ['0.03', 2, [0.32, 0.02, 0.18], 5, 2.6]], edge: '#3a0618', edgeOp: 0.45, veinCol: '#ffc0a8', veinOp: 0.45,
      vein: ls.map((l) => veins(l, 6, 3, 0, 0.92, 0.12, 0.85)).join(''), stem: 'M250 356Q242 460 258 560', stemW: 5, stemCol: '#6e1a2a',
    }));
  });

  /* 5 糖楓（五裂大齒、橙） */
  add('糖楓', () => {
    const tf = (c1, c2) => (t) => 1 + 0.55 * Math.max(0, 1 - Math.abs(t - c1) / 0.07) + 0.45 * Math.max(0, 1 - Math.abs(t - c2) / 0.06);
    const ls = palm(250, 360, [[-102, 128, 40], [-50, 184, 50], [0, 208, 52], [50, 184, 50], [102, 128, 40]], { a: 0.42, b: 1.0, sharp: true, wmod: tf(0.5, 0.74), wmodR: tf(0.46, 0.72) });
    const shape = shp(...ls.map((l) => l.d), N.sm(N.polar(250, 360, () => 62, 30)));
    return cardS(1.22, 350, paint('a', shape, {
      g: { c: [250, 350], r: 230, s: [[0, '#ffc23a'], [0.35, '#ff9420'], [0.75, '#f26414'], [1, '#c83a10']] },
      mots: [['0.02', 11, [0.86, 0.1, 0.06], 5, 2.75], ['0.035', 3, [1, 0.86, 0.3], 5, 2.8]], edge: '#7a2006', edgeOp: 0.45, veinCol: '#fff0b0', veinOp: 0.5,
      vein: ls.map((l) => veins(l, 2, 3.2, 0, 0.9, 0.2, 0.9)).join(''), stem: 'M250 366Q256 460 242 560', stemW: 5, stemCol: '#a84a18',
    }));
  });

  /* 6 梧桐（淺裂、啡黃、有斑） */
  add('梧桐', () => {
    const ls = palm(250, 372, [[-96, 132, 58], [-48, 178, 72], [0, 200, 76], [48, 178, 72], [96, 132, 58]], { a: 0.4, b: 1.0, teeth: 5, depth: 0.22, sharp: true });
    const shape = shp(...ls.map((l) => l.d), N.sm(N.polar(250, 372, (t) => 92 - 30 * Math.max(0, Math.cos(t)) ** 4, 40)));
    const R = rng(9);
    let spots = '';
    for (let i = 0; i < 9; i++) { const x = 130 + R() * 240, y = 220 + R() * 220, r = 5 + R() * 11; spots += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r + 4)}" fill="#c89a3a" opacity=".55" filter="url(#b3)"/><circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#5a3412" opacity=".7"/>`; }
    return cardS(1.22, 360, paint('a', shape, {
      g: { c: [250, 360], r: 230, s: [[0, '#e2c060'], [0.5, '#cc9a3e'], [1, '#946024']] },
      mots: [['0.02', 15, [0.5, 0.55, 0.18], 5, 2.7], ['0.04', 21, [0.42, 0.24, 0.08], 6, 3.7]], edge: '#5a3410', veinCol: '#f8e2a8', veinOp: 0.5,
      vein: ls.map((l) => veins(l, 3, 3.4, 0, 0.9, 0.16, 0.86)).join(''), stem: 'M250 380Q260 470 250 568', stemW: 6, stemCol: '#8a5a24', extra: spots,
    }));
  });

  /* 7 櫻葉（橢圓鋸齒、黃到紅） */
  add('櫻葉', () => {
    const o = { x0: 236, y0: 580, L: 430, tilt: 12, W: 98, a: 0.85, b: 1.05, teeth: 36, depth: 0.07, sharp: true, wmod: (t) => (t > 0.8 ? 1 - 0.25 * ((t - 0.8) / 0.2) : 1) };
    const l = lobe(o), e = M(o, 1);
    return card(paint('a', shp(l.d), {
      g: { l: [o.x0, o.y0, r1(e[0]), r1(e[1])], s: [[0, '#f6cc3a'], [0.35, '#f49a2a'], [0.7, '#e8502a'], [1, '#c4221e']] },
      mots: [['0.02', 31, [0.55, 0.62, 0.15], 5, 2.85], ['0.03', 5, [0.6, 0.05, 0.05], 5, 2.7]], edge: '#7a1e0a', edgeOp: 0.45, veinCol: '#ffe4a0', veinOp: 0.55,
      vein: veins(l, 8, 3.4, 0, 0.96, 0.13, 0.9), stem: `M${o.x0} ${o.y0}Q${o.x0 - 6} ${o.y0 + 30} ${o.x0 - 20} ${o.y0 + 52}`, stemW: 5, stemCol: '#a83a1a',
    }));
  });

  /* 8 七葉樹（七片小葉） */
  add('七葉樹', () => {
    const ls = palm(250, 420, [[-108, 126, 34], [-72, 170, 42], [-36, 206, 50], [0, 228, 56], [36, 206, 50], [72, 170, 42], [108, 126, 34]], { a: 1.25, b: 0.5, teeth: 24, depth: 0.06, sharp: true });
    const shape = shp(...ls.map((l) => l.d));
    return cardS(1.14, 400, paint('a', shape, {
      g: { c: [250, 420], r: 240, s: [[0, '#b8b43a'], [0.35, '#d8b030'], [0.7, '#d07a26'], [1, '#8e4214']] },
      mots: [['0.02', 41, [0.45, 0.55, 0.12], 5, 2.6], ['0.035', 13, [0.42, 0.18, 0.05], 5, 2.8]], edge: '#4a2208', edgeOp: 0.55, veinCol: '#fff0b4', veinOp: 0.5,
      vein: ls.map((l) => veins(l, 9, 2.8, 0.04, 0.95, 0.07, 0.9)).join(''), stem: 'M250 424Q260 510 248 600', stemW: 6, stemCol: '#8a5a22',
    }));
  });

  /* 9 白樺（三塊細葉、檸檬黃） */
  add('白樺', () => {
    const twig = 'M110 640C170 560 220 470 270 380C310 300 350 230 400 150';
    const spec = [[180, 520, -58, 172, 70, 3], [262, 392, 38, 186, 74, 5], [330, 266, -36, 168, 68, 7]];
    const lv = spec.map(([x, y, a, L, W, s], i) => {
      const o = { x0: x, y0: y, L, W, tilt: a, a: 0.42, b: 1.25, teeth: 15, depth: 0.14, sharp: true, wmod: (t) => 1 - 0.05 * N.saw(t * 30) }, l = lobe(o), base = M(o, 0), st = N.rot([x, y + 26], a * deg, x, y);
      return { i, l, o, st: `M${P(st)}L${P(base)}`, s };
    });
    const v = lv.map(({ l }) => veins(l, 7, 2.4, 0, 0.92, 0.1, 0.9)).join('');
    const shape = shp(...lv.map((x) => x.l.d));
    let lent = '';
    const R = rng(3);
    for (let i = 0; i < 14; i++) { const t = R(), x = 110 + 290 * t, y = 640 - 490 * t; lent += `<rect x="${r1(x - 3)}" y="${r1(y)}" width="6" height="1.6" fill="#e8dcc8" opacity=".7" transform="rotate(-50 ${r1(x)} ${r1(y)})"/>`; }
    const p = paint('a', shape, {
      g: { c: [260, 380], r: 270, s: [[0, '#f2e45a'], [0.5, '#f8d83a'], [1, '#e2b41a']] },
      mots: [['0.025', 17, [0.6, 0.7, 0.18], 5, 2.75], ['0.06', 23, [0.55, 0.38, 0.08], 6, 4.1]], edge: '#8a6a08', edgeOp: 0.42, vein: v, veinCol: '#a08a1a', veinOp: 0.42,
    });
    return V(p.defs, `<g transform="translate(9 13)" opacity=".28" filter="url(#b6)"><path d="${twig}" stroke="#3c2a12" stroke-width="7" fill="none"/></g><path d="${twig}" stroke="#6a3a26" stroke-width="7" fill="none" stroke-linecap="round"/>${lent}${lv.map((x) => `<path d="${x.st}" stroke="#7a5a2a" stroke-width="4" stroke-linecap="round"/>`).join('')}${p.body}`);
  });

  /* 10 山毛櫸（波浪邊、直脈、銅色） */
  add('山毛櫸', () => {
    const o = { x0: 250, y0: 566, L: 410, tilt: -10, W: 112, a: 0.8, b: 0.85, wmod: (t) => 1 - 0.045 * Math.abs(Math.sin(Math.PI * 10 * t)) + 0.02 * Math.sin(Math.PI * 20 * t) };
    const l = lobe(o);
    let v = `<path d="M${P(M(o, 0))}L${P(M(o, 0.96))}" stroke-width="3.6"/>`;
    for (let k = 1; k <= 9; k++) { const t = k / 10; for (const sd of [-1, 1]) { const m = M(o, t - 0.06), e = E(l, Math.min(0.97, t + 0.005), sd, 0.95); v += `<path d="M${P(m)}L${P(e)}" stroke-width="1.8"/>`; } }
    return card(paint('a', shp(l.d), {
      g: { c: [230, 330], r: 250, s: [[0, '#e48a3a'], [0.45, '#c8642a'], [0.85, '#9a421c'], [1, '#6e2a10']] },
      mots: [['0.022', 19, [0.95, 0.7, 0.3], 5, 2.75], ['0.03', 29, [0.35, 0.1, 0.04], 5, 2.7]], edge: '#40160a', edgeOp: 0.5, vein: v, veinCol: '#ffd0a0', veinOp: 0.5,
      stem: `M${o.x0} ${o.y0}Q${o.x0 + 8} ${o.y0 + 30} ${o.x0 + 4} ${o.y0 + 62}`, stemW: 5, stemCol: '#7a3a18',
      gloss: `<ellipse cx="200" cy="300" rx="50" ry="120" transform="rotate(-10 200 300)" fill="#fff" opacity=".14" filter="url(#b16)"/>`,
    }));
  });

  /* 11 鵝掌楸（馬褂形、金黃） */
  add('鵝掌楸', () => {
    const half = [[0, 520], [50, 527], [104, 516], [146, 492], [176, 462], [152, 446], [124, 420], [132, 372], [160, 308], [190, 226], [150, 214], [100, 200], [48, 180], [0, 212]];
    const pts = half.map(([x, y]) => [250 + x, y]).concat(half.slice(1, -1).reverse().map(([x, y]) => [250 - x * 1.03, y + (x > 140 ? 5 : 0)]));
    const d = sm(pts, true, 0.75);
    const v = `<path d="M250 518L250 216" stroke-width="3.6"/>` + [[1, 0], [-1, 0]].map(([sd]) => `<path d="M250 486Q${250 + sd * 100} 486 ${250 + sd * 168} 462" stroke-width="2"/><path d="M250 440Q${250 + sd * 70} 420 ${250 + sd * 122} 424" stroke-width="1.6"/><path d="M250 400Q${250 + sd * 130} 340 ${250 + sd * 184} 232" stroke-width="2"/><path d="M250 310Q${250 + sd * 70} 250 ${250 + sd * 100} 204" stroke-width="1.6"/>`).join('');
    return card(paint('a', `<path d="${d}"/>`, {
      g: { c: [250, 380], r: 230, s: [[0, '#e2c440'], [0.5, '#f6cc36'], [0.85, '#f0b228'], [1, '#c8861a']] },
      mots: [['0.018', 37, [0.5, 0.62, 0.16], 5, 2.6], ['0.05', 43, [0.5, 0.3, 0.06], 6, 4]], edge: '#8a5a08', edgeOp: 0.42, vein: v, veinCol: '#fff4c0', veinOp: 0.55,
      stem: 'M250 516Q246 576 260 630', stemW: 6, stemCol: '#9a7a2a',
    }));
  });

  /* 12 檫木（手套形、橙紅） */
  add('檫木', () => {
    const o1 = { x0: 262, y0: 556, L: 380, tilt: 10, W: 96, a: 0.75, b: 0.75 }, o2 = { x0: 252, y0: 520, L: 230, tilt: -50, W: 58, a: 0.7, b: 0.8, bend: -10 };
    const l1 = lobe(o1), l2 = lobe(o2);
    const v = veins(l1, 5, 3.4, 0, 0.94, 0.14, 0.85) + veins(l2, 3, 2.6, 0.02, 0.9, 0.14, 0.85);
    return card(paint('a', shp(l1.d, l2.d, N.sm(N.polar(258, 480, () => 52, 24))), {
      g: { c: [250, 380], r: 240, s: [[0, '#ffa43a'], [0.4, '#f86a2a'], [0.8, '#d8322a'], [1, '#981a18']] },
      mots: [['0.02', 47, [1, 0.8, 0.25], 5, 2.8], ['0.03', 53, [0.5, 0.05, 0.1], 5, 2.7]], edge: '#5a0a08', edgeOp: 0.45, vein: v, veinCol: '#ffe0b0', veinOp: 0.55,
      stem: 'M262 552Q270 600 256 640', stemW: 5, stemCol: '#a03a1e',
    }));
  });

  /* 13 椴樹（心形、黃綠） */
  add('椴樹', () => {
    const pts = [], n = 300;
    for (let i = 0; i < n; i++) {
      const u = (i / n) * Math.PI * 2, sx = Math.sin(u) ** 3, x = 16 * sx * (sx < 0 ? 1.1 : 1), y = -(13 * Math.cos(u) - 5 * Math.cos(2 * u) - 2 * Math.cos(3 * u) - Math.cos(4 * u));
      const tip = Math.exp(-((Math.min(u, 2 * Math.PI - u) / 0.22) ** 2)), sr = 1 - 0.035 + 0.035 * N.saw((u / (Math.PI * 2)) * 48 + 0.5);
      pts.push([250 + x * 13.2 * sr, 360 - (-y * 13.2 + tip * 80) * sr]);
    }
    const flip = pts.map(([x, y]) => [x, 720 - y]);
    const dd = pl(flip);
    const bx = 250, by = 720 - (360 - 5 * 13.2);
    let v = `<path d="M${bx} ${by}L250 ${r1(720 - 360 - 12 * 13.2 - 40)}" stroke-width="3.6"/>`;
    for (const [a, L] of [[-62, 150], [62, 150], [-38, 190], [38, 190], [-20, 160], [20, 160]]) { const e = N.rot([bx, by - L], a * deg, bx, by), c = N.rot([bx, by - L * 0.5], a * 0.7 * deg, bx, by); v += `<path d="M${bx} ${by}Q${P(c)} ${P(e)}" stroke-width="2"/>`; }
    return card(paint('a', `<path d="${dd}"/>`, {
      g: { c: [250, 330], r: 240, s: [[0, '#eee26a'], [0.5, '#d4d046'], [0.85, '#a8b030'], [1, '#7a8a22']] },
      mots: [['0.02', 59, [0.96, 0.8, 0.22], 5, 2.8], ['0.04', 61, [0.5, 0.36, 0.08], 6, 3.9]], edge: '#4a5a10', edgeOp: 0.45, vein: v, veinCol: '#fbf6c0', veinOp: 0.55,
      stem: `M${bx} ${by - 6}Q${bx + 10} ${by + 50} ${bx - 4} ${by + 110}`, stemW: 5, stemCol: '#8a8a2a',
    }));
  });

  /* 14 漆樹（羽狀複葉、鮮紅） */
  add('漆樹', () => {
    const p0 = [168, 640], p1 = [190, 430], p2 = [262, 250], p3 = [344, 112];
    const bz = (t) => [0, 1].map((k) => (1 - t) ** 3 * p0[k] + 3 * (1 - t) ** 2 * t * p1[k] + 3 * (1 - t) * t * t * p2[k] + t ** 3 * p3[k]);
    const ls = [];
    for (let i = 0; i < 6; i++) {
      const t = 0.2 + i * 0.13, p = bz(t), q = bz(t + 0.01), ang = Math.atan2(q[0] - p[0], -(q[1] - p[1])) / deg, L = 128 - i * 9;
      for (const sd of [-1, 1]) ls.push(lobe({ x0: p[0], y0: p[1], L, W: 23, tilt: ang + sd * 62, a: 0.55, b: 1.15, teeth: 12, depth: 0.14, sharp: true, bend: sd * 6 }));
    }
    { const p = bz(0.99), q = bz(1), ang = Math.atan2(q[0] - p[0], -(q[1] - p[1])) / deg; ls.push(lobe({ x0: p3[0] - 4, y0: p3[1] + 8, L: 100, W: 22, tilt: ang, a: 0.55, b: 1.15, teeth: 12, depth: 0.14, sharp: true })); }
    const rach = `M${P(p0)}C${P(p1)} ${P(p2)} ${P(p3)}`;
    return card(paint('a', shp(...ls.map((l) => l.d)), {
      g: { c: [260, 360], r: 270, s: [[0, '#f8502a'], [0.45, '#e8281e'], [0.85, '#b8101c'], [1, '#860a14']] },
      mots: [['0.03', 67, [1, 0.55, 0.12], 5, 2.75], ['0.025', 71, [0.4, 0, 0.06], 5, 2.7]], edge: '#4a0008', edgeOp: 0.45, vein: ls.map((l) => veins(l, 0, 2, 0, 0.9)).join(''), veinCol: '#ffc0a0', veinOp: 0.5,
      stem: rach, stemW: 5, stemCol: '#b8201c',
    }));
  });

  /* 15 柿葉（闊卵形、有光、幾隻色） */
  add('柿葉', () => {
    const o = { x0: 252, y0: 574, L: 400, tilt: 6, W: 138, a: 0.72, b: 0.82 };
    const l = lobe(o);
    return card(paint('a', shp(l.d), {
      g: { c: [250, 360], r: 240, s: [[0, '#f8b03a'], [0.5, '#f08a2a'], [1, '#c85a1a']] },
      mots: [['0.012', 73, [0.86, 0.12, 0.1], 5, 2.45], ['0.018', 79, [1, 0.86, 0.25], 5, 2.75], ['0.015', 83, [0.38, 0.55, 0.15], 6, 3.4], ['0.07', 89, [0.2, 0.08, 0.04], 7, 4.9]], edge: '#5a1e08', edgeOp: 0.45,
      vein: veins(l, 6, 3.6, 0, 0.95, 0.16, 0.86), veinCol: '#fff0c0', veinOp: 0.55,
      stem: `M${o.x0} ${o.y0}Q${o.x0 - 4} ${o.y0 + 30} ${o.x0 + 8} ${o.y0 + 62}`, stemW: 6, stemCol: '#6a4a1a',
      gloss: `<ellipse cx="200" cy="300" rx="60" ry="130" transform="rotate(-6 200 300)" fill="#fff" opacity=".2" filter="url(#b16)"/><ellipse cx="190" cy="270" rx="16" ry="60" transform="rotate(-6 190 270)" fill="#fff" opacity=".25" filter="url(#b6)"/>`,
    }));
  });

  N.decks.leaf = { cards, names };
})();
