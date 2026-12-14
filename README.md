# 설날 떡국 만들기

눈꽃마을 맵에서 들어가는 설날 미니게임. 국물과 고명을 고르고, 반죽하고, 떡을 치고 썰어서
기니 훈장님께 떡국을 대접한다. 혼자 하는 게임이고 서버가 없다.

## 실행하기

```
npm install
npm run dev
```

- `npm test` 자동 검사
- `npm run build` 올릴 파일 만들기 (`dist/`)
- 맵 안에서 연 것처럼 보기: 실행한 뒤 `/art-src/village.html`

## 어디를 고치면 되나

| 바꾸고 싶은 것 | 파일 |
|---|---|
| 난이도, 비법, 재료 이름, 훈장님 대사 | `src/config.js` |
| 규칙 (화면과 무관) | `src/rules/` |
| 화면 하나하나 | `src/scenes/` |
| 효과음 | `src/sound.js` |
| 설정 창 | `src/settings.js`, 처음 소리 크기는 `src/prefs.js` |
| 배경음악 | `public/music/`. 크기는 원본(맵 저장소 `assets/music/game_tteokguk.mp3`)을 `art-src/quiet_mp3.py`로 줄여서 바꾼다 (지금 7칸) |
| 그림 | `art-src/`의 시안을 고친 뒤 `python art-src/bake.py` (Pillow, numpy 필요) |

`public/art/`와 `src/art/manifest.js`는 `bake.py`가 만든다. 직접 고치지 않는다.

설계와 계획: `docs/superpowers/`

## 맵과의 약속

맵이 게임을 창(iframe) 안에 열면 `postMessage`로 이야기한다 (`src/village.js`).

- `{ sv: 1, type: 'orient', value: 'landscape' }` 가로로 잠가 달라
- `{ sv: 1, type: 'exit' }` 마을로 돌아가기
- `{ sv: 1, type: 'bgm' }` 마을 음악은 쉬어 달라 (맵이 `on`으로 배경음 설정을 알려 준다)

## 글꼴

눈꽃마을 맵과 같은 파일 세 가지 (`src/fonts`)

- 배민 을지로체: 제목, 간판, 버튼
- [프리텐다드](https://github.com/orioncactus/pretendard) (SIL Open Font License): 안내 글, 숫자
- 학교안심 꼬꼬마: 훈장님 말씀
