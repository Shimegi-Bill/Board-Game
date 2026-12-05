/* 神經衰弱程式畫卡面：共用工具（500 × 700 SVG，5:7）
 * Bill 2026-12-05「加入蔬菜/秋葉/花/一般卡牌模式」，卡圖揀咗「你用程式畫」
 * 用法：render.js 喺 Chromium 載入 lib.js、veg.js、leaf.js、flower.js、poker.js，逐張 NKD.card(款, 第幾張) 出 SVG 再影相
 */
(function () {
  const NKD = (window.NKD = window.NKD || { decks: {} });
  const W = 500, H = 700;
  const r1 = (n) => Math.round(n * 10) / 10;
  NKD.W = W; NKD.H = H; NKD.r1 = r1;
  /* 固定 seed 嘅隨機數（每次整出一樣） */
  NKD.rng = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  /* 點列 → 順滑曲線（Catmull-Rom） */
  NKD.sm = (pts, closed = true, k = 1) => {
    const n = pts.length, P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
    let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      d += `C${r1(p1[0] + ((p2[0] - p0[0]) / 6) * k)} ${r1(p1[1] + ((p2[1] - p0[1]) / 6) * k)} ${r1(p2[0] - ((p3[0] - p1[0]) / 6) * k)} ${r1(p2[1] - ((p3[1] - p1[1]) / 6) * k)} ${r1(p2[0])} ${r1(p2[1])}`;
    }
    return d + (closed ? 'Z' : '');
  };
  NKD.pl = (pts, closed = true) => 'M' + pts.map((p) => r1(p[0]) + ' ' + r1(p[1])).join('L') + (closed ? 'Z' : '');
  /* 極座標：角度由正上開始、順時針（弧度）；rf(θ) 出半徑 */
  NKD.polar = (cx, cy, rf, n = 540, a0 = -Math.PI, a1 = Math.PI) => {
    const pts = [];
    for (let i = 0; i < n; i++) { const t = a0 + ((a1 - a0) * i) / n, r = rf(t); pts.push([cx + r * Math.sin(t), cy - r * Math.cos(t)]); }
    return pts;
  };
  NKD.rot = (p, a, cx = 0, cy = 0) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - cx, y = p[1] - cy; return [cx + x * c - y * s, cy + x * s + y * c]; };
  NKD.deg = Math.PI / 180;
  /* 左右兩邊（由葉柄到葉尖）：w(t) 半闊，t 0→1；tilt 傾斜（度，順時針）；出點列 */
  NKD.bilat = ({ x0, y0, L, tilt = 0, n = 240, wL, wR, bend = 0 }) => {
    wR = wR || wL;
    const a = tilt * NKD.deg, L1 = [], R1 = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, cx = bend * Math.sin(Math.PI * t), cy = -L * t;
      L1.push(NKD.rot([x0 + cx - wL(t), y0 + cy], a, x0, y0));
      R1.push(NKD.rot([x0 + cx + wR(t), y0 + cy], a, x0, y0));
    }
    return L1.concat(R1.reverse());
  };
  /* 中脈上某一點（同 bilat 一樣嘅座標） */
  NKD.mid = ({ x0, y0, L, tilt = 0, bend = 0 }, t) => NKD.rot([x0 + bend * Math.sin(Math.PI * t), y0 - L * t], tilt * NKD.deg, x0, y0);
  /* 鋸齒：0–1 鋸齒波 */
  NKD.saw = (x) => x - Math.floor(x);
  /* 漸變 */
  const stops = (s) => s.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('');
  NKD.RG = (id, s, o = {}) => `<radialGradient id="${id}" cx="${o.cx ?? 0.5}" cy="${o.cy ?? 0.5}" r="${o.r ?? 0.5}"${o.fx != null ? ` fx="${o.fx}" fy="${o.fy}"` : ''}${o.u ? ' gradientUnits="userSpaceOnUse"' : ''}${o.t ? ` gradientTransform="${o.t}"` : ''}>${stops(s)}</radialGradient>`;
  NKD.LG = (id, s, x1 = 0, y1 = 0, x2 = 0, y2 = 1, u = false) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${u ? ' gradientUnits="userSpaceOnUse"' : ''}>${stops(s)}</linearGradient>`;
  /* 共用濾鏡：模糊、紙紋、斑點（mot：turbulence 變一隻顏色嘅斑） */
  NKD.FX = [2, 3, 4, 6, 8, 12, 16, 24].map((b) => `<filter id="b${b}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('');
  NKD.noise = (id, freq, oct, seed, a0, a1) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="${oct}" seed="${seed}" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncA type="table" tableValues="${a0} ${a1}"/></feComponentTransfer></filter>`;
  NKD.mot = (id, freq, seed, rgb, k = 5, o = 2.4) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 ${rgb[0]} 0 0 0 0 ${rgb[1]} 0 0 0 0 ${rgb[2]} ${k} 0 0 0 ${-o}"/></filter>`;
  /* 落地影、反光 */
  NKD.shadow = (cx, cy, rx, ry, op = 0.3, c = '#2a1c08', b = 12) => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" fill="${c}" opacity="${op}" filter="url(#b${b})"/>`;
  NKD.hl = (cx, cy, rx, ry, rot = 0, op = 0.5, b = 6) => `<ellipse cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(rx)}" ry="${r1(ry)}" transform="rotate(${rot} ${r1(cx)} ${r1(cy)})" fill="#fff" opacity="${op}" filter="url(#b${b})"/>`;
  /* 花瓣（底喺 0,0，向上）：round 圓、point 尖、notch 凹（櫻花）、wide 闊 */
  NKD.petal = (len, w, kind = 'round') => {
    const L = len;
    if (kind === 'point') return `M0 0C${r1(w * 0.7)} ${r1(-L * 0.12)} ${r1(w * 1.05)} ${r1(-L * 0.55)} ${r1(w * 0.45)} ${r1(-L * 0.86)}Q${r1(w * 0.12)} ${r1(-L * 0.98)} 0 ${-L}Q${r1(-w * 0.12)} ${r1(-L * 0.98)} ${r1(-w * 0.45)} ${r1(-L * 0.86)}C${r1(-w * 1.05)} ${r1(-L * 0.55)} ${r1(-w * 0.7)} ${r1(-L * 0.12)} 0 0Z`;
    if (kind === 'notch') return `M0 0C${r1(w * 0.6)} ${r1(-L * 0.1)} ${r1(w * 1.1)} ${r1(-L * 0.55)} ${r1(w * 0.9)} ${r1(-L * 0.85)}Q${r1(w * 0.7)} ${r1(-L * 1.02)} ${r1(w * 0.22)} ${r1(-L * 0.99)}L0 ${r1(-L * 0.86)}L${r1(-w * 0.22)} ${r1(-L * 0.99)}Q${r1(-w * 0.7)} ${r1(-L * 1.02)} ${r1(-w * 0.9)} ${r1(-L * 0.85)}C${r1(-w * 1.1)} ${r1(-L * 0.55)} ${r1(-w * 0.6)} ${r1(-L * 0.1)} 0 0Z`;
    if (kind === 'wide') return `M0 0C${r1(w * 0.9)} ${r1(-L * 0.05)} ${r1(w * 1.15)} ${r1(-L * 0.6)} ${r1(w * 0.75)} ${r1(-L * 0.9)}C${r1(w * 0.45)} ${r1(-L * 1.06)} ${r1(-w * 0.45)} ${r1(-L * 1.06)} ${r1(-w * 0.75)} ${r1(-L * 0.9)}C${r1(-w * 1.15)} ${r1(-L * 0.6)} ${r1(-w * 0.9)} ${r1(-L * 0.05)} 0 0Z`;
    return `M0 0C${r1(w * 0.6)} ${r1(-L * 0.15)} ${r1(w)} ${r1(-L * 0.6)} ${r1(w * 0.6)} ${r1(-L * 0.9)}C${r1(w * 0.3)} ${r1(-L * 1.04)} ${r1(-w * 0.3)} ${r1(-L * 1.04)} ${r1(-w * 0.6)} ${r1(-L * 0.9)}C${r1(-w)} ${r1(-L * 0.6)} ${r1(-w * 0.6)} ${r1(-L * 0.15)} 0 0Z`;
  };
  /* 每種卡嘅底同框 */
  const BG = {
    veg: (id) => `${NKD.RG(id + 'g', [[0, '#fffaf0'], [0.6, '#f4ecdc'], [1, '#e2d4b8']], { cy: 0.45, r: 0.75 })}${NKD.noise(id + 'n', '0.9', 2, 7, 0, 0.1)}${NKD.noise(id + 'm', '0.004 0.6', 2, 11, 0, 0.07)}`,
    leaf: (id) => `${NKD.RG(id + 'g', [[0, '#f8f1e2'], [0.65, '#efe3ca'], [1, '#dcc8a4']], { cy: 0.45, r: 0.78 })}${NKD.noise(id + 'n', '0.7', 3, 3, 0, 0.12)}${NKD.noise(id + 'm', '0.008 0.11', 2, 5, 0, 0.12)}`,
    flower: (id) => `${NKD.RG(id + 'g', [[0, '#35594a'], [0.55, '#21402f'], [1, '#0f2219']], { cy: 0.44, r: 0.78 })}${NKD.noise(id + 'n', '0.8', 3, 9, 0, 0.1)}${NKD.noise(id + 'm', '0.012', 3, 2, 0, 0.18)}`,
    poker: (id) => `${NKD.LG(id + 'g', [[0, '#ffffff'], [1, '#f6f3ea']])}${NKD.noise(id + 'n', '0.9', 2, 4, 0, 0.05)}${NKD.noise(id + 'm', '0.01', 2, 6, 0, 0.03)}`,
  };
  const FR = { veg: ['#bca57a', 0.85], leaf: ['#b6955c', 0.8], flower: ['#d8c48a', 0.7], poker: ['#9aa3bf', 0.9] };
  NKD.wrap = (deck, defs, body) => {
    const [fc, fo] = FR[deck];
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs>${NKD.FX}${BG[deck]('bg')}${defs}</defs>`
      + `<rect width="${W}" height="${H}" fill="url(#bgg)"/><rect width="${W}" height="${H}" filter="url(#bgn)" style="mix-blend-mode:multiply"/><rect width="${W}" height="${H}" filter="url(#bgm)" style="mix-blend-mode:${deck === 'flower' ? 'screen' : 'multiply'}"/>`
      + body
      + `<rect x="15" y="15" width="${W - 30}" height="${H - 30}" rx="20" fill="none" stroke="${fc}" stroke-width="2.5" opacity="${fo}"/><rect x="24" y="24" width="${W - 48}" height="${H - 48}" rx="14" fill="none" stroke="${fc}" stroke-width="1" opacity="${fo * 0.55}"/></svg>`;
  };
  NKD.card = (deck, i) => NKD.decks[deck].cards[i]();
})();
