// 게임 방법 움짤: 그림을 따로 찍어 두지 않고, 진짜 게임 장면을 작게 돌려 보여 준다 (그래서 실제와 똑같이 움직인다)
// 장면마다 정해 둔 때에 자동으로 눌러 주고, 한 바퀴가 끝나면 처음부터 되풀이한다. 소리는 내지 않는다
import { TOP_BTN } from './layout.js'
import { SLICE } from './config.js'
import { newGame } from './rules/game.js'
import { makePound } from './scenes/pound.js'
import { makeSlice } from './scenes/slice.js'
import { makeTray } from './scenes/tray.js'
import { PANEL_AT, seen, setSide, setUiScale, side, uiScale } from './ui.js'

const DEMOS = {
  // 고명 담기: 대파 → 달걀지단 → 고기를 차례로 누른다
  tray: {
    make: makeTray,
    length: 3.4,
    start(game) {
      game.soup.broth = 'beef'
    },
    script(scene, game, t, dt) {
      for (const [at, id] of [[0.5, 'green_onion'], [1.1, 'egg'], [1.7, 'beef']]) {
        if (t - dt < at && t >= at) {
          const p = seen(TOP_BTN.find((v) => v.id === id), ...PANEL_AT) // 줄어든 버튼이 보이는 자리
          scene.tap(p.x, p.y)
        }
      }
    },
  },
  // 떡방아: 사람이 두드리는 빠르기로 친다
  pound: {
    make: makePound,
    length: 3.6,
    start(game, scene) {
      scene.tap(0, 0) // 시작 안내 닫기
    },
    script(scene, game, t, dt) {
      if (Math.floor((t - dt) / 0.2) !== Math.floor(t / 0.2)) scene.tap(0, 0)
    },
  },
  // 떡 썰기: 빨간 띠가 눈금에 오면 누른다. 한 줄을 다 썰면 처음부터
  slice: {
    make: makeSlice,
    length: 6,
    start(game, scene) {
      scene.update(1) // 안내가 뜨자마자는 누름을 받지 않는다
      scene.tap(0, 0) // 시작 안내 닫기
      scene.update(0.4)
      game.slice.front = 50 // 기다리는 시간을 줄이려고 가래떡을 조금 앞에서 출발
    },
    script(scene, game) {
      const s = game.slice
      if (!s.cut && Math.abs(s.front - SLICE.target) < 0.6) scene.tap(0, 0)
    },
    over: (game) => game.slice.row >= 1,
  },
}

export const DEMO_KINDS = Object.keys(DEMOS)

// 장면을 작은 화면 하나로. update(dt)로 돌리고 draw(c, 자리)로 그린다
export function makeDemo(kind, art) {
  const demo = DEMOS[kind]
  const sheet = document.createElement('canvas')
  sheet.width = 1920
  sheet.height = 1080
  const sc = sheet.getContext('2d')
  let ctx
  let scene
  let t
  // 휴대폰에서도 움짤 안은 PC 화면 그대로 보여 준다 (버튼 자리도 PC 기준)
  // (옆으로 긴 휴대폰 화면의 양옆 넓히기도 움짤 안에서는 쓰지 않는다)
  const flat = (f) => {
    const k = uiScale()
    const wideBy = side()
    setUiScale(1)
    setSide(0)
    try {
      f()
    } finally {
      setUiScale(k)
      setSide(wideBy)
    }
  }
  const reset = () =>
    flat(() => {
      ctx = { art, game: newGame(), play() {}, go() {}, exit() {}, inVillage: false }
      scene = demo.make()
      scene.enter(ctx)
      demo.start(ctx.game, scene)
      t = 0
    })
  reset()
  return {
    update(dt) {
      t += dt
      if (t > demo.length || demo.over?.(ctx.game)) return reset()
      flat(() => {
        demo.script(scene, ctx.game, t, dt)
        scene.update(dt)
      })
    },
    draw(c, { x, y, w, h }) {
      flat(() => scene.draw(sc))
      c.drawImage(sheet, x, y, w, h)
    },
  }
}
