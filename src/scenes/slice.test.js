import { beforeEach, expect, test, vi } from 'vitest'
import { partPieces } from '../art/rowPieces.js'
import { CHOP } from '../art/rowPieces.js'
import { newGame } from '../rules/game.js'
import { makeSlice } from './slice.js'

let s
let ctx
// 초 단위로 시간을 잘게 흘린다
const run = (sec) => {
  for (let i = 0; i < Math.round(sec * 60); i++) s.update(1 / 60)
}
beforeEach(() => {
  ctx = { game: newGame(), go: vi.fn(), play: vi.fn() }
  s = makeSlice()
  s.enter(ctx)
  run(0.7) // 안내가 뜨고 잠깐은 누름을 받지 않는다
})

test('안내를 누르면 시작하고, 그 누름이나 바로 이어진 누름은 썰기로 세지 않는다', () => {
  run(2)
  expect(ctx.game.slice.front).toBe(-6)
  s.tap()
  s.tap()
  run(0.1)
  s.tap()
  expect(ctx.game.slice.cut).toBe(null)
  expect(ctx.game.slice.front).toBeGreaterThan(-6)
})

test('첫 번째 띠를 맞추면 토끼가 앞쪽을 썰고, 그동안 누르는 건 세지 않고, 다 썰면 두 번째 띠가 온다', () => {
  s.tap()
  run(102 / 32) // 눈금까지 약 3.2초
  s.tap()
  expect(ctx.game.slice.results).toEqual(['good'])
  run(CHOP * 3)
  s.tap() // 써는 중
  expect(ctx.game.slice.results).toEqual(['good'])
  run(CHOP * partPieces(0, true).length - CHOP * 3 + 0.05)
  expect(ctx.game.slice).toMatchObject({ row: 0, part: 1, cut: null })
  run(0.25) // 두 번째 띠가 눈금에 닿을 즈음
  s.tap()
  expect(ctx.game.slice.results).toEqual(['good', 'good'])
})

test('열 번을 모두 놓치면 결과가 bad로 열 개 남고 시식으로 간다', () => {
  s.tap()
  run(60)
  expect(ctx.game.slice.results).toEqual(Array(10).fill('bad'))
  expect(ctx.go).toHaveBeenCalledExactlyOnceWith('taste')
})

test('떡방아를 연타하던 손이 안내를 바로 닫지 않는다', () => {
  s.enter(ctx)
  for (let i = 0; i < 5; i++) {
    s.tap()
    run(0.1)
  }
  run(0.1)
  expect(ctx.game.slice.front).toBe(-6)
  run(0.2)
  s.tap()
  run(0.1)
  expect(ctx.game.slice.front).toBeGreaterThan(-6)
})
