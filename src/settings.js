// 설정 창: 왼쪽 위 톱니바퀴를 누르면 게임이 멈추고 열린다 (시안: art-src/mock_settings.py의 "다")
// (사용자 결정 2026-12-20: 모든 게임에서 설정은 왼쪽 위, 나가기는 오른쪽 위)
import { COLOR, SIGN, box, corner, dim, exitButton, inside, plate, soft, text, toLeft, toRight, touched, unzoom, zoom } from './ui.js'

// 톱니바퀴: 시작 화면에서는 왼쪽 위 구석, 게임 중에는 왼쪽 위 세로 간판 바로 오른쪽 (간판은 그대로 왼쪽 끝)
export const GEAR_BTN = { x: 40, y: 40, w: 110, h: 100 }
export const GEAR_IN_GAME = { ...GEAR_BTN, x: SIGN.x + SIGN.w + 24 }
// 아래 버튼은 계속하기 하나. 나가는 버튼은 설정 창 밖에 있다 (사용자 결정 2026-12-19):
//   시작 화면 [나가기] = 마을로, 게임 중 [나가기] = 로비로, 둘 다 오른쪽 위 구석 (로비 = 떡국 시작 화면)
const RESUME = { x: 755, y: 728, w: 410, h: 112 }
// 게임 중에만 보이는 [나가기] 버튼(로비로 간다). 누르면 한 번 묻는다
export const LOBBY_BTN = { x: 1600, y: 40, w: 280, h: 100 }
// 묻는 창의 버튼
const ASK = {
  no: { x: 560, y: 640, w: 380, h: 112 },
  yes: { x: 980, y: 640, w: 380, h: 112 },
}
const ROWS = [
  { name: 'bgm', label: '배경음', y: 396 },
  { name: 'fx', label: '효과음', y: 574 },
]
// 크기 막대. 켜기/끄기 스위치는 없앴다: 막대를 맨 왼쪽까지 끌면 소리가 꺼진다
// (사용자 피드백 2026-12-18: "끄기/켜기 버튼 굳이?")
const BAR = { x: 800, w: 520 }
// 휴대폰에서 줄어들 때 붙어 있을 자리: 톱니바퀴는 실제 화면 왼쪽 끝, 나가기는 오른쪽 끝
const GEAR_AT = [40, 40]
const LOBBY_AT = [1880, 40]
const CARD_AT = [960, 545]

const GEAR = '....ooo.... .oo.ooo.oo. .ooooooooo. ..ooooooo.. oooo...oooo oooo...oooo oooo...oooo ..ooooooo.. .ooooooooo. .oo.ooo.oo. ....ooo....'.split(' ')
const ICON = {
  bgm: '....oooooo ....oooooo ....o....o ....o....o ....o....o ....o....o ..ooo..ooo .oooo.oooo .oooo.oooo ..oo...oo.'.split(' '),
  fx: '....o..... ...oo...o. oooooo.o.o oooooo.o.o oooooo.o.o oooooo.o.o oooooo.o.o ...oo...o. ....o.....'.split(' '),
}

// prefs 소리 설정, change 바뀔 때마다, sample 효과음 들려주기
// leave() 나가기: 로비(떡국 시작 화면)로. inGame() 지금 게임 중인지 (시작 화면이 아니면 true)
export function makeSettings({ prefs, change, sample, leave, inGame = () => false }) {
  let open = false
  let asking = false // "게임에서 나갈까요?" 창이 열려 있는지
  let held = null // 잡고 있는 손잡이의 줄
  const slide = (x) => {
    prefs.set(held.name, { on: true, v: Math.min(1, Math.max(0, (x - BAR.x) / BAR.w)) })
    change()
  }
  return {
    // 설정 창이나 묻는 창이 열려 있으면 게임이 멈춘다
    get open() {
      return open || asking
    },
    // 설정이 받은 누름이면 true (게임으로 보내지 않는다)
    tap(sx, sy) {
      if (asking) {
        const { x, y } = unzoom(sx, sy, ...CARD_AT, soft())
        if (inside(ASK.no, x, y)) asking = false
        if (inside(ASK.yes, x, y)) {
          asking = false
          leave()
        }
        return true // 묻는 창이 열려 있으면 뒤는 눌리지 않는다
      }
      if (!open && inGame() && touched(LOBBY_BTN, sx - toRight(), sy, ...LOBBY_AT, 30, corner())) { // 나가기는 실제 화면 오른쪽 끝에 붙어 있다
        asking = true
        return true
      }
      if (touched(inGame() ? GEAR_IN_GAME : GEAR_BTN, sx - toLeft(), sy, ...GEAR_AT, 30, corner())) { // 톱니바퀴는 실제 화면 왼쪽 끝에 붙어 있다
        open = !open
        return true
      }
      if (!open) return false
      const { x, y } = unzoom(sx, sy, ...CARD_AT, soft())
      if (inside(RESUME, x, y)) open = false
      const row = ROWS.find((r) => Math.abs(y - r.y) < 70) // 손가락으로 누르기 쉽게 넉넉히
      if (row && x > BAR.x - 45 && x < BAR.x + BAR.w + 30) {
        held = row
        slide(x)
      }
      return true
    },
    move(x) {
      if (held) slide(unzoom(x, 0, ...CARD_AT, soft()).x)
    },
    up() {
      if (held?.name === 'fx') sample()
      held = null
    },
    draw(c) {
      c.save()
      c.translate(toLeft(), 0) // 톱니바퀴는 실제 화면 왼쪽 끝에
      zoom(c, ...GEAR_AT, () => drawGear(c, inGame() ? GEAR_IN_GAME : GEAR_BTN), corner())
      c.restore()
      if (inGame()) {
        c.save()
        c.translate(toRight(), 0) // 나가기는 실제 화면 오른쪽 끝에
        zoom(c, ...LOBBY_AT, () => exitButton(c, LOBBY_BTN), corner())
        c.restore()
      }
      if (asking) {
        dim(c, 'rgba(60,30,24,0.51)')
        zoom(c, ...CARD_AT, () => drawAsk(c), soft())
      }
      if (!open) return
      dim(c, 'rgba(60,30,24,0.51)')
      const draw = () => {
        card(c)
        for (const row of ROWS) drawRow(c, row, prefs.get(row.name))
        bigButton(c, RESUME, '계속하기', COLOR.yellow)
      }
      zoom(c, ...CARD_AT, draw, soft())
    },
  }
}

