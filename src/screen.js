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

// 게임을 오른쪽으로 90도 돌려 그릴지: 세로로 든 터치 기기에서만 (컴퓨터의 좁은 창은 돌리지 않는다)
// (수정 요청 2026-12-20: "가로로 돌려 주세요" 안내 대신 윷놀이처럼 돌려서 보여 준다)
export const needTurn = (winW, winH, touch) => touch && winH > winW

// 돌려 그린 화면에서 누른 자리 → 돌린 게임 화면에서의 자리. winW = 실제 화면 폭
// 오른쪽으로 90도 돌렸으니 화면의 위쪽 끝 → 게임의 왼쪽 끝, 화면의 오른쪽 끝 → 게임의 위쪽 끝
export const unturn = (winW, x, y) => ({ x: y, y: winW - x })

// 간판·판·버튼을 얼마나 줄여 보일지: 휴대폰에서는 너무 커 보여서 70%로 줄인다 (PC와 태블릿은 그대로)
export const uiScaleFor = (winW, winH, touch) => (touch && Math.min(winW, winH) < 500 ? 0.7 : 1)
