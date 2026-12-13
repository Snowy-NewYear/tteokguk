// 눈꽃마을(맵)과 이야기하기
// 떡국 게임은 맵의 포탈을 통해 맵 안의 창(iframe)으로 열릴 수 있다.
// 그 창 안에서는 전체화면이나 화면 방향을 스스로 바꿀 수 없어서, 맵에게 신호(postMessage)로 부탁한다.
// 신호 모양은 맵과 정한 약속을 따른다: { sv: 1, type: ... }
//   - { sv: 1, type: 'exit' }: 게임을 닫고 마을로 돌아가기
//   - { sv: 1, type: 'orient', value: 'landscape' | 'portrait' }: 화면을 가로/세로로 잠가 달라
//   - { sv: 1, type: 'bgm' }: 게임 음악을 틀 테니 마을 음악은 쉬어 달라. 맵은 { sv: 1, type: 'bgm', on }으로
//     배경음을 켜 두었는지 알려 준다 (맵이 답하지 않으면 켜 둔 것으로 본다)

// 맵 안(iframe)에서 열렸는지. 주소로 바로 열었으면 부모 창이 자기 자신이다
export function isInVillage(win = window) {
  try {
    return Boolean(win.parent) && win.parent !== win
  } catch {
    return true // 부모 창을 살펴볼 수 없다면 다른 창 안에 들어 있다는 뜻
  }
}

// 맵에 신호를 보낸다. 맵 안이 아니면 아무것도 하지 않는다.
// 받는 쪽 주소를 우리 주소로 정해서, 같은 사이트(snowy-newyear.github.io)의 맵에만 전달되게 한다
export function sendToVillage(message, win = window) {
  if (!isInVillage(win)) return
  win.parent.postMessage({ sv: 1, ...message }, win.location.origin)
}

// "마을로 돌아가기": 맵이 게임 창을 닫는다
export const exitToVillage = (win = window) => sendToVillage({ type: 'exit' }, win)

// 맵에게 화면 방향을 부탁한다 ('landscape' 가로, 'portrait' 세로)
export const askOrientation = (value, win = window) => sendToVillage({ type: 'orient', value }, win)

// 음악은 게임이 맡겠다고 맵에 알리고, 맵의 배경음 설정을 전해 듣는다
export function askMusic(onAnswer, win = window) {
  if (!isInVillage(win)) return
  win.addEventListener('message', (e) => {
    if (e.source !== win.parent || e.origin !== win.location.origin) return
    if (e.data?.sv === 1 && e.data.type === 'bgm') onAnswer(e.data.on !== false)
  })
  sendToVillage({ type: 'bgm' }, win)
}
