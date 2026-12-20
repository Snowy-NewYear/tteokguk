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

test('마을에서 왔으면 오른쪽 위 나가기 버튼으로 마을로 나가고, 시작 버튼은 가운데 그대로', () => {
  const { s, ctx } = open(true)
  s.tap(1740, 90) // 오른쪽 위 마을로
  expect(ctx.exit).toHaveBeenCalledTimes(1)
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(960, 980) // 시작
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('마을 밖에서는 나가기 버튼이 없다', () => {
  const { s, ctx } = open(false)
  s.tap(1740, 90) // 나가기 자리를 눌러도 (마을 밖이면 그 자리는 게임 방법 버튼이라 게임 방법이 열린다)
  expect(ctx.exit).not.toHaveBeenCalled()
  expect(ctx.go).not.toHaveBeenCalled()
})

test('오른쪽 위 게임 방법 버튼은 게임 방법을 연다', () => {
  const { s, ctx } = open(true)
  s.tap(1440, 90)
  expect(ctx.exit).not.toHaveBeenCalled()
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(960, 980) // 게임 방법이 열려 있으면 뒤의 시작 버튼은 눌리지 않는다
  expect(ctx.go).not.toHaveBeenCalled()
})

test('게임 방법: 다음으로 끝까지 넘기면 [시작]으로 바로 게임 시작', () => {
  const { s, ctx } = open(false)
  s.tap(1440, 90)
  for (let i = 0; i < 5; i++) s.tap(...mid(NEXT))
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('게임 방법: ✕ 로 닫으면 다시 시작 버튼이 눌린다', () => {
  const { s, ctx } = open(false)
  s.tap(1440, 90)
  s.tap(...mid(CLOSE))
  s.tap(960, 980)
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

// 게임 방법을 본 적이 있는지 흉내
const seenOnce = (seen) => ({ has: () => seen.value, mark: () => (seen.value = true) })

// 처음 온 사람으로 시작 화면에 들어온다
const firstVisit = () => {
  const seen = { value: false }
  const ctx = { go: vi.fn(), exit: vi.fn(), inVillage: false, seen: seenOnce(seen) }
  const s = makeStart()
  s.enter(ctx)
  return { s, ctx, seen }
}

test('처음 온 사람은 시작 화면에 들어오자마자 게임 방법이 열린다', () => {
  const { s, ctx, seen } = firstVisit()
  expect(seen.value).toBe(true)
  s.tap(960, 980) // 게임 방법이 열려 있어서 뒤의 시작 버튼은 눌리지 않는다
  expect(ctx.go).not.toHaveBeenCalled()
})

test('처음 연 게임 방법을 ✕로 닫으면 ? 버튼 알려 주기가 뜨고, 화면을 누르면 닫힌다', () => {
  const { s, ctx } = firstVisit()
  s.tap(...mid(CLOSE))
  expect(ctx.coach).toBeTruthy()
  ctx.coach.tap(960, 540)
  expect(ctx.coach).toBeNull()
  expect(ctx.go).not.toHaveBeenCalled()
  s.tap(960, 980) // 이제 시작 버튼이 눌린다
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('처음 연 게임 방법을 [시작]으로 끝내면 ? 버튼부터 알려 주고, 누르면 게임에 들어간다', () => {
  const { s, ctx } = firstVisit()
  for (let i = 0; i < 5; i++) s.tap(...mid(NEXT))
  expect(ctx.go).not.toHaveBeenCalled()
  expect(ctx.coach).toBeTruthy()
  ctx.coach.tap(960, 540)
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('게임 방법 버튼으로 다시 열어 닫을 때는 알려 주기가 다시 뜨지 않는다', () => {
  const { s, ctx } = firstVisit()
  s.tap(...mid(CLOSE))
  ctx.coach.tap(960, 540)
  s.tap(1440, 90)
  s.tap(...mid(CLOSE))
  expect(ctx.coach).toBeNull()
  s.enter(ctx) // 시작 화면에 다시 들어와도 저절로 열리지 않는다
  s.tap(960, 980)
  expect(ctx.go).toHaveBeenCalledWith('broth')
})

test('게임 방법을 본 적 있으면 시작을 누르자마자 게임에 들어간다', () => {
  const ctx = { go: vi.fn(), exit: vi.fn(), inVillage: false, seen: seenOnce({ value: true }) }
  const s = makeStart()
  s.enter(ctx)
  s.tap(960, 980)
  expect(ctx.go).toHaveBeenCalledWith('broth')
})
