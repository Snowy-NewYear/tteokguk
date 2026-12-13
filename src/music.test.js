import { expect, test, vi } from 'vitest'
import { makeMusic } from './music.js'

// 음악 재생기를 흉내 낸 것
function fake(blocked = false) {
  const made = []
  class Audio {
    constructor(url) {
      this.url = url
      this.paused = true
      made.push(this)
    }
    play() {
      if (blocked) return Promise.reject(new Error('막힘'))
      this.paused = false
      return Promise.resolve()
    }
    pause() {
      this.paused = true
    }
  }
  return { Audio, made }
}

test('시작하면 되풀이해서 나오고, 여러 번 불러도 한 곡만 나온다', () => {
  const { Audio, made } = fake()
  const music = makeMusic('a.mp3', Audio)
  expect(made).toHaveLength(0)
  music.start()
  music.start()
  expect(made).toHaveLength(1)
  expect(made[0]).toMatchObject({ url: 'a.mp3', loop: true, paused: false })
  expect(made[0]).not.toHaveProperty('volume') // 아이폰은 이 값을 무시해서, 파일 자체를 작게 만들어 쓴다
})

test('다른 앱으로 가면 멈추고 돌아오면 이어진다', () => {
  const { Audio, made } = fake()
  const music = makeMusic('a.mp3', Audio)
  music.setHidden(true)
  music.setHidden(false)
  expect(made).toHaveLength(0) // 시작하기 전에는 돌아와도 나오지 않는다
  music.start()
  music.setHidden(true)
  expect(made[0].paused).toBe(true)
  music.start()
  expect(made[0].paused).toBe(true)
  music.setHidden(false)
  expect(made[0].paused).toBe(false)
})

test('마을에서 배경음을 꺼 두었으면 나오지 않는다', () => {
  const { Audio, made } = fake()
  const music = makeMusic('a.mp3', Audio)
  music.start()
  music.setOn(false)
  expect(made[0].paused).toBe(true)
  music.start()
  expect(made[0].paused).toBe(true)
})

test('막혀 있거나 음악을 못 쓰는 곳에서도 오류가 나지 않는다', async () => {
  const broken = vi.fn(() => {
    throw new Error('없음')
  })
  for (const Audio of [fake(true).Audio, undefined, broken]) {
    const music = makeMusic('a.mp3', Audio)
    expect(() => {
      music.start()
      music.setHidden(true)
    }).not.toThrow()
  }
  await Promise.resolve()
})
