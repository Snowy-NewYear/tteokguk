// 한 판 전체의 상태와 훈장님 평가 (화면과 무관)
// 그림과 판정이 모두 여기서 만든 game 하나를 읽는다
import { BOWL, LINES } from '../config.js'
import { doughOk, newDough, newSoup, soupOk } from './pick.js'
import { newPound, poundOk } from './pound.js'
import { newSlice, sliceOk } from './slice.js'

// 새 판. layout은 떡 배치 번호이고 판정과는 상관없다
export const newGame = (random = Math.random) => ({
  soup: newSoup(),
  dough: newDough(),
  pound: newPound(),
  slice: newSlice(),
  layout: Math.floor(random() * BOWL.layouts),
})

// 네 단계를 따로 판정해서, 실패한 단계의 대사를 순서대로 돌려준다
export function reviewLines(game) {
  const passed = [soupOk(game.soup), doughOk(game.dough), poundOk(game.pound), sliceOk(game.slice)]
  const ok = passed.every(Boolean)
  return { ok, lines: ok ? [LINES.win] : LINES.fail.filter((_, i) => !passed[i]) }
}

// 완성 떡국 위에 보이는 고명
export const visibleToppings = (ids) =>
  BOWL.order.filter((id) => ids.includes(id)).slice(0, BOWL.maxToppings)

// 떡 색. 물과 우유는 똑같이 흰색
export const doughColor = (liquid) => (liquid === 'honey' || liquid === 'buldak' ? liquid : 'white')
