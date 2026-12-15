import { expect, test } from 'vitest'
import { cut, newSlice, nextCut, slide, sliceOk } from './slice.js'

const cutAt = (front) => cut({ ...newSlice(), front }).cut
const many = (good, bad) => [...Array(good).fill('good'), ...Array(bad).fill('bad')]

test('눈금 구간 안이면 성공, 이르거나 늦으면 실패', () => {
  expect([91.9, 92, 96, 100, 100.1].map(cutAt)).toEqual(['bad', 'good', 'good', 'good', 'bad'])
})

test('누르지 않고 지나가면 실패', () => {
  const s = slide(newSlice(), 10)
  expect(s.cut).toBe('bad')
  expect(s.results).toEqual(['bad'])
})

test('가래떡은 1초에 32칸 움직이고, 화면 속도와 상관없다', () => {
  expect(slide(newSlice(), 1).front).toBeCloseTo(26, 6)
  let s = newSlice()
  for (let i = 0; i < 120; i++) s = slide(s, 1 / 120)
  expect(s.front).toBeCloseTo(26, 6)
})

test('토끼가 써는 동안 다시 눌러도 결과가 더 생기지 않는다', () => {
  const s = cut({ ...newSlice(), front: 50 })
  expect(s.results).toEqual(['bad'])
  expect(cut(s)).toEqual(s)
  expect(cut({ ...s, front: 96 }).results).toEqual(['bad'])
})

test('썬 뒤에는 가래떡이 더 움직이지 않는다', () => {
  const s = cut({ ...newSlice(), front: 96 })
  expect(slide(s, 1)).toEqual(s)
})

test('앞쪽 띠를 썰면 같은 줄의 두 번째 띠가 눈금 조금 앞에서 다시 밀려온다', () => {
  const s = nextCut(cut({ ...newSlice(), front: 96 }))
  expect(s).toMatchObject({ row: 0, part: 1, front: 86.5, cut: null })
  // 두 번째 띠도 눈금에 맞춰 눌러야 성공. 0.3초쯤 뒤가 딱 맞다
  expect(cut(slide(s, 0.3)).cut).toBe('good')
  expect(cut(s).cut).toBe('bad') // 앞쪽을 다 썬 순간 바로 누르면 이르다
})

test('10번 중 8번이면 성공', () => {
  expect(sliceOk({ results: many(8, 2) })).toBe(true)
  expect(sliceOk({ results: many(7, 3) })).toBe(false)
})

test('5줄 × 띠 두 개 = 10번 누르면 done, 그 뒤에는 변화 없다', () => {
  let s = newSlice()
  expect(nextCut(s)).toEqual(s) // 아직 안 썰었으면 다음으로 가지 않는다
  for (let row = 0; row < 5; row++) {
    for (const part of [0, 1]) {
      expect(s).toMatchObject({ row, part, front: part === 0 ? -6 : 86.5 })
      s = nextCut(cut(s))
    }
  }
  expect(s.done).toBe(true)
  expect(s.results).toHaveLength(10)
  expect(slide(cut(s), 10)).toEqual(s)
})
