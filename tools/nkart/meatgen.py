# 神經衰弱：程式畫寫實生牛肉（Bill 2026-12-03「寫實生肉」「全部牛」）
# 每款肉：幾層（肌肉、脂肪、筋、骨）→ 反照率、高度、濕度 → 打光（漫射＋濕潤反光）→ 放喺深色石板上 → 相片質感
import numpy as np, cv2, math, sys, os

W, H = 600, 840   # 卡 5:7
SS = 2            # 形狀超取樣

def rngf(seed): return np.random.default_rng(seed)

def vnoise(h, w, cells, rng, octaves=4, persist=0.55, lac=2.0):
    out = np.zeros((h, w), np.float32); amp = 1.0; tot = 0.0; c = cells
    for _ in range(octaves):
        cw = max(2, int(round(c))); ch = max(2, int(round(c * h / w)))
        g = rng.random((ch + 1, cw + 1)).astype(np.float32)
        out += amp * cv2.resize(g, (w, h), interpolation=cv2.INTER_CUBIC)
        tot += amp; amp *= persist; c *= lac
    out /= tot
    return (out - out.min()) / (out.max() - out.min() + 1e-6)

def warp(img, rng, cells=6, amt=18):
    h, w = img.shape[:2]
    dx = (vnoise(h, w, cells, rng, 3) - 0.5) * 2 * amt; dy = (vnoise(h, w, cells, rng, 3) - 0.5) * 2 * amt
    xx, yy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    return cv2.remap(img, xx + dx, yy + dy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)

def fibers(h, w, ang, rng, length=31, fine=1.0):
    n = rng.random((h, w)).astype(np.float32)
    k = np.zeros((length, length), np.float32); c = length // 2
    dx, dy = math.cos(ang), math.sin(ang)
    for t in np.linspace(-c, c, length * 2):
        x, y = int(round(c + dx * t)), int(round(c + dy * t))
        if 0 <= x < length and 0 <= y < length: k[y, x] = 1
    k /= k.sum()
    f = cv2.filter2D(n, -1, k)
    f = cv2.GaussianBlur(f, (0, 0), 0.6 * fine)
    return (f - f.mean()) / (f.std() + 1e-6)

def blob(cx, cy, rx, ry, rot=0.0, rough=0.08, seed=0, n=96, extra=None):
    """平滑嘅不規則橢圓（返 0–1 遮罩，邊有反鋸齒）"""
    r = rngf(seed); ph = r.random(8) * 6.28; am = [rough / (k ** 0.9) for k in range(2, 10)]
    pts = []
    for i in range(n):
        t = i / n * 2 * math.pi
        rr = 1 + sum(a * math.sin(k * t + p) for k, a, p in zip(range(2, 10), am, ph))
        if extra: rr *= extra(t)
        x, y = rx * rr * math.cos(t), ry * rr * math.sin(t)
        xr, yr = x * math.cos(rot) - y * math.sin(rot), x * math.sin(rot) + y * math.cos(rot)
        pts.append([(cx + xr) * SS, (cy + yr) * SS])
    return poly(pts)

def poly(pts_ss, smooth=1.2):
    m = np.zeros((H * SS, W * SS), np.uint8)
    cv2.fillPoly(m, [np.array(pts_ss, np.int32)], 255, cv2.LINE_AA)
    m = cv2.resize(m, (W, H), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    return cv2.GaussianBlur(m, (0, 0), smooth)

def polypts(pts, smooth=1.2): return poly([[x * SS, y * SS] for x, y in pts], smooth)

def worley(h, w, cell, rng, ang=0.0, stretch=2.2):
    """肌肉纖維束：一格格（沿纖維方向拉長），返 0–1（格邊大）"""
    big = int(max(h, w) * 1.5)
    pw, ph = int(big / stretch), big
    n = int(pw * ph / (cell * cell))
    img = np.full((ph, pw), 255, np.uint8)
    xs = rng.integers(0, pw, n); ys = rng.integers(0, ph, n); img[ys, xs] = 0
    d = cv2.distanceTransform(img, cv2.DIST_L2, 3).astype(np.float32)
    d = cv2.resize(d, (big, big), interpolation=cv2.INTER_LINEAR)
    M = cv2.getRotationMatrix2D((big / 2, big / 2), math.degrees(ang), 1.0)
    d = cv2.warpAffine(d, M, (big, big), borderMode=cv2.BORDER_REFLECT)
    y0, x0 = (big - h) // 2, (big - w) // 2
    d = d[y0:y0 + h, x0:x0 + w]
    return (d - d.min()) / (d.max() - d.min() + 1e-6)

def smoothstep(x, a, b):
    t = np.clip((x - a) / (b - a + 1e-6), 0, 1); return t * t * (3 - 2 * t)

def band(mask, inner):
    return np.clip(mask - inner, 0, 1)

def erode(mask, px):
    k = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * px + 1, 2 * px + 1))
    return cv2.GaussianBlur(cv2.erode(mask, k), (0, 0), 1.0)

