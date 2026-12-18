// 가래떡 한 줄을 두 번에 나눠 썰 때 조각들의 모양과 움직임 (길이는 도트 칸 수)
// 한 줄 = 앞쪽(part 0) + 뒤쪽(part 1). 빨간 띠 하나마다 한 부분을 썬다
const shape = ([w, h, e]) => ({ w, h, e }) // 너비, 높이, 두께
const THIN = [2, 3, 0]
const SMALL = [3, 3, 0]
const NORMAL = [7, 4, 1]
const BIG = [13, 5, 5]
const HUGE = [14, 5, 6]
const LENGTH = 119 // 가래떡 한 줄의 길이
// 부분마다 썰리는 순서. 성공(고르게)과 실패(얇고 두꺼운 것이 섞임)의 너비 합이 같다
const PARTS = [
  {
    // 앞쪽 56칸
    good: Array.from({ length: 8 }, () => shape(NORMAL)),
    bad: [SMALL, HUGE, THIN, NORMAL, SMALL, BIG, THIN, SMALL, NORMAL, THIN].map(shape),
  },
  {
    // 뒤쪽 63칸
    good: Array.from({ length: 9 }, () => shape(NORMAL)),
    bad: [SMALL, HUGE, THIN, NORMAL, SMALL, BIG, THIN, SMALL, BIG, SMALL].map(shape),
  },
]

const CUT = 96 // 칼이 내려오는 자리 = 도마 눈금
const UNDER = CUT - 5 // 썬 다음 가래떡 앞끝이 놓이는 자리
export const CHOP = 0.12 // 칼질 한 번에 걸리는 시간(초)
const SLIDE = 0.1 // 조각이 옆으로 밀려나는 시간(초)
const HOLD = 0.35 // 다 썬 조각을 보여 주는 시간(초)
const AWAY = 0.3 // 조각이 화면 밖으로 나가는 시간(초)

const total = (list) => list.reduce((sum, p) => sum + p.w, 0)

// 이 부분(0 앞쪽, 1 뒤쪽)을 잘 썰었을 때와 못 썰었을 때의 조각들
export const partPieces = (part, good) => PARTS[part][good ? 'good' : 'bad']

// 이 부분을 썰기 시작할 때 남아 있는 가래떡 길이
export const partLength = (part) => (part === 0 ? LENGTH : total(PARTS[1].good))

// 칼이 닿은 횟수
export const chopsAt = (list, t) => Math.max(0, Math.min(list.length, Math.floor(t / CHOP)))

// 일찍 눌렀을 때, 썰기 전에 가래떡이 칼 밑까지 밀려오는 시간(초). 1초에 240칸
export const leadIn = (from) => Math.max(0, UNDER - from) / 240

// 이 부분이 끝나는 때(초). 줄의 마지막 부분이면 조각을 잠깐 보여 주고 화면 밖으로 보낸다
export const doneAt = (list, last) => CHOP * list.length + (last ? HOLD + AWAY : 0)

// 썰기 시작하고 t초 뒤의 가래떡 {앞끝 tip, 뒤끝 tail}. 다 썰었으면 null
// from = 눌렀을 때 앞끝의 자리, length = 썰기 시작할 때 가래떡 길이
// t가 0보다 작으면 아직 칼 밑까지 밀려오는 중
export function ropeAt(list, t, from, length) {
  const count = chopsAt(list, t)
  const gone = list.slice(0, count).reduce((sum, p) => sum + p.w, 0)
  if (count === list.length) {
    // 앞쪽만 다 썰었으면 뒤쪽이 칼 밑에 남는다
    const left = length - gone
    return left > 0 ? { tip: UNDER, tail: UNDER - left } : null
  }
  // 칼질 사이에 다음에 썰 만큼 앞으로 밀려 나온다
  const next = UNDER + list[count].w
  const step = t / CHOP - count
  if (count === 0) {
    const tip = from < next ? from + (next - from) * ((t + leadIn(from)) / (CHOP + leadIn(from))) : from // 늦게 눌렀으면 이미 칼을 지나 있다
    return { tip, tail: tip - length }
  }
  const tip = UNDER + list[count].w * step
  return { tip, tail: tip - (length - gone) }
}

// 그때 보이는 조각들 [{w, h, e, x}]. 먼저 썬 것부터
// before = 이 줄에서 앞서 썬 조각들, list = 지금 써는 부분, last = 줄의 마지막 부분인지
export function piecesAt(before, list, t, last) {
  const count = chopsAt(list, t)
  const all = [...before, ...list.slice(0, count)]
  const push = count > 0 ? Math.min(1, (t - count * CHOP) / SLIDE) : 1 // 막 썬 조각이 나머지를 미는 정도
  const away = last ? Math.max(0, (t - (doneAt(list, true) - AWAY)) / AWAY) ** 2 * 100 : 0
  const shown = []
  let x = CUT + 9 + away
  // 맨 나중에 썬 조각이 칼 바로 옆. 먼저 썬 조각일수록 오른쪽에 있다
  for (let i = all.length - 1; i >= 0; i--) {
    const newest = count > 0 && i === all.length - 1
    shown.unshift({ ...all[i], x: newest ? x - (1 - push) * 6 : x })
    x += (all[i].w + 4) * (newest ? push : 1)
  }
  return shown
}
