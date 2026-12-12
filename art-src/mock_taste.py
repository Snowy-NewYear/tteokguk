# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_taste.py 저장폴더
# 시식 장면. 그릇·고명은 사용자가 보내 준 그림(toned/)을 도트 크기로 줄여서 쓴다
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from mock_pound import I, F, W, H, K, OUT, DARK, MID, LITE, DOUGH
from mock_slice import fade
T=os.path.dirname(os.path.abspath(__file__))+'/toned/'; EDGE=(84,56,72); BW=50
def down(im,w,colors):
    """그림을 가로 w칸 도트로 줄이고 색 수를 정리한다"""
    im=im.convert('RGBA'); im=im.crop(im.getbbox()); h=round(im.height*w/im.width); a=np.asarray(im).astype('float32'); a[...,:3]*=a[...,3:]/255
    r=np.stack([np.asarray(Image.fromarray(a[...,k]).resize((w,h),Image.BOX)) for k in range(4)],-1); al=r[...,3]
    rgb=Image.fromarray((r[...,:3]/np.maximum(al,1)[...,None]*255).clip(0,255).astype('uint8')).quantize(colors,dither=0).convert('RGB')
    return Image.fromarray(np.dstack([np.asarray(rgb),np.where(al>120,255,0).astype('uint8')]))
def rim(im,col):
    """바깥에 한 칸 테두리"""
    o=Image.new('RGBA',(im.width+2,im.height+2),(0,0,0,0)); m=im.getchannel('A'); c=Image.new('RGBA',im.size,col+(255,))
    for dx,dy in ((0,1),(2,1),(1,0),(1,2)): o.paste(c,(dx,dy),m)
    o.alpha_composite(im,(1,1)); return o
LAY={1:[(0,0)],2:[(-6,0),(6,0)],3:[(0,-3),(-6,3),(6,3)],4:[(0,-4),(-7,0),(7,0),(0,4)],5:[(-5,-4),(5,-4),(-9,1),(9,1),(0,4)]}
SLOT=[(0,0),(-9,0),(9,0),(-5,-6),(5,-6),(-5,5),(5,5),(-14,-4),(14,-4),(0,-9)]
def tteok(d,x,y,w,h,e,hi,lo,ed):
    """국물에 잠긴 떡 한 조각. 테두리는 옅게"""
    d.ellipse((x-1,y-1,x+w+1,y+h+e+1),fill=ed); d.ellipse((x,y+e,x+w,y+h+e),fill=lo); d.ellipse((x,y,x+w,y+h),fill=hi)
