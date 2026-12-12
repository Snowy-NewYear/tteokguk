// 썰기 규칙 (화면과 무관): 가래떡 앞부분이 눈금에 닿을 때 한 번 누른다
import { SLICE } from '../config.js'

// row 몇 번째 줄(0부터), front 가래떡 앞부분 자리, cut 이 줄의 결과(null이면 아직), results 줄마다의 결과
export const newSlice = () => ({ row: 0, front: SLICE.start, cut: null, results: [], done: false })

const judge = (s, result) => ({ ...s, cut: result, results: [...s.results, result] })

// 누르기. 이미 결과가 나온 줄은 다시 눌러도 그대로다
export function cut(s) {
  if (s.done || s.cut) return s
  return judge(s, Math.abs(s.front - SLICE.target) <= SLICE.half ? 'good' : 'bad')
}

// dt초 동안 가래떡이 밀려온다. 끝까지 누르지 않으면 실패
export function slide(s, dt) {
  if (s.done || s.cut) return s
  const front = Math.min(SLICE.missAt, s.front + SLICE.speed * dt)
  const moved = { ...s, front }
  return front >= SLICE.missAt ? judge(moved, 'bad') : moved
}

// 다 썬 다음 줄로. 마지막 줄이었으면 끝
export function nextRow(s) {
  if (s.done || !s.cut) return s
  if (s.row + 1 >= SLICE.rows) return { ...s, done: true }
  return { ...s, row: s.row + 1, front: SLICE.start, cut: null }
}

export const sliceOk = (s) => s.results.filter((r) => r === 'good').length >= SLICE.need
