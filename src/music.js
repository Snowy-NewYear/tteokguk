// 배경음악. 맵 저장소의 떡국 곡(assets/music/game_tteokguk.mp3)을 되풀이해서 튼다
// 아이폰은 코드로 정한 크기(volume)를 무시하므로, 파일 자체를 작게 만들어 쓴다 (art-src/quiet_mp3.py)
// 음악이 안 나와도 게임은 똑같이 할 수 있어야 하므로, 문제가 생기면 조용히 넘어간다

export function makeMusic(url, Audio = globalThis.Audio) {
  let player = null
  let started = false
  let hidden = false // 다른 앱으로 가 있는지
  let on = true // 마을에서 배경음을 켜 두었는지
  const sync = () => {
    try {
      if (!started || hidden || !on) return player?.pause()
      if (!player) {
        player = new Audio(url)
        player.loop = true
      }
      if (player.paused) player.play().catch(() => {}) // 아직 막혀 있으면 다음에 누를 때 다시 해 본다
    } catch {
      player = null
    }
  }
  return {
    // 브라우저는 사람이 누르기 전에는 음악을 막는다. 누를 때마다 불러도 된다
    start() {
      started = true
      sync()
    },
    setHidden(v) {
      hidden = v
      sync()
    },
    setOn(v) {
      on = v
      sync()
    },
  }
}
