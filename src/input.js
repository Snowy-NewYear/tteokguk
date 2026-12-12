// 누르기. 손가락과 마우스 모두 "눌린 순간" 한 번만 받는다
export function listenTaps(target, onTap) {
  target.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return // 마우스 오른쪽 버튼은 무시
    e.preventDefault()
    onTap(e.clientX, e.clientY)
  })
}
