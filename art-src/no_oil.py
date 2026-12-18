# 사골육수 그릇에서 떠 있는 기름 방울을 지운다 (사용자 결정 2026-12-18: "사골육수 위에 떠있는 기름 없애자")
# 쓰는 법: python3 art-src/no_oil.py 원본.webp 결과.webp
# 국물 안에서 노란 기가 강한 점(기름)과 그 둘레의 반짝임을 찾아, 둘레 국물 색으로 메운다
import sys
import cv2
import numpy as np

src, out = sys.argv[1], sys.argv[2]
im = cv2.imread(src, cv2.IMREAD_UNCHANGED)  # B, G, R, A
b, g, r, a = [im[:, :, i].astype(int) for i in range(4)]
h, w = a.shape
# 국물 자리: 그릇 안쪽 타원 (그림 크기 기준)
yy, xx = np.mgrid[0:h, 0:w]
soup = ((xx - w * 0.5) / (w * 0.45)) ** 2 + ((yy - h * 0.43) / (h * 0.30)) ** 2 < 1
# 기름: 국물보다 노란 기(빨강-파랑)가 훨씬 큰 점
oil = soup & ((r - b) > 75)
# 반짝임: 기름 방울 근처에서 국물보다 밝은 점
near = cv2.dilate(oil.astype(np.uint8), np.ones((25, 25), np.uint8)) > 0
shine = soup & near & (g > 234)
mask = (oil | shine).astype(np.uint8) * 255
mask = cv2.dilate(mask, np.ones((9, 9), np.uint8))  # 방울 가장자리까지
mask &= (soup.astype(np.uint8) * 255)
rgb = np.ascontiguousarray(im[:, :, :3])
fixed = cv2.inpaint(rgb, mask, 9, cv2.INPAINT_TELEA)
fixed = cv2.GaussianBlur(fixed, (0, 0), 1.2) * (mask[..., None] > 0) + fixed * (mask[..., None] == 0)
im[:, :, :3] = fixed.astype(np.uint8)
cv2.imwrite(out, im, [cv2.IMWRITE_WEBP_QUALITY, 90])
print('지운 점', int((mask > 0).sum()))
