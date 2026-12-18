import { expect, test } from 'vitest'
import { cut, newSlice, nextCut, rowSpeeds, slide, sliceOk } from './slice.js'
import { SLICE } from '../config.js'

// 속도를 보통으로 고정한 새 썰기 (속도 섞기는 아래에서 따로 검사)
const plain = () => ({ ...newSlice(), speeds: Array(SLICE.rows).fill(SLICE.speed) })
const cutAt = (front) => cut({ ...plain(), front }).cut
const many = (good, bad) => [...Array(good).fill('good'), ...Array(bad).fill('bad')]

test('눈금 구간 안이면 성공, 이르거나 늦으면 실패', () => {
  expect([91.9, 92, 96, 100, 100.1].map(cutAt)).toEqual(['bad', 'good', 'good', 'good', 'bad'])
})

test('누르지 않고 지나가면 실패', () => {
  const s = slide(plain(), 10)
  expect(s.cut).toBe('bad')
  expect(s.results).toEqual(['bad'])
})

test('가래떡은 1초에 32칸 움직이고, 화면 속도와 상관없다', () => {
  expect(slide(plain(), 1).front).toBeCloseTo(26, 6)
  let s = plain()
  for (let i = 0; i < 120; i++) s = slide(s, 1 / 120)
  expect(s.front).toBeCloseTo(26, 6)
})

test('토끼가 써는 동안 다시 눌러도 결과가 더 생기지 않는다', () => {
  const s = cut({ ...plain(), front: 50 })
  expect(s.results).toEqual(['bad'])
  expect(cut(s)).toEqual(s)
  expect(cut({ ...s, front: 96 }).results).toEqual(['bad'])
})

test('썬 뒤에는 가래떡이 더 움직이지 않는다', () => {
  const s = cut({ ...plain(), front: 96 })
  expect(slide(s, 1)).toEqual(s)
})

test('앞쪽 띠를 썰면 같은 줄의 두 번째 띠가 눈금 조금 앞에서 다시 밀려온다', () => {
  const s = nextCut(cut({ ...plain(), front: 96 }))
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
  let s = plain()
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

test('줄마다 속도가 다르다: 첫 줄은 보통, 나머지 네 줄은 보통 1·약간 빠름 2·빠름 1을 섞은 순서', () => {
  const { normal, quick, fast } = SLICE.speeds
  for (const r of [0, 0.3, 0.6, 0.99]) {
    const sp = rowSpeeds(() => r)
    expect(sp).toHaveLength(5)
    expect(sp[0]).toBe(normal)
    expect([...sp.slice(1)].sort((a, b) => a - b)).toEqual([normal, quick, quick, fast])
  }
  expect(normal < quick && quick < fast).toBe(true)
})

test('가래떡은 그 줄의 속도로 움직인다', () => {
  const s = { ...newSlice(), speeds: [32, 48, 40, 32, 40] }
  expect(slide(s, 1).front).toBeCloseTo(SLICE.start + 32, 6)
  expect(slide({ ...s, row: 1 }, 1).front).toBeCloseTo(SLICE.start + 48, 6)
})
