# 잘라낸 그림(cut/)의 색감을 서로 어울리게 맞춘다 → toned/
# 1) 하얀 반짝임만 찾아 둘레 색으로 메우기  2) 쨍한 색을 조금 낮추기  3) 밝고 어두운 차이 조금 줄이기  4) 같은 따뜻한 빛 입히기
import os
import numpy as np
from PIL import Image, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__))
# 이름: (하얀 반짝임 기준: 가장 어두운 색이 이 값보다 밝으면 반짝임. None이면 지우지 않음, 채도, 대비)
FOOD = {
  'green_onion': (205, .80, .90), 'garlic': (222, .88, .95), 'egg': (None, .82, .92), 'seaweed': (95, .85, .95),
  'kadaif': (None, .82, .92), 'kimchi': (None, .80, .90), 'sausage': (190, .78, .90),
  'corn_cheese_tteok': (170, .85, .92), 'clam': (225, .95, .95), 'beef': (165, .90, .92),
  # 히든 메뉴 재료 (2026-12-15)
  'potato': (None, .85, .92), 'zucchini': (None, .82, .92), 'onion': (None, .85, .92), 'glass_noodle': (None, .85, .92), 'fish_ball': (None, .80, .92), 'mala_sauce': (None, .80, .92),
}
BOWL = ['bowl_empty', 'broth_beef', 'broth_anchovy', 'broth_milk']
LIGHT = np.array([1.0, .985, .955])       # 공통으로 입히는 따뜻한 빛
def blur(m, r): return np.asarray(Image.fromarray(np.clip(m*255, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype('float32')/255
def patch(rgb, hole, known, grow=7):
    """hole(반짝임)을 조금 넓혀서 둘레 색으로 메운다. 가까운 색부터 점점 먼 색으로 채운다"""
    m = np.asarray(Image.fromarray((hole*255).astype('uint8')).filter(ImageFilter.MaxFilter(grow))) > 0
    ok = known & ~m; out = rgb.copy(); todo = m.copy()
    for r in (4, 8, 16, 32, 64):
        w = blur(ok.astype('float32'), r)
        fill = np.dstack([blur(rgb[..., i]/255*ok, r)*255/np.maximum(w, .004) for i in range(3)])
        use = todo & (w > .05); out[use] = fill[use]; todo &= ~use
    s = np.maximum(blur(m.astype('float32'), 1.5), m)[..., None]
    return np.clip(rgb*(1-s)+out*s, 0, 255)
def grade(rgb, sat, con, alpha):
    l = (rgb*[.3, .59, .11]).sum(-1, keepdims=True); mean = l[alpha > 128].mean()
    rgb = l+(rgb-l)*sat
    return np.clip(((rgb-mean)*con+mean+3)*LIGHT, 0, 255)
def save(n, rgb, al): Image.fromarray(np.dstack([rgb, al]).astype('uint8')).save(f'{HERE}/toned/{n}.png')
os.makedirs(f'{HERE}/toned', exist_ok=True)
for n, (shine, sat, con) in FOOD.items():
    a = np.asarray(Image.open(f'{HERE}/cut/{n}.png')).astype('float32'); al = a[..., 3]; rgb = a[..., :3]
    if shine:
        hole = (rgb.min(-1) > shine) & (al > 128)
        H, W = hole.shape
        if n == 'corn_cheese_tteok': hole[int(H*.46):, int(W*.36):] = False   # 잘린 단면의 하얀 치즈는 남긴다
        rgb = patch(rgb, hole, al > 200, 5 if n in ('seaweed', 'beef', 'garlic') else 7)
    save(n, grade(rgb, sat, con, al), al)
for n in BOWL:
    a = np.asarray(Image.open(f'{HERE}/cut/{n}.png')).astype('float32'); al = a[..., 3]; rgb = a[..., :3]
    H, W = al.shape; yy, xx = np.mgrid[:H, :W]
    inside = ((xx-283)/250)**2+((yy-197)/172)**2 < 1
    cold = rgb[..., 2]-rgb[..., 0]                      # 그릇 벽은 푸르고(+), 국물은 누렇다(-)
    # 그릇 벽의 반짝임: 하얀 점. 푸른 벽 색으로만 메운다
    hole = (xx > 80) & (xx < 215) & (yy > 40) & (yy < 135) & inside & (rgb.min(-1) > 218)
    if n in ('broth_beef', 'broth_anchovy'): hole &= cold > -14
    if n == 'broth_milk': hole &= ((xx-283)/250)**2+((yy-228)/152)**2 > 1
    rgb = patch(rgb, hole, inside & (cold > 12) & (al > 200), 9)
    # 국물 위의 반짝임: 둘레보다 밝은 점. 국물 색으로만 메운다
    if n in ('broth_beef', 'broth_anchovy'):
        cold = rgb[..., 2]-rgb[..., 0]; soup = inside & (cold < -14)
        box = (xx > 60) & (xx < 190) & (yy > 100) & (yy < 205) & soup
        lv = rgb.sum(-1)/3
        rgb = patch(rgb, box & (lv > np.median(lv[box])+(7 if n == 'broth_beef' else 42)), soup, 7)
    # 메운 자리에 남은 얼룩을 벽 색끼리만 부드럽게 펴 준다
    wall = (inside & (rgb[..., 2]-rgb[..., 0] > 12) & (al > 200)).astype('float32')
    def soft(c): return np.asarray(Image.fromarray(np.clip(c, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(9))).astype('float32')
    w = np.maximum(soft(wall*255), 1)/255
    sm = np.stack([soft(rgb[..., i]*wall)/w for i in range(3)], -1)
    k = (np.clip((235-xx)/30, 0, 1)*np.clip((165-yy)/30, 0, 1)*wall)[..., None]
    rgb = rgb*(1-k)+sm*k
    save(n, grade(rgb, .84, .96, al), al)
