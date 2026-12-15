// 완성 그릇에 무엇을 어디에 놓을지 정하는 계산 (그림은 bowl.js가 그린다)
// 숫자는 확정한 시안(art-src/mock_taste.py) 그대로이고, 완성 그릇 그림(1155x1013)의 자리다
import { doughColor, visibleToppings } from '../rules/game.js'
import { hiddenMenu } from '../rules/pick.js'

// 떡 자리 [x, y, 떡 모양, 뒤집기, 잠김, 기울기]. 잠김 1 = 떠 있음, .8 = 아래가 잠김, 그보다 작으면 푹 잠김
const SPOTS = [
  [
    [420, 232, 2, 0, 1, 0],
    [655, 215, 1, 0, 0.5, 0],
    [850, 272, 0, 1, 0.8, 0],
    [225, 375, 0, 0, 0.8, 0],
    [985, 395, 2, 1, 1, 0],
    [400, 345, 2, 0, 1, 0],
    [735, 330, 1, 0, 1, 0],
    [330, 545, 1, 0, 1, 0],
    [905, 540, 1, 0, 0.8, 0],
    [500, 520, 2, 0, 0.5, 0],
    [475, 660, 2, 0, 0.8, 0],
    [690, 545, 0, 1, 1, 0],
    [735, 668, 1, 0, 1, 0],
  ],
  [
    [300, 285, 1, 0, 1, 20],
    [520, 222, 0, 0, 0.8, -30],
    [735, 232, 2, 0, 1, 15],
    [930, 330, 1, 1, 0.5, 0],
    [190, 440, 2, 1, 0.8, 10],
    [430, 360, 0, 1, 1, 25],
    [800, 390, 2, 0, 1, -20],
    [1000, 470, 0, 0, 1, 15],
    [270, 580, 0, 1, 0.5, 0],
    [440, 590, 2, 0, 1, -25],
    [860, 590, 1, 0, 1, 12],
    [620, 560, 1, 0, 0.8, 30],
    [610, 690, 2, 1, 1, 20],
  ],
  [
    [340, 250, 0, 0, 0.5, 10],
    [560, 235, 2, 1, 1, 10],
    [790, 245, 1, 0, 0.8, -15],
    [955, 340, 0, 1, 1, -20],
    [250, 350, 1, 1, 1, 0],
    [700, 350, 0, 0, 1, 40],
    [170, 480, 0, 0, 0.8, -25],
    [400, 480, 2, 0, 1, 20],
    [1000, 500, 2, 0, 0.8, 25],
    [800, 520, 1, 1, 1, -10],
    [350, 620, 1, 0, 1, -18],
    [560, 640, 0, 1, 0.5, 0],
    [790, 660, 2, 0, 1, -30],
  ],
  [
    [380, 245, 1, 1, 0.8, 12],
    [610, 210, 0, 1, 1, 30],
    [890, 285, 2, 0, 1, 28],
    [220, 345, 2, 0, 1, -15],
    [760, 310, 2, 1, 0.5, 0],
    [470, 345, 1, 0, 1, -25],
    [985, 430, 0, 0, 0.8, 0],
    [310, 480, 0, 1, 0.8, -20],
    [840, 450, 0, 0, 1, -30],
    [220, 560, 1, 0, 1, 22],
    [480, 600, 0, 0, 1, 35],
    [930, 600, 1, 1, 0.5, 0],
    [700, 640, 1, 0, 1, -14],
  ],
]

// 잘못 썬 떡 [크기, 두께]
const ODD = [[1.0, 42], [0.42, 0], [0.72, 6], [0.36, 0], [0.95, 44], [0.5, 0], [0.4, 0], [0.9, 38], [0.6, 0]]

// 고명 조각들의 자리 [dx, dy]
const PIECES = {
  beef: [[46, -48], [-66, -30], [48, 42], [-58, 58]],
  clam: [[0, 0]],
  sausage: [[-40, 22], [52, -24]],
  corn_cheese_tteok: [[0, 0]],
  egg: [[0, 0]],
  kimchi: [[46, 28], [-42, -18]],
  seaweed: [[0, 0]],
  green_onion: [[-78, 14], [-8, -22], [-22, 44], [66, 10], [104, -62]],
  // 수제비 재료 (시안 art-src/mock_hidden_bowl.py)
  potato: [[-40, -10], [60, 60]],
  zucchini: [[30, -20], [-60, 50]],
  onion: [[0, 0]],
}

