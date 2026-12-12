# 얕은 그릇을 만들고, 고명을 낱개 조각으로 나눠 정해진 자리에 흩어 담는다 (목업용. 자리·크기는 LAY 표)
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
T=os.path.dirname(os.path.abspath(__file__))+'/toned/'
CX,CY=281,195
def shallow():
    """깊은 그릇의 안쪽 바닥을 높이고 몸통을 낮춰 얕은 그릇으로 만든다"""
    im=Image.open(T+'bowl_empty.png').convert('RGBA'); a=np.asarray(im).astype('float32').copy(); H,W=a.shape[:2]; yy,xx=np.mgrid[:H,:W].astype('float32')
    e=lambda cx,cy,rx,ry:np.sqrt(((xx-cx)/rx)**2+((yy-cy)/ry)**2)
    wall=np.array([203,211,224])+(np.clip((yy-20)/350,0,1)[...,None])*np.array([20,17,12])
    f=e(CX,CY+26,214,134); floor=np.array([231,235,238])-np.clip((f-.72)/.28,0,1)[...,None]*np.array([9,8,5])
    m=np.clip((1.0-f)/.07,0,1)[...,None]; inside=wall*(1-m)+floor*m
    ring=np.exp(-((f-1.0)/.035)**2)[...,None]; inside-=ring*np.array([14,12,8])
    g=np.clip((1-e(CX,CY,255,176))/.012,0,1)[...,None]; a[...,:3]=a[...,:3]*(1-g)+inside*g
    return squash(a)
def squash(a):
    """테두리 아래 몸통만 납작하게 눌러 얕은 그릇으로"""
    H,W=a.shape[:2]; out=np.zeros_like(a); k=.60
    for x in range(W):
        t=max(0,1-((x-283)/283)**2); yr=200+202*np.sqrt(t)
        src=np.where(np.arange(H)<=yr,np.arange(H),yr+(np.arange(H)-yr)/k); i=np.floor(src).astype(int); fr=(src-i)[:,None]; ok=i<H-1; i=np.clip(i,0,H-2)
        c=a[i,x]*(1-fr)+a[i+1,x]*fr; c[~ok]=0; out[:,x]=c
    o=Image.fromarray(np.clip(out,0,255).astype('uint8')); return o.crop((0,0,W,o.getchannel('A').getbbox()[3]))
POLY={'onionA':('green_onion',[(106,215),(109,190),(119,172),(140,161),(165,161),(190,170),(207,188),(211,205),(206,235),(195,252),(165,259),(130,256),(110,240)]),
'onionB':('green_onion',[(7,185),(12,172),(40,153),(75,147),(95,151),(105,168),(107,185),(103,205),(93,218),(70,232),(40,238),(18,232),(8,210)]),
'onionC':('green_onion',[(210,180),(222,160),(240,138),(265,131),(295,143),(314,165),(314,182),(303,209),(280,219),(255,220),(230,215),(212,200)]),
'onionD':('green_onion',[(141,145),(150,118),(172,100),(200,91),(228,93),(248,108),(249,128),(238,150),(215,165),(190,169),(160,166),(143,156)]),
'onionE':('green_onion',[(64,125),(72,95),(95,75),(120,68),(140,73),(150,90),(152,110),(140,135),(120,153),(100,162),(80,155),(68,140)]),
'sausage1':('sausage',[(14,225),(20,195),(55,155),(100,125),(145,113),(180,116),(205,135),(225,165),(227,195),(210,220),(175,250),(130,274),(90,280),(45,270),(18,245)]),
'clam1':('clam',[(133,290),(145,262),(190,222),(250,190),(320,167),(380,171),(430,195),(470,240),(500,290),(513,315),(500,347),(460,382),(400,407),(330,424),(260,414),(200,387),(155,347),(134,312)])}
P={}
for n,(src,pts) in POLY.items():
    im=Image.open(T+src+'.png').convert('RGBA'); m=Image.new('L',im.size,0); ImageDraw.Draw(m).polygon(pts,fill=255)
    im.putalpha(ImageChops.multiply(im.getchannel('A'),m)); P[n]=im.crop(im.getchannel('A').getbbox())
# 고기는 조각 사이가 떨어져 있어 덩어리마다 나눈다
im=Image.open(T+'beef.png').convert('RGBA'); BEEF=[]
bc=[(93,146),(242,78),(429,124),(267,211),(99,301),(273,351),(435,289)]; yy,xx=np.mgrid[:im.height,:im.width]
near=np.argmin([(xx-x)**2+(yy-y)**2 for x,y in bc],0)
def biggest(m):
    q=m[::2,::2].copy(); best=[]
    for y,x in zip(*np.nonzero(q)):
        if not q[y,x]: continue
        st=[(y,x)]; q[y,x]=False
        for cy,cx in st:
            for ny,nx in ((cy+1,cx),(cy-1,cx),(cy,cx+1),(cy,cx-1)):
                if 0<=ny<q.shape[0] and 0<=nx<q.shape[1] and q[ny,nx]: q[ny,nx]=False; st.append((ny,nx))
        if len(st)>len(best): best=st
    o=np.zeros(q.shape,'uint8')
    for y,x in best: o[y,x]=255
    return Image.fromarray(o).resize((q.shape[1]*2,q.shape[0]*2)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(9)).crop((0,0,m.shape[1],m.shape[0]))
