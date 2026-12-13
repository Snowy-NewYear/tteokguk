import { beforeEach, expect, test, vi } from 'vitest'
import { newGame } from '../rules/game.js'
import { poundOk } from '../rules/pound.js'
import { makePound } from './pound.js'

let s
let ctx
beforeEach(() => {
  ctx = { game: newGame(), go: vi.fn(), play: vi.fn() }
  s = makePound()
  s.enter(ctx)
})

test('안내를 누르기 전에는 시간이 흐르지 않고, 안내를 누른 것은 치기로 세지 않는다', () => {
  s.update(3)
  expect(ctx.game.pound.left).toBe(8)
  s.tap(960, 540)
  expect(ctx.game.pound.hits).toBe(0)
  s.update(1)
  expect(ctx.game.pound.left).toBeCloseTo(7)
})

test('누름 한 번이 치기 한 번. 화면 어디를 눌러도 된다', () => {
  s.tap(960, 540)
  s.tap(100, 100)
  s.tap(1800, 1000)
  expect(ctx.game.pound.hits).toBe(2)
})

test('초당 6번 치면 성공하고, 시간이 끝나고 0.8초 뒤 썰기로 간다', () => {
  s.tap(960, 540)
  for (let i = 0; i < 48; i++) {
    s.tap(960, 540)
    s.update(1 / 6)
  }
  s.update(0.01)
  expect(ctx.game.pound.done).toBe(true)
  expect(poundOk(ctx.game.pound)).toBe(true)
  s.tap(960, 540)
  expect(ctx.game.pound.hits).toBe(48)
  s.update(0.7)
  expect(ctx.go).not.toHaveBeenCalled()
  s.update(0.2)
  s.update(0.2)
  expect(ctx.go).toHaveBeenCalledExactlyOnceWith('slice')
})
