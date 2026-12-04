#!/usr/bin/env python3
"""神經衰弱卡圖：將 Bill 嘅肉相（Google Drive「MEAT_001_F01_V01_A5和牛西冷.jpg」或者「F01_V01.jpg」）
轉做 nk/f01v1.webp（中間裁成 5:7，360×504，WebP 質素 76）同放大用嘅清晰版 nk/hd/f01v1.webp（600×840，質素 72），
再印出 index.html 要用嘅 NK_CUT 同 NK_VAR。

用法：python3 tools/nkimg/make.py 相片資料夾 [輸出資料夾，預設 nk]
- F = 第幾款肉（01–15，次序就係 NK_CUT 次序），V = 第幾張相（1、2、3…，要連續）
- 換咗或者加咗相：行完之後將印出嘅 NK_VAR（同 NK_CUT，如果檔名有肉名）貼入 index.html，再將 NK_IMG_V 加 1
"""
import re, sys, os, glob
from PIL import Image

W, H, Q = 360, 504, 76
HW, HH, HQ = 600, 840, 72   # 清晰版（撳實放大、開牌放大用）
src = sys.argv[1] if len(sys.argv) > 1 else '.'
out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..', 'nk')
os.makedirs(os.path.join(out, 'hd'), exist_ok=True)
var, names = {}, {}
for f in sorted(glob.glob(os.path.join(src, '*.jp*g')) + glob.glob(os.path.join(src, '*.png'))):
    m = re.search(r'F(\d+)_V(\d+)(?:_(.+?))?\.(?:jpe?g|png)$', os.path.basename(f), re.I)
    if not m: print('略過（檔名唔啱）：', f); continue
    k, v, nm = int(m.group(1)), int(m.group(2)), m.group(3)
    im = Image.open(f).convert('RGB'); w, h = im.size
    if w * 7 > h * 5: cw = round(h * 5 / 7); l = (w - cw) // 2; im = im.crop((l, 0, l + cw, h))
    else: ch = round(w * 7 / 5); t = (h - ch) // 2; im = im.crop((0, t, w, t + ch))
    im.resize((HW, HH), Image.LANCZOS).save(os.path.join(out, 'hd', f'f{k:02d}v{v}.webp'), 'WEBP', quality=HQ, method=6)
    im = im.resize((W, H), Image.LANCZOS)
    dst = os.path.join(out, f'f{k:02d}v{v}.webp'); im.save(dst, 'WEBP', quality=Q, method=6)
    var.setdefault(k, set()).add(v)
    if nm: names[k] = nm
ks = sorted(var)
for k in ks:
    if var[k] != set(range(1, len(var[k]) + 1)): print(f'⚠️ F{k:02d} 嘅 V 唔連續：{sorted(var[k])}')
if ks != list(range(1, len(ks) + 1)): print('⚠️ F 唔連續：', ks)
print('NK_VAR =', [len(var[k]) for k in ks])
if names: print('NK_CUT =', [names.get(k, '?') for k in ks])
print(f'{sum(len(v) for v in var.values())} 張 → {os.path.abspath(out)}')