def dist_in(mask):
    d = cv2.distanceTransform((mask > 0.5).astype(np.uint8), cv2.DIST_L2, 5).astype(np.float32)
    return d

class Scene:
    def __init__(self, seed):
        self.r = rngf(seed)
        self.A = np.zeros((H, W, 3), np.float32)      # 反照率（RGB 0–1）
        self.Ht = np.zeros((H, W), np.float32)        # 高度
        self.Wet = np.zeros((H, W), np.float32)       # 濕度（反光）
        self.M = np.zeros((H, W), np.float32)         # 物件遮罩
    def put(self, m, rgb, hgt, wet):
        m3 = m[..., None]
        self.A = self.A * (1 - m3) + rgb * m3
        hgt = np.maximum(hgt, self.Ht * 0.98 + hgt * 0.15)   # 疊喺其他層上面：高度接得上，唔會有坑
        self.Ht = self.Ht * (1 - m) + hgt * m
        self.Wet = self.Wet * (1 - m) + wet * m
        self.M = np.maximum(self.M, m)
    def meat(self, m, ang=0.3, marb=0.35, marb_cells=7, fleck=0.25, base=(0.50, 0.07, 0.09), dark=0.3, dome=9, coarse=1.0, fat_tint=(0.95, 0.89, 0.83), seam_lines=0, oxid=0.3, vein_dir=None):
        """肌肉：深淺不一嘅紅、幼纖維、霜降（幼脈＋細點，密度由 marb 控制）"""
        r = self.r; h, w = H, W
        d = dist_in(m)
        lf = vnoise(h, w, 2.5, r, 3); mf = vnoise(h, w, 10, r, 3); hf = vnoise(h, w, 45, r, 2)
        fb = fibers(h, w, ang, r, length=int(17 * coarse) | 1, fine=coarse)
        b = np.array(base, np.float32)[None, None, :]
        col = b * (0.78 + 0.44 * lf[..., None]) * (0.93 + 0.14 * mf[..., None]) * (1 + 0.035 * fb[..., None]) * (0.97 + 0.06 * hf[..., None])
        deep = np.array([0.30, 0.04, 0.07], np.float32); bright = np.array([0.70, 0.14, 0.15], np.float32)
        t = vnoise(h, w, 4, r, 3)[..., None]
        col = col * (1 - dark * (1 - t)) + deep * dark * (1 - t) * 0.9
        col = col * (1 - 0.18 * t) + bright * 0.18 * t
        d_o = dist_in(np.maximum(self.M, m))            # 氧化色淨係喺成件嘢最外圈
        rim = np.clip(1 - d_o / 9, 0, 1) ** 1.6
        brown = np.array([0.36, 0.11, 0.09], np.float32)
        col = col * (1 - oxid * rim[..., None]) + brown * oxid * rim[..., None]
        # 肌肉束格紋（代替斜線）
        wl = worley(h, w, 7 * coarse + 3, r, ang, 2.4)
        col = col * (1 - 0.13 * smoothstep(wl, 0.35, 1.0)[..., None])
        # 霜降：軟身羽毛狀——寬嘅脈（邊朦）＋ 脈附近一撮撮細點
        dens = 0.5 + 1.0 * vnoise(h, w, 2.2, r, 2)
        n1 = warp(vnoise(h, w, marb_cells * 1.6, r, 5, 0.5), r, 4, 24)
        ridge = 1 - np.abs(2 * n1 - 1)
        wv = 0.03 + 0.11 * marb
        veins = smoothstep(ridge, 1 - wv * dens * 1.6, 1 - wv * dens * 0.35)
        veins = veins * smoothstep(vnoise(h, w, marb_cells * 2.6, r, 2), 0.28, 0.62)   # 斷開：一段段、粗幼唔同，唔似裂紋
        veins = cv2.GaussianBlur(veins, (0, 0), 1.9)
        haze = smoothstep(1 - np.abs(2 * warp(vnoise(h, w, marb_cells * 0.8, r, 3), r, 3, 30) - 1), 1 - 0.25 * marb, 1.0) * 0.35 * marb
        near = cv2.GaussianBlur(veins, (0, 0), 7) * 3
        fn = vnoise(h, w, 90, r, 2)
        flecks = smoothstep(fn, 1 - 0.10 * fleck - 0.06 * np.clip(near, 0, 1) * marb, 1.0) * 1.4
        texture = 0.55 + 0.7 * vnoise(h, w, 60, r, 2)
        fat = np.clip(veins * texture + flecks + haze, 0, 1) * m * np.clip(d_o / 3, 0, 1)
        fat = cv2.GaussianBlur(fat, (0, 0), 0.6)
        for _ in range(seam_lines):   # 肌肉之間嘅脂肪縫
            x0, y0 = r.uniform(0.3, 0.7) * w, r.uniform(0.3, 0.7) * h; a2 = r.uniform(0, 3.14); L = r.uniform(90, 200)
            pts = [(x0 + math.cos(a2) * L * tt + r.normal(0, 7), y0 + math.sin(a2) * L * tt + r.normal(0, 7)) for tt in np.linspace(-1, 1, 14)]
            sm = np.zeros((h, w), np.float32)
            cv2.polylines(sm, [np.array(pts, np.int32)], False, 1.0, int(r.uniform(2, 5)), cv2.LINE_AA)
            fat = np.maximum(fat, cv2.GaussianBlur(sm, (0, 0), 1.2) * m)
        ft = np.array(fat_tint, np.float32)[None, None, :] * (0.9 + 0.1 * mf[..., None])
        pinkfat = ft * 0.75 + col * 0.25        # 薄脂肪透少少肉色
        fa = fat[..., None]
        rgb = col * (1 - fa) + (pinkfat * (1 - fa) + ft * fa) * fa
        flat = np.clip(d_o / 16, 0, 1) ** 0.6
        hgt = flat * dome + (lf - 0.5) * 3 + fb * 0.12 * coarse + fat * 0.6 + (hf - 0.5) * 0.6
        wet = 0.45 + 0.55 * vnoise(h, w, 7, r, 3)
        self.put(m, rgb, hgt, wet)
        return fat
    def fat(self, m, dome=5, tint=(0.95, 0.90, 0.82), yellow=0.2, ang=0.0):
        """脂肪：奶白帶黃、有幼紋、半透明（邊位透粉紅）"""
        r = self.r; d = dist_in(m)
        n = vnoise(H, W, 10, r, 3); n2 = vnoise(H, W, 50, r, 2); c = np.array(tint, np.float32)
        st = fibers(H, W, ang, r, length=21, fine=1.4)
        y = np.array([0.92, 0.80, 0.56], np.float32)
        rgb = c[None, None, :] * (0.86 + 0.1 * n[..., None] + 0.04 * n2[..., None]) * (1 + 0.012 * st[..., None])
        rgb = rgb * (1 - yellow * n[..., None]) + y * yellow * n[..., None]
        pink = np.array([0.80, 0.52, 0.50], np.float32); edge = (np.clip(1 - d / 8, 0, 1) ** 1.3)[..., None]
        rgb = rgb * (1 - 0.5 * edge) + pink * 0.5 * edge
        flat = np.clip(d / 14, 0, 1) ** 0.5
        hgt = flat * dome + (n - 0.5) * 1.2 + (n2 - 0.5) * 0.4
        self.put(m, rgb, hgt, 0.55)
    def sinew(self, m, alpha=0.75):
        rgb = np.array([0.86, 0.86, 0.90], np.float32)[None, None, :] * np.ones((H, W, 1), np.float32)
        a = m * alpha
        self.A = self.A * (1 - a[..., None]) + rgb * a[..., None]
        self.Ht += m * 0.8; self.Wet = np.maximum(self.Wet, m * 0.95)
    def bone(self, m, marrow=None, dome=10):
        """骨：灰白、有細孔同血絲、凸起；邊位深少少"""
        r = self.r; d = dist_in(m); dn = np.clip(d / max(1, d.max()), 0, 1)
        n = vnoise(H, W, 22, r, 3); por = smoothstep(vnoise(H, W, 55, r, 1), 0.7, 0.9)
        blood = smoothstep(vnoise(H, W, 8, r, 3), 0.6, 0.9)
        rgb = np.array([0.84, 0.80, 0.74], np.float32)[None, None, :] * (0.86 + 0.14 * n[..., None])
        rgb = rgb * (1 - 0.35 * por[..., None]) + np.array([0.55, 0.30, 0.25], np.float32) * 0.35 * por[..., None]
        rgb = rgb * (1 - 0.35 * blood[..., None]) + np.array([0.62, 0.22, 0.20], np.float32) * 0.35 * blood[..., None]
        edge = np.clip(1 - d / 5, 0, 1)[..., None]
        rgb = rgb * (1 - 0.35 * edge) + np.array([0.45, 0.35, 0.30], np.float32) * 0.35 * edge
        m3 = m[..., None]
        self.A = self.A * (1 - m3) + rgb * m3
        self.Ht = self.Ht + m * (np.sqrt(dn) * dome + n)
        self.Wet = self.Wet * (1 - m) + 0.25 * m
        self.M = np.maximum(self.M, m)
        if marrow is not None:
            mr = np.array([0.62, 0.30, 0.25], np.float32)[None, None, :] * (0.8 + 0.3 * vnoise(H, W, 30, r, 2)[..., None])
            self.put(marrow, mr, np.full((H, W), dome * 0.6, np.float32), 0.8)

