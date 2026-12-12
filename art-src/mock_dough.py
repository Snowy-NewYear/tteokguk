# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_dough.py 저장폴더
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import os, sys
D=os.path.dirname(os.path.abspath(__file__))+'/toned/'; W,H=1920,1080; S=3
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',s)
POW={'쌀가루':((251,250,246),.0035,1),'밀가루':((249,240,220),.0018,2),'타피오카 전분':((243,247,252),.0055,3)}
LIQ={'물':((178,212,230),(214,234,243)),'꿀':((226,150,34),(246,190,72)),'불닭소스':((166,34,24),(206,58,38)),'우유':((240,236,226),(255,253,247))}
def gb(a,r):
    k=int(r*3)+1; a=np.pad(np.asarray(a,'float32'),k,mode='edge'); fy=np.fft.fftfreq(a.shape[0])[:,None]; fx=np.fft.rfftfreq(a.shape[1])[None]
    return np.fft.irfft2(np.fft.rfft2(a)*np.exp(-2*(np.pi*r)**2*(fx**2+fy**2)),a.shape)[k:-k,k:-k]
def noise(n,r,seed):
    a=np.random.default_rng(seed).random((n,n)).astype('float32'); im=gb(a,r); im=im-im.mean(); return im/im.std()
mix=lambda a,b,t:np.asarray(a,'float32')*(1-t)+np.asarray(b,'float32')*t
def fill(p,l):
    """그릇 안의 가루 산과 액체를 높낮이로 계산해 한 장면으로 그린다 (그릇 원본 좌표 568 너비)"""
    bw=Image.open(D+'bowl_empty.png').convert('RGBA'); w,h=bw.size; big=bw.resize((w*S,h*S),Image.LANCZOS)
    clip=Image.new('L',big.size,0); ImageDraw.Draw(clip).ellipse([v*S for v in (281-254,195-175,281+254,195+175)],fill=255)
    lay=np.zeros((h*S,w*S,4),'float32')
    if p:
        n=1800; g=np.linspace(-1.15,1.15,n,dtype='float32'); u,v=np.meshgrid(g,g); col,rough,sd=POW[p]; th=np.arctan2(v,u)
        edge=1+.030*np.sin(3*th+sd)+.018*np.sin(7*th+2*sd)+.008*noise(n,45,sd); r=np.hypot(u,v)/edge
        t=np.clip(1-r,0,1); z=.66*np.sin(t*np.pi/2)**1.25 if not l else .56*np.sin(np.clip(t/.42,0,1)*np.pi/2)**1.1
        wet=np.zeros_like(r)
        if l:
            z=np.where(r<.62,.56*(.60+.40*np.clip(r/.62,0,1)**3),z); k=gb(z,38); z=k
        body=r<1; z=z+body*(.5*rough*noise(n,14,sd+5)+.35*rough*noise(n,4,sd+9)+.010*noise(n,80,sd+3))*np.clip(t*6,0,1)
        if l:
            lev=.435; inn=r<.66; pool=inn&(z<lev); z=np.where(pool,lev,z); wet=pool.astype('float32')
        gy,gx=np.gradient(gb(z,4),g[1]-g[0])
        nl=np.sqrt(gx**2+gy**2+1); li=(.52*gx+.10*gy+.82)/nl          # 왼쪽 위에서 오는 부드러운 빛
        li=np.clip((li-.18)/.68,0,1)[...,None]
        c=mix(np.array(col)*np.array([.865,.875,.905]),col,li)
        if l:
            lo,hi=LIQ[l]; f=np.clip(r/.58,0,1)[...,None]**3; c2=mix(hi,lo,f*.8); c=np.where((wet>.5)[...,None],c2,c)
            b=gb(wet,14)[...,None]; c=np.where((wet<.5)[...,None],mix(c,mix(col,lo,.55 if l!='우유' else .35),np.clip(b*1.1,0,.6)),c)
        X=np.round((281+u*196)*S).astype(int); Y=np.round((282+v*88-z*175)*S).astype(int)
        for i in range(n):
            m=body[i]
            for k in range(5): lay[np.clip(Y[i][m]+k,0,h*S-1),X[i][m]]=np.concatenate([c[i][m],np.full((m.sum(),1),255)],1)
        L=Image.fromarray(np.clip(lay,0,255).astype('uint8')); a=L.getchannel('A').filter(ImageFilter.MedianFilter(5)); L.putalpha(a)
        s=Image.new('RGBA',big.size,(70,84,120,0)); s.putalpha(ImageChops.multiply(ImageChops.offset(a,6*S,5*S).filter(ImageFilter.GaussianBlur(7*S)).point(lambda q:int(q*.34)),clip)); big.alpha_composite(s)
        o=Image.new('RGBA',big.size,(168,160,158,0)); o.putalpha(ImageChops.multiply(a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)),clip)); big.alpha_composite(o)
        L.putalpha(ImageChops.multiply(a,clip)); big.alpha_composite(L)
    elif l:
        yy,xx=np.mgrid[:h*S,:w*S].astype('float32'); r=np.hypot((xx/S-281)/188,(yy/S-272)/93); lo,hi=LIQ[l]
        c=mix(hi,lo,(np.clip(r,0,1)**3*.8)[...,None]); a=np.clip((1-r)*110,0,1)*255
        s=Image.fromarray((np.clip((1.06-r)*14,0,1)*70).astype('uint8')); q=Image.new('RGBA',big.size,(86,100,136,0)); q.putalpha(ImageChops.multiply(s,clip)); big.alpha_composite(q)
        L=Image.fromarray(np.clip(c,0,255).astype('uint8')).convert('RGBA'); L.putalpha(ImageChops.multiply(Image.fromarray(a.astype('uint8')),clip)); big.alpha_composite(L)
    return big
