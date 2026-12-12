import { expect, test } from 'vitest'
import { makeClock } from './loop.js'

test('숨긴 동안 시간이 흐르지 않는다', () => {
  const k = makeClock()
  k.tick(0)
  expect(k.tick(16)).toBeCloseTo(0.016)
  k.pause()
  expect(k.tick(30000)).toBe(0)
  k.resume()
  expect(k.tick(60000)).toBe(0)
  expect(k.tick(60016)).toBeCloseTo(0.016)
})

test('오래 멈칫해도 한 번에 최대 0.25초', () => {
  const k = makeClock()
  k.tick(0)
  expect(k.tick(5000)).toBe(0.25)
})
