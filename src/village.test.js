import { expect, test, vi } from 'vitest'
import { askMusic } from './village.js'

function fakeWindow() {
  const win = { location: { origin: 'https://a' }, parent: { postMessage: vi.fn() } }
  win.addEventListener = (_, f) => (win.hear = f)
  return win
}

test('맵에 음악을 맡겠다고 알리고, 맵의 배경음 설정을 전해 듣는다', () => {
  const win = fakeWindow()
  const heard = vi.fn()
  askMusic(heard, win)
  expect(win.parent.postMessage).toHaveBeenCalledWith({ sv: 1, type: 'bgm' }, 'https://a')
  const answer = { source: win.parent, origin: 'https://a', data: { sv: 1, type: 'bgm', on: false } }
  win.hear({ ...answer, source: {} }) // 맵이 보낸 것이 아니면 듣지 않는다
  win.hear({ ...answer, origin: 'https://b' })
  win.hear({ ...answer, data: null })
  win.hear({ ...answer, data: { sv: 1, type: 'exit' } })
  expect(heard).not.toHaveBeenCalled()
  win.hear(answer)
  expect(heard).toHaveBeenCalledWith(false)
})

test('맵 밖에서는 아무것도 하지 않는다', () => {
  const win = fakeWindow()
  const send = win.parent.postMessage
  win.parent = win
  askMusic(vi.fn(), win)
  expect(send).not.toHaveBeenCalled()
  expect(win.hear).toBeUndefined()
})
