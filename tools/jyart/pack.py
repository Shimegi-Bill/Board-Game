# 密弒派對：PNG → WebP。用法：python3 -I pack.py PNG資料夾 輸出資料夾（render.js 會自動行）
from PIL import Image, ImageEnhance
import os, sys
O,R=[os.path.join(os.path.abspath(q),'') for q in sys.argv[1:3]]; os.makedirs(R,exist_ok=True)
def go(k,w,h,q,rgb=True):
    p=O+k+'.png'
    if not os.path.exists(p): return
    im=Image.open(p); im=im.convert('RGB') if rgb else im
    if k=='home': im=ImageEnhance.Contrast(im).enhance(1.05); im=ImageEnhance.Color(im).enhance(1.06)
    im.resize((w,h),Image.LANCZOS).save(R+k+'.webp',quality=q,method=6)
for i in range(20): go(f'f{i}',200,256,84,False); go(f'p{i}',320,330,82)
go('home',960,540,82)
for k in 'DMKCXLW': go('u'+k,480,360,80)
print(len(os.listdir(R)), sum(os.path.getsize(R+f) for f in os.listdir(R)))
