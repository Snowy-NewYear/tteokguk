// 1단계 첫째 쪽: 국물 고르기 (시안: docs/mockups/1-broth.png)
import { BROTHS } from '../config.js'
import { BROTH_BTN, BROTH_PANEL, NEXT_BTN } from '../layout.js'
import { canNextBroth, pickBroth } from '../rules/pick.js'
import { DOT_MID, NEXT_AT, PANEL_AT, lift, mid, nextButton, panel, pixels, ps, sign, tile, touched, wide } from '../ui.js'

const BOWL_BOTTOM = 34 + 742 // 그릇 바닥의 높이 (그릇은 가운데 960에 놓는다)
const FADE = 0.2 // 국물이 바뀌는 시간(초)

export function makeBroth() {
  let ctx
  let before = null // 바뀌기 전 국물
  let t = 1 // 바뀐 정도 (0~1)
  const bowl = (id) => (id ? ctx.art[`broth_${id}`] : ctx.art.bowl_empty)
  return {
    enter(context) {
      ctx = context
      t = 1
    },
    tap(x, y) {
      const { soup } = ctx.game
      const hit = BROTH_BTN.find((b) => touched(b, x, y + lift(), ...PANEL_AT, 10, ps()))
      if (hit && hit.id !== soup.broth) {
        before = soup.broth
        t = 0
        ctx.game.soup = pickBroth(soup, hit.id)
        ctx.play('liquid')
      } else if (canNextBroth(soup) && touched(NEXT_BTN, x, y + lift(), ...NEXT_AT, 30, ps())) ctx.go('tray')
    },
    update(dt) {
      t = Math.min(1, t + dt / FADE)
    },
    draw(c) {
      const { broth } = ctx.game.soup
      const put = (img) => {
        const w = img.width * DOT_MID // 도트 그림 (한 칸 = 화면 10px)
        const h = img.height * DOT_MID
        pixels(c, img, 960 - w / 2, BOWL_BOTTOM - h, w, h)
      }
      wide(c, () => c.drawImage(ctx.art.bg_flowers, 0, 0)) // 옆으로 긴 화면이면 양옆까지
      mid(c, BROTH_PANEL, () => {
        c.fillStyle = 'rgb(226,198,168)' // 그릇 그림자
        c.beginPath()
        c.ellipse(960, 732, 379, 60, 0, 0, Math.PI * 2)
        c.fill()
        if (t < 1) put(bowl(before))
        c.globalAlpha = t
        put(bowl(broth))
        c.globalAlpha = 1
      })
      sign(c, ['국', '물'], 1)
      panel(c, () => BROTH_BTN.forEach((b, i) => tile(c, b, BROTHS[i].name, 80, b.id === broth)), BROTH_PANEL)
      nextButton(c, NEXT_BTN, canNextBroth(ctx.game.soup))
    },
  }
}
