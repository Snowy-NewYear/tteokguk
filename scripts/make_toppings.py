# 잘 안 보이던 고명 그림을 다시 그린다 (assets/tteokguk/layers/ 의 sausage, corn_cheese, clam, potato, onion .png)
# 사용자 피드백 2026-12-18: "소시지 콘치즈는 티도 안남"
#   - 색을 진하게, 테두리를 어둡게 해서 흰 떡·뽀얀 국물 위에서도 보이게
#   - 한 덩어리 대신 2~3조각을 그릇 위에 흩어 놓는다
# 실행: python3 scripts/make_toppings.py  (파·김·달걀지단·고기·애호박·김치 그림은 그대로)
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
LAYERS = os.path.join(HERE, '..', 'assets', 'tteokguk', 'layers')
W, H = 96, 88

# 국물이 차는 자리 (이 밖으로 나가는 칸은 그리지 않는다)
MASK = Image.open(os.path.join(LAYERS, 'broth-bone.png')).convert('RGBA')


def inside(x, y):
    return 0 <= x < W and 0 <= y < H and MASK.getpixel((x, y))[3] > 0


# 조각 그림: 글자 한 칸 = 픽셀 한 칸, '.' 은 빈칸
SPRITES = {
    # 소시지: 비스듬히 썬 동그란 단면 (빨간 껍질 + 분홍 속살 + 반짝임)
    'sausage': ([
        '..oooo..',
        '.oRRRRo.',
        'oRplppRo',
        'oRpppRRo',
        '.oRRRRo.',
        '..oooo..',
    ], {'o': (112, 36, 28), 'R': (206, 72, 50), 'p': (238, 146, 112), 'l': (252, 200, 170)}),
    # 콘치즈떡: 녹은 치즈를 덮은 떡 위에 옥수수 알갱이
    'corn_cheese': ([
        '..oooooo..',
        '.oCcCCCCo.',
        'oCckdCkdCo',
        'oCCdCkdCCo',
        '.oCCCdCCo.',
        '..oooooo..',
    ], {'o': (160, 96, 22), 'C': (244, 182, 52), 'c': (252, 220, 120), 'k': (255, 240, 120), 'd': (214, 140, 30)}),
    # 조개: 줄무늬가 있는 부채꼴 껍데기
    'clam': ([
        '...ooo...',
        '.ooSSSoo.',
        'oSsSlSsSo',
        'oSsSsSsSo',
        '.oSSSSSo.',
        '..ooooo..',
    ], {'o': (82, 70, 72), 'S': (186, 168, 160), 's': (138, 120, 116), 'l': (226, 214, 206)}),
    # 감자: 깍둑썬 노란 조각 (윗면이 밝다)
    'potato': ([
        '.oooo.',
        'oLLLLo',
        'oLLLLo',
        'oPPPPo',
        'oPPPdo',
        '.oooo.',
    ], {'o': (140, 98, 40), 'L': (252, 230, 150), 'P': (232, 194, 104), 'd': (206, 160, 76)}),
    # 양파: 둥글게 휜 고리 모양 조각
    'onion': ([
        '..ooooo..',
        '.oWWWWWo.',
        'oWWoooWWo',
        'oWo...oWo',
        'oo.....oo',
    ], {'o': (168, 146, 96), 'W': (252, 248, 228)}),
}

# 조각을 놓을 자리 (왼쪽 위 칸). 다른 고명과 덜 겹치게 고명마다 자리를 나눴다
PLACES = {
    'sausage': [(62, 21), (70, 29), (56, 31)],
    'corn_cheese': [(17, 40), (29, 45)],
    'clam': [(57, 15), (67, 19), (22, 19)],
    'potato': [(19, 28), (27, 35), (15, 38)],
    'onion': [(64, 33), (71, 40)],
}


def main():
    for name, (rows, colors) in SPRITES.items():
        im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for px, py in PLACES[name]:
            for dy, row in enumerate(rows):
                for dx, ch in enumerate(row):
                    x, y = px + dx, py + dy
                    if ch != '.' and inside(x, y):
                        im.putpixel((x, y), colors[ch] + (255,))
        im.save(os.path.join(LAYERS, f'{name}.png'))
    print('고명 5장을 다시 그렸어요')


if __name__ == '__main__':
    main()