// 글자로 적은 도트 그림을 (x, y) 가운데에 칠한다. k = 도트 하나 크기
function dots(c, rows, x, y, k, color) {
  c.fillStyle = color
  const left = Math.round(x - (rows[0].length * k) / 2)
  const top = Math.round(y - (rows.length * k) / 2)
  rows.forEach((row, j) => [...row].forEach((dot, i) => dot === 'o' && c.fillRect(left + i * k, top + j * k, k, k)))
}

function outline(c, x, y, w, h, r, color) {
  c.strokeStyle = color
  c.lineWidth = 3
  c.beginPath()
  c.roundRect(x, y, w, h, r)
  c.stroke()
}

function circle(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

// 크림색 판과 그 위에 매달린 "설정" 간판
function card(c) {
  box(c, 470, 196, 980, 724, 44, COLOR.redDark)
  box(c, 470, 186, 980, 718, 44, COLOR.tile)
  outline(c, 491, 207, 938, 676, 30, 'rgb(232,200,156)')
  c.fillStyle = COLOR.rope
  for (const x of [840, 1076]) c.fillRect(x, 110, 6, 30)
  box(c, 740, 140, 440, 128, 18, COLOR.redDark)
  box(c, 740, 132, 440, 124, 18, COLOR.red)
  outline(c, 755, 147, 410, 94, 10, COLOR.redLine)
  text(c, '설정', 960, 194, 82, COLOR.signText)
}

// 꺼 둔 소리(마을에서 배경음을 끄고 온 경우 등)는 손잡이를 맨 왼쪽에 보여 준다
function drawRow(c, { name, label, y }, { on, v }) {
  const size = on ? v : 0
  dots(c, ICON[name], 572, y, 5, COLOR.brown)
  text(c, label, 680, y, 46, COLOR.brown, 'body')
  // 크기 막대와 손잡이
  const x = BAR.x + BAR.w * size
  box(c, BAR.x, y - 9, BAR.w, 18, 9, 'rgb(228,208,176)')
  if (size > 0) box(c, BAR.x, y - 9, BAR.w * size, 18, 9, COLOR.red)
  circle(c, x, y + 3, 29, COLOR.redDark)
  circle(c, x, y - 2, 28.5, COLOR.cream)
  circle(c, x, y - 2, 11, COLOR.red)
}

function drawGear(c, btn) {
  const { x, y, w, h } = btn
  plate(c, btn, COLOR.cream)
  dots(c, GEAR, x + w / 2, y + h / 2, 6, COLOR.brown)
}

// "게임에서 나갈까요?" 묻는 창
function drawAsk(c) {
  box(c, 470, 336, 980, 484, 44, COLOR.redDark)
  box(c, 470, 326, 980, 478, 44, COLOR.tile)
  outline(c, 491, 347, 938, 436, 30, 'rgb(232,200,156)')
  text(c, '게임에서 나갈까요?', 960, 450, 70, COLOR.brown)
  text(c, '만들던 떡국은 사라져요', 960, 545, 46, COLOR.brown, 'body')
  bigButton(c, ASK.no, '계속하기', 'rgb(246,226,192)')
  bigButton(c, ASK.yes, '나가기', COLOR.yellow)
}

function bigButton(c, r, str, color) {
  plate(c, r, color)
  text(c, str, r.x + r.w / 2, r.y + r.h / 2, 62, COLOR.brown)
}
