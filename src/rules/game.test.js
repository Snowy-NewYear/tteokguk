import { expect, test } from 'vitest'
import { LINES } from '../config.js'
import { doughColor, newGame, reviewLines } from './game.js'
import { newDough, newSoup, pickBroth, pickLiquid, pickPowder, toggleTopping } from './pick.js'
import { newPound } from './pound.js'
import { newSlice } from './slice.js'

// 단계마다 성공(true)·실패(false)를 정해 한 판을 만든다
const make = ([soup, dough, pound, slice]) => ({
  ...newGame(() => 0),
  soup: ['green_onion', 'egg', 'beef'].reduce(toggleTopping, pickBroth(newSoup(), soup ? 'beef' : 'milk')),
  dough: pickLiquid(pickPowder(newDough(), 'rice'), dough ? 'water' : 'honey'),
  pound: { ...newPound(), acc: pound ? 4.2 : 1, done: true },
  slice: { ...newSlice(), results: slice ? [...Array(8).fill('good'), 'bad', 'bad'] : [...Array(7).fill('good'), 'bad', 'bad', 'bad'], done: true },
})

// 틀린 단계(1 국물·고명, 2 반죽, 3 떡방아, 4 썰기)마다 나와야 하는 대사. 앞뒤 대사가 없으면 말끝이 달라진다 (사용자 결정 2026-12-26)
const SOUP = '흠.... 내가 알던 떡국맛이 아닌데...'
const SAID = {
  1: [SOUP],
  2: ['떡맛이 뭔가 이상해....'],
  3: ['떡이 안쫄깃해...'],
  4: ['떡 크기가 이븐하지 않아'],
  12: [SOUP, '떡맛도 뭔가 이상해....'],
  13: [SOUP, '떡이 안쫄깃해...'],
  14: [SOUP, '떡 크기도 이븐하지 않아'],
  23: ['떡맛이 뭔가 이상해....', '떡이 안쫄깃해...'],
  24: ['떡맛이 뭔가 이상해....', '떡 크기도 이븐하지 않아'],
  34: ['떡이 안쫄깃하고...', '떡 크기도 이븐하지 않아'],
  123: [SOUP, '떡맛도 뭔가 이상해....', '떡이 안쫄깃해...'],
  124: [SOUP, '떡맛도 뭔가 이상해....', '떡 크기도 이븐하지 않아'],
  134: [SOUP, '떡이 안쫄깃하고...', '떡 크기도 이븐하지 않아'],
  234: ['떡맛이 뭔가 이상해....', '떡이 안쫄깃하고...', '떡 크기도 이븐하지 않아'],
  1234: [SOUP, '떡맛도 뭔가 이상해....', '떡이 안쫄깃하고...', '떡 크기도 이븐하지 않아'],
}

test('성공·실패 16가지 조합 모두 대사 내용과 순서가 맞다', () => {
  for (let n = 0; n < 16; n++) {
    const ok = [0, 1, 2, 3].map((i) => Boolean((n >> i) & 1))
    const review = reviewLines(make(ok))
    expect(review.ok).toBe(n === 15)
    expect(review.hidden).toBe(null)
    expect(review.lines).toEqual(n === 15 ? [LINES.win] : SAID[[1, 2, 3, 4].filter((step) => !ok[step - 1]).join('')])
  }
})

test('대사는 정한 글자 그대로', () => {
  expect(LINES.win).toBe('음~ 바로 이 맛이야! 새해 복 많이 받거라')
  expect(LINES.fail).toEqual([
    '흠.... 내가 알던 떡국맛이 아닌데...',
    '떡맛도 뭔가 이상해....',
    '떡이 안쫄깃하고...',
    '떡 크기도 이븐하지 않아',
  ])
})

test('떡 색은 액체만으로 정해진다', () => {
  expect(['water', 'milk', 'honey', 'buldak'].map(doughColor)).toEqual(['white', 'white', 'honey', 'buldak'])
})

test('새 판은 늘 처음 상태이고 이전 판과 이어져 있지 않다', () => {
  const first = newGame()
  first.soup.toppings.push('kimchi')
  first.slice.results.push('bad')
  expect(newGame()).toEqual({
    soup: newSoup(), dough: newDough(), pound: newPound(), slice: { ...newSlice(), speeds: expect.any(Array) }, // 썰기 속도는 판마다 무작위
  })
  expect(newGame().soup.toppings).toEqual([])
})

// 히든 메뉴 재료로 만든 판. 떡방아·썰기 성공 여부를 정한다
const sujebi = (pound, slice) => ({
  ...make([true, true, pound, slice]),
  soup: ['potato', 'zucchini', 'onion'].reduce(toggleTopping, pickBroth(newSoup(), 'anchovy')),
  dough: pickLiquid(pickPowder(newDough(), 'wheat'), 'water'),
})

test('수제비: 떡방아·썰기까지 성공하면 특별 성공과 특별 대사', () => {
  expect(reviewLines(sujebi(true, true))).toEqual({ ok: true, hidden: 'sujebi', lines: LINES.hidden.sujebi })
})

test('수제비라도 떡방아·썰기를 망치면 그 단계 대사만 나온다', () => {
  expect(reviewLines(sujebi(false, true))).toEqual({ ok: false, hidden: null, lines: SAID[3] })
  expect(reviewLines(sujebi(true, false))).toEqual({ ok: false, hidden: null, lines: SAID[4] })
})

test('특별 대사는 정한 글자 그대로', () => {
  expect(LINES.hidden).toEqual({ sujebi: ['이건... 수제비잖아?', '가끔은 다른 메뉴도 좋지!'] })
})
