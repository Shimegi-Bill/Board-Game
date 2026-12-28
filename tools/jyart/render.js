/* 密弒派對出圖：用遊戲自己嘅 3D 模型同場景出 WebP（角色牌、公仔、教學、主頁圖）
 * 用法：node tools/jyart/render.js [輸出資料夾]
 *   冇寫輸出資料夾：寫入 repo jy/（改完圖要將 index.html 嘅 JY_IV 加 1）
 * 要：Playwright（Chromium）、python3 同 Pillow
 */
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'jy')), ONLY = process.argv[3] || '', TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jyart-'));
const H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), cut = (a, b) => { const i = H.indexOf(a), j = H.indexOf(b, i); if (i < 0 || j < 0) throw new Error('搵唔到 ' + a); return H.slice(i, j); };
const CODE = cut('/* JY-ART 開始 */', '/* JY-ART 完 */') + H.match(/^const JY_CC = [^;]*;/m)[0] + ';Object.assign(window,{JY_CC,JY_RM,JY_DR,JY_X,JY_Z,jyWorld,jyEnv,jyFigG,jyMat,jySl,jyDieM,jyProps,jyTx,JY_DQ,jyDoor});';
(async () => {
  const sv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><script type="module">import * as T from "/three.js";window.T=T;window.rdy=1</script>'); } else if (q.url === '/three.js') { r.setHeader('content-type', 'text/javascript'); fs.createReadStream(path.join(ROOT, 'tb3d/three-r170.min.js')).pipe(r); } else { r.statusCode = 404; r.end(); } }); await new Promise((f) => sv.listen(0, '127.0.0.1', f));
  const br = await chromium.launch(), one = async (fn, a) => { if (ONLY && !ONLY.split(',').includes(fn)) return; const p = await br.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', (e) => console.log('錯', e.message)); await p.goto(`http://127.0.0.1:${sv.address().port}/`); await p.waitForFunction(() => window.rdy); await p.addScriptTag({ content: CODE }); await p.addScriptTag({ path: path.join(__dirname, 'shots.js') }); const R = await p.evaluate(([f, x]) => window.SHOT[f](x), [fn, a]); for (const k in R) fs.writeFileSync(path.join(TMP, k + '.png'), Buffer.from(R[k].split(',')[1], 'base64')); console.log(fn, Object.keys(R).length); await p.close(); };
  await Promise.all([one('figs', [400, 512]), one('cards', [640, 660])]); await Promise.all([one('home', [1280, 720]), one('tut', [960, 720])]);
  await br.close(); sv.close(); console.log(execFileSync('python3', ['-I', path.join(__dirname, 'pack.py'), TMP, OUT], { encoding: 'utf8' })); fs.rmSync(TMP, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
