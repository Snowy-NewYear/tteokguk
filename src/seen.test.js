import { expect, test } from 'vitest'
import { makeSeen } from './seen.js'

// 흉내 낸 저장소
const memory = () => {
  const data = {}
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => (data[k] = v) }
}

test('처음에는 본 적 없고, 본 뒤에는 다시 열어도 기억한다', () => {
  const store = memory()
  const a = makeSeen(store)
  expect(a.has()).toBe(false)
  a.mark()
  expect(a.has()).toBe(true)
  expect(makeSeen(store).has()).toBe(true)
})

test('저장을 막아 둔 브라우저에서도 멈추지 않는다', () => {
  const broken = { getItem: () => { throw new Error('막힘') }, setItem: () => { throw new Error('막힘') } }
  const a = makeSeen(broken)
  expect(a.has()).toBe(false)
  a.mark()
  expect(a.has()).toBe(true)
})
