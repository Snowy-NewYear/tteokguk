# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_pound.py 저장폴더
# 떡방아 장면은 맵 그림과 같은 도트 하나 크기(화면 10px)로 그리고, 글자·게이지는 매끈하게 그린다
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
M=os.path.dirname(os.path.abspath(__file__))+'/map/'; W,H=1920,1080; K=10
F=lambda s:ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',s)
I=lambda n:Image.open(M+n+'.png').convert('RGBA')
OUT=(115,61,46); DARK=(146,84,52); MID=(178,112,66); LITE=(222,155,86); TOP=(228,180,112)
DOUGH={'물':((255,250,240),(232,220,206)),'꿀':((252,232,176),(228,196,124)),'불닭소스':((222,92,66),(176,52,40)),'우유':((255,250,240),(232,220,206))}
def mortar():
    """맵 절구에서 꽂힌 떡메를 지우고(왼쪽 반을 거울처럼 복사) 몸통을 낮춘다"""
    a=np.asarray(I('o_mortar')).copy()
    for y in range(14,31):
        for x in range(20,40): a[y,x]=a[y,40-x-1] if y<24 else a[y,x]
    a[:14]=0
    im=Image.fromarray(a); o=Image.new('RGBA',(44,27),(0,0,0,0)); o.paste(im.crop((0,14,44,34)),(0,0)); o.paste(im.crop((0,40,44,47)),(0,20)); return o
def mallet(d,px,py,ang,L=21):
    """손 위치(px,py)에서 ang 방향으로 뻗은 떡메"""
    c,s=np.cos(np.radians(ang)),-np.sin(np.radians(ang)); hx,hy=px+L*c,py+L*s; nx,ny=-s,c
    for w,col in ((4,OUT),(2,LITE)): d.line((px-4*c,py-4*s,hx,hy),fill=col,width=w)
    def box(a,b,col,off=0): d.polygon([(hx+c*(a*i)+nx*(b*j)+c*off,hy+s*(a*i)+ny*(b*j)+s*off) for i,j in ((-1,-1),(1,-1),(1,1),(-1,1))],fill=col)
    box(5,8.5,OUT); box(3.9,7.4,MID); box(1.4,7.4,LITE,-2.4); box(.7,7.4,DARK,3.2)
HAND,WH=((214,164,118),(202,147,100),(154,100,66)),((238,228,226),(222,205,200),(164,138,138))   # 갈색·흰 토끼 앞발: 윗면 빛, 털 색(몸과 같음), 발가락 금
HAND_ART="..oooo.. .ohhhho. ohhmmhmo ommmmmmo ommmmmmo omsmmsmo .osmmso. ..oooo..".split()          # 발가락이 아래를 향한 앞발
def hand(d,x,y,col,to='down'):
    """동그란 픽셀 앞발 (8x8칸). x,y = 왼쪽 위, to = 발가락이 향하는 쪽"""
    for j in range(8):
        for i in range(8):
            c=HAND_ART[j][i] if to=='down' else HAND_ART[i][j] if to=='right' else HAND_ART[7-i][j]
            if c!='.': d.point((x+i,y+j),fill=OUT if c=='o' else col['hms'.index(c)])
def rabbit(name,frame):
    """맵 토끼에서 몸통에 그려진 팔을 지운 그림. frame 0=앞, 2=왼쪽, 3=오른쪽"""
    a=np.asarray(I(name)).copy()[:,frame*32:frame*32+32]; body=a[22,15].copy()
    if frame==0:
        line=a[24,15].copy()
        a[25:29,:10]=0; a[25:29,22:]=0; a[29,:9]=0; a[29,23:]=0
        a[25:29,10]=line; a[25:29,21]=line
    else:
        x=13 if frame==2 else 15
        a[26:29,x:x+4]=body
    return Image.fromarray(a)
