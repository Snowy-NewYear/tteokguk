import { expect, test } from 'vitest'
import { CHOP, chopsAt, doneAt, leadIn, partLength, partPieces, piecesAt, ropeAt } from './rowPieces.js'

const total = (list) => list.reduce((sum, p) => sum + p.w, 0)

test.each([0, 1])('성공한 부분은 모두 같은 크기, 실패한 부분은 큰 조각이 작은 조각보다 5배 넘게 넓다 (부분 %s)', (part) => {
  expect(new Set(partPieces(part, true).map((p) => JSON.stringify(p))).size).toBe(1)
  const widths = partPieces(part, false).map((p) => p.w)
  expect(Math.max(...widths) / Math.min(...widths)).toBeGreaterThanOrEqual(5)
})

test('앞쪽과 뒤쪽을 합치면 가래떡 한 줄(119칸)을 남김없이 썬다', () => {
  for (const part of [0, 1]) expect(total(partPieces(part, true))).toBe(total(partPieces(part, false)))
  expect(total(partPieces(0, true)) + total(partPieces(1, true))).toBe(partLength(0))
  expect(partLength(1)).toBe(total(partPieces(1, true)))
})

test.each([true, false])('앞쪽을 다 썰면 뒤쪽이 칼 밑에 남고, 뒤쪽까지 다 썰면 가래떡이 없다 (성공 %s)', (good) => {
  const first = partPieces(0, good)
  const end = ropeAt(first, CHOP * first.length + 0.001, 100, partLength(0))
  expect(end.tip).toBeCloseTo(91)
  expect(end.tip - end.tail).toBeCloseTo(partLength(1))
  const second = partPieces(1, good)
  expect(ropeAt(second, CHOP * (second.length - 0.5), 91, partLength(1))).not.toBe(null)
  expect(ropeAt(second, CHOP * second.length + 0.001, 91, partLength(1))).toBe(null)
  expect(piecesAt(first, second, CHOP * second.length + 0.001, true)).toHaveLength(first.length + second.length)
  expect(doneAt(first, false)).toBeCloseTo(CHOP * first.length) // 앞쪽은 곧바로 다음 띠로
  expect(doneAt(second, true)).toBeGreaterThan(CHOP * second.length)
})

test('칼이 닿을 때마다 조각이 하나씩 는다', () => {
  const list = partPieces(0, true)
  expect(piecesAt([], list, 0, false)).toHaveLength(0)
  expect(piecesAt([], list, CHOP + 0.001, false)).toHaveLength(1)
  expect(piecesAt([], list, CHOP * 3 + 0.001, false)).toHaveLength(3)
})

test.each([true, false])('조각은 서로 겹치지 않고 먼저 썬 것이 오른쪽에 있다 (성공 %s)', (good) => {
  const shown = piecesAt(partPieces(0, true), partPieces(1, good), CHOP * 4 + 0.11, true)
  for (let i = 1; i < shown.length; i++) expect(shown[i - 1].x - shown[i].x).toBeCloseTo(shown[i].w + 4)
  expect(shown.at(-1).x).toBeCloseTo(105)
})

test('뒤쪽 띠를 기다리는 동안 앞쪽 조각은 칼 옆에 가만히 놓여 있다', () => {
  const first = partPieces(0, true)
  const shown = piecesAt(first, partPieces(1, true), -1, true)
  expect(shown).toHaveLength(first.length)
  expect(shown.at(-1).x).toBeCloseTo(105)
})

test.each([
  ['일찍', 30],
  ['딱 맞게', 100.5],
  ['늦게', 116.5],
])('%s 눌러도 가래떡이 뒤로 가지 않고, 끝부분이 갑자기 나타나지 않는다', (_, from) => {
  const list = partPieces(0, true)
  let tail = -Infinity
  for (let t = 0; t < CHOP * list.length; t += 1 / 60) {
    const r = ropeAt(list, t, from, partLength(0))
    if (tail > 0) expect(r.tail).toBeGreaterThanOrEqual(tail - 1e-6)
    if (tail <= 0) expect(r.tail).toBeLessThan(8) // 화면 왼쪽 끝에서부터 보이기 시작한다
    tail = r.tail
  }
})

test('줄이 끝날 때는 모두 화면 오른쪽 밖으로 나가 있다', () => {
  for (const good of [true, false]) {
    const second = partPieces(1, good)
    piecesAt(partPieces(0, good), second, doneAt(second, true), true).forEach((p) => expect(p.x).toBeGreaterThanOrEqual(192))
  }
})

test('아주 일찍 눌러도 가래떡이 건너뛰지 않고 밀려온다', () => {
  const list = partPieces(0, false)
  const from = 2
  const lead = leadIn(from)
  expect(lead).toBeGreaterThan(0.3)
  expect(leadIn(100.5)).toBe(0) // 딱 맞게 눌렀으면 바로 썬다
  expect(ropeAt(list, -lead, from, partLength(0)).tip).toBeCloseTo(from)
  expect(chopsAt(list, -lead)).toBe(0)
  expect(piecesAt([], list, -lead, false)).toHaveLength(0)
  let tip = from
  for (let t = -lead; t < CHOP; t += 1 / 60) {
    const now = ropeAt(list, t, from, partLength(0)).tip
    expect(now - tip).toBeLessThan(5) // 한 번에 5칸 넘게 움직이지 않는다
    tip = now
  }
})
