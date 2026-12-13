import { expect, test } from 'vitest'
import { CHOP, chopsAt, doneAt, leadIn, piecesAt, ropeAt, rowPieces } from './rowPieces.js'

const total = (list) => list.reduce((sum, p) => sum + p.w, 0)

test('성공한 줄은 모두 같은 크기, 실패한 줄은 큰 조각이 작은 조각보다 5배 넘게 넓다', () => {
  expect(new Set(rowPieces(true).map((p) => JSON.stringify(p))).size).toBe(1)
  const widths = rowPieces(false).map((p) => p.w)
  expect(Math.max(...widths) / Math.min(...widths)).toBeGreaterThanOrEqual(5)
})

test('성공이든 실패든 가래떡 한 줄을 남김없이 썬다', () => {
  expect(total(rowPieces(true))).toBe(total(rowPieces(false)))
  for (const good of [true, false]) {
    const count = rowPieces(good).length
    expect(ropeAt(good, CHOP * (count - 0.5), 100)).not.toBe(null)
    expect(ropeAt(good, CHOP * count + 0.001, 100)).toBe(null) // 마지막 칼질 뒤에는 가래떡이 없다
    expect(piecesAt(good, CHOP * count + 0.001)).toHaveLength(count)
    expect(doneAt(good)).toBeGreaterThan(CHOP * count)
  }
})

test('칼이 닿을 때마다 조각이 하나씩 는다', () => {
  expect(piecesAt(true, 0)).toHaveLength(0)
  expect(piecesAt(true, CHOP + 0.001)).toHaveLength(1)
  expect(piecesAt(true, CHOP * 3 + 0.001)).toHaveLength(3)
})

test.each([true, false])('조각은 서로 겹치지 않고 먼저 썬 것이 오른쪽에 있다 (성공 %s)', (good) => {
  const list = piecesAt(good, CHOP * 6 + 0.11)
  for (let i = 1; i < list.length; i++) expect(list[i - 1].x - list[i].x).toBeCloseTo(list[i].w + 4)
  expect(list.at(-1).x).toBeCloseTo(105)
})

test.each([
  ['일찍', 30],
  ['딱 맞게', 100.5],
  ['늦게', 116.5],
])('%s 눌러도 가래떡이 뒤로 가지 않고, 끝부분이 갑자기 나타나지 않는다', (_, from) => {
  let tail = -Infinity
  for (let t = 0; t < CHOP * 17; t += 1 / 60) {
    const r = ropeAt(true, t, from)
    if (tail > 0) expect(r.tail).toBeGreaterThanOrEqual(tail - 1e-6)
    if (tail <= 0) expect(r.tail).toBeLessThan(8) // 화면 왼쪽 끝에서부터 보이기 시작한다
    tail = r.tail
  }
})

test('줄이 끝날 때는 모두 화면 오른쪽 밖으로 나가 있다', () => {
  for (const good of [true, false]) piecesAt(good, doneAt(good)).forEach((p) => expect(p.x).toBeGreaterThanOrEqual(192))
})

test('아주 일찍 눌러도 가래떡이 건너뛰지 않고 밀려온다', () => {
  const from = 2
  const lead = leadIn(from)
  expect(lead).toBeGreaterThan(0.3)
  expect(leadIn(100.5)).toBe(0) // 딱 맞게 눌렀으면 바로 썬다
  expect(ropeAt(false, -lead, from).tip).toBeCloseTo(from)
  expect(chopsAt(false, -lead)).toBe(0)
  expect(piecesAt(false, -lead)).toHaveLength(0)
  let tip = from
  for (let t = -lead; t < CHOP; t += 1 / 60) {
    const now = ropeAt(false, t, from).tip
    expect(now - tip).toBeLessThan(5) // 한 번에 5칸 넘게 움직이지 않는다
    tip = now
  }
})
