# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_start.py 저장폴더
# 시작 화면과 "가로로 돌려 주세요" 안내. 글꼴은 게임에서 쓸 Jua
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import mock_tray, mock_taste as t
from mock_pound import I, rabbit, hand, mallet, HAND, WH, W, H, OUT, DARK, MID, LITE
from mock_slice import fade, EDGE
J=lambda s:ImageFont.truetype(os.path.dirname(os.path.abspath(__file__))+'/../node_modules/@fontsource/jua/files/jua-korean-400-normal.woff',s)
R=(173,62,50); DR=(116,46,38); LT=(255,236,196); CR=(255,250,236); BN=(74,44,36); Y=(255,200,86)
def peek(im,name,cx,top,col):
    """작업대(윗선 top) 뒤에서 빼꼼 내다보는 토끼. 사용자가 보내 준 썰기 그림과 같은 자세:
    목 없이 얼굴이 작업대에 바로 닿고, 동그란 손 두 개를 턱 바로 밑에 붙여 작업대 끝에 올린다"""
    im.alpha_composite(rabbit(name,0).crop((0,0,32,29)),(cx-16,top-29)); d=ImageDraw.Draw(im); d.rectangle((cx-9,top-6,cx+8,top),fill=col[1])
    for x in (cx-10,cx+9): d.rectangle((x,top-5,x,top),fill=EDGE)
def button(d,box,text,size,fill=Y):
    x0,y0,x1,y1=box; d.rounded_rectangle((x0,y0+12,x1,y1+14),24,fill=DR); d.rounded_rectangle(box,24,fill=fill); d.text(((x0+x1)/2,(y0+y1)/2),text,font=J(size),fill=BN,anchor='mm')
def yard():
    """시작 화면의 도트 그림 (192x108): 마당, 두 토끼, 작업대"""
    s=Image.new('RGBA',(192,108),(0,0,0,0)); d=ImageDraw.Draw(s)
    d.rectangle((0,62,192,108),fill=(243,236,246)); s.alpha_composite(fade(I('o_camC'),.42),(150,8)); s.alpha_composite(fade(I('o_hay2'),.5),(6,24)); s.alpha_composite(fade(I('o_fenceB'),.62).crop((0,0,192,28)),(0,38))
    mallet(d,42,72,132,24); peek(s,'rabB_idle',50,74,HAND); peek(s,'rabA_idle',142,74,WH)          # 떡메는 갈색 토끼 얼굴을 가리지 않게 뒤에
    d.rectangle((0,74,192,108),fill=OUT); d.rectangle((0,75,192,108),fill=MID); d.rectangle((0,75,192,75),fill=LITE)
    rnd=np.random.default_rng(8)
    for _ in range(44): x,y=int(rnd.integers(0,188)),int(rnd.integers(78,107)); d.line((x,y,x+int(rnd.integers(3,12)),y),fill=(164,100,60))
    for cx,col in ((50,HAND),(142,WH)): hand(d,cx-12,68,col); hand(d,cx+4,68,col)
    d.ellipse((70,77,124,88),fill=DARK); return s
def start(map_=False):
    """map_ = 맵 안에서 열렸을 때"""
    im=mock_tray.flowers(); im.alpha_composite(yard().resize((W,H),Image.NEAREST))
    b=t.bowl(px=580); im.alpha_composite(b,(960-b.width//2,346))                              # 고명 없는 떡국. 정답을 미리 보여 주지 않는다
    d=ImageDraw.Draw(im)
    for x in (520,1400): d.line((x,0,x,50),fill=(120,66,50),width=6)
    d.rectangle((400,44,1520,296),fill=DR); d.rectangle((408,52,1512,276),fill=R); d.rectangle((426,70,1494,258),outline=(214,110,90),width=4); d.text((960,164),'설날 떡국 만들기',font=J(146),fill=LT,anchor='mm')
    button(d,(760,914,1160,1040),'시작',84)
    if map_: button(d,(40,40,270,140),'마을로',50,CR)
    return im.convert('RGB')
def turn(w=1170,h=2532):
    """세로로 든 폰에 덮는 안내"""
    im=mock_tray.flowers(); bg=Image.new('RGBA',(w,h)); [bg.paste(im.crop((0,0,w,870)),(0,y)) for y in range(0,h,870)]; im=bg; d=ImageDraw.Draw(im); cx,cy=w//2,h//2-260
    def phone(box,r,fill,line): x0,y0,x1,y1=box; d.rounded_rectangle((x0-14,y0-14,x1+14,y1+14),r+12,fill=line); d.rounded_rectangle(box,r,fill=fill)
    phone((cx-120,cy-230,cx+120,cy+230),30,(240,226,204),(214,190,164))                       # 지금: 세로
    phone((cx-310,cy-150,cx+310,cy+150),34,CR,BN)                                          # 이렇게: 가로
    b=t.bowl(px=580).resize((300,round(300*t.bowl(px=580).height/580)),Image.NEAREST); im.alpha_composite(b,(cx-150,cy-b.height//2)); d=ImageDraw.Draw(im)
    d.arc((cx-420,cy-420,cx+420,cy+420),-72,-22,fill=R,width=26); a=np.radians(-18); px,py=cx+407*np.cos(a),cy+407*np.sin(a); u=np.array((-np.sin(a),np.cos(a))); v=np.array((np.cos(a),np.sin(a))); p=np.array((px,py))
    d.polygon([tuple(p+u*50),tuple(p-u*18+v*52),tuple(p-u*18-v*52)],fill=R)
    d.text((cx,cy+580),'가로로 돌려 주세요',font=J(118),fill=BN,anchor='mm'); d.text((cx,cy+710),'떡국은 넓은 상에서 만들어요',font=J(58),fill=(140,92,74),anchor='mm')
    return im.convert('RGB')
def onphone(im,w,h,k=2):
    """폰 화면에 실제로 보이는 크기 (k배로 또렷하게)"""
    f=min(w/W,h/H); o=Image.new('RGB',(w*k,h*k),(251,238,218)); q=im.resize((round(W*f*k),round(H*f*k)),Image.LANCZOS); o.paste(q,((o.width-q.width)//2,(o.height-q.height)//2)); return o
if __name__=='__main__':
    O=sys.argv[1]+'/'; a=start(); m=start(True); v=turn(); a.save(O+'tteok-start-big.png'); v.save(O+'tteok-turn.png')
    sh=Image.new('RGB',(1726,1220),(250,246,238)); d=ImageDraw.Draw(sh); lab=lambda x,y,s:d.text((x,y),s,font=J(32),fill=BN)
    lab(20,14,'시작 화면'); sh.paste(a.resize((1120,630),Image.LANCZOS),(20,60)); lab(1180,14,'폰을 세로로 들었을 때'); p=v.resize((526,1139),Image.LANCZOS); sh.paste(p,(1180,60))
    lab(20,710,'맵에서 들어왔을 때: "마을로" 버튼'); sh.paste(m.resize((550,309),Image.LANCZOS),(20,760))
    lab(590,710,'폰 화면에 놓았을 때'); sh.paste(onphone(a,844,390,1).resize((550,254),Image.LANCZOS),(590,760)); sh.save(O+'tteok-start.png')
