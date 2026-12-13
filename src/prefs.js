// 소리 설정 기억하기: 배경음(bgm)과 효과음(fx)의 켜짐(on)과 크기(v, 0~1)
const KEY = 'tteokguk_sound'
const START = { bgm: { on: true, v: 0.6 }, fx: { on: true, v: 0.8 } }

function browserStore() {
  try {
    return globalThis.localStorage
  } catch {
    return null // 저장을 막아 둔 브라우저
  }
}

export function makePrefs(store = browserStore()) {
  const mine = { bgm: {}, fx: {} } // 이 게임에서 직접 바꾼 것만
  let village = true // 마을에서 배경음을 켜 두었는지
  try {
    const saved = JSON.parse(store.getItem(KEY))
    for (const name of ['bgm', 'fx']) {
      const { on, v } = saved?.[name] ?? {}
      if (typeof on === 'boolean') mine[name].on = on
      if (v >= 0 && v <= 1) mine[name].v = v
    }
  } catch {
    // 저장한 것이 없거나 망가졌으면 처음 값으로
  }
  return {
    get(name) {
      const base = name === 'bgm' ? { ...START.bgm, on: village } : START.fx
      return { ...base, ...mine[name] }
    },
    set(name, change) {
      Object.assign(mine[name], change)
      try {
        store.setItem(KEY, JSON.stringify(mine))
      } catch {
        // 저장이 안 되면 이번에만 쓴다
      }
    },
    // 마을의 배경음 설정을 따른다 (여기서 직접 켜거나 끈 적이 있으면 그것이 먼저)
    follow(on) {
      village = on
    },
  }
}
