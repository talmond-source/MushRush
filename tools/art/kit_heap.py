# Build a "heap of spent grow-kit bags with golden oysters" prop from existing MushRush art (grow_shelf bags + oyster_log clusters).
import sys
from PIL import Image, ImageFilter, ImageChops
import os
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','art','props')+'/'
shelf=Image.open(P+'grow_shelf.png').convert('RGBA')
def clean(b):
    px=b.load()
    for y in range(b.height):
        for x in range(b.width):
            r,g,bb,a=px[x,y]
            if a and bb>g+20 and r>g+10: px[x,y]=(0,0,0,0)
    return b
bagA=clean(shelf.crop((10,1,31,36)))
bagB=clean(shelf.crop((33,1,54,36)))
bagA=bagA.crop(bagA.getbbox()); bagB=bagB.crop(bagB.getbbox())
log=Image.open(P+'oyster_log.png').convert('RGBA')
# golden oyster pixels: warm yellow/orange
m=Image.new('L',log.size,0); lp=log.load(); mp=m.load()
for y in range(log.height):
    for x in range(log.width):
        r,g,b,a=lp[x,y]
        if a>200 and r>170 and g>110 and b<110 and r-b>90: mp[x,y]=255
m=m.filter(ImageFilter.MaxFilter(3))
gold=Image.new('RGBA',log.size,(0,0,0,0)); gold.paste(log,(0,0),m)
# split into clusters: 4-connected components of the (undilated) gold mask, then grow 1px for the outline
m0=Image.new('L',log.size,0); m0p=m0.load()
for y in range(log.height):
    for x in range(log.width):
        r,g,b,a=lp[x,y]
        if a>200 and r>170 and g>110 and b<110 and r-b>90: m0p[x,y]=255
seen=set(); clusters=[]
for y in range(log.height):
    for x in range(log.width):
        if m0p[x,y] and (x,y) not in seen:
            st=[(x,y)]; comp=[]; seen.add((x,y))
            while st:
                cx,cy=st.pop(); comp.append((cx,cy))
                for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
                    nx,ny=cx+dx,cy+dy
                    if 0<=nx<log.width and 0<=ny<log.height and m0p[nx,ny] and (nx,ny) not in seen: seen.add((nx,ny)); st.append((nx,ny))
            if len(comp)<25: continue
            cm=Image.new('L',log.size,0)
            for p in comp: cm.putpixel(p,255)
            cm=cm.filter(ImageFilter.MaxFilter(3))
            c=Image.new('RGBA',log.size,(0,0,0,0)); c.paste(log,(0,0),cm); clusters.append(c.crop(c.getbbox()))
print('clusters',[c.size for c in clusters], 'bag', bagA.size)
W,H=128,64; out=Image.new('RGBA',(W,H),(0,0,0,0))
def put(im,x,y): out.alpha_composite(im,(int(x),int(y)))
R=lambda im,ang: im.rotate(ang,expand=True,resample=Image.BICUBIC)
def bunch(i):
    cs=[clusters[(i+k)%len(clusters)] for k in range(3)]
    w=max(c.width for c in cs)+6; h=max(c.height for c in cs)+9
    bm=Image.new('RGBA',(w,h),(0,0,0,0))
    for k,(dx,dy) in enumerate(((0,8),(5,4),(2,0))):
        c=cs[k] if k!=1 else cs[k].transpose(Image.FLIP_LEFT_RIGHT); bm.alpha_composite(c,(dx,dy))
    return bm
# top bag (back)
put(R(bagB,14),52,0)
# middle row, upright and leaning
for x,y,ang,bg in ((16,12,12,bagA),(40,9,-6,bagB),(66,10,9,bagA),(90,13,-14,bagB)): put(R(bg,ang),x,y)
# bottom row, lying on their sides
for x,ang,bg in ((0,84,bagA),(30,-96,bagB),(62,99,bagA),(94,-82,bagB)):
    l=R(bg,ang); put(l,x,H-l.height-1)
# golden oysters bursting out of the bags
for i,(x,y) in enumerate(((56,2),(20,14),(80,12),(102,18),(40,30),(70,32),(8,38),(98,40),(30,46))):
    bmx=bunch(i); put(bmx,min(x,W-bmx.width),min(y,H-bmx.height))
out.save(sys.argv[1])
big=Image.new('RGBA',(W*5,H*5),(70,70,70,255)); big.alpha_composite(out.resize((W*5,H*5),Image.NEAREST)); big.save(sys.argv[2])
