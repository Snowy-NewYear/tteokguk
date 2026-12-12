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
PLS={}
def pl(w):
    if w not in PLS: PLS[w]=plate(w)
    return PLS[w]
# 고른 개수마다 접시 크기(배)와 줄마다 놓는 개수. 각 줄은 쟁반 가운데에 맞춘다
ROWS={0:(1,()),1:(1.6,(1,)),2:(1.45,(2,)),3:(1.3,(1,2)),4:(1.3,(2,2)),5:(1.15,(3,2)),6:(1.15,(3,3)),7:(1,(4,3)),8:(1,(4,4)),9:(.92,(3,3,3)),10:(.92,(3,4,3))}
CX,CY=952,416                                           # 쟁반 안쪽의 가운데
def layout(n):
    """고른 순서대로 놓일 자리 [(x, y, 크기)]"""
    k,rows=ROWS[n]; dx=262*k+(56 if n in (2,3,4) else 26); dy=195*k+(24 if n<9 else 8); out=[]
    for j,c in enumerate(rows):
        for i in range(c): out.append((CX+(i-(c-1)/2)*dx,CY+(j-(len(rows)-1)/2)*dy,k))
    return out
def flowers():
    """크림색 배경과 옅은 매화 무늬"""
    im=Image.new('RGBA',(W,H),(251,238,218,255)); d=ImageDraw.Draw(im)
    for r in range(8):                                   # 옅은 매화 무늬
        for c in range(18):
            x=80+c*232//2*1+(58 if r%2 else 0); y=70+r*145
            for a in range(5):
                t=a*2*np.pi/5-np.pi/2; px,py=x+13*np.cos(t),y+13*np.sin(t); d.ellipse((px-9,py-9,px+9,py+9),fill=(246,226,200))
            d.ellipse((x-5,y-5,x+5,y+5),fill=(251,238,218))
    return im
def tray(im):
    # 나무 쟁반
    m=Image.new('L',(W,H),0); ImageDraw.Draw(m).rounded_rectangle((316,90,1588,772),70,fill=255); shadow(im,m,0,16,14,.35)
    d=ImageDraw.Draw(im)
    d.rounded_rectangle((316,82,1588,772),70,fill=(70,40,28)); d.rounded_rectangle((316,74,1588,758),70,fill=(118,72,48)); d.rounded_rectangle((320,77,1584,752),67,outline=(142,92,64),width=3); d.rounded_rectangle((342,98,1562,734),50,fill=(82,48,33)); d.rounded_rectangle((342,108,1562,734),48,fill=(146,94,63))   # 호두나무
    g=Image.new('RGBA',(W,H),(0,0,0,0)); gd=ImageDraw.Draw(g); rnd=np.random.default_rng(4)
    for y in range(112,740,13):                                                                # 나뭇결: 밝고 어두운 결을 섞는다
        a,b=rnd.uniform(0,6),rnd.uniform(3,8); gd.line([(x,y+b*np.sin(x/190+a)) for x in range(342,1563,10)],fill=((122,74,48,95) if rnd.random()<.6 else (168,114,78,80)),width=int(rnd.integers(2,7)))
    mm=Image.new('L',(W,H),0); ImageDraw.Draw(mm).rounded_rectangle((342,108,1562,734),48,fill=255); g.putalpha(ImageChops.multiply(g.getchannel('A'),mm)); im.alpha_composite(g)
    ImageDraw.Draw(im).rounded_rectangle((364,130,1540,712),34,outline=(206,164,92),width=4)                                # 안쪽 금색 선
