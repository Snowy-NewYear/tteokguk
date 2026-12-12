// 아직 만들지 않은 화면 자리에 잠깐 두는 화면. 6단계에서 국물 화면으로 바뀐다
import { COLOR, button, inside, text } from '../ui.js'

const BACK = { x: 740, y: 640, w: 440, h: 126 }

export function makeSoon() {
  let ctx
  return {
    enter(context) {
      ctx = context
    },
    tap(x, y) {
      if (inside(BACK, x, y)) ctx.go('start')
    },
    update() {},
    draw(c) {
      c.drawImage(ctx.art.bg_flowers, 0, 0)
      text(c, '국물 고르기 화면은 다음 단계에서 만들어요', 960, 480, 76, COLOR.brown)
      button(c, BACK, '처음으로', 72)
    },
  }
}
