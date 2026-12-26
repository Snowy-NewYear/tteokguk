// 한 판 전체의 상태와 훈장님 평가 (화면과 무관)
// 그림과 판정이 모두 여기서 만든 game 하나를 읽는다
import { LINES } from '../config.js'
import { doughOk, hiddenMenu, newDough, newSoup, soupOk } from './pick.js'
import { newPound, poundOk } from './pound.js'
import { newSlice, sliceOk } from './slice.js'

// 새 판
export const newGame = () => ({
  soup: newSoup(),
  dough: newDough(),
  pound: newPound(),
  slice: newSlice(),
})

// 실패한 단계 번호들(0부터)을 대사로. 첫 대사와 마지막 대사는 혼자 들어도 자연스러운 말로 바꾼다
const failLines = (steps) =>
  steps.map((step, i) => {
    const first = i === 0 && LINES.failFirst[step]
    const last = i === steps.length - 1 && LINES.failLast[step]
    return first || last || LINES.fail[step]
  })

// 네 단계를 따로 판정해서, 실패한 단계의 대사를 순서대로 돌려준다
// 히든 메뉴 재료가 맞으면 국물·고명과 반죽은 통과로 치고, 떡방아·썰기까지 성공하면 특별 성공(hidden에 메뉴 이름)
export function reviewLines(game) {
  const menu = hiddenMenu(game.soup, game.dough)
  const passed = [menu || soupOk(game.soup), menu || doughOk(game.dough), poundOk(game.pound), sliceOk(game.slice)]
  const ok = passed.every(Boolean)
  if (!ok) return { ok, hidden: null, lines: failLines([0, 1, 2, 3].filter((i) => !passed[i])) }
  return { ok, hidden: menu, lines: menu ? LINES.hidden[menu] : [LINES.win] }
}

// 떡 색. 물과 우유는 똑같이 흰색
export const doughColor = (liquid) => (liquid === 'honey' || liquid === 'buldak' ? liquid : 'white')
