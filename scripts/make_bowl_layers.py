# 떡국 그릇의 국물·떡 그림을 코드로 다시 그린다 (assets/tteokguk/layers/ 의 broth-*.png, {normal,uneven,sujebi}-*.png)
# 사용자 피드백 2026-12-18: "이상한 떡국은 거의 음쓰 같음 → 지금 구조는 살리고 예전 떡국 그림 같은 느낌으로"
#   - 국물: 탁한 회색빛 대신 따뜻한 색 + 위쪽 그림자 + 반짝이는 줄
#   - 떡: 납작한 흰 얼룩 대신 예전처럼 도톰한 타원(옆면 그림자 + 윗면 밝은 곳)
#   - 썰기 실패: 같은 통통한 떡인데 두께·크기가 제각각 (반 잘린 것, 두꺼운 것, 얇은 것)
#   - 수제비: 손으로 뜯은 둥글둥글한 반죽 조각
# 실행: python3 scripts/make_bowl_layers.py  (그릇·고명 그림과 variants.json은 그대로)
import math
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
LAYERS = os.path.join(HERE, '..', 'assets', 'tteokguk', 'layers')
W, H = 96, 88

# 국물이 차는 자리 = 지금 국물 그림이 칠해진 칸 (그릇 안쪽 타원)
MASK = Image.open(os.path.join(LAYERS, 'broth-bone.png')).convert('RGBA')
inside = lambda x, y: 0 <= x < W and 0 <= y < H and MASK.getpixel((x, y))[3] > 0
CELLS = [(x, y) for y in range(H) for x in range(W) if inside(x, y)]
CX = sum(x for x, _ in CELLS) / len(CELLS)
CY = sum(y for _, y in CELLS) / len(CELLS)
TOP = min(y for _, y in CELLS)
BOT = max(y for _, y in CELLS)


# ── 국물 ──
BROTHS = {
    # 이름: (기본, 그림자, 밝은 곳, 반짝임)
    'bone': ((240, 226, 198), (216, 194, 158), (249, 240, 222), (255, 252, 242)),  # 사골: 뽀얗고 따뜻한 미색
    'anchovy': ((228, 186, 116), (198, 150, 86), (240, 207, 146), (252, 234, 194)),  # 멸치: 맑은 황금빛
    'milk': ((247, 244, 237), (222, 218, 210), (253, 252, 249), (255, 255, 255)),  # 우유: 하얀 우유색
}


def broth(colors):
    base, shade, light, glint = colors
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for x, y in CELLS:
        c = base
        # 위쪽 가장자리: 그릇 테두리가 드리운 그림자 (두세 줄)
        if not inside(x, y - 2) or not inside(x, y - 3):
            c = shade
        # 아래쪽 가운데: 빛을 받아 조금 밝다 (납작한 타원 모양)
        elif ((x - CX) / 30) ** 2 + ((y - (BOT - 7)) / 6) ** 2 <= 1:
            c = light
        im.putpixel((x, y), c + (255,))
    # 반짝이는 짧은 줄 (왼쪽 위·오른쪽 아래)
    for x0, y0, n in ((20, 20, 5), (23, 21, 2), (70, 46, 4), (67, 47, 2)):
        for i in range(n):
            if inside(x0 + i, y0):
                im.putpixel((x0 + i, y0), glint + (255,))
    return im


# ── 떡 색 (테두리, 옆면, 윗면, 밝은 곳, 윗면 그림자) ──
TINTS = {
    'plain': ((204, 180, 150), (224, 204, 174), (252, 245, 228), (255, 253, 246), (238, 225, 202)),
    'honey': ((164, 104, 46), (220, 154, 76), (244, 198, 116), (253, 226, 160), (232, 178, 98)),
    'buldak': ((146, 58, 42), (198, 90, 60), (226, 124, 86), (243, 164, 124), (212, 106, 74)),
    'honey-buldak': ((156, 82, 42), (210, 122, 66), (236, 158, 94), (248, 194, 134), (224, 140, 80)),
}


