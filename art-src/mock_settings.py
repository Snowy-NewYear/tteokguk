# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_sound.py 저장폴더
# 오른쪽 위 설정 버튼과 설정 창 (소리 조절, 나가기)
import sys
from PIL import Image, ImageDraw
from mock_pound import W, H
from mock_start import J, R, DR, LT, CR, BN, Y
BTN=(1770,40,1880,140); INK=(140,92,74); TILE=(255,247,228)
GEAR="....ooo.... .oo.ooo.oo. .ooooooooo. ..ooooooo.. oooo...oooo oooo...oooo oooo...oooo ..ooooooo.. .ooooooooo. .oo.ooo.oo. ....ooo....".split()
def button(d):
    """오른쪽 위 톱니바퀴 버튼"""
    x0,y0,x1,y1=BTN; d.rounded_rectangle((x0,y0+12,x1,y1+14),24,fill=DR); d.rounded_rectangle(BTN,24,fill=CR); k=6; ox,oy=(x0+x1)//2-33,(y0+y1)//2-33
    for y,line in enumerate(GEAR):
        for x,c in enumerate(line):
            if c=='o': d.rectangle((ox+x*k,oy+y*k,ox+x*k+k-1,oy+y*k+k-1),fill=BN)
OUT=(115,61,46); HI,LO=(255,250,240),(232,220,206); TR=(236,214,180); Z=2                  # Z = 매끈하게 보이려고 2배로 그렸다가 줄인다
class Pen:
    """게임 좌표로 그리는 펜"""
    def __init__(s,im): s.im=im; s.d=ImageDraw.Draw(im)
    def box(s,x0,y0,x1,y1,r,fill,line=None,w=4): s.d.rounded_rectangle((x0*Z,y0*Z,x1*Z-1,y1*Z-1),r*Z,fill=fill,outline=line,width=w*Z)
    def oval(s,x0,y0,x1,y1,fill): s.d.ellipse((x0*Z,y0*Z,x1*Z-1,y1*Z-1),fill=fill)
    def text(s,x,y,t,size,col,a='mm'): s.d.text((x*Z,y*Z),t,font=J(size*Z),fill=col,anchor=a)
    def art(s,im,cx,cy,k): q=im.resize((im.width*k*Z,im.height*k*Z),Image.NEAREST); s.im.alpha_composite(q,(round(cx*Z-q.width/2),round(cy*Z-q.height/2)))
NOTE="....oooooo ....oooooo ....o....o ....o....o ....o....o ....o....o ..ooo..ooo .oooo.oooo .oooo.oooo ..oo...oo.".split()
SPK="....o..... ...oo...o. oooooo.o.o oooooo.o.o oooooo.o.o oooooo.o.o oooooo.o.o ...oo...o. ....o.....".split()
def glyph(rows,col,off=False):
    im=Image.new('RGBA',(len(rows[0])+2,len(rows)+2),(0,0,0,0))
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c=='o': im.putpixel((x+1,y+1),col+(255,))
    if off:
        for i in range(min(im.size)): im.putpixel((i,i),R+(255,)); im.putpixel((min(i+1,im.width-1),i),R+(255,))
    return im
def face(name):
    """맵 토끼 얼굴만"""
    from mock_pound import rabbit
    f=rabbit(name,0); b=f.getbbox(); return f.crop((b[0],b[1],b[2],24))
def mute(p,x,y,rows,on):
    p.box(x-46,y-40,x+46,y+52,22,DR if on else (176,158,138)); p.box(x-46,y-46,x+46,y+44,22,Y if on else (232,220,202)); p.art(glyph(rows,BN if on else (160,140,122),not on),x,y-1,6)
def switch(p,x,y,on):
    p.box(x-64,y-34,x+64,y+34,34,OUT); p.box(x-59,y-29,x+59,y+29,29,(250,186,74) if on else (214,200,182)); c=x+30 if on else x-30; p.oval(c-27,y-27,c+27,y+27,OUT); p.oval(c-22,y-22,c+22,y+22,HI)
