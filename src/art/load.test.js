import { expect, test } from 'vitest'
import { loadArt } from './load.js'

test('확장자를 뺀 이름으로 찾고, 진행 정도를 알려 준다', async () => {
  const steps = []
  const art = await loadArt(['a.png', 'b.webp'], (v) => steps.push(v), async (url) => url)
  expect(Object.keys(art)).toEqual(['a', 'b'])
  expect(art.b).toMatch(/art\/b\.webp$/)
  expect(steps).toEqual([0.5, 1])
})

test('한 장이라도 실패하면 실패로 알린다', async () => {
  const load = async (url) => { if (url.includes('b')) throw new Error('끊김') }
  await expect(loadArt(['a.png', 'b.png'], () => {}, load)).rejects.toThrow('끊김')
})
