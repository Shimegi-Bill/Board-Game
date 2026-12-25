# PNG → WebP：pack.py 輸入資料夾 輸出資料夾
import sys, os
from PIL import Image
I, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True); t = 0
SZ = {'c': (220, 220), 'w': (320, 340), 'f': (620, 620), 'h': (960, 540), 'k': (720, 340)}
for f in sorted(os.listdir(I)):
    if not f.endswith('.png'): continue
    m = Image.open(os.path.join(I, f)); k = 'k' if f.startswith('cast') else f[0]
    if f[:2] == 'c_':   # 圖示：裁走空位，大細一樣
        b = m.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox(); m = m.crop(b); n = max(m.size); K = Image.new('RGBA', (int(n * 1.06),) * 2); K.paste(m, ((K.width - m.width) // 2, (K.height - m.height) // 2)); m = K
    if k in SZ and m.size != SZ[k]: m = m.resize(SZ[k], Image.LANCZOS)
    if k in 'sh': m = m.convert('RGB')
    q = os.path.join(O, f[:-4] + '.webp'); m.save(q, 'WEBP', quality={'s': 74, 'h': 86}.get(k, 88), method=6, alpha_quality=90); t += os.path.getsize(q)
print(len(os.listdir(O)), '張', t)
