// 여러 화면이 함께 쓰는 색과 그리기 도구 (색은 확정한 시안 그대로)
export const COLOR = {
  bg: 'rgb(251,238,218)', // 크림색 배경
  red: 'rgb(173,62,50)', // 간판과 아래 판
  redDark: 'rgb(116,46,38)',
  redLine: 'rgb(214,110,90)',
  signText: 'rgb(255,236,196)',
  cream: 'rgb(255,250,236)',
  tile: 'rgb(255,247,228)', // 고르지 않은 버튼
  yellow: 'rgb(255,200,86)', // 시작·다음·다시 만들기 같은 주요 버튼
  picked: 'rgb(255,227,154)', // 고른 재료 (연노랑)
  beige: 'rgb(240,224,200)', // 마을로·이전·닫기 같은 물러나는 버튼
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

// 글씨체 세 가지: title 을지로체(제목·간판·버튼), body 프리텐다드(안내·숫자), hand 꼬꼬마(훈장님 말씀)
export const FONT = { title: '400 1px Title, sans-serif', body: '700 1px Body, sans-serif', hand: '400 1px Hand, sans-serif' }

// (x, y)를 글자의 가운데로 해서 쓴다
export function text(c, str, x, y, size, color, font = 'title') {
  c.font = FONT[font].replace('1px', `${size}px`)
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  c.fillStyle = color
  // 글씨체마다 위아래 여백이 달라서, 꽉 찬 글자 "를"의 실제 높이로 가운데를 맞춘다
  const m = c.measureText('를')
  const down = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2
  c.fillText(str, x, y + down)
  if (font !== 'hand') return
  c.strokeStyle = color // 손글씨는 획이 가늘어서 살짝 두껍게
  c.lineWidth = size / 40
  c.strokeText(str, x, y + down)
}

// ── 휴대폰에서 줄이기 ──
// 간판, 아래 판, 버튼을 통째로 같은 비율로 줄인다. 저마다 붙어 있을 자리 (ax, ay)를 정해 그쪽으로 모은다
let K = 1
export const setUiScale = (k) => (K = k)

// 화면이 16:9보다 옆으로 긴 휴대폰에서, 1920 밖 양옆으로 더 보이는 폭 (게임 좌표, 한쪽 폭)
// 배경은 이 폭까지 넓혀 그리고, 모서리의 간판·버튼은 실제 화면 끝에 붙인다
// (사용자 피드백 2026-12-18: "화면 양 옆이 배경화면이 잘림… ui도 배경 밖으로 배치 안되어있고")
let SIDE = 0
export const setSide = (s) => (SIDE = s)
export const side = () => SIDE
// 왼쪽 끝 / 오른쪽 끝에 붙는 것을 그릴 때 옮기는 양
export const toLeft = () => -SIDE
export const toRight = () => SIDE

// 배경 그림(draw)을 그리고, 그림 끝(l, r)부터 실제 화면 끝까지는 그림 가장자리 strip 폭만큼을
// 거울처럼 뒤집어 잇는다. 더 넓으면 뒤집기를 되풀이한다 (가장자리 근처의 토끼 같은 것까지 비치지 않게 strip은 좁게)
// l, r = 그림의 왼쪽·오른쪽 끝 (보통 0과 1920. 줄이거나 키워 그린 그림이면 그 끝)
export function wide(c, draw, l = 0, r = 1920, strip = 240) {
  draw()
  // edge에서 바깥쪽(dir = -1 왼쪽, +1 오른쪽)으로 화면 끝(stop)까지 띠를 하나씩 채운다
  const fill = (edge, dir, stop) => {
    const axes = [] // 지금까지 뒤집은 기준선들
    for (let a = edge; dir < 0 ? a > stop : a < stop; a += dir * strip) {
      axes.push(a)
      const from = dir < 0 ? Math.max(stop, a - strip) : a
      const to = dir < 0 ? a : Math.min(stop, a + strip)
      c.save()
      c.beginPath()
      c.rect(from, -10, to - from, 1100)
      c.clip()
      // 가장 바깥 기준선부터 차례로 뒤집는다 (그림 → 첫 기준선에서 뒤집기 → 그다음 기준선에서 뒤집기 ...)
      for (let j = axes.length - 1; j >= 0; j--) {
        c.translate(axes[j] * 2, 0)
        c.scale(-1, 1)
      }
      draw()
      c.restore()
    }
  }
  fill(l, -1, -SIDE)
  fill(r, 1, 1920 + SIDE)
}

// 화면 전체를 어둡게 덮는다 (양옆에 더 보이는 곳까지)
export function dim(c, color, bottom = 1080) {
  c.fillStyle = color
  c.fillRect(-SIDE, 0, 1920 + SIDE * 2, bottom)
}
export const uiScale = () => K
export const soft = () => 1 - (1 - K) * 0.6 // 글이 많은 창은 읽을 수 있게 덜 줄인다
// 모서리의 간판·설정·? 버튼은 휴대폰에서 덜 줄인다 (0.7배 → 0.85배)
// (사용자 피드백 2026-12-18: "설정과 진행팻말 크기가 너무 작음 약간 키우기")
let FRAME = 0 // 게임 그림(1920×1080)이 실제 화면에 그려지는 비율 (0 = 아직 모름)
export const setFrame = (f) => (FRAME = f)
// PC에서는 모서리 버튼(높이 100)이 실제 화면에서 46px보다 커지지 않게 (다른 게임 위쪽 버튼과 같은 크기)
// (사용자 피드백 2026-12-22: PC에서 마을로 열면 [게임 방법]이 제목 간판 모서리를 가렸다. 휴대폰은 그대로)
export const corner = () => Math.min(1 - (1 - K) * 0.5, 46 / (100 * FRAME))
// 아래 판·버튼·가운데 그림은 PC에서도 이만큼 줄여 보인다 (간판과 설정 버튼은 그대로. 사용자 결정 2026-12-17 "전체적으로 너무 커")
export const BASE = 0.8
export const MID = 0.85 // 가운데 그림(그릇, 쟁반)의 크기
// 재료 도트 그림의 한 칸을 가운데 그림 안에서 그리는 크기. MID배로 줄어 화면에서 10px (토끼·훈장님 도트와 같은 크기, 사용자 결정 2026-12-20)
export const DOT_MID = 10 / MID
// 아래 판과 버튼이 실제로 줄어드는 비율. 휴대폰은 이미 0.7배라 더 줄이면 누르기 어려워서 그대로 둔다
export const ps = () => Math.min(K, BASE)

// draw가 그리는 것을 (ax, ay)에 붙인 채로 줄인다
export function zoom(c, ax, ay, draw, k = K) {
  if (k === 1) return draw()
  c.save()
  c.translate(ax, ay)
  c.scale(k, k)
  c.translate(-ax, -ay)
  draw()
  c.restore()
}

// 누른 자리 → 줄이기 전의 자리
export const unzoom = (x, y, ax, ay, k = K) => ({ x: ax + (x - ax) / k, y: ay + (y - ay) / k })

// 줄어든 버튼의 가운데가 화면에 보이는 자리 (도움말 움짤과 테스트가 버튼을 누를 때 쓴다)
export const seen = (rect, ax, ay, k = ps()) => ({
  x: ax + (rect.x + rect.w / 2 - ax) * k,
  y: ay + (rect.y + rect.h / 2 - ay) * k,
})

// 줄어든 버튼을 눌렀는지. pad = 작아진 만큼 누르기 쉽게 둘레를 넓혀 주는 폭 (PC에서는 안 넓힌다)
// k = 그 버튼을 줄인 비율 (아래 판 속 버튼이면 ps())
export function touched(rect, x, y, ax, ay, pad = 0, k = K) {
  const p = unzoom(x, y, ax, ay, k)
  const m = K < 1 ? pad : 0
  return inside({ x: rect.x - m, y: rect.y - m, w: rect.w + m * 2, h: rect.h + m * 2 }, p.x, p.y)
}

// 아래 빨간 판. 판 속은 화면 아래 가운데에, "다음" 버튼은 오른쪽 아래에 붙어서 줄어든다
export const PANEL_AT = [960, 1080]
export const NEXT_AT = [1896, 1080]
// 휴대폰에서는 판 속 버튼과 "다음" 버튼을 lift()만큼 올려 그린다: 아이폰 아래의 긴 검은 선(홈 막대)에 글자가 가려지고
// 화면 끝이라 누르기 어려워서 (수정 요청 2026-12-20). 판 자체는 그만큼 높아져 화면 아래 끝까지 이어진다.
// 누른 자리를 볼 때는 y에 lift()를 더해서 올리기 전의 자리로 바꾼다
const LIFT = 70
export const lift = () => (K < 1 ? LIFT : 0)
// 판의 높이는 화면마다 내용에 맞춘다 (아트 디렉터 피드백 2026-12-17)
// 기본 292 = 버튼 두 줄 + 위쪽 원목 테두리. 국물(한 줄)과 떡방아(게이지)는 더 낮게 쓴다
export const PANEL_H = 292
export const panelTop = (h = PANEL_H) => 1080 - h * ps() - lift()
// 판이 낮아진 만큼 가운데 그림(그릇, 쟁반)을 내려서 위아래 빈 곳을 똑같이 맞춘다
export const midShift = (h = PANEL_H) => (panelTop(h) - 808) / 2

// 가운데 그림(원래 0~808 높이에 맞춰 그린 것)을 MID 크기로 줄여, 판 위 빈 곳의 한가운데에 놓는다
export function mid(c, h, draw) {
  c.save()
  c.translate(960, panelTop(h) / 2)
  c.scale(MID, MID)
  c.translate(-960, -404)
  draw()
  c.restore()
}
// 줄이기 전 가운데 그림의 자리 → 화면에 보이는 자리
export const toMid = (x, y, h = PANEL_H) => ({ x: 960 + (x - 960) * MID, y: panelTop(h) / 2 + (y - 404) * MID })
// 화면에서 누른 자리 → 줄이기 전 가운데 그림의 자리
export const unmid = (x, y, h = PANEL_H) => ({ x: 960 + (x - 960) / MID, y: 404 + (y - panelTop(h) / 2) / MID })

// ── 도트 모양 그리기 (버튼, 게이지 테두리, 말풍선이 함께 쓴다) ──
// 화면의 점에 딱 맞춰 칠해서 어떤 크기에서도 또렷하다. 모서리는 계단 모양이라 가로로 긴 네모 몇 개로 칠한다
const DOT = 6 // 도트 하나의 크기
const CORNER = [3, 1, 1] // 위에서부터 한 줄마다 안으로 들어간 도트 개수

// rect를 화면 점 단위로 바꾼 것과, 그 안에 계단 모서리 판을 칠하는 붓 fill(d, style, dy, from, to)
// d = 가장자리에서 몇 도트 들어갈지, from~to = 그중 칠할 높이(위에서부터, 화면 점), corner = 모서리 계단
// 세로로 든 휴대폰에서 게임을 돌려 그릴 때의 돌림 (main.js가 정한다). 도트는 이 돌림을 뺀 화면 점에 맞춘다
let TURN = null
export const setTurn = (matrix) => (TURN = matrix)
const turned = (m) => (TURN ? TURN.inverse().multiply(m) : m)

function dotPen(c, rect, corner = CORNER) {
  const m = turned(c.getTransform())
  const u = Math.max(1, Math.round(DOT * m.a))
  const left = Math.round(rect.x * m.a + m.e)
  const top = Math.round(rect.y * m.d + m.f)
  const w = Math.round((rect.x + rect.w) * m.a + m.e) - left
  const h = Math.round((rect.y + rect.h) * m.d + m.f) - top
  const fill = (d, style, dy = 0, from = 0, to = Infinity) => {
    c.fillStyle = style
    const high = h - d * u * 2
    const row = (y, tall, cut) => {
      const a = Math.max(y, from)
      const b = Math.min(y + tall, to)
      if (b > a) c.fillRect(left + (d + cut) * u, top + d * u + a + dy, w - (d + cut) * u * 2, b - a)
    }
    corner.forEach((cut, i) => {
      row(i * u, u, cut)
      row(high - (i + 1) * u, u, cut)
    })
    row(corner.length * u, high - corner.length * u * 2, 0)
  }
  return { u, left, top, w, h, fill }
}

// draw(pen)를 화면 점 단위로 칠한다 (확대·축소를 잠깐 풀고)
function onDots(c, rect, draw, corner) {
  const pen = dotPen(c, rect, corner)
  c.save()
  if (TURN) c.setTransform(TURN)
  else c.setTransform(1, 0, 0, 1, 0, 0)
  draw(pen)
  c.restore()
}

// 버튼 판: 금빛 테두리를 두른 도트 판. dim = 아직 누를 수 없는 버튼
// pressed = 눌려 들어간 버튼 (고른 재료). 그림자 높이만큼 내려앉고 윗면 빛 대신 안쪽 그늘이 진다
export function plate(c, rect, color, dim = false, pressed = false) {
  onDots(c, rect, ({ u, h, fill }) => {
    const down = pressed ? u : 0
    const line = dim ? 'rgb(176,158,140)' : COLOR.brown
    if (!pressed) fill(0, dim ? 'rgb(176,158,140)' : COLOR.redDark, u) // 그림자
    fill(0, line, down)
    fill(1, dim ? 'rgb(206,190,170)' : 'rgb(226,160,84)', down) // 테두리
    if (!dim && !pressed) fill(1, 'rgb(255,226,164)', 0, 0, u) // 테두리 윗줄
    fill(2, color, down)
    if (pressed) fill(2, 'rgba(150,84,40,0.22)', down, 0, u) // 눌린 안쪽 위의 그늘
    else if (!dim) {
      fill(2, 'rgba(255,255,255,0.55)', 0, 0, u) // 윗면의 빛
      fill(2, 'rgba(150,84,40,0.22)', 0, h - u * 5, h) // 아랫면의 그늘
    }
  })
}

// 짙은 갈색 도트 틀 (게이지 테두리 같은 것). inner = 틀 안쪽 색
// 모서리는 한 도트만 깎아서 속을 거의 네모로 쓸 수 있다 (속은 rect에서 사방 2도트 안쪽)
export function frame(c, rect, inner) {
  onDots(c, rect, ({ u, fill }) => {
    fill(0, COLOR.redDark, u) // 그림자
    fill(0, COLOR.brown)
    fill(1, 'rgb(104,64,48)') // 틀의 나무 결 한 줄
    fill(2, inner)
  }, [1])
}

// 한 가지 색의 도트 판 (작은 이름표 같은 것)
export function dotFill(c, rect, color, corner = [1]) {
  onDots(c, rect, ({ fill }) => fill(0, color), corner)
}

// 도트 말풍선 판: 갈색 윤곽에 크림색 속. 모서리를 더 둥글게(계단 많이)
export function bubbleBox(c, rect) {
  onDots(c, rect, ({ fill }) => {
    fill(0, COLOR.brown)
    fill(1, COLOR.cream)
  }, [5, 3, 2, 1, 1])
}

// 체크 표시 (고른 재료). (x, y) = 가운데, k = 도트 하나 크기
const CHECK = ['......oo', '.....oo.', 'oo..oo..', '.oooo...', '..oo....']
export function check(c, x, y, k, color = COLOR.brown) {
  c.fillStyle = color
  const left = Math.round(x - (CHECK[0].length * k) / 2)
  const top = Math.round(y - (CHECK.length * k) / 2)
  CHECK.forEach((row, j) => [...row].forEach((dot, i) => dot === 'o' && c.fillRect(left + i * k, top + j * k, k, k)))
}

// 큰 버튼. rect = {x, y, w, h}
export function button(c, rect, str, size, color = COLOR.yellow) {
  plate(c, rect, color)
  text(c, str, rect.x + rect.w / 2, rect.y + rect.h / 2, size, COLOR.brown)
}

// 도트 그림을 흐려지지 않게 키워서 그린다
export function pixels(c, img, x, y, w, h) {
  c.imageSmoothingEnabled = false
  c.drawImage(img, x, y, w, h)
  c.imageSmoothingEnabled = true
}

// 왼쪽 위 세로 간판. 모든 화면에서 너비·자리·글자 크기가 같고, 글자 수만큼만 길어진다 (아트 디렉터 피드백 2026-12-17)
// letters = 한 글자씩 ['국', '물'], step = 몇 번째 단계인지(1~5). 간판 아래쪽 구슬로 보여 준다
// 돌려주는 값 = 매듭 장식까지 그린 아래 끝 (그 밑에 다른 것을 붙일 때 쓴다)
export const SIGN = { x: 82, w: 136, top: 46, size: 86, pitch: 104, steps: 5 }
export const signBottom = (count) => SIGN.top + 70 + count * SIGN.pitch // 간판 판의 아랫변
export const signEnd = (count) => signBottom(count) + 78 // 매듭 장식의 아래 끝
// 나가기 버튼의 문 그림: 문틀에서 밖(오른쪽)을 가리키는 화살표 (얼음 썰매·윷놀이의 [나가기]와 같은 모양)
// 나가기 버튼은 모든 화면에서 오른쪽 위에 있어서, 왼쪽 화살표 대신 이 그림을 쓴다 (사용자 결정 2026-12-20)
// 화살촉은 꽉 찬 세모 (예전 세로 점 3개는 '+'를 늘린 것처럼 보였다. 윷놀이와 같은 그림으로 통일, 수정 요청 2026-12-21)
export const EXIT_ICON = 'oooo..... o.....o.. o.....oo. o.ooooooo o.....oo. o.....o.. oooo.....'.split(' ')
// [나가기] 버튼: 크림색 판 위에 문 그림과 글자 (시작 화면 = 마을로, 게임 중 = 로비로. 같은 모양)
export function exitButton(c, btn) {
  const { x, y, w, h } = btn
  plate(c, btn, COLOR.cream)
  c.fillStyle = COLOR.brown
  const k = 6 // 문 그림 도트 하나 크기
  const left = x + 62 - (EXIT_ICON[0].length * k) / 2
  const top = y + h / 2 - (EXIT_ICON.length * k) / 2
  EXIT_ICON.forEach((row, j) => [...row].forEach((dot, i) => dot === 'o' && c.fillRect(left + i * k, top + j * k, k, k)))
  text(c, '나가기', x + 62 + (w - 62) / 2 + 2, y + h / 2, 50, COLOR.brown)
}
export function sign(c, letters, step) {
  c.save()
  c.translate(toLeft(), 0) // 실제 화면 왼쪽 끝에 붙인다
  zoom(c, 40, 0, () => drawSign(c, letters, step), corner())
  c.restore()
}

function drawSign(c, letters, step) {
  const { x, w, top, size, pitch, steps } = SIGN
  const bottom = signBottom(letters.length)
  const mid = x + w / 2
  // 매다는 끈
  c.fillStyle = COLOR.rope
  for (const rx of [x + 30, x + w - 34]) c.fillRect(rx, 0, 4, top + 4)
  // 판: 그림자 → 붉은 판 → 안쪽 가는 선
  c.fillStyle = COLOR.redDark
  c.fillRect(x, top, w, bottom - top)
  c.fillStyle = COLOR.red
  c.fillRect(x + 5, top + 5, w - 10, bottom - top - 16)
  c.strokeStyle = COLOR.redLine
  c.lineWidth = 3
  c.strokeRect(x + 14.5, top + 14.5, w - 29, bottom - top - 40)
  // 글자
  const first = top + 22 + pitch / 2
  letters.forEach((letter, i) => text(c, letter, mid, first + i * pitch, size, COLOR.signText))
  // 진행 구슬: 지나온 단계와 지금 단계는 밝게, 남은 단계는 어둡게
  const dot = 10
  const gap = 8
  const left = Math.round(mid - (steps * dot + (steps - 1) * gap) / 2)
  for (let i = 0; i < steps; i++) {
    c.fillStyle = i < step ? COLOR.signText : COLOR.redDark
    c.fillRect(left + i * (dot + gap), bottom - 46, dot, dot)
  }
  knot(c, mid, bottom)
}

// 간판 아래에 매단 작은 매듭과 술. 도트 칸(4px)에 맞춰 칠한다
function knot(c, mid, top) {
  const u = 4
  const at = (col, row, cols, rows, color) => {
    c.fillStyle = color
    c.fillRect(mid + col * u, top + row * u, cols * u, rows * u)
  }
  at(-0.5, 0, 1, 3, COLOR.rope) // 끈
  // 마름모 매듭 (테두리 → 속)
  ;[[-1, 3, 2], [-2, 4, 4], [-3, 5, 6], [-2, 6, 4], [-1, 7, 2]].forEach(([col, row, cols]) => at(col, row, cols, 1, COLOR.redDark))
  ;[[-1, 4, 2], [-2, 5, 4], [-1, 6, 2]].forEach(([col, row, cols]) => at(col, row, cols, 1, COLOR.redLine))
  at(-0.5, 8, 1, 2, COLOR.rope)
  // 술: 위가 묶인 가는 실 다발
  at(-2, 10, 4, 1, COLOR.redDark)
  at(-2, 11, 4, 8, COLOR.redLine)
  at(-1, 11, 1, 8, COLOR.red)
  at(1, 11, 1, 7, COLOR.red)
}

// 버튼이 놓이는 아래 판: 붉은 옻칠을 한 나무 조리대 (아트 디렉터 피드백 2026-12-17)
// 위쪽에 얇은 원목 테두리, 판 속에 은은한 도트 나뭇결, 양쪽 위 모서리에 작은 나무 장식
// draw = 판 속에 그릴 것, h = 판 높이 (휴대폰에서는 함께 줄어든다)
export function panel(c, draw, h = PANEL_H) {
  counter(c, panelTop(h))
  c.save()
  c.translate(0, -lift())
  zoom(c, ...PANEL_AT, draw, ps())
  c.restore()
}

const WOOD = {
  line: COLOR.brown, // 맨 위 윤곽선
  rail: 'rgb(172,112,69)', // 원목 테두리
  railLight: 'rgb(210,150,94)',
  grainDark: 'rgb(158,54,44)', // 옻칠 판의 나뭇결 (판보다 살짝 어둡게)
  grainLight: 'rgb(186,76,60)', // 옻칠의 은은한 윤기
}
export const RAIL = 4 // 원목 테두리 두께(도트)

// 언제나 같은 모양이 나오는 무작위 수 (나뭇결이 매 순간 흔들리지 않게)
function seeded(seed) {
  let a = seed
  return () => {
    a = (a * 1103515245 + 12345) % 2147483648
    return a / 2147483648
  }
}

function counter(c, top) {
  const u = 6 * ps() // 도트 하나
  const at = (x, y, w, hh, color) => {
    c.fillStyle = color
    c.fillRect(x, y, w, hh)
  }
  // 판은 양옆에 더 보이는 곳까지 (L ~ R)
  const L = -SIDE
  const R = 1920 + SIDE
  at(L, top, R - L, 1080 - top, COLOR.red)
  // 나뭇결: 두 도트 간격의 줄마다 가로로 긴 결을 몇 개씩
  const rand = seeded(7)
  for (let y = top + (RAIL + 2) * u; y < 1080; y += u * 3) {
    let x = L - rand() * 40 * u
    while (x < R) {
      const len = (10 + Math.floor(rand() * 26)) * u
      if (rand() < 0.55) at(x, y, len, u, rand() < 0.75 ? WOOD.grainDark : WOOD.grainLight)
      x += len + (6 + Math.floor(rand() * 20)) * u
    }
  }
  // 원목 테두리: 윤곽선 → 윗면 빛 → 나무 → 아래 그늘
  at(L, top, R - L, u, WOOD.line)
  at(L, top + u, R - L, u, WOOD.railLight)
  at(L, top + u * 2, R - L, u * (RAIL - 2), WOOD.rail)
  at(L, top + u * RAIL, R - L, u, COLOR.redDark)
  // 양쪽 위 모서리의 작은 나무 장식 (구름 모양 받침)
  const BRACKET = ['oooooooo', 'ooooo...', 'oo.oo...', 'oo......', 'o.......', 'o.......']
  for (const flip of [false, true]) {
    BRACKET.forEach((row, j) =>
      [...row].forEach((dot, i) => {
        if (dot !== 'o') return
        const x = flip ? R - (i + 2) * u : L + (i + 1) * u
        at(x, top + (RAIL + 1 + j) * u, u, u, j === 0 ? WOOD.rail : COLOR.redDark)
      }),
    )
  }
}

// 그림(높이 810)과 판 사이가 비면, 그림 왼쪽 아래 끝의 바닥 색으로 잇는다 (그림자는 두 칸만 더 내려와서 끝난다)
export function floor(c, img, h = PANEL_H) {
  if (panelTop(h) <= 810) return
  c.imageSmoothingEnabled = false
  c.drawImage(img, 0, img.height - 1, 1, 1, -SIDE, 800, 1920 + SIDE * 2, panelTop(h) - 800)
  wide(c, () => c.drawImage(img, 0, img.height - 1, img.width, 1, 0, 800, 1920, 30))
  c.imageSmoothingEnabled = true
}

// 재료 이름 버튼. 고르면 연노랑으로 눌려 들어가고 이름 앞에 체크가 붙는다 (정답인지 아닌지는 알려 주지 않는다)
// 아트 디렉터 피드백 2026-12-17: 고른 재료와 "다음" 버튼이 같은 노랑이라 중요도가 같아 보였다
export function tile(c, rect, str, size, on) {
  plate(c, rect, on ? COLOR.picked : COLOR.tile, false, on)
  const down = on ? DOT : 0
  const mid = rect.x + rect.w / 2
  if (!on) return text(c, str, mid, rect.y + rect.h / 2, size, COLOR.brown)
  // 체크와 이름을 한 덩어리로 가운데에
  c.font = FONT.title.replace('1px', `${size}px`)
  const k = Math.max(3, Math.round(size / 9))
  const mark = 8 * k
  const gap = size * 0.2
  const width = mark + gap + c.measureText(str).width
  const left = mid - width / 2
  check(c, left + mark / 2, rect.y + rect.h / 2 + down, k)
  text(c, str, left + mark + gap + (width - mark - gap) / 2, rect.y + rect.h / 2 + down, size, COLOR.brown)
}

// "다음" 버튼. 아직 누를 수 없으면 흐리게
export function nextButton(c, rect, enabled) {
  c.save()
  c.translate(0, -lift())
  zoom(c, ...NEXT_AT, () => drawNext(c, rect, enabled), ps())
  c.restore()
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

// 미니게임 시작 전 카드: "눌러서 시작"만 띄운다. 화면 아무 데나 누르면 시작한다
// 설명은 처음 시작할 때 보는 게임 방법에 있다 (사용자 결정 2026-12-17: 긴 안내문 대신)
// (x, y) = 카드 가운데 (떡방아는 떡메 위, 썰기는 도마 위), bottom = 어둡게 덮을 아래 끝 (아래 판이 없는 화면은 1080)
export function startCard(c, x, y, bottom = panelTop()) {
  dim(c, 'rgba(60,30,24,0.3)', bottom)
  zoom(c, x, y, () => {
    plate(c, { x: x - 260, y: y - 80, w: 520, h: 160 }, COLOR.yellow)
    text(c, '눌러서 시작!', x, y, 72, COLOR.brown)
  }, ps())
}
