// 5단계: 시식. 기니 훈장님이 한 입 먹고 평가한다 (시안: docs/mockups/5-taste.png, 5-taste-*.gif)
import { drawBowl } from '../art/bowl.js'
import { bowlPlan } from '../art/bowlPlan.js'
import { makeSteam } from '../art/steam.js'
import { EXIT_BTN, RESTART_BTN } from '../layout.js'
import { doughColor, newGame, reviewLines } from '../rules/game.js'
import { newTaste, splitLine, tapTaste, tasteView, tickTaste } from '../rules/tasteShow.js'
import { COLOR, FONT, box, pixels, plate, ps, sign, soft, text, touched, zoom } from '../ui.js'

const DOT = 10
const END_AT = [1885, 1040] // 휴대폰에서 오른쪽 아래 버튼들이 줄어들 때 붙어 있을 자리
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
        if (touched(RESTART_BTN, x, y, ...END_AT, 12, ps())) {
          ctx.game = newGame()
          ctx.go('broth')
        } else if (ctx.inVillage && touched(EXIT_BTN, x, y, ...END_AT, 12, ps())) ctx.exit()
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
      bowl ??= drawBowl(bowlPlan(ctx.game), art)
      steam ??= makeSteam()
      const full = (img) => pixels(c, img, 0, 0, 1920, 1080)

      c.drawImage(art.bg_flowers, 0, 0)
      full(art.taste_bg)
      const shrunk = (draw) => {
        c.save()
        c.translate(SHRINK.x, SHRINK.y)
        c.scale(SHRINK.k, SHRINK.k)
        c.translate(-SHRINK.x, -SHRINK.y)
        draw()
        c.restore()
      }
      shrunk(() => pixels(c, art[`face_${face}`], 640, (2 + hop) * 20, 640, 840))
      full(art.taste_table) // 작업대가 훈장님 앞에 온다 (작업대는 줄이지 않는다)
      shrunk(() => {
        pixels(c, bowl, 680, 625, bowl.width * 5, bowl.height * 5)
        if (face === 'bite') full(art[`spoon_${color}`])
        if (face === 'cover') pixels(c, art.sweat, 0, hop * 20, 1920, 1080) // 땀방울도 몸과 함께 움찔
        if (face === 'happy') full(art.sparkle)
        full(steam(time, face !== 'bite'))
      })

      sign(c, ['시', '식'], 5) // 다섯 단계를 다 마쳤으니 구슬이 모두 밝다
      if (line >= 0) zoom(c, 768, 424, () => bubble(c, splitLine(review.lines[line])), soft()) // 꼬리 끝은 그 자리
      // 오른쪽 아래 버튼들도 다른 화면의 버튼처럼 0.8배
      zoom(c, ...END_AT, () => {
        if (canRestart) {
          endButton(c, RESTART_BTN, '다시 만들기', 62, COLOR.yellow)
          if (ctx.inVillage) endButton(c, EXIT_BTN, '마을로', 58, COLOR.cream)
        } else if (face === 'calm') note(c, '누르면 한 입!')
        else if (line >= 0) note(c, '누르면 다음 말씀')
      }, ps())
    },
  }
}

// 말풍선. 꼬리는 훈장님 얼굴을 향한다
function bubble(c, lines) {
  for (const [k, color] of [[7, COLOR.brown], [0, COLOR.cream]]) {
    box(c, 228 - k, 100 - k, 472 + k * 2, 250 + k * 2, 60, color)
    c.beginPath()
    c.moveTo(650 - k, 270 - k)
    c.lineTo(768 + k * 2.5, 424 + k)
    c.lineTo(590 - k * 2, 343 + k)
    c.fill()
  }
  // 긴 대사는 말풍선 밖으로 나가지 않게 글자를 조금 줄인다 (안쪽 너비 420)
  c.font = FONT.body.replace('1px', '72px')
  const widest = Math.max(...lines.map((line) => c.measureText(line).width))
  const size = Math.min(72, Math.floor((72 * 420) / widest))
  lines.forEach((line, i) => text(c, line, 464, 225 + (i - (lines.length - 1) / 2) * 76, size, COLOR.brown, 'body')) // 말씀은 프리텐다드 (사용자 결정 2026-12-15)
}

function note(c, str) {
  box(c, 1545, 948, 340, 82, 18, COLOR.redDark)
  box(c, 1545, 940, 340, 80, 18, COLOR.cream)
  text(c, str, 1715, 980, 40, COLOR.brown, 'body')
}

function endButton(c, rect, str, size, color) {
  plate(c, rect, color)
  text(c, str, rect.x + rect.w / 2, rect.y + rect.h / 2, size, COLOR.brown)
}
