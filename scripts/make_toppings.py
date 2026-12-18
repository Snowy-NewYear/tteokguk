# 떡국 고명 그림을 다시 그린다 (assets/tteokguk/layers/ 의 고명 .png 10장. 김치는 국물 전체라 그대로)
# 사용자 피드백 2026-12-18:
#   "고명이 떡에 비해 너무 작다, 조금씩만 올려도 크게"
#   "둥둥 떠 있고 조화롭지 못하다" → 새까만 테두리 대신 재료 자기 색의 진한 테두리, 아래쪽에 옅은 그림자
#   "조개·콘치즈떡·감자·애호박·달걀지단은 못 알아보겠다" → 재료 고르기 버튼 그림(public/art/top_*.webp)을 보고 그 모양대로
# 실행: python3 scripts/make_toppings.py
import math
import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
LAYERS = os.path.join(HERE, '..', 'assets', 'tteokguk', 'layers')
W, H = 96, 88

# 국물이 차는 자리 (이 밖으로 나가는 칸은 그리지 않는다)
MASK = Image.open(os.path.join(LAYERS, 'broth-bone.png')).convert('RGBA')


def inside(x, y):
    return 0 <= x < W and 0 <= y < H and MASK.getpixel((x, y))[3] > 0


# ── 모양 만들기 (칸들의 모음) ──
def ellipse(cx, cy, rx, ry, ang=0):
    a = math.radians(ang)
    out = set()
    R = int(max(rx, ry)) + 2
    for y in range(int(cy) - R, int(cy) + R + 1):
        for x in range(int(cx) - R, int(cx) + R + 1):
            dx, dy = x + 0.5 - cx, y + 0.5 - cy
            u = dx * math.cos(a) + dy * math.sin(a)
            v = -dx * math.sin(a) + dy * math.cos(a)
            if (u / rx) ** 2 + (v / ry) ** 2 <= 1:
                out.add((x, y))
    return out


def strip(x0, y0, x1, y1, w):
    """(x0,y0)에서 (x1,y1)까지 굵기 w인 띠 (달걀지단·김·양파 가닥)"""
    out = set()
    L = math.hypot(x1 - x0, y1 - y0) or 1
    for y in range(int(min(y0, y1)) - 2, int(max(y0, y1)) + 3):
        for x in range(int(min(x0, x1)) - 2, int(max(x0, x1)) + 3):
            px, py = x + 0.5, y + 0.5
            t = max(0, min(1, ((px - x0) * (x1 - x0) + (py - y0) * (y1 - y0)) / (L * L)))
            if math.hypot(px - (x0 + t * (x1 - x0)), py - (y0 + t * (y1 - y0))) <= w / 2:
                out.add((x, y))
    return out


def arc(cx, cy, r, a0, a1, w, squash=0.6):
    """둥글게 휜 가닥 (양파): 각도 a0→a1 사이의 고리 조각"""
    out = set()
    steps = 24
    for i in range(steps):
        t0 = math.radians(a0 + (a1 - a0) * i / steps)
        t1 = math.radians(a0 + (a1 - a0) * (i + 1) / steps)
        out |= strip(cx + r * math.cos(t0), cy + r * squash * math.sin(t0),
                     cx + r * math.cos(t1), cy + r * squash * math.sin(t1), w)
    return out


