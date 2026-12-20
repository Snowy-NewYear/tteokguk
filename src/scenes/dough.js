// 2단계: 반죽. 가루 하나와 액체 하나를 고른다 (시안: docs/mockups/2-dough.png)
import { LIQUIDS, POWDERS } from '../config.js'
import { LIQUID_BTN, NEXT_BTN, POWDER_BTN } from '../layout.js'
import { canNextDough, pickLiquid, pickPowder } from '../rules/pick.js'
import { COLOR, DOT_MID, NEXT_AT, PANEL_AT, lift, mid, nextButton, panel, pixels, ps, sign, text, tile, touched, wide } from '../ui.js'

const FADE = 0.2 // 그릇 속이 바뀌는 시간(초)
const BOTTOM = 768 // 그릇 바닥의 높이

const nameOf = ({ powder, liquid }) => `dough_${powder ?? 'none'}_${liquid ?? 'none'}`

export function makeDough() {
  let ctx
  let before // 바뀌기 전 그릇 그림의 이름
  let t = 1 // 바뀐 정도 (0~1)

  const change = (dough) => {
    before = nameOf(ctx.game.dough)
    ctx.game.dough = dough
    t = 0
  }

  return {
    enter(context) {
      ctx = context
      t = 1
    },
    tap(x, y) {
      const { dough } = ctx.game
      const p = POWDER_BTN.find((b) => touched(b, x, y + lift(), ...PANEL_AT, 7, ps()))
      const l = LIQUID_BTN.find((b) => touched(b, x, y + lift(), ...PANEL_AT, 7, ps()))
      if (p) {
        change(pickPowder(dough, p.id))
        if (ctx.game.dough.powder) ctx.play('powder') // 뺄 때는 조용하다
      } else if (l) {
        change(pickLiquid(dough, l.id))
        if (ctx.game.dough.liquid) ctx.play('liquid')
      } else if (canNextDough(dough) && touched(NEXT_BTN, x, y + lift(), ...NEXT_AT, 30, ps())) ctx.go('pound')
    },
    update(dt) {
      t = Math.min(1, t + dt / FADE)
    },
    draw(c) {
      const { dough } = ctx.game
      const put = (name) => {
        const img = ctx.art[name]
        const w = img.width * DOT_MID // 도트 그림 (한 칸 = 화면 10px)
        const h = img.height * DOT_MID
        pixels(c, img, 960 - w / 2, BOTTOM - h, w, h)
      }
      wide(c, () => c.drawImage(ctx.art.bg_flowers, 0, 0)) // 옆으로 긴 화면이면 양옆까지
      mid(c, undefined, () => {
        bowlShadow(c)
        if (t < 1) put(before)
        c.globalAlpha = t
        put(nameOf(dough))
        c.globalAlpha = 1
      })
      sign(c, ['반', '죽'], 3)
      panel(c, () => {
        text(c, '가루', 122, 886, 58, COLOR.signText)
        text(c, '액체', 122, 1010, 58, COLOR.signText)
        POWDER_BTN.forEach((b, i) => tile(c, b, POWDERS[i].name, 60, b.id === dough.powder))
        LIQUID_BTN.forEach((b, i) => tile(c, b, LIQUIDS[i].name, 60, b.id === dough.liquid))
      })
      nextButton(c, NEXT_BTN, canNextDough(dough))
    },
  }
}

// 그릇 아래 그림자. 옅은 타원을 여러 겹 겹쳐서 가장자리를 부드럽게 한다
function bowlShadow(c) {
  c.fillStyle = 'rgba(150,96,60,0.058)'
  for (let i = -4; i < 4; i++) {
    c.beginPath()
    c.ellipse(960, 727, 360 + i * 4, 59 + i * 4, 0, 0, Math.PI * 2)
    c.fill()
  }
}
