// 게임의 시작점: 글꼴과 그림을 불러오고, 매 순간 지금 화면을 그린다
import './fonts/fonts.css'
import './style.css'
import { loadArt } from './art/load.js'
import { loadBowlArt } from './art/bowl.js'
import { ART } from './art/manifest.js'
import { listenTaps } from './input.js'
import { createFullscreen } from './fullscreen.js'
import { makeClock } from './loop.js'
import { makeManager } from './manager.js'
import { makeMusic } from './music.js'
import { makePrefs } from './prefs.js'
import { makeSeen } from './seen.js'
import { makeBroth } from './scenes/broth.js'
import { makeDough } from './scenes/dough.js'
import { makePound } from './scenes/pound.js'
import { makeSlice } from './scenes/slice.js'
import { makeStart } from './scenes/start.js'
import { makeTaste } from './scenes/taste.js'
import { makeTray } from './scenes/tray.js'
import { H, W, fit, needTurn, toStage, uiScaleFor, unturn } from './screen.js'
import { makeSettings } from './settings.js'
import { makeSound } from './sound.js'
import { COLOR, FONT, setFrame, setSide, setTurn, setUiScale, text } from './ui.js'
import { askMusic, askOrientation, exitToVillage, isInVillage } from './village.js'

const canvas = document.getElementById('game')
const c = canvas.getContext('2d')
const touch = window.matchMedia('(pointer: coarse)')
const clock = makeClock()
const sound = makeSound()
const music = makeMusic(`${import.meta.env.BASE_URL}music/tteokguk_soft.mp3`, sound.context)
const prefs = makePrefs()

let state = 'loading' // loading 불러오는 중, error 실패, play 게임 중
let progress = 0

const ctx = {
  art: {},
  bowlArt: {}, // 완성 떡국 그릇 그림들 (assets/tteokguk/layers)
  game: null, // 한 판의 상태. 시작 화면에 들어올 때 새로 만든다
  inVillage: isInVillage(),
  seen: makeSeen(), // 게임 방법을 본 적이 있는지 (처음이면 시작 화면에서 저절로 보여 준다)
  coach: null, // ? 버튼 알려 주기 { draw(c), tap(x, y) }: 있으면 설정 버튼보다 위에 그리고 누름도 먼저 받는다
  exit: () => exitToVillage(),
  go: (name) => manager.go(name),
  play: (name) => sound.play(name),
}
const scenes = {
  start: makeStart(),
  broth: makeBroth(),
  tray: makeTray(),
  dough: makeDough(),
  pound: makePound(),
  slice: makeSlice(),
  taste: makeTaste(),
}
const manager = makeManager(scenes, ctx)

// 설정한 크기를 소리에 적용한다
function applySound() {
  const size = ({ on, v }) => (on ? v : 0)
  music.setVolume(size(prefs.get('bgm')))
  sound.setVolume(size(prefs.get('fx')))
}
const settings = makeSettings({
  prefs,
  change: applySound,
  sample: () => sound.play('plate'),
  leave: () => manager.go('start'),
  inGame: () => manager.current !== 'start', // 시작 화면(로비)이 아니면 [← 나가기]를 보여 준다
})

// 휴대폰을 세로로 들었으면 "가로로 돌려 주세요" 대신 게임을 통째로 오른쪽으로 90도 돌려 그린다 (윷놀이와 같다)
// (수정 요청 2026-12-20: 아이폰에서 가로 잠금을 풀고 하면 자꾸 세로 안내로 돌아가고 터치가 안 되던 것)
const rotated = () => needTurn(window.innerWidth, window.innerHeight, touch.matches)
// 게임이 쓰는 화면 크기: 돌려 그릴 때는 가로세로가 바뀐다
const view = () => (rotated() ? { w: window.innerHeight, h: window.innerWidth } : { w: window.innerWidth, h: window.innerHeight })

async function load() {
  state = 'loading'
  progress = 0
  try {
    // 글꼴은 실패해도 기본 글꼴로 할 수 있으니 기다리기만 한다
    const font = Promise.all(Object.values(FONT).map((f) => document.fonts.load(f, '떡국 Aa'))).catch(() => {})
    const bowlArt = loadBowlArt() // 그릇 그림도 함께 불러온다
    ctx.art = await loadArt(ART, (v) => (progress = v))
    ctx.bowlArt = await bowlArt
    await font
    state = 'play'
    manager.go('start')
    sound.unlock()
    music.start() // 맵에서 들어왔으면 바로 나오고, 막혀 있으면 처음 누를 때 나온다
  } catch (error) {
    console.error(error)
    state = 'error'
  }
}

