# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_start_pot.py 저장폴더
# 시작 화면 새 시안: 맵 떡국 마을의 가마솥(map/o_cauldron.png)을 눈 마당 한가운데에 놓는다
import sys
import numpy as np
from PIL import Image, ImageDraw
import mock_tray
from mock_pound import I, W, H
from mock_slice import fade
from mock_start import J, R, DR, LT, CR, BN, button
PX,PY=57,27                                                                              # 솥 그림을 놓는 자리 (도트)
def plain():
    """지단·파·김을 걷어 내고 떡만 남긴 솥"""
    a=np.asarray(I('o_cauldron')).copy(); r,g,b=(a[...,i].astype(int) for i in range(3)); soup=a[25,30].copy()
    a[(g>r+25)&(a[...,3]>0)]=soup; a[(r>200)&(b<120)]=soup; a[(r+g+b<190)&(g>r+4)&(a[...,3]>0)]=soup   # 지단, 김
    dark=(r+g+b<190)&(a[...,3]>0); dark[:13]=False; dark[33:]=False; seen=np.zeros_like(dark)
    for y,x in zip(*np.where(dark)):                                                      # 작은 점(김 가루)만. 솥 테두리는 크게 이어져 있어 남는다
        if seen[y,x]: continue
        todo,part=[(y,x)],[]; seen[y,x]=True
        while todo:
            p=todo.pop(); part.append(p)
            for j in (-1,0,1):
                for i in (-1,0,1):
                    q=(p[0]+j,p[1]+i)
                    if 0<=q[0]<64 and 0<=q[1]<78 and dark[q] and not seen[q]: seen[q]=True; todo.append(q)
        if len(part)<12:
            for p in part: a[p]=soup
    return Image.fromarray(a)
def fire(d,t,cx,by,sc):
    """맵의 아궁이 불 그대로"""
    for ox,k,ph in ((0,.8,0),(-5,.55,1.7),(5,.6,3.1)):
        h=round((7+3*np.sin(t/110+ph*2))*sc*k); w=max(2,round(4*sc*k)); x=round(cx+ox*sc)
        d.rectangle((x-w,by-h,x+w-1,by-1),fill=(236,80,48)); d.rectangle((x-w+1,by-h+2,x+w-2,by-1),fill=(255,154,60)); q=round(h*.5); d.rectangle((x-w+2,by-q,x-w+1+max(1,w*2-4),by-1),fill=(255,226,120))
def steam(im,t,cx,by):
    """맵의 솥 김을 간판에 닿지 않게 낮추고, 솥이 넓은 만큼 옆으로 벌린 것"""
    for i in range(8):
        ph=(t/2600+i/8)%1; r=round(2+ph*3); x=cx+(i*3%8-3.5)*7+np.sin(ph*5+i*1.9)*(1+ph*3); y=by-ph*14; al=.9*np.sin(np.pi*min(1,ph*1.15)); o=Image.new('RGBA',im.size,(0,0,0,0)); d=ImageDraw.Draw(o)
        for yy in range(-r,r+1,2):
            for xx in range(-r,r+1,2):
                q=xx*xx+yy*yy
                if q<=r*r: c=(255,255,255) if xx+yy<-r*.3 else (228,220,238) if q>r*r*.55 else (255,250,243); X,Y=round(x+xx),round(y+yy); d.rectangle((X,Y,X+1,Y+1),fill=c+(int(255*al),))
        im.alpha_composite(o)
def yard(pot,t=700):
    """t=None이면 움직이는 불과 김을 뺀 그림 (게임에서는 src/art/hearth.js가 그린다)"""
    s=Image.new('RGBA',(192,108),(0,0,0,0)); d=ImageDraw.Draw(s)
    d.rectangle((0,62,192,108),fill=(243,236,246)); d.rectangle((0,62,192,62),fill=(222,212,232)); rnd=np.random.default_rng(3)
    for _ in range(54): x,y=int(rnd.integers(0,190)),int(rnd.integers(66,107)); d.line((x,y,x+int(rnd.integers(1,4)),y),fill=(228,219,237))
    s.alpha_composite(fade(I('o_camC'),.42),(150,8)); s.alpha_composite(fade(I('o_hay2'),.5),(6,24)); s.alpha_composite(fade(I('o_fenceB'),.62).crop((0,0,192,28)),(0,38))
    d=ImageDraw.Draw(s)
    for b in ((24,82,52,88),(140,82,168,88),(62,84,130,93)): d.ellipse(b,fill=(219,208,228))
    for n,x in (('rabB_idle',22),('rabA_idle',138)): s.alpha_composite(I(n).crop((0,0,32,32)),(x,55))
    s.alpha_composite(pot,(PX,PY))
    if t is not None: fire(ImageDraw.Draw(s),t,PX+39,PY+61,1.3); steam(s,t,PX+39,PY+20)
    return s
def start(pot,map_=False,t=700):
    im=mock_tray.flowers(); im.alpha_composite(yard(pot,t).resize((W,H),Image.NEAREST)); d=ImageDraw.Draw(im)
    for x in (520,1400): d.line((x,0,x,50),fill=(120,66,50),width=6)
    d.rectangle((400,44,1520,296),fill=DR); d.rectangle((408,52,1512,276),fill=R); d.rectangle((426,70,1494,258),outline=(214,110,90),width=4); d.text((960,164),'설날 떡국 만들기',font=J(146),fill=LT,anchor='mm')
    button(d,(760,930,1160,1050),'시작',84)
    if map_: button(d,(40,40,270,140),'마을로',50,CR)
    return im.convert('RGB')
if __name__=='__main__':
    O=sys.argv[1]+'/'; a=start(I('o_cauldron'),True); b=start(plain(),True)
    sh=Image.new('RGB',(1320,1560),(250,246,238)); d=ImageDraw.Draw(sh)
    for y,s,im in ((10,'가. 마을 솥 그대로 (지단, 파, 김이 보여요)',a),(785,'나. 고명을 걷어 내고 떡만',b)): d.text((20,y),s,font=J(38),fill=BN); sh.paste(im.resize((1280,720),Image.LANCZOS),(20,y+50))
    sh.save(O+'start-pot.png')
