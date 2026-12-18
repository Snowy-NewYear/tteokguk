import { expect, test, vi } from 'vitest'
import { makeStart } from './start.js'
import { CLOSE, NEXT } from '../help.js'

// 버튼 가운데
const mid = (r) => [r.x + r.w / 2, r.y + r.h / 2]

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

test('마을로 버튼은 없고 (설정 창에 있다), 왼쪽 위 ? 는 게임 방법을 연다', () => {
  const { s, ctx } = open(true)
  s.tap(95, 90)
  expect(ctx.exit).not.toHaveBeenCalled()
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(960, 980) // 게임 방법이 열려 있으면 뒤의 시작 버튼은 눌리지 않는다
  expect(ctx.go).not.toHaveBeenCalled()
})

test('게임 방법: 다음으로 끝까지 넘기면 [시작]으로 바로 게임 시작', () => {
  const { s, ctx } = open(false)
  s.tap(95, 90)
  for (let i = 0; i < 5; i++) s.tap(...mid(NEXT))
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('게임 방법: ✕ 로 닫으면 다시 시작 버튼이 눌린다', () => {
  const { s, ctx } = open(false)
  s.tap(95, 90)
  s.tap(...mid(CLOSE))
  s.tap(960, 980)
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

// 게임 방법을 본 적이 있는지 흉내
const seenOnce = (seen) => ({ has: () => seen.value, mark: () => (seen.value = true) })

test('처음 하는 사람은 시작을 누르면 게임 방법이 먼저 뜨고, 마지막 장의 [시작]으로 게임에 들어간다', () => {
  const seen = { value: false }
  const ctx = { go: vi.fn(), exit: vi.fn(), inVillage: false, seen: seenOnce(seen) }
  const s = makeStart()
  s.enter(ctx)
  s.tap(960, 980)
  expect(ctx.go).not.toHaveBeenCalled()
  expect(seen.value).toBe(true)
  for (let i = 0; i < 5; i++) s.tap(...mid(NEXT))
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('게임 방법을 본 적 있으면 시작을 누르자마자 게임에 들어간다', () => {
  const ctx = { go: vi.fn(), exit: vi.fn(), inVillage: false, seen: seenOnce({ value: true }) }
  const s = makeStart()
  s.enter(ctx)
  s.tap(960, 980)
  expect(ctx.go).toHaveBeenCalledWith('broth')
})
