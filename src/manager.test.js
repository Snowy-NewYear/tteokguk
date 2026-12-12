import { expect, test } from 'vitest'
import { makeManager } from './manager.js'

function setup() {
  const scene = () => ({ taps: 0, entered: [], time: 0, enter(c) { this.entered.push(c) }, tap() { this.taps++ }, update(dt) { this.time += dt }, draw() {} })
  const scenes = { a: scene(), b: scene() }
  const ctx = { hello: 1 }
  const m = makeManager(scenes, ctx)
  m.go('a')
  return { m, ctx, ...scenes }
}

test('화면이 바뀐 직후 0.3초는 눌러도 무시', () => {
  const { m, b } = setup()
  m.go('b')
  m.tap(1, 1)
  m.update(0.29)
  m.tap(1, 1)
  expect(b.taps).toBe(0)
  m.update(0.02)
  m.tap(1, 1)
  expect(b.taps).toBe(1)
})

test('들어갈 때 공통 정보를 받고, 지금 화면에만 시간이 흐른다', () => {
  const { m, ctx, a, b } = setup()
  m.go('b')
  m.update(0.1)
  expect(m.current).toBe('b')
  expect(b.entered).toEqual([ctx])
  expect([a.time, b.time]).toEqual([0, 0.1])
})

test('없는 화면으로 가면 바로 알 수 있게 오류를 낸다', () => {
  expect(() => setup().m.go('없음')).toThrow('없음')
})
