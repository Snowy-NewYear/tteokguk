// 게임 방법(도움말): 시작 화면 왼쪽 위 ? 버튼으로 연다. 여러 장을 [다음]으로 넘겨 본다 (연날리기 게임 방법을 참고)
// 한 장 = 제목 + 실제 게임 화면 사진(art) 또는 진짜 장면을 작게 돌리는 움짤(demo) + 짧은 설명. 마지막 장의 [시작]은 바로 게임을 시작한다
// 성공 기준(몇 초, 몇 번)은 알려 주지 않는다 (사용자 결정 2026-12-15)
// 시식은 장을 따로 두지 않고, 마지막 장에 작은 글씨로 숨은 메뉴 소문만 적는다 (사용자 결정 2026-12-15)
import { makeDemo } from './helpDemo.js'
import { COLOR, box, button, inside, plate, soft, text, unzoom, zoom } from './ui.js'

export const RUMOR = '쉿! 숨겨진 메뉴가 있다는 소문이...'

export const HELP_PAGES = [
  { title: '① 국물 고르기', art: 'help_broth', lines: ['국물 하나를 골라요.'] },
  { title: '② 고명 담기', demo: 'tray', lines: ['넣고 싶은 고명을 눌러 쟁반에 담아요.', '다시 누르면 빠져요.'] },
  { title: '③ 반죽하기', art: 'help_dough', lines: ['가루 하나와 액체 하나를 골라요.'] },
  { title: '④ 떡방아 찧기', demo: 'pound', lines: ['화면을 빠르게 두드려 떡메를 쳐요.', '힘을 목표선 위로 올려 쫄깃한 떡을 만들어요!'] },
  { title: '⑤ 떡 썰기', demo: 'slice', lines: ['파란 띠가 가운데 눈금에 오면 눌러요.', '토끼가 써는 박자에 맞춰 또 눌러요!'] },
]

const AT = [960, 545] // 휴대폰에서 줄어들 때 가운데
const CARD = { x: 380, y: 120, w: 1160, h: 920 }
const PIC = { x: 640, y: 296, w: 640, h: 360 }
const BACK = { x: 560, y: 905, w: 380, h: 100 }
const NEXT = { x: 980, y: 905, w: 380, h: 100 }
const CLOSE = { x: 1446, y: 136, w: 76, h: 76 }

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
      const { x, y } = unzoom(sx, sy, ...AT, soft())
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
      c.fillStyle = 'rgba(60,30,24,0.51)'
      c.fillRect(0, 0, 1920, 1080)
      zoom(c, ...AT, () => drawCard(c, art, page, kind && demo.player), soft())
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
  // 위에 매달린 "게임 방법 1/6" 간판
  c.fillStyle = COLOR.rope
  for (const x of [800, 1114]) c.fillRect(x, 50, 6, 30)
  box(c, 700, 80, 520, 112, 18, COLOR.redDark)
  box(c, 700, 72, 520, 108, 18, COLOR.red)
  text(c, `게임 방법 ${page + 1}/${HELP_PAGES.length}`, 960, 128, 60, COLOR.signText)
  // 닫기 ✕
  plate(c, CLOSE, COLOR.cream)
  c.strokeStyle = COLOR.brown
  c.lineWidth = 9
  c.beginPath()
  c.moveTo(CLOSE.x + 24, CLOSE.y + 24)
  c.lineTo(CLOSE.x + 52, CLOSE.y + 52)
  c.moveTo(CLOSE.x + 52, CLOSE.y + 24)
  c.lineTo(CLOSE.x + 24, CLOSE.y + 52)
  c.stroke()
  // 제목, 사진, 설명
  text(c, title, 960, 250, 68, COLOR.red)
  box(c, PIC.x - 8, PIC.y - 8, PIC.w + 16, PIC.h + 16, 14, COLOR.brown)
  if (player) {
    c.save()
    c.beginPath()
    c.rect(PIC.x, PIC.y, PIC.w, PIC.h) // 움짤이 사진 틀 밖으로 나가지 않게
    c.clip()
    player.draw(c, PIC)
    c.restore()
  } else c.drawImage(art[pic], PIC.x, PIC.y, PIC.w, PIC.h)
  lines.forEach((line, i) => text(c, line, 960, 728 + i * 56, 44, COLOR.brown, 'body'))
  if (last) text(c, RUMOR, 960, 836, 30, COLOR.brownSoft, 'body') // 마지막 장에만 작은 글씨
  // 몇 번째 장인지 점
  HELP_PAGES.forEach((_, i) => {
    c.fillStyle = i === page ? COLOR.red : 'rgb(226,206,176)'
    c.beginPath()
    c.arc(960 + (i - (HELP_PAGES.length - 1) / 2) * 34, 884, 9, 0, Math.PI * 2)
    c.fill()
  })
  button(c, BACK, page === 0 ? '닫기' : '이전', 60, COLOR.beige) // 물러나는 버튼은 연한 베이지
  button(c, NEXT, last ? '시작' : '다음', 60)
}
