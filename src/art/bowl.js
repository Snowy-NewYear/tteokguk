// 완성 떡국 그릇 (사용자가 준 도트 그림 tteokguk-assets, 2026-12-18)
// 빈 그릇(bowl_base) 위에 고른 고명의 그림을 정해진 순서대로 같은 자리에 겹쳐 그린다. 모든 그림은 96×88칸
// - 김치는 국물 색을 바꾸는 그림이라 맨 먼저 깐다
// - 다진 마늘은 그림이 없다 (맛 판정에만 들어간다)
export const BOWL_SIZE = { w: 96, h: 88 }

// 겹쳐 그리는 순서 (아래 → 위). 사용자 파일 ingredients.json의 layers 순서 그대로
export const BOWL_LAYERS = [
  'kimchi',
  'clam',
  'potato',
  'onion',
  'beef',
  'corn_cheese_tteok',
  'zucchini',
  'sausage',
  'egg',
  'green_onion',
  'seaweed',
]

// 고른 고명으로 그릴 그림 이름들 (아래 → 위)
export const bowlLayers = (toppings) => ['bowl_base', ...BOWL_LAYERS.filter((id) => toppings.includes(id)).map((id) => `bowl_${id}`)]

// 96×88 그릇 그림 한 장을 만든다 (화면에서는 도트 그대로 키운다)
export function drawBowl(toppings, art) {
  const canvas = document.createElement('canvas')
  canvas.width = BOWL_SIZE.w
  canvas.height = BOWL_SIZE.h
  const c = canvas.getContext('2d')
  for (const name of bowlLayers(toppings)) c.drawImage(art[name], 0, 0)
  return canvas
}
