import { expect, test } from 'vitest'
import { cut, newSlice, nextRow, slide, sliceOk } from './slice.js'

const cutAt = (front) => cut({ ...newSlice(), front }).cut

test('눈금 구간 안이면 성공, 이르거나 늦으면 실패', () => {
  expect([91.9, 92, 96, 100, 100.1].map(cutAt)).toEqual(['bad', 'good', 'good', 'good', 'bad'])
})

test('누르지 않고 지나가면 실패', () => {
  const s = slide(newSlice(), 10)
  expect(s.cut).toBe('bad')
  expect(s.results).toEqual(['bad'])
})

test('가래떡은 1초에 32칸 움직이고, 화면 속도와 상관없다', () => {
  expect(slide(newSlice(), 1).front).toBeCloseTo(52, 6)
  let s = newSlice()
  for (let i = 0; i < 120; i++) s = slide(s, 1 / 120)
  expect(s.front).toBeCloseTo(52, 6)
})

test('한 줄에 두 번 눌러도 처음 결과 그대로', () => {
  const s = cut({ ...newSlice(), front: 50 })
  expect(s.results).toEqual(['bad'])
  expect(cut(s)).toEqual(s)
  expect(cut({ ...s, front: 96 }).results).toEqual(['bad'])
})

test('썬 뒤에는 가래떡이 더 움직이지 않는다', () => {
  const s = cut({ ...newSlice(), front: 96 })
  expect(slide(s, 1)).toEqual(s)
})

test('3줄 중 2줄이면 성공', () => {
  expect(sliceOk({ results: ['good', 'bad', 'good'] })).toBe(true)
  expect(sliceOk({ results: ['good', 'bad', 'bad'] })).toBe(false)
})

test('세 줄이 끝나면 done, 그 뒤에는 변화 없다', () => {
  let s = newSlice()
  expect(nextRow(s)).toEqual(s) // 아직 안 썰었으면 다음 줄로 가지 않는다
  for (let i = 0; i < 3; i++) {
    expect(s.row).toBe(i)
    expect(s.front).toBe(20)
    s = nextRow(cut(s))
  }
  expect(s.done).toBe(true)
  expect(s.results).toHaveLength(3)
  expect(slide(cut(s), 10)).toEqual(s)
})
