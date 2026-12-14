import { afterEach, expect, it } from 'vitest'
import { setButtonScale, shrunk } from './ui.js'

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
