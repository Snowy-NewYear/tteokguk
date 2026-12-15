// 시식 장면의 순서 (화면과 무관): 나옴 → 한 입 → 오물오물 → 음미 → 웃음 또는 입 가리기 → 대사
const CHEW = Array.from({ length: 4 }, () => [['chew1', 0.25, 0], ['chew2', 0.25, -1]]).flat()
const LAUGH = Array.from({ length: 4 }, () => [['happy', 0.24, -1], ['happy', 0.24, 0]]).flat()

// [얼굴, 보여 주는 시간(초), 몸의 높이(-1 위, 1 아래)]
const EAT = [['bite', 0.7, 0], ...CHEW, ['think', 1.1, 0]] // 여기까지는 성공과 실패가 똑같다
// 실패: 눈을 꼭 감고 손으로 입을 가린 채 움찔움찔하다가 잠깐 참는다 (사용자 그림 2026-12-15)
const COVER = [...Array.from({ length: 3 }, () => [['cover', 0.14, -1], ['cover', 0.14, 0]]).flat(), ['cover', 1.2, 0]]
const MORE = [['happy', 1.6, 0], ['bite', 0.7, 0], ...CHEW] // 맛있게 한 숟갈 더
const WIN = [...EAT, ...LAUGH, ...MORE, ...MORE, ...MORE, ...LAUGH]
const FAIL = [...EAT, ...COVER]

const length = (list) => list.reduce((sum, [, sec]) => sum + sec, 0)
const TALK = { true: length(EAT), false: length(FAIL) } // 말하기 시작하는 때(초)

// t 첫 입을 누르고 지난 시간(null이면 아직), line 지금 대사 번호
export const newTaste = (ok, lines) => ({ ok, lines, t: null, line: 0 })

const talking = (s) => s.t !== null && s.t >= TALK[s.ok]

export function tapTaste(s) {
  if (s.t === null) return { ...s, t: 0 }
  if (!talking(s)) return s
  return { ...s, line: Math.min(s.line + 1, s.lines - 1) }
}

export const tickTaste = (s, dt) => (s.t === null ? s : { ...s, t: s.t + dt })

// 지금 보여 줄 것. line은 대사가 없으면 -1
export function tasteView(s) {
  if (s.t === null) return { face: 'calm', hop: 0, line: -1, canRestart: false }
  const line = talking(s) ? s.line : -1
  const canRestart = line === s.lines - 1
  let left = s.t
  for (const [face, sec, hop] of s.ok ? WIN : FAIL) {
    if (left < sec) return { face, hop, line, canRestart }
    left -= sec
  }
  return { face: s.ok ? 'happy' : 'hmm', hop: 0, line, canRestart }
}

// 대사를 두 줄의 길이가 가장 비슷한 띄어쓰기에서 나눈다
export function splitLine(str) {
  const words = str.split(' ')
  const cuts = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  if (!cuts.length) return [str]
  const longest = (pair) => Math.max(...pair.map((s) => s.length))
  return cuts.reduce((best, pair) => (longest(pair) < longest(best) ? pair : best))
}
