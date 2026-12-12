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
def piece(k,liq,scale,thick,flip,rot=0):
    """완성 그림에서 떡 하나를 잘라 색·크기·두께를 바꾼다. 윤기(흰 부분)는 남긴다"""
    x,y,a,b,r=CUT3[k]; R=a+6; im=FIN.crop((x-R,y-R,x+R,y+R)); Y,X=np.mgrid[-R:R,-R:R]; c,v=np.cos(np.radians(r)),np.sin(np.radians(r))
    q=((X*c+Y*v)/(a-2))**2+((-X*v+Y*c)/(b-2))**2; al=np.clip((1-q)*40,0,1)
    p=np.asarray(im)[...,:3].astype(float); hl=np.clip((p.min(-1)-244)/9,0,1)[...,None]; t=p*np.array(TINT[liq])/255; t=t*(1-hl*.85)+p*hl*.85
    t*=(1-.10*np.clip((q-.55)/.45,0,1))[...,None]                                               # 가장자리를 살짝 어둡게 해서 도톰하게
    top=Image.fromarray(np.dstack([t,al*255]).clip(0,255).astype('uint8')); w=max(int(2*R*scale),8)
    if flip: top=top.transpose(Image.FLIP_LEFT_RIGHT)
    top=top.resize((w,w),Image.LANCZOS).rotate(rot,Image.BICUBIC); o=Image.new('RGBA',(w,w+thick+2),(0,0,0,0)); sd=np.asarray(top).astype(float); sd[...,:3]*=(.86,.80,.74); side=Image.fromarray(sd.astype('uint8'))
    for j in range(thick,0,-2): o.alpha_composite(side,(0,j))
    o.alpha_composite(top); return o
def drop(im,t,cx,cy,dark=90,dy=10,blur=7,al=1.):
    """그림자를 깔고 얹는다. al<1 이면 국물에 잠긴 떡"""
    x,y=int(cx-t.width/2),int(cy-t.height/2); l=Image.new('RGBA',im.size,(0,0,0,0)); m=Image.new('L',im.size,0); m.paste(t.getchannel('A'),(x,y+dy)); m=m.filter(ImageFilter.GaussianBlur(blur))
    l.paste((110,70,40,255),(0,0)+im.size); l.putalpha(m.point(lambda v:int(v*dark/255*al))); im.alpha_composite(l)
    if al<1: t=t.copy(); t.putalpha(t.getchannel('A').point(lambda v:int(v*al)))
    l=Image.new('RGBA',im.size,(0,0,0,0)); l.paste(t,(x,y)); im.alpha_composite(l)
def sink(t,col,part,mix):
    """아래쪽이 국물에 잠긴 것처럼: 세로줄마다 맨 아래 part 만큼 국물색을 입히고 끝을 흐린다"""
    a=np.asarray(t).astype(float).copy(); h=a.shape[0]; Y=np.arange(h)[:,None]; on=a[...,3]>60; bot=np.where(on.any(0),h-1-on[::-1].argmax(0),0)
    k=np.clip(1-(bot-Y)/(h*part),0,1)*on; a[...,:3]=a[...,:3]*(1-k*mix)[...,None]+np.array(col)*(k*mix)[...,None]; a[...,3]*=1-np.clip(k*1.6-.6,0,1)*mix
    return Image.fromarray(a.clip(0,255).astype('uint8'))
