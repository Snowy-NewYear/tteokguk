// 누르기. 손가락과 마우스 모두 "눌린 순간" 한 번만 받는다
// onMove, onUp은 누른 채로 끌 때 쓴다 (설정 창의 손잡이)
export function listenTaps(target, onTap, onMove, onUp) {
  let finger = null // 처음 누른 손가락만 따라간다
  target.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return // 마우스 오른쪽 버튼은 무시
    e.preventDefault()
    finger ??= e.pointerId
    onTap(e.clientX, e.clientY)
  })
  // 게임 밖으로 끌고 나가도 따라가게 창 전체에서 듣는다
  window.addEventListener('pointermove', (e) => e.pointerId === finger && onMove(e.clientX, e.clientY))
  for (const type of ['pointerup', 'pointercancel']) {
    window.addEventListener(type, (e) => {
      if (e.pointerId !== finger) return
      finger = null
      onUp()
    })
  }
}
