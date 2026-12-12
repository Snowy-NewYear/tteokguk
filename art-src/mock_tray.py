# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_tray.py 저장폴더
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops
import os, sys
D=os.path.dirname(os.path.abspath(__file__))+'/toned/'; W,H=1920,1080
N=[('김치','kimchi'),('대파','green_onion'),('콘치즈떡','corn_cheese_tteok'),('마늘','garlic'),('소시지','sausage'),('달걀지단','egg'),('조개','clam'),('카다이프','kadaif'),('김','seaweed'),('고기','beef')]
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',s)
def shadow(im,mask,dx,dy,r,a,c=(70,38,24)):
    m=ImageChops.offset(mask,dx,dy).filter(ImageFilter.GaussianBlur(r)).point(lambda v:int(v*a)); l=Image.new('RGBA',im.size,c+(0,)); l.putalpha(m); im.alpha_composite(l)
def plate(w=262):
    k=4; w*=k; h=int(w*.71); im=Image.new('RGBA',(w,h+9*k),(0,0,0,0)); d=ImageDraw.Draw(im)
    def e(f,dy,c): d.ellipse((w/2*(1-f)+k,h/2*(1-f)+dy*k+k,w/2*(1+f)-k,h/2*(1+f)+dy*k-k),fill=c)
    e(1,7,(118,134,170)); e(.99,5,(196,206,222)); e(1,0,(124,141,178)); e(.982,0,(246,246,242)); e(.90,.5,(78,98,178)); e(.878,.5,(246,246,242)); e(.74,1,(205,213,226)); e(.725,2.5,(232,236,240))
    return im.resize((w//k,(h+9*k)//k),Image.LANCZOS)
PL=plate()
# 접시 자리 10곳: 가운데부터 고른 순서대로 채운다
SLOT=[(812,424),(1092,424),(952,226),(952,622),(672,226),(1232,622),(1232,226),(672,622),(532,424),(1372,424)]
def scene(sel):
    im=Image.new('RGBA',(W,H),(251,238,218,255)); d=ImageDraw.Draw(im)
    for r in range(8):                                   # 옅은 매화 무늬
        for c in range(18):
            x=80+c*232//2*1+(58 if r%2 else 0); y=70+r*145
            for a in range(5):
                t=a*2*np.pi/5-np.pi/2; px,py=x+13*np.cos(t),y+13*np.sin(t); d.ellipse((px-9,py-9,px+9,py+9),fill=(246,226,200))
            d.ellipse((x-5,y-5,x+5,y+5),fill=(251,238,218))
    # 나무 쟁반
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rounded_rectangle((316,90,1588,772),70,fill=255); shadow(im,m,0,16,14,.35)
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((316,82,1588,772),70,fill=(112,62,38)); d.rounded_rectangle((316,74,1588,758),70,fill=(168,104,62)); d.rounded_rectangle((342,98,1562,734),50,fill=(132,78,46)); d.rounded_rectangle((342,108,1562,734),48,fill=(196,134,84))
    g=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g); rnd=np.random.default_rng(4)
    for y in range(124,734,21):
        a,b=rnd.uniform(0,6),rnd.uniform(3,7); gd.line([(x,y+b*np.sin(x/190+a)) for x in range(342,1563,10)],fill=(172,112,68,90),width=int(rnd.integers(2,5)))
    mm=Image.new('L',(W,H),0); ImageDraw.Draw(mm).rounded_rectangle((342,108,1562,734),48,fill=255); g.putalpha(ImageChops.multiply(g.getchannel('A'),mm)); im.alpha_composite(g)
    for (cx,cy),n in sorted(zip(SLOT,sel),key=lambda v:v[0][1]):
        l=Image.new('RGBA',(W,H),(0,0,0,0)); l.alpha_composite(PL,(cx-PL.width//2,cy-93)); shadow(im,l.getchannel('A'),0,10,8,.42); im.alpha_composite(l)
        s=Image.open(D+dict(N)[n]+'.png').convert('RGBA'); k=min(196/s.width,156/s.height); s=s.resize((round(s.width*k),round(s.height*k)),Image.LANCZOS)
        l=Image.new('RGBA',(W,H),(0,0,0,0)); l.alpha_composite(s,(cx-s.width//2,cy+58-s.height)); shadow(im,l.getchannel('A'),2,6,5,.32,(60,60,90)); im.alpha_composite(l)
    d=ImageDraw.Draw(im)
    for x in (146,226): d.line((x,0,x,60),fill=(120,66,50),width=4)
    d.rectangle((96,56,276,604),fill=(116,46,38)); d.rectangle((102,62,270,588),fill=(173,62,50)); d.rectangle((114,74,258,576),outline=(214,110,90),width=3)
    for c,y in (('고',262),('명',390)): d.text((186,y),c,font=F(92),fill=(255,236,196),anchor='mm')
    d.rectangle((0,808,W,H),fill=(173,62,50)); d.rectangle((0,808,W,816),fill=(116,46,38))
    for i,(n,_) in enumerate(N):
        x=24+i%5*377; y=836+i//5*124; d.rounded_rectangle((x,y+8,x+363,y+112),12,fill=(116,46,38)); d.rounded_rectangle((x,y,x+363,y+104),12,fill=(255,200,86) if n in sel else (255,247,228)); d.text((x+181,y+50),n,font=F(52),fill=(74,44,36),anchor='mm')
    d.rounded_rectangle((1622,640,1896,768),12,fill=(116,46,38)); d.rounded_rectangle((1622,632,1896,760),12,fill=(255,200,86)); d.text((1728,695),'다음',font=F(54),fill=(74,44,36),anchor='mm'); d.polygon([(1818,676),(1818,716),(1852,696)],fill=(74,44,36))
    return im.convert('RGB')
O=sys.argv[1]+'/'   # 결과 그림을 저장할 폴더
Q=['대파','고기','김','달걀지단','김치','조개','마늘','소시지','카다이프','콘치즈떡']
sh=Image.new('RGB',(1980,1820),(250,246,238)); d=ImageDraw.Draw(sh)
for i,(t,k) in enumerate([('처음: 쟁반만',0),('1개: 대파',1),('2개: + 고기',2),('4개: + 김, 달걀지단 (정답 예시)',4),('6개: + 김치, 조개',6),('10개 전부',10)]):
    x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),t,font=F(26),fill=(60,40,40)); sh.paste(scene(Q[:k]).resize((960,540),Image.LANCZOS),(x,y+48))
sh.save(O+'tteok-tray.png'); scene(Q[:4]).save(O+'tteok-tray-big.png')