def board(rng):
    """深色石板背景"""
    n1 = vnoise(H, W, 4, rng, 4); n2 = vnoise(H, W, 60, rng, 2)
    base = np.array([0.16, 0.16, 0.17], np.float32)
    bg = base[None, None, :] * (0.85 + 0.3 * n1[..., None]) * (0.94 + 0.12 * n2[..., None])
    return bg

def light(sc, bg, lx=-0.45, ly=-0.65, lz=1.0):
    Hs = cv2.GaussianBlur(sc.Ht, (0, 0), 1.2)
    gx = cv2.Sobel(Hs, cv2.CV_32F, 1, 0, ksize=3) / 10; gy = cv2.Sobel(Hs, cv2.CV_32F, 0, 1, ksize=3) / 10
    nz = np.ones_like(gx); nn = np.sqrt(gx * gx + gy * gy + nz)
    nx, ny, nz = -gx / nn, -gy / nn, nz / nn
    L = np.array([lx, ly, lz], np.float32); L /= np.linalg.norm(L)
    dif = np.clip(nx * L[0] + ny * L[1] + nz * L[2], 0, 1)
    Hv = L + np.array([0, 0, 1], np.float32); Hv /= np.linalg.norm(Hv)
    sp = np.clip(nx * Hv[0] + ny * Hv[1] + nz * Hv[2], 0, 1)
    spark = np.clip((vnoise(H, W, 120, sc.r, 1) - 0.7) / 0.3, 0, 1)
    spec = (sp ** 90) * 0.9 * (0.4 + 1.3 * spark) + (sp ** 30) * 0.22 + (sp ** 6) * 0.05
    wetn = sc.Wet * (0.55 + 0.45 * vnoise(H, W, 16, sc.r, 2))
    shade = 0.45 + 0.6 * dif
    col = sc.A * shade[..., None] + (spec * wetn)[..., None] * np.array([1.0, 0.97, 0.95], np.float32)
    # 陰影（物件下面）
    sh = cv2.GaussianBlur(sc.M, (0, 0), 14); sh = np.roll(np.roll(sh, 12, 0), 8, 1)
    bgs = bg * (1 - 0.55 * sh[..., None])
    ao = cv2.GaussianBlur(sc.M, (0, 0), 3); bgs *= (1 - 0.35 * np.clip(ao - sc.M, 0, 1)[..., None] * 3)
    m = sc.M[..., None]
    return bgs * (1 - m) + col * m

