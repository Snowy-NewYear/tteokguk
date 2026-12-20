// 게임 방법(도움말): 시작 화면 왼쪽 위 ? 버튼으로 연다. 여러 장을 [다음]으로 넘겨 본다 (연날리기 게임 방법을 참고)
// 한 장 = 제목 + 실제 게임 화면 사진(art) 또는 진짜 장면을 작게 돌리는 움짤(demo) + 짧은 설명. 마지막 장의 [시작]은 바로 게임을 시작한다
// 성공 기준(몇 초, 몇 번)은 알려 주지 않는다 (사용자 결정 2026-12-15)
// 시식은 장을 따로 두지 않고, 마지막 장에 작은 글씨로 숨은 메뉴 소문만 적는다 (사용자 결정 2026-12-15)
import { makeDemo } from './helpDemo.js'
import { COLOR, box, button, dim, inside, plate, text } from './ui.js'

export const RUMOR = '쉿! 숨겨진 메뉴가 있다는 소문이...'

export const HELP_PAGES = [
  { title: '① 국물 고르기', art: 'help_broth', lines: ['국물 하나를 골라요.'] },
  { title: '② 고명 담기', demo: 'tray', lines: ['넣고 싶은 고명을 눌러 쟁반에 담아요.', '다시 누르면 빠져요.'] },
  { title: '③ 반죽하기', art: 'help_dough', lines: ['가루 하나와 액체 하나를 골라요.'] },
  { title: '④ 떡방아 찧기', demo: 'pound', lines: ['화면을 빠르게 두드려 떡메를 쳐요.', '힘을 목표선 위로 올려 쫄깃한 떡을 만들어요!'] },
  { title: '⑤ 떡 썰기', demo: 'slice', lines: ['빨간 띠가 가운데 눈금에 오면 눌러요.', '토끼가 써는 박자에 맞춰 또 눌러요!'] },
]

// 사진과 설명 글은 크게, 버튼은 작게 (사용자 피드백 2026-12-18: "설명문과 사진 크기에 비해 버튼이 큼",
// 휴대폰에서 "설명문이 너무 작고, 몇 페이지인지 보여 주는 점이 버튼이랑 너무 가까움" → 점은 사진 바로 밑으로)
// 2026-12-18: "닫기·다음 버튼이 너무 아래" → 설명 글을 조금 줄이고 버튼과 판 아래쪽을 위로 올림
// 수정 요청 2026-12-20: 윷놀이 게임 방법 창보다 작아서 글씨·그림이 작다 → 판을 키우고 휴대폰에서도 줄이지 않는다.
// 쪽수(1/5)와 쪽 점은 뺀다 (제목 앞 ①과 겹친다). 이전·다음·닫기 버튼은 크게, 설명 글은 키우고 위아래 여백을 맞춘다
const CARD = { x: 290, y: 116, w: 1340, h: 944 }
const PIC = { x: 560, y: 290, w: 800, h: 450 }
const LINES_Y = 800 // 설명 첫 줄
const LINE_GAP = 56
export const BACK = { x: 620, y: 948, w: 320, h: 84 }
export const NEXT = { x: 980, y: 948, w: 320, h: 84 }
export const CLOSE = { x: 1524, y: 136, w: 86, h: 86 }

// 지금 보는 장 번호. -1이면 닫혀 있다. 눌린 버튼에 따라 다음 장 번호를 돌려준다 ('start'면 게임 시작)
export function helpStep(page, button) {
  const last = HELP_PAGES.length - 1
  if (button === 'close') return -1
  if (button === 'back') return page === 0 ? -1 : page - 1
  if (button === 'next') return page === last ? 'start' : page + 1
  return page
}

