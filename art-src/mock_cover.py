# 시식 실패 장면 시안: 기침 대신 "한 입 먹고 눈을 꼭 감은 채 손으로 입을 가리기" (게임 코드 아님)
# 사용자가 보낸 그림(2026-12-15)의 자세를 따른다: 눈 감음, 땀 한 방울, 소매 낀 손으로 입 가리기
# 사용: python art-src/mock_cover.py <저장할 폴더>
import sys
from PIL import Image, ImageDraw
import mock_taste as t
import gif_taste as g

SLEEVE = [(84, 56, 72), (142, 166, 202), (190, 207, 232), (220, 230, 246)]  # 테두리, 그늘, 소매, 밝은 곳 (훈장님 한복 색)
PAW = [(84, 56, 72), (214, 204, 216), (253, 246, 238)]  # 테두리, 그늘, 손

old_teacher = t.teacher
def teacher(face):
    """cover = 눈을 꼭 감고 소매 낀 손으로 입을 가린 얼굴. 맵 그림에서 눈·입 둘레 도트만 바꾼다"""
    if face != 'cover': return old_teacher(face)
    im = old_teacher('think')  # 감은 눈
    d = ImageDraw.Draw(im); P = lambda c, *q: d.point(q, fill=c)
    P(t.DK, (8, 22), (24, 22))  # 눈꼬리가 살짝 처져 꾹 참는 느낌
    P(t.DK, (9, 18), (10, 18), (11, 19), (12, 19), (20, 19), (21, 19), (22, 18), (23, 18))  # 찡그린 눈썹: 가운데 쪽이 내려간다 (사용자 결정 2026-12-15)
    # 소매: 왼쪽 아래 몸에서 입 쪽으로 올라오는 굵은 팔. 테두리를 또렷하게 둘러 몸과 구분한다
    arm = [(2, 40), (9, 40), (16, 30), (10, 27)]
    d.polygon(arm, fill=SLEEVE[2])
    d.line([(9, 40), (16, 30)], fill=SLEEVE[0]); d.line([(2, 40), (10, 27)], fill=SLEEVE[0])
    d.line([(7, 39), (14, 30)], fill=SLEEVE[1]); d.line([(4, 38), (11, 29)], fill=SLEEVE[3])
    d.line([(10, 27), (16, 30)], fill=SLEEVE[0]); d.line([(10, 28), (15, 30)], fill=SLEEVE[3])  # 소맷부리
    # 손: 소맷부리 위, 입(15~17, 24줄)을 덮는 동그란 손
    for j, r in enumerate("..aaaa.. .abbbba. abbbbbba abbbbbca abbbbcca .acccca. ..aaaa..".split()):
        for i, ch in enumerate(r):
            if ch != '.': P({'a': PAW[0], 'b': PAW[2], 'c': PAW[1]}[ch], (10 + i, 22 + j))
    return im
t.teacher = teacher

old_stage = t.stage
def stage(face, bw):
    back = old_stage(face, bw)
    if face.rstrip('^') != 'cover': return back
    up = face.endswith('^')
    fx = Image.new('RGBA', (192, 108), (0, 0, 0, 0)); d = ImageDraw.Draw(fx)
    x, y = t.CX + 22, 26 + (-2 if up else 0)  # 오른쪽 이마 옆 땀 한 방울
    d.polygon([(x + 2, y), (x + 4, y + 4), (x, y + 4)], fill=(84, 56, 72)); d.ellipse((x - 1, y + 2, x + 5, y + 8), fill=(84, 56, 72))
    d.ellipse((x, y + 3, x + 4, y + 7), fill=(150, 200, 245)); d.polygon([(x + 2, y + 1), (x + 3, y + 4), (x + 1, y + 4)], fill=(150, 200, 245)); d.point((x + 1, y + 4), fill=(240, 250, 255))
    back.alpha_composite(fx.resize((1920, 1080), Image.NEAREST))
    return back
t.stage = stage

if __name__ == '__main__':
    O = sys.argv[1] + '/'
    bad = dict(broth='milk', tops=('kimchi', 'sausage', 'kadaif'), liq='불닭소스', rows=(False, True, False))
    eat = [(dict(note='누르면 한 입!', **bad), 8, 120), (dict(face='bite', **bad), 6, 120)] + \
          [(dict(face=f, **bad), 2, 120) for f in ('chew1', 'chew2^') * 3] + [(dict(face='think', **bad), 8, 120)]
    say = dict(face='hmm', say=('흠.... 내가 알던', '떡국맛이 아닌데...'), note='누르면 다음 말씀', **bad)
    cover = [(dict(face=f, **bad), 1, 140) for f in ('cover^', 'cover') * 3] + [(dict(face='cover', **bad), 10, 120)]
    fr = g.make(O + '5-taste-cover.gif', eat + cover + [(say, 18, 120)])
    t.scene(face='cover', **bad).convert('RGB').save(O + '5-taste-cover.png')