def finish(img, rng):
    h, w = img.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    vg = ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2 * 0.7)
    img = img * (1 - np.clip(vg * 0.9, 0, 0.35))[..., None]
    img = np.clip(img, 0, 1) ** 0.95
    img = img + (rng.normal(0, 0.012, (h, w, 1))).astype(np.float32)
    img = cv2.GaussianBlur(img, (0, 0), 0.45)
    out = (np.clip(img, 0, 1) * 255).astype(np.uint8)
    return cv2.cvtColor(out, cv2.COLOR_RGB2BGR)

# ---------------- 15 個牛部位 ----------------
CX, CY = W / 2, H / 2

def c_ribeye(sc):   # 肉眼扒：主肉眼＋外圍肉蓋（月牙脂肪縫分開）、一粒脂肪眼，霜降多
    r = sc.r
    out = blob(CX, CY, 225, 250, 0.2, 0.07, 11)
    sc.fat(out, 5)
    meat = erode(out, 11)
    sc.meat(meat, ang=0.9, marb=0.55, marb_cells=6, fleck=0.7)
    inner = blob(CX - 25, CY + 35, 150, 172, 0.25, 0.08, 12)
    crescent = band(cv2.GaussianBlur(inner, (0, 0), 6) > 0.35, inner * 0) if False else None
    ring = np.clip(blob(CX - 25, CY + 35, 160, 182, 0.25, 0.08, 12) - inner, 0, 1)
    yy, xx = np.mgrid[0:H, 0:W]
    keep = (np.arctan2(yy - (CY + 35), xx - (CX - 25)) < 0.9).astype(np.float32)   # 只係上半圈
    thick = 0.4 + 0.9 * vnoise(H, W, 3, r, 2)
    sc.fat(cv2.GaussianBlur(ring * keep * meat * (thick > 0.55), (0, 0), 2.0), 3)
    eye = blob(CX + 25, CY - 30, 30, 22, 0.5, 0.2, 13)
    sc.fat(eye * meat, 3)

