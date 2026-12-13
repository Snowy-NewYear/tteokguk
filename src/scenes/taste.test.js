import { expect, test, vi } from 'vitest'
import { RESTART_BTN } from '../layout.js'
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
  s.tap(500, 500) // 버튼이 아닌 곳
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(x, y)
  expect(ctx.go).toHaveBeenCalledExactlyOnceWith('broth')
  expect(ctx.game).toEqual({ ...newGame(), layout: ctx.game.layout })
})
