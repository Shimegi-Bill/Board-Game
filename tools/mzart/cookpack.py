# 煮嘢食 PNG → WebP：cookpack.py 輸入資料夾 輸出資料夾（做完就刪走嗰張 PNG）
import sys, os
from PIL import Image
I, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True); L = []
SZ = {'t': (900, 372), 'c': (900, 750), 'm': (480, 360), 'tu': (720, 450)}; Q = {'b': 80, 't': 84, 'c': 72, 'r': 76, 'm': 80, 'tu': 82, 'cook': 84}
for f in sorted(os.listdir(I)):
    if not f.endswith('.png'): continue
    n = f[:-4]; k = 'cook' if n == 'cook' else 'tu' if n[:2] == 'tu' else n[0]; m = Image.open(os.path.join(I, f)); m = m.convert('RGBA' if k == 't' else 'RGB')
    if k in SZ and m.size != SZ[k]: m = m.resize(SZ[k], Image.LANCZOS)
    p = os.path.join(O, n + '.webp'); m.save(p, 'WEBP', quality=Q[k], method=6); L.append(f'{n} {os.path.getsize(p) // 1024}KB'); m.close(); os.remove(os.path.join(I, f))
if L: print('、'.join(L))
