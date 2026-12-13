// bowlPlan대로 완성 떡국 그림을 만든다. 크게 겹쳐 그린 뒤 도트로 줄인다 (한 판에 한 번만)
const W = 1155
const H = 1013
const DOTS = 116 // 그릇 너비(칸). 화면에서는 한 칸을 5px로 키운다
const FAR = 4000 // 그림자만 쓰려고 그림을 화면 밖에 그릴 때의 거리

// 떡 색이 국물에 배어나는 정도
const SOUP = { buldak: 'rgb(255,218,194)', honey: 'rgb(255,246,224)' }

function sheet(w, h) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  return canvas.getContext('2d', { willReadFrequently: true })
}

// 언제나 같은 순서로 나오는 무작위 수. 그릇을 다시 그려도 모습이 같다
function dice(seed) {
  let a = seed
  return (min, max) => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return min + (((t ^ (t >>> 14)) >>> 0) / 4294967296) * (max - min)
  }
}

// 그림에 색을 곱한다 (투명한 곳은 그대로 투명)
function tinted(img, colors) {
  const c = sheet(img.width, img.height)
  c.drawImage(img, 0, 0)
  c.globalCompositeOperation = 'multiply'
  for (const color of colors) {
    c.fillStyle = color
    c.fillRect(0, 0, img.width, img.height)
  }
  c.globalCompositeOperation = 'destination-in'
  c.drawImage(img, 0, 0)
  return c.canvas
}

// 그림의 흐린 그림자만 그린다. 모든 브라우저에서 되는 shadowBlur를 쓴다
function shadowOnly(c, color, blur, draw) {
  c.save()
  c.shadowColor = color
  c.shadowBlur = blur * 2
  c.shadowOffsetX = FAR
  c.translate(-FAR, 0)
  draw()
  c.restore()
}

// 그림자를 깔고 (cx, cy)를 가운데로 얹는다. alpha가 1보다 작으면 국물에 푹 잠긴 떡
function drop(c, img, cx, cy, dark, dy, blur, alpha = 1) {
  const x = Math.trunc(cx - img.width / 2)
  const y = Math.trunc(cy - img.height / 2)
  shadowOnly(c, `rgba(110,70,40,${(dark / 255) * alpha})`, blur, () => c.drawImage(img, x, y + dy))
  c.globalAlpha = alpha
  c.drawImage(img, x, y)
  c.globalAlpha = 1
}

// 아래쪽이 국물에 잠긴 것처럼: 세로줄마다 맨 아래 part 만큼 국물색을 입히고 끝을 흐린다
function soaked(img, color, part, mix) {
  const { width: w, height: h } = img
  const c = sheet(w, h)
  c.drawImage(img, 0, 0)
  const data = c.getImageData(0, 0, w, h)
  const px = data.data
  for (let x = 0; x < w; x++) {
    let bottom = h - 1
    while (bottom >= 0 && px[(bottom * w + x) * 4 + 3] <= 60) bottom--
    for (let y = bottom; y >= 0; y--) {
      const k = 1 - (bottom - y) / (h * part)
      if (k <= 0) break
      const i = (y * w + x) * 4
      if (px[i + 3] <= 60) continue
      for (let n = 0; n < 3; n++) px[i + n] += (color[n] - px[i + n]) * k * mix
      px[i + 3] *= 1 - Math.min(Math.max(k * 1.6 - 0.6, 0), 1) * mix
    }
  }
  c.putImageData(data, 0, 0)
  return c.canvas
}

// 떡 하나: 크기, 뒤집기, 기울기, 두께
function tteokPiece(img, { scale, flip, rot, thick }) {
  const w = Math.trunc(img.width * scale)
  const top = sheet(w, w)
  top.translate(w / 2, w / 2)
  top.rotate((-rot * Math.PI) / 180)
  top.scale(flip ? -1 : 1, 1)
  top.drawImage(img, -w / 2, -w / 2, w, w)
  const c = sheet(w, w + thick + 2)
  const side = tinted(top.canvas, ['rgb(219,204,189)']) // 옆면은 조금 어둡게
  for (let y = thick; y > 0; y -= 2) c.drawImage(side, 0, y)
  c.drawImage(top.canvas, 0, 0)
  return c.canvas
}

// 국물 변화: 녹은 치즈, 김치 국물, 카다이프 가닥
function brothExtras(c, plan) {
  const oval = (x, y, rx, ry, color) => {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2)
    c.fill()
  }
  const rnd = dice(4)
  const scatter = (n, put) => {
    for (let i = 0; i < n; i++) {
      const t = rnd(0, Math.PI * 2)
      const q = Math.sqrt(rnd(0.12, 1))
      put(577 + 470 * q * Math.cos(t), 455 + 255 * q * Math.sin(t))
    }
  }
  if (plan.cheese) {
    for (const [x, y, w] of [[720, 560, 190], [900, 430, 120], [420, 300, 130]]) {
      shadowOnly(c, 'rgba(255,240,186,0.59)', 9, () => oval(x, y, w, w * 0.3, '#fff'))
      shadowOnly(c, 'rgba(255,247,214,0.67)', 9, () => oval(x + w * 0.1, y + w * 0.12, w * 0.7, w * 0.24, '#fff'))
    }
  }
  if (plan.kimchi) {
    scatter(26, (x, y) => {
      const r = rnd(5, 13)
      oval(x, y, r, r * 0.6, 'rgba(226,92,44,0.67)')
    })
  }
  if (plan.kadaif) {
    c.strokeStyle = 'rgba(222,160,70,0.9)'
    c.lineWidth = 7
    scatter(22, (x, y) => {
      const t = rnd(0, Math.PI)
      c.beginPath()
      c.moveTo(x, y)
      c.lineTo(x + 46 * Math.cos(t), y + 24 * Math.sin(t))
      c.stroke()
    })
  }
}

