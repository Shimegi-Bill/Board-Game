# 激浪狂飆：PNG → WebP。用法：python3 -I pack.py PNG資料夾 輸出資料夾（render.js 會自動行）
from PIL import Image, ImageEnhance, ImageChops
import os, sys
O,R=[os.path.join(os.path.abspath(q),'') for q in sys.argv[1:3]]; os.makedirs(R,exist_ok=True)
def fit(im,w,h,pad,bottom=False):
    a=im.getchannel('A').point(lambda v:255 if v>90 else 0); x0,y0,x1,y1=a.getbbox(); s=im.getchannel('A').point(lambda v:255 if v>30 else 0).getbbox(); return (x0,y0,x1,s[3])
bb=[fit(Image.open(O+f'b{i}1.png'),0,0,0) for i in range(6)]; sc=max(max((x1-x0)/404,(y1-y0)/222) for x0,y0,x1,y1 in bb)
for i,(x0,y0,x1,y1) in enumerate(bb):
    k=max((x1-x0)/404,(y1-y0)/222)*0.55+sc*0.45; w,h=420*k,236*k; cx,cy=(x0+x1)/2,(y0+y1)/2
    for c in range(10): Image.open(O+f'b{i}{c}.png').crop((round(cx-w/2),round(cy-h/2),round(cx+w/2),round(cy+h/2))).resize((360,202),Image.LANCZOS).save(R+f'b{i}{c}.webp',quality=82,method=6)
for i in range(6):
    r=Image.open(O+f'r{i}.png'); x0,y0,x1,y1=fit(r,0,0,0); s=max(x1-x0,y1-y0)*1.04; cx,cy=(x0+x1)/2,(y0+y1)/2; r.crop((round(cx-s/2),round(cy-s/2),round(cx+s/2),round(cy+s/2))).resize((150,150),Image.LANCZOS).save(R+f'r{i}.webp',quality=86,method=6)
    Image.open(O+f't{i}.png').resize((120,228),Image.LANCZOS).save(R+f't{i}.webp',quality=84,method=6)
for i in range(4):
    c=Image.open(O+f'c{i}.png').convert('RGB'); h=330; c=c.resize((round(c.width*h/c.height),h),Image.LANCZOS); c.save(R+f'c{i}.webp',quality=80,method=6)
h=Image.open(O+'home.png').convert('RGB'); h=ImageEnhance.Contrast(h).enhance(1.05); h=ImageEnhance.Color(h).enhance(1.06); h.resize((960,540),Image.LANCZOS).save(R+'home.webp',quality=82,method=6)
for i,k in enumerate('GSRDOBXF'):
    p=O+f'u{k}.png'
    if os.path.exists(p): Image.open(p).convert('RGB').resize((480,360),Image.LANCZOS).save(R+f'u{k}.webp',quality=80,method=6)
print(len(os.listdir(R)), sum(os.path.getsize(R+f) for f in os.listdir(R)))
