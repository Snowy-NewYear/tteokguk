// 배경음악. 맵 저장소의 떡국 곡(assets/music/game_tteokguk.mp3)을 되풀이해서 튼다
// 아이폰은 <audio>의 크기 조절을 무시하므로, 효과음과 같은 소리 장치(Web Audio)로 틀어서 크기를 바꾼다
// 파일 자체도 작게 만들어 두었다 (art-src/quiet_mp3.py). 문제가 생기면 음악 없이 조용히 넘어간다
const NORMAL = 0.6 // 설정 막대가 여기일 때 파일 그대로의 크기

const loadFile = async (url) => {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`음악을 불러오지 못함: ${url}`)
  return res.arrayBuffer()
}

// context() = 소리 장치 (아직 없으면 null)
export function makeMusic(url, context, load = loadFile) {
  let volume = NORMAL
  let started = false
  let busy = false // 불러오는 중이거나 이미 나오는 중
  let gain = null
  const play = async (a) => {
    const song = await a.decodeAudioData(await load(url))
    const source = a.createBufferSource()
    source.buffer = song
    source.loop = true
    source.connect(gain)
    source.start()
  }
  const sync = () => {
    try {
      const a = context()
      if (!started || !a) return
      if (!gain) {
        gain = a.createGain()
        gain.connect(a.destination)
      }
      gain.gain.value = volume / NORMAL
      if (busy || volume === 0) return
      busy = true
      play(a).catch(() => (busy = false)) // 다음에 누를 때 다시 해 본다
    } catch {
      // 음악만 빠지고 게임은 계속된다
    }
  }
  return {
    // 누를 때마다 불러도 된다
    start() {
      started = true
      sync()
    },
    // 0 = 꺼짐, 1 = 가장 크게
    setVolume(v) {
      volume = v
      sync()
    },
  }
}
