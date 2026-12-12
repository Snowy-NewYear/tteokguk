// 여러 화면이 함께 쓰는 색과 그리기 도구 (색은 확정한 시안 그대로)
export const COLOR = {
  bg: 'rgb(251,238,218)', // 크림색 배경
  red: 'rgb(173,62,50)', // 간판과 아래 판
  redDark: 'rgb(116,46,38)',
  redLine: 'rgb(214,110,90)',
  signText: 'rgb(255,236,196)',
  cream: 'rgb(255,250,236)',
  yellow: 'rgb(255,200,86)',
  brown: 'rgb(74,44,36)', // 글자
  brownSoft: 'rgb(140,92,74)',
  rope: 'rgb(120,66,50)',
}

export const inside = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h

export function box(c, x, y, w, h, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.fill()
}

// (x, y)를 글자의 가운데로 해서 쓴다
export function text(c, str, x, y, size, color) {
  c.font = `${size}px Jua`
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  c.fillStyle = color
  const m = c.measureText(str)
  c.fillText(str, x, y + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2)
}

// 큰 버튼. rect = {x, y, w, h}
export function button(c, rect, str, size, color = COLOR.yellow) {
  box(c, rect.x, rect.y + 13, rect.w, rect.h, 24, COLOR.redDark)
  box(c, rect.x, rect.y, rect.w, rect.h, 24, color)
  text(c, str, rect.x + rect.w / 2, rect.y + rect.h / 2, size, COLOR.brown)
}

// 도트 그림을 흐려지지 않게 키워서 그린다
export function pixels(c, img, x, y, w, h) {
  c.imageSmoothingEnabled = false
  c.drawImage(img, x, y, w, h)
  c.imageSmoothingEnabled = true
}
