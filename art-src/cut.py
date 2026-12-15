# 받은 그림(투명 배경)에서 재료를 하나씩 잘라 PNG로 만든다
# 배경에 아주 흐리게 남은 얼룩(투명도 64 이하)은 지운다
import os
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
# 표의 None은 쓰지 않는 그림 (조개·고기·콘치즈·고구마떡은 5번 그림을 쓴다: 사용자 결정 2026-12-12)
SHEETS = {
  '1-bowls': (2, 2, ['bowl_empty', 'broth_beef', 'broth_anchovy', 'broth_milk']),
  '2-toppings-a': (3, 3, ['green_onion', 'garlic', 'egg', 'seaweed', None, None, 'kadaif', 'chocolate', None]),
  '3-toppings-b': (3, 3, ['mala', None, 'sausage', 'shrimp', 'kimchi', 'carrot', 'cabbage', 'enoki', 'tteok']),
  '4-finished': (1, 1, ['finished']),
  '5-toppings-c': (2, 2, ['corn_cheese_tteok', 'sweet_potato_tteok', 'clam', 'beef']),
  # 히든 메뉴 재료 (사용자 그림 2026-12-15). 마라탕 그림은 3x3, 수제비 그림은 위 3개 아래 2개라 아래 BOXES로 자른다
  '7-malatang': (3, 3, [None, None, None, None, None, None, 'glass_noodle', 'fish_ball', 'mala_sauce']),
}
# 칸이 고르지 않은 그림: 이름별로 자를 네모 (왼쪽, 위, 오른쪽, 아래 비율)
BOXES = {
  '6-sujebi': {'potato': (0, 0, .34, .5), 'zucchini': (.34, 0, .66, .5), 'onion': (.66, 0, 1, .5), 'shiitake': (0, .5, .5, 1), 'chili': (.5, .5, 1, 1)},
}
for sheet, (cols, rows, names) in SHEETS.items():
    a = np.asarray(Image.open(f'{HERE}/{sheet}.webp').convert('RGBA')).copy()
    a[a[..., 3] <= 64] = 0
    H, W = a.shape[:2]
    for i, name in enumerate(names):
        if not name: continue
        r, c = divmod(i, cols)
        out = Image.fromarray(a[r*H//rows:(r+1)*H//rows, c*W//cols:(c+1)*W//cols], 'RGBA')
        box = out.getchannel('A').point(lambda v: 255 if v > 160 else 0).getbbox()
        out.crop(box).save(f'{HERE}/cut/{name}.png')
        print(name, box)
for sheet, parts in BOXES.items():
    a = np.asarray(Image.open(f'{HERE}/{sheet}.webp').convert('RGBA')).copy()
    a[a[..., 3] <= 64] = 0
    H, W = a.shape[:2]
    for name, (l, t, r, b) in parts.items():
        out = Image.fromarray(a[int(t*H):int(b*H), int(l*W):int(r*W)], 'RGBA')
        box = out.getchannel('A').point(lambda v: 255 if v > 160 else 0).getbbox()
        out.crop(box).save(f'{HERE}/cut/{name}.png')
        print(name, box)