def scene(sel,items=None):
    """items = [(이름, x, y, 크기, 떠 있는 높이)]. 없으면 고른 개수에 맞는 자리에 놓는다"""
    items=items if items is not None else [(n,x,y,k,0) for n,(x,y,k) in zip(sel,layout(len(sel)))]
    im=flowers(); tray(im)
    for n,cx,cy,k,up in sorted(items,key=lambda v:v[2]):
        P=pl(round(262*k)); cx=round(cx); cy=round(cy); t=Image.open(D+dict(N)[n]+'.png').convert('RGBA'); z=min(196/t.width,156/t.height)*k; t=t.resize((round(t.width*z),round(t.height*z)),Image.LANCZOS)
        l=Image.new('RGBA',(W,H),(0,0,0,0)); l.alpha_composite(P,(cx-P.width//2,cy-round(93*k))); far=1+up/60
        shadow(im,l.getchannel('A'),0,round(10*far),8*far,.5/far,(40,20,12)); l=ImageChops.offset(l,0,-round(up)); im.alpha_composite(l)
        l=Image.new('RGBA',(W,H),(0,0,0,0)); l.alpha_composite(t,(cx-t.width//2,cy+round(58*k)-t.height)); l=ImageChops.offset(l,0,-round(up)); shadow(im,l.getchannel('A'),2,6,5,.32,(60,60,90)); im.alpha_composite(l)
    d=ImageDraw.Draw(im)
    for x in (146,226): d.line((x,0,x,60),fill=(120,66,50),width=4)
    d.rectangle((96,56,276,604),fill=(116,46,38)); d.rectangle((102,62,270,588),fill=(173,62,50)); d.rectangle((114,74,258,576),outline=(214,110,90),width=3)
    for c,y in (('고',262),('명',390)): d.text((186,y),c,font=F(92),fill=(255,236,196),anchor='mm')
    d.rectangle((0,808,W,H),fill=(173,62,50)); d.rectangle((0,808,W,816),fill=(116,46,38))
    for i,(n,_) in enumerate(N):
        x=24+i%5*377; y=836+i//5*124; d.rounded_rectangle((x,y+8,x+363,y+112),12,fill=(116,46,38)); d.rounded_rectangle((x,y,x+363,y+104),12,fill=(255,200,86) if n in sel else (255,247,228)); d.text((x+181,y+50),n,font=F(52),fill=(74,44,36),anchor='mm')
    d.rounded_rectangle((1622,640,1896,768),12,fill=(116,46,38)); d.rounded_rectangle((1622,632,1896,760),12,fill=(255,200,86)); d.text((1728,695),'다음',font=F(54),fill=(74,44,36),anchor='mm'); d.polygon([(1818,676),(1818,716),(1852,696)],fill=(74,44,36))
    return im.convert('RGB')
def gif(path,Q):
    """고르고 빼는 움직임. 새 접시는 위에서 내려와 놓이고, 있던 접시는 새 자리로 부드럽게 옮겨 간다"""
    ease=lambda t:1-(1-t)**3; fr=[]; ms=[]; now={}; sel=[]
    def show(d,items): fr.append(scene(sel,items).resize((960,540),Image.LANCZOS)); ms.append(d)
    show(700,[])
    for act in Q:
        add=act not in sel; sel=sel+[act] if add else [v for v in sel if v!=act]; to=dict(zip(sel,layout(len(sel)))); old=dict(now)
        for i in range(1,8):
            e=ease(i/7); now={}
            for n,(x,y,k) in to.items():
                o=old.get(n); now[n]=(x,y,k,70*(1-e)) if o is None else tuple(a+(b-a)*e for a,b in zip(o[:3],(x,y,k)))+(0,)
            show(40,[(n,)+v for n,v in now.items()])
        show(650 if len(sel)!=4 else 1400,[(n,)+v for n,v in now.items()])
    pick=Image.new('RGB',(960,1620)); [pick.paste(fr[j],(0,540*i)) for i,j in enumerate((0,len(fr)*2//3,len(fr)-9))]; pal=pick.quantize(255); q=[f.quantize(palette=pal,dither=0) for f in fr]
    q[0].save(path,save_all=True,append_images=q[1:],duration=ms,loop=0)
if __name__=='__main__':
    O=sys.argv[1]+'/'                                   # 결과 그림을 저장할 폴더
    Q=['고기','달걀지단','김','대파','김치','조개','마늘','소시지','카다이프','콘치즈떡']
    sh=Image.new('RGB',(1980,3020),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,k in enumerate(range(1,11)):
        x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),f'{k}개'+(' (정답 예시)' if k==4 else ''),font=F(26),fill=(60,40,40)); sh.paste(scene(Q[:k]).resize((960,540),Image.LANCZOS),(x,y+48))
    sh.save(O+'tteok-tray.png'); scene(Q[:4]).save(O+'tteok-tray-big.png'); gif(O+'tteok-tray.gif',Q[:4]+['김치','김치'])
