import { expect, test } from 'vitest'
import { TOPPINGS } from '../config.js'
import { newGame } from '../rules/game.js'
import { bowlFiles, bowlLayers } from './bowl.js'

// 한 판의 상태를 간단히 만든다
const game = ({ broth = 'beef', toppings = [], liquid = 'water', powder = 'rice', cuts = 10 } = {}) => {
  const g = newGame()
  g.soup = { broth, toppings }
  g.dough = { powder, liquid }
  g.slice = { ...g.slice, results: Array.from({ length: 10 }, (_, i) => (i < cuts ? 'good' : 'bad')) }
  return g
}

test('그릇 → 국물 → 떡 → 고명 순서로 겹친다 (사골은 bone, 대파·김은 그림 묶음 이름으로)', () => {
  expect(bowlLayers(game({ toppings: ['seaweed', 'green_onion', 'egg', 'beef'] }))).toEqual([
    'layers/bowl.png',
    'layers/broth-bone.png',
    'layers/normal-plain.png',
    'layers/beef.png',
    'layers/egg.png',
    'layers/scallion.png',
    'layers/laver.png',
  ])
})

test('우유 국물, 김치는 국물 물들이기, 마늘은 그림 없음', () => {
  expect(bowlLayers(game({ broth: 'milk', toppings: ['kimchi', 'garlic'] }))).toEqual([
    'layers/bowl.png',
    'layers/broth-milk.png',
    'layers/kimchi-broth.png',
    'layers/normal-plain.png',
  ])
})

test('꿀을 넣고 썰기를 망치면 꿀색 들쭉날쭉한 떡, 불닭소스는 불닭색', () => {
  expect(bowlLayers(game({ liquid: 'honey', cuts: 3 }))).toContain('layers/uneven-honey.png')
  expect(bowlLayers(game({ liquid: 'buldak' }))).toContain('layers/normal-buldak.png')
  expect(bowlLayers(game({ cuts: 8 }))).toContain('layers/normal-plain.png') // 8번 성공이면 통과
})

test('히든 수제비면 (썰기를 망쳐도) 수제비 조각', () => {
  const sujebi = game({ broth: 'anchovy', toppings: ['potato', 'zucchini', 'onion'], powder: 'wheat', cuts: 2 })
  expect(bowlLayers(sujebi)).toEqual([
    'layers/bowl.png',
    'layers/broth-anchovy.png',
    'layers/sujebi-plain.png',
    'layers/potato.png',
    'layers/onion.png',
    'layers/zucchini.png',
  ])
})

test('게임의 모든 국물·고명이 그릇 그림으로 이어지고, 나오는 그림은 모두 파일이 있다', () => {
  const all = game({ toppings: TOPPINGS.map((t) => t.id) })
  const layers = bowlLayers(all)
  expect(layers).toHaveLength(4 + TOPPINGS.length - 2) // 그릇·국물·김치 국물·떡 + 고명 (김치는 국물 색으로만, 마늘은 그림 없음)
  for (const broth of ['beef', 'anchovy', 'milk']) {
    for (const path of bowlLayers(game({ broth, toppings: TOPPINGS.map((t) => t.id) }))) expect(bowlFiles()).toContain(path)
  }
})
