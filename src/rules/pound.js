// 떡방아 규칙 (화면과 무관): 치면 게이지가 오르고, 멈추면 서서히 내려간다
// 시간은 초 단위로 받아 식으로 계산하므로 화면이 느리든 빠르든 결과가 같다
import { POUND } from '../config.js'

// left 남은 시간, gauge 떡메 힘(0~1), acc 목표선 위에 있던 시간, hits 친 횟수
export const newPound = () => ({ left: POUND.time, gauge: 0, acc: 0, hits: 0, done: false })

// 누름 한 번 = 한 번 치기
export function hit(p) {
  if (p.done) return p
  return { ...p, gauge: Math.min(1, p.gauge + POUND.gain), hits: p.hits + 1 }
}

// dt초가 흐른 뒤의 상태
export function advance(p, dt) {
  if (p.done) return p
  const t = Math.min(dt, p.left) // 제한 시간을 넘는 부분은 세지 않는다
  // 게이지가 목표선까지 내려가는 데 걸리는 시간. 그동안만 누적된다
  const above = Math.max(0, (p.gauge - POUND.line) / POUND.decay)
  const left = p.left - t
  return {
    ...p,
    left,
    gauge: Math.max(0, p.gauge - POUND.decay * t),
    acc: p.acc + Math.min(t, above),
    done: left <= 0,
  }
}

export const poundOk = (p) => p.acc >= POUND.need
