// 효과음. 소리 파일 없이 브라우저가 그 자리에서 만든다
// 소리가 안 나도 게임은 똑같이 할 수 있어야 하므로, 문제가 생기면 조용히 넘어간다

// 크기가 커졌다 작아지는 모양. attack = 커지는 시간
function shape(a, out, t, dur, gain, attack) {
  const g = a.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  g.connect(out)
  return g
}

// 음이 있는 소리. 높이가 from에서 to로 변한다
function tone(a, out, t, { from, to = from, dur, gain, attack = 0.004, type = 'sine' }) {
  const o = a.createOscillator()
  o.type = type
  o.frequency.setValueAtTime(from, t)
  o.frequency.exponentialRampToValueAtTime(to, t + dur)
  o.connect(shape(a, out, t, dur, gain, attack))
  o.start(t)
  o.stop(t + dur + 0.02)
}

// 바람 같은 "치익" 소리를 걸러서 쓴다. freq 근처의 소리만 남긴다
const noises = new WeakMap()
function noise(a, out, t, { freq, to = freq, q = 1, dur, gain, attack = 0.003, type = 'bandpass' }) {
  if (!noises.has(a)) {
    const buffer = a.createBuffer(1, a.sampleRate, a.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    noises.set(a, buffer)
  }
  const n = a.createBufferSource()
  n.buffer = noises.get(a)
  const f = a.createBiquadFilter()
  f.type = type
  f.Q.value = q
  f.frequency.setValueAtTime(freq, t)
  f.frequency.exponentialRampToValueAtTime(to, t + dur)
  n.connect(f)
  f.connect(shape(a, out, t, dur, gain, attack))
  n.start(t, Math.random() * 0.4, dur + 0.02)
}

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

export const SOUNDS = {
  // 톡: 접시 놓기
  plate(a, out, t) {
    tone(a, out, t, { from: 1250, to: 900, dur: 0.09, gain: 0.35 })
    tone(a, out, t, { from: 2900, to: 2500, dur: 0.05, gain: 0.12 })
    tone(a, out, t, { from: 260, to: 170, dur: 0.06, gain: 0.4 })
  },
  // 사락: 가루
  powder(a, out, t) {
    noise(a, out, t, { freq: 5200, to: 3800, q: 0.8, dur: 0.17, gain: 0.51, attack: 0.05 })
    noise(a, out, t + 0.13, { freq: 4600, to: 3000, q: 0.8, dur: 0.24, gain: 0.61, attack: 0.07 })
  },
  // 쪼르륵: 액체 붓기. 물방울 소리를 이어 붙인다
  liquid(a, out, t) {
    const drops = [520, 640, 560, 740, 660, 850, 760, 960]
    drops.forEach((from, i) => tone(a, out, t + i * 0.052, { from, to: from * 1.5, dur: 0.07, gain: 0.43, attack: 0.012 }))
    noise(a, out, t, { freq: 900, to: 1500, q: 1.2, dur: 0.45, gain: 0.22, attack: 0.08 })
  },
  // 쿵: 떡메
  thump(a, out, t) {
    tone(a, out, t, { from: 150, to: 52, dur: 0.2, gain: 0.95 })
    tone(a, out, t, { from: 320, to: 120, dur: 0.07, gain: 0.35, type: 'triangle' })
    noise(a, out, t, { freq: 700, to: 250, q: 0.7, dur: 0.08, gain: 0.45 })
  },
  // 찰싹: 떡 뒤집기. 젖은 손으로 떡을 치듯
  flip(a, out, t) {
    noise(a, out, t, { freq: 3000, to: 1800, q: 0.5, dur: 0.045, gain: 1.1, attack: 0.001 })
    noise(a, out, t + 0.012, { freq: 1100, to: 800, q: 2, dur: 0.06, gain: 0.9, attack: 0.002 })
    tone(a, out, t, { from: 520, to: 240, dur: 0.05, gain: 0.35, type: 'triangle' })
  },
  // 촥: 떡 썰기
  chop(a, out, t) {
    noise(a, out, t, { freq: 4200, to: 2400, q: 0.7, dur: 0.07, gain: 0.95, attack: 0.008 })
    noise(a, out, t + 0.03, { freq: 1300, q: 1.5, dur: 0.045, gain: 0.85 })
    tone(a, out, t + 0.03, { from: 420, to: 230, dur: 0.05, gain: 0.57, type: 'triangle' })
  },
  // 켈록: 기침 한 번 (두 마디)
  cough(a, out, t) {
    const open = [[700, 1], [1700, 0.8], [2900, 0.3]]
    const closed = [[540, 1], [1050, 0.6], [2500, 0.2]]
    burst(a, out, t, { from: 460, to: 260, dur: 0.15, breath: 0.75, growl: 1.8, rough: 52, mouth: open })
    burst(a, out, t + 0.18, { from: 330, to: 200, dur: 0.13, breath: 0.45, growl: 1.2, rough: 46, mouth: closed })
  },
}

export function makeSound(Audio = globalThis.AudioContext ?? globalThis.webkitAudioContext) {
  let a = null
  let out
  return {
    // 브라우저는 사람이 누르기 전에는 소리를 막는다. 누를 때마다 불러서 깨워 둔다
    unlock() {
      try {
        if (!a) {
          a = new Audio()
          const volume = a.createGain()
          volume.gain.value = 0.6
          out = a.createDynamicsCompressor() // 소리가 겹쳐도 찢어지지 않게
          volume.connect(out)
          out.connect(a.destination)
          out = volume
        }
        if (a.state !== 'running') a.resume().catch(() => {})
      } catch {
        a = null
      }
    },
    play(name) {
      try {
        if (a?.state === 'running') SOUNDS[name]?.(a, out, a.currentTime)
      } catch {
        // 소리만 빠지고 게임은 계속된다
      }
    },
  }
}
