// 4단계: 썰기. 가래떡 한 줄의 파란 띠 두 개가 눈금에 닿을 때마다 한 번씩 누른다
// (시안: docs/mockups/4-slice.png, 띠 두 개는 docs/mockups/9-slice-twice.png)
import { CHOP, chopsAt, doneAt, leadIn, partLength, partPieces, piecesAt, ropeAt } from '../art/rowPieces.js'
import { SLICE } from '../config.js'
import { doughColor } from '../rules/game.js'
import { cut, newSlice, nextCut, slide } from '../rules/slice.js'
import { COLOR, box, floor, guideCard, panel, pixels, sign, text } from '../ui.js'

const DOT = 10
const TIP = 4.5 // 파란 띠에서 가래떡 앞끝까지의 길이(칸)
const WAIT = 0.3 // 안내를 닫고 나서 누름을 무시하는 시간(초)
const READ = 0.6 // 안내가 뜨고 나서 누름을 무시하는 시간(초). 떡방아를 연타하던 손이 바로 닫지 않게

export function makeSlice() {
  let ctx
  let guide = true
  let wait = 0
  let t = 0 // 이 띠의 부분을 썰기 시작하고 지난 시간
  // 결과가 막 정해졌으면 썰기 시작. 일찍 눌렀을수록 가래떡이 밀려올 시간을 더 준다
  const judged = (next) => {
    if (next.cut && !ctx.game.slice.cut) t = -leadIn(next.front + TIP)
    ctx.game.slice = next
  }
  return {
    enter(context) {
      ctx = context
      ctx.game.slice = newSlice()
      guide = true
      wait = READ
      t = 0
    },
    tap() {
      if (wait > 0) return
      if (guide) {
        guide = false
        wait = WAIT
      } else judged(cut(ctx.game.slice))
    },
    update(dt) {
      const s = ctx.game.slice
      wait -= dt
      if (guide || s.done) return
      if (!s.cut) {
        judged(slide(s, dt))
        return
      }
      const list = partPieces(s.part, s.cut === 'good')
      const before = chopsAt(list, t)
      t += dt
      if (chopsAt(list, t) > before) ctx.play('chop')
      // 앞쪽을 다 썰면 곧바로 두 번째 띠가 밀려오고, 뒤쪽까지 다 썰면 조각을 치우고 다음 줄
      if (t < doneAt(list, s.part === 1)) return
      t = 0
      ctx.game.slice = nextCut(s)
      if (ctx.game.slice.done) ctx.go('taste')
    },
    draw(c) {
      const { art, game } = ctx
      const s = game.slice
      const color = doughColor(game.dough.liquid)
      // 칼이 도마에 닿은 순간부터 잠깐 내려가 있다
      const list = partPieces(s.part, s.cut === 'good')
      const count = chopsAt(list, t)
      const knife = s.cut && count > 0 && t - count * CHOP < CHOP / 2 ? 'down' : 'up'
      const put = (img, x, y) => pixels(c, img, x * DOT, y * DOT, img.width * DOT, img.height * DOT)

      c.drawImage(art.bg_flowers, 0, 0)
      floor(c, art[`slice_${knife}`])
      put(art[`slice_${knife}`], 0, 0)
      const tip = s.front + TIP
      const length = partLength(s.part)
      const rope = s.cut ? ropeAt(list, t, tip, length) : { tip, tail: tip - length }
      if (rope) drawRope(c, art[`rope_${color}`], rope)
      const band = (x) => {
        c.fillStyle = 'rgb(52,84,190)' // 파란 띠
        c.fillRect(x * DOT, 56 * DOT, 2 * DOT, 8 * DOT)
      }
      if (!s.cut) band(tip - 5) // 지금 맞출 띠 (가래떡 앞끝 근처)
      if (s.part === 0 && rope) band(rope.tail + partLength(1) - 5) // 두 번째 띠 (뒤쪽이 시작되는 곳)
      // 이 줄에서 먼저 썬 앞쪽 조각들은 뒤쪽을 써는 동안에도 칼 옆에 놓여 있다
      const first = s.part === 1 ? partPieces(0, s.results[s.row * 2] === 'good') : []
      for (const p of piecesAt(first, list, s.cut ? t : -1, s.part === 1)) {
        const y = 58 - (p.e > 2 ? p.e : 0) + (p.e === 0 ? 1 : 0) // 두꺼운 조각도 바닥이 맞게
        put(art[`cut_${color}_${p.w}_${p.h}_${p.e}`], p.x - 1, y - 1)
      }
      put(art[`slice_knife_${knife}`], 0, 0)

      sign(c, ['썰', '기'], 455) // 가래떡을 가리지 않게 짧게
      panel(c, () => {
        text(c, '가래떡', 170, 862, 42, COLOR.signText, 'body')
        box(c, 40, 896, 260, 148, 14, COLOR.redDark)
        text(c, `${s.row + 1} / ${SLICE.rows}줄`, 170, 968, 64, COLOR.tile, 'body')
        // 몇 줄째인지만 보여 준다. 안내 문구와 지금까지 썬 떡은 없다 (잘했는지는 시식 때 알게)
      })
      if (guide) {
        guideCard(c, 120, '파란 띠마다 딱 맞춰 눌러요!', [
          '가래떡 한 줄에 파란 띠가 두 개 있어요.',
          '첫 번째 띠에 맞춰 누르면 토끼가 썰기 시작하고,',
          `써는 동안 두 번째 띠가 오면 또 눌러요. 모두 ${SLICE.rows}줄!`,
        ])
      }
    },
  }
}

// 가래떡 한 줄. 그림은 오른쪽 끝만 둥글어서, 뒤끝이 보이면 앞끝을 뒤집어 붙인다
const ROPE = { w: 120, h: 10, tip: 118, cap: 7 }
function drawRope(c, img, { tip, tail }) {
  const left = Math.max(tail, -2)
  const mid = Math.min(left + ROPE.cap, tip) // 뒤끝 조각과 몸통이 만나는 자리
  const body = Math.min(tip - mid + 2, ROPE.w)
  c.imageSmoothingEnabled = false
  c.drawImage(img, ROPE.w - body, 0, body, ROPE.h, (tip + 2 - body) * DOT, 55 * DOT, body * DOT, ROPE.h * DOT)
  if (tail > -10) {
    c.save()
    c.translate((tail + ROPE.cap) * DOT, 55 * DOT)
    c.scale(-1, 1)
    c.drawImage(img, ROPE.w - 9, 0, 9, ROPE.h, 0, 0, 9 * DOT, ROPE.h * DOT)
    c.restore()
  }
  c.imageSmoothingEnabled = true
}