# 떡 자리 (x,y, 쓸 조각, 뒤집기, 잠김: 1=떠 있음, .8=아래 반이 잠김, 그보다 작으면 푹 잠김). 국물이 보이는 자리를 남긴다
# 배치 4종. 게임에서는 판마다 하나를 무작위로 고르고, 그 판이 끝날 때까지 바꾸지 않는다. 맨 끝 숫자는 돌리는 각도
SPOTS=[[(420,232,2,0,1,0),(655,215,1,0,.5,0),(850,272,0,1,.8,0),(225,375,0,0,.8,0),(985,395,2,1,1,0),(400,345,2,0,1,0),(735,330,1,0,1,0),(330,545,1,0,1,0),
        (905,540,1,0,.8,0),(500,520,2,0,.5,0),(475,660,2,0,.8,0),(690,545,0,1,1,0),(735,668,1,0,1,0)],
       [(300,285,1,0,1,20),(520,222,0,0,.8,-30),(735,232,2,0,1,15),(930,330,1,1,.5,0),(190,440,2,1,.8,10),(430,360,0,1,1,25),(800,390,2,0,1,-20),(1000,470,0,0,1,15),
        (270,580,0,1,.5,0),(440,590,2,0,1,-25),(860,590,1,0,1,12),(620,560,1,0,.8,30),(610,690,2,1,1,20)],
       [(340,250,0,0,.5,10),(560,235,2,1,1,10),(790,245,1,0,.8,-15),(955,340,0,1,1,-20),(250,350,1,1,1,0),(700,350,0,0,1,40),(170,480,0,0,.8,-25),(400,480,2,0,1,20),
        (1000,500,2,0,.8,25),(800,520,1,1,1,-10),(350,620,1,0,1,-18),(560,640,0,1,.5,0),(790,660,2,0,1,-30)],
       [(380,245,1,1,.8,12),(610,210,0,1,1,30),(890,285,2,0,1,28),(220,345,2,0,1,-15),(760,310,2,1,.5,0),(470,345,1,0,1,-25),(985,430,0,0,.8,0),(310,480,0,1,.8,-20),
        (840,450,0,0,1,-30),(220,560,1,0,1,22),(480,600,0,0,1,35),(930,600,1,1,.5,0),(700,640,1,0,1,-14)]]
ODD=[(1.0,42),(.42,0),(.72,6),(.36,0),(.95,44),(.5,0),(.4,0),(.9,38),(.6,0)]                   # 잘못 썬 줄: 크기, 두께
C=lambda n:Image.open(os.path.dirname(os.path.abspath(__file__))+'/cooked/'+n+'.png')
# 고명 하나 = 조리 후 조각 [(그림, 가로 크기, dx, dy, 기울기)]
COOK={'beef':[('beef1',124,46,-48,0),('beef0',122,-66,-30,0),('beef2',128,48,42,0),('beef3',116,-58,58,0)],'clam':[('clam',235,0,0,-8)],'sausage':[('sausage',160,-40,22,0),('sausage',150,52,-24,24)],
      'corn_cheese_tteok':[('corn_cheese_tteok',200,0,0,0)],'egg':[('egg',285,0,0,0)],'kimchi':[('kimchi1',175,46,28,0),('kimchi0',180,-42,-18,0)],'seaweed':[('seaweed',205,0,0,0)],'kadaif':[('kadaif',250,0,0,0)],
      'green_onion':[('onion1',84,-78,14,0),('onion0',82,-8,-22,0),('onion3',80,-22,44,0),('onion2',84,66,10,0),('onion1',74,104,-62,30)]}
WANT={'beef':'LRCF','clam':'LRCF','sausage':'RLFC','corn_cheese_tteok':'RLFC','egg':'RLCF','kimchi':'LRFC','kadaif':'CRLF','seaweed':'CFRL','green_onion':'FCRL'}   # 좋아하는 자리 순서
AT={'L':(470,430),'R':(695,415),'C':(580,355),'F':(590,505)}                                    # 왼쪽, 오른쪽, 가운데 위, 앞. 서로 겹칠 만큼 가깝다
SOAK={'beef':(.22,.45),'clam':(.24,.8),'corn_cheese_tteok':(.24,.8),'sausage':(.2,.6),'kimchi':(.2,.45),'egg':(.12,.35),'kadaif':(.15,.4)}  # 국물에 잠기는 높이, 진하기
BIG={'clam':1.28,'corn_cheese_tteok':1.28}                                                  # 고명 크기. 기본 1.13배, 알아보기 어려운 것은 더 크게
RIM={'beef':(84,50,40),'clam':(120,84,60),'corn_cheese_tteok':(176,120,44),'sausage':(150,52,50)}     # 국물에 묻히지 않게 두르는 얇은 테두리 색
def rim(t,col):
    m=Image.new('L',(t.width+10,t.height+10),0); m.paste(t.getchannel('A'),(5,5)); e=Image.new('RGBA',m.size,col+(255,)); e.putalpha(m.filter(ImageFilter.MaxFilter(7))); e.alpha_composite(t,(5,5)); return e
