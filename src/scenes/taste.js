// 5단계: 시식. 기니 훈장님이 한 입 먹고 평가한다 (시안: docs/mockups/5-taste.png, 5-taste-*.gif)
import { drawBowl } from '../art/bowl.js'
import { makeSteam } from '../art/steam.js'
import { EXIT_BTN, RESTART_BTN } from '../layout.js'
import { doughColor, newGame, reviewLines } from '../rules/game.js'
import { newTaste, splitLine, tapTaste, tasteView, tickTaste } from '../rules/tasteShow.js'
import { COLOR, FONT, bubbleBox, corner, lift, pixels, plate, ps, sign, soft, text, touched, wide, zoom } from '../ui.js'

const DOT = 10
const END_AT = [1885, 1040] // 휴대폰에서 오른쪽 아래 버튼들이 줄어들 때 붙어 있을 자리 (아이폰 홈 막대를 피해 아래 판 버튼처럼 lift()만큼 올려 그린다)
// 훈장님·그릇·숟가락·김을 함께 0.9배로 줄여서 그릇이 화면 안에 다 들어오게 한다 (아트 디렉터 피드백 2026-12-17)
// 함께 줄여야 숟가락이 그릇과 입 사이에 그대로 맞는다. (960, 385)를 가운데로 줄이면 그릇 아래 끝이 1060쯤에 온다
const SHRINK = { k: 0.9, x: 960, y: 385 }
const READ = 0.6 // 마지막 말씀이 나오고 나서 버튼을 잠가 두는 시간(초). 빨리 누르다 말씀을 놓치지 않게

export function makeTaste() {
  let ctx
  let review
  let show
  let bowl // 완성 떡국 그림. 처음 그릴 때 한 번만 만든다
  let steam
  let time
  let shownFor // 마지막 말씀이 나와 있던 시간
  return {
    enter(context) {
      ctx = context
      review = reviewLines(ctx.game)
      show = newTaste(review.ok, review.lines.length)
      bowl = null
      time = 0
      shownFor = 0
    },
    tap(x, y) {
      if (tasteView(show).canRestart) {
        if (shownFor < READ) return
        if (touched(RESTART_BTN, x, y + lift(), ...END_AT, 12, ps())) {
          ctx.game = newGame()
          ctx.go('broth')
        } else if (ctx.inVillage && touched(EXIT_BTN, x, y + lift(), ...END_AT, 12, ps())) ctx.exit()
      } else show = tapTaste(show)
    },
    update(dt) {
      time += dt
      if (tasteView(show).canRestart) shownFor += dt
      show = tickTaste(show, dt)
    },
    draw(c) {
      const { art } = ctx
      const color = doughColor(ctx.game.dough.liquid)
      const { face, hop, line, canRestart } = tasteView(show)
      bowl ??= drawBowl(ctx.game, ctx.bowlArt)
      steam ??= makeSteam()
      const full = (img) => pixels(c, img, 0, 0, 1920, 1080)

      wide(c, () => c.drawImage(art.bg_flowers, 0, 0)) // 옆으로 긴 화면이면 양옆까지
      wide(c, () => full(art.taste_bg))
      const shrunk = (draw) => {
        c.save()
        c.translate(SHRINK.x, SHRINK.y)
        c.scale(SHRINK.k, SHRINK.k)
        c.translate(-SHRINK.x, -SHRINK.y)
        draw()
        c.restore()
      }
      shrunk(() => pixels(c, art[`face_${face}`], 640, (2 + hop) * 20, 640, 840))
      wide(c, () => full(art.taste_table)) // 작업대가 훈장님 앞에 온다 (작업대는 줄이지 않는다)
      shrunk(() => {
        // 그릇 한 칸을 6px로 (96×88칸 → 576×528). 작업대 그림의 그릇 그림자 위에 앉도록 맞춘 자리
        pixels(c, bowl, 705, 586, bowl.width * 6, bowl.height * 6)
        if (face === 'bite') full(art[`spoon_${color}`])
        if (face === 'cover') pixels(c, art.sweat, 0, hop * 20, 1920, 1080) // 땀방울도 몸과 함께 움찔
        if (face === 'happy') full(art.sparkle)
        full(steam(time, face !== 'bite'))
      })

      sign(c, ['시', '식'], 5) // 다섯 단계를 다 마쳤으니 구슬이 모두 밝다
      if (line >= 0) zoom(c, 768, 424, () => bubble(c, splitLine(review.lines[line])), soft()) // 꼬리 끝은 그 자리
      // 오른쪽 아래 버튼들도 다른 화면의 버튼처럼 0.8배
      c.save()
      c.translate(0, -lift())
      zoom(c, ...END_AT, () => {
        if (canRestart) {
          endButton(c, RESTART_BTN, '다시 만들기', 62, COLOR.yellow)
          if (ctx.inVillage) endButton(c, EXIT_BTN, '나가기', 58, COLOR.beige) // 물러나는 버튼은 연한 베이지
        }
      }, ps())
      // "누르면 한 입!"·"누르면 다음 말씀"은 오른쪽 위 [← 나가기]와 같은 크기로
      // (수정 요청 2026-12-20: "너무 작아서 로비로 부분과 사이즈 동일하게")
      if (!canRestart) {
        if (face === 'calm') zoom(c, ...END_AT, () => bite(c), corner())
        else if (line >= 0) zoom(c, ...END_AT, () => note(c, '누르면 다음 말씀'), corner())
      }
      c.restore()
    },
  }
}

