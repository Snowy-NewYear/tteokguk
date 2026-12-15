import { expect, test } from 'vitest'
import { LINES, TOPPINGS } from '../config.js'
import { doughColor, newGame, reviewLines, visibleToppings } from './game.js'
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

test('성공·실패 16가지 조합 모두 대사 내용과 순서가 맞다', () => {
  for (let n = 0; n < 16; n++) {
    const ok = [0, 1, 2, 3].map((i) => Boolean((n >> i) & 1))
    const review = reviewLines(make(ok))
    expect(review.ok).toBe(n === 15)
    expect(review.hidden).toBe(null)
    expect(review.lines).toEqual(n === 15 ? [LINES.win] : LINES.fail.filter((_, i) => !ok[i]))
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

test('그릇에 보이는 고명: 4종까지 전부, 5종부터 웃긴 재료 먼저 4종', () => {
  expect(visibleToppings(['green_onion', 'egg', 'beef', 'seaweed'])).toEqual(['beef', 'egg', 'seaweed', 'green_onion'])
  expect(visibleToppings(TOPPINGS.map((t) => t.id))).toEqual(['sausage', 'corn_cheese_tteok', 'kimchi', 'clam'])
  expect(visibleToppings([])).toEqual([])
})

test('마늘은 국물에 흩어지므로 4종에 세지 않는다', () => {
  expect(visibleToppings(['garlic'])).toEqual([])
  expect(visibleToppings(['garlic', 'green_onion', 'egg', 'beef', 'seaweed'])).toHaveLength(4)
})

test('떡 색은 액체만으로 정해진다', () => {
  expect(['water', 'milk', 'honey', 'buldak'].map(doughColor)).toEqual(['white', 'white', 'honey', 'buldak'])
})

test('새 판은 늘 처음 상태이고 이전 판과 이어져 있지 않다', () => {
  const first = newGame(() => 0)
  first.soup.toppings.push('kimchi')
  first.slice.results.push('bad')
  expect(newGame(() => 0)).toEqual({
    soup: newSoup(), dough: newDough(), pound: newPound(), slice: newSlice(), layout: 0,
  })
  expect(newGame(() => 0).soup.toppings).toEqual([])
})

test('떡 배치는 0~3 중 하나', () => {
  expect([0, 0.26, 0.51, 0.99].map((v) => newGame(() => v).layout)).toEqual([0, 1, 2, 3])
})

// 히든 메뉴 재료로 만든 판. 떡방아·썰기 성공 여부를 정한다
const hidden = (menu, pound, slice) => {
  const base = make([true, true, pound, slice])
  const [broth, tops, powder] =
    menu === 'malatang' ? ['beef', ['glass_noodle', 'fish_ball', 'mala_sauce'], 'rice'] : ['anchovy', ['potato', 'zucchini', 'onion'], 'wheat']
  return {
    ...base,
    soup: tops.reduce(toggleTopping, pickBroth(newSoup(), broth)),
    dough: pickLiquid(pickPowder(newDough(), powder), 'water'),
  }
}

test.each(['malatang', 'sujebi'])('%s: 떡방아·썰기까지 성공하면 특별 성공과 특별 대사', (menu) => {
  expect(reviewLines(hidden(menu, true, true))).toEqual({ ok: true, hidden: menu, lines: LINES.hidden[menu] })
})

test('히든 메뉴라도 떡방아·썰기를 망치면 그 단계 대사만 나온다', () => {
  expect(reviewLines(hidden('sujebi', false, true))).toEqual({ ok: false, hidden: null, lines: [LINES.fail[2]] })
  expect(reviewLines(hidden('malatang', true, false))).toEqual({ ok: false, hidden: null, lines: [LINES.fail[3]] })
})

test('특별 대사는 정한 글자 그대로', () => {
  expect(LINES.hidden).toEqual({
    malatang: ['이건... 마라탕이잖아?', '가끔은 다른 메뉴도 좋지!'],
    sujebi: ['이건... 수제비잖아?', '가끔은 다른 메뉴도 좋지!'],
  })
})
