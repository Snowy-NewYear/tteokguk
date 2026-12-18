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


def layer(pieces, sunk=False):
    """조각들을 차례로 겹친다.
    sunk=False (위에 얹는 고명: 대파·김·달걀지단): 오른쪽 아래로 옅은 그림자를 깔아 떡 위에 얹힌 느낌
    sunk=True (국에 들어간 재료): 떡처럼 아래쪽 몇 줄을 점점 투명하게 해서 국물에 반쯤 잠긴 느낌
      - 맨 아래 줄: 국물 표면이 닿아 희미하게 반짝이는 선
      - 그 위 두 줄: 반투명 (국물 색이 비친다)"""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if not sunk:
        px = {}
        for p in pieces:
            px.update(p)
        for (x, y) in px:
            for sx, sy in ((1, 1), (0, 1)):
                q = (x + sx, y + sy)
                if q not in px and inside(*q):
                    im.putpixel(q, (90, 60, 30, 60))
        for (x, y), c in px.items():
            if inside(x, y):
                im.putpixel((x, y), c + (255,))
        return im
    for p in pieces:  # 조각마다 따로 잠기게 그려서 겹친다
        one = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        ys = [y for _, y in p]
        top, bot = min(ys), max(ys)
        # 물높이: 조각 위에서 70% 되는 줄 (가는 양파 가닥은 아래쪽 줄만 잠기게)
        water = top + max(1, round((bot - top) * (0.8 if sunk == 'light' else 0.7)))
        row = [x for x, y in p if y == water]
        for (x, y), c in p.items():
            if not inside(x, y):
                continue
            if y < water:  # 국물 위로 나온 부분: 그대로
                one.putpixel((x, y), c + (255,))
            elif y == water:  # 물 경계선: 재료 색을 살짝만 밝게 (새하얀 선은 너무 튀어서)
                one.putpixel((x, y), tuple(round(v + (255 - v) * 0.3) for v in c) + (215,))
            else:  # 국물 속: 깊을수록 흐릿하게 (국물 색이 비친다)
                d = y - water
                one.putpixel((x, y), c + (max(60, 150 - 25 * d),))
        if row:  # 조각 양옆으로 국물이 살짝 밀려난 물결 (밝은 점 두 칸씩)
            for x, a in ((min(row) - 1, 60), (min(row) - 2, 30), (max(row) + 1, 60), (max(row) + 2, 30)):
                if inside(x, water) and (x, water) not in p:
                    one.putpixel((x, water), (255, 250, 236, a))
        im = Image.alpha_composite(im, one)
    return im


# ── 고명마다 그리기 ──
# 사용자 피드백: "조금씩만 올리더라도 크게" → 조각 수는 2~3개로 줄이고 한 조각을 떡 반 개~한 개만 하게.
# 정답 고명(파·지단·김·고기)은 가운데에 모이고, 나머지는 고명끼리 덜 겹치게 자리를 나눴다.
EDGE4 = ((1, 0), (-1, 0), (0, 1), (0, -1))


def edge(s, p):
    return any((p[0] + ex, p[1] + ey) not in s for ex, ey in EDGE4)


