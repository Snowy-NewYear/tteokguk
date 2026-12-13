// 아직 고르는 중인 소리 후보 (게임 아님). 듣는 화면: art-src/sounds.html
import { noise, tone } from '../src/sound.js'

// 기침 한 마디: 목이 트이며 터지는 숨 + 입 안에서 울리는 거친 숨 + 걸걸한 목소리 조금
// breath 숨소리, growl 목소리, rough 목이 떨리는 빠르기(Hz), mouth 입 모양(울리는 높이들)
function burst(a, out, t, { from, to, dur, breath, growl, rough, mouth }) {
  noise(a, out, t, { freq: 2600, to: 1500, q: 0.5, dur: 0.035, gain: breath * 1.3, attack: 0.002 })
  for (const [freq, share] of mouth) {
    noise(a, out, t + 0.008, { freq, to: freq * 0.8, q: 2.2, dur, gain: breath * share * 2, attack: 0.006 })
    const f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = 3
    f.frequency.value = freq
    const shake = a.createGain() // 목소리를 빠르게 떨어서 걸걸하게
    shake.gain.value = 0.55
    const lfo = a.createOscillator()
    lfo.type = 'square'
    lfo.frequency.setValueAtTime(rough, t)
    lfo.frequency.linearRampToValueAtTime(rough * 0.6, t + dur)
    const depth = a.createGain()
    depth.gain.value = 0.45
    lfo.connect(depth)
    depth.connect(shake.gain)
    lfo.start(t)
    lfo.stop(t + dur + 0.05)
    f.connect(shake)
    shake.connect(out)
    tone(a, f, t + 0.006, { from, to, dur: dur * 0.75, gain: growl * share, attack: 0.008, type: 'sawtooth' })
  }
}

const KOL = [[620, 1], [1250, 0.7], [2900, 0.3]]
const ROK = [[540, 1], [1050, 0.6], [2500, 0.2]]

export const COUGHS = [
  ['가', '콜록! 숨이 터지게', (a, out, t) => {
    burst(a, out, t, { from: 420, to: 280, dur: 0.13, breath: 1, growl: 0.9, rough: 75, mouth: KOL })
    burst(a, out, t + 0.17, { from: 340, to: 220, dur: 0.11, breath: 0.6, growl: 0.5, rough: 65, mouth: ROK })
  }],
  ['나', '켈록! 걸걸하게', (a, out, t) => {
    burst(a, out, t, { from: 460, to: 260, dur: 0.15, breath: 0.75, growl: 1.8, rough: 52, mouth: [[700, 1], [1700, 0.8], [2900, 0.3]] })
    burst(a, out, t + 0.18, { from: 330, to: 200, dur: 0.13, breath: 0.45, growl: 1.2, rough: 46, mouth: ROK })
  }],
  ['다', '콜록콜록! 작고 빠르게', (a, out, t) => {
    ;[0, 0.1, 0.22, 0.32].forEach((d, i) => {
      const strong = i % 2 === 0
      const k = i < 2 ? 1 : 0.8
      burst(a, out, t + d, strong
        ? { from: 520, to: 360, dur: 0.085, breath: 0.95 * k, growl: 0.9 * k, rough: 85, mouth: KOL.map(([f, s]) => [f * 1.15, s]) }
        : { from: 420, to: 290, dur: 0.075, breath: 0.55 * k, growl: 0.5 * k, rough: 75, mouth: ROK.map(([f, s]) => [f * 1.15, s]) })
    })
  }],
]

export const FLIPS = [
  ['가', '찰싹! 손으로 치듯', (a, out, t) => {
    noise(a, out, t, { freq: 3000, to: 1800, q: 0.5, dur: 0.045, gain: 1.1, attack: 0.001 })
    noise(a, out, t + 0.012, { freq: 1100, to: 800, q: 2, dur: 0.06, gain: 0.9, attack: 0.002 })
    tone(a, out, t, { from: 520, to: 240, dur: 0.05, gain: 0.35, type: 'triangle' })
  }],
  ['나', '쩌억~ 척! 쫀득하게', (a, out, t) => {
    // 떡이 떨어지며 늘어나는 소리: 낮은 울림이 올라가며 오돌토돌 끊긴다
    for (let i = 0; i < 6; i++) {
      tone(a, out, t + i * 0.02, { from: 190 + i * 45, to: 260 + i * 60, dur: 0.026, gain: 0.5, type: 'triangle' })
      noise(a, out, t + i * 0.02, { freq: 900 + i * 220, q: 3, dur: 0.018, gain: 0.55 })
    }
    tone(a, out, t + 0.14, { from: 300, to: 130, dur: 0.07, gain: 0.7 })
    noise(a, out, t + 0.14, { freq: 1000, to: 500, q: 0.9, dur: 0.05, gain: 0.7, attack: 0.002 })
  }],
  ['다', '뽁! 말랑하고 귀엽게', (a, out, t) => {
    tone(a, out, t, { from: 280, to: 780, dur: 0.075, gain: 0.6, attack: 0.008 })
    tone(a, out, t + 0.08, { from: 420, to: 190, dur: 0.07, gain: 0.5 })
    noise(a, out, t + 0.08, { freq: 800, q: 1, dur: 0.03, gain: 0.3 })
  }],
]
