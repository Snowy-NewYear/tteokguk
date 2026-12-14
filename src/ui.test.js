import { afterEach, expect, it } from 'vitest'
import { plate, setButtonScale, shrunk } from './ui.js'

// 크기 바꾸기만 흉내 내는 붓: 그린 자리가 실제로 어디에 놓이는지 계산한다
function brush() {
  let m = { k: 1, x: 0, y: 0 }
  const saved = []
  return {
    save: () => saved.push({ ...m }),
    restore: () => (m = saved.pop()),
    translate: (x, y) => (m = { ...m, x: m.x + x * m.k, y: m.y + y * m.k }),
    scale: (k) => (m = { ...m, k: m.k * k }),
    at: (x, y) => [m.x + x * m.k, m.y + y * m.k],
  }
}
const rect = { x: 100, y: 200, w: 400, h: 100 }
const corners = (c) => [...c.at(100, 200), ...c.at(500, 300)].map(Math.round)

afterEach(() => setButtonScale(1))

it('줄이면 버튼이 가운데로 모인다', () => {
  const c = brush()
  let got
  setButtonScale(0.8)
  shrunk(c, rect, () => (got = corners(c)))
  expect(got).toEqual([140, 210, 460, 290])
  expect(corners(c)).toEqual([100, 200, 500, 300]) // 다음 그림에는 영향이 없다
})

it('구석 버튼은 정한 구석에 붙여서 줄인다', () => {
  const c = brush()
  let got
  setButtonScale(0.8)
  shrunk(c, rect, () => (got = corners(c)), 1, 0) // 오른쪽 위
  expect(got).toEqual([180, 200, 500, 280])
})

it('PC에서는 원래 크기로 그린다', () => {
  const c = brush()
  let got
  shrunk(c, rect, () => (got = corners(c)))
  expect(got).toEqual([100, 200, 500, 300])
})

// 칠한 네모를 실제 화면의 점 자리로 적어 두는 붓
function plateBrush(k, x, y) {
  const rects = []
  return {
    rects,
    save() {},
    restore() {},
    setTransform() {},
    getTransform: () => ({ a: k, d: k, e: x, f: y }),
    fillRect: (...r) => rects.push(r),
  }
}

it('판은 화면의 점에 딱 맞춰 칠한다 (가장자리가 번지지 않게)', () => {
  const c = plateBrush(0.3611, 12.7, 3.3)
  plate(c, { x: 101, y: 203, w: 363, h: 104 }, 'rgb(255,200,86)')
  expect(c.rects.length).toBeGreaterThan(5)
  expect(c.rects.flat().every(Number.isInteger)).toBe(true)
})

it('판은 정한 자리 안에 그리고, 그림자만 아래로 조금 나온다', () => {
  const c = plateBrush(1, 0, 0)
  plate(c, { x: 100, y: 200, w: 400, h: 100 }, 'rgb(255,200,86)')
  expect(Math.min(...c.rects.map((r) => r[0]))).toBe(100)
  expect(Math.max(...c.rects.map((r) => r[0] + r[2]))).toBe(500)
  expect(Math.min(...c.rects.map((r) => r[1]))).toBe(200)
  expect(Math.max(...c.rects.map((r) => r[1] + r[3]))).toBeLessThanOrEqual(312)
})
