// 화면 크기 맞추기: 게임은 늘 1920x1080으로 그리고, 실제 화면에 맞게 키우거나 줄인다
export const W = 1920
export const H = 1080

// 비율을 지키면서 가운데에 놓기
export function fit(winW, winH) {
  const scale = Math.min(winW / W, winH / H)
  return { scale, x: (winW - W * scale) / 2, y: (winH - H * scale) / 2 }
}

// 실제 화면에서 누른 자리 → 게임 좌표
export const toStage = (f, clientX, clientY) => ({
  x: (clientX - f.x) / f.scale,
  y: (clientY - f.y) / f.scale,
})

// "가로로 돌려 주세요"를 띄울지. 돌릴 수 있는 터치 기기에서만
export const needTurn = (winW, winH, touch) => touch && winH > winW

// 버튼을 얼마나 줄여 보일지: 휴대폰에서는 버튼이 너무 커 보여서 65%로 줄인다 (PC와 태블릿은 그대로)
export const buttonScale = (winW, winH, touch) => (touch && Math.min(winW, winH) < 500 ? 0.65 : 1)
