"""部電視個框（f0、f1）中間嗰 300 px 會不停重複（border-image round）。3D 打燈令左右兩端唔同光暗，重複嗰陣見到一截截。
   做法：每行（每列）將兩端嘅差拉成一條斜線減走，角位近邊 60 px 跟住漸變，咁接口就睇唔到。用法：python3 frameseam.py 資料夾"""
import sys
import numpy as np
from PIL import Image

A, B, F = 160, 460, 60


def fix(m, y0, y1):
    """m[y0:y1] 係一條橫邊（上或者下）"""
    s = m[y0:y1]
    l, r = s[:, A - 2:A + 3].mean(1), s[:, B - 3:B + 2].mean(1)
    d = (r - l)[:, None, :]
    t = np.linspace(0, 1, B - A)[None, :, None]
    s[:, A:B] -= d * (t - 0.5)
    k = np.linspace(0, 1, F)[None, :, None]
    s[:, A - F:A] += d * 0.5 * k
    s[:, B:B + F] -= d * 0.5 * k[:, ::-1]


for f in ('f0', 'f1'):
    p = f'{sys.argv[1]}/{f}.webp'
    m = np.asarray(Image.open(p).convert('RGBA')).astype(float).copy()
    n = m.shape[0]
    fix(m, 0, 100); fix(m, n - 100, n)
    m = m.transpose(1, 0, 2).copy()
    fix(m, 0, 100); fix(m, n - 100, n)
    m = m.transpose(1, 0, 2)
    Image.fromarray(np.clip(m, 0, 255).astype('uint8'), 'RGBA').save(p, 'WEBP', quality=88, method=6)
print('框嘅接口執好')
