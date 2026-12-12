// 시작 화면 (시안: art-src/mock_start.py)
import { newGame } from '../rules/game.js'
import { H, W } from '../screen.js'
import { COLOR, button, inside, pixels, text } from '../ui.js'

const START = { x: 760, y: 914, w: 400, h: 126 }
const VILLAGE = { x: 40, y: 40, w: 230, h: 100 }
const DOT = 5 // 그릇 그림의 도트 하나 크기

export function makeStart() {
  let ctx
  return {
    enter(context) {
      ctx = context
      ctx.game = newGame() // 들어올 때마다 새 판
    },
    tap(x, y) {
      if (inside(START, x, y)) ctx.go('broth')
      else if (ctx.inVillage && inside(VILLAGE, x, y)) ctx.exit()
    },
    update() {},
    draw(c) {
      const { bg_flowers: bg, start_yard: yard, start_bowl: bowl } = ctx.art
      c.drawImage(bg, 0, 0)
      pixels(c, yard, 0, 0, W, H)
      pixels(c, bowl, 960 - (bowl.width * DOT) / 2, 346, bowl.width * DOT, bowl.height * DOT)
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
