/* 神經衰弱程式畫卡面：出 WebP
 * 用法：node tools/nkdeck/render.js [veg leaf flower poker] [--png 資料夾]
 *   冇 --png：寫入 repo nk/<款>/（360 × 504，q76）同 nk/<款>/hd/（600 × 840，q72）
 *   有 --png：淨係出 PNG 去嗰個資料夾（睇效果用），唔改 repo
 * 要：Playwright（Chromium）、python3 同 Pillow
 */
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.resolve(__dirname, '..', '..'), DIR = __dirname;
const args = process.argv.slice(2), pi = args.indexOf('--png'), pngOnly = pi >= 0 ? path.resolve(args[pi + 1]) : null;
const decks = args.filter((a, i) => !a.startsWith('--') && (pi < 0 || i !== pi + 1));
const ALL = ['veg', 'leaf', 'flower', 'poker'], want = decks.length ? decks : ALL;
(async () => {
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 600, height: 840 }, deviceScaleFactor: 1 });
  await pg.setContent('<html><body style="margin:0;background:#000"><div id="c" style="width:600px;height:840px"></div></body></html>');
  for (const f of ['lib.js', ...ALL.map((d) => d + '.js')]) if (fs.existsSync(path.join(DIR, f))) await pg.addScriptTag({ path: path.join(DIR, f) });
  const tmp = pngOnly || fs.mkdtempSync(path.join(os.tmpdir(), 'nkdeck-'));
  fs.mkdirSync(tmp, { recursive: true });
  const jobs = [];
  for (const dk of want) {
    const n = await pg.evaluate((d) => (window.NKD.decks[d] ? window.NKD.decks[d].cards.length : 0), dk);
    if (!n) { console.log(`冇 ${dk}.js，跳過`); continue; }
    const pre = dk === 'poker' ? 'c' : 'f';
    for (let i = 0; i < n; i++) {
      const err = await pg.evaluate(([d, k]) => {
        try { document.getElementById('c').innerHTML = window.NKD.card(d, k).replace(/width="500" height="700"/, 'width="600" height="840"'); return ''; } catch (e) { return String(e.stack || e); }
      }, [dk, i]);
      if (err) { console.log(`❌ ${dk} ${i + 1}: ${err}`); continue; }
      const fn = path.join(tmp, `${dk}-${pre}${String(i + 1).padStart(2, '0')}.png`);
      await pg.locator('#c').screenshot({ path: fn });
      jobs.push([dk, pre + String(i + 1).padStart(2, '0'), fn]);
    }
    console.log(`${dk}：${n} 張`);
  }
  await br.close();
  if (pngOnly) { console.log('PNG：' + tmp); return; }
  const py = `import sys,json,os\nfrom PIL import Image\nfor dk,name,fn in json.load(open(sys.argv[1])):\n  d=os.path.join(sys.argv[2],'nk',dk);os.makedirs(os.path.join(d,'hd'),exist_ok=True)\n  im=Image.open(fn).convert('RGB')\n  im.save(os.path.join(d,'hd',name+'.webp'),'WEBP',quality=72,method=6)\n  im.resize((360,504),Image.LANCZOS).save(os.path.join(d,name+'.webp'),'WEBP',quality=76,method=6)\n`;
  const jf = path.join(tmp, 'jobs.json');
  fs.writeFileSync(jf, JSON.stringify(jobs));
  execFileSync('python3', ['-c', py, jf, ROOT], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`寫咗 ${jobs.length} 張去 nk/`);
})();
