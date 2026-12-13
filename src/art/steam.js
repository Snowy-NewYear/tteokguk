// 그릇 위로 올라가는 뭉게김 (시안: art-src/gif_taste.py의 steam 그대로)
// 얼굴을 가리지 않게 큰 김은 양옆으로 벌어지고 가운데 김은 짧다
const W = 192
const H = 108
const STEP = 0.12 // 김 모양이 바뀌는 간격(초)
const LOOP = 24 // 한 바퀴 도는 장면 수
// 시작 x, y, 옆으로, 위로, 시작 때, 크기
const PUFF = [
  [77, 74, -13, 40, 0, 4.6],
  [83, 72, -12, 34, 0.36, 4],
  [75, 76, -8, 30, 0.7, 3.6],
  [117, 74, 13, 40, 0.18, 4.6],
  [111, 72, 12, 34, 0.54, 4],
  [119, 76, 8, 30, 0.86, 3.6],
  [93, 70, -3, 13, 0.1, 2.8],
  [101, 70, 3, 13, 0.6, 2.8],
]

export function makeSteam() {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  let shown = ''
  // middle이 false면 숟가락을 가리지 않게 가운데 김을 뺀다
  return (time, middle) => {
    const n = Math.floor(time / STEP) % LOOP
    const key = `${n}${middle}`
    if (key === shown) return canvas
    shown = key
    const white = new Float32Array(W * H)
    const shade = new Float32Array(W * H)
    const disc = (map, cx, cy, r, v) => {
      for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(H - 1, cy + r); y++) {
        for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(W - 1, cx + r); x++) {
          if ((x - cx) ** 2 + ((y - cy) * 1.15) ** 2 <= r * r) map[y * W + x] = Math.max(map[y * W + x], v)
        }
      }
    }
    for (const [x, y, dx, up, start, r] of middle ? PUFF : PUFF.slice(0, 6)) {
      const p = (n / LOOP + start) % 1
      const cx = x + dx * p + 1.2 * Math.sin(p * 9 + start * 7)
      const cy = y - up * p
      const q = r * (0.45 + 0.55 * Math.sin(Math.PI * Math.min(p * 1.15 + 0.12, 1)))
      const v = (Math.ceil(Math.min(p * 6 + 0.3, 1) * (1 - p) ** 0.7 * 5) / 5) * 0.8
      // 큰 동그라미 하나와 작은 동그라미 둘 = 뭉게뭉게
      for (const [ox, oy, k] of [[0, 0, 1], [-0.75, 0.35, 0.65], [0.7, 0.45, 0.6]]) {
        disc(white, cx + ox * q, cy + oy * q, q * k, v)
        disc(shade, cx + ox * q, cy + oy * q + 1, q * k, v)
      }
    }
    const img = c.createImageData(W, H)
    for (let i = 0; i < W * H; i++) {
      const on = white[i] > 0
      img.data.set(on ? [255, 255, 255, white[i] * 255] : [204, 196, 216, shade[i] * 204], i * 4)
    }
    c.putImageData(img, 0, 0)
    return canvas
  }
}
