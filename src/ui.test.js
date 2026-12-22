import { afterEach, expect, it } from 'vitest'
import { corner, lift, midShift, panelTop, plate, setFrame, setUiScale, text, touched, zoom } from './ui.js'

// 크기 바꾸기만 흉내 내는 붓: 그린 자리가 실제로 어디에 놓이는지 계산한다
function brush() {
  let m = { k: 1, x: 0, y: 0 }
  const saved = []
  return {
    save: () => saved.push({ ...m }),
    restore: () => (m = saved.pop()),
    translate: (x, y) => (m = { ...m, x: m.x + x * m.k, y: m.y + y * m.k }),
    scale: (k) => (m = { ...m, k: m.k * k }),
    at: (x, y) => [m.x + x * m.k, m.y + y * m.k],
  }
}
afterEach(() => {
  setUiScale(1)
  setFrame(0)
})

it('PC에서는 모서리 버튼이 실제 화면에서 46px을 넘지 않고, 휴대폰은 그대로', () => {
  setFrame(800 / 1080) // 1280×800 PC
  expect(100 * (800 / 1080) * corner()).toBeCloseTo(46)
  setUiScale(0.7)
  setFrame(390 / 1080) // 가로로 든 휴대폰
  expect(corner()).toBeCloseTo(0.85)
})

it('zoom: 정한 자리에 붙은 채로 줄고, 다음 그림에는 영향이 없다', () => {
  const c = brush()
  let got
  setUiScale(0.7)
  zoom(c, 960, 1080, () => (got = [...c.at(960, 1080), ...c.at(0, 808)].map(Math.round)))
  expect(got).toEqual([960, 1080, 288, 890])
  expect(c.at(0, 808)).toEqual([0, 808])
})

it('PC에서는 원래 크기로 그린다', () => {
  const c = brush()
  let got
  zoom(c, 960, 1080, () => (got = c.at(0, 808)))
  expect(got).toEqual([0, 808])
  expect(panelTop()).toBeCloseTo(1080 - 292 * 0.8) // PC에서도 판은 0.8배 (사용자 결정 2026-12-17)
  expect(panelTop(216)).toBeCloseTo(1080 - 216 * 0.8) // 국물 화면처럼 낮은 판
})

it('휴대폰에서는 아래 빨간 판도 같이 낮아진다', () => {
  setUiScale(0.7)
  // 휴대폰은 0.7배만 (더 줄이면 누르기 어렵다). 아이폰 홈 막대를 피해 버튼을 올린 만큼(lift) 판이 높아진다
  expect(panelTop()).toBeCloseTo(1080 - 292 * 0.7 - lift())
  expect(lift()).toBeGreaterThan(0)
  setUiScale(1)
  expect(lift()).toBe(0) // PC에서는 올리지 않는다
})

it('touched: 줄어든 버튼은 보이는 그 자리에서 눌린다', () => {
  const r = { x: 240, y: 860, w: 448, h: 144 }
  expect(touched(r, 464, 932, 960, 1080)).toBe(true)
  setUiScale(0.7)
  expect(touched(r, 960 + (464 - 960) * 0.7, 1080 + (932 - 1080) * 0.7, 960, 1080)).toBe(true)
  expect(touched(r, 250, 932, 960, 1080)).toBe(false) // 예전 왼쪽 끝. 이제는 빈 자리
})

// 칠한 네모를 실제 화면의 점 자리로 적어 두는 붓
function plateBrush(k, x, y) {
  const rects = []
  return {
    rects,
    save() {},
    restore() {},
    setTransform() {},
    getTransform: () => ({ a: k, d: k, e: x, f: y }),
    fillRect: (...r) => rects.push(r),
  }
}

it('판은 화면의 점에 딱 맞춰 칠한다 (가장자리가 번지지 않게)', () => {
  const c = plateBrush(0.3611, 12.7, 3.3)
  plate(c, { x: 101, y: 203, w: 363, h: 104 }, 'rgb(255,200,86)')
  expect(c.rects.length).toBeGreaterThan(5)
  expect(c.rects.flat().every(Number.isInteger)).toBe(true)
})

it('판은 정한 자리 안에 그리고, 그림자만 아래로 조금 나온다', () => {
  const c = plateBrush(1, 0, 0)
  plate(c, { x: 100, y: 200, w: 400, h: 100 }, 'rgb(255,200,86)')
  expect(Math.min(...c.rects.map((r) => r[0]))).toBe(100)
  expect(Math.max(...c.rects.map((r) => r[0] + r[2]))).toBe(500)
  expect(Math.min(...c.rects.map((r) => r[1]))).toBe(200)
  expect(Math.max(...c.rects.map((r) => r[1] + r[3]))).toBeLessThanOrEqual(312)
})

it('글씨체를 골라 쓰고, 글자를 정한 자리의 가운데에 놓는다', () => {
  const drawn = []
  const c = {
    measureText: () => ({ actualBoundingBoxAscent: 30, actualBoundingBoxDescent: 10 }),
    fillText: (str, x, y) => drawn.push([c.font, x, y]),
    strokeText() {},
  }
  text(c, '시작', 100, 200, 40, 'red')
  text(c, '안내', 100, 200, 40, 'red', 'body')
  text(c, '말씀', 100, 200, 40, 'red', 'hand')
  expect(drawn).toEqual([
    ['400 40px Title, sans-serif', 100, 210],
    ['700 40px Body, sans-serif', 100, 210],
    ['400 40px Hand, sans-serif', 100, 210],
  ])
})

// 간판은 화면마다 너비·자리가 같고 글자 수만큼만 길어진다 (아트 디렉터 피드백 2026-12-17)
it('간판 길이는 글자 수로만 정해진다', async () => {
  const { SIGN, signBottom, signEnd } = await import('./ui.js')
  expect(signBottom(3) - signBottom(2)).toBe(SIGN.pitch)
  expect(signEnd(2)).toBeGreaterThan(signBottom(2))
  expect(signBottom(3)).toBeLessThan(460) // 예전 간판(아랫변 605)보다 확실히 짧다
})

it('도트 그림은 가운데 그림 안에서 한 칸을 10 / MID px로 그려 화면에서 10px이 된다', async () => {
  const { DOT_MID, MID } = await import('./ui.js')
  expect(DOT_MID * MID).toBeCloseTo(10)
})
