// 1단계 둘째 쪽: 고명 고르기 (시안: docs/mockups/1-tray.png)
// 누를 때마다 접시가 하나씩 내려와 놓이고, 있던 접시는 새 자리로 옮겨 간다
import { TOPPINGS } from '../config.js'
import { NEXT_BTN, TOP_BTN, trayLayout } from '../layout.js'
import { toggleTopping } from '../rules/pick.js'
import { DOT_MID, NEXT_AT, PANEL_AT, lift, mid, nextButton, panel, pixels, ps, sign, tile, touched, wide, unmid } from '../ui.js'

const MOVE = 0.28 // 접시가 움직이는 시간(초)
const HIGH = 70 // 새 접시가 내려오기 시작하는 높이
const FOOD_AT = [4, 1] // 고명을 접시 왼쪽 위에서 (4, 1)칸에 놓는다 (layout.json의 foodOffset)
// 새 고명 그림(2026-12-21)은 칸이 더 잘다. 쟁반·접시가 화면에서 차지하는 크기는 예전 그대로 두고 도트만 잘게 그린다
const TRAY_W = 115 * DOT_MID // 쟁반 너비 (예전 그림 115칸 × 한 칸 크기)
const TRAY_H = 64 * DOT_MID // 쟁반 높이 (예전 그림 64칸)
const PLATE_W = 22 * DOT_MID // 접시 하나의 너비 (예전 그림 22칸, 여러 개면 k만큼 줄인다)

const mix = (a, b, t) => a + (b - a) * t

export function makeTray() {
  let ctx
  let moves = [] // 접시마다 {id, from, to}. from, to = {x, y, k, up}, up = 떠 있는 높이
  let t = 1 // 움직인 정도 (0~1)

  // 지금 순간의 접시들 (고른 순서)
  const plates = () => {
    const e = 1 - (1 - t) ** 3 // 처음엔 빠르게, 끝에는 살며시
    return moves.map(({ id, from, to }) => {
      const now = { id }
      for (const key of ['x', 'y', 'k', 'up']) now[key] = t >= 1 ? to[key] : mix(from[key], to[key], e)
      return now
    })
  }

  // 고른 고명이 바뀌면 새 자리를 정한다. 있던 접시는 지금 있는 곳에서 출발한다
  const arrange = () => {
    const now = plates()
    const ids = ctx.game.soup.toppings
    const slots = trayLayout(ids.length)
    moves = ids.map((id, i) => ({
      id,
      from: now.find((p) => p.id === id) ?? { ...slots[i], up: HIGH },
      to: { ...slots[i], up: 0 },
    }))
    t = 0
  }

  const toggle = (id) => {
    ctx.game.soup = toggleTopping(ctx.game.soup, id)
    arrange()
  }

  return {
    plates,
    enter(context) {
      ctx = context
      moves = []
      arrange()
      t = 1
    },
    tap(x, y) {
      const m = unmid(x, y) // 쟁반은 줄여 그렸으니 누른 자리도 줄이기 전 자리로 바꿔서 잰다
      const hit =
        TOP_BTN.find((b) => touched(b, x, y + lift(), ...PANEL_AT, 7, ps())) ??
        plates().find((p) => ((m.x - p.x) / (131 * p.k)) ** 2 + ((m.y - p.y) / (97 * p.k)) ** 2 <= 1)
      if (hit) toggle(hit.id)
      else if (touched(NEXT_BTN, x, y + lift(), ...NEXT_AT, 30, ps())) ctx.go('dough')
    },
    update(dt) {
      if (t >= 1) return
      t = Math.min(1, t + dt / MOVE)
      if (t === 1 && moves.some((m) => m.from.up > 0)) ctx.play('plate') // 새 접시가 놓이는 순간
    },
    draw(c) {
      wide(c, () => c.drawImage(ctx.art.bg_flowers, 0, 0)) // 옆으로 긴 화면이면 양옆까지
      mid(c, undefined, () => {
        pixels(c, ctx.art.tray, 276, 50, TRAY_W, TRAY_H) // 도트 쟁반
        const order = plates().sort((a, b) => a.y - b.y) // 뒤에 있는 접시부터
        for (const p of order) drawPlate(c, ctx.art, p)
      })
      sign(c, ['재', '료'], 2)
      const picked = ctx.game.soup.toppings
      panel(c, () => TOP_BTN.forEach((b, i) => tile(c, b, TOPPINGS[i].name, 52, picked.includes(b.id))))
      nextButton(c, NEXT_BTN, true)
    },
  }
}

function drawPlate(c, art, { id, x, y, k, up }) {
  const s = (k * PLATE_W) / art.plate.width // 도트 한 칸의 크기. 접시가 여럿이면 k만큼 함께 줄인다
  const far = 1 + up / 60 // 높이 떠 있을수록 그림자가 멀고 옅다
  const put = (img, left, top) => pixels(c, img, left, top, img.width * s, img.height * s)
  const left = x - (art.plate.width * s) / 2
  const top = y - 93 * k
  c.globalAlpha = 1 / far
  put(art.plate_shadow, left - 3 * s, top - 3 * s + 10 * far) // 그림자는 사방 3칸 여백
  c.globalAlpha = 1
  put(art.plate, left, top - up)
  const food = art[`top_${id}`] // 30×22칸 고명 그림
  put(food, left + FOOD_AT[0] * s, top + FOOD_AT[1] * s - up) // 접시 왼쪽 위에서 몇 칸 떨어져 놓는지
}