def scene(p=None,l=None):
    im=Image.new('RGBA',(W,H),(251,238,218,255)); d=ImageDraw.Draw(im)
    for r in range(8):
        for c in range(18):
            x=80+c*116+(58 if r%2 else 0); y=70+r*145
            for a in range(5):
                t=a*2*np.pi/5-np.pi/2; px,py=x+13*np.cos(t),y+13*np.sin(t); d.ellipse((px-9,py-9,px+9,py+9),fill=(246,226,200))
            d.ellipse((x-5,y-5,x+5,y+5),fill=(251,238,218))
    sh=Image.new('RGBA',(W,H),(150,96,60,0)); m=Image.new('L',(W,H),0); ImageDraw.Draw(m).ellipse((600,668,1320,786),fill=96); sh.putalpha(m.filter(ImageFilter.GaussianBlur(8))); im.alpha_composite(sh)
    b=fill(p,l); bw=800; b=b.resize((bw,round(b.height*bw/b.width)),Image.LANCZOS); im.alpha_composite(b,(960-bw//2,768-b.height))
    d=ImageDraw.Draw(im)
    for x in (146,226): d.line((x,0,x,60),fill=(120,66,50),width=4)
    d.rectangle((96,56,276,604),fill=(116,46,38)); d.rectangle((102,62,270,588),fill=(173,62,50)); d.rectangle((114,74,258,576),outline=(214,110,90),width=3)
    for c,y in (('반',262),('죽',390)): d.text((186,y),c,font=F(92),fill=(255,236,196),anchor='mm')
    d.rectangle((0,808,W,H),fill=(173,62,50)); d.rectangle((0,808,W,816),fill=(116,46,38))
    for j,(t,ns,sel) in enumerate((('가루',['밀가루','쌀가루','타피오카 전분'],p),('액체',['꿀','물','우유','불닭소스'],l))):
        y=836+j*124; d.text((122,y+50),t,font=F(50),fill=(255,236,196),anchor='mm'); n=len(ns); wd=(1676-14*(n-1))/n
        for i,nm in enumerate(ns):
            x=220+i*(wd+14); d.rounded_rectangle((x,y+8,x+wd,y+112),12,fill=(116,46,38)); d.rounded_rectangle((x,y,x+wd,y+104),12,fill=(255,200,86) if nm==sel else (255,247,228)); d.text((x+wd/2,y+50),nm,font=F(52),fill=(74,44,36),anchor='mm')
    ok=p and l; a,bb,cc=((255,200,86),(116,46,38),(74,44,36)) if ok else ((226,212,192),(190,172,152),(166,148,132))
    d.rounded_rectangle((1622,640,1896,768),12,fill=bb); d.rounded_rectangle((1622,632,1896,760),12,fill=a); d.text((1728,695),'다음',font=F(54),fill=cc,anchor='mm'); d.polygon([(1818,676),(1818,716),(1852,696)],fill=cc)
    return im.convert('RGB')
if __name__=='__main__':
    O=sys.argv[1]+'/'   # 결과 그림을 저장할 폴더
    P=[('처음',None,None),('가루만: 쌀가루','쌀가루',None),('쌀가루 + 물 (정답)','쌀가루','물'),('밀가루 + 꿀','밀가루','꿀'),('타피오카 전분 + 불닭소스','타피오카 전분','불닭소스'),('쌀가루 + 우유','쌀가루','우유'),('액체만 먼저: 불닭소스',None,'불닭소스'),('가루만: 밀가루','밀가루',None)]
    sh=Image.new('RGB',(1980,2420),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,(t,p,l) in enumerate(P):
        x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),t,font=F(26),fill=(60,40,40)); im=scene(p,l); sh.paste(im.resize((960,540),Image.LANCZOS),(x,y+48))
        if i==2: im.save(O+'tteok-dough-big.png')
    sh.save(O+'tteok-dough.png')
