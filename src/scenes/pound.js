// 3단계: 떡방아. 화면을 빠르게 두드려 떡을 친다 (시안: docs/mockups/3-pound.png)
import { POUND } from '../config.js'
import { doughColor } from '../rules/game.js'
import { advance, hit, newPound } from '../rules/pound.js'
import { newPose, poseHit, poseTick } from '../rules/poundPose.js'
import { COLOR, dotFill, floor, frame, guideCard, panel, pixels, sign, text } from '../ui.js'

const REST = 0.8 // 시간이 끝난 뒤 다음 화면까지 쉬는 시간(초)
// 떡메 힘 게이지. 남은 시간 칸을 없애서 판 왼쪽 끝부터 오른쪽 끝까지 쓴다 (사용자 결정 2026-12-17)
// 아래 판은 다른 화면과 같은 높이 (사용자 결정 2026-12-17: 낮춘 판을 되돌림)
// 게이지 막대(가운데 y+45)를 원목 테두리 아래 빈 곳(818~1080, 가운데 949)의 위아래 가운데에,
// 좌우는 화면 가운데(960)에 놓는다. "목표선" 이름표는 그 위에 붙는다 (사용자 결정 2026-12-17)
const BAR = { x: 90, y: 904, w: 1740, h: 90 }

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
      // 남은 시간과 목표선 위 시간은 보여 주지 않는다 (잘했는지는 시식 때 알게. 사용자 결정 2026-12-15, 12-17)
      panel(c, () => gauge(c, pound.gauge))
      if (guide) {
        guideCard(c, 140, '화면을 빠르게 두드려요!', [
          '두드릴 때마다 떡메를 한 번 쳐요.',
          '힘을 목표선 위로 올려 쫄깃한 떡을 만들어요!', // 몇 초인지는 알려 주지 않는다 (사용자 결정 2026-12-15)
        ])
      }
    },
  }
}

// 떡메 힘 게이지: 짙은 갈색 도트 틀 속에 힘만큼 노랗게 (목표선을 넘으면 주황)
// 아트 디렉터 피드백 2026-12-17: 웹사이트 진행 막대 같지 않게 도트 틀로
function gauge(c, value) {
  const { x, y, w, h } = BAR
  const line = x + w * POUND.line
  const u = 6 // 도트 하나
  frame(c, { x: x - u * 2, y: y - u * 2, w: w + u * 4, h: h + u * 4 }, COLOR.tile)
  c.save()
  // 틀 속 모서리 한 도트를 깎은 모양으로 오려 낸다 (네모 두 개를 합친 모양)
  c.beginPath()
  c.rect(x, y + u, w, h - u * 2)
  c.rect(x + u, y, w - u * 2, h)
  c.clip()
  c.fillStyle = 'rgb(255,232,186)' // 목표선 위쪽은 살짝 진하게
  c.fillRect(line, y, x + w - line, h)
  if (value > 0) {
    c.fillStyle = value >= POUND.line ? 'rgb(246,150,46)' : COLOR.yellow
    c.fillRect(x, y, w * value, h)
    c.fillStyle = 'rgba(255,255,255,0.45)' // 윗면의 빛 한 줄
    c.fillRect(x, y, w * value, u)
    c.fillStyle = 'rgba(150,84,40,0.25)' // 아랫면의 그늘 한 줄
    c.fillRect(x, y + h - u, w * value, u)
  }
  c.restore()
  c.fillStyle = COLOR.brown
  c.fillRect(line - u, y - 26, u * 2, h + 36)
  dotFill(c, { x: line - 84, y: y - 82, w: 168, h: 60 }, COLOR.brown)
  text(c, '목표선', line, y - 52, 40, COLOR.tile, 'body')
}
