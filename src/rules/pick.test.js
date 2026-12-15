import { expect, test } from 'vitest'
import { LIQUIDS, POWDERS, TOPPINGS } from '../config.js'
import {
  canNextBroth, canNextDough, doughOk, hiddenMenu, newDough, newSoup,
  pickBroth, pickLiquid, pickPowder, soupOk, toggleTopping,
} from './pick.js'

// 국물 하나를 고르고 고명을 차례로 누른 결과
const soup = (broth, ...tops) => tops.reduce(toggleTopping, pickBroth(newSoup(), broth))

test('네 종류 하나씩이면 성공', () => {
  expect(soupOk(soup('beef', 'green_onion', 'egg', 'beef'))).toBe(true)
})

test('정답 범위를 전부 넣어도, 멸치육수여도 성공', () => {
  expect(soupOk(soup('anchovy', 'green_onion', 'garlic', 'egg', 'seaweed', 'beef', 'clam'))).toBe(true)
})

test.each([
  ['파·양념', ['egg', 'beef']],
  ['위 고명', ['green_onion', 'beef']],
  ['건더기', ['green_onion', 'egg']],
])('%s 종류가 비면 실패', (_, tops) => {
  expect(soupOk(soup('beef', ...tops))).toBe(false)
})

test('고명이 0개거나 국물이 없으면 실패', () => {
  expect(soupOk(soup('beef'))).toBe(false)
  expect(soupOk(['green_onion', 'egg', 'beef'].reduce(toggleTopping, newSoup()))).toBe(false)
})

test.each(['kimchi', 'sausage', 'corn_cheese_tteok', 'glass_noodle', 'potato', 'mala_sauce'])('%s가 섞이면 실패', (id) => {
  expect(soupOk(soup('beef', 'green_onion', 'egg', 'beef', id))).toBe(false)
})

test('우유 국물이면 실패', () => {
  expect(soupOk(soup('milk', 'green_onion', 'egg', 'beef'))).toBe(false)
})

test('이상한 재료를 넣었다 빼면 성공', () => {
  expect(soupOk(soup('beef', 'green_onion', 'kimchi', 'egg', 'beef', 'kimchi'))).toBe(true)
})

test('고르는 순서는 상관없다', () => {
  expect(soupOk(soup('beef', 'beef', 'egg', 'green_onion'))).toBe(true)
})

test('고른 순서를 지키고, 빼면 나머지 순서는 그대로', () => {
  const s = soup('beef', 'green_onion', 'egg', 'beef', 'egg')
  expect(s.toppings).toEqual(['green_onion', 'beef'])
  expect(toggleTopping(s, 'egg').toppings).toEqual(['green_onion', 'beef', 'egg'])
})

test('받은 상태를 바꾸지 않고 새 상태를 돌려준다', () => {
  const s = newSoup()
  toggleTopping(s, 'egg')
  pickBroth(s, 'beef')
  expect(s).toEqual(newSoup())
})

test('국물은 하나만 고를 수 있고, 골라야 다음으로 간다', () => {
  expect(canNextBroth(newSoup())).toBe(false)
  const s = pickBroth(soup('beef'), 'milk')
  expect(s.broth).toBe('milk')
  expect(canNextBroth(s)).toBe(true)
})

test('고명 후보는 15개, 카다이프는 없다', () => {
  expect(TOPPINGS).toHaveLength(15)
  expect(TOPPINGS.map((t) => t.id)).not.toContain('kadaif')
})

test('반죽은 쌀가루 + 물만 성공 (12가지 모두 확인)', () => {
  for (const p of POWDERS) {
    for (const l of LIQUIDS) {
      expect(doughOk({ powder: p.id, liquid: l.id })).toBe(p.id === 'rice' && l.id === 'water')
    }
  }
  expect(POWDERS.length * LIQUIDS.length).toBe(12)
})

test('반죽: 교체, 취소, 다음 조건', () => {
  let d = pickPowder(newDough(), 'rice')
  expect(canNextDough(d)).toBe(false)
  d = pickLiquid(d, 'honey')
  expect(canNextDough(d)).toBe(true)
  expect(pickLiquid(d, 'water').liquid).toBe('water')
  expect(pickPowder(d, 'rice').powder).toBe(null)
})

// ── 히든 메뉴 ──
const dough = (powder, liquid) => pickLiquid(pickPowder(newDough(), powder), liquid)

test('마라탕: 사골육수 + 넓적당면·어묵볼·마라소스 + 쌀가루·물', () => {
  expect(hiddenMenu(soup('beef', 'mala_sauce', 'glass_noodle', 'fish_ball'), dough('rice', 'water'))).toBe('malatang')
})

test('수제비: 멸치육수 + 감자·애호박·양파 + 밀가루·물', () => {
  expect(hiddenMenu(soup('anchovy', 'onion', 'potato', 'zucchini'), dough('wheat', 'water'))).toBe('sujebi')
})

test.each([
  ['다른 재료가 하나 더 있으면', soup('beef', 'glass_noodle', 'fish_ball', 'mala_sauce', 'egg'), dough('rice', 'water')],
  ['재료가 하나 빠지면', soup('beef', 'glass_noodle', 'fish_ball'), dough('rice', 'water')],
  ['국물이 다르면', soup('anchovy', 'glass_noodle', 'fish_ball', 'mala_sauce'), dough('rice', 'water')],
  ['반죽이 다르면', soup('anchovy', 'potato', 'zucchini', 'onion'), dough('rice', 'water')],
  ['보통 떡국이면', soup('beef', 'green_onion', 'egg', 'beef'), dough('rice', 'water')],
])('%s 히든 메뉴가 아니다', (_, s, d) => {
  expect(hiddenMenu(s, d)).toBe(null)
})
