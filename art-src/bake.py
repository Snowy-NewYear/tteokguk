# 시안 그림을 게임에서 쓸 그림 파일로 굽는다. 사용: python art-src/bake.py (전부) 또는 python art-src/bake.py soup (그 부분만)
# 그림을 새로 그리지 않고 확정한 시안(mock_*.py)의 함수를 그대로 불러 쓴다
# 도트 그림은 PNG(한 칸도 안 뭉개짐), 매끈한 그림은 WebP(용량이 작음)로 저장한다
import os, shutil, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
import mock_tray, mock_dough, mock_pound, mock_slice, mock_start_pot, mock_taste as t
import mock_cover  # 시식 실패 때 입 가리는 얼굴과 땀방울을 mock_taste에 더한다
import mock_hidden_bowl  # 수제비 조각, 감자·애호박·양파를 mock_taste 그릇에 더한다
from pixel import in_cream_bowl   # 재료 그림을 도트로
import mock_hidden  # 고명 12개 (카다이프 빼고 수제비 재료 더함)를 mock_tray.N에 넣는다
HERE=os.path.dirname(os.path.abspath(__file__)); OUT=os.path.join(HERE,'..','public','art'); ART=[]
def dots(name,im): im.save(os.path.join(OUT,name+'.png'),optimize=True); ART.append(name+'.png')
def smooth(name,im): im.save(os.path.join(OUT,name+'.webp'),quality=90,method=6); ART.append(name+'.webp')
small=lambda im:im.resize((im.width//10,im.height//10),Image.NEAREST)                       # 10배로 키운 시안을 원래 도트로
toned=lambda n:Image.open(f'{HERE}/toned/{n}.png').convert('RGBA')
V=lambda n:Image.open(f'{HERE}/pixel_v6/{n}.png').convert('RGBA')   # 사용자가 그린 도트 그림
FOOD={'kimchi':'kimchi','green_onion':'scallion','corn_cheese_tteok':'corn-cheese','garlic':'garlic','sausage':'sausage','egg':'egg','clam':'clam','seaweed':'seaweed','beef':'beef','potato':'potato','zucchini':'zucchini','onion':'onion'}
COLOR={'white':'물','honey':'꿀','buldak':'불닭소스'}

def shade(im,c,a,r):
    """그림 모양대로 흐린 그림자"""
    o=Image.new('RGBA',im.size,c+(0,)); o.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(r)).point(lambda v:int(v*a))); return o