def c_sirloin(sc):  # 西冷：長方帶圓角，一邊厚脂肪帶
    out = blob(CX, CY + 10, 240, 175, -0.15, 0.04, 21, extra=lambda t: 1 / max(abs(math.cos(t)) ** 3 + abs(math.sin(t)) ** 3, 1e-3) ** (1 / 3) * 0.92)
    sc.fat(out, 9, yellow=0.25)
    inner = blob(CX + 8, CY + 38, 226, 140, -0.15, 0.04, 21, extra=lambda t: 1 / max(abs(math.cos(t)) ** 3 + abs(math.sin(t)) ** 3, 1e-3) ** (1 / 3) * 0.92) * out
    sc.meat(erode(inner, 2), ang=-0.15, marb=0.38, marb_cells=7, fleck=0.3)

def c_fillet(sc):   # 牛柳：厚圓柱，好瘦、幼紋，邊有少少銀筋
    out = blob(CX, CY, 200, 215, 0.0, 0.05, 31)
    sc.meat(out, ang=0.4, marb=0.05, marb_cells=9, fleck=0.04, base=(0.48, 0.06, 0.09), dome=14, coarse=0.6)
    d = dist_in(out); ring = ((d > 4) & (d < 14)).astype(np.float32) * (vnoise(H, W, 4, sc.r, 3) > 0.62)
    sc.sinew(cv2.GaussianBlur(ring, (0, 0), 1.2), 0.55)

