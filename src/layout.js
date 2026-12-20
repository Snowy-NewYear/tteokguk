// 버튼과 접시의 자리 (1920x1080 기준, 확정한 시안 그대로)
import { BROTHS, LIQUIDS, POWDERS, TOPPINGS } from './config.js'

export const NEXT_BTN = { x: 1622, y: 632, w: 274, h: 128 }

// 국물: 버튼이 한 줄뿐이라 아래 판을 낮게(216) 쓴다. 버튼은 원목 테두리 아래 빈 곳의 가운데
export const BROTH_PANEL = 216
export const BROTH_BTN = BROTHS.map(({ id }, i) => ({ id, x: 240 + i * 496, y: 912, w: 448, h: 144 }))

// 고명: 여섯 개씩 두 줄 (시안 docs/mockups/13-tray-12.png)
export const TOP_BTN = TOPPINGS.map(({ id }, i) => ({
  id,
  x: 24 + (i % 6) * 314,
  y: 836 + Math.floor(i / 6) * 124,
  w: 300,
  h: 104,
}))

// 반죽: 한 줄에 고르게 나눠 놓는다 (왼쪽에는 "가루", "액체" 글씨)
const row = (items, y) => {
  const gap = 14
  const w = (1676 - gap * (items.length - 1)) / items.length
  return items.map(({ id }, i) => ({ id, x: 220 + i * (w + gap), y, w, h: 104 }))
}
export const POWDER_BTN = row(POWDERS, 836)
export const LIQUID_BTN = row(LIQUIDS, 960)

// ── 쟁반 위의 접시 ──
// 고른 개수마다 접시 크기(배)와 줄마다 놓는 개수
const TRAY = [
  [1, []],
  [1.6, [1]],
  [1.45, [2]],
  [1.3, [1, 2]],
  [1.3, [2, 2]],
  [1.15, [3, 2]],
  [1.15, [3, 3]],
  [1, [4, 3]],
  [1, [4, 4]],
  [0.92, [3, 3, 3]],
  [0.92, [3, 4, 3]],
  // 11~12개 (수제비 재료가 늘어서 더함. 시안 mock_hidden.py)
  [0.84, [4, 4, 3]],
  [0.84, [4, 4, 4]],
]
const CENTER = { x: 952, y: 416 } // 쟁반 안쪽의 가운데

// 고른 순서대로 놓일 자리 [{x, y, k}]. (x, y)는 접시 가운데, k는 크기. 각 줄은 쟁반 가운데에 맞춘다
export function trayLayout(n) {
  const [k, rows] = TRAY[n]
  const dx = 262 * k + (n >= 2 && n <= 4 ? 56 : n > 10 ? 22 : 26)
  const dy = 195 * k + (n < 9 ? 24 : n > 10 ? 4 : 8)
  return rows.flatMap((count, j) =>
    Array.from({ length: count }, (_, i) => ({
      x: CENTER.x + (i - (count - 1) / 2) * dx,
      y: CENTER.y + (j - (rows.length - 1) / 2) * dy,
      k,
    })),
  )
}

// 시식 화면의 "다시 만들기" 버튼
export const RESTART_BTN = { x: 1545, y: 894, w: 340, h: 132 }
// 그 왼쪽의 "나가기" 버튼: 마을로 간다 (맵에서 들어왔을 때만)
export const EXIT_BTN = { x: 1290, y: 894, w: 230, h: 132 }
