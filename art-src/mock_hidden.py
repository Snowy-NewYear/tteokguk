# 목업 그림 만드는 도구 (게임 코드 아님). 사용: python mock_hidden.py 저장폴더
# 히든 메뉴(마라탕·수제비) 시안: 국물은 그대로 3개, 고명 15개(카다이프 빼고 6개 추가, 마라소스는 고명으로: 사용자 결정 2026-12-15)
# 마라소스는 국물이 아니라 고명 (처음엔 마라육수였다가 바꿈)
# 재료 그림은 사용자가 보낸 6-sujebi.webp, 7-malatang.webp 에서 자른 것 (사용자 결정 2026-12-15)
import os, sys
import numpy as np
from PIL import Image, ImageDraw
import mock_tray as T
HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1920, 1080

# 고명 15개: 카다이프 자리에 넓적당면, 뒤에 새 재료 5개
T.N = [('김치', 'kimchi'), ('대파', 'green_onion'), ('콘치즈떡', 'corn_cheese_tteok'), ('마늘', 'garlic'), ('소시지', 'sausage'),
       ('달걀지단', 'egg'), ('조개', 'clam'), ('넓적당면', 'glass_noodle'), ('김', 'seaweed'), ('고기', 'beef'),
       ('감자', 'potato'), ('애호박', 'zucchini'), ('양파', 'onion'), ('어묵볼', 'fish_ball'), ('마라소스', 'mala_sauce')]
# 쟁반: 11~14개일 때 자리 (접시를 조금 더 작게)
T.ROWS.update({11: (.84, (4, 4, 3)), 12: (.84, (4, 4, 4)), 13: (.8, (4, 5, 4)), 14: (.8, (5, 4, 5)), 15: (.8, (5, 5, 5))})
_layout = T.layout
def layout(n):
    if n <= 10: return _layout(n)
    k, rows = T.ROWS[n]; dx = 262*k+22; dy = 195*k+4; out = []
    for j, c in enumerate(rows):
        for i in range(c): out.append((T.CX+(i-(c-1)/2)*dx, T.CY+(j-(len(rows)-1)/2)*dy, k))
    return out
T.layout = layout

def tray_screen(sel):
    """고명 화면: 버튼은 5개씩 세 줄 (높이를 줄이고 글씨도 조금 작게)"""
    im = T.scene(sel)                                    # 쟁반과 접시는 원래 그림 그대로
    im = im.convert('RGBA'); d = ImageDraw.Draw(im)
    d.rectangle((0, 808, W, H), fill=(173, 62, 50)); d.rectangle((0, 808, W, 816), fill=(116, 46, 38))
    for i, (n, _) in enumerate(T.N):
        r, c = divmod(i, 5); cnt = 5
        w = 363; x = (W - (cnt*w + (cnt-1)*14))//2 + c*(w+14); y = 828+r*84
        d.rounded_rectangle((x, y+6, x+w, y+76), 12, fill=(116, 46, 38))
        d.rounded_rectangle((x, y, x+w, y+70), 12, fill=(255, 200, 86) if n in sel else (255, 247, 228))
        d.text((x+w//2, y+34), n, font=T.F(44), fill=(74, 44, 36), anchor='mm')
    return im.convert('RGB')

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '.'
    tray_screen(['넓적당면', '어묵볼', '마라소스']).save(f'{out}/11-tray-mala.png')
    tray_screen(['감자', '애호박', '양파']).save(f'{out}/11-tray-sujebi.png')
    tray_screen([n for n, _ in T.N]).save(f'{out}/11-tray-all.png')