def start():
    dots('start_yard',mock_start_pot.yard(mock_start_pot.I('o_cauldron'),None)); b=t.bowl(px=580); dots('start_bowl',b.resize((b.width//5,b.height//5),Image.NEAREST))   # 그릇(세로로 든 폰 안내)은 도트 하나가 5px
def soup():
    # 국물 그릇·쟁반·접시·고명은 도트(한 칸 = 1px, 화면에서 10px)로 굽는다 (사용자 결정 2026-12-20, pixel.py)
    bg=mock_tray.flowers(); smooth('bg_flowers',bg.convert('RGB'))
    empty=toned('bowl_empty'); dots('bowl_empty',in_cream_bowl(empty,empty,70,glaze=True))   # 크림 시식 그릇 70칸
    for b in ('beef','anchovy','milk'): dots('broth_'+b,in_cream_bowl(toned('broth_'+b),empty,70,glaze=True))
    # 쟁반·접시·고명은 사용자가 직접 그린 도트 그림 (art-src/pixel_v6, 2026-12-21)
    dots('tray',V('tray')); p=V('plate'); dots('plate',p)
    sh=ImageOps.expand(p,4,(0,0,0,0)).getchannel('A'); o=Image.new('RGBA',sh.size,(40,20,12,0)); o.putalpha(sh.point(lambda v:70 if v else 0))
    dots('plate_shadow',o)                                                                  # 그림자: 접시 모양 그대로 옅은 도트. 사방 4칸 여백
    for n,f in FOOD.items(): dots('top_'+n,V('food/'+f))                                    # 17×13칸. 접시 왼쪽 위에서 (2,1)칸에 놓는다 (layout.json foodOffset)
def dough():
    # 반죽 그릇: 사용자가 직접 그린 도트 그림 (art-src/pixel_v6/dough, 68×60칸. 합치는 방법은 그 폴더 README.txt)
    bowl=V('dough/bowl')
    def over(*names):
        im=bowl.copy()
        for n in names: im.alpha_composite(V('dough/'+n))
        return im
    empty=mock_dough.fill(None,None)
    for p,pn in ((None,'none'),('밀가루','wheat'),('쌀가루','rice'),('타피오카 전분','tapioca')):
        for l,ln in ((None,'none'),('꿀','honey'),('물','water'),('우유','milk'),('불닭소스','buldak')):
            if ln=='milk': im=in_cream_bowl(mock_dough.fill(p,l),empty,68)                 # 우유는 아직 그림이 없어 임시로 자동 변환 (사용자에게 받으면 바꾼다)
            elif pn=='none': im=bowl if ln=='none' else over(ln)
            else: im=V(f'dough/dry/{pn}') if ln=='none' else V(f'dough/combined/{pn}-{ln}')
            dots(f'dough_{pn}_{ln}',im)
def pound_slice():
    for pose in ('up','hit','flip'):
        for c,liq in COLOR.items(): dots(f'pound_{pose}_{c}',small(mock_pound.stage(pose,liq)))
    for k in ('up','down'):
        dots('slice_'+k,small(mock_slice.stage(None,k,True,0,'물','back'))); dots('slice_knife_'+k,small(mock_slice.stage(None,k,True,0,'물','knife')))
    for c,liq in COLOR.items():
        hi,lo=mock_slice.DOUGH[liq]; O=mock_slice.OUT; im=Image.new('RGBA',(120,10),(0,0,0,0)); d=ImageDraw.Draw(im); f=118; y0,y1=1,8   # 가래떡. 앞끝이 118칸
        d.rectangle((-2,y0-1,f-2,y1+1),fill=O); d.ellipse((f-7,y0-1,f+1,y1+1),fill=O); d.rectangle((0,y0,f-3,y1),fill=hi); d.ellipse((f-7,y0,f,y1),fill=hi); d.rectangle((0,y1-1,f-4,y1),fill=lo); dots('rope_'+c,im)
        for w,h,e in ((7,4,1),(2,3,0),(3,3,0),(13,5,5),(14,5,6)):                    # 썬 조각. 사방 1칸은 테두리
            im=Image.new('RGBA',(w+3,h+e+3),(0,0,0,0)); mock_slice.oval(ImageDraw.Draw(im),1,1,w,h,e,hi,lo); dots(f'cut_{c}_{w}_{h}_{e}',im)
        for good in (True,False):                                                           # 아래 판의 "지금까지 썬 떡" 그림
            im=Image.new('RGBA',(26,20),(0,0,0,0)); mock_slice.dish(ImageDraw.Draw(im),good,hi,lo); dots(f"done_{c}_{'good' if good else 'bad'}",im)
def taste():
    for f in ('calm','bite','chew1','chew2','think','happy','cover','hmm'): dots('face_'+f,t.teacher(f))
    keep=t.teacher,t.bowl,t.tteok; none=Image.new('RGBA',(32,42),(0,0,0,0))
    t.teacher=lambda f:none; t.bowl=lambda **k:none; t.tteok=lambda *a:None                 # 훈장님, 그릇, 떡 부스러기를 빼고 그린다
    stage=lambda face,liq='물':small(t.stage(face,dict(liq=liq)))
    base=stage('calm'); dots('taste_bg',base); tab=base.copy(); tab.paste((0,0,0,0),(0,0,192,74)); dots('taste_table',tab)   # 작업대는 훈장님 앞에 덮는다
    def only(im):                                                                           # 배경과 달라진 도트만 남긴다
        a=np.asarray(im).copy(); a[(a==np.asarray(base)).all(-1)]=0; return Image.fromarray(a)
    for c,liq in COLOR.items(): dots('spoon_'+c,only(stage('bite',liq)))
    dots('sweat',only(stage('cover'))); dots('sparkle',only(stage('happy'))); t.teacher,t.bowl,t.tteok=keep
def help():
    # 게임 방법 사진: 실제 게임 화면을 찍어 둔 것(art-src/help/)을 줄인다 (사용자 결정 2026-12-15)
    # 고명 담기·떡방아·떡 썰기는 사진 대신 진짜 장면을 작게 돌린다 (src/helpDemo.js)
    for n in ('broth','dough'): smooth('help_'+n,Image.open(f'{HERE}/help/{n}.png').convert('RGB').resize((720,405),Image.LANCZOS))
def bowl():
    for c,liq in COLOR.items():
        for k in range(3): smooth(f'tt_{c}_{k}',t.piece(k,liq,1,0,0))                       # 두께·크기·뒤집기·기울기는 게임에서
    for name,parts in t.COOK.items():
        if name=='kadaif': continue                                                       # 카다이프는 뺐다 (2026-12-15)
        for i,(n,w,_,_,r) in enumerate(parts): smooth(f'ck_{name}_{i}',t.cooked(name,n,w,r))
    for i in range(4): smooth(f'ck_garlic_{i}',t.C(f'garlic{i}').convert('RGBA'))
    for k in range(3): smooth(f'sj_{k}',mock_hidden_bowl.sujebi(k))                        # 수제비 조각 (기울기·크기는 게임에서)

if __name__=='__main__':
    todo=[globals()[n] for n in sys.argv[1:]] or [start,soup,dough,pound_slice,taste,bowl,help]
    if not sys.argv[1:]: shutil.rmtree(OUT,ignore_errors=True)
    os.makedirs(OUT,exist_ok=True)
    for f in todo: f()
    ART=os.listdir(OUT)
    with open(os.path.join(HERE,'..','src','art','manifest.js'),'w',encoding='utf-8',newline='\n') as f:
        f.write('// art-src/bake.py가 만드는 파일. 직접 고치지 말 것\nexport const ART = [\n'+''.join(f"  '{n}',\n" for n in sorted(ART))+']\n')
    size=lambda n:os.path.getsize(os.path.join(OUT,n))
    for n in sorted(ART): print(f'{size(n)/1024:7.1f}KB',n)
    print(f'{len(ART)}장, 합계 {sum(map(size,ART))/1048576:.2f}MB')
