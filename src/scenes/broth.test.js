import { expect, test, vi } from 'vitest'
import { BROTH_BTN, NEXT_BTN } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeBroth } from './broth.js'

const tapOn = (s, b) => s.tap(b.x + b.w / 2, b.y + b.h / 2)

test('국물을 골라야 다음으로 가고, 다른 국물을 누르면 바뀐다', () => {
  const ctx = { game: newGame(), go: vi.fn(), play: vi.fn() }
  const s = makeBroth()
  s.enter(ctx)
  tapOn(s, NEXT_BTN)
  expect(ctx.go).not.toHaveBeenCalled()
  tapOn(s, BROTH_BTN[0])
  tapOn(s, BROTH_BTN[2])
  expect(ctx.game.soup.broth).toBe('milk')
  tapOn(s, NEXT_BTN)
  expect(ctx.go).toHaveBeenCalledWith('tray')
})