# ── 칠하기 ──
def shaded(face, pal, light_dir=(-0.6, -0.8)):
    """한 조각: 테두리는 재료 자기 색의 진한 색, 안쪽은 왼쪽 위가 밝고 오른쪽 아래가 어둡다"""
    line, base, light, shade = pal
    xs = [x for x, _ in face]
    ys = [y for _, y in face]
    mx, my = sum(xs) / len(xs), sum(ys) / len(ys)
    span = max(max(xs) - min(xs), max(ys) - min(ys), 1)
    px = {}
    for x, y in face:
        if any((x + ex, y + ey) not in face for ex, ey in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            px[(x, y)] = line
            continue
        t = ((x - mx) * light_dir[0] + (y - my) * light_dir[1]) / span
        px[(x, y)] = light if t > 0.15 else shade if t < -0.15 else base
    return px


def flat(face, line, fill):
    """가는 가닥용: 가장자리만 진하게"""
    return {(x, y): (line if any((x + ex, y + ey) not in face for ex, ey in ((1, 0), (-1, 0), (0, 1), (0, -1))) else fill)
            for x, y in face}


def two_tone(face, top, bottom):
    """가는 가닥용: 윗줄은 밝은 색, 아랫줄은 진한 색 (테두리 없이 도톰해 보이게)"""
    return {(x, y): (top if (x, y - 1) not in face else bottom) for x, y in face}


def layer(pieces):
    """조각들을 차례로 겹친 뒤, 오른쪽 아래로 옅은 그림자를 깔아 국물·떡 위에 얹힌 느낌을 낸다"""
    px = {}
    for p in pieces:
        px.update(p)
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    for (x, y) in px:
        for sx, sy in ((1, 1), (0, 1)):
            q = (x + sx, y + sy)
            if q not in px and inside(*q):
                im.putpixel(q, (90, 60, 30, 60))
    for (x, y), c in px.items():
        if inside(x, y):
            im.putpixel((x, y), c + (255,))
    return im


# ── 고명마다 그리기 ──
# 사용자 피드백: "조금씩만 올리더라도 크게" → 조각 수는 2~3개로 줄이고 한 조각을 떡 반 개~한 개만 하게.
# 정답 고명(파·지단·김·고기)은 가운데에 모이고, 나머지는 고명끼리 덜 겹치게 자리를 나눴다.
EDGE4 = ((1, 0), (-1, 0), (0, 1), (0, -1))


def edge(s, p):
    return any((p[0] + ex, p[1] + ey) not in s for ex, ey in EDGE4)


def beef(cx=62, cy=35):  # 깍둑 썬 소고기 3덩이 (모서리가 둥근 네모, 윗면이 밝다)
    pieces = []
    for dx, dy in ((-6, -3), (5, -4), (0, 4)):
        x0, y0 = cx + dx, cy + dy
        face = {(x, y) for x in range(x0 - 5, x0 + 5) for y in range(y0 - 4, y0 + 4)}
        face -= {(x0 - 5, y0 - 4), (x0 + 4, y0 - 4), (x0 - 5, y0 + 3), (x0 + 4, y0 + 3)}  # 모서리 깎기
        px = {}
        for x, y in face:
            if edge(face, (x, y)):
                px[(x, y)] = (86, 40, 28)
            elif y <= y0 - 2:
                px[(x, y)] = (188, 112, 80)  # 윗면 (밝다)
            elif x >= x0 + 2:
                px[(x, y)] = (112, 56, 38)  # 오른쪽 옆면 (어둡다)
            else:
                px[(x, y)] = (150, 80, 56)  # 앞면
        for x, y in ((x0 - 2, y0 + 1), (x0, y0), (x0 + 1, y0 + 2)):  # 고기 결
            px[(x, y)] = (124, 62, 42)
        pieces.append(px)
    return layer(pieces)


def clam(cx=26, cy=24):  # 조개 2개: 위가 둥근 부채꼴 껍데기에 동심원 줄무늬
    pieces = []
    for ox, oy in ((-5, -2), (6, 3)):
        x0, y0 = cx + ox, cy + oy
        hx, hy = x0, y0 + 6  # 경첩 (아래 가운데)
        face = {(x, y) for x, y in ellipse(x0, y0 + 1, 9.0, 7.5) if y <= hy}
        px = {}
        for x, y in face:
            if edge(face, (x, y)):
                px[(x, y)] = (98, 74, 60)
                continue
            d = math.hypot((x + 0.5 - hx) / 1.25, y + 0.5 - hy)
            band = int(d / 2.0) % 2
            lit = (x - x0) + (y - y0) < 0
            px[(x, y)] = ((156, 124, 98) if band else (238, 222, 196) if lit else (214, 190, 162))
        for x in range(hx - 2, hx + 3):  # 경첩 혹
            px[(x, hy - 1)] = (98, 74, 60)
        pieces.append(px)
    return layer(pieces)


def corn_cheese(cx=27, cy=42):  # 콘치즈떡: 동그란 떡 하나 + 반 잘라 속(치즈·옥수수)이 보이는 떡 하나
    whole = shaded(ellipse(cx - 6, cy - 2, 8.5, 6.8, -10),
                   ((176, 136, 60), (236, 206, 120), (248, 228, 162), (214, 178, 92)))
    x1, y1 = cx + 6, cy + 3
    cut_face = ellipse(x1, y1, 8.8, 7.0, 10)
    cut = flat(cut_face, (176, 136, 60), (240, 212, 128))
    filling = ellipse(x1, y1, 6.4, 4.8, 10)
    for p in filling:  # 속: 크림색 치즈
        cut[p] = (196, 160, 90) if edge(filling, p) else (252, 244, 218)
    for dx, dy in ((-3, -1), (1, -2), (-1, 2), (3, 1)):  # 노란 옥수수 알갱이 (2×2칸)
        for ex, ey in ((0, 0), (1, 0), (0, 1), (1, 1)):
            cut[(x1 + dx + ex, y1 + dy + ey)] = (255, 226, 90) if ey == 0 else (238, 176, 20)
    return layer([whole, cut])


def egg(cx=49, cy=26):  # 달걀지단: 채 썬 노란 가닥(많이) + 흰 가닥(조금). 가닥 사이를 띄워 하나하나 보이게
    yel = ((255, 222, 96), (232, 170, 36))
    wht = ((255, 255, 250), (200, 188, 164))
    pieces = []
    for (x0, y0, x1, y1), col in (
        ((-12, -6, 7, -8), yel), ((-9, -2, 12, -1), wht), ((-13, 2, 6, 0), yel),
        ((-4, 5, 13, 2), yel), ((-10, 8, 8, 9), wht), ((2, -7, 10, 6), yel),
    ):
        pieces.append(two_tone(strip(cx + x0, cy + y0, cx + x1, cy + y1, 3.0), *col))
    return layer(pieces)


def scallion(cx=35, cy=32):  # 송송 썬 대파: 진한 초록 테두리 + 연두 속 + 가운데 구멍이 있는 고리 3개
    pieces = []
    for dx, dy in ((0, -6), (6, 2), (-6, 3)):
        x0, y0 = cx + dx, cy + dy
        outer = ellipse(x0, y0, 6.4, 5.0)
        hole = ellipse(x0, y0, 3.2, 2.3)
        px = {}
        for x, y in outer:
            px[(x, y)] = (58, 112, 36) if edge(outer, (x, y)) else (120, 182, 76) if y > y0 else (160, 210, 108)
        for p in hole:
            px[p] = (196, 228, 150) if edge(hole, p) else (236, 246, 214)
        pieces.append(px)
    return layer(pieces)


def laver(cx=48, cy=38):  # 김가루: 가늘게 자른 김 가닥이 흩어져 쌓임
    pieces = []
    for x0, y0, x1, y1 in ((-12, -3, 0, -6), (-3, -4, 11, -1), (-11, 1, 3, 3), (1, 0, 12, 4),
                           (-6, -7, -2, 4), (4, -6, 7, 6), (-12, 6, -3, 3), (-2, 7, 9, 6)):
        pieces.append(flat(strip(cx + x0, cy + y0, cx + x1, cy + y1, 1.8), (28, 34, 26), (64, 78, 54)))
    return layer(pieces)


def sausage(cx=68, cy=24):  # 햄 소시지: 빨간 껍질 테두리의 분홍 동그라미 2장
    pieces = []
    for dx, dy in ((-5, -2), (5, 3)):
        x0, y0 = cx + dx, cy + dy
        face = ellipse(x0, y0, 8.0, 6.4)
        rim = {p for p in face if edge(face, p)}
        inner = face - rim
        inner_rim = {p for p in inner if edge(inner, p)}
        px = {}
        for p in face:
            px[p] = (136, 38, 38) if p in rim else (204, 68, 62) if p in inner_rim else (236, 140, 132)
        for ox, oy in ((-3, -2), (2, -3), (3, 1), (-1, 1), (-4, 2), (1, 3)):  # 점박이
            px[(x0 + ox, y0 + oy)] = (250, 192, 182)
        for ox in range(-4, 0):  # 반짝임
            px[(x0 + ox, y0 - 4)] = (248, 180, 170)
        pieces.append(px)
    return layer(pieces)


def potato(cx=33, cy=31):  # 깍둑 썬 감자 3덩이 (모서리가 둥근 노란 덩어리)
    pal = ((156, 122, 64), (238, 214, 146), (252, 236, 186), (212, 182, 110))
    return layer([shaded(ellipse(cx + dx, cy + dy, 6.6, 5.6, a), pal) for dx, dy, a in
                  ((-6, -4, 15), (6, -2, -20), (0, 5, 5))])


def zucchini(cx=60, cy=39):  # 반달 썬 애호박 2장: 둥근 쪽은 진초록 껍질, 곧은 쪽은 연두 속살, 씨
    pieces = []
    for dx, dy, flip in ((-5, -1, 1), (6, 4, -1)):
        x0, y0 = cx + dx, cy + dy
        face = {p for p in ellipse(x0, y0, 9.5, 8.0) if (p[1] - y0) * flip <= 0}
        inner = {p for p in ellipse(x0, y0, 7.6, 6.0) if (p[1] - y0) * flip <= 0}
        px = {}
        for x, y in face:
            straight = y == y0
            if (x, y) in inner and not straight:
                px[(x, y)] = (228, 238, 182)
            else:
                px[(x, y)] = (160, 182, 104) if straight else (60, 112, 40)
        for ox in (-4, -2, 0, 2, 4):  # 씨
            px[(x0 + ox, y0 - 3 * flip)] = (182, 200, 120)
        pieces.append(px)
    return layer(pieces)


def onion(cx=50, cy=24):  # 결대로 썬 양파: 휜 하얀 가닥 3개 (윗줄 밝고 아랫줄 그늘)
    pieces = []
    for dx, dy, r, a0, a1 in ((-5, 6, 11, 205, 325), (6, 4, 10, 215, 335), (0, -2, 10, 200, 320)):
        face = arc(cx + dx, cy + dy, r, a0, a1, 3.2, squash=0.7)
        pieces.append(two_tone(face, (255, 254, 246), (196, 182, 146)))
    return layer(pieces)


DRAW = {
    'beef': beef, 'clam': clam, 'corn_cheese': corn_cheese, 'egg': egg, 'scallion': scallion,
    'laver': laver, 'sausage': sausage, 'potato': potato, 'zucchini': zucchini, 'onion': onion,
}


def main():
    for name, draw in DRAW.items():
        draw().save(os.path.join(LAYERS, f'{name}.png'))
    print(f'고명 {len(DRAW)}장을 다시 그렸어요')


if __name__ == '__main__':
    main()