for i in range(7):
    c=im.copy(); c.putalpha(ImageChops.multiply(im.getchannel('A'),biggest((near==i)&(np.asarray(im.getchannel('A'))>200)))); n=f'beef{i}'; P[n]=c.crop(c.getchannel('A').getbbox()); BEEF.append(n)
for n,s in (('garlic','garlic'),('egg','egg'),('seaweed','seaweed'),('kadaif','kadaif'),('kimchi','kimchi'),('corn','corn_cheese_tteok')): P[n]=Image.open(T+s+'.png').convert('RGBA')

# 재료: (겹치는 층, [(조각, x, y, 너비, 좌우뒤집기, 기울기)...])  그릇 너비 568 기준 고정 자리
LAY={
'카다이프':(0,[('kadaif',306,132,132,0,0)]),
'조개':(0,[('clam1',150,158,100,0,0),('clam1',222,122,92,1,0),('clam1',398,140,94,1,-6)]),
'소시지':(0,[('sausage1',112,222,84,0,0),('sausage1',150,276,84,1,8),('sausage1',448,196,80,1,0),('sausage1',232,326,82,0,10)]),
'콘치즈떡':(0,[('corn',378,274,130,0,0)]),
'김치':(1,[('kimchi',346,222,132,0,0)]),
'달걀지단':(1,[('egg',418,228,138,0,0)]),
'고기':(1,[('beef0',172,206,60,0,0),('beef1',214,236,60,0,0),('beef2',130,250,60,0,0),('beef3',186,272,62,0,0),('beef4',238,196,56,0,0),('beef5',246,280,60,0,0),('beef6',198,312,58,1,0)]),
'김':(2,[('seaweed',286,190,118,0,0)]),
'마늘':(2,[('garlic',288,298,74,0,0),('garlic',352,168,56,1,0),('garlic',166,236,46,1,0)]),
'대파':(3,[('onionA',262,250,40,0,0),('onionB',306,262,40,0,0),('onionC',338,286,40,0,0),('onionD',224,264,40,0,0),('onionB',276,312,38,1,20),('onionE',372,246,34,0,0),('onionC',318,226,36,1,-15),('onionA',196,226,36,1,10),('onionB',392,196,36,0,-12),('onionD',246,156,36,1,0),('onionA',356,326,38,0,-8),('onionC',150,196,34,0,12)]),
}
_B=None
def dish(tops):
    global _B
    if _B is None: _B=shallow()
    b=_B.copy(); W,H=b.size
    clip=Image.new('L',(W,H),0); ImageDraw.Draw(clip).ellipse((CX-257,CY-178,CX+257,CY+178),fill=255)
    q=[(LAY[t][0],p) for t in tops for p in LAY[t][1]]
    for z,(n,x,y,w,fl,rot) in sorted(q,key=lambda v:(v[0],v[1][2])):
        im=P[n]
        if fl: im=im.transpose(Image.FLIP_LEFT_RIGHT)
        if rot: im=im.rotate(rot,Image.BICUBIC,expand=True)
        h=round(im.height*w/im.width); im=im.resize((w,h),Image.LANCZOS); lay=Image.new('RGBA',(W,H),(0,0,0,0)); lay.alpha_composite(im,(round(x-w/2),round(y-h/2)))
        al=lay.getchannel('A'); off=max(3,w//18)
        sh=ImageChops.offset(al,off//2,off).filter(ImageFilter.GaussianBlur(max(2.5,w/26))).point(lambda v:int(v*.42))
        s2=Image.new('RGBA',(W,H),(64,52,58,0)); s2.putalpha(ImageChops.multiply(sh,clip)); b.alpha_composite(s2)
        lay.putalpha(ImageChops.multiply(al,clip)); b.alpha_composite(lay)
    return b
def down(b,W):
    sz=(W,round(b.height*W/b.width)); p=np.asarray(b).astype('float32').copy(); p[...,:3]*=p[...,3:]/255
    q=np.stack([np.asarray(Image.fromarray(p[...,i].copy()).resize(sz,Image.BOX)) for i in range(4)],-1); A=q[...,3:]
    al=Image.fromarray(np.where(A[...,0]>110,255,0).astype('uint8')); o=Image.fromarray(np.clip(q[...,:3]/np.maximum(A/255,1e-3),0,255).astype('uint8')); o.putalpha(al); return o
if __name__=='__main__':
    dish(list(LAY)).show()
