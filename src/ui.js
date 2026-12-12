// 여러 화면이 함께 쓰는 색과 그리기 도구 (색은 확정한 시안 그대로)
export const COLOR = {
  bg: 'rgb(251,238,218)', // 크림색 배경
  red: 'rgb(173,62,50)', // 간판과 아래 판
  redDark: 'rgb(116,46,38)',
  redLine: 'rgb(214,110,90)',
  signText: 'rgb(255,236,196)',
  cream: 'rgb(255,250,236)',
  tile: 'rgb(255,247,228)', // 고르지 않은 버튼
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

// 왼쪽 위 세로 간판. letters = 한 글자씩 ['국', '물']
export function sign(c, letters) {
  c.fillStyle = COLOR.rope
  for (const x of [144, 224]) c.fillRect(x, 0, 4, 60)
  c.fillStyle = COLOR.redDark
  c.fillRect(96, 56, 181, 549)
  c.fillStyle = COLOR.red
  c.fillRect(102, 62, 169, 527)
  c.strokeStyle = COLOR.redLine
  c.lineWidth = 3
  c.strokeRect(115.5, 75.5, 142, 500)
  const first = 326 - ((letters.length - 1) * 128) / 2
  letters.forEach((letter, i) => text(c, letter, 186, first + i * 128, 104, COLOR.signText))
}

// 버튼이 놓이는 아래 빨간 판
export function panel(c) {
  c.fillStyle = COLOR.red
  c.fillRect(0, 808, 1920, 272)
  c.fillStyle = COLOR.redDark
  c.fillRect(0, 808, 1920, 9)
}

// 재료 이름 버튼. 고르면 노란색 (정답인지 아닌지는 알려 주지 않는다)
export function tile(c, rect, str, size, on) {
  box(c, rect.x, rect.y + 8, rect.w, rect.h, 12, COLOR.redDark)
  box(c, rect.x, rect.y, rect.w, rect.h, 12, on ? COLOR.yellow : COLOR.tile)
  text(c, str, rect.x + rect.w / 2, rect.y + rect.h / 2, size, COLOR.brown)
}

// "다음" 버튼. 아직 누를 수 없으면 흐리게
export function nextButton(c, rect, enabled) {
  const ink = enabled ? COLOR.brown : 'rgb(166,148,132)'
  box(c, rect.x, rect.y + 8, rect.w, rect.h, 12, enabled ? COLOR.redDark : 'rgb(190,172,152)')
  box(c, rect.x, rect.y, rect.w, rect.h, 12, enabled ? COLOR.yellow : 'rgb(226,212,192)')
  text(c, '다음', rect.x + 106, rect.y + 64, 62, ink)
  c.fillStyle = ink
  c.beginPath()
  c.moveTo(rect.x + 196, rect.y + 44)
  c.lineTo(rect.x + 196, rect.y + 84)
  c.lineTo(rect.x + 230, rect.y + 64)
  c.fill()
}