// 말풍선. 꼬리는 훈장님 얼굴을 향한다
// 아트 디렉터 피드백 2026-12-17: 다른 버튼처럼 도트 테두리로, 꼬리는 짧게 (도트 계단)
const TAIL = [
  [606, 666],
  [630, 680],
  [654, 694],
  [678, 706],
  [700, 716],
] // 꼬리 한 줄마다 [왼쪽, 오른쪽]. 위에서부터 12px씩
// 왼쪽 위 톱니바퀴(간판 오른쪽)와 겹치지 않게 위쪽을 50 내렸다 (아래쪽과 꼬리는 그대로. 사용자 결정 2026-12-20: 설정은 왼쪽 위)
function bubble(c, lines) {
  bubbleBox(c, { x: 228, y: 150, w: 472, h: 200 })
  const row = (i, [l, r], k, color) => {
    c.fillStyle = color
    c.fillRect(l - k, 344 + i * 12, r - l + k * 2, 12 + k)
  }
  TAIL.forEach((t, i) => row(i, t, 6, COLOR.brown)) // 윤곽
  TAIL.forEach((t, i) => row(i, t, 0, COLOR.cream)) // 속 (말풍선 아래 윤곽을 덮어 이어지게)
  // 긴 대사는 말풍선 밖으로 나가지 않게 글자를 조금 줄인다 (안쪽 너비 420)
  c.font = FONT.body.replace('1px', '72px')
  const widest = Math.max(...lines.map((line) => c.measureText(line).width))
  const size = Math.min(72, Math.floor((72 * 420) / widest))
  lines.forEach((line, i) => text(c, line, 464, 250 + (i - (lines.length - 1) / 2) * 76, size, COLOR.brown, 'body')) // 말씀은 프리텐다드 (사용자 결정 2026-12-15)
}

// 오른쪽 아래 안내 버튼. 화면 아무 데나 눌러도 되지만, 어디를 누르면 되는지 버튼처럼 보여 준다
const NOTE = { x: 1405, y: 926, w: 480, h: 100 } // 높이와 글씨(50)가 [← 나가기] 버튼과 같다
// "누르면 한 입!": 노란 도트 버튼 + 숟가락 그림 (아트 디렉터 피드백 2026-12-17)
// 비스듬히 누운 은수저 (사용자가 그려 준 모양 그대로, 2026-12-17)
// o 윤곽(갈색), w 밝은 면, l 연한 회색, g 회색 그늘, d 짙은 회색(오목한 곳)
const SPOON = [
  '............oooo.',
  '..........oowwwgo',
  '.........owwggglo',
  '........owgddlllo',
  '........owgdllwgo',
  '........owllwwgo.',
  '.......oglwwggo..',
  '......owgooooo...',
  '.....owgo........',
  '....owgo.........',
  '...owgo..........',
  '..owgo...........',
  '.owwgo...........',
  'owlgo............',
  'oggo.............',
  '.oo..............',
]
const SPOON_COLOR = {
  o: 'rgb(80,46,38)',
  w: 'rgb(255,250,228)',
  l: 'rgb(222,218,218)',
  g: 'rgb(173,156,151)',
  d: 'rgb(129,116,122)',
}
function bite(c) {
  plate(c, NOTE, COLOR.yellow)
  const k = 3.5 // 숟가락 도트 하나 (버튼 너비 안에 글자와 함께 들어가게)
  const size = 50
  c.font = FONT.title.replace('1px', `${size}px`)
  const str = '누르면 한 입!'
  const gap = 10
  const icon = SPOON[0].length * k
  const width = icon + gap + c.measureText(str).width
  const left = NOTE.x + NOTE.w / 2 - width / 2
  const mid = NOTE.y + NOTE.h / 2
  const top = Math.round(mid - (SPOON.length * k) / 2)
  SPOON.forEach((r, j) =>
    [...r].forEach((d, i) => {
      if (!SPOON_COLOR[d]) return
      c.fillStyle = SPOON_COLOR[d]
      c.fillRect(left + i * k, top + j * k, k, k)
    }),
  )
  text(c, str, left + icon + gap + (width - icon - gap) / 2, mid, size, COLOR.brown)
}

// "누르면 다음 말씀": 크림색 도트 판
function note(c, str) {
  plate(c, NOTE, COLOR.cream)
  text(c, str, NOTE.x + NOTE.w / 2, NOTE.y + NOTE.h / 2, 50, COLOR.brown)
}

function endButton(c, rect, str, size, color) {
  plate(c, rect, color)
  text(c, str, rect.x + rect.w / 2, rect.y + rect.h / 2, size, COLOR.brown)
}
