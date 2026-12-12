# 시식 장면 움직이는 시안 (게임 코드 아님). 사용: python gif_taste.py <저장할 폴더>
import sys
import numpy as np
from PIL import Image
import mock_taste as t
LOOP=24                                                                                     # 김이 한 바퀴 도는 장면 수
PUFF=[(103,74,-13,40,0.,4.6),(109,72,-12,34,.36,4.),(101,76,-8,30,.7,3.6),(143,74,13,40,.18,4.6),(137,72,12,34,.54,4.),(145,76,8,30,.86,3.6),(119,70,-3,13,.1,2.8),(127,70,3,13,.6,2.8)]
def steam(im,n,mid=True):
    """그릇 위로 올라가는 뭉게김. 10px 도트 동그라미가 커지며 올라가다 흐려진다. (시작 x, y, 옆으로, 위로, 시작 때, 크기)
    얼굴을 가리지 않게 큰 김은 양옆으로 벌어지고 가운데 김은 짧다"""
    a=np.zeros((108,192)); Y,X=np.mgrid[:108,:192]; sd=np.zeros_like(a)
    for x,y,dx,up,st,r in PUFF if mid else PUFF[:6]:                                         # mid=False: 숟가락을 가리지 않게 가운데 김을 뺀다
        p=(n/LOOP+st)%1; cx=x+t.CX-123+dx*p+1.2*np.sin(p*9+st*7); cy=y-up*p; q=r*(.45+.55*np.sin(np.pi*min(p*1.15+.12,1))); v=np.ceil(min(p*6+.3,1)*(1-p)**.7*5)/5*.8
        for ox,oy,k in ((0,0,1),(-.75*r,.35*r,.65),(.7*r,.45*r,.6)):                          # 큰 동그라미 하나와 작은 동그라미 둘 = 뭉게뭉게
            m=(X-cx-ox*q/r)**2+((Y-cy-oy*q/r)*1.15)**2<=(q*k)**2; a[m]=np.maximum(a[m],v)
            m=(X-cx-ox*q/r)**2+((Y-1-cy-oy*q/r)*1.15)**2<=(q*k)**2; sd[m]=np.maximum(sd[m],v)
    l=np.zeros((108,192,4),'uint8'); on=a>0; l[...,:3]=np.where(on[...,None],(255,255,255),(204,196,216)); l[...,3]=np.where(on,a,sd*.8)*255
    o=im.convert('RGBA'); o.alpha_composite(Image.fromarray(l).resize((1920,1080),Image.NEAREST)); return o.convert('RGB')
def make(path,steps):
    cache={}; fr=[]; ms=[]
    for k,count,dur in steps:
        key=repr(k)
        if key not in cache: cache[key]=t.scene(**k)
        for _ in range(count): fr.append(steam(cache[key],len(fr),k.get('face')!='bite').resize((960,540),Image.LANCZOS)); ms.append(dur)
    pick=Image.new('RGB',(960,540*4))                                                       # 모든 장면이 같은 색표를 써서 색이 깜빡이지 않게
    for i,j in enumerate(np.linspace(0,len(fr)-1,4).astype(int)): pick.paste(fr[j],(0,540*i))
    pal=pick.quantize(255); q=[f.quantize(palette=pal,dither=0) for f in fr]
    q[0].save(path,save_all=True,append_images=q[1:],duration=ms,loop=0); return fr
if __name__=='__main__':
    O=sys.argv[1]+'/'; good=dict(broth='beef',tops=('egg','beef','seaweed','green_onion')); bad=dict(broth='milk',tops=('kimchi','sausage','kadaif'),liq='불닭소스',rows=(False,True,False))
    def eat(b): return [(dict(note='누르면 한 입!',**b),14,120),(dict(face='bite',**b),6,120)]+[(dict(face=f,**b),2,120) for f in ('chew1','chew2^')*4]+[(dict(face='think',**b),9,120)]
    win=dict(say=('역시 새해엔','떡국이지 ㅎㅎ'),**good)
    A=make(O+'tteok-taste-good.gif',eat(good)+[(dict(face=f,**win),2,120) for f in ('happy^','happy')*4]+[(dict(face='happy',end=True,**win),22,120)])
    say=dict(face='hmm',say=('흠.... 내가 알던','떡국맛이 아닌데...'),note='누르면 다음 말씀',**bad)
    B=make(O+'tteok-taste-bad.gif',eat(bad)+[(dict(face=f,**bad),c,120) for f,c in (('wince^',3),('cough',3),('wince^',2),('cough',3),('wince',4))]+[(say,18,120),(dict(face='hmm',say=('떡 크기도','이븐하지 않아'),end=True,**bad),20,120)])
    pk=[A[3],A[16],A[20],A[22],A[38],A[46],B[41],B[46],B[60]]; sh=Image.new('RGB',(1920,1080))
    for i,f in enumerate(pk): sh.paste(f.resize((640,360),Image.LANCZOS),(i%3*640,i//3*360))
    sh.save(sys.argv[2]) if len(sys.argv)>2 else None