ODDFOOD=['kadaif','sausage','corn_cheese_tteok','kimchi']; ORDER=ODDFOOD+['clam','beef','egg','seaweed','green_onion']
def visible(tops):
    """국물 위에 보일 고명 (최대 4종). 넷을 넘으면 웃긴 재료부터. 마늘은 국물에 흩어지므로 세지 않는다"""
    t=[k for k in ORDER if k in tops]; return t[:4]
def broth_fx(im,broth,tops,liq):
    """국물 변화: 떡에서 밴 색, 김치 국물, 마늘 알갱이, 녹은 치즈, 카다이프 가닥"""
    k=np.array(SOUP.get(liq,(255,)*3))/255
    if 'kimchi' in tops: k=k*np.array((255,214,178))/255
    a=np.asarray(im).astype(float); a[...,:3]*=k; im=Image.fromarray(a.clip(0,255).astype('uint8')); rnd=np.random.default_rng(4)
    def scat(n,f,r=1.):
        for _ in range(n): t=rnd.uniform(0,6.283); q=np.sqrt(rnd.uniform(.12,1))*r; f(577+470*q*np.cos(t),455+255*q*np.sin(t))
    l=Image.new('RGBA',im.size,(255,240,186,0)); d=ImageDraw.Draw(l)
    if 'corn_cheese_tteok' in tops:
        for cx,cy,w in ((720,560,190),(900,430,120),(420,300,130)): d.ellipse((cx-w,cy-w*.3,cx+w,cy+w*.3),fill=(255,240,186,150)); d.ellipse((cx-w*.6,cy-w*.12,cx+w*.8,cy+w*.36),fill=(255,247,214,170))
        l=l.filter(ImageFilter.GaussianBlur(9)); d=ImageDraw.Draw(l)
    if 'kimchi' in tops: scat(26,lambda x,y:(lambda r:d.ellipse((x-r,y-r*.6,x+r,y+r*.6),fill=(226,92,44,170)))(rnd.uniform(5,13)))
    if 'kadaif' in tops: scat(22,lambda x,y:(lambda t:d.line((x,y,x+46*np.cos(t),y+24*np.sin(t)),fill=(222,160,70,230),width=7))(rnd.uniform(0,3.14)))
    im.alpha_composite(l); return im
