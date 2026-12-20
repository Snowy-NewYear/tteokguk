# 매끈한 재료 그림을 도트 그림(한 칸 = 1px)으로 바꾸는 도구 (2026-12-20 사용자 결정: 화면에서 한 칸 10px)
# 게임은 이 그림을 뭉개지지 않게 키워서 그린다 (ui.js pixels)
import os, colorsys
from collections import Counter
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
BOWL_PNG = os.path.join(HERE, '..', 'assets', 'tteokguk', 'layers', 'bowl.png')   # 시식 화면 크림 그릇 (96×88칸)
DARK, LIGHT = (214, 178, 134), (252, 238, 214)   # 크림 그릇 안쪽 벽의 어두운 색 / 밝은 색
INNER = (3, 3, 90, 81)
BOWL_COLORS = 16   # 크림 그릇 색 수 (파란 줄무늬가 남도록)   # 시식 그릇(96칸) 안에서 원본 그릇 그림을 놓는 자리와 크기 (시안 4와 같음)


def _solid(a, cut):
    """알파를 꽉 참(255) / 빔(0) 둘로 나눈다"""
    return a.point(lambda v: 255 if v > cut else 0)


def _ring(a):
    """모양 바로 바깥 한 칸(위아래양옆과 대각선)"""
    return ImageChops.subtract(a.filter(ImageFilter.MaxFilter(3)), a)


def to_dots(im, w, colors=10, outline=False, cut=110, mode=True):
    """매끈한 RGBA 그림을 폭 w칸 도트로. 높이는 비율대로.
    cut: 알파가 이보다 크면 칸을 채운다. mode: 튀는 칸을 주변 색으로 지운다.
    outline: 모양 바깥에 한 칸 진한 테두리 (바로 안쪽 색을 HLS 밝기 ×0.38)"""
    h = max(1, round(im.height * w / im.width))
    small = im.convert('RGBA').resize((w, h), Image.BOX)
    a = _solid(small.getchannel('A'), cut)
    rgb = Image.new('RGB', small.size, (0, 0, 0)); rgb.paste(small.convert('RGB'), mask=a)
    if mode: rgb = _mode(rgb, a)
    q = rgb.quantize(colors, method=Image.Quantize.MEDIANCUT).convert('RGB')
    if mode: q = _mode(q, a)
    out = Image.new('RGBA', small.size, (0, 0, 0, 0)); out.paste(q, mask=a)
    if outline:
        out = _add_outline(out, a)
    return out


def _mode(rgb, a):
    """튀는 칸을 주변에 가장 많은 색으로. 빈칸(바깥) 색은 모양 안으로 번지지 않게 한다"""
    m = rgb.filter(ImageFilter.ModeFilter(3))
    bad = ImageChops.multiply(a, ImageChops.invert(_solid(ImageChops.difference(m, Image.new('RGB', m.size, (0, 0, 0))).convert('L'), 0)))
    m.paste(rgb, mask=bad)   # 바깥 색(검정)으로 바뀐 안쪽 칸은 원래 색으로
    return m


def _add_outline(out, a):
    """모양 바깥 한 칸을, 붙어 있는 안쪽 칸 색을 어둡게 한 색으로 채운다"""
    ring = _ring(a).load(); src = out.copy().load(); px = out.load(); aa = a.load()
    W, H = out.size
    for y in range(H):
        for x in range(W):
            if not ring[x, y]: continue
            near = [src[x + dx, y + dy] for dy in (-1, 0, 1) for dx in (-1, 0, 1)
                    if 0 <= x + dx < W and 0 <= y + dy < H and aa[x + dx, y + dy]]
            r, g, b, _ = Counter(near).most_common(1)[0][0]
            hh, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            r, g, b = colorsys.hls_to_rgb(hh, l * 0.38, s * 0.9)
            px[x, y] = (int(r * 255), int(g * 255), int(b * 255), 255)
    return out


def _hole(a):
    """그릇 그림에서 바깥과 이어지지 않은 빈칸 = 안쪽 구멍 (255)"""
    m = a.copy(); ImageDraw.floodfill(m, (0, 0), 128)
    return m.point(lambda v: 255 if v == 0 else 0)


def _shrink(im, w):
    """도트 그림을 칸 수 w로: 10배로 키운 뒤 평균을 내어 줄인다"""
    big = im.resize((im.width * 10, im.height * 10), Image.NEAREST)
    return big.resize((w, max(1, round(im.height * w / im.width))), Image.BOX)


