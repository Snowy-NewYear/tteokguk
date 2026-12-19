// 폰을 세로로 들었을 때 화면 전체를 덮는 안내 (시안: art-src/mock_start.py의 turn)
import { COLOR, box, pixels, text } from './ui.js'

// w, h = 실제 화면 크기. 안내는 1170x2532 기준으로 그리고 가운데에 맞춘다
// tapTurns: 화면을 한 번 누르면 마을(맵)이 전체화면으로 바꾸고 가로로 돌려 주는지.
//   화면이 꺼졌다 켜지거나 다른 앱에 다녀오면 휴대폰이 전체화면과 가로 잠금을 풀어 버린다.
//   브라우저 규칙상 사람이 한 번 눌러야 다시 잠글 수 있어서, 누르라고 알려 준다 (사용자 요청 2026-12-19)
export function drawTurn(c, w, h, art, tapTurns = false) {
  const k = Math.min(w / 1170, h / 1800)
  c.save()
  c.translate(w / 2, h / 2)
  c.scale(k, k)
  const halfW = w / k / 2
  const halfH = h / k / 2
  // 매화 무늬는 한 장을 이어 붙여 화면을 채운다 (870 = 무늬가 되풀이되는 높이)
  for (let y = -halfH; y < halfH; y += 870) {
    for (let x = -halfW; x < halfW; x += 1856) c.drawImage(art.bg_flowers, 0, 0, 1856, 870, x, y, 1857, 871)
  }
  c.translate(0, -260)
  const phone = (pw, ph, r, fill, line) => {
    box(c, -pw / 2 - 14, -ph / 2 - 14, pw + 28, ph + 28, r + 12, line)
    box(c, -pw / 2, -ph / 2, pw, ph, r, fill)
  }
  phone(240, 460, 30, 'rgb(240,226,204)', 'rgb(214,190,164)') // 지금: 세로
  phone(620, 300, 34, COLOR.cream, COLOR.brown) // 이렇게: 가로
  const bowl = art.start_bowl
  const bh = (300 * bowl.height) / bowl.width
  pixels(c, bowl, -150, -bh / 2, 300, bh)
  turnArrow(c)
  text(c, '가로로 돌려 주세요', 0, 580, 118, COLOR.brown)
  if (tapTurns) text(c, '화면을 한 번 누르면 저절로 돌아가요', 0, 710, 68, COLOR.red, 'hand')
  else text(c, '떡국은 넓은 상에서 만들어요', 0, 710, 68, COLOR.brownSoft, 'hand')
  c.restore()
}

// 오른쪽으로 돌리라는 둥근 화살표
function turnArrow(c) {
  const rad = (deg) => (deg * Math.PI) / 180
  c.strokeStyle = COLOR.red
  c.fillStyle = COLOR.red
  c.lineWidth = 26
  c.beginPath()
  c.arc(0, 0, 407, rad(-72), rad(-21))
  c.stroke()
  c.save()
  c.rotate(rad(-18))
  c.translate(407, 0)
  c.beginPath()
  c.moveTo(0, 50)
  c.lineTo(52, -18)
  c.lineTo(-52, -18)
  c.fill()
  c.restore()
}