def c_tbone(sc):    # T 骨：中間 T 字骨，一邊大塊西冷，一邊細塊牛柳，外邊脂肪
    out = blob(CX, CY, 245, 300, 0.0, 0.04, 41)
    sc.fat(out, 8, yellow=0.2)
    left = blob(CX - 95, CY - 10, 120, 250, 0.05, 0.05, 42) * erode(out, 10)
    right = blob(CX + 120, CY + 60, 95, 150, -0.1, 0.06, 43) * erode(out, 10)
    sc.meat(left, ang=1.5, marb=0.35, marb_cells=7, fleck=0.3)
    sc.meat(right, ang=0.3, marb=0.06, marb_cells=9, fleck=0.04, base=(0.48, 0.06, 0.09), coarse=0.6)
    stem = polypts([(CX + 5, CY - 250), (CX + 30, CY - 250), (CX + 40, CY + 270), (CX + 12, CY + 272)], 1.0)
    top = polypts([(CX + 15, CY - 130), (CX + 230, CY - 120), (CX + 232, CY - 95), (CX + 18, CY - 98)], 1.0)
    sc.bone(np.clip(stem + top, 0, 1) * out)

def c_shortrib(sc):   # 牛小排（連骨，橫切）：長條，一層層脂肪，三粒骨喺入面
    r = sc.r
    out = blob(CX, CY, 165, 330, 0.06, 0.05, 51)
    sc.fat(out, 5)
    sc.meat(erode(out, 7), ang=0.08, marb=0.5, marb_cells=6, fleck=0.5, seam_lines=0)
    for k in range(5):   # 橫向脂肪層
        y = CY - 250 + k * 120 + r.normal(0, 10)
        pts = [(CX - 170 + t * 340, y + 10 * math.sin(t * 6 + k) + r.normal(0, 3)) for t in np.linspace(0, 1, 20)]
        sm = np.zeros((H, W), np.float32); cv2.polylines(sm, [np.array(pts, np.int32)], False, 1.0, int(r.uniform(6, 12)), cv2.LINE_AA)
        sc.fat(cv2.GaussianBlur(sm, (0, 0), 2.5) * erode(out, 8), 3)
    for k in range(3):
        x, y = CX - 55 + r.normal(0, 6), CY - 190 + k * 190
        bm = blob(x, y, 46, 36, 0.3, 0.12, 52 + k)
        sc.bone(bm, marrow=blob(x, y, 22, 15, 0.3, 0.2, 60 + k) * bm)

def c_ribfinger(sc):  # 牛肋條：三條長條並排，沿住長邊有脂肪
    for k in range(3):
        x = CX - 150 + k * 150
        out = blob(x, CY + (k - 1) * 20, 62, 300, 0.05 * (k - 1), 0.06, 70 + k)
        sc.fat(out, 5)
        inner = blob(x + 8, CY + (k - 1) * 20, 44, 285, 0.05 * (k - 1), 0.07, 70 + k) * out
        sc.meat(inner, ang=1.57, marb=0.45, marb_cells=5, fleck=0.4, coarse=1.3)

def c_shabu(sc):     # 肥牛片：幾片薄片疊埋，霜降好多、粉紅啲
    r = sc.r
    for k in range(5):
        cy = CY - 250 + k * 118
        pts = []
        for t in np.linspace(0, 1, 30):
            pts.append((CX - 235 + t * 470 + r.normal(0, 1.5), cy - 70 + 9 * math.sin(t * 9 + k) + r.normal(0, 1.5)))
        for t in np.linspace(1, 0, 30):
            pts.append((CX - 235 + t * 470 + r.normal(0, 1.5), cy + 75 + 11 * math.sin(t * 7 + k * 2) + r.normal(0, 1.5)))
        m = polypts(pts, 1.5)
        sc.meat(m, ang=0.0, marb=0.95, marb_cells=8, fleck=1.0, base=(0.64, 0.17, 0.19), dome=3, coarse=0.6, oxid=0.1)
        edge = np.clip(1 - dist_in(m) / 10, 0, 1) * m   # 薄片邊：淺色少少
        sc.A = sc.A * (1 - 0.25 * edge[..., None]) + np.array([0.85, 0.55, 0.55], np.float32) * 0.25 * edge[..., None]

