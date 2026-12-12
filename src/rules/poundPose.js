// 떡방아 동작 (화면과 무관): 지금 토끼들이 어떤 자세인지
// up = 떡메 들기, hit = 내려치기, flip = 흰 토끼가 떡 뒤집기
const HIT = 0.09 // 내려친 모습을 보여 주는 시간(초)
const FLIP = 0.2 // 뒤집는 시간(초)
const EVERY = 4 // 몇 번 칠 때마다 한 번 뒤집을지

export const newPose = () => ({ name: 'up', left: 0, flip: false })

// 칠 때마다 준비 동작 없이 바로 내려친다. 그래서 빠르게 쳐도 떡메가 공중에서 떨리지 않는다
export const poseHit = (_, hits) => ({ name: 'hit', left: HIT, flip: hits % EVERY === 0 })

export function poseTick(pose, dt) {
  if (pose.name === 'up') return pose
  const left = pose.left - dt
  if (left > 0) return { ...pose, left }
  if (pose.name === 'hit' && pose.flip) return { name: 'flip', left: FLIP, flip: false }
  return newPose()
}
