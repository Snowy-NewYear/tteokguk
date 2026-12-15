import { expect, test } from 'vitest'
import { HELP_PAGES, RUMOR, helpStep } from './help.js'

test('게임 방법은 다섯 장 (시식은 따로 없다), 장마다 사진 또는 진짜 장면 움짤', () => {
  expect(HELP_PAGES).toHaveLength(5)
  expect(HELP_PAGES.map((p) => p.art || p.demo)).toEqual(['help_broth', 'tray', 'help_dough', 'pound', 'slice'])
  expect(HELP_PAGES.flatMap((p) => p.lines).join(' ')).not.toMatch(/\d/) // 성공 기준(몇 초, 몇 번)은 알려 주지 않는다
  expect(RUMOR).toBe('쉿! 숨겨진 메뉴가 있다는 소문이...')
})

test('첫 장의 [닫기]·✕ 는 닫고, 이전·다음으로 넘기고, 마지막 장 [시작]은 게임 시작', () => {
  expect(helpStep(0, 'back')).toBe(-1)
  expect(helpStep(3, 'close')).toBe(-1)
  expect(helpStep(2, 'back')).toBe(1)
  expect(helpStep(2, 'next')).toBe(3)
  expect(helpStep(4, 'next')).toBe('start')
})
