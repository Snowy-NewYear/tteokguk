// 화면 바꾸기: 한 번에 화면 하나만 움직이고 누름을 받는다
// 화면 하나의 모양: { enter(ctx), tap(x, y), update(dt), draw(c) }
export function makeManager(scenes, ctx, { lock = 0.3 } = {}) {
  let current = null
  let wait = 0 // 화면이 막 바뀌었을 때 누름을 무시할 남은 시간. 두 번 눌러도 다음 화면까지 눌리지 않게
  return {
    get current() {
      return current
    },
    go(name) {
      if (!scenes[name]) throw new Error(`없는 화면: ${name}`)
      current = name
      wait = lock
      scenes[name].enter(ctx)
    },
    tap(x, y) {
      if (wait <= 0) scenes[current].tap(x, y)
    },
    update(dt) {
      wait -= dt
      scenes[current].update(dt)
    },
    draw(c) {
      scenes[current].draw(c)
    },
  }
}
