import { expect, test, vi } from 'vitest'
import { EXIT_BTN, RESTART_BTN } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeTaste } from './taste.js'
import { seen } from '../ui.js'

// 오른쪽 아래 버튼은 (1885, 1040)에 붙어 0.8배로 줄어 있다. 그 가운데를 누른다
const at = (b) => seen(b, 1885, 1040)

test('마지막 대사 뒤에만 다시 만들 수 있고, 모든 기록이 새로 시작된다', () => {
  const game = { ...newGame(), soup: { broth: 'milk', toppings: ['kimchi'] } } // 네 단계 모두 실패
  const ctx = { game, go: vi.fn(), play: vi.fn() }
  const s = makeTaste()
  s.enter(ctx)
  const { x, y } = at(RESTART_BTN)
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
  // 썰기 속도는 판마다 무작위라 그것만 빼고 비교
  expect(ctx.game).toEqual({ ...newGame(), slice: { ...newGame().slice, speeds: expect.any(Array) } })
})

test.each([
  [true, 1],
  [false, 0],
])('마지막 대사 뒤의 "나가기"는 맵에서 들어왔을 때만 눌린다 (맵 안 %s)', (inVillage, times) => {
  const ctx = { game: newGame(), go: vi.fn(), play: vi.fn(), exit: vi.fn(), inVillage }
  const s = makeTaste()
  s.enter(ctx)
  const press = () => s.tap(at(EXIT_BTN).x, at(EXIT_BTN).y)
  press() // 한 입
  s.update(7)
  for (let i = 0; i < 3; i++) press() // 남은 대사
  expect(ctx.exit).not.toHaveBeenCalled()
  s.update(0.7)
  press()
  expect(ctx.exit).toHaveBeenCalledTimes(times)
  expect(ctx.go).not.toHaveBeenCalled()
})

test('하나만 실패해도, 넷 다 실패해도 마지막 대사 뒤에 나가기로 마을에 갈 수 있다', () => {
  const good = {
    soup: { broth: 'beef', toppings: ['green_onion', 'egg', 'beef'] },
    dough: { powder: 'rice', liquid: 'water' },
    pound: { ...newGame().pound, acc: 4, done: true },
    slice: { ...newGame().slice, results: Array(10).fill('good'), done: true },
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
    s.tap(at(EXIT_BTN).x, at(EXIT_BTN).y)
    expect(ctx.exit, `실패 ${failed}개`).toHaveBeenCalledTimes(1)
  }
})