// 다진 마늘은 떡 사이 국물에 흩어진다
function garlic(c, art) {
  const rnd = dice(9)
  for (let i = 0; i < 64; i++) {
    const t = i * 2.4
    const q = Math.sqrt((i + 2) / 66) * 0.95
    const z = rnd(0.5, 0.75)
    const img = art[`ck_garlic_${i % 4}`]
    const g = sheet(Math.trunc(img.width * z), Math.trunc(img.height * z))
    g.drawImage(img, 0, 0, g.canvas.width, g.canvas.height)
    drop(c, g.canvas, 577 + 490 * q * Math.cos(t), 455 + 270 * q * Math.sin(t), 90, 4, 3)
  }
}

// 가로 DOTS칸 도트로 줄인다. 칸마다 색을 평균 내고, 반쯤 투명한 칸은 없앤다
function toDots(c) {
  const from = c.getImageData(0, 0, W, H).data
  const h = Math.round((H * DOTS) / W)
  const out = sheet(DOTS, h)
  const data = out.createImageData(DOTS, h)
  for (let y = 0; y < h; y++) {
    const y0 = Math.floor((y * H) / h)
    const y1 = Math.floor(((y + 1) * H) / h)
    for (let x = 0; x < DOTS; x++) {
      const x0 = Math.floor((x * W) / DOTS)
      const x1 = Math.floor(((x + 1) * W) / DOTS)
      const sum = [0, 0, 0, 0]
      for (let yy = y0; yy < y1; yy++) {
        for (let xx = x0; xx < x1; xx++) {
          const i = (yy * W + xx) * 4
          const a = from[i + 3]
          for (let n = 0; n < 3; n++) sum[n] += from[i + n] * a
          sum[3] += a
        }
      }
      if (sum[3] / ((y1 - y0) * (x1 - x0)) <= 120) continue
      const i = (y * DOTS + x) * 4
      for (let n = 0; n < 3; n++) data.data[i + n] = sum[n] / sum[3]
      data.data[i + 3] = 255
    }
  }
  out.putImageData(data, 0, 0)
  return out.canvas
}

export function drawBowl(plan, art) {
  const base = sheet(W, H)
  base.drawImage(art[`broth_${plan.broth}`], 0, 0, W, H)

  // 국물 위에 올라가는 것은 따로 그려서 나중에 그릇에 담는다
  const colors = [SOUP[plan.color], plan.kimchi && 'rgb(255,214,178)'].filter(Boolean)
  const c = sheet(W, H)
  c.drawImage(tinted(base.canvas, colors), 0, 0)
  brothExtras(c, plan)
  const px = c.getImageData(500, 560, 200, 80).data
  const soup = [0, 1, 2].map((n) => {
    let sum = 0
    for (let i = n; i < px.length; i += 4) sum += px[i]
    return (sum / (px.length / 4)) * 0.94
  })

  // 푹 잠긴 떡 → 마늘 → 나머지 떡을 뒤에서 앞으로
  const back = (a, b) => a.y - b.y
  const put = (p) => {
    const floats = p.sink === 1
    let img = tteokPiece(art[`tt_${plan.color}_${p.shape}`], { ...p, thick: floats ? p.thick : 0 })
    if (p.sink === 0.8) img = soaked(img, soup, 0.6, 0.8)
    drop(c, img, p.x, p.y, floats ? 95 : 40, 9, 7, p.sink < 0.8 ? p.sink : 1)
  }
  plan.tteok.filter((p) => p.sink < 0.8).sort(back).forEach(put)
  if (plan.garlic) garlic(c, art)
  plan.tteok.filter((p) => p.sink >= 0.8).sort(back).forEach(put)

  // 그릇 밖으로 나간 부분은 잘라 낸다
  c.globalCompositeOperation = 'destination-in'
  c.fillStyle = '#000'
  c.beginPath()
  c.ellipse(577.5, 455.5, 521.5, 298.5, 0, 0, Math.PI * 2)
  c.fill()
  base.drawImage(c.canvas, 0, 0)

  for (const t of plan.toppings) {
    const img = art[`ck_${t.piece}`]
    drop(base, t.soak ? soaked(img, soup, ...t.soak) : img, t.x, t.y, 75, 8, 9)
  }
  return toDots(base)
}
