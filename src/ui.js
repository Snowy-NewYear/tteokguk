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

// ── 휴대폰에서 버튼 줄이기 ──
// 보이는 크기만 줄인다. 누르는 범위(rect)는 그대로라서 손가락으로 누르기 어려워지지 않는다
let buttonK = 1
export const setButtonScale = (k) => (buttonK = k)

// draw가 그리는 버튼을 줄인다. (ax, ay) = 줄일 때 붙어 있을 자리 (0.5, 0.5 가운데 / 1, 0 오른쪽 위)
export function shrunk(c, rect, draw, ax = 0.5, ay = 0.5) {
  if (buttonK === 1) return draw()
  const x = rect.x + rect.w * ax
  const y = rect.y + rect.h * ay
  c.save()
  c.translate(x, y)
  c.scale(buttonK, buttonK)
  c.translate(-x, -y)
  draw()
  c.restore()
}

// 버튼 판: 금빛 테두리를 두른 도트 판. 화면의 점에 딱 맞춰 칠해서 어떤 크기에서도 또렷하다
// 모서리는 계단 모양이라 가로로 긴 네모 몇 개로 칠한다. dim = 아직 누를 수 없는 버튼
const DOT = 6 // 도트 하나의 크기
const CORNER = [3, 1, 1] // 위에서부터 한 줄마다 안으로 들어간 도트 개수
export function plate(c, rect, color, dim = false) {
  const m = c.getTransform()
  const u = Math.max(1, Math.round(DOT * m.a))
  const left = Math.round(rect.x * m.a + m.e)
  const top = Math.round(rect.y * m.d + m.f)
  const w = Math.round((rect.x + rect.w) * m.a + m.e) - left
  const h = Math.round((rect.y + rect.h) * m.d + m.f) - top
  // 가장자리에서 d도트 들어간 판. from~to = 그중 칠할 높이
  const fill = (d, style, dy = 0, from = 0, to = Infinity) => {
    c.fillStyle = style
    const high = h - d * u * 2
    const row = (y, tall, cut) => {
      const a = Math.max(y, from)
      const b = Math.min(y + tall, to)
      if (b > a) c.fillRect(left + (d + cut) * u, top + d * u + a + dy, w - (d + cut) * u * 2, b - a)
    }
    CORNER.forEach((cut, i) => {
      row(i * u, u, cut)
      row(high - (i + 1) * u, u, cut)
    })
    row(CORNER.length * u, high - CORNER.length * u * 2, 0)
  }
  c.save()
  c.setTransform(1, 0, 0, 1, 0, 0)
  const line = dim ? 'rgb(176,158,140)' : COLOR.brown
  fill(0, dim ? 'rgb(176,158,140)' : COLOR.redDark, u) // 그림자
  fill(0, line)
  fill(1, dim ? 'rgb(206,190,170)' : 'rgb(226,160,84)') // 테두리
  if (!dim) fill(1, 'rgb(255,226,164)', 0, 0, u) // 테두리 윗줄
  fill(2, color)
  if (!dim) {
    fill(2, 'rgba(255,255,255,0.55)', 0, 0, u) // 윗면의 빛
    fill(2, 'rgba(150,84,40,0.22)', 0, h - u * 5, h) // 아랫면의 그늘
  }
  c.restore()
}

// 큰 버튼. rect = {x, y, w, h}
export function button(c, rect, str, size, color = COLOR.yellow) {
  shrunk(c, rect, () => drawButton(c, rect, str, size, color))
}

function drawButton(c, rect, str, size, color) {
  plate(c, rect, color)
  text(c, str, rect.x + rect.w / 2, rect.y + rect.h / 2, size, COLOR.brown)
}

// 도트 그림을 흐려지지 않게 키워서 그린다
export function pixels(c, img, x, y, w, h) {
  c.imageSmoothingEnabled = false
  c.drawImage(img, x, y, w, h)
  c.imageSmoothingEnabled = true
}

// 왼쪽 위 세로 간판. letters = 한 글자씩 ['국', '물'], bottom = 간판 아랫변
export function sign(c, letters, bottom = 605) {
  c.fillStyle = COLOR.rope
  for (const x of [144, 224]) c.fillRect(x, 0, 4, 60)
  c.fillStyle = COLOR.redDark
  c.fillRect(96, 56, 181, bottom - 56)
  c.fillStyle = COLOR.red
  c.fillRect(102, 62, 169, bottom - 78)
  c.strokeStyle = COLOR.redLine
  c.lineWidth = 3
  c.strokeRect(115.5, 75.5, 142, bottom - 105)
  const first = (bottom + 47) / 2 - ((letters.length - 1) * 128) / 2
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
  shrunk(c, rect, () => drawTile(c, rect, str, size, on))
}

function drawTile(c, rect, str, size, on) {
  plate(c, rect, on ? COLOR.yellow : COLOR.tile)
  text(c, str, rect.x + rect.w / 2, rect.y + rect.h / 2, size, COLOR.brown)
}

// "다음" 버튼. 아직 누를 수 없으면 흐리게
export function nextButton(c, rect, enabled) {
  shrunk(c, rect, () => drawNext(c, rect, enabled), 1, 1)
}

function drawNext(c, rect, enabled) {
  const ink = enabled ? COLOR.brown : 'rgb(166,148,132)'
  plate(c, rect, enabled ? COLOR.yellow : 'rgb(226,212,192)', !enabled)
  text(c, '다음', rect.x + 106, rect.y + 64, 62, ink)
  c.fillStyle = ink
  c.beginPath()
  c.moveTo(rect.x + 196, rect.y + 44)
  c.lineTo(rect.x + 196, rect.y + 84)
  c.lineTo(rect.x + 230, rect.y + 64)
  c.fill()
}

// 시작 전 안내 카드. top = 카드 윗변. 화면 아무 데나 누르면 시작한다
export function guideCard(c, top, title, lines) {
  c.fillStyle = 'rgba(60,30,24,0.47)'
  c.fillRect(0, 0, 1920, 808)
  box(c, 440, top + 10, 1040, 660 - top - 10, 30, COLOR.redDark)
  box(c, 440, top, 1040, 648 - top, 30, COLOR.tile)
  c.strokeStyle = 'rgb(214,170,120)'
  c.lineWidth = 4
  c.beginPath()
  c.roundRect(458, top + 18, 1004, 612 - top, 20)
  c.stroke()
  text(c, title, 960, top + 98, 80, COLOR.red)
  const middle = (top + 143 + 484) / 2 // 제목과 버튼 사이의 가운데
  lines.forEach((line, i) => text(c, line, 960, middle + (i - (lines.length - 1) / 2) * 62, 50, COLOR.brown))
  const start = { x: 760, y: 488, w: 400, h: 106 }
  shrunk(c, start, () => {
    plate(c, start, COLOR.yellow)
    text(c, '눌러서 시작', 960, 541, 64, COLOR.brown)
  })
}
