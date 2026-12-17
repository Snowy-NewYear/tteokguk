// 3단계: 떡방아. 화면을 빠르게 두드려 떡을 친다 (시안: docs/mockups/3-pound.png)
import { POUND } from '../config.js'
import { doughColor } from '../rules/game.js'
import { advance, hit, newPound } from '../rules/pound.js'
import { newPose, poseHit, poseTick } from '../rules/poundPose.js'
import { COLOR, box, floor, guideCard, panel, pixels, sign, text } from '../ui.js'

const REST = 0.8 // 시간이 끝난 뒤 다음 화면까지 쉬는 시간(초)
const BAR = { x: 360, y: 912, w: 1470, h: 118 } // 떡메 힘 게이지 (판 오른쪽 끝까지)

export function makePound() {
  let ctx
  let guide = true // 시작 전 안내가 떠 있는지
  let pose
  let rest
  return {
    enter(context) {
      ctx = context
      ctx.game.pound = newPound()
      guide = true
      pose = newPose()
      rest = REST
    },
    tap() {
      if (guide) {
        guide = false
        return
      }
      if (ctx.game.pound.done) return
      ctx.game.pound = hit(ctx.game.pound)
      pose = poseHit(pose, ctx.game.pound.hits)
      ctx.play('thump')
    },
    update(dt) {
      if (guide) return
      const was = pose.name
      pose = poseTick(pose, dt)
      if (pose.name === 'flip' && was !== 'flip') ctx.play('flip')
      if (!ctx.game.pound.done) {
        ctx.game.pound = advance(ctx.game.pound, dt)
        return
      }
      if (rest <= 0) return
      rest -= dt
      if (rest <= 0) ctx.go('slice') // 잘했는지는 시식 때 훈장님이 알려 준다
    },
    draw(c) {
      const { pound, dough } = ctx.game
      c.drawImage(ctx.art.bg_flowers, 0, 0)
      const art = ctx.art[`pound_${pose.name}_${doughColor(dough.liquid)}`]
      floor(c, art)
      pixels(c, art, 0, 0, 1920, 810)
      sign(c, ['떡', '방', '아'], 4)
      panel(c, () => {
        timer(c, pound.left)
        gauge(c, pound.gauge) // 목표선 위 시간은 보여 주지 않는다 (잘했는지는 시식 때 알게)
      })
      if (guide) {
        guideCard(c, 140, '화면을 빠르게 두드려요!', [
          '두드릴 때마다 떡메를 한 번 쳐요.',
          '힘을 목표선 위로 올려 쫄깃한 떡을 만들어요!', // 몇 초인지는 알려 주지 않는다 (사용자 결정 2026-12-15)
        ])
      }
    },
  }
}

function timer(c, left) {
  text(c, '남은 시간', 170, 862, 42, COLOR.signText, 'body')
  box(c, 40, 896, 260, 148, 14, COLOR.redDark)
  text(c, `${left.toFixed(1)}초`, 170, 968, 80, COLOR.tile, 'body')
}

function gauge(c, value) {
  const { x, y, w, h } = BAR
  const line = x + w * POUND.line
  text(c, '떡메 힘', 430, 862, 42, COLOR.signText, 'body')
  box(c, x - 10, y - 10, w + 20, h + 20, 26, COLOR.redDark)
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, 18)
  c.clip() // 게이지 속이 둥근 모서리 밖으로 나가지 않게
  c.fillStyle = COLOR.tile
  c.fillRect(x, y, w, h)
  c.fillStyle = 'rgb(255,232,186)' // 목표선 위쪽은 살짝 진하게
  c.fillRect(line, y, x + w - line, h)
  if (value > 0) box(c, x - 30, y, w * value + 30, h, 18, value >= POUND.line ? 'rgb(246,150,46)' : COLOR.yellow)
  c.restore()
  c.fillStyle = COLOR.brown
  c.fillRect(line - 5, y - 26, 10, h + 36)
  box(c, line - 84, y - 82, 168, 60, 12, COLOR.brown)
  text(c, '목표선', line, y - 52, 40, COLOR.tile, 'body')
}
