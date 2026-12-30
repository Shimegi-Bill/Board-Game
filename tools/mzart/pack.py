# PNG → WebP：pack.py 輸入資料夾 輸出資料夾。全景 _a 成張；_t（燈管着）、_u／_d／_x（掣）淨係切同 _a 唔同嗰忽，位置寫入 geo.json
import sys, os, json
from PIL import Image, ImageChops, ImageDraw, ImageFilter
I, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True); t = 0; geo = {}
def save(m, n, q=82, **k):
    global t
    p = os.path.join(O, n + '.webp'); m.save(p, 'WEBP', quality=q, method=6, **k); t += os.path.getsize(p)
gp = os.path.join(O, 'geo.json')
if os.path.exists(gp): geo = json.load(open(gp))
for k in 'pl':
    a = os.path.join(I, k + '_a.png')
    if not os.path.exists(a): continue
    g = json.load(open(os.path.join(I, f'geo_{k}.json'))); sz = (g['w'], g['h']); A = Image.open(a).convert('RGB').resize(sz, Image.LANCZOS); save(A, k, 80); g['cut'] = {}
    bt = None
    for v in 'tudx':
        m = Image.open(os.path.join(I, f'{k}_{v}.png')).convert('RGB').resize(sz, Image.LANCZOS)
        b = ImageChops.difference(A, m).convert('L').point(lambda x: 255 if x > 3 else 0).getbbox(); b = (max(0, b[0] - 24), max(0, b[1] - 24), min(sz[0], b[2] + 24), min(sz[1], b[3] + 24))
        b = (b[0] // 4 * 4, b[1] // 4 * 4, min(sz[0], -(-b[2] // 4) * 4), min(sz[1], -(-b[3] // 4) * 4)); g['cut'][v] = [b[0], b[1], b[2] - b[0], b[3] - b[1]]; m = m.crop(b); al = Image.new('L', m.size, 0); f = 20; ImageDraw.Draw(al).rectangle([0 if b[0] == 0 else f, 0 if b[1] == 0 else f, m.width if b[2] == sz[0] else m.width - f, m.height if b[3] == sz[1] else m.height - f], fill=255); m = m.convert('RGBA'); m.putalpha(al.filter(ImageFilter.GaussianBlur(8))); save(m, k + '_' + v, 82)   # 邊位漸隱，疊上去唔見駁口
    geo[k] = g
if geo: json.dump(geo, open(gp, 'w'))
p = os.path.join(I, 'dig.png')
if os.path.exists(p):   # 黑底發光 → 透明：alpha ＝ 最光嗰個色
    m = Image.open(p).convert('RGB'); r, g, b = m.split(); a = ImageChops.lighter(ImageChops.lighter(r, g), b); px = m.load(); al = a.load(); o = Image.new('RGBA', m.size); q = o.load()
    for y in range(m.height):
        for x in range(m.width):
            v = al[x, y]
            if v > 2: c = px[x, y]; q[x, y] = tuple(min(255, round(i * 255 / v)) for i in c) + (v,)
    save(o, 'dig', 90, alpha_quality=92)
for f in sorted(os.listdir(I)):
    if f.startswith('home') and f.endswith('.png'): save(Image.open(os.path.join(I, f)).convert('RGB').resize((960, 540), Image.LANCZOS), 'home', 86)
    if f.startswith('tu') and f.endswith('.png'): save(Image.open(os.path.join(I, f)).convert('RGB').resize((720, 450), Image.LANCZOS), f[:-4], 84)
    if f == 'ruler.png': save(Image.open(os.path.join(I, f)).convert('RGBA').resize((1040, 176), Image.LANCZOS), 'ruler', 88)
print(sorted(os.listdir(O)), t)
