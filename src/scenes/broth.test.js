import { expect, test, vi } from 'vitest'
import { BROTH_BTN, NEXT_BTN } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeBroth } from './broth.js'
import { setUiScale } from '../ui.js'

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

test('휴대폰: 줄어든 판에서 보이는 자리를 누르면 골라지고 넘어간다', () => {
  setUiScale(0.7)
  const went = []
  const ctx = { game: newGame(), go: (name) => went.push(name), play() {} }
  const s = makeBroth()
  s.enter(ctx)
  const small = (b, ax) => s.tap(ax + (b.x + b.w / 2 - ax) * 0.7, 1080 + (b.y + b.h / 2 - 1080) * 0.7)
  small(BROTH_BTN[0], 960)
  expect(ctx.game.soup.broth).toBe(BROTH_BTN[0].id)
  small(NEXT_BTN, 1896)
  expect(went).toEqual(['tray'])
  setUiScale(1)
})
