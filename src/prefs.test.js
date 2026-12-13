import { expect, test } from 'vitest'
import { makePrefs } from './prefs.js'

const box = (text = null) => ({ text, getItem() { return this.text }, setItem(_, v) { this.text = v } })

test('처음에는 배경음 0.6, 효과음 0.8로 켜져 있다', () => {
  const p = makePrefs(box())
  expect(p.get('bgm')).toEqual({ on: true, v: 0.6 })
  expect(p.get('fx')).toEqual({ on: true, v: 0.8 })
})

test('바꾼 소리는 다음에 들어와도 그대로다', () => {
  const store = box()
  const p = makePrefs(store)
  p.set('bgm', { v: 0.25 })
  p.set('fx', { on: false })
  const next = makePrefs(store)
  expect(next.get('bgm')).toEqual({ on: true, v: 0.25 })
  expect(next.get('fx')).toEqual({ on: false, v: 0.8 })
})

test('마을에서 꺼 두었으면 꺼짐으로 시작하지만, 여기서 직접 켜고 끈 것이 먼저다', () => {
  const store = box()
  const p = makePrefs(store)
  p.follow(false)
  expect(p.get('bgm').on).toBe(false)
  expect(makePrefs(store).get('bgm').on).toBe(true) // 마을 설정은 저장하지 않는다
  p.set('bgm', { on: true })
  p.follow(false)
  expect(p.get('bgm').on).toBe(true)
})

test('저장한 것이 망가졌거나 저장할 수 없어도 처음 값으로 된다', () => {
  for (const text of ['{', 'null', '3', '{"bgm":{"v":9,"on":"x"},"fx":null}']) expect(makePrefs(box(text)).get('bgm')).toEqual({ on: true, v: 0.6 })
  const blocked = { getItem() { throw new Error() }, setItem() { throw new Error() } }
  const p = makePrefs(blocked)
  p.set('fx', { v: 0.1 })
  expect(p.get('fx').v).toBe(0.1)
})
