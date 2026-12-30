/* 心中有數出圖：枱面全景（直、橫）、着燈數字、主頁圖、教學圖
 * 用法：node tools/mzart/render.js [輸出資料夾] [淨係出邊樣：p,l,dig,home,tut,ruler] [原圖資料夾]
 *   冇寫輸出資料夾：寫入 repo mz/（改完圖要將 index.html 嘅 MZ_IV 加 1；geo.json 嘅位置抄入 MZ_G）
 * 要：Playwright（Chromium）、python3 同 Pillow。font.woff2 ＝ Noto Sans TC Black 幾個字（SIL OFL）
 */
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'mz')), W = (process.argv[3] || 'p,l,dig,home,tut,ruler').split(','), TMP = process.argv[4] ? path.resolve(process.argv[4]) : fs.mkdtempSync(path.join(os.tmpdir(), 'mzart-'));
const JOB = []; if (W.includes('p')) JOB.push(['scene', 'p']); if (W.includes('l')) JOB.push(['scene', 'l']); if (W.includes('dig')) JOB.push(['dig']); if (W.includes('ruler')) JOB.push(['ruler']);
const dig = () => ({ dig: 'data:image/png;base64,' + fs.readFileSync(path.join(TMP, 'dig.png')).toString('base64') });
(async () => {
  fs.mkdirSync(TMP, { recursive: true }); const F = { '/three.js': ['tb3d/three-r170.min.js', 'text/javascript'], '/font.woff2': ['tools/mzart/font.woff2', 'font/woff2'] };
  const sv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><style>@font-face{font-family:MZ;src:url(/font.woff2)}</style><script type="module">import * as T from "/three.js";window.T=T;window.rdy=1</script>'); } else if (F[q.url]) { r.setHeader('content-type', F[q.url][1]); fs.createReadStream(path.join(ROOT, F[q.url][0])).pipe(r); } else { r.statusCode = 404; r.end(); } }); await new Promise((f) => sv.listen(0, '127.0.0.1', f));
  const br = await chromium.launch(), one = async ([fn, a]) => { const p = await br.newPage({ viewport: { width: 400, height: 300 } }); p.setDefaultTimeout(560000); p.on('pageerror', (e) => console.log('錯', e.message)); p.on('console', (m) => { if (m.type() === 'error') console.log('console', m.text().slice(0, 300)); }); await p.goto(`http://127.0.0.1:${sv.address().port}/`); await p.waitForFunction(() => window.rdy); for (const f of ['../dsart/shots.js', 'shots.js']) await p.addScriptTag({ path: path.join(__dirname, f) }); const R = await p.evaluate(([fn, a]) => window.SHOT[fn](a), [fn, a]); for (const k in R) { if (k === 'geo') { fs.writeFileSync(path.join(TMP, 'geo_' + (typeof a === 'string' ? a : fn) + '.json'), JSON.stringify(R[k])); console.log('geo', fn, JSON.stringify(R[k])); } else fs.writeFileSync(path.join(TMP, k + '.png'), Buffer.from(R[k].split(',')[1], 'base64')); } console.log(fn, Object.keys(R).join(' ')); await p.close(); };
  const run = async () => { while (JOB.length) await one(JOB.shift()); }; await Promise.all([run(), run(), run()]); for (const k of ['home', 'tut']) if (W.includes(k)) JOB.push([k, dig()]); await Promise.all([run(), run()]);   // 主頁、教學圖要用數字圖
  await br.close(); sv.close(); console.log(execFileSync('python3', ['-I', path.join(__dirname, 'pack.py'), TMP, OUT], { encoding: 'utf8' })); if (!process.argv[4]) fs.rmSync(TMP, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
