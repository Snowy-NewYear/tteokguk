// 그림 불러오기. 한 장이라도 실패하면 실패로 알려서 다시 시도할 수 있게 한다
export function loadImage(url) {
  return new Promise((done, fail) => {
    const img = new Image()
    img.onload = () => done(img)
    img.onerror = () => fail(new Error(`그림을 불러오지 못함: ${url}`))
    img.src = url
  })
}

// files: 파일 이름들. 결과는 확장자를 뺀 이름으로 찾는다 (예: art.tray)
export async function loadArt(files, onProgress = () => {}, load = loadImage) {
  let count = 0
  const pairs = await Promise.all(
    files.map(async (file) => {
      const img = await load(`${import.meta.env.BASE_URL}art/${file}`)
      onProgress(++count / files.length)
      return [file.replace(/\.\w+$/, ''), img]
    }),
  )
  return Object.fromEntries(pairs)
}