def c_brisket(sc):   # 牛腩：幾舊方舊，一層層厚脂肪
    r = sc.r
    pos = [(CX - 135, CY - 185), (CX + 135, CY - 160), (CX - 125, CY + 160), (CX + 140, CY + 185)]
    for k, (x, y) in enumerate(pos):
        out = blob(x, y, 125, 140, r.uniform(-0.3, 0.3), 0.1, 80 + k, extra=lambda t: 1 / max(abs(math.cos(t)) ** 4 + abs(math.sin(t)) ** 4, 1e-3) ** 0.25 * 0.9)
        sc.meat(out, ang=r.uniform(0, 3), marb=0.3, marb_cells=5, fleck=0.3, coarse=1.4, dome=11)
        for j in range(2):
            yy = y - 60 + j * 75 + r.normal(0, 10)
            pts = [(x - 140 + t * 280, yy + 14 * math.sin(t * 4 + j + k)) for t in np.linspace(0, 1, 16)]
            sm = np.zeros((H, W), np.float32); cv2.polylines(sm, [np.array(pts, np.int32)], False, 1.0, int(r.uniform(14, 24)), cv2.LINE_AA)
            sc.fat(cv2.GaussianBlur(sm, (0, 0), 3) * erode(out, 3), 3)

def c_shank(sc):     # 牛脹（橫切）：圓，分幾大塊肌肉，中間一條條半透明白筋
    r = sc.r
    out = blob(CX, CY, 220, 235, 0.3, 0.07, 91)
    sc.meat(out, ang=0.0, marb=0.05, marb_cells=8, fleck=0.05, base=(0.46, 0.06, 0.08), coarse=1.2, dome=12)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    pts = [(CX + r.normal(0, 120), CY + r.normal(0, 130)) for _ in range(8)]
    ds = np.sort(np.stack([np.hypot(xx - px, yy - py) for px, py in pts]), axis=0)
    gap = ds[1] - ds[0]
    gap = warp(gap / gap.max(), r, 5, 10) * gap.max()
    wid = 5 + 7 * vnoise(H, W, 5, r, 2)
    web = np.clip(1 - gap / wid, 0, 1) * erode(out, 14)
    web = cv2.GaussianBlur(web, (0, 0), 2.2)
    sc.sinew(web, 0.6)
    # 筋入面少少藍灰半透明
    sc.A = sc.A * (1 - 0.15 * web[..., None]) + np.array([0.70, 0.72, 0.82], np.float32) * 0.15 * web[..., None]

def c_tongue(sc):    # 牛舌片：三片圓片，粉灰色、細點紋，邊有一圈皮
    r = sc.r
    for k, (x, y) in enumerate([(CX - 90, CY - 190), (CX + 100, CY - 10), (CX - 70, CY + 200)]):
        out = blob(x, y, 135, 120, r.uniform(0, 3), 0.06, 100 + k)
        sc.meat(out, ang=0.0, marb=0.15, marb_cells=14, fleck=0.9, base=(0.66, 0.36, 0.36), dark=0.1, dome=7, coarse=0.5, fat_tint=(0.92, 0.82, 0.80), oxid=0.0)
        d = dist_in(out); skin = np.clip(1 - d / 7, 0, 1) * out
        sc.A = sc.A * (1 - 0.6 * skin[..., None]) + np.array([0.55, 0.42, 0.42], np.float32) * 0.6 * skin[..., None]

def c_cheek(sc):     # 牛面頰：深紅不規則一舊，有幼銀筋
    r = sc.r
    out = blob(CX, CY, 220, 260, 0.6, 0.16, 111)
    sc.meat(out, ang=0.9, marb=0.12, marb_cells=5, fleck=0.1, base=(0.40, 0.05, 0.07), dark=0.4, coarse=1.6, dome=14)
    n = warp(vnoise(H, W, 3, r, 3), r, 4, 25)
    mem = np.clip(1 - np.abs(n - 0.5) / 0.012, 0, 1) * erode(out, 16)
    sc.sinew(cv2.GaussianBlur(mem, (0, 0), 1.6), 0.55)

def c_skirt(sc):     # 牛橫膈膜：闊長條斜放，粗橫紋
    ax, ay = CX - 170, CY - 300; bx, by = CX + 170, CY + 300
    L = math.hypot(bx - ax, by - ay); ux, uy = (bx - ax) / L, (by - ay) / L; px, py = -uy, ux
    top, bot = [], []
    for t in np.linspace(0, 1, 40):
        cx, cy = ax + (bx - ax) * t, ay + (by - ay) * t
        wd = 95 * (0.75 + 0.25 * math.sin(t * 3.1)) + 8 * math.sin(t * 17)
        top.append((cx + px * wd, cy + py * wd)); bot.append((cx - px * (wd * 0.9), cy - py * (wd * 0.9)))
    m = polypts(top + bot[::-1], 1.5)
    sc.meat(m, ang=math.atan2(px, py), marb=0.25, marb_cells=6, fleck=0.2, base=(0.48, 0.07, 0.09), coarse=2.4, dome=8)

