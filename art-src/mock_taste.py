# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_taste.py 저장폴더
# 시식 장면. 그릇·고명은 사용자가 보내 준 그림(toned/)을 도트 크기로 줄여서 쓴다
import os, sys
import numpy as np
from PIL import Image, ImageDraw
from mock_pound import I, F, hand, W, H, K, OUT, DARK, MID, LITE, DOUGH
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
def teacher(face):
    """맵의 기니 훈장님. 표정만 바꾼다"""
    im=I('tg').crop((0,0,32,42)); d=ImageDraw.Draw(im); G,DK=(147,137,154),(29,17,24)
    if face in ('happy','eat'):
        d.rectangle((10,20,11,21),fill=G); d.rectangle((20,20,21,21),fill=G)
        for x in (9,20): d.point([(x,21),(x+1,20),(x+2,20),(x+3,21)] if face=='happy' else [(x,20),(x+1,21),(x+2,21),(x+3,20)],fill=DK)
        for x in (8,22): d.rectangle((x,23,x+1,23),fill=(255,176,176))
    if face=='hmm':
        d.line((9,18,11,17),fill=EDGE); d.line((20,17,23,19),fill=EDGE); d.rectangle((20,20,21,20),fill=G)
    return im
def stage(face,bite,bw):
    im=Image.new('RGBA',(W//K,81),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rectangle((0,44,192,81),fill=(243,236,246)); im.alpha_composite(fade(I('o_camC'),.42),(150,-10)); im.alpha_composite(fade(I('o_hay2'),.5),(28,4)); im.alpha_composite(fade(I('o_fenceB'),.62).crop((0,0,192,28)),(0,19))
    im.alpha_composite(teacher(face),(80,1))
    d.rectangle((0,46,192,81),fill=OUT); d.rectangle((0,47,192,81),fill=MID); d.rectangle((0,47,192,47),fill=LITE)           # 상
    rnd=np.random.default_rng(8)
    for _ in range(44): x,y=int(rnd.integers(0,188)),int(rnd.integers(50,80)); d.line((x,y,x+int(rnd.integers(3,12)),y),fill=(164,100,60))
    d.ellipse((73,68,123,82),fill=(146,84,52))
    b=bowl(**bw); im.alpha_composite(b,(96-b.width//2,81-b.height)); d=ImageDraw.Draw(im)
    GR=((173,164,179),(147,137,154)); Y0,Y1,YS=(250,214,120),(214,160,70),(128,84,40)
    if bite:                                                                                 # 숟가락을 입으로
        hi,lo=DOUGH[bw.get('liq','물')]
        d.line((100,27,112,30),fill=YS,width=3); d.line((101,27,112,30),fill=Y0); d.ellipse((92,24,102,29),fill=YS); d.ellipse((93,25,101,28),fill=Y1); d.ellipse((94,23,100,26),fill=hi); d.line((95,26,99,26),fill=lo); hand(d,107,27,GR)
    else:
        d.line((139,62,160,62),fill=YS,width=3); d.line((139,62,160,62),fill=Y0); d.ellipse((129,58,141,66),fill=YS); d.ellipse((130,59,140,65),fill=Y0); d.ellipse((132,60,139,64),fill=Y1)
    if face=='hmm':                                                                          # 땀방울
        for j,(u,v) in enumerate(((0,0),(0,0),(-1,1),(-1,1),(0,0))): d.line((111+u,14+j,111+v,14+j),fill=(112,168,222))
        d.point((111,16),fill=(230,244,255))
    if face=='happy':
        for x,y,r in ((72,12,3),(119,9,3),(125,21,2),(66,24,2)): d.line((x-r,y,x+r,y),fill=(244,178,60)); d.line((x,y-r,x,y+r),fill=(244,178,60)); d.point((x,y),fill=(255,246,214))
    return im.resize((W,810),Image.NEAREST)
def scene(face='calm',bite=False,say='',who=True,more=True,end=False,**bw):
    im=Image.new('RGBA',(W,H),(251,238,218,255)); d=ImageDraw.Draw(im)
    for r in range(3):
        for c in range(18):
            x=80+c*116+(58 if r%2 else 0); y=70+r*145
            for a in range(5):
                t=a*2*np.pi/5-np.pi/2; px,py=x+13*np.cos(t),y+13*np.sin(t); d.ellipse((px-9,py-9,px+9,py+9),fill=(246,226,200))
            d.ellipse((x-5,y-5,x+5,y+5),fill=(251,238,218))
    im.alpha_composite(stage(face,bite,bw)); d=ImageDraw.Draw(im)
    R=(173,62,50); DK=(116,46,38); CR=(255,247,228); BN=(74,44,36); Y=(255,200,86); LT=(255,236,196)
    for x in (146,226): d.line((x,0,x,60),fill=(120,66,50),width=4)
    d.rectangle((96,56,276,434),fill=DK); d.rectangle((102,62,270,418),fill=R); d.rectangle((114,74,258,406),outline=(214,110,90),width=3)
    for c,y in (('시',178),('식',300)): d.text((186,y),c,font=F(92),fill=LT,anchor='mm')
    d.rectangle((0,808,W,H),fill=R); d.rectangle((0,808,W,816),fill=DK); x1=1400 if end else 1860
    d.rounded_rectangle((60,880,x1,1050),22,fill=DK); d.rounded_rectangle((60,872,x1,1038),22,fill=CR)
    if who: d.rounded_rectangle((96,834,396,900),16,fill=BN); d.text((246,866),'기니 훈장님',font=F(42),fill=LT,anchor='mm')
    d.text((110,968) if who else ((60+x1)//2,955),say,font=F(58),fill=BN,anchor='lm' if who else 'mm')
    if more: d.polygon([(x1-84,982),(x1-40,982),(x1-62,1010)],fill=R)
    if end: d.rounded_rectangle((1450,886,1860,1050),22,fill=DK); d.rounded_rectangle((1450,872,1860,1036),22,fill=Y); d.text((1655,952),'다시 만들기',font=F(58),fill=BN,anchor='mm')
    return im.convert('RGB')
if __name__=='__main__':
    O=sys.argv[1]+'/'; good=dict(broth='beef',tops=('egg','beef','seaweed','green_onion')); bad=dict(broth='milk',tops=('kimchi','sausage','kadaif'),liq='불닭소스',rows=(False,True,False))
    P=[('1. 완성된 떡국이 나와요',dict(say='떡국이 완성됐어요! 훈장님께 드려 볼까요?',who=False,**good)),('2. 훈장님이 한 숟갈',dict(face='eat',bite=True,say='냠...',more=False,**good)),
       ('3. 모두 성공: 기쁜 얼굴 + 다시 만들기',dict(face='happy',say='“역시 새해엔 떡국이지 ㅎㅎ”',more=False,end=True,**good)),('4. 잘못된 단계가 있을 때: 누를 때마다 다음 대사',dict(face='hmm',say='“흠.... 내가 알던 떡국맛이 아닌데...”',**bad)),
       ('5. 마지막 대사가 끝나면 다시 만들기',dict(face='hmm',say='“떡 크기도 이븐하지 않아”',more=False,end=True,**bad)),('고명 10개를 다 넣었을 때',dict(say='떡국이 완성됐어요! 훈장님께 드려 볼까요?',who=False,broth='anchovy',tops=('beef','egg','seaweed','green_onion','garlic','clam','kimchi','sausage','kadaif','corn_cheese_tteok')))]
    sh=Image.new('RGB',(1980,1820),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,(t,k) in enumerate(P):
        x=20+i%2*980; y=10+i//2*600; d.text((x,y+6),t,font=F(26),fill=(60,40,40)); im=scene(**k); sh.paste(im.resize((960,540),Image.LANCZOS),(x,y+48))
        if i==2: im.save(O+'tteok-taste-big.png')
    sh.save(O+'tteok-taste.png')
