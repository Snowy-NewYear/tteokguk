// 완성 떡국 그릇 (사용자가 준 도트 그림 묶음 assets/tteokguk/, 2026-12-18)
// 그릇·국물·떡·고명 그림(모두 96×88칸)을 겹쳐 그린다. 어떤 그림을 어떤 순서로 겹칠지는
// 묶음에 들어 있는 resolveBowlLayers()가 정하고, 여기서는 게임 상태를 그 함수가 알아듣는 말로 바꿔 준다
import variants from '../../assets/tteokguk/variants.json'
import { resolveBowlLayers } from '../../assets/tteokguk/resolve-bowl.mjs'
import { hiddenMenu } from '../rules/pick.js'
import { sliceOk } from '../rules/slice.js'
import { loadImage } from './load.js'

export const BOWL_SIZE = { w: variants.canvas[0], h: variants.canvas[1] }

// 그림 파일 주소 ('layers/bowl.png' → 화면에서 쓸 주소). 빌드할 때 vite가 주소를 만들어 준다
const FILES = Object.fromEntries(
  Object.entries(import.meta.glob('../../assets/tteokguk/layers/*.png', { eager: true, query: '?url', import: 'default' })).map(
    ([path, url]) => [path.replace('../../assets/tteokguk/', ''), url],
  ),
)

// 게임의 국물 이름 → 그림 묶음의 국물 이름 (사골은 bone)
const BROTH = { beef: 'bone', anchovy: 'anchovy', milk: 'milk' }
// 게임의 고명 이름 → 그림 묶음의 이름 (나머지는 이름이 같다)
const INGREDIENT = { green_onion: 'scallion', seaweed: 'laver', corn_cheese_tteok: 'corn_cheese' }

// 이 판의 그릇에 겹쳐 그릴 그림들 (아래 → 위)
// 떡 모양: 히든 수제비 → 수제비 조각, 썰기 실패 → 들쭉날쭉한 떡, 아니면 고른 떡
// 떡 색: 꿀·불닭소스를 반죽에 넣었는지 (반죽 액체는 하나만 고르므로 둘이 함께인 경우는 없다)
export function bowlLayers(game) {
  const { soup, dough } = game
  return resolveBowlLayers(variants, {
    broth: BROTH[soup.broth] ?? 'bone',
    honey: dough.liquid === 'honey',
    buldak: dough.liquid === 'buldak',
    badCut: !sliceOk(game.slice),
    sujebi: hiddenMenu(soup, dough) === 'sujebi',
    ingredients: soup.toppings.map((id) => INGREDIENT[id] ?? id),
  })
}

// 그릇 그림을 모두 불러온다 (게임을 시작할 때 다른 그림과 함께). 결과는 'layers/…png' 이름으로 찾는다
export async function loadBowlArt(load = loadImage) {
  const pairs = await Promise.all(Object.entries(FILES).map(async ([path, url]) => [path, await load(url)]))
  return Object.fromEntries(pairs)
}

// 96×88 그릇 그림 한 장을 만든다 (화면에서는 도트 그대로 키운다: pixels()가 흐리지 않게 그린다)
export function drawBowl(game, bowlArt) {
  const canvas = document.createElement('canvas')
  canvas.width = BOWL_SIZE.w
  canvas.height = BOWL_SIZE.h
  const c = canvas.getContext('2d')
  for (const path of bowlLayers(game)) c.drawImage(bowlArt[path], 0, 0)
  return canvas
}

export const bowlFiles = () => Object.keys(FILES)