def c_oxtail(sc):    # 牛尾：圓片，中間脊骨同骨髓，外圈脂肪
    out = blob(CX, CY, 220, 215, 0.0, 0.05, 121)
    sc.fat(out, 5)
    inner = erode(out, 18)
    sc.meat(inner, ang=0.0, marb=0.35, marb_cells=7, fleck=0.3, coarse=1.2)
    bone = blob(CX, CY, 78, 70, 0.0, 0.1, 122, extra=lambda t: 1 + 0.35 * max(0, math.cos(2 * t)) ** 4)
    sc.bone(bone, marrow=blob(CX, CY, 34, 30, 0.0, 0.15, 123))

def c_flatiron(sc):  # 牛肩胛扒：長方，中間一條筋
    out = blob(CX, CY, 175, 300, 0.12, 0.05, 131, extra=lambda t: 1 / max(abs(math.cos(t)) ** 4 + abs(math.sin(t)) ** 4, 1e-3) ** 0.25 * 0.92)
    sc.meat(out, ang=1.45, marb=0.4, marb_cells=7, fleck=0.35, coarse=1.0)
    line = np.zeros((H, W), np.float32)
    pts = [(CX + 8 * math.sin(t * 5) + (t - 0.5) * 60, CY - 270 + t * 540) for t in np.linspace(0, 1, 30)]
    cv2.polylines(line, [np.array(pts, np.int32)], False, 1.0, 14, cv2.LINE_AA)
    sc.sinew(cv2.GaussianBlur(line, (0, 0), 2.5) * erode(out, 6), 0.7)

def c_rump(sc):      # 牛臀扒：大塊瘦肉，頂有薄脂肪，紋粗
    out = blob(CX, CY + 10, 235, 280, -0.08, 0.06, 141)
    sc.fat(out, 4, yellow=0.25)
    inner = blob(CX + 4, CY + 30, 228, 262, -0.08, 0.06, 141) * out
    sc.meat(inner, ang=0.6, marb=0.12, marb_cells=6, fleck=0.12, base=(0.50, 0.07, 0.09), coarse=1.5)

CUTS = [('肉眼', c_ribeye), ('西冷', c_sirloin), ('牛柳', c_fillet), ('T骨', c_tbone), ('牛小排', c_shortrib), ('牛肋條', c_ribfinger), ('肥牛片', c_shabu), ('牛腩', c_brisket),
        ('牛脹', c_shank), ('牛舌', c_tongue), ('牛面頰', c_cheek), ('牛橫膈膜', c_skirt), ('牛尾', c_oxtail), ('牛肩胛扒', c_flatiron), ('牛臀扒', c_rump)]

def render(i, fn, seed):
    rng = rngf(seed * 7 + 3); sc = Scene(seed)
    fn(sc)
    img = light(sc, board(rng))
    return finish(img, rng)

def webp(src, dst):
    """PNG（600×840）縮做 400×560 WebP，抄做 nk/m00.webp…"""
    os.makedirs(dst, exist_ok=True)
    for i in range(len(CUTS)):
        im = cv2.resize(cv2.imread(os.path.join(src, f'm{i:02d}.png')), (400, 560), interpolation=cv2.INTER_AREA)
        cv2.imwrite(os.path.join(dst, f'm{i:02d}.webp'), im, [cv2.IMWRITE_WEBP_QUALITY, 82])

if __name__ == '__main__':
    if sys.argv[1] == 'webp':   # python3 meatgen.py webp raw ../../nk
        webp(sys.argv[2], sys.argv[3]); sys.exit()
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    idx = [int(x) for x in sys.argv[2:]] or list(range(len(CUTS)))
    for i in idx:
        nm, fn = CUTS[i]
        cv2.imwrite(os.path.join(out, f'm{i:02d}.png'), render(i, fn, 100 + i))
        print(i, nm)