def ellipse_cells(cx, cy, rx, ry, ang, cut=None):
    """회전한 타원 안의 칸들. cut=(nx, ny, d): nx*x'+ny*y' <= d 인 쪽만 남김 (반 잘린 떡)"""
    a = math.radians(ang)
    ca, sa = math.cos(a), math.sin(a)
    out = set()
    R = int(max(rx, ry)) + 2
    for y in range(int(cy) - R, int(cy) + R + 1):
        for x in range(int(cx) - R, int(cx) + R + 1):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            u = dx * ca + dy * sa
            v = -dx * sa + dy * ca
            if (u / rx) ** 2 + (v / ry) ** 2 <= 1 and (cut is None or cut[0] * u + cut[1] * v <= cut[2]):
                out.add((x, y))
    return out


def blob_cells(cx, cy, r, stretch, ang, seed):
    """손으로 뜯은 반죽 모양: 반지름이 각도마다 부드럽게 들쭉날쭉한 납작한 덩어리 (수제비)"""
    out = set()
    a = math.radians(ang)
    R = int(r * stretch * 1.4) + 2
    for y in range(int(cy) - R, int(cy) + R + 1):
        for x in range(int(cx) - R, int(cx) + R + 1):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            u = dx * math.cos(a) + dy * math.sin(a)
            v = -dx * math.sin(a) + dy * math.cos(a)
            th = math.atan2(v, u / stretch)
            rr = r * (1 + 0.16 * math.sin(2 * th + seed) + 0.09 * math.sin(3 * th + seed * 2.3))
            if (u / stretch) ** 2 + v * v <= rr * rr:
                out.add((x, y))
    return out


def paint_piece(px, face, thick, tint, fold=None):
    """떡 한 조각: 국물에 반쯤 잠긴 모습으로 그린다. px: 칸 → (색, 불투명도)
    - 윗면 위쪽: 국물 위로 나온 부분 (진하게, 테두리·밝은 곳·그림자)
    - 윗면 아래쪽 두세 줄: 국물에 잠기기 시작 (반투명, 진한 테두리 없음)
    - 옆면: 국물 속에 잠김 (거의 투명해서 국물 색이 비친다) + 물 경계의 반짝이는 한 줄"""
    line, side, top, light, shade = tint
    body = set(face)
    for t in range(1, thick + 1):
        body |= {(x, y + t) for x, y in face}
    # 옆면: 국물 속에 잠겨 흐릿하게 비친다
    for x, y in body - face:
        px[(x, y)] = (side, 70)
    # 물 경계: 윗면 바로 아래 한 줄에 국물이 떡에 닿아 반짝이는 선
    for x, y in face:
        if (x, y + 1) not in face and (x, y + 1) in body:
            px[(x, y + 1)] = ((255, 255, 250), 95)
    # 윗면
    xs = [x for x, _ in face]
    ys = [y for _, y in face]
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    span = max(max(xs) - min(xs), max(ys) - min(ys), 1)
    for x, y in face:
        # 아래쪽으로 몇 칸 안에 윗면이 끝나면 = 국물에 잠기기 시작하는 곳
        depth = next((d for d in (1, 2, 3) if (x, y + d) not in face), 4)
        edge = any((x + ex, y + ey) not in face for ex, ey in ((1, 0), (-1, 0), (0, -1)))
        t = ((x - mx) * -0.6 + (y - my) * -0.8) / span  # 왼쪽 위에서 빛이 온다
        c = light if t > 0.18 else shade if t < -0.2 else top
        if depth == 1:
            px[(x, y)] = (shade, 120)  # 물에 거의 잠긴 가장자리
        elif depth == 2:
            px[(x, y)] = (line if edge else c, 185)
        else:
            px[(x, y)] = (line if edge else c, 255)
    if fold:  # 수제비의 접힌 주름
        for x, y in fold:
            if (x, y) in face and px[(x, y)][1] == 255:
                px[(x, y)] = (shade, 255)


