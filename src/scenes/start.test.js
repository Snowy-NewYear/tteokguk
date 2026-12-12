import { expect, test, vi } from 'vitest'
import { makeStart } from './start.js'

const open = (inVillage) => {
  const ctx = { go: vi.fn(), exit: vi.fn(), inVillage }
  const s = makeStart()
  s.enter(ctx)
  return { s, ctx }
}

test('시작 버튼만 눌러야 다음으로 간다', () => {
  const { s, ctx } = open(false)
  s.tap(960, 500)
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(960, 980)
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('들어올 때마다 새 판을 준비한다', () => {
  const { s, ctx } = open(false)
  ctx.game.soup.toppings.push('kimchi')
  s.enter(ctx)
  expect(ctx.game.soup.toppings).toEqual([])
})

test('마을로 버튼은 맵 안에서만 눌린다', () => {
  const alone = open(false)
  alone.s.tap(150, 90)
  expect(alone.ctx.exit).not.toHaveBeenCalled()
  const inside = open(true)
  inside.s.tap(150, 90)
  expect(inside.ctx.exit).toHaveBeenCalledOnce()
})