def stage(pose,liq):
    im=Image.new('RGBA',(W//K,81),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((0,52,192,81),fill=(243,236,246)); d.rectangle((0,52,192,52),fill=(222,212,232))
    rnd=np.random.default_rng(3)
    for _ in range(46): x,y=rnd.integers(0,190),rnd.integers(55,80); d.line((x,y,x+rnd.integers(1,4),y),fill=(228,219,237))
    fade=lambda im,k:Image.fromarray(np.dstack([(np.asarray(im)[...,:3]*(1-k)+np.array((251,238,218))*k).astype('uint8'),np.asarray(im)[...,3]]),'RGBA')   # 뒤 배경은 옅게
    t=fade(I('o_camC'),.42); im.alpha_composite(t,(150,-2)); im.alpha_composite(fade(I('o_hay2'),.5),(28,12)); f=fade(I('o_fenceB'),.62); im.alpha_composite(f.crop((0,0,192,28)),(0,27))
    d.ellipse((76,70,134,80),fill=(219,208,228)); d.ellipse((54,68,84,75),fill=(219,208,228)); d.ellipse((124,68,154,75),fill=(219,208,228))
    hit=pose=='hit'; flip=pose=='flip'; up=not hit
    bx,by=(56,42) if hit else (54,41); wx,wy=(120,42) if flip else (124,41)
    im.alpha_composite(rabbit('rabB_idle',3),(bx,by)); im.alpha_composite(rabbit('rabA_idle',2),(wx,wy))
    im.alpha_composite(mortar(),(84,51))
    lo,hi=DOUGH[liq][1],DOUGH[liq][0]; cx=103; d.ellipse((91,55,115,64),fill=(54,36,34))
    if hit: d.ellipse((90,55,116,64),fill=OUT); d.ellipse((91,56,115,63),fill=hi); d.ellipse((96,58,110,63),fill=lo)
    elif flip:
        d.ellipse((92,55,114,64),fill=OUT); d.ellipse((93,56,113,63),fill=hi)
        d.polygon([(103,62),(105,53),(112,48),(119,49),(120,54),(114,58),(110,63)],fill=OUT); d.polygon([(105,61),(107,54),(113,50),(118,51),(118,53),(112,57),(108,62)],fill=hi); d.line((108,60,112,55),fill=lo); d.line((112,55,117,53),fill=lo)
    else: d.ellipse((92,49,114,64),fill=OUT); d.ellipse((93,50,113,63),fill=hi); d.arc((94,51,112,62),20,160,fill=lo); d.line((107,60,111,57),fill=lo)
    if hit:
        mallet(d,84,66,27); hand(d,74,64,HAND,'right'); hand(d,80,61,HAND,'right')
        for a,b in (((88,50),(84,46)),((119,50),(123,46)),((94,46),(92,41)),((114,46),(116,41))): d.line(a+b,fill=(232,110,50),width=1)
        for x,y in ((90,48),(117,47),(112,43)): d.rectangle((x,y,x+1,y+1),fill=hi)
    else: mallet(d,82,61,62 if pose=='up' else 78); hand(d,79,57,HAND,'right'); hand(d,75,62,HAND,'right')
    if flip: hand(d,114,46,WH,'left'); hand(d,117,53,WH,'left')
    else: hand(d,wx+3,wy+22,WH)
    return im.resize((W,810),Image.NEAREST)
def scene(pose='up',liq='물',g=.0,left=8.0,acc=0.,guide=False):
    im=Image.new('RGBA',(W,H),(251,238,218,255)); d=ImageDraw.Draw(im)
    for r in range(4):
        for c in range(18):
            x=80+c*116+(58 if r%2 else 0); y=70+r*145
            for a in range(5):
                t=a*2*np.pi/5-np.pi/2; px,py=x+13*np.cos(t),y+13*np.sin(t); d.ellipse((px-9,py-9,px+9,py+9),fill=(246,226,200))
            d.ellipse((x-5,y-5,x+5,y+5),fill=(251,238,218))
    im.alpha_composite(stage(pose,liq)); d=ImageDraw.Draw(im)
    for x in (146,226): d.line((x,0,x,60),fill=(120,66,50),width=4)
    d.rectangle((96,56,276,604),fill=(116,46,38)); d.rectangle((102,62,270,588),fill=(173,62,50)); d.rectangle((114,74,258,576),outline=(214,110,90),width=3)
    for c,y in (('떡',205),('방',325),('아',445)): d.text((186,y),c,font=F(88),fill=(255,236,196),anchor='mm')
    R=(173,62,50); DK=(116,46,38); CR=(255,247,228); BN=(74,44,36); Y=(255,200,86); LT=(255,236,196)
    d.rectangle((0,808,W,H),fill=R); d.rectangle((0,808,W,816),fill=DK)
    d.text((170,862),'남은 시간',font=F(40),fill=LT,anchor='mm'); d.rounded_rectangle((40,896,300,1044),14,fill=DK); d.text((170,968),f'{left:.1f}초',font=F(80),fill=CR,anchor='mm')
    x0,x1,y0,y1=360,1480,912,1030; tx=x0+(x1-x0)*.6                # 게이지: 목표선 60%
    d.rounded_rectangle((x0-10,y0-10,x1+10,y1+10),26,fill=DK); d.rounded_rectangle((x0,y0,x1,y1),18,fill=CR); d.rectangle((tx,y0,x1-18,y1),fill=(255,232,186)); d.rounded_rectangle((x1-60,y0,x1,y1),18,fill=(255,232,186))
    if g>0: d.rounded_rectangle((x0,y0,x0+(x1-x0)*g,y1),18,fill=(246,150,46) if g>=.6 else Y)
    d.rectangle((tx-5,y0-26,tx+5,y1+10),fill=BN); d.rounded_rectangle((tx-84,y0-82,tx+84,y0-22),12,fill=BN); d.text((tx,y0-54),'목표선',font=F(38),fill=CR,anchor='mm'); d.text((x0,862),'떡메 힘',font=F(40),fill=LT,anchor='lm')
    d.text((1710,862),'목표선 위 시간',font=F(40),fill=LT,anchor='mm')
    for i in range(4):                                                 # 4초 = 네 칸
        a=1540+i*88; d.rounded_rectangle((a,912,a+78,990),12,fill=DK); k=min(max(acc-i,0),1)
        d.rounded_rectangle((a+6,918,a+72,984),8,fill=(140,62,50)) 
        if k>0: d.rectangle((a+6,918+66*(1-k),a+72,984),fill=Y)
    d.text((1710,1024),f'{acc:.1f} / 4초',font=F(40),fill=CR,anchor='mm')
    if guide:
        o=Image.new('RGBA',(W,H),(60,30,24,0)); ImageDraw.Draw(o).rectangle((0,0,W,808),fill=(60,30,24,120)); im.alpha_composite(o); d=ImageDraw.Draw(im)
        d.rounded_rectangle((460,150,1460,660),30,fill=DK); d.rounded_rectangle((460,140,1460,648),30,fill=CR); d.rounded_rectangle((476,156,1444,632),20,outline=(214,170,120),width=4)
        d.text((960,238),'화면을 빠르게 두드려요!',font=F(68),fill=R,anchor='mm')
        for i,t in enumerate(('두드릴 때마다 떡메를 한 번 쳐요.','힘을 목표선 위로 4초 동안 채우면 쫄깃한 떡!')): d.text((960,338+i*64),t,font=F(42),fill=BN,anchor='mm')
        d.rounded_rectangle((760,484,1160,594),16,fill=DK); d.rounded_rectangle((760,476,1160,584),16,fill=Y); d.text((960,528),'눌러서 시작',font=F(54),fill=BN,anchor='mm')
    return im.convert('RGB')
if __name__=='__main__':
    O=sys.argv[1]+'/'
    P=[('1. 시작 전 안내',dict(guide=True)),('2. 떡메 들기',dict(g=.34,left=6.9)),('3. 내려치기 (목표선 위)',dict(pose='hit',g=.74,left=4.6,acc=1.7)),('4. 흰 토끼가 뒤집기',dict(pose='flip',g=.68,left=3.1,acc=2.9)),('꿀 반죽일 때',dict(g=.52,left=5.4,acc=.8,liq='꿀')),('불닭소스 반죽일 때',dict(pose='hit',g=.83,left=1.8,acc=4.0,liq='불닭소스'))]
    sh=Image.new('RGB',(1980,1820),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,(t,k) in enumerate(P):
        x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),t,font=F(26),fill=(60,40,40)); im=scene(**k); sh.paste(im.resize((960,540),Image.LANCZOS),(x,y+48))
        if i==2: im.save(O+'tteok-pound-big.png')
    sh.save(O+'tteok-pound.png')