def cream_bowl(w):
    """시식 그릇(크림색)을 폭 w칸으로. (그릇 그림, 안쪽 구멍 마스크 L) 을 돌려준다"""
    src = Image.open(BOWL_PNG).convert('RGBA')
    sa = _solid(src.getchannel('A'), 0)
    outside = ImageChops.invert(ImageChops.add(sa, _hole(sa)))   # 그릇 바깥 빈칸
    ring = _ring(outside).load(); sp = src.load()
    rim = Counter(sp[x, y] for y in range(src.height) for x in range(src.width)
                  if ring[x, y]).most_common(1)[0][0]   # 바깥 테두리 색 (가장 많은 색)
    small = _shrink(src, w)
    a = _solid(small.getchannel('A'), 110)
    rgb = Image.new('RGB', small.size, (0, 0, 0)); rgb.paste(small.convert('RGB'), mask=a)
    pal = Image.new('RGB', src.size, (0, 0, 0)); pal.paste(src.convert('RGB'), mask=sa)
    pal = pal.quantize(BOWL_COLORS, method=Image.Quantize.MEDIANCUT)   # 원래 그릇의 색만 쓴다 (줄이며 섞인 색 대신)
    q = rgb.quantize(palette=pal, dither=Image.Dither.NONE).convert('RGB')
    out = Image.new('RGBA', small.size, (0, 0, 0, 0)); out.paste(q, mask=a)
    hole = _hole(a)
    edge = ImageChops.subtract(ImageChops.add(a, hole), ImageChops.add(a, hole).filter(ImageFilter.MinFilter(3)))
    out.paste(rim, mask=edge)   # 그릇 바깥 둘레는 진한 테두리 한 칸 (줄이다 흐려진 것을 다시)
    return out, hole


def _recolor(painted, empty, glaze=False):
    """원본 그릇 그림에서 가루·액체 덩어리만 남기고, 나머지(그릇 안쪽 벽)는 크림색으로"""
    im = painted.convert('RGBA').copy()
    e = empty.convert('RGB').resize(im.size, Image.LANCZOS)
    diff = _solid(ImageChops.difference(e, im.convert('RGB')).convert('L'), 6)
    med = diff.filter(ImageFilter.MedianFilter(5))
    # 덩어리 안 구멍(우연히 빈 그릇과 같은 색)은 메우되, 덩어리와 테두리 사이 그릇 벽은 메우지 않는다
    blob = ImageChops.multiply(med.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(21)), ImageChops.add(med, _hole(med)))
    kept = Image.new('L', im.size, 0); ip, bp, kp = im.load(), blob.load(), kept.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, al = ip[x, y]
            if al and (not bp[x, y] or (glaze and b > r + 4)):   # glaze: 원본 흰·파란 그릇 벽(푸른 빛)도 크림색으로
                t = max(0.0, min(1.0, ((r + g + b) / 3 - 185) / 60))
                ip[x, y] = tuple(int(DARK[i] + (LIGHT[i] - DARK[i]) * t) for i in range(3)) + (al,)
            elif al: kp[x, y] = 255
    return im, kept   # kept: 크림색으로 바꾸지 않은(가루·액체) 자리


def in_cream_bowl(painted, empty, w, colors=9, glaze=False):
    """원본 그릇 그림의 속(가루·액체·안쪽 벽)을 폭 w칸 크림 그릇 구멍 안에 넣는다"""
    bowl, hole = cream_bowl(w)
    f = w / 96
    x0, y0, iw, ih = (round(v * f) for v in INNER)
    im, kept = _recolor(painted, empty, glaze)
    inner = to_dots(im, iw, colors=colors)
    inner = inner.resize((iw, ih), Image.NEAREST) if inner.height != ih else inner
    if glaze:   # 국물: 크림 그릇 벽과 국물 색이 비슷해, 국물 가장자리에 조금 어두운 한 칸 선을 긋는다
        k = _solid(kept.resize((iw, ih), Image.BOX), 127)
        line = ImageChops.subtract(k, k.filter(ImageFilter.MinFilter(3))).load(); px = inner.load()
        for y in range(ih):
            for x in range(iw):
                if line[x, y] and px[x, y][3]:
                    r, g, b, al = px[x, y]; hh, l, sat = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
                    r, g, b = colorsys.hls_to_rgb(hh, l * 0.86, sat)
                    px[x, y] = (int(r * 255), int(g * 255), int(b * 255), al)
    lay = Image.new('RGBA', bowl.size, (0, 0, 0, 0)); lay.alpha_composite(inner, (x0, y0))
    lay.putalpha(ImageChops.multiply(lay.getchannel('A'), hole))   # 구멍 안에만
    lay.alpha_composite(bowl)
    return lay
