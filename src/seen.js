// 게임 방법(튜토리얼)을 본 적이 있는지 기억하기. 처음 하는 사람에게만 시작할 때 자동으로 보여 준다
const KEY = 'tteokguk_seen_help'

function browserStore() {
  try {
    return globalThis.localStorage
  } catch {
    return null // 저장을 막아 둔 브라우저
  }
}

export function makeSeen(store = browserStore()) {
  let seen = false // 저장이 안 되는 브라우저에서도 이번 판 동안은 기억한다
  try {
    seen = store.getItem(KEY) === '1'
  } catch {
    // 저장한 것이 없으면 처음
  }
  return {
    has: () => seen,
    mark() {
      seen = true
      try {
        store.setItem(KEY, '1')
      } catch {
        // 저장이 안 되면 이번에만 기억한다
      }
    },
  }
}
