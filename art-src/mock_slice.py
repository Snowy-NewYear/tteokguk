# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_slice.py 저장폴더
import sys
import numpy as np
from PIL import Image, ImageDraw
from mock_pound import I, F, rabbit, W, H, K, OUT, DARK, MID, LITE, TOP, DOUGH
CUT=96                                        # 칼이 내려오는 자리(화면 가운데) = 도마 눈금
def fade(im,k): a=np.asarray(im); return Image.fromarray(np.dstack([(a[...,:3]*(1-k)+np.array((251,238,218))*k).astype('uint8'),a[...,3]]))
def oval(d,x,y,w,h,e,hi,lo):
    """눕힌 떡국떡 한 조각. e = 두께"""
    d.ellipse((x-1,y-1,x+w+1,y+h+e+1),fill=OUT); d.ellipse((x,y+e,x+w,y+h+e),fill=lo); d.rectangle((x,y+h//2,x+w,y+h//2+e),fill=lo); d.ellipse((x,y,x+w,y+h),fill=hi)
def pieces(d,x,y,good,hi,lo,n):
    if good:
        for i in range(n): oval(d,x+i*11,y,7,4,1,hi,lo)
    else:
        for w,h,e in [(2,3,0),(13,5,5),(3,3,0),(7,4,1),(2,3,0),(14,5,6),(3,3,0),(9,4,3)][:n]: oval(d,x,y-(e if e>2 else 0)+(1 if e==0 else 0),w,h,e,hi,lo); x+=w+4
FUR,HAND,EDGE=(202,147,100),(224,170,114),(110,70,56)      # 털, 손, 토끼 테두리
def hands(im,up):
    """동그란 손과 작은 칼. 사용자가 보내 준 그림(5-slice-ref.webp)처럼 도트가 아닌 매끈한 선. 좌표 단위는 도트 한 칸"""
    q=2; lay=Image.new('RGBA',(W*q,810*q),(0,0,0,0)); d=ImageDraw.Draw(lay); z=K*q
    def poly(p,c): d.polygon([(x*z,y*z) for x,y in p],fill=c)
    def knife(hx,hy,tx,ty,h):                                                      # 자루 시작 -> 칼끝, h = 자루 길이
        n=np.hypot(tx-hx,ty-hy); c,v=(tx-hx)/n,(ty-hy)/n; P=lambda l:[(hx+c*a-v*b,hy+v*a+c*b) for a,b in l]
        def blade(m):                                                              # 등은 곧고 배는 둥글게 휘는 날
            w=2.0-m; t=np.linspace(0,1,14); e=n-m*1.6; return [(h+m,-w)]+[(h+m+(e-h-m)*(.55+.45*k),-w+(w*.9)*k**2) for k in t]+[(h+m+(e-h-m)*(1-.55*k),w*(1-(1-k)**2)-.1*w*(1-k)) for k in t]+[(h+m,w)]
        poly(P([(0,-1.5),(h+.6,-1.5),(h+.6,1.5),(0,1.5)]),OUT); poly(P(blade(0)),(70,44,44)); poly(P(blade(.5)),(226,233,242)); poly(P([(h+.6,.5),(n-4,.5),(n-5,1.4),(h+.6,1.4)]),(186,198,216))
    def hand(x,y,r=3.9):
        for k,c in ((r,OUT),(r-.75,HAND)): d.ellipse(((x-k)*z,(y-k)*z,(x+k)*z,(y+k)*z),fill=c)
    if up: knife(CUT+7.5,43.5,CUT+14.8,35,2.8); hand(CUT-8,46.2); hand(CUT+7.3,46.2)
    else: knife(CUT+7,46.5,CUT-3.3,62.3,6); hand(CUT-4.6,47.6); hand(CUT+9.4,48.6)
    im.alpha_composite(lay.resize((W,810),Image.LANCZOS)); return im
def stage(front,knife,good,n,liq):
    hi,lo=DOUGH[liq]; im=Image.new('RGBA',(W//K,81),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((0,46,192,81),fill=(243,236,246)); im.alpha_composite(fade(I('o_camC'),.42),(150,-8)); im.alpha_composite(fade(I('o_hay2'),.5),(28,6)); im.alpha_composite(fade(I('o_fenceB'),.62).crop((0,0,192,28)),(0,21))
    up=knife!='down'; ry=19 if up else 20
    im.alpha_composite(rabbit('rabB_idle',0),(CUT-16,ry))
    d.rectangle((CUT-9,ry+23,CUT+8,48),fill=FUR)                                   # 턱 아래는 목 없이 작업대에 바로 닿는다
    for x in (CUT-10,CUT+9): d.rectangle((x,ry+24,x,48),fill=EDGE)
    d.rectangle((0,48,192,81),fill=OUT); d.rectangle((0,49,192,69),fill=MID); d.rectangle((0,49,192,49),fill=LITE); d.rectangle((0,71,192,81),fill=DARK)   # 긴 작업대
    rnd=np.random.default_rng(5)
    for _ in range(34): x,y=int(rnd.integers(0,188)),int(rnd.integers(51,69)); d.line((x,y,x+int(rnd.integers(3,12)),y),fill=(164,100,60))
    d.rectangle((CUT-21,51,CUT+21,69),fill=OUT); d.rectangle((CUT-20,52,CUT+20,66),fill=TOP); d.rectangle((CUT-20,67,CUT+20,68),fill=LITE)
    d.rectangle((CUT-3,52,CUT+3,66),fill=(255,214,120))                             # 맞추는 구간
    for a,b in ((52,1),(66,-1)): d.polygon([(CUT-3,a),(CUT+3,a),(CUT,a+3*b)],fill=(52,84,190))
    y0,y1=56,63
    if front is not None:                                                         # 가래떡 한 줄
        d.rectangle((-2,y0-1,front-2,y1+1),fill=OUT); d.ellipse((front-7,y0-1,front+1,y1+1),fill=OUT); d.rectangle((0,y0,front-3,y1),fill=hi); d.ellipse((front-7,y0,front,y1),fill=hi); d.rectangle((0,y1-1,front-4,y1),fill=lo)
        if up: d.rectangle((front-5,y0,front-4,y1),fill=(52,84,190))      # 앞부분 표시 띠
    if n: pieces(d,CUT+9,58,good,hi,lo,n)
    return hands(im.resize((W,810),Image.NEAREST),up)
def scene(front=40,knife='up',good=True,n=0,liq='물',row=1,done=(),msg='파란 띠가 눈금에 닿을 때 한 번 눌러요!',guide=False):
    im=Image.new('RGBA',(W,H),(251,238,218,255)); d=ImageDraw.Draw(im)
    for r in range(3):
        for c in range(18):
            x=80+c*116+(58 if r%2 else 0); y=70+r*145
            for a in range(5):
                t=a*2*np.pi/5-np.pi/2; px,py=x+13*np.cos(t),y+13*np.sin(t); d.ellipse((px-9,py-9,px+9,py+9),fill=(246,226,200))
            d.ellipse((x-5,y-5,x+5,y+5),fill=(251,238,218))
    im.alpha_composite(stage(front,knife,good,n,liq)); d=ImageDraw.Draw(im)
    R=(173,62,50); DK=(116,46,38); CR=(255,247,228); BN=(74,44,36); Y=(255,200,86); LT=(255,236,196)
    for x in (146,226): d.line((x,0,x,60),fill=(120,66,50),width=4)
    d.rectangle((96,56,276,454),fill=DK); d.rectangle((102,62,270,438),fill=R); d.rectangle((114,74,258,426),outline=(214,110,90),width=3)
    for c,y in (('썰',182),('기',308)): d.text((186,y),c,font=F(92),fill=LT,anchor='mm')
    d.rectangle((0,808,W,H),fill=R); d.rectangle((0,808,W,816),fill=DK)
    d.text((170,862),'가래떡',font=F(40),fill=LT,anchor='mm'); d.rounded_rectangle((40,896,300,1044),14,fill=DK); d.text((170,968),f'{row} / 3줄',font=F(62),fill=CR,anchor='mm')
    d.rounded_rectangle((350,896,1290,1044),18,fill=DK); d.rounded_rectangle((350,888,1290,1034),18,fill=CR); d.text((820,958),msg,font=F(48),fill=BN,anchor='mm')
    d.text((1610,862),'지금까지 썬 떡',font=F(40),fill=LT,anchor='mm'); hi,lo=DOUGH[liq]
    for i in range(3):
        a=1340+i*184; d.rounded_rectangle((a,896,a+172,1044),14,fill=DK); d.rounded_rectangle((a+8,904,a+164,1036),10,fill=(140,62,50))
        if i<len(done):
            s=Image.new('RGBA',(26,20),(0,0,0,0)); q=ImageDraw.Draw(s)
            if done[i]:
                for x,y in ((3,3),(14,3),(3,12),(14,12)): oval(q,x,y,7,4,1,hi,lo)
            else: oval(q,2,4,2,3,0,hi,lo); oval(q,9,2,13,5,5,hi,lo); oval(q,3,14,3,3,0,hi,lo); oval(q,12,15,8,3,0,hi,lo)
            im.alpha_composite(s.resize((156,120),Image.NEAREST),(a+8,910))
    if guide:
        o=Image.new('RGBA',(W,H),(60,30,24,0)); ImageDraw.Draw(o).rectangle((0,0,W,808),fill=(60,30,24,120)); im.alpha_composite(o); d=ImageDraw.Draw(im)
        d.rounded_rectangle((440,130,1480,660),30,fill=DK); d.rounded_rectangle((440,120,1480,648),30,fill=CR); d.rounded_rectangle((456,136,1464,632),20,outline=(214,170,120),width=4)
        d.text((960,220),'딱 맞춰 한 번만 눌러요!',font=F(68),fill=R,anchor='mm')
        for i,t in enumerate(('가래떡이 왼쪽에서 밀려와요.','파란 띠가 도마 가운데 눈금에 닿을 때 누르면','토끼가 고르게 썰어 줘요. 모두 3줄!')): d.text((960,312+i*60),t,font=F(42),fill=BN,anchor='mm')
        d.rounded_rectangle((760,500,1160,608),16,fill=DK); d.rounded_rectangle((760,492,1160,598),16,fill=Y); d.text((960,543),'눌러서 시작',font=F(54),fill=BN,anchor='mm')
    return im.convert('RGB')
if __name__=='__main__':
    O=sys.argv[1]+'/'
    P=[('1. 시작 전 안내',dict(guide=True,front=30)),('2. 가래떡이 밀려오는 중',dict(front=62)),('3. 지금 누르면 딱!',dict(front=CUT+5)),('4. 성공: 고르게 썰림',dict(front=CUT-5,knife='down',n=7,msg='가래떡을 썰고 있어요',done=(True,))),('5. 실패: 얇고 두꺼운 조각이 섞임',dict(front=CUT-5,knife='down',good=False,n=7,msg='가래떡을 썰고 있어요',row=2,done=(True,False))),('불닭소스 떡일 때',dict(front=74,liq='불닭소스',row=3,done=(True,False)))]
    sh=Image.new('RGB',(1980,1820),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,(t,k) in enumerate(P):
        x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),t,font=F(26),fill=(60,40,40)); im=scene(**k); sh.paste(im.resize((960,540),Image.LANCZOS),(x,y+48))
        if i==3: im.save(O+'tteok-slice-big.png')
    sh.save(O+'tteok-slice.png')
