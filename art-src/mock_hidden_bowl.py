# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_hidden_bowl.py 저장폴더
# 히든 메뉴 수제비 완성 그릇 시안: 떡 대신 얇게 뜯은 수제비 + 감자·애호박·양파 (사용자 결정 2026-12-15, 마라탕은 없앰)
# 감자·애호박·양파 그림은 사용자가 보낸 6-sujebi.webp 에서 자른 것(toned/)을 그대로 쓴다. 수제비 조각은 그림이 없어 새로 그렸다
# bake.py가 불러서 게임 그림(ck_potato_0, sj_0 …)을 굽는다
import os, sys, shutil
import numpy as np
from PIL import Image, ImageDraw
import mock_taste as t
HERE = os.path.dirname(os.path.abspath(__file__))
NEW = ['potato', 'zucchini', 'onion']
for n in NEW:                                                      # 조리 후 그림 = 재료 그림 그대로 (cooked/ 에서 읽는다)
    shutil.copy(f'{HERE}/toned/{n}.png', f'{HERE}/cooked/{n}.png')

# 고명 하나 = [(그림, 가로 크기, dx, dy, 기울기)]. 게임의 bowlPlan.js PIECES와 같은 자리
t.COOK.update({
    'potato': [('potato', 240, -40, -10, 0), ('potato', 200, 60, 60, 25)],
    'zucchini': [('zucchini', 250, 30, -20, 0), ('zucchini', 210, -60, 50, -20)],
    'onion': [('onion', 260, 0, 0, 0)],
})
t.WANT.update({'potato': 'LRCF', 'zucchini': 'RLFC', 'onion': 'CFRL'})
t.SOAK.update({'potato': (.22, .5), 'zucchini': (.18, .4), 'onion': (.15, .35)})
t.ORDER[3:3] = NEW                                                 # 게임의 BOWL.order와 같은 순서 (김치 다음)

_piece = t.piece
def sujebi(k, liq='물', scale=1, thick=0, flip=0, rot=0):
    """수제비 한 장 (가로세로 240칸): 손으로 얇게 뜯은 밀가루 반죽. 울퉁불퉁하고 얇다. k = 모양 번호"""
    rnd = np.random.default_rng(k*7+3); R = 120; S = 4
    im = Image.new('RGBA', (2*R*S, 2*R*S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    n = 14; ang = np.linspace(0, 2*np.pi, n, endpoint=False)+rnd.uniform(0, .4)
    rad = R*S*(.78+rnd.uniform(-.16, .16, n)); sy = rnd.uniform(.55, .7)
    pts = [(R*S+r*np.cos(a), R*S+r*np.sin(a)*sy) for a, r in zip(ang, rad)]
    d.polygon([(x, y+10*S) for x, y in pts], fill=(196, 176, 146, 255))    # 두께(아래쪽 그늘)
    d.polygon(pts, fill=(240, 230, 210, 255))
    for _ in range(3):                                                 # 반죽이 접힌 결
        x, y = R*S+rnd.uniform(-.4, .4)*R*S, R*S+rnd.uniform(-.2, .2)*R*S*sy
        d.arc((x-40*S, y-14*S, x+40*S, y+14*S), 200, 340, fill=(214, 198, 172, 255), width=5*S)
    d.ellipse((R*S-40*S, R*S-30*S*sy, R*S-6*S, R*S-16*S*sy), fill=(252, 247, 236, 255))   # 윤기
    im = im.resize((2*R, 2*R), Image.LANCZOS)
    if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    if scale != 1: w = max(int(2*R*scale), 8); im = im.resize((w, w), Image.LANCZOS)
    return im.rotate(rot, Image.BICUBIC) if rot else im

def bowl(px=580):
    t.piece = sujebi
    try: return t.bowl(broth='anchovy', tops=('potato', 'zucchini', 'onion'), liq='물', px=px)
    finally: t.piece = _piece

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    b = bowl(); bg = Image.new('RGBA', b.size, (251, 238, 218, 255)); bg.alpha_composite(b); bg.convert('RGB').save(f'{out}/12-bowl-sujebi.png')
