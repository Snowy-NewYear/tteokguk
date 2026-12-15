// 한곳에서 고치는 파일: 재료, 비법, 난이도 숫자
// 게임이 너무 어렵거나 쉬우면 여기 숫자만 바꾸면 된다

// ── 재료 (버튼에 나오는 순서) ──
export const BROTHS = [
  { id: 'beef', name: '사골육수' },
  { id: 'anchovy', name: '멸치육수' },
  { id: 'milk', name: '우유' },
]

// 정답이 드러나지 않게 정답과 오답을 섞은 순서
export const TOPPINGS = [
  { id: 'kimchi', name: '김치' },
  { id: 'green_onion', name: '대파' },
  { id: 'corn_cheese_tteok', name: '콘치즈떡' },
  { id: 'garlic', name: '마늘' },
  { id: 'sausage', name: '소시지' },
  { id: 'egg', name: '달걀지단' },
  { id: 'clam', name: '조개' },
  { id: 'glass_noodle', name: '넓적당면' }, // 카다이프는 뺐다 (사용자 결정 2026-12-15)
  { id: 'seaweed', name: '김' },
  { id: 'beef', name: '고기' },
  // 히든 메뉴 재료 (사용자 그림 6-sujebi, 7-malatang)
  { id: 'potato', name: '감자' },
  { id: 'zucchini', name: '애호박' },
  { id: 'onion', name: '양파' },
  { id: 'fish_ball', name: '어묵볼' },
  { id: 'mala_sauce', name: '마라소스' },
]

export const POWDERS = [
  { id: 'wheat', name: '밀가루' },
  { id: 'rice', name: '쌀가루' },
  { id: 'tapioca', name: '타피오카 전분' },
]

export const LIQUIDS = [
  { id: 'honey', name: '꿀' },
  { id: 'water', name: '물' },
  { id: 'milk', name: '우유' },
  { id: 'buldak', name: '불닭소스' },
]

// ── 비법 레시피 (매 판 같다) ──
export const RECIPE = {
  broth: ['beef', 'anchovy'],
  // 각 묶음에서 하나 이상 넣어야 한다. 여기에 없는 고명은 모두 오답
  groups: [
    ['green_onion', 'garlic'], // 파·양념
    ['egg', 'seaweed'], // 위 고명
    ['beef', 'clam'], // 건더기
  ],
  powder: 'rice',
  liquid: 'water',
}

// ── 히든 메뉴 (사용자 결정 2026-12-15) ──
// 국물·반죽이 같고, 고명이 정확히 이것들뿐이면 (하나라도 더 있거나 빠지면 안 됨) 히든 메뉴가 된다
// 떡방아와 썰기까지 성공해야 "특별 성공"
export const HIDDEN = {
  malatang: { broth: 'beef', toppings: ['glass_noodle', 'fish_ball', 'mala_sauce'], powder: 'rice', liquid: 'water' },
  sujebi: { broth: 'anchovy', toppings: ['potato', 'zucchini', 'onion'], powder: 'wheat', liquid: 'water' },
}

// ── 떡방아 난이도 ──
export const POUND = {
  time: 8, // 제한 시간(초)
  line: 0.6, // 목표선 (게이지 60%)
  need: 4, // 목표선 위에 있어야 하는 시간(초)
  gain: 0.12, // 한 번 칠 때 오르는 양
  decay: 0.35, // 1초에 내려가는 양
}

// ── 썰기 난이도 (길이는 화면 도트 칸 수) ──
export const SLICE = {
  rows: 5, // 가래떡 줄 수. 한 줄에 파란 띠가 두 개라 모두 10번 누른다
  need: 8, // 10번 중 성공해야 하는 횟수
  start: -6, // 가래떡이 출발하는 자리 (화면 왼쪽 밖)
  again: 86.5, // 앞쪽을 다 썬 순간 두 번째 띠가 있는 자리 (여기서 다시 밀려온다)
  target: 96, // 도마 가운데 눈금
  half: 4, // 눈금에서 이만큼 벗어나도 성공
  speed: 32, // 1초에 움직이는 칸 수
  missAt: 112, // 누르지 않고 여기까지 가면 실패
}

// ── 훈장님 대사 (글자를 바꾸지 말 것) ──
export const LINES = {
  win: '음~ 바로 이 맛이야! 새해 복 많이 받거라', // 사용자 결정 2026-12-15
  // 실패한 단계 순서대로: 국물·고명, 반죽, 떡방아, 썰기
  fail: [
    '흠.... 내가 알던 떡국맛이 아닌데...',
    '떡맛도 뭔가 이상해....',
    '떡이 안쫄깃하고...',
    '떡 크기도 이븐하지 않아',
  ],
  // 히든 메뉴 특별 성공: 누를 때마다 다음 대사
  hidden: {
    malatang: ['이건... 마라탕이잖아?', '가끔은 다른 메뉴도 좋지!'],
    sujebi: ['이건... 수제비잖아?', '가끔은 다른 메뉴도 좋지!'],
  },
}

// ── 완성 떡국 그릇 ──
export const BOWL = {
  layouts: 4, // 떡 배치 가짓수
  maxToppings: 4, // 그릇에 보이는 고명 가짓수
  // 고명이 많을 때 먼저 보여 줄 순서 (웃긴 재료 먼저). 마늘은 국물에 흩어지므로 없다
  order: ['sausage', 'corn_cheese_tteok', 'kimchi', 'clam', 'beef', 'egg', 'seaweed', 'green_onion'],
}
