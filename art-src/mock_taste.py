# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_taste.py 저장폴더
# 시식 장면. 그릇·고명은 사용자가 보내 준 그림(toned/)을 도트 크기로 줄여서 쓴다
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from mock_pound import I, F, W, H, K, OUT, DARK, MID, LITE, DOUGH
from mock_slice import fade
T=os.path.dirname(os.path.abspath(__file__))+'/toned/'
def down(im,w,colors):
    """그림을 가로 w칸 도트로 줄이고 색 수를 정리한다"""
    im=im.convert('RGBA'); im=im.crop(im.getbbox()); h=round(im.height*w/im.width); a=np.asarray(im).astype('float32'); a[...,:3]*=a[...,3:]/255
    r=np.stack([np.asarray(Image.fromarray(a[...,k]).resize((w,h),Image.BOX)) for k in range(4)],-1); al=r[...,3]
    rgb=Image.fromarray((r[...,:3]/np.maximum(al,1)[...,None]*255).clip(0,255).astype('uint8')).quantize(colors,dither=0).convert('RGB')
    return Image.fromarray(np.dstack([np.asarray(rgb),np.where(al>120,255,0).astype('uint8')]))
FIN=Image.open(os.path.dirname(T[:-1])+'/cut/finished.png').convert('RGBA')                    # 사용자가 보내 준 완성 떡국
CUT3=[(158,490,100,72,35),(420,686,124,66,14),(922,611,122,72,-32)]                            # 그 그림에서 가려지지 않은 떡 세 개 (중심, 반지름, 기울기)
TINT={'물':(255,255,255),'우유':(255,255,255),'꿀':(255,232,178),'불닭소스':(250,176,142)}; SOUP={'불닭소스':(255,218,194),'꿀':(255,246,224)}   # SOUP = 떡 색이 국물에 배어나는 정도
# 떡 색. 너무 새빨가면 고추기름처럼 보인다
def piece(k,liq,scale,thick,flip):
    """완성 그림에서 떡 하나를 잘라 색·크기·두께를 바꾼다. 윤기(흰 부분)는 남긴다"""
    x,y,a,b,r=CUT3[k]; R=a+6; im=FIN.crop((x-R,y-R,x+R,y+R)); Y,X=np.mgrid[-R:R,-R:R]; c,v=np.cos(np.radians(r)),np.sin(np.radians(r))
    q=((X*c+Y*v)/(a-2))**2+((-X*v+Y*c)/(b-2))**2; al=np.clip((1-q)*40,0,1)
    p=np.asarray(im)[...,:3].astype(float); hl=np.clip((p.min(-1)-244)/9,0,1)[...,None]; t=p*np.array(TINT[liq])/255; t=t*(1-hl*.85)+p*hl*.85
    t*=(1-.10*np.clip((q-.55)/.45,0,1))[...,None]                                               # 가장자리를 살짝 어둡게 해서 도톰하게
    top=Image.fromarray(np.dstack([t,al*255]).clip(0,255).astype('uint8')); w=max(int(2*R*scale),8)
    if flip: top=top.transpose(Image.FLIP_LEFT_RIGHT)
    top=top.resize((w,w),Image.LANCZOS); o=Image.new('RGBA',(w,w+thick+2),(0,0,0,0)); sd=np.asarray(top).astype(float); sd[...,:3]*=(.86,.80,.74); side=Image.fromarray(sd.astype('uint8'))
    for j in range(thick,0,-2): o.alpha_composite(side,(0,j))
    o.alpha_composite(top); return o
def drop(im,t,cx,cy,dark=90,dy=10,blur=7,al=1.):
    """그림자를 깔고 얹는다. al<1 이면 국물에 잠긴 떡"""
    x,y=int(cx-t.width/2),int(cy-t.height/2); l=Image.new('RGBA',im.size,(0,0,0,0)); m=Image.new('L',im.size,0); m.paste(t.getchannel('A'),(x,y+dy)); m=m.filter(ImageFilter.GaussianBlur(blur))
    l.paste((110,70,40,255),(0,0)+im.size); l.putalpha(m.point(lambda v:int(v*dark/255*al))); im.alpha_composite(l)
    if al<1: t=t.copy(); t.putalpha(t.getchannel('A').point(lambda v:int(v*al)))
    l=Image.new('RGBA',im.size,(0,0,0,0)); l.paste(t,(x,y)); im.alpha_composite(l)
