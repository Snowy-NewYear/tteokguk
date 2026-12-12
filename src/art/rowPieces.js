// 가래떡 한 줄을 썬 조각들의 모양과 움직임 (길이는 도트 칸 수)
const GOOD = Array.from({ length: 7 }, () => ({ w: 7, h: 4, e: 1 })) // 고르게
const BAD = [[2, 3, 0], [13, 5, 5], [3, 3, 0], [7, 4, 1], [2, 3, 0], [14, 5, 6], [3, 3, 0]] // 얇고 두꺼운 것이 섞임
  .map(([w, h, e]) => ({ w, h, e }))

export const CUT = 96 // 칼이 내려오는 자리 = 도마 눈금
export const CHOP = 0.16 // 칼질 한 번에 걸리는 시간(초)
const SLIDE = 0.1 // 조각이 옆으로 밀려나는 시간(초)
const AWAY = 0.25 // 다 썬 조각이 화면 밖으로 나가는 시간(초)
export const DONE_AT = CHOP * 7 + 0.5 // 한 줄이 끝나는 때

// 왼쪽부터의 순서. w 너비, h 높이, e 두께
export const rowPieces = (good) => (good ? GOOD : BAD)

// 썰기 시작하고 t초가 지났을 때 보이는 조각들 [{w, h, e, x}]
export function piecesAt(good, t) {
  const list = rowPieces(good)
  const count = Math.min(list.length, Math.floor(t / CHOP))
  const push = Math.min(1, (t - count * CHOP) / SLIDE) // 막 썬 조각이 나머지를 미는 정도
  const away = Math.max(0, (t - (DONE_AT - AWAY)) / AWAY) ** 2 * 100
  const shown = []
  let x = CUT + 9 + away
  // 맨 나중에 썬 조각이 칼 바로 옆. 먼저 썬 조각일수록 오른쪽에 있다
  for (let i = list.length - count; i < list.length; i++) {
    const newest = i === list.length - count
    const size = list[i].w + 4
    if (newest) {
      shown.push({ ...list[i], x: x - (1 - push) * 6 })
      x += size - (1 - push) * size
    } else {
      shown.push({ ...list[i], x })
      x += size
    }
  }
  return shown
}
