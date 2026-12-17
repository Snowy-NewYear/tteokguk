// 화면마다 알맞은 순간에 알맞은 횟수만큼 소리가 나는지
import { beforeEach, expect, test, vi } from 'vitest'
import { partPieces } from '../art/rowPieces.js'
import { BROTH_BTN, LIQUID_BTN, POWDER_BTN, TOP_BTN } from '../layout.js'
import { newGame } from '../rules/game.js'
import { makeBroth } from './broth.js'
import { makeDough } from './dough.js'
import { makePound } from './pound.js'
import { makeSlice } from './slice.js'
import { makeTaste } from './taste.js'
import { makeTray } from './tray.js'
import { PANEL_AT, seen } from '../ui.js'

let s
let played
const open = (make, game = newGame()) => {
  played = []
  s = make()
  s.enter({ game, go: vi.fn(), play: (name) => played.push(name) })
}
// 아래 판 속 버튼이 화면에 보이는 자리를 누른다
const press = (b) => {
  const p = seen(b, ...PANEL_AT)
  s.tap(p.x, p.y)
}
const run = (sec) => {
  for (let i = 0; i < Math.round(sec * 60); i++) s.update(1 / 60)
}
beforeEach(() => (played = []))

test('국물: 부을 때만 쪼르륵', () => {
  open(makeBroth)
  press(BROTH_BTN[0])
  press(BROTH_BTN[0])
  press(BROTH_BTN[1])
  expect(played).toEqual(['liquid', 'liquid'])
})

test('고명: 접시가 놓이는 순간 톡, 치울 때는 조용', () => {
  open(makeTray)
  press(TOP_BTN[0])
  expect(played).toEqual([])
  run(0.5)
  expect(played).toEqual(['plate'])
  press(TOP_BTN[0])
  run(0.5)
  expect(played).toEqual(['plate'])
})

test('반죽: 가루는 사락, 액체는 쪼르륵, 뺄 때는 조용', () => {
  open(makeDough)
  press(POWDER_BTN[0])
  press(LIQUID_BTN[0])
  press(POWDER_BTN[0])
  press(LIQUID_BTN[0])
  expect(played).toEqual(['powder', 'liquid'])
})

test('떡방아: 칠 때마다 쿵, 네 번째 뒤에 찰싹 한 번', () => {
  open(makePound)
  s.tap()
  expect(played).toEqual([])
  for (let i = 0; i < 4; i++) {
    s.tap()
    run(0.05)
  }
  run(0.5)
  expect(played).toEqual(['thump', 'thump', 'thump', 'thump', 'flip'])
})

test('썰기: 칼이 닿을 때마다 촥. 잘 썬 부분과 잘못 썬 부분 모두 조각 수만큼', () => {
  open(makeSlice)
  run(0.7)
  s.tap()
  run(102 / 32)
  s.tap() // 첫 번째 띠는 딱 맞게
  run(1.05)
  const good = partPieces(0, true).length
  expect(played).toEqual(Array(good).fill('chop'))
  run(2.2) // 두 번째 띠는 그냥 놓침
  expect(played).toHaveLength(good + partPieces(1, false).length)
})

test('시식: 실패해도 소리 없이 입만 가린다', () => {
  open(makeTaste)
  run(2)
  s.tap()
  run(7)
  expect(played).toEqual([])
})
