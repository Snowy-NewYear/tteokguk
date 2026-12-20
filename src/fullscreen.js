// 휴대폰에서 화면을 처음 누를 때 전체화면으로 바꾸고 가로로 잠근다 (윷놀이와 같은 방법, 수정 요청 2026-12-20)
// 브라우저 규칙상 들어오자마자는 안 되고, 사람이 한 번 눌러야 한다.
// 마을(맵) 안에서는 마을이 대신 해 주므로(village.js의 askOrientation) 주소로 바로 열었을 때만 쓴다.
// 아이폰 사파리는 웹페이지 전체화면이 없어서 아무 일도 하지 않는다. 대신 main.js가 세로 화면에서 게임을 돌려 그린다

const MAX_TRIES = 3

// 누를 때마다 부를 함수를 만든다
export function createFullscreen(win = window) {
  let done = false
  let tries = 0
  return async function tap() {
    const root = win.document.documentElement
    if (done || tries >= MAX_TRIES || !root.requestFullscreen || win.document.fullscreenElement) return
    if (!win.matchMedia?.('(pointer: coarse)').matches) return // PC
    if (win.matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches) return // 홈 화면에서 연 앱
    tries++
    try {
      await root.requestFullscreen({ navigationUI: 'hide' })
      done = true // 한 번 성공하면, 사용자가 나가더라도 다시 강요하지 않는다
    } catch {
      return
    }
    try {
      await win.screen.orientation.lock('landscape')
    } catch {
      // 잠글 수 없는 기기에서는 돌려 그리는 것(main.js)으로 충분하다
    }
  }
}
