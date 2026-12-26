/* 大電視出圖：攝影棚背景、燈膽框、分類圖示、獎盃、主頁圖
 * 用法：node tools/dsart/render.js [輸出資料夾] [淨係出邊樣：frame,icons,cups,stage,home,cast] [淨係出邊幾個圖示：sw,dr]
 *   冇寫輸出資料夾：寫入 repo ds/（改完圖要將 index.html 嘅 DS_IV 加 1）
 * 要：Playwright（Chromium）、python3 同 Pillow。font.woff2 ＝ Noto Sans TC Black 幾個字（SIL OFL）
 */
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..'), OUT = path.resolve(process.argv[2] || path.join(ROOT, 'ds')), W = (process.argv[3] || 'frame,icons,cups,stage,home,cast').split(','), TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'dsart-'));
const KS = 'hk fd sl pl an jb tv sg pp ob hb sp gm nt tr fs jp rt wk fv cr ms bd sw dr ce hi ct gd rl cl kt el st mt ci tw kr am vg mj kf fc mg se br fl wd bn md'.split(' ').filter((k) => !process.argv[4] || process.argv[4].split(',').includes(k)), JOB = [];
if (W.includes('frame')) JOB.push(['frame']); if (W.includes('cups')) JOB.push(['cups']); if (W.includes('home')) JOB.push(['home']); if (W.includes('cast')) JOB.push(['cast']);
if (W.includes('icons')) for (let i = 0; i < KS.length; i += 5) JOB.push(['icons', KS.slice(i, i + 5)]);
if (W.includes('stage')) for (let i = 0; i < 5; i++) for (const p of [false, true]) JOB.push(['stage', [i, p]]);
(async () => {
  const F = { '/three.js': ['tb3d/three-r170.min.js', 'text/javascript'], '/font.woff2': ['tools/dsart/font.woff2', 'font/woff2'] };
  const sv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end('<!doctype html><style>@font-face{font-family:DS;src:url(/font.woff2)}</style><script type="module">import * as T from "/three.js";window.T=T;window.rdy=1</script>'); } else if (F[q.url]) { r.setHeader('content-type', F[q.url][1]); fs.createReadStream(path.join(ROOT, F[q.url][0])).pipe(r); } else { r.statusCode = 404; r.end(); } }); await new Promise((f) => sv.listen(0, '127.0.0.1', f));
  const br = await chromium.launch(), one = async ([fn, a]) => { const p = await br.newPage({ viewport: { width: 400, height: 300 } }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('錯', e.message)); await p.goto(`http://127.0.0.1:${sv.address().port}/`); await p.waitForFunction(() => window.rdy); for (const f of ['shots.js', 'icons2.js']) await p.addScriptTag({ path: path.join(__dirname, f) }); const R = await p.evaluate(([fn, a]) => window.SHOT[fn](a), [fn, a]); for (const k in R) fs.writeFileSync(path.join(TMP, k + '.png'), Buffer.from(R[k].split(',')[1], 'base64')); console.log(fn, Object.keys(R).join(' ')); await p.close(); };
  const run = async () => { while (JOB.length) await one(JOB.shift()); }; await Promise.all([run(), run(), run()]);
  await br.close(); sv.close(); console.log(execFileSync('python3', ['-I', path.join(__dirname, 'pack.py'), TMP, OUT], { encoding: 'utf8' })); if (W.includes('frame')) console.log(execFileSync('python3', ['-I', path.join(__dirname, 'frameseam.py'), OUT], { encoding: 'utf8' })); fs.rmSync(TMP, { recursive: true, force: true });
})().catch((e) => { console.error(e); process.exit(1); });
