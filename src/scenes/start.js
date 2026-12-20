// 시작 화면: 눈 마당의 떡국 솥 (시안: art-src/mock_start_pot.py)
import { drawFire, drawSteam } from '../art/hearth.js'
import { makeHelp } from '../help.js'
import { newGame } from '../rules/game.js'
import { H, W } from '../screen.js'
import { COLOR, button, corner, dim, pixels, plate, ps, soft, text, toLeft, toRight, touched, wide, zoom } from '../ui.js'

const START = { x: 720, y: 900, w: 480, h: 140 } // 수정 요청 2026-12-20: 메인 버튼을 조금 크게
// 왼쪽 위 [← 나가기] 버튼: 마을로 간다 (마을에서 들어왔을 때만). 얼음썰매·윷놀이처럼 왼쪽 위에 둔다
// (사용자 결정 2026-12-19. 처음에는 시작 버튼 왼쪽에 두었다가 옮겼다)
const VILLAGE = { x: 40, y: 40, w: 280, h: 100 }
const VILLAGE_AT = [40, 40] // 실제 화면 왼쪽 끝에 붙어서 줄어든다
const BACK = '...o..... ..oo..... .ooooooo. oooooooo. .ooooooo. ..oo..... ...o.....'.split(' ')
// 마당 그림(솥·토끼·울타리)과 제목 간판을 줄이는 비율 (사용자 피드백 2026-12-18: "간판·솥·토끼 부분이 너무 큼")
// 마당은 화면 아래 가운데에 붙인 채로 줄인다. 0.8배면 도트 한 칸이 10px → 8px로 고르게 줄어든다
const YARD_K = 0.8
const TITLE_K = 1 // 수정 요청 2026-12-20: 간판이 작고 위에 붙어 있다 → 줄이지 않고 내려서 위쪽 빈 곳을 채운다
// 오른쪽 위 톱니바퀴 왼쪽의 [게임 방법] 버튼 (책 그림 + 글자)
// (사용자 결정 2026-12-19: ? 대신 윷놀이·얼음썰매와 같은 "게임 방법" 글자 버튼)
const HELP = { x: 1460, y: 40, w: 280, h: 100 } // 제목 간판과 떨어지게 폭을 줄였다
// 휴대폰에서 줄어들 때 붙어 있을 자리
const START_AT = [960, 1050]
const HELP_AT = [1880, 40] // 톱니바퀴와 같이 실제 화면 오른쪽 끝에 붙어서 줄어든다
// 펼친 책 그림 (윷놀이·얼음썰매와 같은 모양): b 갈색 표지, p 크림색 책장, s 접힌 가운데 그림자, l 글줄
const BOOK = '..ppp....ppp.. .pppppssppppp. bpllllssllllpb bpppppsspppppb bpllllssllllpb bpppppsspppppb bplllpsslllppb bpppppsspppppb bbbbbbppbbbbbb .bbbbbbbbbbbb.'.split(' ')
const BOOK_COLORS = { b: 'rgb(139,74,34)', p: 'rgb(255,243,214)', s: 'rgb(217,181,122)', l: 'rgb(181,138,85)' }

