import { expect, test, vi } from 'vitest'
import { BROTH_BTN, NEXT_BTN } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeBroth } from './broth.js'
import { BASE, NEXT_AT, PANEL_AT, lift, seen, setUiScale } from '../ui.js'

// 버튼이 화면에 보이는 자리를 누른다 (판 속 버튼은 BASE만큼 줄어 있다)
const tapOn = (s, b) => {
  const p = seen(b, ...(b === NEXT_BTN ? NEXT_AT : PANEL_AT))
  s.tap(p.x, p.y)
}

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
  const k = Math.min(0.7, BASE)
  // 휴대폰에서는 아이폰 홈 막대를 피해 버튼 줄이 lift()만큼 올라가 있다
  const small = (b, ax) => s.tap(ax + (b.x + b.w / 2 - ax) * k, 1080 + (b.y + b.h / 2 - 1080) * k - lift())
  small(BROTH_BTN[0], 960)
  expect(ctx.game.soup.broth).toBe(BROTH_BTN[0].id)
  small(NEXT_BTN, 1896)
  expect(went).toEqual(['tray'])
  // 올리기 전 자리(옛 자리의 아래쪽 끝)를 누르면 버튼이 아니다
  s.tap(960 + (BROTH_BTN[2].x + BROTH_BTN[2].w / 2 - 960) * k, 1078)
  expect(ctx.game.soup.broth).toBe(BROTH_BTN[0].id)
  setUiScale(1)
})
