# 조리 후 고명 그림을 만드는 도구 (게임 코드 아님). 사용: python cook.py  ->  cooked/*.png
# 지단·김·대파는 완성 떡국 그림(cut/finished.png)에서, 나머지는 재료 그림(toned/)에서 한두 점만 떼어 낸다
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
D=os.path.dirname(os.path.abspath(__file__))+'/'; O=D+'cooked/'; os.makedirs(O,exist_ok=True)
f=Image.open(D+'cut/finished.png').convert('RGBA'); a=np.asarray(f).astype(int); hh,ss,vv=np.moveaxis(np.asarray(f.convert('RGB').convert('HSV')).astype(int),-1,0); Y,X=np.mgrid[:a.shape[0],:a.shape[1]]
box=lambda x0,y0,x1,y1:(X>=x0)&(X<x1)&(Y>=y0)&(Y<y1)
def parts(m):
    """붙어 있는 칸끼리 묶은 덩어리 목록"""
    m=m.copy(); out=[]
    for y,x in zip(*np.nonzero(m)):
        if not m[y,x]: continue
        m[y,x]=False; q=[(y,x)]
        for cy,cx in q:
            for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                if 0<=ny<m.shape[0] and 0<=nx<m.shape[1] and m[ny,nx]: m[ny,nx]=False; q.append((ny,nx))
        out.append(q)
    return out
def clean(m,hole=700,small=900):
    """작은 구멍은 메우고 작은 조각은 버린다"""
    ys,xs=np.nonzero(m); y0,y1,x0,x1=ys.min()-6,ys.max()+7,xs.min()-6,xs.max()+7
    c=np.asarray(Image.fromarray((m[y0:y1,x0:x1]*255).astype('uint8')).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)))>0; c=c.copy()
    for q in parts(~c):
        if len(q)<hole:
            for y,x in q: c[y,x]=True
    for q in parts(c):
        if len(q)<small:
            for y,x in q: c[y,x]=False
    o=np.zeros_like(m); o[y0:y1,x0:x1]=c; return o
def save(n,im,al):
    al=Image.fromarray((np.clip(al,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(.8)); t=im.copy(); t.putalpha(al); t.crop(al.getbbox()).save(O+n+'.png')
egg=clean(box(555,215,925,460)&(hh>28)&(hh<46)&(ss>150)); save('egg',f,egg*np.clip((X+ (460-Y)*1.1-815)/60,0,1))     # 김에 가려 울퉁불퉁한 왼쪽 아래는 국물에 잠긴 듯 흐리게
save('seaweed',f,clean(box(438,280,716,456)&(vv<95),320,1500))
green=(hh>44)&(hh<100)&(ss>60)
for i,(x,y,rx,ry,r) in enumerate([(533,536,51,44,30),(637,531,53,32,-5),(591,598,52,36,-12),(487,583,51,42,5)]):
    c,v=np.cos(np.radians(r)),np.sin(np.radians(r)); e=(((X-x)*c+(Y-y)*v)/rx)**2+((-(X-x)*v+(Y-y)*c)/ry)**2<1; save(f'onion{i}',f,clean(e&green,330,300))
def poly(src,n,p):
    im=Image.open(D+f'toned/{src}.png').convert('RGBA'); m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon(p,fill=255); save(n,im,np.asarray(m)/255*(np.asarray(im)[...,3]/255))
poly('clam','clam',[(133,300),(165,245),(225,195),(295,172),(370,169),(432,193),(482,248),(513,308),(508,337),(442,387),(352,419),(288,420),(216,392),(156,347)])
for i,p in enumerate([[(7,155),(36,121),(80,68),(100,62),(118,72),(138,98),(183,132),(187,165),(180,212),(150,222),(134,236),(98,214),(70,236),(5,205)],   # 깍둑 썬 고기 네 점
    [(342,120),(364,52),(415,49),(470,78),(515,120),(527,145),(515,185),(475,207),(425,195),(366,197),(367,178),(337,155)],
    [(165,240),(178,184),(225,155),(282,132),(315,140),(365,180),(374,210),(370,250),(345,285),(320,298),(285,282),(250,276),(228,293)],
    [(187,382),(197,333),(225,290),(255,276),(290,284),(365,325),(367,368),(340,400),(290,427),(245,408)]]): poly('beef',f'beef{i}',p)
poly('sausage','sausage',[(16,220),(32,176),(82,132),(150,113),(196,117),(220,150),(227,188),(200,232),(152,266),(95,280),(43,272),(19,247)])
poly('corn_cheese_tteok','corn_cheese_tteok',[(165,300),(180,240),(220,195),(275,179),(345,180),(405,205),(447,255),(463,315),(455,375),(415,412),(330,425),(240,418),(185,380)])
poly('kimchi','kimchi0',[(48,140),(62,95),(95,48),(150,32),(195,2),(228,6),(243,60),(236,98),(190,130),(140,108),(100,150)]); poly('kimchi','kimchi1',[(128,150),(175,112),(250,110),(312,155),(338,218),(318,224),(285,215),(290,262),(240,258),(185,240),(195,180)])
for i,b in enumerate([(0,143,45,180),(82,186,125,224),(235,158,277,190),(266,110,312,152)]): Image.open(D+'toned/garlic.png').convert('RGBA').crop(b).save(O+f'garlic{i}.png')
Image.open(D+'toned/kadaif.png').convert('RGBA').save(O+'kadaif.png')
