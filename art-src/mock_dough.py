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
LEV=.15; SX,SY,SRX,SRY=281,268,226,118      # 액체가 차는 높이와 그 수면(그릇 원본 좌표)
CLEAR={'물':.50,'꿀':.86,'불닭소스':.97,'우유':.96}       # 얼마나 속이 안 비치나
def fill(p,l):
    """가루 산을 높낮이로 계산해 그리고, 액체는 그릇 바닥에 고여 가루 산 아랫부분을 적신다 (그릇 원본 좌표 568 너비)"""
    bw=Image.open(D+'bowl_empty.png').convert('RGBA'); w,h=bw.size; big=bw.resize((w*S,h*S),Image.LANCZOS)
    clip=Image.new('L',big.size,0); ImageDraw.Draw(clip).ellipse([v*S for v in (281-254,195-175,281+254,195+175)],fill=255)
    blur=lambda m,r:m.filter(ImageFilter.GaussianBlur(r*S))
    def put(rgb,mask,k=1.):
        L=Image.new('RGBA',big.size,tuple(rgb)+(0,)) if len(np.shape(rgb))==1 else Image.fromarray(np.clip(rgb,0,255).astype('uint8')).convert('RGBA')
        L.putalpha(ImageChops.multiply(mask.point(lambda q:int(q*k)),clip)); big.alpha_composite(L)
    isl=None
    if p:
        n=1800; g=np.linspace(-1.15,1.15,n,dtype='float32'); u,v=np.meshgrid(g,g); col,rough,sd=POW[p]; th=np.arctan2(v,u)
        edge=1+.030*np.sin(3*th+sd)+.018*np.sin(7*th+2*sd)+.008*noise(n,45,sd); r=np.hypot(u,v)/edge
        t=np.clip(1-r,0,1); z=.66*np.sin(t*np.pi/2)**1.25; body=r<1
        z=z+body*(.5*rough*noise(n,14,sd+5)+.35*rough*noise(n,4,sd+9)+.010*noise(n,80,sd+3))*np.clip(t*6,0,1)
        gy,gx=np.gradient(gb(z,4),g[1]-g[0]); li=np.clip(((.52*gx+.10*gy+.82)/np.sqrt(gx**2+gy**2+1)-.18)/.68,0,1)[...,None]
        c=mix(np.array(col)*np.array([.865,.875,.905]),col,li)
        dry=None
        if l:
            lo,hi=LIQ[l]; dry=z-LEV+.010*noise(n,26,sd+11)+.005*noise(n,9,sd+12)         # 물가 선은 구불구불
            soak=np.clip(1-(z-LEV)/.085+.22*noise(n,40,sd+13)+.10*noise(n,10,sd+14),0,1)[...,None]   # 가루가 빨아들여 젖은 띠
            tone={'물':np.array(col)*np.array([.86,.875,.89]),'우유':np.array(col)*np.array([.93,.915,.885]),'꿀':mix(col,lo,.62),'불닭소스':mix(col,hi,.72)}[l]
            c=mix(c,tone*(.90+.10*li),soak*soak*(3-2*soak)*.95)
        X=np.round((281+u*196)*S).astype(int); Y=np.round((282+v*88-z*175)*S).astype(int)
        def draw(m0):
            lay=np.zeros((h*S,w*S,4),'float32')
            for i in range(n):
                m=m0[i]
                for k in range(5): lay[np.clip(Y[i][m]+k,0,h*S-1),X[i][m]]=np.concatenate([c[i][m],np.full((m.sum(),1),255)],1)
            L=Image.fromarray(np.clip(lay,0,255).astype('uint8')); return L,ImageChops.darker(L.getchannel('A'),L.getchannel('A').filter(ImageFilter.MedianFilter(5)))
        L,a=draw(body)
        if l:                                                 # 물에 잠긴 부분은 물 안쪽만, 테두리는 흐릿하게
            m=Image.new('L',big.size,0); ImageDraw.Draw(m).ellipse([k*S for k in (SX-SRX+5,SY-SRY+3,SX+SRX-5,SY+SRY-3)],fill=255); a=ImageChops.multiply(blur(a.filter(ImageFilter.MinFilter(15)),4),blur(m,2))
        put((70,84,120),blur(ImageChops.offset(a,6*S,5*S),7),.34)
        if not l: put((168,160,158),a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(1)))
        rgb=np.asarray(L)[...,:3]
        if l: rgb=np.where((np.asarray(L)[...,3:]>0),rgb,np.array(tone)).astype('float32')
        put(rgb,a)
        if l: isl=draw(body&(dry>0))
    if l:
        lo,hi=LIQ[l]; yy,xx=np.mgrid[:h*S,:w*S].astype('float32'); q=np.hypot((xx/S-SX)/SRX,(yy/S-SY)/SRY)
        cc=mix(hi,lo,(1-np.clip(q,0,1)**4*.6)[...,None] if l=='물' else (.25+.6*np.clip(q,0,1)**4)[...,None]); al=np.clip((1-q)*110,0,1)
        dens=np.full_like(q,CLEAR[l])
        if isl:                                               # 물가로 갈수록 얕아서 잠긴 가루가 비친다
            near=np.asarray(blur(isl[1].filter(ImageFilter.MaxFilter(9)),7)).astype('float32')/255; dens=dens*(1-near*(.75 if l=='물' else .35 if l=='꿀' else .12))
            cc=mix(cc,tone,(near*(.10 if l=='물' else .38))[...,None])
        put(cc,Image.fromarray((al*dens*255).astype('uint8')))
        rim=np.exp(-((q-.985)/.012)**2); put(np.array(lo)*.80//1 if False else tuple(int(v*.84) for v in lo),Image.fromarray((rim*95).astype('uint8')))   # 그릇 벽에 닿는 가는 선
        if isl:
            L,a=isl; put(tuple(int(v*.80) for v in (lo if l!='우유' else (206,198,186))),ImageChops.multiply(blur(ImageChops.offset(a,1*S,3*S),2.2),Image.fromarray((al*255).astype('uint8'))),.50)
            put(np.asarray(L)[...,:3],a)
            # 떨어져 나온 가루 덩이 몇 개가 물에 떠 있다
            rnd=np.random.default_rng(sd+20); m=Image.new('L',big.size,0); d=ImageDraw.Draw(m)
            for _ in range(13):
                an=rnd.uniform(-.25,np.pi+.25); f=rnd.uniform(.90,1.06); x=281+196*.80*f*np.cos(an); y=SY+88*.82*f*np.sin(an)+3; e=rnd.uniform(1.3,3.6); d.ellipse([k*S for k in (x-e*1.5,y-e*.75,x+e*1.5,y+e*.75)],fill=255)
            put(tuple(int(v*.82) for v in (lo if l!='우유' else (206,198,186))),blur(ImageChops.offset(m,0,S),.8),.5); put(tuple(int(v) for v in mix(col,tone,.6)),m.filter(ImageFilter.GaussianBlur(1)))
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
