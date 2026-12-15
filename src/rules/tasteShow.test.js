import { expect, test } from 'vitest'
import { newTaste, splitLine, tapTaste, tasteView, tickTaste } from './tasteShow.js'

// 첫 입을 누른 뒤 sec초 동안 나온 얼굴들 (0.05초마다)
const faces = (ok, sec) => {
  let s = tapTaste(newTaste(ok, ok ? 1 : 3))
  const seen = []
  for (let t = 0; t < sec; t += 0.05) {
    seen.push(tasteView(s).face)
    s = tickTaste(s, 0.05)
  }
  return seen
}
const toLines = (s) => tickTaste(tapTaste(s), 6)

test('누르기 전에는 기다린다. 먹는 동안 눌러도 건너뛰지 않는다', () => {
  let s = tickTaste(newTaste(false, 2), 30)
  expect(tasteView(s)).toMatchObject({ face: 'calm', line: -1, canRestart: false })
  s = tickTaste(tapTaste(s), 0.3)
  expect(tasteView(tapTaste(s))).toEqual(tasteView(s))
  expect(tasteView(s).face).toBe('bite')
})

test('결과가 나오기 전 얼굴은 성공과 실패가 같다', () => {
  expect(faces(true, 3.7)).toEqual(faces(false, 3.7))
})

test('실패하면 손으로 입을 가렸다가 못마땅한 얼굴로 말한다', () => {
  const seen = faces(false, 6)
  expect(seen).toContain('cover')
  expect(seen.indexOf('cover')).toBeLessThan(seen.indexOf('hmm'))
  expect(seen.at(-1)).toBe('hmm')
})

test('실패 대사는 누를 때마다 하나씩, 마지막에 다시 만들기', () => {
  let s = toLines(newTaste(false, 3))
  expect(tasteView(s)).toMatchObject({ line: 0, canRestart: false })
  s = tapTaste(tapTaste(s))
  expect(tasteView(s)).toMatchObject({ line: 2, canRestart: true })
  expect(tasteView(tapTaste(s)).line).toBe(2)
})

test('대사가 하나뿐이면 바로 다시 만들기', () => {
  expect(tasteView(toLines(newTaste(false, 1)))).toMatchObject({ line: 0, canRestart: true })
})

test('성공이면 입을 가리지 않고 웃은 뒤 몇 숟갈 더 먹는다', () => {
  const seen = faces(true, 40)
  expect(seen).not.toContain('cover')
  expect(seen).not.toContain('hmm')
  expect(seen.filter((f, i) => f === 'bite' && seen[i - 1] !== 'bite').length).toBeGreaterThan(2)
  expect(seen.at(-1)).toBe('happy')
  expect(tasteView(toLines(newTaste(true, 1)))).toMatchObject({ line: 0, canRestart: true })
})

test('말풍선에 맞게 두 줄로 나눈다. 글자는 바뀌지 않는다', () => {
  expect(splitLine('역시 새해엔 떡국이지 ㅎㅎ')).toEqual(['역시 새해엔', '떡국이지 ㅎㅎ'])
  expect(splitLine('흠.... 내가 알던 떡국맛이 아닌데...')).toEqual(['흠.... 내가 알던', '떡국맛이 아닌데...'])
  expect(splitLine('떡 크기도 이븐하지 않아')).toEqual(['떡 크기도', '이븐하지 않아'])
})
