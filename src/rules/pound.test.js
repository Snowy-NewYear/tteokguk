import { expect, test } from 'vitest'
import { POUND } from '../config.js'
import { advance, hit, newPound, poundOk } from './pound.js'

// 같은 누름 기록(초 단위 시각)을 원하는 화면 속도(초당 장 수)로 돌려 본다
function play(fps, taps) {
  let p = newPound()
  let t = 0
  let i = 0
  while (!p.done) {
    const next = t + 1 / fps
    while (i < taps.length && taps[i] <= next) {
      p = hit(advance(p, taps[i] - t))
      t = taps[i++]
    }
    p = advance(p, next - t)
    t = next
  }
  return p
}
const every = (n) => Array.from({ length: 8 * n }, (_, i) => i / n) // 1초에 n번

test('초당 6번 치면 성공, 3번이면 실패', () => {
  expect(poundOk(play(60, every(6)))).toBe(true)
  expect(poundOk(play(60, every(3)))).toBe(false)
})

test.each([20, 60, 120])('화면이 초당 %d장이어도 결과가 같다', (fps) => {
  const a = play(fps, every(6))
  const b = play(1000, every(6))
  expect(a.acc).toBeCloseTo(b.acc, 6)
  expect(a.hits).toBe(b.hits)
})

test('게이지는 0보다 작거나 1보다 커지지 않는다', () => {
  let p = newPound()
  for (let i = 0; i < 30; i++) p = hit(p)
  expect(p.gauge).toBe(1)
  expect(p.hits).toBe(30)
  expect(advance(p, 7).gauge).toBe(0)
})

test('목표선 아래에서는 누적이 멈추고, 다시 오르면 이어서 센다', () => {
  // 목표선보다 0.4초 거리만큼 위에서 시작 → 0.4초만 누적 (난이도 숫자를 바꿔도 맞도록 config에서 계산)
  const from = (sec) => POUND.line + POUND.decay * sec
  let p = advance({ ...newPound(), gauge: from(0.4) }, 3)
  expect(p.acc).toBeCloseTo(0.4, 6)
  p = advance(p, 1)
  expect(p.acc).toBeCloseTo(0.4, 6)
  p = advance({ ...p, gauge: from(0.4) }, 0.25)
  expect(p.acc).toBeCloseTo(0.65, 6)
})

test('누적 4초가 성공 경계', () => {
  expect(poundOk({ ...newPound(), acc: 4 })).toBe(true)
  expect(poundOk({ ...newPound(), acc: 3.99 })).toBe(false)
})

test('8초가 지나면 끝나고, 그 뒤에는 쳐도 변화 없다', () => {
  expect(advance(newPound(), 7.9).done).toBe(false)
  const p = advance(newPound(), 99)
  expect(p.done).toBe(true)
  expect(p.left).toBe(0)
  expect(hit(p)).toEqual(p)
})

test('제한 시간 뒤의 시간은 누적하지 않는다', () => {
  expect(advance({ ...newPound(), left: 0.2, gauge: 1 }, 5).acc).toBeCloseTo(0.2, 6)
})
