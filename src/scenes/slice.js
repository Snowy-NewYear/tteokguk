// 4단계: 썰기. 가래떡의 파란 띠가 눈금에 닿을 때 한 번 누른다 (시안: docs/mockups/4-slice.png)
import { CHOP, CUT, DONE_AT, piecesAt } from '../art/rowPieces.js'
import { SLICE } from '../config.js'
import { doughColor } from '../rules/game.js'
import { cut, newSlice, nextRow, slide } from '../rules/slice.js'
import { COLOR, box, guideCard, panel, pixels, sign, text } from '../ui.js'

const DOT = 10
const CHOPS = 7
const TIP = 4.5 // 파란 띠에서 가래떡 앞끝까지의 길이(칸)
const WAIT = 0.3 // 안내를 닫고 나서 누름을 무시하는 시간(초)

export function makeSlice() {
  let ctx
  let guide = true
  let wait = 0
  let t = 0 // 이 줄을 썰기 시작하고 지난 시간
  return {
    enter(context) {
      ctx = context
      ctx.game.slice = newSlice()
      guide = true
      wait = WAIT
      t = 0
    },
    tap() {
      if (guide) guide = false
      else if (wait <= 0) ctx.game.slice = cut(ctx.game.slice)
    },
    update(dt) {
      const s = ctx.game.slice
      if (guide || s.done) return
      wait -= dt
      if (!s.cut) {
        ctx.game.slice = slide(s, dt)
        return
      }
      t += dt
      if (t < DONE_AT) return
      t = 0
      ctx.game.slice = nextRow(s)
      if (ctx.game.slice.done) ctx.go('taste')
    },
    draw(c) {
      const { art, game } = ctx
      const s = game.slice
      const color = doughColor(game.dough.liquid)
      // 칼이 도마에 닿은 순간부터 잠깐 내려가 있다
      const count = Math.min(CHOPS, Math.floor(t / CHOP))
      const knife = s.cut && count > 0 && t - count * CHOP < CHOP / 2 ? 'down' : 'up'
      const put = (img, x, y) => pixels(c, img, x * DOT, y * DOT, img.width * DOT, img.height * DOT)

      c.drawImage(art.bg_flowers, 0, 0)
      put(art[`slice_${knife}`], 0, 0)
      const tip = tipAt(s, t)
      put(art[`rope_${color}`], tip - 118, 55)
      if (!s.cut) {
        c.fillStyle = 'rgb(52,84,190)' // 파란 띠
        c.fillRect((tip - 5) * DOT, 56 * DOT, 2 * DOT, 8 * DOT)
      }
      if (s.cut) {
        for (const p of piecesAt(s.cut === 'good', t)) {
          const y = 58 - (p.e > 2 ? p.e : 0) + (p.e === 0 ? 1 : 0) // 두꺼운 조각도 바닥이 맞게
          put(art[`cut_${color}_${p.w}_${p.h}_${p.e}`], p.x - 1, y - 1)
        }
      }
      put(art[`slice_knife_${knife}`], 0, 0)

      sign(c, ['썰', '기'], 455) // 가래떡을 가리지 않게 짧게
      panel(c)
      text(c, '가래떡', 170, 862, 46, COLOR.signText)
      box(c, 40, 896, 260, 148, 14, COLOR.redDark)
      text(c, `${s.row + 1} / ${SLICE.rows}줄`, 170, 968, 72, COLOR.tile)
      box(c, 350, 896, 940, 148, 18, COLOR.redDark)
      box(c, 350, 888, 940, 146, 18, COLOR.tile)
      text(c, s.cut ? '가래떡을 썰고 있어요' : '파란 띠가 눈금에 닿을 때 한 번 눌러요!', 820, 960, 54, COLOR.brown)
      // 다 썬 줄만 아래 판에 놓는다
      dishes(c, art, color, s.cut && count < CHOPS ? s.results.slice(0, -1) : s.results)
      if (guide) {
        guideCard(c, 120, '딱 맞춰 한 번만 눌러요!', [
          '가래떡이 왼쪽에서 밀려와요.',
          '파란 띠가 도마 가운데 눈금에 닿을 때 누르면',
          `토끼가 고르게 썰어 줘요. 모두 ${SLICE.rows}줄!`,
        ])
      }
    },
  }
}

// 가래떡 앞끝의 자리. 일찍 눌렀으면 첫 칼질 전에 칼 밑까지 밀어 주고, 썰기 시작하면 칼 밑에 머문다
function tipAt(s, t) {
  const tip = s.front + TIP
  const under = CUT - 5
  if (!s.cut) return tip
  if (t >= CHOP) return under
  return tip < under ? tip + ((under - tip) * t) / CHOP : tip
}

function dishes(c, art, color, results) {
  text(c, '지금까지 썬 떡', 1610, 862, 46, COLOR.signText)
  for (let i = 0; i < SLICE.rows; i++) {
    const x = 1340 + i * 184
    box(c, x, 896, 172, 148, 14, COLOR.redDark)
    box(c, x + 8, 904, 156, 132, 10, 'rgb(140,62,50)')
    if (results[i]) pixels(c, art[`done_${color}_${results[i]}`], x + 8, 910, 156, 120)
  }
}