def rope(p,y,v,on,who):
    """가. 가래떡이 길어지는 만큼 커진다. 손잡이는 토끼"""
    x0,x1=700,1330; x=x0+30+(x1-x0-60)*v; p.box(x0-8,y-20,x1+8,y+24,22,OUT); p.box(x0-2,y-14,x1+2,y+18,16,TR if on else (222,210,194))
    if on and v>0: p.box(x0-2,y-14,x,y+18,16,HI); p.box(x0+8,y+8,x-6,y+13,3,LO)
    im=face(who)
    if not on: im=Image.blend(im,Image.composite(Image.new('RGBA',im.size,(224,212,196,255)),im,im.getchannel('A')),.55)
    p.art(im,x,y-6,4)
def coins(p,y,v,on):
    """나. 떡국 떡 다섯 개. 누른 떡까지 채워진다"""
    for i in range(5):
        x=790+i*122; full=on and i<round(v*5); p.oval(x-50,y-32,x+50,y+40,OUT if full else (206,186,160)); p.oval(x-44,y-27,x+44,y+(24 if full else 34),HI if full else (240,226,204))
        if full: p.oval(x-44,y-20,x+44,y+34,LO); p.oval(x-44,y-27,x+44,y+25,HI); p.oval(x-26,y-18,x+2,y-6,(255,255,255))
def slim(p,y,v,on):
    """다. 얇은 막대와 동그란 손잡이"""
    x0,x1=800,1200; x=x0+(x1-x0)*v; p.box(x0,y-9,x1,y+9,9,(228,208,176))
    if on: p.box(x0,y-9,x,y+9,9,R)
    p.oval(x-29,y-26,x+29,y+32,DR if on else (176,158,138)); p.oval(x-29,y-30,x+29,y+26,CR if on else (232,220,202)); p.oval(x-11,y-13,x+11,y+9,R if on else (190,172,152))
def panel(im,kind,bgm=(.6,True),fx=(.8,True),leave='마을로'):
    im=im.convert('RGBA'); im.alpha_composite(Image.new('RGBA',im.size,(60,30,24,130))); im=im.resize((W*Z,H*Z),Image.LANCZOS); p=Pen(im)
    p.box(470,196,1450,920,44,DR); p.box(470,186,1450,904,44,TILE); p.box(490,206,1430,884,30,None,(232,200,156),3)
    for x in (840,1076): p.box(x,110,x+6,170,0,(120,66,50))
    p.box(740,140,1180,268,18,DR); p.box(740,132,1180,256,18,R); p.box(754,146,1166,242,10,None,(214,110,90),3); p.text(960,194,'설정',82,LT)
    for y,name,rows,(v,on),who in ((396,'배경음',NOTE,bgm,'rabB_idle'),(574,'효과음',SPK,fx,'rabA_idle')):
        if kind=='가': mute(p,586,y,rows,on); p.text(586,y+80,name,36,INK); rope(p,y,v,on,who)
        elif kind=='나': mute(p,602,y,rows,on); p.text(602,y+80,name,36,INK); coins(p,y,v,on)
        else: p.art(glyph(rows,BN if on else (176,158,138)),572,y,5); p.text(614,y,name,50,BN if on else (176,158,138),'lm'); slim(p,y,v,on); switch(p,1318,y,on)
    for x0,x1,t,c in ((540,930,leave,(246,226,192)),(970,1380,'계속하기',Y)):
        p.box(x0,740,x1,854,30,DR); p.box(x0,728,x1,840,30,c); p.text((x0+x1)/2,784,t,62,BN)
    return im.resize((W,H),Image.LANCZOS).convert('RGB')
if __name__=='__main__':
    import mock_pound
    O=sys.argv[1]+'/'; b=mock_pound.scene("hit",g=.74,left=4.6,acc=1.7); button(ImageDraw.Draw(b)); half=lambda im:im.resize((1000,562),Image.LANCZOS)
    sh=Image.new('RGB',(2060,1890),(250,246,238)); d=ImageDraw.Draw(sh)
    for i,(k,t) in enumerate((('가','가래떡 길이로 조절, 토끼가 손잡이'),('나','떡국 떡 다섯 개로 조절'),('다','얇은 막대로 깔끔하게'))):
        for j,kw in enumerate(({},dict(bgm=(.6,False)))): d.text((20+j*1020,12+i*628),f'{k}. {t}' if j==0 else '배경음을 껐을 때',font=J(36),fill=BN); sh.paste(half(panel(b,k,**kw)),(20+j*1020,60+i*628))
    sh.save(O+'settings.png')
