import { expect, test, vi } from 'vitest'
import { SOUNDS, makeSound } from './sound.js'

// 소리 장치를 흉내 낸 것. 무엇을 부르든 받아 주고, 소리를 몇 번 냈는지만 센다
function fakeAudio(state = 'running') {
  const made = { started: 0, count: 0, resumed: 0 }
  const part = () =>
    new Proxy({ start: () => made.started++, connect: (to) => to }, {
      get: (o, key) => o[key] ?? { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, value: 0 },
      set: () => true,
    })
  class Audio {
    constructor() {
      made.count++
      this.state = state
      this.currentTime = 0
      this.sampleRate = 100
      this.destination = {}
    }
    suspend() {
      this.state = 'suspended'
      return Promise.resolve()
    }
    resume() {
      made.resumed++
      return Promise.reject(new Error('막힘'))
    }
    createBuffer() {
      return { getChannelData: () => new Float32Array(10) }
    }
    createGain = part
    createOscillator = part
    createBiquadFilter = part
    createBufferSource = part
    createDynamicsCompressor = part
  }
  return { Audio, made }
}

test('정한 소리 일곱 가지가 모두 소리를 낸다', () => {
  expect(Object.keys(SOUNDS).sort()).toEqual(['chop', 'cough', 'flip', 'liquid', 'plate', 'powder', 'thump'])
  for (const name of Object.keys(SOUNDS)) {
    const { Audio, made } = fakeAudio()
    const sound = makeSound(Audio)
    sound.unlock()
    sound.play(name)
    expect(made.started, name).toBeGreaterThan(0)
  }
})

test('처음 누르기 전에는 소리 장치를 만들지 않고 조용하다', () => {
  const { Audio, made } = fakeAudio()
  const sound = makeSound(Audio)
  sound.play('plate')
  expect(made.count).toBe(0)
  sound.unlock()
  sound.unlock()
  expect(made.count).toBe(1)
})

test('아직 막혀 있으면 깨워 보고, 안 깨어나면 조용히 넘어간다', () => {
  const { Audio, made } = fakeAudio('suspended')
  const sound = makeSound(Audio)
  sound.unlock()
  sound.play('plate')
  expect(made.resumed).toBe(1)
  expect(made.started).toBe(0)
})

test('소리를 못 쓰는 곳이나 모르는 이름에서도 오류가 나지 않는다', () => {
  const broken = vi.fn(() => {
    throw new Error('소리 장치 없음')
  })
  for (const Audio of [undefined, broken]) {
    const sound = makeSound(Audio)
    expect(() => {
      sound.unlock()
      sound.play('plate')
    }).not.toThrow()
  }
  const { Audio } = fakeAudio()
  const sound = makeSound(Audio)
  sound.unlock()
  expect(() => sound.play('없는 소리')).not.toThrow()
})

test('꺼 두면 소리를 내지 않고, 다른 앱으로 가면 장치를 재운다', () => {
  const { Audio, made } = fakeAudio()
  const sound = makeSound(Audio)
  sound.unlock()
  sound.setVolume(0)
  sound.play('plate')
  expect(made.started).toBe(0)
  sound.setVolume(0.5)
  sound.play('plate')
  expect(made.started).toBeGreaterThan(0)
  sound.setHidden(true)
  expect(sound.context().state).toBe('suspended')
  sound.setHidden(false)
  expect(made.resumed).toBe(1)
})

test('누르기 전에 크기를 바꾸거나 숨겨도 오류가 없다', () => {
  const sound = makeSound(fakeAudio().Audio)
  sound.setVolume(0.3)
  sound.setHidden(true)
  sound.setHidden(false)
  expect(sound.context()).toBe(null)
})