export function makeStart() {
  let ctx
  let time = 0 // 불과 김을 움직이는 시간(초)
  let first = false // 처음 온 사람에게 저절로 연 게임 방법이 열려 있는지
  let startAfter = false // 게임 방법 버튼 알려 주기를 닫으면 바로 게임을 시작할지 (마지막 장의 [시작]으로 닫았을 때)
  // 마지막 장의 [시작]은 바로 게임 시작. 단, 처음 저절로 연 게임 방법이면 게임 방법 버튼부터 알려 준다
  const help = makeHelp(() => {
    if (first) startAfter = true
    else ctx.go('broth')
  })
  // 게임 방법 버튼 알려 주기: 화면을 어둡게 하고 게임 방법 버튼만 빛나게, 위아래로 움직이는 화살표로 가리킨다 (처음 한 번만)
  // 설정 버튼보다 위에 그리고 먼저 누름을 받도록 main.js가 ctx.coach를 쓴다
  // (사용자 요청 2026-12-18: "검은화면 돼서 물음표 알려주는 걸 … 떡국만들기에도", 얼음썰매와 같은 안내)
  const coach = {
    draw: (c) => drawCoach(c, time),
    tap() {
      ctx.coach = null
      ctx.play?.('plate')
      if (startAfter) ctx.go('broth')
      startAfter = false
    },
  }
  // 처음 저절로 연 게임 방법이 닫혔으면 게임 방법 버튼 알려 주기를 띄운다
  function afterHelp() {
    if (!first || help.open) return
    first = false
    ctx.coach = coach
  }
  return {
    enter(context) {
      ctx = context
      ctx.game = newGame() // 들어올 때마다 새 판
      ctx.coach = null
      help.close()
      first = false
      startAfter = false
      // 처음 온 사람이면 시작 화면에 들어오자마자 게임 방법을 연다
      // (사용자 요청 2026-12-18: "맨 처음 게임에 접속했을 때 게임 안내 문구를 띄우도록")
      if (ctx.seen && !ctx.seen.has()) {
        ctx.seen.mark()
        help.show()
        first = true
      }
    },
    tap(x, y) {
      if (help.tap(x, y)) return afterHelp()
      if (ctx.inVillage && touched(VILLAGE, x - toLeft(), y, ...VILLAGE_AT, 30, corner())) return ctx.exit() // 실제 화면 왼쪽 끝에 붙어 있다
      if (touched(START, x, y, ...START_AT, 30, ps())) {
        // 처음 하는 사람이면 게임 방법을 먼저 보여 준다. 마지막 장의 [시작]으로 바로 게임에 들어간다 (사용자 결정 2026-12-17)
        if (ctx.seen && !ctx.seen.has()) {
          ctx.seen.mark()
          help.show()
        } else ctx.go('broth')
      } else if (touched(HELP, x - toRight(), y, ...HELP_AT, 30, corner())) { // 게임 방법 버튼은 실제 화면 오른쪽 끝에 붙어 있다
        ctx.seen?.mark() // 직접 열어 본 것도 본 것으로 친다
        help.show()
      }
    },
    update(dt) {
      time += dt
      help.update(dt)
    },
    draw(c) {
      const { bg_flowers: bg, start_yard: yard } = ctx.art
      wide(c, () => c.drawImage(bg, 0, 0)) // 옆으로 긴 화면이면 양옆까지
      // 줄어든 마당의 양옆 빈 곳은 그림 가장자리를 뒤집어 잇는다
      const small = (draw) => zoom(c, 960, H, draw, YARD_K)
      wide(c, () => small(() => pixels(c, yard, 0, 0, W, H)), 960 - 960 * YARD_K, 960 + 960 * YARD_K, 110) // 가장자리 울타리만
      small(() => {
        drawFire(c, time)
        drawSteam(c, time)
      })
      zoom(c, 960, 0, () => sign(c), soft() * TITLE_K)
      zoom(c, ...START_AT, () => button(c, START, '시작', 92), ps()) // 다른 버튼처럼 0.8배
      if (ctx.inVillage) {
        c.save()
        c.translate(toLeft(), 0) // 나가기 버튼은 실제 화면 왼쪽 끝에
        zoom(c, ...VILLAGE_AT, () => villageButton(c), corner())
        c.restore()
      }
      c.save()
      c.translate(toRight(), 0) // 게임 방법 버튼은 실제 화면 오른쪽 끝에
      zoom(c, ...HELP_AT, () => helpButton(c), corner())
      c.restore()
      help.draw(c, ctx.art)
    },
  }
}

// 끈에 매달린 제목 간판
function sign(c) {
  c.fillStyle = COLOR.rope
  for (const x of [600, 1314]) c.fillRect(x, 0, 6, 96)
  c.fillStyle = COLOR.redDark
  c.fillRect(500, 90, 920, 336)
  c.fillStyle = COLOR.red
  c.fillRect(508, 98, 904, 308)
  c.strokeStyle = COLOR.redLine
  c.lineWidth = 4
  c.strokeRect(528, 118, 864, 268)
  text(c, '떡국 만들기', 960, 252, 182, COLOR.signText) // 수정 요청 2026-12-20: '설날 떡국 만들기' → '떡국 만들기'
}

// [← 나가기] 버튼(마을로 간다): 크림색 판 위에 화살표와 글자 (게임 중 [← 나가기]와 같은 모양)
function villageButton(c) {
  const { x, y, w, h } = VILLAGE
  plate(c, VILLAGE, COLOR.cream)
  c.fillStyle = COLOR.brown
  const k = 5 // 화살표 도트 하나 크기
  const left = x + 56 - (BACK[0].length * k) / 2
  const top = y + h / 2 - (BACK.length * k) / 2
  BACK.forEach((row, j) => [...row].forEach((dot, i) => dot === 'o' && c.fillRect(left + i * k, top + j * k, k, k)))
  text(c, '나가기', x + 56 + (w - 56) / 2 + 4, y + h / 2, 50, COLOR.brown)
}