// 고명이 좋아하는 자리 순서. L 왼쪽, R 오른쪽, C 가운데 위, F 앞
const WANT = {
  beef: 'LRCF',
  clam: 'LRCF',
  sausage: 'RLFC',
  corn_cheese_tteok: 'RLFC',
  egg: 'RLCF',
  kimchi: 'LRFC',
  seaweed: 'CFRL',
  green_onion: 'FCRL',
  potato: 'LRCF',
  zucchini: 'RLFC',
  onion: 'CFRL',
}
const AT = { L: [470, 430], R: [695, 415], C: [580, 355], F: [590, 505] }

// 국물에 잠기는 [높이, 진하기]. 없으면 잠기지 않는다
const SOAK = {
  beef: [0.22, 0.45],
  clam: [0.24, 0.8],
  corn_cheese_tteok: [0.24, 0.8],
  sausage: [0.2, 0.6],
  kimchi: [0.2, 0.45],
  egg: [0.12, 0.35],
  potato: [0.22, 0.5],
  zucchini: [0.18, 0.4],
  onion: [0.15, 0.35],
}
const BIG = { clam: 1.28, corn_cheese_tteok: 1.28 } // 알아보기 어려운 것은 더 크게 (나머지는 1.13배)

const CENTER = { x: 577, y: 425 }
const last = ['seaweed', 'green_onion'] // 맨 위에 얹는 고명

// 고명마다 자리를 정하고, 전체가 가운데에 오게 옮긴다
function places(ids) {
  if (ids.length === 1 && ids[0] !== 'green_onion') return { [ids[0]]: CENTER }
  const free = new Set('LRCF')
  const put = {}
  for (const id of ids) {
    const spot = [...WANT[id]].find((s) => free.has(s))
    free.delete(spot)
    put[id] = { x: AT[spot][0], y: AT[spot][1] }
  }
  const mean = (axis) => ids.reduce((sum, id) => sum + put[id][axis], 0) / ids.length
  const mx = CENTER.x - mean('x')
  const my = CENTER.y - mean('y')
  return Object.fromEntries(ids.map((id) => [id, { x: put[id].x + mx, y: put[id].y + my }]))
}

export function bowlPlan(game) {
  const { broth, toppings } = game.soup
  const ids = visibleToppings(toppings)
  const at = places(ids)
  const order = [...ids].sort((a, b) => last.indexOf(a) - last.indexOf(b) || at[a].y - at[b].y)
  return {
    broth,
    color: doughColor(game.dough.liquid),
    // 떡 13개를 썰기에서 누른 결과(10번)에서 하나씩 번갈아 가져온다. 잘못 썬 부분의 떡만 들쭉날쭉
    tteok: SPOTS[game.layout].map(([x, y, shape, flip, sink, rot], i) => {
      const { results } = game.slice
      const [scale, thick] = results[i % Math.max(results.length, 1)] === 'good' ? [0.93, 10] : ODD[i % ODD.length]
      return { x, y, shape, flip: Boolean(flip), rot, sink, scale, thick }
    }),
    garlic: toppings.includes('garlic'),
    kimchi: toppings.includes('kimchi'),
    cheese: toppings.includes('corn_cheese_tteok'),
    // 수제비(히든 메뉴)면 떡 대신 얇게 뜯은 수제비 조각
    sujebi: hiddenMenu(game.soup, game.dough) === 'sujebi',
    toppings: order.flatMap((id) => {
      const z = BIG[id] ?? 1.13
      return PIECES[id].map(([dx, dy], i) => ({
        id,
        piece: `${id}_${i}`,
        x: at[id].x + dx * z,
        y: at[id].y + dy * z,
        soak: SOAK[id] ?? null,
      }))
    }),
  }
}
