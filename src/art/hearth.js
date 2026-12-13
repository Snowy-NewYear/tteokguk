// 시작 화면 솥의 아궁이 불과 김 (맵 떡국 마을의 움직임 그대로, 시안: art-src/mock_start_pot.py)
// 도트 자리로 계산하고 K배로 키워서 칠한다. time은 초
const K = 10
const X = 96 // 솥 한가운데
const FIRE_Y = 88 // 불이 닿는 바닥
const STEAM_Y = 47 // 김이 피어나는 높이

export function drawFire(c, time) {
  const rect = (color, x, y, w, h) => {
    c.fillStyle = color
    c.fillRect(x * K, y * K, w * K, h * K)
  }
  // 옆 자리, 크기, 흔들리는 때 (가운데 불이 크고 양옆이 작다)
  for (const [dx, size, phase] of [[0, 1.04, 0], [-6, 0.715, 1.7], [6, 0.78, 3.1]]) {
    const h = Math.round((7 + 3 * Math.sin(time * 9 + phase * 2)) * size)
    const w = Math.max(2, Math.round(4 * size))
    const core = Math.round(h / 2)
    rect('rgb(236,80,48)', X + dx - w, FIRE_Y - h, w * 2, h)
    if (h > 2) rect('rgb(255,154,60)', X + dx - w + 1, FIRE_Y - h + 2, w * 2 - 2, h - 2)
    rect('rgb(255,226,120)', X + dx - w + 2, FIRE_Y - core, Math.max(1, w * 2 - 4), core)
  }
}

export function drawSteam(c, time) {
  for (let i = 0; i < 8; i++) {
    const p = (time / 2.6 + i / 8) % 1 // 0 피어남 → 1 사라짐
    const r = Math.round(2 + p * 3)
    const x = X + (((i * 3) % 8) - 3.5) * 7 + Math.sin(p * 5 + i * 1.9) * (1 + p * 3)
    const y = STEAM_Y - p * 14
    c.globalAlpha = 0.9 * Math.sin(Math.PI * Math.min(1, p * 1.15))
    for (let dy = -r; dy <= r; dy += 2) {
      for (let dx = -r; dx <= r; dx += 2) {
        const d = dx * dx + dy * dy
        if (d > r * r) continue
        c.fillStyle = dx + dy < -r * 0.3 ? 'rgb(255,255,255)' : d > r * r * 0.55 ? 'rgb(228,220,238)' : 'rgb(255,250,243)'
        c.fillRect(Math.round(x + dx) * K, Math.round(y + dy) * K, 2 * K, 2 * K)
      }
    }
  }
  c.globalAlpha = 1
}
