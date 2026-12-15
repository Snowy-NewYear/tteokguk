import { expect, test } from 'vitest'
import { TOPPINGS } from '../config.js'
import { newGame, visibleToppings } from '../rules/game.js'
import { bowlPlan } from './bowlPlan.js'

const make = ({ toppings = [], results = ['good', 'good', 'good'], layout = 0, liquid = 'water', broth = 'beef', powder = 'rice' } = {}) => {
  const game = newGame(() => 0)
  return {
    ...game,
    soup: { broth, toppings },
    dough: { powder, liquid },
    slice: { ...game.slice, results },
    layout,
  }
}
const names = TOPPINGS.map((t) => t.id)

test('고르지 않은 고명은 절대 나오지 않는다 (모든 조합)', () => {
  for (let bits = 0; bits < 1 << names.length; bits++) {
    const ids = names.filter((_, i) => bits & (1 << i))
    const plan = bowlPlan(make({ toppings: ids }))
    expect(new Set(plan.toppings.map((t) => t.id))).toEqual(new Set(visibleToppings(ids)))
    for (const id of ['garlic', 'kimchi']) expect(plan[id]).toBe(ids.includes(id))
    expect(plan.cheese).toBe(ids.includes('corn_cheese_tteok'))
  }
})

test('떡은 13개, 배치 4종이 서로 다르다', () => {
  const all = [0, 1, 2, 3].map((layout) => bowlPlan(make({ layout })).tteok)
  all.forEach((t) => expect(t).toHaveLength(13))
  expect(new Set(all.map((t) => JSON.stringify(t))).size).toBe(4)
})

test('잘못 썬 줄만 크기가 들쭉날쭉하다', () => {
  const t = bowlPlan(make({ results: ['good', 'bad', 'good'] })).tteok
  expect(t.filter((_, i) => i % 3 !== 1).every((v) => v.scale === 0.93)).toBe(true)
  expect(new Set(t.filter((_, i) => i % 3 === 1).map((v) => v.scale)).size).toBeGreaterThan(1)
})

test('고른 국물과 떡 색이 그대로 나온다', () => {
  expect(bowlPlan(make({ broth: 'milk', liquid: 'buldak' }))).toMatchObject({ broth: 'milk', color: 'buldak' })
  expect(bowlPlan(make({ liquid: 'milk' })).color).toBe('white')
})

test('고명이 하나뿐이면 한가운데, 김과 대파는 맨 나중에 얹는다', () => {
  expect(bowlPlan(make({ toppings: ['egg'] })).toppings).toMatchObject([{ x: 577, y: 425 }])
  const order = [...new Set(bowlPlan(make({ toppings: ['green_onion', 'seaweed', 'egg', 'beef'] })).toppings.map((t) => t.id))]
  expect(order.slice(2)).toEqual(['seaweed', 'green_onion'])
})

test('수제비 재료가 맞을 때만 떡 대신 수제비 조각', () => {
  const sujebi = { broth: 'anchovy', toppings: ['potato', 'zucchini', 'onion'], powder: 'wheat' }
  expect(bowlPlan(make(sujebi)).sujebi).toBe(true)
  expect(bowlPlan(make({ ...sujebi, powder: 'rice' })).sujebi).toBe(false)
  expect(bowlPlan(make({ ...sujebi, toppings: ['potato', 'zucchini'] })).sujebi).toBe(false)
  expect(new Set(bowlPlan(make(sujebi)).toppings.map((t) => t.id))).toEqual(new Set(sujebi.toppings))
})
