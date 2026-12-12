import { expect, test } from 'vitest'
import { newPose, poseHit, poseTick } from './poundPose.js'

test('친 순간 바로 내려간다', () => expect(poseHit(newPose(), 1).name).toBe('hit'))

test('0.09초 뒤 올라온다', () => {
  expect(poseTick(poseHit(newPose(), 1), 0.08).name).toBe('hit')
  expect(poseTick(poseHit(newPose(), 1), 0.1).name).toBe('up')
})

test('네 번째 뒤에는 흰 토끼가 뒤집는다', () => {
  const p = poseTick(poseHit(newPose(), 4), 0.1)
  expect(p.name).toBe('flip')
  expect(poseTick(p, 0.1).name).toBe('flip')
  expect(poseTick(p, 0.2).name).toBe('up')
})

test('빠르게 쳐도 떨리지 않고 바로 다음 치기', () => {
  const p = poseTick(poseHit(newPose(), 4), 0.1)
  expect(poseHit(p, 5).name).toBe('hit')
})