def bowl(broth='beef',tops=(),liq='물',rows=(True,True,True),px=580,dot=5,pat=0):
    """완성 그릇. 완성 그림 크기(1155x1013)에서 겹친 뒤 화면 크기로 줄이고 도트(dot px)로 찍는다"""
    base=Image.open(T+f'broth_{broth}.png').convert('RGBA').resize(FIN.size,Image.LANCZOS)
    m=Image.new('L',FIN.size,0); ImageDraw.Draw(m).ellipse((56,157,1099,754),fill=255); m=m.filter(ImageFilter.GaussianBlur(2))       # 국물이 보이는 자리
    im=broth_fx(base,broth,tops,liq); gar=0; SPOT=SPOTS[pat]; soup=np.asarray(im)[560:640,500:700,:3].reshape(-1,3).mean(0)*.94       # 국물색
    for i in sorted(range(len(SPOT)),key=lambda i:(SPOT[i][4]>=.8,SPOT[i][1])):                # 잠긴 떡 먼저, 그다음 뒤에서 앞으로
        if SPOT[i][4]>=.8 and not gar and 'garlic' in tops:                                          # 다진 마늘은 떡 사이 국물에 흩어진다 (위쪽 떡보다 먼저)
            gar=1; rnd=np.random.default_rng(9)
            for j in range(64): t=j*2.4; q=np.sqrt((j+2)/66)*.95; g=C(f'garlic{j%4}').convert('RGBA'); z=rnd.uniform(.5,.75); drop(im,g.resize((int(g.width*z),int(g.height*z))),577+490*q*np.cos(t),455+270*q*np.sin(t),90,4,3)
        x,y,k,f,al,ro=SPOT[i]; sc,th=(.93,10) if rows[i%3] else ODD[i%9]; t=piece(k,liq,sc,th if al==1 else 0,f,ro)
        if al==.8: t=sink(t,soup,.6,.8)
        drop(im,t,x,y,95 if al==1 else 40,9,7,1 if al==.8 else al)
    base.paste(im,(0,0),m); im=base                                                         # 그릇 밖으로 나간 부분은 그릇에 가려진다
    vis=visible(tops); free=list('LRCF'); put={}
    if len(vis)==1 and vis[0]!='green_onion': put[vis[0]]=(577,425)                          # 하나뿐이면 한가운데
    else:
        for k in vis: q=next(c for c in WANT[k] if c in free); free.remove(q); put[k]=AT[q]
        if put: mx=577-sum(v[0] for v in put.values())/len(put); my=425-sum(v[1] for v in put.values())/len(put); put={k:(v[0]+mx,v[1]+my) for k,v in put.items()}   # 전체를 가운데로
    for k in sorted(vis,key=lambda k:(('seaweed','green_onion').index(k)+1 if k in ('seaweed','green_onion') else 0,put[k][1])):            # 김과 대파는 맨 위에 얹는다
        z=BIG.get(k,1.13)
        for n,w,dx,dy,r in COOK[k]:
            w,dx,dy=round(w*z),dx*z,dy*z
            t=C(n).convert('RGBA'); t=t.resize((w,round(t.height*w/t.width)),Image.LANCZOS)
            if k=='beef':                                                                   # 작게 줄여도 깍둑 모양이 보이게 밝기 차이만 키운다 (갈색은 그대로)
                a=np.asarray(t).astype(float).copy(); g=a[...,:3].mean(-1,keepdims=True); a[...,:3]*=((g-112)*1.6+112).clip(30,235)/g.clip(1); t=Image.fromarray(a.clip(0,255).astype('uint8'))
            if k in RIM: t=rim(t,RIM[k])
            if r: t=t.rotate(r,Image.BICUBIC,expand=True)
            if k in SOAK: t=sink(t,soup,*SOAK[k])
            drop(im,t,put[k][0]+dx,put[k][1]+dy,75,8,9)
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
    if face in ('happy','cough','wince','think'): d.rectangle((10,20,11,21),fill=G1); d.rectangle((21,20,22,21),fill=G1)   # 눈 지우기
    for y in (23,24,25,26): P(WHT,(15,y),(16,y))                                                   # 입 선 지우기
    if face in ('bite','happy','chew1','chew2','think'): d.rectangle((8,23,9,23),fill=PK); d.rectangle((23,23,24,23),fill=PK)
    if face=='bite':
        d.rectangle((14,23,18,28),fill=EDGE); d.rectangle((13,24,19,27),fill=EDGE); d.rectangle((14,24,18,27),fill=MD); d.rectangle((15,24,17,24),fill=WHT); d.rectangle((15,27,17,27),fill=TG)
    if face=='happy':
        P(DK,(9,21),(10,20),(11,20),(12,21),(20,21),(21,20),(22,20),(23,21))
        d.rectangle((13,23,19,24),fill=EDGE); d.rectangle((14,25,18,26),fill=EDGE); d.rectangle((14,24,18,24),fill=MD); d.rectangle((15,24,17,24),fill=WHT); d.rectangle((15,25,17,25),fill=TG); P(EDGE,(14,26),(18,26)); P(WHT,(14,26),(18,26))
    if face in ('cough','wince'): P(DK,(9,19),(10,19),(11,20),(10,21),(9,21),(23,19),(22,19),(21,20),(22,21),(23,21))
    if face=='cough':
        d.rectangle((15,23,17,23),fill=EDGE); d.rectangle((14,24,18,24),fill=EDGE); d.rectangle((13,25,19,26),fill=EDGE); d.rectangle((15,24,17,24),fill=MD); d.rectangle((14,25,18,25),fill=MD); d.rectangle((15,25,17,25),fill=TG)
    if face=='wince': P(EDGE,(15,24),(16,24),(17,24))
    if face=='chew1': P(EDGE,(14,23),(15,24),(16,24),(17,24),(18,23))                           # 오물오물: 다문 입이 좌우·위아래로 움직인다
    if face=='chew2': P(EDGE,(14,25),(15,25),(16,25),(17,24)); d.rectangle((7,23,9,24),fill=PK)
    if face=='think': P(DK,(9,21),(10,21),(11,21),(12,21),(20,21),(21,21),(22,21),(23,21)); P(EDGE,(15,24),(16,24),(17,24))   # 눈 감고 맛보기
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
    up=face.endswith('^'); face=face.rstrip('^'); sh=1 if face=='cough' else -1 if up else 0;       # 이름 뒤 ^ = 몸이 한 칸 올라간 모습
    big(lambda l,d:l.alpha_composite(teacher(face),(OX,OY+sh)))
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
    items=['broth_'+bw.get('broth','beef')]+list(bw.get('tops',()))                        # 넣은 재료: 고른 것만, 정답 표시는 없음
    x0,y0=60,778; w=24+6*112; d.rounded_rectangle((x0,y0+8,x0+w,y0+160+(len(items)>6)*112-12+8),18,fill=DARK); d.rounded_rectangle((x0,y0,x0+w,y0+160+(len(items)>6)*112-12),18,fill=CR)
    d.text((x0+22,y0+24),'넣은 재료',font=F(28),fill=(150,96,70),anchor='lm')
    for i,n in enumerate(items):
        t=Image.open(T+n+'.png').convert('RGBA'); t=t.crop(t.getbbox()); z=min(92/t.width,78/t.height); t=t.resize((int(t.width*z),int(t.height*z)),Image.LANCZOS); cx,cy=x0+68+i%6*112,y0+92+i//6*112
        d.rounded_rectangle((cx-51,cy-46,cx+51,cy+46),14,fill=(246,226,196)); im.paste(t,(cx-t.width//2,cy-t.height//2),t)
    if note: d.rounded_rectangle((1545,948,1885,1030),18,fill=DR); d.rounded_rectangle((1545,940,1885,1020),18,fill=CR); d.text((1715,979),note,font=F(38),fill=BN,anchor='mm')
    if end: d.rounded_rectangle((1545,906,1885,1040),22,fill=DR); d.rounded_rectangle((1545,894,1885,1026),22,fill=Y); d.text((1715,960),'다시 만들기',font=F(52),fill=BN,anchor='mm')
    return im.convert('RGB')
if __name__=='__main__':
    O=sys.argv[1]+'/'; good=dict(broth='beef',tops=('egg','beef','seaweed','green_onion')); bad=dict(broth='milk',tops=('kimchi','sausage','kadaif'),liq='불닭소스',rows=(False,True,False))
    P=[('1. 떡국이 나와요',dict(note='누르면 한 입!',**good)),('2. 한 입 크게 앙!',dict(face='bite',**good)),('3. 모두 성공했을 때',dict(face='happy',say=('역시 새해엔','떡국이지 ㅎㅎ'),end=True,**good)),
       ('4. 잘못 만들었으면 콜록콜록 (기침 소리)',dict(face='cough',**bad)),('5. 그다음 평가: 누를 때마다 다음 대사',dict(face='hmm',say=('흠.... 내가 알던','떡국맛이 아닌데...'),note='누르면 다음 말씀',**bad)),('6. 마지막 대사가 끝나면 다시 만들기',dict(face='hmm',say=('떡 크기도','이븐하지 않아'),end=True,**bad))]
    sh=Image.new('RGB',(1980,1820),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,(t,k) in enumerate(P):
        x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),t,font=F(26),fill=(60,40,40)); im=scene(**k); sh.paste(im.resize((960,540),Image.LANCZOS),(x,y+48))
        if i==4: im.save(O+'tteok-taste-big.png')
    sh.save(O+'tteok-taste.png')
