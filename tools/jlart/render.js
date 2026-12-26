/* 激浪狂飆出圖：用遊戲自己嘅 3D 模型同場景出 WebP（船、頭盔、俯視、賽道、教學、主頁圖）
 * 用法：node tools/jlart/render.js [輸出資料夾]
 *   冇寫輸出資料夾：寫入 repo jl/（改完圖要將 index.html 嘅 JL_IV 加 1）
 * 要：Playwright（Chromium）、python3 同 Pillow
 */
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'jl')), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'jlart-'));
const H = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), i = H.indexOf('/* ===== 激浪狂飆（jl）'), j = H.indexOf('/* 出包魔法師：8 款法石圖案'), COL = H.match(/^const COLORS = .*$/m)[0];
const CODE = 'const S={T3:window.T,tb3s:"ok"},ME={id:"me"},SPEED=1;' + COL + H.slice(i, j) + ';Object.assign(window,{JL_C,JL_L,JL_W,JL_CM,jlDr,jlRt,jlCdCv});window.X={S,jl3Make,jl3Trk,jlBtG,jlHdL,jlMgs,jlMats,jlEnv,jlPaM,JL_TR,JL_ID,jlTx,jlRnd,jlFree,q:(v)=>{JL_Q=v;}};';
(async () => {
  const sv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><script type="module">import * as T from "/three.js";window.T=T;window.rdy=1</script>'); } else if (q.url === '/three.js') { r.setHeader('content-type', 'text/javascript'); fs.createReadStream(path.join(ROOT, 'tb3d/three-r170.min.js')).pipe(r); } else { r.statusCode = 404; r.end(); } }); await new Promise((f) => sv.listen(0, '127.0.0.1', f));
  const br = await chromium.launch(), one = async (fn, a) => { const p = await br.newPage({ viewport: { width: 400, height: 300 } }); p.on('pageerror', (e) => console.log('錯', e.message)); await p.goto(`http://127.0.0.1:${sv.address().port}/`); await p.waitForFunction(() => window.rdy); await p.addScriptTag({ content: CODE }); await p.addScriptTag({ path: path.join(__dirname, 'shots.js') }); const R = await p.evaluate(([fn, a]) => window.SHOT[fn](a), [fn, a]); for (const k in R) fs.writeFileSync(path.join(TMP, k + '.png'), Buffer.from(R[k].split(',')[1], 'base64')); console.log(fn, Object.keys(R).length, '張'); await p.close(); };
  await Promise.all([one('boats', -1), one('courses'), one('home', [1200, 675])]); await one('tut'); for (const b of [0, 2, 4]) await one('boats', b);
  await br.close(); sv.close(); console.log(execFileSync('python3', ['-I', path.join(__dirname, 'pack.py'), TMP, OUT], { encoding: 'utf8' })); fs.rmSync(TMP, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