def bowl(broth='beef',tops=(),liq='물',rows=(True,True,True)):
    im=down(Image.open(T+f'broth_{broth}.png'),BW,20); d=ImageDraw.Draw(im); hi,lo=DOUGH[liq]
    sea=tuple(int(v) for v in np.asarray(im)[26:30,20:32,:3].mean((0,1))); ed=tuple(int(a*.45+b*.55*.72) for a,b in zip(lo,sea))
    P=[(14,8),(27,8),(5,13),(37,13),(4,20),(38,20),(10,26),(31,26),(21,28)]                 # 떡 자리: 가장자리를 따라 둥글게
    ODD=[(9,5,2),(3,2,0),(6,3,0),(3,2,0),(10,5,3),(4,2,0),(3,2,0),(9,5,2),(5,3,0)]
    for i,(x,y) in enumerate(P):
        w,h,e=(7,4,0) if rows[i%3] else ODD[i]                                             # 줄마다 4단계에서 썬 모양 그대로
        tteok(d,x+(7-w)//2,y-e//2,w,h,e,hi,lo,ed)
    n=len(tops); L=LAY.get(n) or SLOT[:n]; tw=12 if n<=5 else 10
    for k in sorted(range(n),key=lambda k:L[k][1]):
        t=down(Image.open(T+tops[k]+'.png'),tw,9); x=25+L[k][0]-t.width//2; y=19+L[k][1]-t.height//2
        s=Image.new('RGBA',t.size,tuple(int(v*.62) for v in sea)+(255,)); s.putalpha(t.getchannel('A').point(lambda v:130 if v else 0)); im.alpha_composite(s,(x,y+1)); im.alpha_composite(t,(x,y))
    return rim(im,(88,84,128))
G0,G1,G2=(173,164,179),(147,137,154),(122,112,130); WH0,WH1=(255,250,244),(238,226,222); DK=(29,17,24); PK=(255,176,176)   # 맵 훈장님 색
B0,B1,B2,B3=(220,230,246),(190,207,232),(142,166,202),(96,120,156)
def ell(d,x,y,rx,ry,c,o=EDGE):
    if o: d.ellipse((x-rx-1,y-ry-1,x+rx+1,y+ry+1),fill=o)
    d.ellipse((x-rx,y-ry,x+rx,y+ry),fill=c)
def paw(d,x,y,r=7):
    """훈장님 손: 털 색에 윗면만 살짝 밝게"""
    ell(d,x,y,r,r,G1); d.arc((x-r+1,y-r+1,x+r-1,y+r-1),190,340,fill=G0,width=2)
def teacher(im,cx,face):
    """기니 훈장님 얼굴 크게. 맵의 tg.png 특징(정자관, 회색 얼굴에 흰 줄, 분홍 코, 하늘색 한복)을 같은 색으로 옮겼다"""
    d=ImageDraw.Draw(im); dy=2 if face=='cough' else 0
    ell(d,cx,98,45,36,B1); d.pieslice((cx-45,62,cx+45,134),120,240,fill=B2); d.polygon([(cx-11,62),(cx+11,62),(cx,82)],fill=WH0); d.line((cx-12,62,cx,84),fill=B3,width=2); d.line((cx+12,62,cx,84),fill=B3,width=2)
    for s in (-1,1): ell(d,cx+s*33,27+dy,10,9,G1); ell(d,cx+s*34,27+dy,6,5,G0,None)
    h=Image.new('RGBA',im.size,(0,0,0,0)); q=ImageDraw.Draw(h)                                # 머리: 아래가 통통한 모양
    for k,c in ((1,EDGE),(0,G1)): q.ellipse((cx-32-k,14+dy-k,cx+32+k,62+dy+k),fill=c); q.ellipse((cx-36-k,30+dy-k,cx+36+k,66+dy+k),fill=c)
    q.ellipse((cx-32,14+dy,cx+32,62+dy),fill=G1)
    q.polygon([(cx-6,15+dy),(cx+6,15+dy),(cx+8,36+dy),(cx+18,50+dy),(cx-18,50+dy),(cx-8,36+dy)],fill=WH0); q.ellipse((cx-20,41+dy,cx+20,65+dy),fill=WH0); q.arc((cx-35,31+dy,cx+35,65+dy),20,75,fill=G2,width=2)
    im.alpha_composite(h); d=ImageDraw.Draw(im)
    HB,HC=(34,30,44),(78,72,98)                                                             # 정자관
    for k,c in ((1,EDGE),(0,HB)):
        for s in (-1,1): d.rectangle((cx+s*13-7-k,1+dy-k,cx+s*13+7+k,12+dy),fill=c)
        d.rectangle((cx-22-k,8+dy-k,cx+22+k,20+dy+k),fill=c); d.rectangle((cx-26-k,19+dy-k,cx+26+k,22+dy+k),fill=c)
    for j,y in enumerate((11,15)):
        for x in range(cx-20+j*2,cx+21,4): d.rectangle((x,y+dy,x+1,y+dy),fill=HC)
    ey=38+dy
    for s in (-1,1): ell(d,cx+s*28,50+dy,5,3,PK,None)
    for s in (-1,1):                                                                        # 눈썹과 눈
        x=cx+s*19
        if face in ('calm','bite'): d.ellipse((x-3,ey-3,x+3,ey+4),fill=DK); d.rectangle((x-1,ey-2,x,ey-1),fill=WH0)
        if face=='bite': d.line((x-4,ey-8,x,ey-9),fill=DK,width=2); d.line((x,ey-9,x+4,ey-8),fill=DK,width=2)
        if face=='happy': d.arc((x-5,ey-3,x+5,ey+7),180,360,fill=DK,width=2)
        if face=='cough':
            for yy in (ey-4,ey+4): d.line((x+s*5,yy,x-s*3,ey),fill=DK,width=2)
            d.line((x-s*6,ey-6,x+s*5,ey-10),fill=DK,width=2)
        if face=='hmm': d.ellipse((x-3,ey-3,x+3,ey+4),fill=DK); d.rectangle((x-4,ey-4,x+4,ey-1),fill=G1); d.rectangle((x-1,ey,x,ey),fill=WH0); d.line((x-s*6,ey-3,x+s*6,ey-8),fill=DK,width=3)
    ny=45+dy; d.polygon([(cx-5,ny-2),(cx+5,ny-2),(cx+2,ny+2),(cx-2,ny+2)],fill=(238,154,162)); d.line((cx-3,ny-2,cx+1,ny-2),fill=(255,206,208))
    MD,TG=(92,30,40),(226,96,100)
    if face=='calm': d.line((cx,ny+3,cx,ny+6),fill=EDGE); d.arc((cx-8,ny+1,cx,ny+9),20,160,fill=EDGE); d.arc((cx,ny+1,cx+8,ny+9),20,160,fill=EDGE)
    if face in ('bite','happy'):                                                            # 쩍 벌린 입 / 활짝 웃는 입
        w,t,b=(13,49,64) if face=='bite' else (12,50,62); m=Image.new('RGBA',im.size,(0,0,0,0)); q=ImageDraw.Draw(m)
        if face=='bite': q.ellipse((cx-w,t,cx+w,b),fill=MD); q.ellipse((cx-8,b-6,cx+8,b+4),fill=TG); sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).ellipse((cx-w,t,cx+w,b),fill=255)
        else: q.pieslice((cx-w,t-12,cx+w,b),0,180,fill=MD); q.ellipse((cx-7,b-6,cx+7,b+4),fill=TG); sh=Image.new('L',im.size,0); ImageDraw.Draw(sh).pieslice((cx-w,t-12,cx+w,b),0,180,fill=255)
        o=Image.new('RGBA',im.size,(0,0,0,0)); o.paste(m,(0,0),sh); r=rim(o,EDGE); im.alpha_composite(r.crop((1,1,r.width-1,r.height-1))); d=ImageDraw.Draw(im)
        tt=t+1 if face=='bite' else t; d.rectangle((cx-3,tt,cx+3,tt+3),fill=WH0); d.line((cx,tt,cx,tt+3),fill=WH1)
    if face=='cough':                                                                       # 아래로 휜 입
        pts=[(cx-14,62+dy),(cx-9,54+dy),(cx,51+dy),(cx+9,54+dy),(cx+14,62+dy),(cx+7,59+dy),(cx,58+dy),(cx-7,59+dy)]
        d.polygon(pts,fill=MD,outline=EDGE); d.line((cx-5,57+dy,cx+5,57+dy),fill=TG,width=2)
    if face=='hmm': d.arc((cx-9,53,cx+9,67),200,340,fill=EDGE,width=2)
