// 3단계: 떡방아. 화면을 빠르게 두드려 떡을 친다 (시안: docs/mockups/3-pound.png)
import { POUND } from '../config.js'
import { doughColor } from '../rules/game.js'
import { advance, hit, newPound } from '../rules/pound.js'
import { newPose, poseHit, poseTick } from '../rules/poundPose.js'
import { COLOR, box, floor, guideCard, panel, panelTop, pixels, sign, text } from '../ui.js'

const REST = 0.8 // 시간이 끝난 뒤 다음 화면까지 쉬는 시간(초)
// 떡메 힘 게이지. 남은 시간 칸을 없애서 판 왼쪽 끝부터 오른쪽 끝까지 쓴다 (사용자 결정 2026-12-17)
// 아래 판은 게이지 한 줄만 들어갈 만큼 낮게 (사용자 결정 2026-12-17 "판이 너무 커")
// 게이지는 원목 테두리 아래 빈 곳(960~1080)의 위아래 가운데, 좌우도 화면 가운데(960)
const PANEL = 150
const BAR = { x: 185, y: 985, w: 1550, h: 70 }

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
      floor(c, art, PANEL)
      pixels(c, art, 0, 0, 1920, 810)
      sign(c, ['떡', '방', '아'], 4)
      // 남은 시간과 목표선 위 시간은 보여 주지 않는다 (잘했는지는 시식 때 알게. 사용자 결정 2026-12-15, 12-17)
      panel(c, () => gauge(c, pound.gauge), PANEL)
      if (guide) {
        guideCard(c, 140, '화면을 빠르게 두드려요!', [
          '두드릴 때마다 떡메를 한 번 쳐요.',
          '힘을 목표선 위로 올려 쫄깃한 떡을 만들어요!', // 몇 초인지는 알려 주지 않는다 (사용자 결정 2026-12-15)
        ], panelTop(PANEL))
      }
    },
  }
}

function gauge(c, value) {
  const { x, y, w, h } = BAR
  const line = x + w * POUND.line
  text(c, '떡메 힘', x - 100, y + h / 2, 40, COLOR.signText, 'body') // 게이지 왼쪽
  box(c, x - 8, y - 8, w + 16, h + 16, 20, COLOR.redDark)
  c.save()
  c.beginPath()
  c.roundRect(x, y, w, h, 14)
  c.clip() // 게이지 속이 둥근 모서리 밖으로 나가지 않게
  c.fillStyle = COLOR.tile
  c.fillRect(x, y, w, h)
  c.fillStyle = 'rgb(255,232,186)' // 목표선 위쪽은 살짝 진하게
  c.fillRect(line, y, x + w - line, h)
  if (value > 0) box(c, x - 30, y, w * value + 30, h, 14, value >= POUND.line ? 'rgb(246,150,46)' : COLOR.yellow)
  c.restore()
  c.fillStyle = COLOR.brown
  c.fillRect(line - 5, y - 8, 10, h + 16)
  // 목표선 위의 작은 삼각 표시 (이름표가 들어갈 높이가 없어서)
  c.beginPath()
  c.moveTo(line - 13, y - 22)
  c.lineTo(line + 13, y - 22)
  c.lineTo(line, y - 6)
  c.fill()
}
