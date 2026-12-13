// 기침 소리 후보 다섯 가지 (게임 아님). 듣는 화면: art-src/sounds.html
const buffers = new WeakMap()
// hold = 같은 값을 몇 번 이어 쓸지. 1이면 부드러운 숨소리, 크면 옛날 게임기 같은 거친 소리
function hiss(a, hold = 1) {
  if (!buffers.has(a)) buffers.set(a, {})
  const made = buffers.get(a)
  if (!made[hold]) {
    const b = a.createBuffer(1, a.sampleRate, a.sampleRate)
    const d = b.getChannelData(0)
    let v = 0
    for (let i = 0; i < d.length; i++) {
      if (i % hold === 0) v = hold === 1 ? Math.random() * 2 - 1 : Math.random() < 0.5 ? -1 : 1
      d[i] = v
    }
    made[hold] = b
  }
  const n = a.createBufferSource()
  n.buffer = made[hold]
  n.loop = true
  return n
}
// points = [[시각, 값], ...]을 이어서 움직인다
function follow(param, t, points) {
  param.setValueAtTime(points[0][1], t)
  for (const [at, v] of points) param.linearRampToValueAtTime(v, t + at)
}
// 말소리 한 마디. 입 모양(mouth: 울리는 높이가 시간에 따라 변한다)으로 "콜", "켁" 같은 소리를 만든다
function say(a, out, t, { env, pitch, mouth, voice = 1, breath = 1, crack = 0 }) {
  const end = env.at(-1)[0]
  const all = a.createGain()
  follow(all.gain, t, env)
  all.connect(out)
  const throat = a.createOscillator()
  throat.type = 'sawtooth'
  follow(throat.frequency, t, pitch)
  const air = hiss(a)
  const v = a.createGain()
  v.gain.value = voice
  const b = a.createGain()
  b.gain.value = breath
  throat.connect(v)
  air.connect(b)
  if (crack) { // 목이 갈라지는 떨림
    const shake = a.createOscillator()
    shake.type = 'square'
    shake.frequency.value = crack
    const depth = a.createGain()
    depth.gain.value = voice * 0.5
    shake.connect(depth).connect(v.gain)
    shake.start(t)
    shake.stop(t + end)
  }
  for (const [points, gain, q] of mouth) {
    const f = a.createBiquadFilter()
    f.type = 'bandpass'
    f.Q.value = q
    follow(f.frequency, t, points)
    const g = a.createGain()
    g.gain.value = gain
    v.connect(f)
    b.connect(f)
    f.connect(g).connect(all)
  }
  throat.start(t)
  throat.stop(t + end)
  air.start(t, Math.random() * 0.5)
  air.stop(t + end)
}
// 입천장에서 터지는 "ㅋ"
function k(a, out, t, freq, gain, dur = 0.03) {
  const n = hiss(a)
  const f = a.createBiquadFilter()
  f.type = 'bandpass'
  f.frequency.value = freq
  f.Q.value = 1
  const g = a.createGain()
  g.gain.setValueAtTime(gain, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  n.connect(f).connect(g).connect(out)
  n.start(t, Math.random() * 0.5)
  n.stop(t + dur)
}

// 1. 사람이 입으로 "콜록!" 하고 말하듯 또렷하게
function kollok(a, out, t) {
  k(a, out, t, 1500, 1.6)
  say(a, out, t + 0.02, {
    env: [[0, 0], [0.01, 1.5], [0.07, 1.2], [0.1, 0.5], [0.115, 0.25], [0.13, 1.1], [0.19, 0.9], [0.2, 0]],
    pitch: [[0, 400], [0.09, 330], [0.13, 350], [0.2, 250]],
    mouth: [[[[0, 560], [0.1, 380], [0.14, 520], [0.2, 500]], 1, 6], [[[0, 900], [0.1, 1250], [0.14, 950], [0.2, 1150]], 0.8, 7], [[[0, 2800], [0.2, 2700]], 0.25, 8]],
    voice: 0.9, breath: 0.6,
  })
  k(a, out, t + 0.222, 1300, 0.35, 0.02)
}
// 2. 짧고 마른 "켁, 켁"
function kek(a, out, t) {
  for (const [d, s] of [[0, 1], [0.15, 0.8]]) {
    k(a, out, t + d, 2400, 2.2 * s, 0.025)
    say(a, out, t + d + 0.012, {
      env: [[0, 0], [0.006, 2 * s], [0.05, 1.2 * s], [0.065, 0]],
      pitch: [[0, 480], [0.065, 330]],
      mouth: [[[[0, 720], [0.065, 560]], 1, 4], [[[0, 1900], [0.065, 2100]], 0.9, 5], [[[0, 3100], [0.065, 3000]], 0.4, 5]],
      voice: 0.6, breath: 1.3, crack: 95,
    })
  }
}
// 3. 숨을 "흡" 들이마셨다가 "커헉!"
function keoheok(a, out, t) {
  say(a, out, t, {
    env: [[0, 0], [0.08, 0.35], [0.1, 0]], pitch: [[0, 200], [0.1, 200]],
    mouth: [[[[0, 900], [0.1, 1900]], 1, 2]], voice: 0, breath: 1,
  })
  k(a, out, t + 0.12, 1700, 2.2, 0.04)
  say(a, out, t + 0.13, {
    env: [[0, 0], [0.008, 2.2], [0.06, 1.1], [0.09, 0.6], [0.11, 1.5], [0.2, 0.3], [0.24, 0]],
    pitch: [[0, 330], [0.1, 260], [0.24, 170]],
    mouth: [[[[0, 680], [0.24, 560]], 1, 3], [[[0, 1250], [0.24, 1100]], 0.8, 3], [[[0, 2700], [0.24, 2500]], 0.35, 4]],
    voice: 0.45, breath: 1.5, crack: 60,
  })
}
// 4. 도트 게임에서 나는 기침
function retro(a, out, t) {
  for (const [d, s, hold] of [[0, 1, 14], [0.13, 0.75, 20]]) {
    const n = hiss(a, hold)
    const g = a.createGain()
    ;[0.5, 0.36, 0.24, 0.13, 0.05].forEach((v, i) => g.gain.setValueAtTime(v * s, t + d + i * 0.02))
    g.gain.setValueAtTime(0, t + d + 0.1)
    n.connect(g).connect(out)
    n.start(t + d)
    n.stop(t + d + 0.11)
    const o = a.createOscillator()
    o.type = 'square'
    ;[520, 430, 350, 280, 220].forEach((f, i) => o.frequency.setValueAtTime(f * (s + 0.1), t + d + i * 0.02))
    const og = a.createGain()
    og.gain.value = 0.16 * s
    o.connect(og).connect(out)
    o.start(t + d)
    o.stop(t + d + 0.09)
  }
}
// 5. 목소리 없이 숨으로만 "콜록콜록"
function whisper(a, out, t) {
  for (const [d, s, low] of [[0, 1, 1], [0.1, 0.6, 0.82], [0.22, 0.85, 1], [0.32, 0.5, 0.82]]) {
    k(a, out, t + d, 2000 * low, 1.8 * s, 0.02)
    say(a, out, t + d + 0.008, {
      env: [[0, 0], [0.005, 3 * s], [0.03, 1.5 * s], [0.075, 0]],
      pitch: [[0, 300], [0.075, 220]],
      mouth: [[[[0, 800 * low], [0.075, 600 * low]], 1, 3], [[[0, 1500 * low], [0.075, 1200 * low]], 0.8, 3], [[[0, 3000], [0.075, 2600]], 0.3, 3]],
      voice: 0.12, breath: 1.4,
    })
  }
}

// [이름, 설명, 소리, 크기 맞추기]
export const COUGHS = [
  ['1', '콜록! 말하듯 또렷하게', kollok, 0.75],
  ['2', '켁, 켁! 짧고 마르게', kek, 0.45],
  ['3', '흡… 커헉! 크게', keoheok, 0.38],
  ['4', '도트 게임 같은 기침', retro, 0.28],
  ['5', '콜록콜록! 숨소리로만', whisper, 0.4],
]
