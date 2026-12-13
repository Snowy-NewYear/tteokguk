import { expect, test, vi } from 'vitest'
import { makeMusic } from './music.js'

// 소리 장치를 흉내 낸 것
function fake() {
  const made = { gains: [], sources: [] }
  const ctx = {
    destination: {},
    createGain: () => (made.gains.push({ gain: { value: 1 }, connect() {} }), made.gains.at(-1)),
    createBufferSource: () => (made.sources.push({ connect() {}, start: vi.fn() }), made.sources.at(-1)),
    decodeAudioData: async (data) => data,
  }
  return { ctx, made }
}
const wait = () => new Promise((r) => setTimeout(r))

test('한 번만 불러와서 되풀이해 튼다', async () => {
  const { ctx, made } = fake()
  const load = vi.fn(async () => 'song')
  const music = makeMusic('a.mp3', () => ctx, load)
  music.start()
  music.start()
  await wait()
  music.start()
  expect(load).toHaveBeenCalledTimes(1)
  expect(made.sources).toHaveLength(1)
  expect(made.sources[0]).toMatchObject({ buffer: 'song', loop: true })
  expect(made.sources[0].start).toHaveBeenCalledOnce()
})

test('크기를 바꾸면 바로 바뀌고, 0.6이 원래 크기다', async () => {
  const { ctx, made } = fake()
  const music = makeMusic('a.mp3', () => ctx, async () => 'song')
  music.setVolume(0.6)
  music.start()
  expect(made.gains[0].gain.value).toBeCloseTo(1)
  music.setVolume(0.3)
  expect(made.gains[0].gain.value).toBeCloseTo(0.5)
  music.setVolume(0)
  expect(made.gains[0].gain.value).toBe(0)
})

test('꺼 두었으면 불러오지도 않다가 켜면 나온다', async () => {
  const { ctx, made } = fake()
  const load = vi.fn(async () => 'song')
  const music = makeMusic('a.mp3', () => ctx, load)
  music.setVolume(0)
  music.start()
  expect(load).not.toHaveBeenCalled()
  music.setVolume(0.5)
  await wait()
  expect(made.sources).toHaveLength(1)
})

test('불러오지 못하면 다음에 누를 때 다시 해 보고, 소리 장치가 없어도 오류가 없다', async () => {
  const { ctx, made } = fake()
  const load = vi.fn().mockRejectedValueOnce(new Error('끊김')).mockResolvedValue('song')
  const music = makeMusic('a.mp3', () => ctx, load)
  music.start()
  await wait()
  expect(made.sources).toHaveLength(0)
  music.start()
  await wait()
  expect(made.sources).toHaveLength(1)
  expect(() => makeMusic('a.mp3', () => null, load).start()).not.toThrow()
})
