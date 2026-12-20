import { beforeEach, expect, test, vi } from 'vitest'
import { makePrefs } from './prefs.js'
import { GEAR_BTN, GEAR_IN_GAME, LOBBY_BTN, makeSettings } from './settings.js'
import { setUiScale, soft } from './ui.js'

let s, prefs, on, playing
// inGame: 게임 중인지 (시작 화면이 아니면 true)
const setup = (inGame = true) => {
  playing = inGame
  prefs = makePrefs({ getItem: () => null, setItem() {} })
  on = { change: vi.fn(), leave: vi.fn(), sample: vi.fn() }
  s = makeSettings({ prefs, ...on, inGame: () => inGame })
}
const lobby = () => s.tap(LOBBY_BTN.x + LOBBY_BTN.w / 2, LOBBY_BTN.y + 50)
// 톱니바퀴: 시작 화면에서는 왼쪽 위 구석, 게임 중에는 세로 간판 오른쪽
const gear = () => { const g = playing ? GEAR_IN_GAME : GEAR_BTN; return s.tap(g.x + 50, g.y + 50) }
beforeEach(() => setup())

test('닫혀 있을 때는 톱니바퀴만 누름을 받고 나머지는 게임으로 보낸다', () => {
  expect(s.tap(960, 540)).toBe(false)
  expect(s.open).toBe(false)
  expect(gear()).toBe(true)
  expect(s.open).toBe(true)
})

test('열려 있으면 아무 데나 눌러도 게임까지 눌리지 않고, 계속하기나 톱니바퀴로 닫는다', () => {
  gear()
  expect(s.tap(100, 1000)).toBe(true)
  expect(s.open).toBe(true)
  expect(s.tap(960, 780)).toBe(true)
  expect(s.open).toBe(false)
  gear()
  gear()
  expect(s.open).toBe(false)
})

test('손잡이를 끌면 크기가 따라오고, 끝을 벗어나도 0과 1 사이다', () => {
  gear()
  s.tap(1060, 396)
  expect(prefs.get('bgm').v).toBe(0.5)
  s.move(1190, 900) // 끄는 동안에는 위아래로 벗어나도 된다
  expect(prefs.get('bgm').v).toBe(0.75)
  s.move(5000, 396)
  expect(prefs.get('bgm').v).toBe(1)
  s.move(0, 396)
  expect(prefs.get('bgm').v).toBe(0)
  s.up()
  s.move(1060, 396)
  expect(prefs.get('bgm').v).toBe(0)
  expect(on.change).toHaveBeenCalled()
  expect(on.sample).not.toHaveBeenCalled()
})

test('효과음은 손을 뗄 때 한 번 들려준다', () => {
  gear()
  s.tap(900, 574)
  s.move(950, 574)
  expect(on.sample).not.toHaveBeenCalled()
  s.up()
  s.up()
  expect(on.sample).toHaveBeenCalledTimes(1)
})

test('꺼 둔 소리(마을에서 끄고 온 배경음)도 손잡이를 움직이면 다시 켜진다', () => {
  prefs.set('bgm', { on: false })
  gear()
  s.tap(1060, 396)
  expect(prefs.get('bgm')).toEqual({ on: true, v: 0.5 })
})

test('설정 창에는 나가는 버튼이 없다 (계속하기만 있다)', () => {
  gear()
  s.tap(650, 780)
  s.tap(1300, 780)
  expect(on.leave).not.toHaveBeenCalled()
  expect(s.open).toBe(true)
})

test('게임 중 [나가기]: 한 번 묻고, 묻는 동안은 게임이 멈추고 뒤가 눌리지 않는다', () => {
  expect(lobby()).toBe(true)
  expect(s.open).toBe(true) // 게임 멈춤 (main.js가 open이면 시계를 멈춘다)
  expect(on.leave).not.toHaveBeenCalled()
  expect(s.tap(960, 1000)).toBe(true) // 뒤의 게임은 눌리지 않는다
  s.tap(750, 696) // 계속하기
  expect(s.open).toBe(false)
  expect(on.leave).not.toHaveBeenCalled()
  lobby()
  s.tap(1170, 696) // 로비로
  expect(on.leave).toHaveBeenCalledTimes(1)
  expect(s.open).toBe(false)
})

test('시작 화면(로비)에서는 [나가기]가 없다', () => {
  setup(false)
  expect(lobby()).toBe(false)
  expect(s.open).toBe(false)
})

test('휴대폰: 창이 가운데로 줄어들고, 보이는 자리에서 눌린다', () => {
  setUiScale(0.7)
  s.tap(40 + (GEAR_IN_GAME.x + 50 - 40) * 0.85, 40 + 50 * 0.85) // 왼쪽 위 톱니바퀴 (모서리 버튼은 0.85배, 왼쪽 끝에 붙어서 줄어든다)
  expect(s.open).toBe(true)
  const k = soft()
  s.tap(960 + (1060 - 960) * k, 545 + (396 - 545) * k)
  expect(prefs.get('bgm').v).toBeCloseTo(0.5)
  s.tap(960 + (1100 - 960) * k, 545 + (780 - 545) * k)
  expect(s.open).toBe(false)
  setUiScale(1)
})
