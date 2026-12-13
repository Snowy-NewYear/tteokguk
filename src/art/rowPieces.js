// 가래떡 한 줄을 끝까지 썰 때 조각들의 모양과 움직임 (길이는 도트 칸 수)
const shape = ([w, h, e]) => ({ w, h, e }) // 너비, 높이, 두께
const THIN = [2, 3, 0]
const SMALL = [3, 3, 0]
const NORMAL = [7, 4, 1]
const BIG = [13, 5, 5]
const HUGE = [14, 5, 6]
// 썰리는 순서. 너비를 모두 더하면 성공과 실패 모두 119칸 = 가래떡 한 줄의 길이
const GOOD = Array.from({ length: 17 }, () => shape(NORMAL)) // 고르게
const BAD = [
  SMALL, HUGE, THIN, NORMAL, SMALL, BIG, THIN,
  SMALL, HUGE, THIN, NORMAL, SMALL, BIG, THIN,
  SMALL, BIG, THIN, NORMAL, SMALL, SMALL,
].map(shape) // 얇고 두꺼운 것이 섞임
const LENGTH = 119

const CUT = 96 // 칼이 내려오는 자리 = 도마 눈금
const UNDER = CUT - 5 // 썬 다음 가래떡 앞끝이 놓이는 자리
export const CHOP = 0.12 // 칼질 한 번에 걸리는 시간(초)
const SLIDE = 0.1 // 조각이 옆으로 밀려나는 시간(초)
const HOLD = 0.35 // 다 썬 조각을 보여 주는 시간(초)
const AWAY = 0.3 // 조각이 화면 밖으로 나가는 시간(초)

export const rowPieces = (good) => (good ? GOOD : BAD)

// 칼이 닿은 횟수
export const chopsAt = (good, t) => Math.max(0, Math.min(rowPieces(good).length, Math.floor(t / CHOP)))

// 일찍 눌렀을 때, 썰기 전에 가래떡이 칼 밑까지 밀려오는 시간(초). 1초에 240칸
export const leadIn = (from) => Math.max(0, UNDER - from) / 240

// 한 줄이 완전히 끝나는 때(초)
export const doneAt = (good) => CHOP * rowPieces(good).length + HOLD + AWAY

// 썰기 시작하고 t초 뒤의 가래떡 {앞끝 tip, 뒤끝 tail}. 다 썰었으면 null
// from = 눌렀을 때 앞끝의 자리. t가 0보다 작으면 아직 칼 밑까지 밀려오는 중
export function ropeAt(good, t, from) {
  const list = rowPieces(good)
  const count = chopsAt(good, t)
  if (count === list.length) return null
  // 칼질 사이에 다음에 썰 만큼 앞으로 밀려 나온다
  const next = UNDER + list[count].w
  const step = t / CHOP - count
  if (count === 0) {
    const tip = from < next ? from + (next - from) * ((t + leadIn(from)) / (CHOP + leadIn(from))) : from // 늦게 눌렀으면 이미 칼을 지나 있다
    return { tip, tail: tip - LENGTH }
  }
  const gone = list.slice(0, count).reduce((sum, p) => sum + p.w, 0)
  const tip = UNDER + list[count].w * step
  return { tip, tail: tip - (LENGTH - gone) }
}

// 그때 보이는 조각들 [{w, h, e, x}]. 먼저 썬 것부터
export function piecesAt(good, t) {
  const list = rowPieces(good)
  const count = chopsAt(good, t)
  const push = Math.min(1, (t - count * CHOP) / SLIDE) // 막 썬 조각이 나머지를 미는 정도
  const away = Math.max(0, (t - (doneAt(good) - AWAY)) / AWAY) ** 2 * 100
  const shown = []
  let x = CUT + 9 + away
  // 맨 나중에 썬 조각이 칼 바로 옆. 먼저 썬 조각일수록 오른쪽에 있다
  for (let i = count - 1; i >= 0; i--) {
    const newest = i === count - 1
    shown.unshift({ ...list[i], x: newest ? x - (1 - push) * 6 : x })
    x += (list[i].w + 4) * (newest ? push : 1)
  }
  return shown
}
