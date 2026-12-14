import { expect, test } from 'vitest'
import { fit, needTurn, toStage, uiScaleFor } from './screen.js'

test('화면 맞추기: 비율 유지, 가운데', () => {
  expect(fit(1920, 1080)).toEqual({ scale: 1, x: 0, y: 0 })
  const f = fit(844, 390)
  expect(f.scale).toBeCloseTo(390 / 1080)
  expect(f.x).toBeCloseTo((844 - 1920 * f.scale) / 2)
  expect(f.y).toBeCloseTo(0)
})

test('누른 자리를 게임 좌표로 바꾼다', () => {
  const f = fit(844, 390)
  const p = toStage(f, 844 / 2, 390 / 2)
  expect(p.x).toBeCloseTo(960)
  expect(p.y).toBeCloseTo(540)
  expect(toStage(f, f.x, f.y).x).toBeCloseTo(0)
})

test('세로로 든 터치 기기만 돌려 달라고 한다', () => {
  expect(needTurn(390, 844, true)).toBe(true)
  expect(needTurn(844, 390, true)).toBe(false)
  expect(needTurn(700, 900, false)).toBe(false) // 컴퓨터의 좁은 창은 돌릴 수 없다
})

test('휴대폰에서만 화면 부품을 70%로 줄인다', () => {
  expect(uiScaleFor(844, 390, true)).toBe(0.7)
  expect(uiScaleFor(390, 844, true)).toBe(0.7)
})

test('PC와 태블릿은 그대로 둔다', () => {
  expect(uiScaleFor(1280, 720, false)).toBe(1)
  expect(uiScaleFor(844, 390, false)).toBe(1)
  expect(uiScaleFor(1024, 768, true)).toBe(1)
})
