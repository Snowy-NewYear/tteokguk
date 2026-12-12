// 게임 시계: 지난 화면부터 몇 초가 흘렀는지 알려 준다
// 다른 앱으로 가 있거나 안내가 떠 있는 동안은 멈춘다
const MAX = 0.25 // 잠깐 멈칫했을 때 한 번에 흐를 수 있는 최대 시간(초)

export function makeClock() {
  let last = null
  let paused = false
  return {
    tick(now) {
      if (paused) return 0
      const dt = last === null ? 0 : Math.min(MAX, (now - last) / 1000)
      last = now
      return dt
    },
    pause() {
      paused = true
      last = null
    },
    resume() {
      paused = false
    },
  }
}
