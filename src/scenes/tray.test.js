import { beforeEach, expect, test, vi } from 'vitest'
import { NEXT_BTN, TOP_BTN, trayLayout } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeTray } from './tray.js'
import { NEXT_AT, PANEL_AT, seen, toMid } from '../ui.js'

let s
let ctx
const tapOn = (id) => {
  const p = seen(TOP_BTN.find((v) => v.id === id), ...PANEL_AT) // 줄어든 버튼이 보이는 자리
  s.tap(p.x, p.y)
}
beforeEach(() => {
  ctx = { game: newGame(), go: vi.fn(), play: vi.fn() }
  s = makeTray()
  s.enter(ctx)
})

test('누르면 담기고, 다시 누르거나 접시를 직접 누르면 빠진다', () => {
  tapOn('egg')
  tapOn('beef')
  tapOn('egg')
  expect(ctx.game.soup.toppings).toEqual(['beef'])
  s.update(1)
  const [p] = trayLayout(1)
  const at = toMid(p.x, p.y) // 쟁반도 줄여 그렸다
  s.tap(at.x, at.y)
  expect(ctx.game.soup.toppings).toEqual([])
})

test('빈 쟁반을 누르면 아무 일도 없다', () => {
  tapOn('egg')
  s.update(1)
  s.tap(400, 680)
  expect(ctx.game.soup.toppings).toEqual(['egg'])
})

test('새 접시는 위에서 내려오고 있던 접시는 새 자리로 옮겨 간다', () => {
  tapOn('egg')
  expect(s.plates()[0]).toMatchObject({ id: 'egg', up: 70 })
  s.update(0.28)
  const before = s.plates()[0]
  expect(before).toMatchObject({ ...trayLayout(1)[0], up: 0 })
  tapOn('beef')
  expect(s.plates()[0]).toMatchObject({ x: before.x, k: before.k, up: 0 }) // 튀지 않고 있던 자리에서 출발
  s.update(0.28)
  expect(s.plates().map(({ x, y, k }) => ({ x, y, k }))).toEqual(trayLayout(2))
})

test('움직이는 도중에 빠르게 눌러도 마지막에는 제자리', () => {
  for (const b of TOP_BTN) {
    tapOn(b.id)
    s.update(0.03)
  }
  s.update(0.28)
  expect(s.plates().map(({ x, y, k }) => ({ x, y, k }))).toEqual(trayLayout(TOP_BTN.length))
  expect(s.plates().every((p) => p.up === 0)).toBe(true)
})

test('고명이 없어도 다음으로 갈 수 있다 (틀린 것은 시식 때 알려 준다)', () => {
  const p = seen(NEXT_BTN, ...NEXT_AT)
  s.tap(p.x, p.y)
  expect(ctx.go).toHaveBeenCalledWith('dough')
})