// [게임 방법] 버튼: 크림색 판 위에 책 그림과 글자
function helpButton(c) {
  plate(c, HELP, COLOR.cream)
  const k = 3.5 // 책 도트 하나 크기
  const left = HELP.x + 24
  const top = Math.round(HELP.y + HELP.h / 2 - (BOOK.length * k) / 2)
  BOOK.forEach((row, j) =>
    [...row].forEach((dot, i) => {
      if (dot === '.') return
      c.fillStyle = BOOK_COLORS[dot]
      c.fillRect(left + i * k, top + j * k, k, k)
    }),
  )
  text(c, '게임 방법', HELP.x + 24 + 49 + (HELP.w - 24 - 49) / 2 - 6, HELP.y + HELP.h / 2, 44, COLOR.brown) // 책 오른쪽 남은 곳 가운데
}

// 게임 방법 버튼 알려 주기 그리기: 화면 전체를 반투명한 검은색으로 덮고, 게임 방법 버튼을 금빛으로 빛나게 다시 그린 뒤
// 그 아래에서 위아래로 움직이는 화살표와 안내 글을 보여 준다. t: 시간(초)
function drawCoach(c, t) {
  dim(c, 'rgba(10,8,24,0.62)')
  const bob = Math.round(Math.abs(Math.sin(t * 3.5)) * -14) // 위로 살짝씩 튀어 오른다
  const glow = 0.6 + 0.4 * Math.abs(Math.sin(t * 2.6)) // 반짝반짝
  c.save()
  c.translate(toRight(), 0) // 게임 방법 버튼과 같은 자리(실제 화면 오른쪽 끝)
  zoom(c, ...HELP_AT, () => {
    // 게임 방법 버튼 둘레의 금빛
    c.save()
    c.shadowColor = `rgba(255,220,120,${glow})`
    c.shadowBlur = 60
    c.fillStyle = `rgba(255,233,160,${glow * 0.6})`
    c.beginPath()
    c.roundRect(HELP.x - 8, HELP.y - 8, HELP.w + 16, HELP.h + 16, 28) // 둥근 빛
    c.fill()
    c.restore()
    helpButton(c)
    // 위를 가리키는 도트 화살표 (크림색 + 진한 테두리)
    const ax = HELP.x + HELP.w / 2
    const ay = HELP.y + HELP.h + 30 + bob
    arrowUp(c, ax, ay, 9)
    // 안내 글 판
    const card = { x: HELP.x + HELP.w + 140 - 900, y: HELP.y + HELP.h + 170, w: 900, h: 190 } // 오른쪽 끝을 톱니바퀴 끝에 맞춘다
    plate(c, card, COLOR.cream)
    text(c, '오른쪽 위 게임 방법 버튼으로', card.x + card.w / 2, card.y + 66, 56, COLOR.brown, 'body')
    text(c, '언제든 게임 방법을 다시 볼 수 있어요', card.x + card.w / 2, card.y + 132, 56, COLOR.brown, 'body')
    text(c, '화면을 누르면 닫혀요', card.x + card.w / 2, card.y + card.h + 56, 44, COLOR.cream, 'body')
  }, corner())
  c.restore()
}

// 위를 가리키는 화살표 (크림색 + 진한 갈색 테두리, 모서리를 둥글게). (x, y): 화살촉 끝, k: 크기
// (사용자 피드백 2026-12-18: 도트 화살표가 어색해서 얼음썰매와 같은 모양으로)
function arrowUp(c, x, y, k) {
  const pts = [[0, 0], [5, 5], [2, 5], [2, 11], [-2, 11], [-2, 5], [-5, 5]]
  c.beginPath()
  pts.forEach(([px, py], i) => (i ? c.lineTo : c.moveTo).call(c, x + px * k, y + py * k))
  c.closePath()
  c.fillStyle = COLOR.cream
  c.fill()
  c.lineJoin = 'round'
  c.lineWidth = 10
  c.strokeStyle = COLOR.brown
  c.stroke()
}
