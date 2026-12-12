import { expect, test } from 'vitest'
import { CHOP, DONE_AT, piecesAt, rowPieces } from './rowPieces.js'

test('성공한 줄은 모두 같은 크기, 실패한 줄은 큰 조각이 작은 조각보다 5배 넘게 넓다', () => {
  expect(new Set(rowPieces(true).map((p) => JSON.stringify(p))).size).toBe(1)
  const widths = rowPieces(false).map((p) => p.w)
  expect(Math.max(...widths) / Math.min(...widths)).toBeGreaterThanOrEqual(5)
  expect(rowPieces(true)).toHaveLength(7)
  expect(rowPieces(false)).toHaveLength(7)
})

test('칼이 닿을 때마다 조각이 하나씩 늘어 7개가 된다', () => {
  expect(piecesAt(true, 0)).toHaveLength(0)
  expect(piecesAt(true, CHOP + 0.001)).toHaveLength(1)
  expect(piecesAt(true, CHOP * 3 + 0.001)).toHaveLength(3)
  expect(piecesAt(true, CHOP * 9)).toHaveLength(7)
})

test.each([true, false])('다 썰면 시안처럼 왼쪽부터 차례로 놓이고 겹치지 않는다 (성공 %s)', (good) => {
  const list = piecesAt(good, CHOP * 7 + 0.15).sort((a, b) => a.x - b.x)
  expect(list.map(({ w, h, e }) => ({ w, h, e }))).toEqual(rowPieces(good))
  expect(list[0].x).toBeCloseTo(105)
  list.slice(1).forEach((p, i) => expect(p.x - list[i].x).toBeCloseTo(list[i].w + 4))
})

test('줄이 끝날 때는 모두 화면 오른쪽 밖으로 나가 있다', () => {
  piecesAt(false, DONE_AT).forEach((p) => expect(p.x).toBeGreaterThanOrEqual(192))
})
