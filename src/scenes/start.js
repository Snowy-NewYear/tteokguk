// 시작 화면: 눈 마당의 떡국 솥 (시안: art-src/mock_start_pot.py)
import { drawFire, drawSteam } from '../art/hearth.js'
import { makeHelp } from '../help.js'
import { newGame } from '../rules/game.js'
import { H, W } from '../screen.js'
import { COLOR, button, pixels, plate, ps, soft, text, touched, zoom } from '../ui.js'

const START = { x: 760, y: 930, w: 400, h: 120 }
// 왼쪽 위 게임 방법(?) 버튼. 마을로 버튼은 설정 창에 있어서 이 자리를 도움말에 쓴다 (사용자 결정 2026-12-15)
const HELP = { x: 40, y: 40, w: 110, h: 100 }
// 휴대폰에서 줄어들 때 붙어 있을 자리
const START_AT = [960, 1050]
const HELP_AT = [40, 40]
const QUESTION = '..ooooo.. .ooooooo. oooo..ooo ooo...ooo .....oooo ....oooo. ...oooo.. ...ooo... ......... ...ooo... ...ooo...'.split(' ')

export function makeStart() {
  let ctx
  let time = 0 // 불과 김을 움직이는 시간(초)
  const help = makeHelp(() => ctx.go('broth')) // 마지막 장의 [시작]은 바로 게임 시작
  return {
    enter(context) {
      ctx = context
      ctx.game = newGame() // 들어올 때마다 새 판
      help.close()
    },
    tap(x, y) {
      if (help.tap(x, y)) return
      if (touched(START, x, y, ...START_AT, 30, ps())) {
        // 처음 하는 사람이면 게임 방법을 먼저 보여 준다. 마지막 장의 [시작]으로 바로 게임에 들어간다 (사용자 결정 2026-12-17)
        if (ctx.seen && !ctx.seen.has()) {
          ctx.seen.mark()
          help.show()
        } else ctx.go('broth')
      } else if (touched(HELP, x, y, ...HELP_AT, 30)) {
        ctx.seen?.mark() // 직접 열어 본 것도 본 것으로 친다
        help.show()
      }
    },
    update(dt) {
      time += dt
      help.update(dt)
    },
    draw(c) {
      const { bg_flowers: bg, start_yard: yard } = ctx.art
      c.drawImage(bg, 0, 0)
      pixels(c, yard, 0, 0, W, H)
      drawFire(c, time)
      drawSteam(c, time)
      zoom(c, 960, 0, () => sign(c), soft())
      zoom(c, ...START_AT, () => button(c, START, '시작', 84), ps()) // 다른 버튼처럼 0.8배
      zoom(c, ...HELP_AT, () => {
        plate(c, HELP, COLOR.cream)
        dots(c, QUESTION, HELP.x + HELP.w / 2, HELP.y + HELP.h / 2, 6, COLOR.brown)
      })
      help.draw(c, ctx.art)
    },
  }
}

// 끈에 매달린 제목 간판
function sign(c) {
  c.fillStyle = COLOR.rope
  for (const x of [517, 1397]) c.fillRect(x, 0, 6, 50)
  c.fillStyle = COLOR.redDark
  c.fillRect(400, 44, 1121, 253)
  c.fillStyle = COLOR.red
  c.fillRect(408, 52, 1105, 225)
  c.strokeStyle = COLOR.redLine
  c.lineWidth = 4
  c.strokeRect(428, 72, 1065, 185)
  text(c, '설날 떡국 만들기', 960, 164, 146, COLOR.signText)
}

// 글자로 적은 도트 그림을 (x, y) 가운데에 칠한다. k = 도트 하나 크기
function dots(c, rows, x, y, k, color) {
  c.fillStyle = color
  const left = Math.round(x - (rows[0].length * k) / 2)
  const top = Math.round(y - (rows.length * k) / 2)
  rows.forEach((row, j) => [...row].forEach((dot, i) => dot === 'o' && c.fillRect(left + i * k, top + j * k, k, k)))
}
