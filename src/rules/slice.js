// 썰기 규칙 (화면과 무관): 가래떡 한 줄에 빨간 띠가 두 개. 띠가 눈금에 닿을 때마다 한 번씩 누른다
import { SLICE } from '../config.js'

// 줄마다의 속도 (1초에 움직이는 칸 수): 첫 줄은 보통, 나머지는 보통·약간 빠름·빠름을 섞은 순서
// random: 0~1 숫자를 주는 함수 (테스트에서는 정해진 숫자)
export function rowSpeeds(random = Math.random) {
  const rest = [...SLICE.laterRows]
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[rest[i], rest[j]] = [rest[j], rest[i]]
  }
  return ['normal', ...rest].slice(0, SLICE.rows).map((k) => SLICE.speeds[k])
}

// row 몇 번째 줄(0부터), part 이 줄의 몇 번째 띠(0 앞쪽, 1 뒤쪽), front 지금 띠의 자리,
// cut 이 띠의 결과(null이면 아직), results 누를 때마다의 결과 (한 줄에 두 개씩), speeds 줄마다의 속도
export const newSlice = (random = Math.random) => ({ row: 0, part: 0, front: SLICE.start, cut: null, results: [], done: false, speeds: rowSpeeds(random) })

const judge = (s, result) => ({ ...s, cut: result, results: [...s.results, result] })

// 누르기. 이미 결과가 나온 띠(토끼가 써는 중)는 다시 눌러도 그대로다
export function cut(s) {
  if (s.done || s.cut) return s
  return judge(s, Math.abs(s.front - SLICE.target) <= SLICE.half ? 'good' : 'bad')
}

// dt초 동안 가래떡이 밀려온다. 끝까지 누르지 않으면 실패
export function slide(s, dt) {
  if (s.done || s.cut) return s
  const speed = s.speeds?.[s.row] ?? SLICE.speed // 이 줄의 속도
  const front = Math.min(SLICE.missAt, s.front + speed * dt)
  const moved = { ...s, front }
  return front >= SLICE.missAt ? judge(moved, 'bad') : moved
}

// 다 썬 다음 띠로. 앞쪽을 썰었으면 같은 줄의 뒤쪽 띠, 뒤쪽까지 썰었으면 다음 줄. 마지막 줄이었으면 끝
export function nextCut(s) {
  if (s.done || !s.cut) return s
  if (s.part === 0) return { ...s, part: 1, front: SLICE.again, cut: null }
  if (s.row + 1 >= SLICE.rows) return { ...s, done: true }
  return { ...s, row: s.row + 1, part: 0, front: SLICE.start, cut: null }
}

export const sliceOk = (s) => s.results.filter((r) => r === 'good').length >= SLICE.need
