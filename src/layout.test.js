import { expect, test } from 'vitest'
import { BROTHS, LIQUIDS, POWDERS, TOPPINGS } from './config.js'
import { BROTH_BTN, LIQUID_BTN, NEXT_BTN, POWDER_BTN, TOP_BTN, trayLayout } from './layout.js'
import mock from './trayLayout.fixture.json' // 확정한 시안(mock_tray.py)이 계산한 값

const ids = (list) => list.map((v) => v.id)
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h

// 고명은 15개라 세 줄이 되어 조금 낮다 (누르는 범위는 둘레 7칸 더 넓다)
test.each([
  ['국물', BROTH_BTN, BROTHS, 100],
  ['고명', TOP_BTN, TOPPINGS, 78],
  ['반죽', [...POWDER_BTN, ...LIQUID_BTN], [...POWDERS, ...LIQUIDS], 100],
])('%s 버튼: 재료마다 하나, 화면 안, 안 겹침, 누르기 좋은 크기', (_, buttons, items, low) => {
  expect(ids(buttons)).toEqual(ids(items))
  const all = [...buttons, NEXT_BTN]
  all.forEach((a, i) => {
    expect(a.h).toBeGreaterThanOrEqual(a === NEXT_BTN ? 100 : low)
    expect(a.x >= 0 && a.y >= 0 && a.x + a.w <= 1920 && a.y + a.h <= 1080).toBe(true)
    all.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false))
  })
})

test('접시 자리가 확정한 시안과 같다', () => {
  for (let n = 0; n <= 10; n++) {
    const slots = trayLayout(n)
    expect(slots).toHaveLength(n)
    slots.forEach((s, i) => [s.x, s.y, s.k].forEach((v, j) => expect(v).toBeCloseTo(mock[n][i][j], 2)))
  }
})

test('접시끼리 겹치지 않고 모두 금색 선 안에 있다', () => {
  for (let n = 1; n <= TOPPINGS.length; n++) {
    const plates = trayLayout(n).map(({ x, y, k }) => ({ x: x - 131 * k, y: y - 93 * k, w: 262 * k, h: 195 * k }))
    plates.forEach((p, i) => {
      expect(p.x >= 364 && p.y >= 130 && p.x + p.w <= 1540 && p.y + p.h <= 712).toBe(true)
      plates.slice(i + 1).forEach((q) => expect(overlap(p, q)).toBe(false))
    })
  }
})
