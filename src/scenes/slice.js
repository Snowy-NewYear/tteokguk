// 4단계: 썰기. 가래떡의 파란 띠가 눈금에 닿을 때 한 번 누른다 (시안: docs/mockups/4-slice.png)
import { CHOP, chopsAt, doneAt, leadIn, piecesAt, ropeAt, rowPieces } from '../art/rowPieces.js'
import { SLICE } from '../config.js'
import { doughColor } from '../rules/game.js'
import { cut, newSlice, nextRow, slide } from '../rules/slice.js'
import { COLOR, box, floor, guideCard, panel, pixels, sign, text } from '../ui.js'

const DOT = 10
const TIP = 4.5 // 파란 띠에서 가래떡 앞끝까지의 길이(칸)
const WAIT = 0.3 // 안내를 닫고 나서 누름을 무시하는 시간(초)
const READ = 0.6 // 안내가 뜨고 나서 누름을 무시하는 시간(초). 떡방아를 연타하던 손이 바로 닫지 않게

export function makeSlice() {
  let ctx
  let guide = true
  let wait = 0
  let t = 0 // 이 줄을 썰기 시작하고 지난 시간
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
      const good = s.cut === 'good'
      const before = chopsAt(good, t)
      t += dt
      if (chopsAt(good, t) > before) ctx.play('chop')
      if (t < doneAt(good)) return // 가래떡을 끝까지 다 썰고 나서 다음 줄
      t = 0
      ctx.game.slice = nextRow(s)
      if (ctx.game.slice.done) ctx.go('taste')
    },
    draw(c) {
      const { art, game } = ctx
      const s = game.slice
      const color = doughColor(game.dough.liquid)
      // 칼이 도마에 닿은 순간부터 잠깐 내려가 있다
      const good = s.cut === 'good'
      const count = chopsAt(good, t)
      const knife = s.cut && count > 0 && t - count * CHOP < CHOP / 2 ? 'down' : 'up'
      const put = (img, x, y) => pixels(c, img, x * DOT, y * DOT, img.width * DOT, img.height * DOT)

      c.drawImage(art.bg_flowers, 0, 0)
      floor(c, art[`slice_${knife}`])
      put(art[`slice_${knife}`], 0, 0)
      const tip = s.front + TIP
      const rope = s.cut ? ropeAt(good, t, tip) : { tip, tail: -Infinity }
      if (rope) drawRope(c, art[`rope_${color}`], rope)
      if (!s.cut) {
        c.fillStyle = 'rgb(52,84,190)' // 파란 띠
        c.fillRect((tip - 5) * DOT, 56 * DOT, 2 * DOT, 8 * DOT)
      }
      if (s.cut) {
        for (const p of piecesAt(good, t)) {
          const y = 58 - (p.e > 2 ? p.e : 0) + (p.e === 0 ? 1 : 0) // 두꺼운 조각도 바닥이 맞게
          put(art[`cut_${color}_${p.w}_${p.h}_${p.e}`], p.x - 1, y - 1)
        }
      }
      put(art[`slice_knife_${knife}`], 0, 0)

      sign(c, ['썰', '기'], 455) // 가래떡을 가리지 않게 짧게
      panel(c, () => {
        text(c, '가래떡', 170, 862, 42, COLOR.signText, 'body')
        box(c, 40, 896, 260, 148, 14, COLOR.redDark)
        text(c, `${s.row + 1} / ${SLICE.rows}줄`, 170, 968, 64, COLOR.tile, 'body')
        box(c, 350, 896, 940, 148, 18, COLOR.redDark)
        box(c, 350, 888, 940, 146, 18, COLOR.tile)
        text(c, s.cut ? '가래떡을 썰고 있어요' : '파란 띠가 눈금에 닿을 때 한 번 눌러요!', 820, 960, 48, COLOR.brown, 'body')
        // 다 썬 줄만 아래 판에 놓는다
        dishes(c, art, color, s.cut && count < rowPieces(good).length ? s.results.slice(0, -1) : s.results)
      })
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

function dishes(c, art, color, results) {
  text(c, '지금까지 썬 떡', 1610, 862, 42, COLOR.signText, 'body')
  for (let i = 0; i < SLICE.rows; i++) {
    const x = 1340 + i * 184
    box(c, x, 896, 172, 148, 14, COLOR.redDark)
    box(c, x + 8, 904, 156, 132, 10, 'rgb(140,62,50)')
    if (results[i]) pixels(c, art[`done_${color}_${results[i]}`], x + 8, 910, 156, 120)
  }
}
