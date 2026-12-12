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