function resize() {
  const ratio = Math.min(window.devicePixelRatio || 1, 3) // 요즘 휴대폰은 3배로 촘촘하다. 그보다 낮게 그리면 흐려 보인다
  canvas.width = Math.round(window.innerWidth * ratio)
  canvas.height = Math.round(window.innerHeight * ratio)
}

function draw() {
  c.setTransform(canvas.width / window.innerWidth, 0, 0, canvas.height / window.innerHeight, 0, 0)
  if (rotated()) {
    c.translate(window.innerWidth, 0)
    c.rotate(Math.PI / 2)
    setTurn(new DOMMatrix([0, 1, -1, 0, canvas.width, 0])) // 도트 판이 돌림을 알고 화면 점에 맞추게 (확대는 빼고 돌림만)
  } else setTurn(null)
  const { w, h } = view()
  c.fillStyle = COLOR.bg
  c.fillRect(0, 0, w, h)
  setUiScale(uiScaleFor(w, h, touch.matches))
  const f = fit(w, h)
  // 16:9보다 옆으로 긴 화면이면 양옆에 더 보이는 폭 (배경을 그만큼 넓혀 그리고, 모서리 버튼은 화면 끝에 붙인다)
  const extra = Math.max(0, (w / f.scale - W) / 2)
  setSide(extra)
  setFrame(f.scale)
  c.translate(f.x, f.y)
  c.scale(f.scale, f.scale)
  c.beginPath()
  c.rect(-extra, 0, W + extra * 2, H) // 게임 그림이 화면 밖으로 넘치지 않게
  c.save()
  c.clip()
  if (state === 'play') {
    manager.draw(c)
    settings.draw(c)
    ctx.coach?.draw(c)
  } else if (state === 'loading') text(c, `불러오는 중... ${Math.round(progress * 100)}%`, 960, 540, 64, COLOR.brown, 'body')
  else {
    text(c, '그림을 불러오지 못했어요', 960, 490, 84, COLOR.brown)
    text(c, '눌러서 다시 시도', 960, 610, 64, COLOR.red)
  }
  c.restore()
}

function frame(now) {
  if (state === 'play') {
    if (settings.open) clock.pause() // 설정 창이 열려 있으면 게임이 멈춘다
    else clock.resume()
    manager.update(clock.tick(now))
  }
  draw()
  requestAnimationFrame(frame)
}

const stage = (clientX, clientY) => {
  const { w, h } = view()
  const p = rotated() ? unturn(window.innerWidth, clientX, clientY) : { x: clientX, y: clientY }
  return toStage(fit(w, h), p.x, p.y)
}
listenTaps(
  canvas,
  (clientX, clientY) => {
    if (state === 'error') load()
    else if (state === 'play') {
      const p = stage(clientX, clientY)
      if (ctx.coach) ctx.coach.tap(p.x, p.y)
      else if (!settings.tap(p.x, p.y)) manager.tap(p.x, p.y)
    }
  },
  (clientX, clientY) => settings.move(stage(clientX, clientY).x),
  () => settings.up(),
)
const fullscreen = createFullscreen()
const wake = () => {
  if (!ctx.inVillage) fullscreen()
  sound.unlock()
  if (state === 'play') music.start()
}
// 손가락은 뗄 때, 마우스는 누를 때 소리가 풀린다 (브라우저마다 달라서 둘 다 듣는다)
for (const type of ['pointerdown', 'pointerup', 'touchend']) window.addEventListener(type, wake)
// 다른 앱으로 가면 화면 그리기가 멈춘다. 돌아왔을 때 그동안의 시간이 한꺼번에 흐르지 않게 시계도 멈춘다
document.addEventListener('visibilitychange', () => {
  clock.pause()
  sound.setHidden(document.hidden)
})
window.addEventListener('resize', resize)
window.addEventListener('contextmenu', (e) => e.preventDefault())

resize()
askOrientation('landscape')
applySound()
askMusic((on) => {
  prefs.follow(on)
  applySound()
})
load()
requestAnimationFrame(frame)