def dough(pieces, tint):
    """pieces: [(윗면 칸들, 두께, 주름)] 뒤(위쪽)부터 한 조각씩 겹쳐 그린다. 국물 밖으로 나간 칸은 지운다"""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for face, thick, fold in sorted(pieces, key=lambda p: sum(y for _, y in p[0]) / len(p[0])):
        px = {}
        paint_piece(px, face, thick, tint, fold)
        layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for (x, y), (c, a) in px.items():
            if inside(x, y) and inside(x, y + 1):
                layer.putpixel((x, y), c + (a,))
        im = Image.alpha_composite(im, layer)
    return im


# 정상 떡: 예전 그림처럼 비슷한 크기의 도톰한 타원이 비스듬히 겹친다
NORMAL = [
    (26, 22, -20), (47, 19, 14), (68, 23, -18), (18, 36, 22),
    (38, 33, -26), (60, 36, 18), (76, 38, -30), (30, 47, -8), (52, 48, 10),
]
normal_pieces = [(ellipse_cells(x, y, 10.5, 5.0, a), 2, None) for x, y, a in NORMAL]

# 썰기 실패: 같은 떡인데 크기·두께가 제각각 (반 잘린 것, 두꺼운 덩어리, 얇고 긴 것)
UNEVEN = [
    (26, 22, -20, 13.5, 5.4, 2, None),  # 너무 긴 것
    (47, 19, 14, 5.6, 4.8, 4, None),  # 짧고 두꺼운 덩어리
    (68, 23, -18, 10.5, 5.0, 2, (1, 0, 1.0)),  # 반 잘린 것
    (18, 36, 22, 6.4, 5.6, 4, None),  # 둥글고 두꺼운 덩어리
    (38, 33, -26, 13.0, 3.2, 1, None),  # 얇고 긴 것
    (60, 36, 18, 10.5, 5.0, 2, (-1, 0.2, 1.5)),  # 반 잘린 것
    (76, 38, -30, 5.0, 3.2, 1, None),  # 부스러기만 한 것
    (30, 47, -8, 7.0, 4.2, 3, None),
    (52, 48, 10, 12.0, 5.8, 2, None),
]
uneven_pieces = [(ellipse_cells(x, y, rx, ry, a, cut), t, None) for x, y, a, rx, ry, t, cut in UNEVEN]

# 수제비: 손으로 뜯은 큼직하고 둥글둥글한 반죽 (동그라미 몇 개를 합친 모양 + 접힌 주름)
SUJEBI = [
    (25, 22, 5.4, 1.5, -15, 0.3), (48, 19, 5.0, 1.6, 10, 1.7), (69, 24, 5.2, 1.4, -20, 2.9),
    (18, 37, 4.8, 1.4, 25, 4.1), (39, 34, 5.6, 1.5, -30, 5.2), (61, 37, 5.2, 1.6, 15, 0.9),
    (31, 47, 4.8, 1.5, -5, 2.2), (52, 48, 5.2, 1.5, 12, 3.6),
]
sujebi_pieces = []
for x, y, r, st, ang, seed in SUJEBI:
    face = blob_cells(x, y, r, st, ang, seed)
    fold = {(int(x - 3 + i), int(y + 1 - (i // 3))) for i in range(6)}  # 가운데 접힌 주름 한 줄
    sujebi_pieces.append((face, 2, fold))


def main():
    for name, colors in BROTHS.items():
        broth(colors).save(os.path.join(LAYERS, f'broth-{name}.png'))
    for shape, pieces in (('normal', normal_pieces), ('uneven', uneven_pieces), ('sujebi', sujebi_pieces)):
        for tint_name, tint in TINTS.items():
            dough(pieces, tint).save(os.path.join(LAYERS, f'{shape}-{tint_name}.png'))
    print('국물 3장, 떡 12장을 다시 그렸어요')


if __name__ == '__main__':
    main()
