// 시작 화면: 눈 마당의 떡국 솥 (시안: art-src/mock_start_pot.py)
import { drawFire, drawSteam } from '../art/hearth.js'
import { newGame } from '../rules/game.js'
import { H, W } from '../screen.js'
import { COLOR, button, inside, pixels, text } from '../ui.js'

const START = { x: 760, y: 930, w: 400, h: 120 }
const VILLAGE = { x: 40, y: 40, w: 230, h: 100 }

export function makeStart() {
  let ctx
  let time = 0 // 불과 김을 움직이는 시간(초)
  return {
    enter(context) {
      ctx = context
      ctx.game = newGame() // 들어올 때마다 새 판
    },
    tap(x, y) {
      if (inside(START, x, y)) ctx.go('broth')
      else if (ctx.inVillage && inside(VILLAGE, x, y)) ctx.exit()
    },
    update(dt) {
      time += dt
    },
    draw(c) {
      const { bg_flowers: bg, start_yard: yard } = ctx.art
      c.drawImage(bg, 0, 0)
      pixels(c, yard, 0, 0, W, H)
      drawFire(c, time)
      drawSteam(c, time)
      sign(c)
      button(c, START, '시작', 84)
      if (ctx.inVillage) button(c, VILLAGE, '마을로', 50, COLOR.cream)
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