// onStart: 마지막 장의 [시작]
export function makeHelp(onStart) {
  let page = -1
  let demo = null // 지금 장의 움짤 { kind, player }
  return {
    get open() {
      return page >= 0
    },
    show() {
      page = 0
    },
    // 움짤을 돌린다 (열려 있을 때만)
    update(dt) {
      const kind = page >= 0 && HELP_PAGES[page].demo
      if (kind && demo?.kind === kind) demo.player.update(dt)
    },
    close() {
      page = -1
    },
    // 화면 좌표 (x, y)를 누름. 도움말이 받은 누름이면 true
    tap(sx, sy) {
      if (page < 0) return false
      const [x, y] = [sx, sy]
      const hit = [['close', CLOSE], ['back', BACK], ['next', NEXT]].find(([, r]) => inside(r, x, y))
      if (!hit) return true
      const next = helpStep(page, hit[0])
      if (next === 'start') {
        page = -1
        onStart()
      } else page = next
      return true
    },
    draw(c, art) {
      if (page < 0) return
      const kind = HELP_PAGES[page].demo
      if (kind && demo?.kind !== kind) demo = { kind, player: makeDemo(kind, art) } // 장을 넘길 때마다 처음부터
      dim(c, 'rgba(60,30,24,0.51)')
      drawCard(c, art, page, kind && demo.player)
    },
  }
}

function drawCard(c, art, page, player) {
  const { title, art: pic, lines } = HELP_PAGES[page]
  const last = page === HELP_PAGES.length - 1
  // 크림색 판
  box(c, CARD.x, CARD.y + 10, CARD.w, CARD.h, 44, COLOR.redDark)
  box(c, CARD.x, CARD.y, CARD.w, CARD.h, 44, COLOR.tile)
  c.strokeStyle = 'rgb(232,200,156)'
  c.lineWidth = 3
  c.beginPath()
  c.roundRect(CARD.x + 21, CARD.y + 21, CARD.w - 42, CARD.h - 42, 30)
  c.stroke()
  // 위에 매달린 "게임 방법" 간판 (쪽수는 쓰지 않는다)
  c.fillStyle = COLOR.rope
  for (const x of [820, 1094]) c.fillRect(x, 30, 6, 40)
  box(c, 720, 70, 480, 104, 18, COLOR.redDark)
  box(c, 720, 62, 480, 100, 18, COLOR.red)
  text(c, '게임 방법', 960, 114, 58, COLOR.signText)
  // 닫기 ✕
  plate(c, CLOSE, COLOR.cream)
  c.strokeStyle = COLOR.brown
  c.lineWidth = 9
  c.beginPath()
  c.moveTo(CLOSE.x + 27, CLOSE.y + 27)
  c.lineTo(CLOSE.x + 59, CLOSE.y + 59)
  c.moveTo(CLOSE.x + 59, CLOSE.y + 27)
  c.lineTo(CLOSE.x + 27, CLOSE.y + 59)
  c.stroke()
  // 제목, 사진, 설명
  text(c, title, 960, 236, 76, COLOR.red)
  box(c, PIC.x - 8, PIC.y - 8, PIC.w + 16, PIC.h + 16, 14, COLOR.brown)
  if (player) {
    c.save()
    c.beginPath()
    c.rect(PIC.x, PIC.y, PIC.w, PIC.h) // 움짤이 사진 틀 밖으로 나가지 않게
    c.clip()
    player.draw(c, PIC)
    c.restore()
  } else c.drawImage(art[pic], PIC.x, PIC.y, PIC.w, PIC.h)
  // 설명 글: 사진 아래와 버튼 위 사이의 가운데에 오게 (한 줄이면 조금 내린다)
  const top = LINES_Y + (lines.length === 1 ? LINE_GAP / 2 : 0)
  lines.forEach((line, i) => text(c, line, 960, top + i * LINE_GAP, 48, COLOR.brown, 'body'))
  if (last) text(c, RUMOR, 960, top + lines.length * LINE_GAP - 8, 28, COLOR.brownSoft, 'body') // 마지막 장에만 작은 글씨
  button(c, BACK, page === 0 ? '닫기' : '이전', 52, COLOR.beige) // 물러나는 버튼은 연한 베이지
  button(c, NEXT, last ? '시작' : '다음', 52)
}
