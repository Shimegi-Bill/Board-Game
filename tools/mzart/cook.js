/* 心中有數「煮嘢食」出圖：背景 b_、計時器 t_、菜式縮圖 cook、熟度 r_、後備圖 c_、模式卡 m1、教學圖 tu4
 * 用法：node tools/mzart/cook.js [淨係出邊樣：bg,tm,dish,still,card,tut] [原圖資料夾，唔要就 -] [淨係邊幾味：fc,hp]
 *   3D 代碼直接喺 index.html 攞（MZ-COOK 開始 → 完），唔使抄一份；改完圖將 index.html 嘅 MZ_IV 加 1
 * 要：Playwright（Chromium）、python3 同 Pillow
 */
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process'); const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..'), W = (process.argv[2] || 'bg,tm,dish,still,card,tut').split(','), KS = process.argv[4] ? process.argv[4].split(',') : null, TMP = process.argv[3] && process.argv[3] !== '-' ? path.resolve(process.argv[3]) : fs.mkdtempSync(path.join(os.tmpdir(), 'mzcook-'));
const HT = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), cut = (a, b) => { const i = HT.indexOf(a), j = HT.indexOf(b, i); if (i < 0 || j < 0) throw new Error('搵唔到 ' + a); return HT.slice(i, j); };
const CODE = [cut('const JY_M = {', '/* ---------- 20 個變裝客人'), cut('/* MZ-COOK 開始', '/* MZ-COOK 完 */'), "const mcPic = (n) => (S.mcI[n] && S.mcI[n].ok ? S.mcI[n] : null);", cut('const MC_DIR = {', '/* 自己部電話今局'), cut('/* 計時器數字', '/* 收工手勢示範'), cut('function mcArrow(', 'function mcDraw('), fs.readFileSync(path.join(__dirname, 'cookshots.js'), 'utf8')].join('\n');
(async () => {
  fs.mkdirSync(TMP, { recursive: true }); const TY = { js: 'text/javascript', woff2: 'font/woff2', webp: 'image/webp' }, OK = /^\/(tb3d\/three-r170\.min\.js|tools\/mzart\/font2?\.woff2|mz\/[a-z0-9_]+\.webp)$/;
  const sv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><style>@font-face{font-family:MZ;src:url(/tools/mzart/font.woff2)}@font-face{font-family:MZ2;src:url(/tools/mzart/font2.woff2)}</style><script type="module">import * as T from "/tb3d/three-r170.min.js";window.T=T;window.rdy=1</script>'); } else if (OK.test(q.url) && fs.existsSync(path.join(ROOT, q.url))) { r.setHeader('content-type', TY[q.url.split('.').pop()]); fs.createReadStream(path.join(ROOT, q.url)).pipe(r); } else { r.statusCode = 404; r.end(); } }); await new Promise((f) => sv.listen(0, '127.0.0.1', f));
  const br = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const one = async ([fn, a]) => { const p = await br.newPage({ viewport: { width: 400, height: 300 } }); p.setDefaultTimeout(280000); p.on('pageerror', (e) => console.log('錯', fn, a || '', e.message)); await p.goto(`http://127.0.0.1:${sv.address().port}/`); await p.waitForFunction(() => window.rdy); await p.addScriptTag({ content: CODE }); const R = await p.evaluate(([fn, a]) => window.CK[fn](a), [fn, a]); for (const n in R) if (!KS || !/^[bt]_/.test(n) || KS.includes(n.slice(2))) fs.writeFileSync(path.join(TMP, n + '.png'), Buffer.from(R[n].split(',')[1], 'base64')); await p.close(); };
  const pack = () => { const o = execFileSync('python3', ['-I', path.join(__dirname, 'cookpack.py'), TMP, path.join(ROOT, 'mz')], { encoding: 'utf8' }).trim(); if (o) console.log(o); };
  const go = async (J) => { const run = async () => { while (J.length) await one(J.shift()); }; await Promise.all([run(), run(), run()]); pack(); };
  await go(['bg', 'tm'].filter((k) => W.includes(k)).map((k) => [k]));   // 背景、計時器出咗先，其他圖要用
  await go([...['dish', 'card', 'tut'].filter((k) => W.includes(k)).map((k) => [k, k === 'dish' ? KS : null]), ...(W.includes('still') ? (KS || ['nd', 'fr', 'sp', 'st', 'mm', 'ds', 'fc', 'hp', 'tk', 'pc', 'cp', 'ew']).map((k) => ['still', k]) : [])]);
  await br.close(); sv.close(); if (!process.argv[3] || process.argv[3] === '-') fs.rmSync(TMP, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
