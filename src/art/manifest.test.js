import { readdirSync } from 'node:fs'
import { expect, test } from 'vitest'
import { BOWL, BROTHS, LIQUIDS, POWDERS, TOPPINGS } from '../config.js'
import { doughColor } from '../rules/game.js'
import { partPieces } from './rowPieces.js'
import { ART } from './manifest.js'

const names = ART.map((file) => file.replace(/\.(png|webp)$/, ''))
const ids = (list) => list.map((item) => item.id)
const has = (list) => expect(names).toEqual(expect.arrayContaining(list))

test('목록과 실제 그림 파일이 정확히 같고, 이름이 겹치지 않는다', () => {
  expect(readdirSync('public/art').sort()).toEqual([...ART].sort())
  expect(new Set(names).size).toBe(names.length)
})

test('시작 화면 그림이 있다', () => has(['start_yard', 'start_bowl']))

test('국물, 고명 그림이 재료마다 있다', () => {
  has(ids(BROTHS).map((id) => `broth_${id}`))
  has(ids(TOPPINGS).map((id) => `top_${id}`))
  has(['bg_flowers', 'bowl_empty', 'tray', 'plate', 'plate_shadow'])
})

test('반죽 그림 20장이 모든 조합에 있다', () => {
  const all = ['none', ...ids(POWDERS)].flatMap((p) => ['none', ...ids(LIQUIDS)].map((l) => `dough_${p}_${l}`))
  expect(all).toHaveLength(20)
  has(all)
})

test('떡방아와 썰기 그림이 떡 색마다 있다', () => {
  const colors = [...new Set(ids(LIQUIDS).map(doughColor))]
  has(['up', 'hit', 'flip'].flatMap((pose) => colors.map((c) => `pound_${pose}_${c}`)))
  for (const c of colors) {
    has([`rope_${c}`, `done_${c}_good`, `done_${c}_bad`])
    has([0, 1].flatMap((part) => [...partPieces(part, true), ...partPieces(part, false)]).map((p) => `cut_${c}_${p.w}_${p.h}_${p.e}`))
  }
  has(['slice_up', 'slice_down', 'slice_knife_up', 'slice_knife_down'])
})

test('시식 그림과 얼굴 9장, 그릇에 올릴 조각이 있다', () => {
  has(['calm', 'bite', 'chew1', 'chew2', 'think', 'happy', 'cover', 'hmm'].map((f) => `face_${f}`))
  has(['taste_bg', 'taste_table', 'sweat', 'sparkle'])
  has(['white', 'honey', 'buldak'].flatMap((c) => [`spoon_${c}`, `tt_${c}_0`, `tt_${c}_1`, `tt_${c}_2`]))
  has([...BOWL.order, 'garlic'].map((id) => `ck_${id}_0`)) // 그릇에 보이는 고명
  has(['sj_0', 'sj_1', 'sj_2']) // 수제비 조각
})
