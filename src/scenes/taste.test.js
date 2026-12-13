import { expect, test, vi } from 'vitest'
import { EXIT_BTN, RESTART_BTN } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeTaste } from './taste.js'

test('마지막 대사 뒤에만 다시 만들 수 있고, 모든 기록이 새로 시작된다', () => {
  const game = { ...newGame(), soup: { broth: 'milk', toppings: ['kimchi'] } } // 네 단계 모두 실패
  const ctx = { game, go: vi.fn(), play: vi.fn() }
  const s = makeTaste()
  s.enter(ctx)
  const x = RESTART_BTN.x + 10
  const y = RESTART_BTN.y + 10
  s.tap(x, y) // 한 입
  s.update(6)
  for (let i = 0; i < 3; i++) s.tap(x, y) // 둘째~넷째 대사
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(x, y) // 너무 빨리 또 누르면 마지막 말씀을 놓치므로 받지 않는다
  expect(ctx.go).not.toHaveBeenCalled()
  s.update(0.7)
  s.tap(500, 500) // 버튼이 아닌 곳
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(x, y)
  expect(ctx.go).toHaveBeenCalledExactlyOnceWith('broth')
  expect(ctx.game).toEqual({ ...newGame(), layout: ctx.game.layout })
})

test.each([
  [true, 1],
  [false, 0],
])('마지막 대사 뒤의 "마을로"는 맵에서 들어왔을 때만 눌린다 (맵 안 %s)', (inVillage, times) => {
  const ctx = { game: newGame(), go: vi.fn(), play: vi.fn(), exit: vi.fn(), inVillage }
  const s = makeTaste()
  s.enter(ctx)
  const press = () => s.tap(EXIT_BTN.x + 10, EXIT_BTN.y + 10)
  press() // 한 입
  s.update(7)
  for (let i = 0; i < 3; i++) press() // 남은 대사
  expect(ctx.exit).not.toHaveBeenCalled()
  s.update(0.7)
  press()
  expect(ctx.exit).toHaveBeenCalledTimes(times)
  expect(ctx.go).not.toHaveBeenCalled()
})

test('하나만 실패해도, 넷 다 실패해도 마지막 대사 뒤에 마을로 나갈 수 있다', () => {
  const good = {
    soup: { broth: 'beef', toppings: ['green_onion', 'egg', 'beef'] },
    dough: { powder: 'rice', liquid: 'water' },
    pound: { ...newGame().pound, acc: 4, done: true },
    slice: { ...newGame().slice, results: ['good', 'good', 'good'], done: true },
  }
  const parts = Object.keys(good)
  for (let bits = 0; bits < 16; bits++) {
    const game = newGame()
    parts.forEach((part, i) => bits & (1 << i) || (game[part] = good[part])) // 켜진 자리만 실패로 남긴다
    const failed = parts.filter((_, i) => bits & (1 << i)).length
    const ctx = { game, go: vi.fn(), play: vi.fn(), exit: vi.fn(), inVillage: true }
    const s = makeTaste()
    s.enter(ctx)
    s.tap(500, 500)
    s.update(7)
    for (let i = 1; i < failed; i++) s.tap(500, 500)
    s.update(0.7)
    s.tap(EXIT_BTN.x + 10, EXIT_BTN.y + 10)
    expect(ctx.exit, `실패 ${failed}개`).toHaveBeenCalledTimes(1)
  }
})
