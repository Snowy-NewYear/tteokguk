// 재료 고르기 규칙 (화면과 무관)
// 1단계 = 국물과 고명(soup), 2단계 = 반죽(dough)
// 받은 상태는 바꾸지 않고 늘 새 상태를 돌려준다
import { HIDDEN, RECIPE } from '../config.js'

// 같은 것을 다시 누르면 취소, 다른 것을 누르면 교체
const swap = (now, id) => (now === id ? null : id)

// ── 1단계: 국물과 고명 ──
export const newSoup = () => ({ broth: null, toppings: [] }) // toppings는 고른 순서

export const pickBroth = (soup, id) => ({ ...soup, broth: id })

// 누르면 담기고, 다시 누르면 그것만 빠진다
export const toggleTopping = (soup, id) => ({
  ...soup,
  toppings: soup.toppings.includes(id)
    ? soup.toppings.filter((t) => t !== id)
    : [...soup.toppings, id],
})

export const canNextBroth = (soup) => soup.broth !== null

// 성공 = 정답 국물 + 묶음마다 하나 이상 + 오답 재료 없음
export function soupOk(soup) {
  const { broth, groups } = RECIPE
  return (
    broth.includes(soup.broth) &&
    groups.every((group) => group.some((id) => soup.toppings.includes(id))) &&
    soup.toppings.every((id) => groups.flat().includes(id))
  )
}

// ── 2단계: 반죽 ──
export const newDough = () => ({ powder: null, liquid: null })

export const pickPowder = (dough, id) => ({ ...dough, powder: swap(dough.powder, id) })

export const pickLiquid = (dough, id) => ({ ...dough, liquid: swap(dough.liquid, id) })

export const canNextDough = (dough) => dough.powder !== null && dough.liquid !== null

export const doughOk = (dough) => dough.powder === RECIPE.powder && dough.liquid === RECIPE.liquid

// ── 히든 메뉴: 맞으면 그 이름('malatang', 'sujebi'), 아니면 null ──
export function hiddenMenu(soup, dough) {
  const same = (a, b) => a.length === b.length && a.every((id) => b.includes(id))
  const hit = Object.entries(HIDDEN).find(
    ([, m]) =>
      soup.broth === m.broth && same(soup.toppings, m.toppings) && dough.powder === m.powder && dough.liquid === m.liquid,
  )
  return hit ? hit[0] : null
}
