import { beforeEach, expect, test, vi } from 'vitest'
import { LIQUID_BTN, NEXT_BTN, POWDER_BTN } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeDough } from './dough.js'
import { NEXT_AT, PANEL_AT, seen } from '../ui.js'

let s
let ctx
const tapOn = (b) => {
  const p = seen(b, ...(b === NEXT_BTN ? NEXT_AT : PANEL_AT)) // 줄어든 버튼이 보이는 자리
  s.tap(p.x, p.y)
}
const powder = (id) => tapOn(POWDER_BTN.find((b) => b.id === id))
const liquid = (id) => tapOn(LIQUID_BTN.find((b) => b.id === id))
beforeEach(() => {
  ctx = { game: newGame(), go: vi.fn(), play: vi.fn() }
  s = makeDough()
  s.enter(ctx)
})

test('가루와 액체를 하나씩 골라야 다음으로 간다', () => {
  tapOn(NEXT_BTN)
  powder('wheat')
  tapOn(NEXT_BTN)
  expect(ctx.go).not.toHaveBeenCalled()
  liquid('milk')
  tapOn(NEXT_BTN)
  expect(ctx.go).toHaveBeenCalledWith('pound')
})

test('다른 것을 누르면 바뀌고, 같은 것을 다시 누르면 빠진다', () => {
  powder('wheat')
  powder('rice')
  liquid('honey')
  expect(ctx.game.dough).toEqual({ powder: 'rice', liquid: 'honey' })
  liquid('honey')
  expect(ctx.game.dough).toEqual({ powder: 'rice', liquid: null })
})

test('액체를 먼저 골라도 된다. 국물과 고명은 그대로 남는다', () => {
  ctx.game.soup = { broth: 'beef', toppings: ['egg'] }
  liquid('water')
  expect(ctx.game.dough).toEqual({ powder: null, liquid: 'water' })
  expect(ctx.game.soup).toEqual({ broth: 'beef', toppings: ['egg'] })
})
