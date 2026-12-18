// 설정 창: 오른쪽 위 톱니바퀴를 누르면 게임이 멈추고 열린다 (시안: art-src/mock_settings.py의 "다")
import { COLOR, box, dim, inside, plate, soft, text, toRight, touched, unzoom, zoom } from './ui.js'

export const GEAR_BTN = { x: 1770, y: 40, w: 110, h: 100 }
const LEAVE = { x: 540, y: 728, w: 390, h: 112 }
const RESUME = { x: 970, y: 728, w: 410, h: 112 }
const ROWS = [
  { name: 'bgm', label: '배경음', y: 396 },
  { name: 'fx', label: '효과음', y: 574 },
]
const BAR = { x: 800, w: 400 } // 크기 막대
const SWITCH_X = 1318
// 휴대폰에서 줄어들 때 붙어 있을 자리
const GEAR_AT = [1880, 40]
const CARD_AT = [960, 545]
const GRAY = 'rgb(176,158,138)'

const GEAR = '....ooo.... .oo.ooo.oo. .ooooooooo. ..ooooooo.. oooo...oooo oooo...oooo oooo...oooo ..ooooooo.. .ooooooooo. .oo.ooo.oo. ....ooo....'.split(' ')
const ICON = {
  bgm: '....oooooo ....oooooo ....o....o ....o....o ....o....o ....o....o ..ooo..ooo .oooo.oooo .oooo.oooo ..oo...oo.'.split(' '),
  fx: '....o..... ...oo...o. oooooo.o.o oooooo.o.o oooooo.o.o oooooo.o.o oooooo.o.o ...oo...o. ....o.....'.split(' '),
}

// prefs 소리 설정, change 바뀔 때마다, sample 효과음 들려주기, leave 나가기
export function makeSettings({ prefs, inVillage, change, sample, leave }) {
  let open = false
  let held = null // 잡고 있는 손잡이의 줄
  const slide = (x) => {
    prefs.set(held.name, { on: true, v: Math.min(1, Math.max(0, (x - BAR.x) / BAR.w)) })
    change()
  }
  return {
    get open() {
      return open
    },
    // 설정이 받은 누름이면 true (게임으로 보내지 않는다)
    tap(sx, sy) {
      if (touched(GEAR_BTN, sx - toRight(), sy, ...GEAR_AT, 30)) { // 톱니바퀴는 실제 화면 오른쪽 끝에 붙어 있다
        open = !open
        return true
      }
      if (!open) return false
      const { x, y } = unzoom(sx, sy, ...CARD_AT, soft())
      if (inside(RESUME, x, y)) open = false
      else if (inside(LEAVE, x, y)) {
        open = false
        leave()
      }
      const row = ROWS.find((r) => Math.abs(y - r.y) < 70) // 손가락으로 누르기 쉽게 넉넉히
      if (row && Math.abs(x - SWITCH_X) < 85) {
        prefs.set(row.name, { on: !prefs.get(row.name).on })
        change()
        if (row.name === 'fx') sample()
      } else if (row && x > BAR.x - 45 && x < BAR.x + BAR.w + 30) {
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
      c.translate(toRight(), 0) // 톱니바퀴는 실제 화면 오른쪽 끝에
      zoom(c, ...GEAR_AT, () => drawGear(c))
      c.restore()
      if (!open) return
      dim(c, 'rgba(60,30,24,0.51)')
      const draw = () => {
        card(c)
        for (const row of ROWS) drawRow(c, row, prefs.get(row.name))
        bigButton(c, LEAVE, inVillage ? '마을로' : '처음으로', 'rgb(246,226,192)')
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

function drawRow(c, { name, label, y }, { on, v }) {
  const ink = on ? COLOR.brown : GRAY
  dots(c, ICON[name], 572, y, 5, ink)
  text(c, label, 680, y, 46, ink, 'body')
  // 크기 막대와 손잡이
  const x = BAR.x + BAR.w * v
  box(c, BAR.x, y - 9, BAR.w, 18, 9, 'rgb(228,208,176)')
  if (on && v > 0) box(c, BAR.x, y - 9, BAR.w * v, 18, 9, COLOR.red)
  circle(c, x, y + 3, 29, on ? COLOR.redDark : GRAY)
  circle(c, x, y - 2, 28.5, on ? COLOR.cream : 'rgb(232,220,202)')
  circle(c, x, y - 2, 11, on ? COLOR.red : 'rgb(190,172,152)')
  // 켜고 끄는 스위치
  const line = 'rgb(115,61,46)'
  box(c, SWITCH_X - 64, y - 34, 128, 68, 34, line)
  box(c, SWITCH_X - 59, y - 29, 118, 58, 29, on ? 'rgb(250,186,74)' : 'rgb(214,200,182)')
  circle(c, SWITCH_X + (on ? 30 : -30), y, 27, line)
  circle(c, SWITCH_X + (on ? 30 : -30), y, 22, COLOR.cream)
}

function drawGear(c) {
  const { x, y, w, h } = GEAR_BTN
  plate(c, GEAR_BTN, COLOR.cream)
  dots(c, GEAR, x + w / 2, y + h / 2, 6, COLOR.brown)
}

function bigButton(c, r, str, color) {
  plate(c, r, color)
  text(c, str, r.x + r.w / 2, r.y + r.h / 2, 62, COLOR.brown)
}