SPOT=[(506,206,2,0),(850,245,1,0),(271,268,2,0),(992,416,0,0),(158,470,0,0),(250,607,2,0),(922,601,2,0),(425,686,1,0),(690,706,2,0)]   # 떡 자리와 쓸 조각: 완성 그림과 같은 자리
ODD=[(1.0,44),(.42,0),(.75,6),(.36,0),(.95,46),(.5,0),(.4,0),(.95,40),(.6,0)]                  # 잘못 썬 줄: 크기, 두께
LAY={1:[(0,0)],2:[(-120,0),(120,0)],3:[(-130,-30),(130,-30),(0,95)],4:[(-135,-5),(140,-60),(25,-55),(0,110)],5:[(-150,-50),(60,-95),(190,-5),(-75,95),(95,100)],
     6:[(-175,-30),(-10,-105),(175,-50),(-100,90),(60,110),(10,0)]}
SLOT=[(0,10),(-190,0),(190,0),(-95,-95),(100,-95),(-100,110),(100,110),(-285,-65),(290,-60),(0,-160)]
def bowl(broth='beef',tops=(),liq='물',rows=(True,True,True),px=580,dot=5):
    """완성 그릇. 완성 그림 크기(1155x1013)에서 겹친 뒤 화면 크기로 줄이고 도트(dot px)로 찍는다"""
    base=Image.open(T+f'broth_{broth}.png').convert('RGBA').resize(FIN.size,Image.LANCZOS)
    m=Image.new('L',FIN.size,0); ImageDraw.Draw(m).ellipse((56,157,1099,754),fill=255); m=m.filter(ImageFilter.GaussianBlur(2))       # 국물이 보이는 자리
    a=np.asarray(base).astype(float); a[...,:3]*=np.array(SOUP.get(liq,(255,)*3))/255; im=Image.fromarray(a.astype('uint8')); at=lambda x,y:(577+(x-577)*.92,458+(y-450)*.86)
    for x,y,k in ((700,200,1),(215,390,2),(720,640,1),(400,400,1),(800,400,2),(560,560,1)): drop(im,piece(k,liq,.9,0,False),*at(x,y),40,6,5,.5)     # 국물 속에 비치는 떡
    for i in sorted(range(9),key=lambda i:SPOT[i][1]):
        x,y,k,f=SPOT[i]; sc,th=(1.0,10) if rows[i%3] else ODD[i]; drop(im,piece(k,liq,sc,th,f),*at(x,y))                          # 줄마다 4단계에서 썬 모양 그대로
    base.paste(im,(0,0),m); im=base                                                         # 그릇 밖으로 나간 부분은 그릇에 가려진다
    n=len(tops); L=LAY.get(n) or SLOT[:n]; tw=350 if n<=3 else 325 if n==4 else 285 if n<=6 else 235
    for k in sorted(range(n),key=lambda k:(tops[k]=='seaweed' and n<=6,L[k][1])):             # 김은 맨 위에 얹는다
        t=Image.open(T+tops[k]+'.png').convert('RGBA'); t=t.crop(t.getbbox()); z=min(tw/t.width,tw*.78/t.height)*(.85 if tops[k]=='seaweed' else 1); drop(im,t.resize((int(t.width*z),int(t.height*z)),Image.LANCZOS),577+L[k][0]*.95,440+L[k][1]*.9,120,12,8)
    o=down(im,px//dot,220); return o.resize((o.width*dot,o.height*dot),Image.NEAREST)
def tteok(d,x,y,w,h,e,hi,lo,ed):
    """기침할 때 튀는 작은 떡 부스러기"""
    d.ellipse((x-1,y-1,x+w+1,y+h+e+1),fill=ed); d.ellipse((x,y,x+w,y+h),fill=hi)
EDGE=(84,56,72)
G0,G1=(173,164,179),(147,137,154); WHT,DK,PK=(253,246,238),(29,17,24),(255,176,176); MD,TG=(92,30,40),(226,96,100)   # 맵 훈장님 색, 입 안
S=2; OX,OY=45,2                                                                             # 맵 그림을 S배로 키움. 그림을 놓는 자리(맵 도트 기준)
def teacher(face):
    """맵의 기니 훈장님(tg.png) 그대로. 눈과 입의 도트만 바꿔 표정을 만든다"""
    im=I('tg').crop((0,0,32,42)); d=ImageDraw.Draw(im); P=lambda c,*q:d.point(q,fill=c)
    if face=='calm': return im
    if face in ('happy','cough'): d.rectangle((10,20,11,21),fill=G1); d.rectangle((21,20,22,21),fill=G1)   # 눈 지우기
    for y in (23,24,25,26): P(WHT,(15,y),(16,y))                                                   # 입 선 지우기
    if face in ('bite','happy'): d.rectangle((8,23,9,23),fill=PK); d.rectangle((23,23,24,23),fill=PK)
    if face=='bite':
        d.rectangle((14,23,18,28),fill=EDGE); d.rectangle((13,24,19,27),fill=EDGE); d.rectangle((14,24,18,27),fill=MD); d.rectangle((15,24,17,24),fill=WHT); d.rectangle((15,27,17,27),fill=TG)
    if face=='happy':
        P(DK,(9,21),(10,20),(11,20),(12,21),(20,21),(21,20),(22,20),(23,21))
        d.rectangle((13,23,19,24),fill=EDGE); d.rectangle((14,25,18,26),fill=EDGE); d.rectangle((14,24,18,24),fill=MD); d.rectangle((15,24,17,24),fill=WHT); d.rectangle((15,25,17,25),fill=TG); P(EDGE,(14,26),(18,26)); P(WHT,(14,26),(18,26))
    if face=='cough':
        P(DK,(9,19),(10,19),(11,20),(10,21),(9,21),(23,19),(22,19),(21,20),(22,21),(23,21))
        d.rectangle((15,23,17,23),fill=EDGE); d.rectangle((14,24,18,24),fill=EDGE); d.rectangle((13,25,19,26),fill=EDGE); d.rectangle((15,24,17,24),fill=MD); d.rectangle((14,25,18,25),fill=MD); d.rectangle((15,25,17,25),fill=TG)
    if face=='hmm':
        P(DK,(9,18),(10,18),(11,19),(12,19),(23,18),(22,18),(21,19),(20,19))
        P(EDGE,(15,23),(16,23),(17,23),(14,24),(18,24))
    return im
def dot_hand(d,x,y):
    """훈장님 손: 동그란 7x7 도트"""
    for j,r in enumerate("..ooo.. .ohhho. ohmmmmo ommmmmo ommmmmo .ommmo. ..ooo..".split()):
        for i,c in enumerate(r):
            if c!='.': d.point((x+i,y+j),fill={'o':EDGE,'h':G0,'m':G1}[c])
CX=(OX+16)*S+S//2
def stage(face,bw):
    im=Image.new('RGBA',(192,108),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((0,64,192,108),fill=(243,236,246)); im.alpha_composite(fade(I('o_camC'),.42),(152,4)); im.alpha_composite(fade(I('o_hay2'),.5),(30,20)); im.alpha_composite(fade(I('o_fenceB'),.62).crop((0,0,192,28)),(0,38))
    def big(f,*a):                                                                          # 맵 도트 크기로 그리고 S배로 키워 얹는다
        l=Image.new('RGBA',(192//S,108//S),(0,0,0,0)); f(l,ImageDraw.Draw(l)); im.alpha_composite(l.resize((l.width*S,l.height*S),Image.NEAREST))
    sh=1 if face=='cough' else 0; big(lambda l,d:l.alpha_composite(teacher(face),(OX,OY+sh)))
    d=ImageDraw.Draw(im); d.rectangle((0,74,192,108),fill=OUT); d.rectangle((0,75,192,108),fill=MID); d.rectangle((0,75,192,75),fill=LITE)
    rnd=np.random.default_rng(8)
    for _ in range(44): x,y=int(rnd.integers(0,188)),int(rnd.integers(78,107)); d.line((x,y,x+int(rnd.integers(3,12)),y),fill=(164,100,60))
    d.ellipse((CX-27,94,CX+30,112),fill=DARK); back=im.resize((W,H),Image.NEAREST); b=bowl(**bw); back.alpha_composite(b,(CX*10-b.width//2,625)); im=Image.new('RGBA',(192,108),(0,0,0,0))
    hi=tuple(int(a*b/255) for a,b in zip((252,240,230),TINT[bw.get('liq','물')])); lo=tuple(int(v*.88) for v in hi); Y0,Y1,YS=(250,214,120),(214,160,70),(128,84,40); m=OX+16; t=OY+sh
    def front(l,d):
        if face=='bite':                                                                    # 숟가락에 떡 한 점, 입으로
            d.line((m+4,t+31,m+13,t+33),fill=YS,width=3); d.line((m+4,t+31,m+13,t+33),fill=Y0); d.ellipse((m-5,t+29,m+5,t+33),fill=YS); d.ellipse((m-4,t+30,m+4,t+32),fill=Y1); d.ellipse((m-3,t+27,m+3,t+31),fill=lo); d.ellipse((m-2,t+27,m+2,t+30),fill=hi); dot_hand(d,m+12,t+30)
    big(front)
    d=ImageDraw.Draw(im); my=(t+25)*S
    if face=='cough':                                                                       # 콜록: 입에서 왼쪽 아래로 나가는 입김과 작은 떡 부스러기
        for c,k in (((204,196,216),1),((252,250,253),0)):
            for x,y,q in ((-17,4,5),(-25,2,6),(-33,6,5),(-27,9,5),(-41,4,3)): d.ellipse((CX+x-q,my+y-q+k,CX+x+q,my+y+q-1+k),fill=c)
        for x,y,w in ((-50,-3,3),(-54,6,2),(-47,12,2),(-60,1,2)): tteok(d,CX+x,my+y,w,w-1,0,hi,lo,OUT)
        for k in (-1,1): d.line((CX+k*27,30,CX+k*33,26),fill=(232,110,50),width=2); d.line((CX+k*28,37,CX+k*35,36),fill=(232,110,50),width=2)
    if face=='happy':
        for x,y,q in ((-34,44,2),(34,20,4),(40,40,2),(-32,16,3)): d.line((CX+x-q,y,CX+x+q,y),fill=(244,178,60)); d.line((CX+x,y-q,CX+x,y+q),fill=(244,178,60)); d.point((CX+x,y),fill=(255,246,214))
    back.alpha_composite(im.resize((W,H),Image.NEAREST)); return back
def scene(face='calm',say=(),end=False,note='',**bw):
    im=Image.new('RGBA',(W,H),(251,238,218,255)); d=ImageDraw.Draw(im)
    for r in range(4):
        for c in range(18):
            x=80+c*116+(58 if r%2 else 0); y=70+r*145
            for a in range(5):
                t=a*2*np.pi/5-np.pi/2; px,py=x+13*np.cos(t),y+13*np.sin(t); d.ellipse((px-9,py-9,px+9,py+9),fill=(246,226,200))
            d.ellipse((x-5,y-5,x+5,y+5),fill=(251,238,218))
    im.alpha_composite(stage(face,bw)); d=ImageDraw.Draw(im)
    R=(173,62,50); DR=(116,46,38); CR=(255,250,236); BN=(74,44,36); Y=(255,200,86); LT=(255,236,196)
    for x in (86,156): d.line((x,0,x,50),fill=(120,66,50),width=4)
    d.rectangle((46,46,196,366),fill=DR); d.rectangle((51,51,191,354),fill=R); d.rectangle((62,62,180,343),outline=(214,110,90),width=3)
    for c,y in (('시',150),('식',252)): d.text((121,y),c,font=F(78),fill=LT,anchor='mm')
    if say:                                                                                 # 말풍선
        for k,c in ((7,BN),(0,CR)): d.rounded_rectangle((250-k,90-k,850+k,370+k),70,fill=c); d.polygon([(790-k,280-k),(985+k*2.5,420+k),(740-k*2,363+k)],fill=c)
        d.rectangle((720,290,815,356),fill=CR)
        for i,t in enumerate(say): d.text((550,230+(i-(len(say)-1)/2)*76),t,font=F(60),fill=BN,anchor='mm')
    if note: d.rounded_rectangle((60,950,760,1040),18,fill=DR); d.rounded_rectangle((60,942,760,1030),18,fill=CR); d.text((410,986),note,font=F(42),fill=BN,anchor='mm')
    if end: d.rounded_rectangle((1545,906,1885,1040),22,fill=DR); d.rounded_rectangle((1545,894,1885,1026),22,fill=Y); d.text((1715,960),'다시 만들기',font=F(52),fill=BN,anchor='mm')
    return im.convert('RGB')
if __name__=='__main__':
    O=sys.argv[1]+'/'; good=dict(broth='beef',tops=('egg','beef','seaweed','green_onion')); bad=dict(broth='milk',tops=('kimchi','sausage','kadaif'),liq='불닭소스',rows=(False,True,False))
    P=[('1. 떡국이 나와요',dict(note='화면을 누르면 한 입 드셔요',**good)),('2. 한 입 크게 앙!',dict(face='bite',**good)),('3. 모두 성공했을 때',dict(face='happy',say=('역시 새해엔','떡국이지 ㅎㅎ'),end=True,**good)),
       ('4. 잘못 만들었으면 콜록콜록 (기침 소리)',dict(face='cough',**bad)),('5. 그다음 평가: 누를 때마다 다음 대사',dict(face='hmm',say=('흠.... 내가 알던','떡국맛이 아닌데...'),note='누르면 다음 말씀',**bad)),('6. 마지막 대사가 끝나면 다시 만들기',dict(face='hmm',say=('떡 크기도','이븐하지 않아'),end=True,**bad))]
    sh=Image.new('RGB',(1980,1820),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,(t,k) in enumerate(P):
        x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),t,font=F(26),fill=(60,40,40)); im=scene(**k); sh.paste(im.resize((960,540),Image.LANCZOS),(x,y+48))
        if i==4: im.save(O+'tteok-taste-big.png')
    sh.save(O+'tteok-taste.png')