def beef(cx=67, cy=35):  # 소고기 2점: 큼직한 네모 조각에 비스듬히 결이 난 고기 (진한 결·밝은 결이 줄지어)
    pieces = []
    for dx, dy, w, h in ((-5, -3, 15, 10), (6, 4, 14, 9)):
        x0, y0 = cx + dx - w // 2, cy + dy - h // 2
        # 살짝 기울어진 평행사변형: 아래로 3줄 내려갈 때마다 1칸씩 왼쪽으로 밀린다
        shift = lambda y: -((y - y0) // 3)
        face = {(x + shift(y), y) for x in range(x0, x0 + w) for y in range(y0, y0 + h)}
        # 모서리를 조금씩 깎아서 칼로 썬 고기처럼
        bottom = y0 + h - 1
        face -= {(x0, y0), (x0 + w - 1 + shift(bottom), bottom), (x0 + shift(bottom), bottom)}
        px = {}
        for x, y in face:
            if edge(face, (x, y)):
                px[(x, y)] = (84, 40, 28)
                continue
            g = (x - x0 + 2 * (y - y0)) % 6  # 비스듬한 결 (6칸마다 한 벌)
            px[(x, y)] = ((116, 56, 38) if g == 0 else (190, 118, 86) if g == 3 else
                          (172, 100, 72) if g in (2, 4) else (150, 82, 58))
        pieces.append(px)
    return layer(pieces, sunk=True)


def clam(cx=30, cy=25, thin=True, radial=True):  # 조개 2개: 위는 넓고 둥글며 아래 경첩(꼭지)으로 모이는 껍데기, 테두리와 나란한 줄무늬
    # thin: 갈색 줄을 얇게, radial: 경첩에서 퍼지는 얇은 세로선
    pieces = []
    for ox, oy in ((-5, -3), (7, 3)):
        x0, y0 = cx + ox, cy + oy
        rx, top, hy = 10.0, y0 - 7, y0 + 7  # 너비 반, 맨 위, 경첩
        mid = 0.42  # 가장 넓은 높이 (위에서부터 비율)

        def half(y):
            t = (y - top) / (hy - top)
            if t < 0 or t > 1:
                return -1
            if t < mid:
                return rx * math.sqrt(max(0, 1 - ((mid - t) / mid) ** 2))
            return rx * (1 - (t - mid) / (1 - mid)) ** 0.75 + 1.0  # 아래로 갈수록 꼭지 쪽으로 뾰족하게 모인다

        def within(x, y, k):  # 경첩을 중심으로 k배 줄인 껍데기 모양 안인가
            X, Y = x0 + (x + 0.5 - x0) / k, hy + (y + 0.5 - hy) / k
            return abs(X - x0) <= half(Y)

        face = {(x, y) for y in range(top, hy + 1) for x in range(x0 - 11, x0 + 12) if within(x, y, 1)}
        px = {}
        for x, y in face:
            if edge(face, (x, y)):
                px[(x, y)] = (96, 70, 54)
                continue
            k = next(kk / 20 for kk in range(1, 21) if within(x, y, kk / 20))  # 몇 번째 고리인가
            band = (k * 7) % 2 < (0.6 if thin else 1.0)  # 갈색 줄 굵기
            lit = (x - x0) + (y - y0) < -2
            c = (176, 136, 102) if band else (244, 228, 202) if lit else (226, 204, 174)
            if radial and y < hy - 3:  # 경첩에서 부채살처럼 퍼지는 얇은 세로선 (5줄)
                ang = math.atan2(x + 0.5 - x0, hy - (y + 0.5))
                dist = math.hypot(x + 0.5 - x0, hy - (y + 0.5))
                if any(abs(ang - a) * dist < 0.55 for a in (-0.9, -0.45, 0, 0.45, 0.9)):
                    c = (150, 112, 84) if band else (196, 162, 128)
            px[(x, y)] = c
        for x in range(x0 - 1, x0 + 2):  # 경첩 꼭지
            px[(x, hy - 1)] = (120, 88, 66)
        pieces.append(px)
    return layer(pieces, sunk=True)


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
    return layer([whole, cut], sunk=True)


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


def scallion(cx=35, cy=32):  # 어슷썬 대파 3조각 (사용자가 고른 시안 C): 비스듬히 길쭉한 타원, 초록 겉 + 흰 속 + 가운데 틈
    pieces = []
    for dx, dy, a in ((0, -6, -25), (7, 2, 20), (-6, 4, -10)):
        x0, y0 = cx + dx, cy + dy
        outer = ellipse(x0, y0, 8.0, 3.6, a)
        inner = ellipse(x0, y0, 5.8, 2.0, a)
        slit = ellipse(x0, y0, 4.0, 0.7, a)
        px = {}
        for p in outer:
            px[p] = (82, 120, 58) if edge(outer, p) else (150, 178, 108)  # 초록 겉껍질
        for p in inner:
            px[p] = (238, 242, 226)  # 흰 속
        for p in slit:
            px[p] = (178, 196, 146)  # 가운데 틈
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
    return layer(pieces, sunk=True)


def potato(cx=33, cy=31):  # 깍둑 썬 감자 3덩이 (모서리가 둥근 노란 덩어리)
    pal = ((156, 122, 64), (238, 214, 146), (252, 236, 186), (212, 182, 110))
    return layer([shaded(ellipse(cx + dx, cy + dy, 6.6, 5.6, a), pal) for dx, dy, a in
                  ((-6, -4, 15), (6, -2, -20), (0, 5, 5))], sunk=True)


def zucchini(cx=60, cy=39):  # 반달 썬 애호박 2장: 둥근 쪽은 진초록 껍질, 속은 노르스름한 살과 씨
    pieces = []
    for dx, dy, flip in ((-5, -1, 1), (6, 4, -1)):
        x0, y0 = cx + dx, cy + dy
        face = {p for p in ellipse(x0, y0, 9.5, 8.0) if (p[1] - y0) * flip <= 0}
        inner = {p for p in ellipse(x0, y0, 8.0, 6.6) if (p[1] - y0) * flip <= 0}
        px = {}
        for x, y in face:
            if y == y0:
                px[(x, y)] = (214, 196, 112)  # 썬 면 가장자리
            elif (x, y) in inner:
                px[(x, y)] = (150, 190, 92) if edge(inner, (x, y)) else (246, 232, 158)  # 껍질 밑 연두 한 줄 / 노란 속살
            else:
                px[(x, y)] = (56, 106, 38)  # 진초록 껍질
        for ox in (-4, -2, 0, 2, 4):  # 씨
            px[(x0 + ox, y0 - 3 * flip)] = (222, 198, 110)
        pieces.append(px)
    return layer(pieces, sunk=True)


def onion(cx=50, cy=24):  # 결대로 썬 양파: 휜 하얀 가닥 3개 (윗줄 밝고 아랫줄 그늘)
    pieces = []
    for dx, dy, r, a0, a1 in ((-5, 6, 11, 205, 325), (6, 4, 10, 215, 335), (0, -2, 10, 200, 320)):
        face = arc(cx + dx, cy + dy, r, a0, a1, 3.2, squash=0.7)
        pieces.append(two_tone(face, (255, 254, 246), (196, 182, 146)))
    return layer(pieces, sunk='light')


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
