import { expect, test } from 'vitest'
import { drawFire, drawSteam } from './hearth.js'

// 칠한 네모를 모두 적어 둔다
const drawn = (f, time) => {
  const list = []
  f({ fillRect: (...r) => list.push(r) }, time)
  return list
}

test('불은 늘 아궁이 안에서만 일렁인다', () => {
  for (let t = 0; t < 10; t += 0.07) {
    for (const [x, y, w, h] of drawn(drawFire, t)) {
      expect(w > 0 && h > 0).toBe(true)
      expect(x >= 860 && x + w <= 1060 && y >= 720 && y + h <= 880, `${t}초 ${[x, y, w, h]}`).toBe(true)
    }
  }
  expect(drawn(drawFire, 0)).not.toEqual(drawn(drawFire, 0.3))
})

test('김은 솥 위에서만 피어오르고 간판 위로 넘지 않는다', () => {
  for (let t = 0; t < 10; t += 0.07) {
    const puffs = drawn(drawSteam, t)
    expect(puffs.length).toBeGreaterThan(0)
    for (const [x, y, w] of puffs) expect(x >= 600 && x + w <= 1320 && y >= 250 && y < 520).toBe(true)
  }
})
