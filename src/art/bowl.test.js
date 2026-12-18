import { expect, test } from 'vitest'
import { TOPPINGS } from '../config.js'
import { BOWL_LAYERS, bowlLayers } from './bowl.js'

test('빈 그릇을 먼저 깔고, 고른 고명만 정해진 순서(김치가 맨 아래, 김이 맨 위)로 얹는다', () => {
  expect(bowlLayers([])).toEqual(['bowl_base'])
  // 고른 순서와 상관없이 늘 같은 순서
  expect(bowlLayers(['seaweed', 'green_onion', 'clam', 'kimchi'])).toEqual(['bowl_base', 'bowl_kimchi', 'bowl_clam', 'bowl_green_onion', 'bowl_seaweed'])
})

test('마늘은 그림이 없고, 나머지 고명은 모두 그림이 있다', () => {
  expect(bowlLayers(['garlic'])).toEqual(['bowl_base'])
  const drawn = TOPPINGS.map((t) => t.id).filter((id) => id !== 'garlic')
  expect([...BOWL_LAYERS].sort()).toEqual(drawn.sort())
})