CX=122
def stage(face,bw):
    im=Image.new('RGBA',(192,108),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((0,64,192,108),fill=(243,236,246)); im.alpha_composite(fade(I('o_camC'),.42),(152,4)); im.alpha_composite(fade(I('o_hay2'),.5),(30,20)); im.alpha_composite(fade(I('o_fenceB'),.62).crop((0,0,192,28)),(0,38))
    teacher(im,CX,face); d=ImageDraw.Draw(im)
    if face=='hmm': paw(d,CX+37,60)                                                          # 턱 옆에 손을 괴고
    d.rectangle((0,74,192,108),fill=OUT); d.rectangle((0,75,192,108),fill=MID); d.rectangle((0,75,192,75),fill=LITE)
    rnd=np.random.default_rng(8)
    for _ in range(44): x,y=int(rnd.integers(0,188)),int(rnd.integers(78,107)); d.line((x,y,x+int(rnd.integers(3,12)),y),fill=(164,100,60))
    d.ellipse((CX-25,96,CX+28,110),fill=DARK); b=bowl(**bw); im.alpha_composite(b,(CX-b.width//2,108-b.height+4)); d=ImageDraw.Draw(im)
    if face!='bite':
        for s in (-1,1):
            if not (face=='hmm' and s>0): paw(d,CX+s*38,76)                                  # 상 위에 올린 손
    hi,lo=DOUGH[bw.get('liq','물')]; Y0,Y1,YS=(250,214,120),(214,160,70),(128,84,40)
    if face=='bite':                                                                        # 큰 숟가락 + 떡 한 점
        paw(d,CX-38,76); d.line((CX+9,62,CX+32,69),fill=YS,width=5); d.line((CX+10,62,CX+32,69),fill=Y0,width=2); ell(d,CX,61,11,4,Y1,YS); d.arc((CX-11,57,CX+11,65),20,160,fill=Y0); tteok(d,CX-7,54,13,6,2,hi,lo,OUT); paw(d,CX+36,70)
    ST=(255,255,255,170); o=Image.new('RGBA',im.size,(0,0,0,0)); q=ImageDraw.Draw(o)         # 김
    if face in ('calm','bite','happy'):
        for x,y in ((CX-16,66),(CX+17,64)):
            for k in range(11): q.rectangle((x+round(1.6*np.sin(k*.9)),y-k,x+1+round(1.6*np.sin(k*.9)),y-k),fill=ST)
    im.alpha_composite(o); d=ImageDraw.Draw(im)
    if face=='cough':                                                                       # 콜록: 입김과 튀는 떡 부스러기
        for x,y,r in ((CX-25,66,6),(CX-33,62,5),(CX-41,66,4),(CX-30,69,5)): ell(d,x,y,r,r-1,(214,206,222),None)
        for x,y,r in ((CX-25,65,5),(CX-33,61,4),(CX-41,65,3),(CX-30,68,4)): ell(d,x,y,r,r-1,(252,250,253),None)
        for x,y,w in ((CX-49,58,3),(CX-53,67,2),(CX-46,72,2)): tteok(d,x,y,w,w-1,0,hi,lo,OUT)
        for s in (-1,1): d.line((CX+s*45,22,CX+s*50,18),fill=(232,110,50),width=2); d.line((CX+s*47,30,CX+s*53,29),fill=(232,110,50),width=2)
    if face=='happy':
        for x,y,r in ((70,60,3),(162,14,4),(168,32,2),(74,50,2)): d.line((x-r,y,x+r,y),fill=(244,178,60)); d.line((x,y-r,x,y+r),fill=(244,178,60)); d.point((x,y),fill=(255,246,214))
    return im.resize((W,H),Image.NEAREST)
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
        for k,c in ((7,BN),(0,CR)): d.rounded_rectangle((226-k,70-k,744+k,340+k),70,fill=c); d.polygon([(690-k,262-k),(826+k*2.2,352+k),(650-k*2,333+k)],fill=c)
        d.rectangle((630,262,715,326),fill=CR)
        for i,t in enumerate(say): d.text((485,205+(i-(len(say)-1)/2)*76),t,font=F(54),fill=BN,anchor='mm')
    if note: d.rounded_rectangle((60,950,760,1040),18,fill=DR); d.rounded_rectangle((60,942,760,1030),18,fill=CR); d.text((410,986),note,font=F(42),fill=BN,anchor='mm')
    if end: d.rounded_rectangle((1520,906,1880,1040),22,fill=DR); d.rounded_rectangle((1520,894,1880,1026),22,fill=Y); d.text((1700,960),'다시 만들기',font=F(54),fill=BN,anchor='mm')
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
