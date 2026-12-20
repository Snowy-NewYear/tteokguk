# pixel.py(도트 바꾸기 도구) 시험. 실행: python art-src/test_pixel.py → 통과하면 ok
import os, sys, colorsys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from PIL import Image, ImageDraw
from pixel import to_dots, cream_bowl, in_cream_bowl

ART = os.path.join(HERE, '..', 'public', 'art')

def lum(c): return colorsys.rgb_to_hls(c[0] / 255, c[1] / 255, c[2] / 255)[1]

# 1) 빨간 원 80×60 → 폭 8칸이면 8×6, 칸은 꽉 차거나 비거나 둘 중 하나
red = Image.new('RGBA', (80, 60), (0, 0, 0, 0))
ImageDraw.Draw(red).ellipse((10, 5, 70, 55), fill=(220, 40, 40, 255))
d = to_dots(red, 8)
assert d.size == (8, 6), d.size
assert set(d.getchannel('A').getdata()) <= {0, 255}

# 2) 테두리를 넣으면 원래 모양 바깥 칸에 원래보다 어두운 색이 생긴다
plain = to_dots(red, 16); lined = to_dots(red, 16, outline=True)
pa, la = plain.load(), lined.load()
edge = [la[x, y] for y in range(lined.height) for x in range(lined.width) if pa[x, y][3] == 0 and la[x, y][3] == 255]
assert edge, '테두리 칸이 없다'
assert all(lum(c) < lum((220, 40, 40)) for c in edge)

# 3) 크림 그릇: 폭 68칸, 안쪽 구멍이 있다
bowl, hole = cream_bowl(68)
assert bowl.width == 68, bowl.size
assert 255 in set(hole.getdata())

# 4) 반죽 그릇: 크기는 크림 그릇과 같고, 그릇 바깥(그릇도 구멍도 아닌 칸)은 투명
painted = Image.open(os.path.join(ART, 'dough_rice_none.webp')).convert('RGBA')
empty = Image.open(os.path.join(ART, 'dough_none_none.webp')).convert('RGBA')
out = in_cream_bowl(painted, empty, 68)
assert out.size == bowl.size, (out.size, bowl.size)
ba, hp, op = bowl.load(), hole.load(), out.load()
for y in range(out.height):
    for x in range(out.width):
        if ba[x, y][3] == 0 and hp[x, y] == 0: assert op[x, y][3] == 0, (x, y)
print('ok')
