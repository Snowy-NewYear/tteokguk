# 떡국 재료 그림 도트화 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 국물·반죽·고명 화면의 매끈한 그림을, 캐릭터와 같은 도트(화면에서 한 칸 10px)로 바꾼다.

**Architecture:** art-src/bake.py가 지금처럼 매끈한 그림을 만든 뒤, 새 도구 art-src/pixel.py로 "한 칸 = 1px" PNG로 줄여 public/art에 저장한다. 게임은 `pixels()`(뭉개지지 않게 키우기)로 그린다. 가운데 그림은 `mid()` 안에서 0.85배로 줄어들므로, 그 안에서는 한 칸을 `10 / MID`px로 그려야 화면에서 10px이 된다.

**Tech Stack:** Python + Pillow (그림 굽기), 캔버스 JS + vitest (게임)

**Spec:** docs/superpowers/specs/2026-12-20-tteokguk-pixel-ingredients-design.md

## Global Constraints
- 화면(1920 기준)에서 도트 한 칸 = 10px. 토끼·훈장님·떡방아 장면과 같다.
- 고명(쟁반 위)은 진한 테두리: 재료 색을 HLS 밝기 ×0.38로 어둡게 한 한 칸 테두리.
- 국물·반죽 그릇은 크림색 시식 그릇 모양(assets/tteokguk/layers/bowl.png). 그릇 속(가루·액체·안쪽 벽)은 원본 그림의 크기·자리 그대로.
- 결과 그릇(시식 화면)과 assets/tteokguk/layers/는 손대지 않는다.
- 화면 배치·버튼·규칙은 그대로. 그릇·쟁반·접시가 화면에서 차지하는 크기도 지금과 같게 (설계의 "900px"는 0.85배 축소를 빼먹은 값이라 쓰지 않는다. 아래 "칸 수" 표를 따른다).
- 코드에 한국어 주석. 커밋은 최연진 / 81568258+CHOIYEONJIN@users.noreply.github.com, 끝에 `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

**칸 수 (지금 화면 크기 ÷ 10, mid 0.85배 반영):**
| 그림 | 지금(mid 좌표) | 화면 | 도트 칸 |
|---|---|---|---|
| 국물 그릇 bowl_empty, broth_* | 824×742 | 700×631 | 폭 70 |
| 반죽 그릇 dough_* | 800×722 | 680×614 | 폭 68 |
| 쟁반 tray | 1352×758 | 1149×644 | 폭 115 |
| 접시 plate (k=1) | 262 폭 | 223 | 폭 22 |
| 고명 top_* (k=1, 여백 빼고) | 196 폭 | 167 | 폭 17 (여백 2칸 포함 저장) |

## Review Focus
- 접시가 여러 개라 k가 0.84~1.x일 때: 도트가 8~12px로 조금 달라진다 → 받아들임. 단 접시와 고명의 칸이 서로 어긋나 보이지 않게, 둘 다 같은 `k * 10 / MID` 배율로 그린다.
- 국물을 바꿀 때 서서히 바뀌는 효과(FADE): 두 도트 그림이 겹쳐도 테두리가 두 겹으로 보이지 않아야 한다 → 같은 그릇 틀에서 만들어 칸 자리가 같다 (Task 2 확인).
- 휴대폰(가로 844×390)에서 그릇이 아래 판에 가리지 않는다 → Task 4 화면 확인.
- 고명 그림이 접시 가운데에 오는지 (여백 바뀜) → Task 3 `drawPlate` 자리 계산을 저장 여백 2칸에 맞춘다.
- 게임 방법 사진(help_broth, help_dough)이 옛 그림으로 남지 않는다 → Task 4에서 다시 찍는다.

---

### Task 1: 도트 바꾸기 도구 art-src/pixel.py

**Files:**
- Create: `art-src/pixel.py`
- Test: `art-src/test_pixel.py` (실행: `python art-src/test_pixel.py`, 통과하면 `ok` 출력)

**Interfaces:**
- Produces:
  - `to_dots(im: Image, w: int, colors: int = 10, outline: bool = False) -> Image` — 매끈한 RGBA를 폭 w칸(높이는 비율대로)으로 줄인 1px=1칸 그림. 알파 110 기준으로 칸을 채우거나 비운다, MEDIANCUT 색 줄이기, ModeFilter(3)로 잡티 제거, outline이면 모양 바깥 한 칸에 진한 테두리.
  - `cream_bowl(w: int) -> tuple[Image, Image]` — 크림 그릇(layers/bowl.png를 매끈하게 키운 뒤 to_dots로 폭 w칸, 바깥 테두리는 원래 그릇 테두리 색 (92,52,36) 계열)과, 그 그릇의 안쪽 구멍 마스크(L, 255=구멍).
  - `in_cream_bowl(painted: Image, empty: Image, w: int, colors: int = 9) -> Image` — 원본 그릇 그림 painted에서 empty(빈 그릇)와 다른 덩어리(가루·액체)는 색을 그대로, 나머지(그릇 안쪽 벽)는 크림색(어두운 (214,178,134) ~ 밝은 (252,238,214), 밝기 185~245 비례)으로 바꾼 뒤, 폭 w칸으로 줄여 cream_bowl의 구멍 안에만 넣고 그릇을 덮는다. 시안 scratchpad dough_mock3/4의 방법(차이 >6 → MedianFilter 5 → Max/MinFilter 21로 덩어리 만들기).

- [ ] **Step 1: 실패하는 테스트 쓰기** — `test_pixel.py`:
  - `to_dots(80×60 빨간 원, 8)`의 크기 == (8, 6); 알파 값은 0 또는 255뿐.
  - `outline=True`이면 원래 모양 바깥 칸 중 하나 이상이 불투명하고, 그 색 밝기가 원래 색보다 어둡다.
  - `cream_bowl(68)[0].width == 68`, 구멍 마스크에 255인 칸이 있다.
  - `in_cream_bowl(dough_rice_none.webp, dough_none_none.webp, 68)`: 크기가 cream_bowl(68)과 같고, cream_bowl 그림이 투명하고 구멍도 아닌 칸(그릇 바깥)은 모두 투명.
- [ ] **Step 2: 실행해서 실패 확인** — `python art-src/test_pixel.py` → `ModuleNotFoundError: pixel`
- [ ] **Step 3: pixel.py 구현** (위 세 함수, 한국어 주석)
- [ ] **Step 4: 실행해서 통과 확인** — `ok`
- [ ] **Step 5: 커밋** — `git add art-src/pixel.py art-src/test_pixel.py`, "재료 그림 도트 바꾸기 도구"

### Task 2: bake.py가 국물·반죽·쟁반·접시·고명을 도트 PNG로 굽기

**Files:**
- Modify: `art-src/bake.py` (`soup()`, `dough()`)
- Delete: `public/art/{bowl_empty,broth_beef,broth_anchovy,broth_milk,tray,plate,plate_shadow}.webp`, `public/art/top_*.webp`, `public/art/dough_*.webp`
- Regenerated: `src/art/manifest.js`

**Interfaces:**
- Consumes: Task 1의 `to_dots`, `cream_bowl`, `in_cream_bowl`
- Produces (모두 1px = 1칸 PNG, 이름은 확장자만 바뀜 → 게임 코드의 `art.이름`은 그대로):
  - `bowl_empty`, `broth_{beef,anchovy,milk}`: 폭 70칸. `in_cream_bowl(지금 매끈한 그림, toned/bowl_empty, 70)`
  - `dough_{가루}_{액체}` 20장: 폭 68칸. `in_cream_bowl(mock_dough.fill 결과, mock_dough.fill(None,None), 68)`
  - `tray`: 폭 115칸, `to_dots(colors=16)`
  - `plate`: 폭 22칸 `to_dots(colors=6)`, `plate_shadow`: plate 모양에서 만든 그림자, 사방 여백 4칸
  - `top_{id}` 12장: 폭 17칸 + 사방 2칸 여백, `to_dots(colors=8, outline=True)` (그림 알파 160 기준으로 먼저 자름)

- [ ] **Step 1:** 옛 .webp 지우고 `soup()`/`dough()`를 위처럼 `dots()`로 저장하게 바꾼다. 배경 `bg_flowers`는 매끈한 그림 그대로 둔다.
- [ ] **Step 2: 굽기** — `cd art-src && python bake.py soup dough` → 끝에 목록이 나오고, `public/art`에 위 이름의 .png가 있고 같은 이름 .webp는 없다.
- [ ] **Step 3: 칸 수 확인** — 짧은 python으로 broth_beef 폭 70, dough_rice_water 폭 68, tray 폭 115, plate 폭 22, top_egg 폭 21. 국물 4장 크기가 모두 같고, 반죽 20장 크기가 모두 같다 (FADE 겹침).
- [ ] **Step 4: 눈으로 비교** — 원본(옛 webp, git show로 꺼냄)과 새 도트를 나란히 놓은 비교 그림을 만들어 본다. 고명 중 뭉개지는 것(대파·달걀·마늘·양파)은 colors·알파 기준을 고명별로 조절해 알아볼 수 있게 한다. 가루 더미 위 크림색 얼룩이 없어야 한다.
- [ ] **Step 5: 커밋** — 그림·bake.py·manifest.js, "국물·반죽·고명 그림을 도트로 굽기"

### Task 3: 게임이 도트 그림을 10px 칸으로 그리기

**Files:**
- Modify: `src/ui.js` (상수 추가), `src/scenes/broth.js`, `src/scenes/dough.js`, `src/scenes/tray.js`
- Test: `src/ui.test.js`, `src/scenes/tray.test.js`

**Interfaces:**
- Consumes: Task 2의 그림 (이름 그대로)
- Produces: `export const DOT_MID = 10 / MID` (src/ui.js) — mid() 안에서 한 칸을 그리는 크기

- [ ] **Step 1: 실패하는 테스트** — ui.test.js: `expect(DOT_MID * MID).toBeCloseTo(10)`. tray.test.js: 지금 있는 접시 누르기 테스트가 그대로 통과하는지 (접시 누르는 타원 131×97·k는 바꾸지 않는다).
- [ ] **Step 2:** `npm test` → DOT_MID가 없어 실패
- [ ] **Step 3: 구현**
  - broth.js: 그릇을 `pixels(c, img, x, y, img.width*DOT_MID, img.height*DOT_MID)`로. 가운데 x=960, 그릇 바닥 = 지금 BOWL 바닥(34+742)과 같게. 그릇 그림자 타원은 지금 자리 그대로.
  - dough.js: 같은 방식, 가운데 960, 바닥 = BOTTOM(768).
  - tray.js: `tray`는 `pixels`로 (276,50)에서 폭 1352 그대로(= 115칸 × 10/MID 에 가깝게, 실제 그릴 폭은 `tray.width*DOT_MID`). `drawPlate`의 `s = k / BAKED`를 `s = k * DOT_MID`로 바꾸고 `put`을 `pixels`로. 고명 자리 계산의 여백 24 → 2(칸), 그림자 여백 40 → 4(칸). BAKED 상수는 지운다.
- [ ] **Step 4:** `npm test` 전부 통과, `npm run build` 성공
- [ ] **Step 5: 커밋** — "국물·반죽·고명 화면을 도트 10px로 그리기"

### Task 4: 화면 확인, 게임 방법 사진 다시 찍기

**Files:**
- Modify: `art-src/help/broth.png`, `art-src/help/dough.png`, `public/art/help_broth.webp`, `public/art/help_dough.webp`

- [ ] **Step 1:** 미리보기 복사본(worktree + node_modules junction)에서 띄우고 1280×720과 844×390에서 국물(3가지)·반죽(가루만, 액체만, 둘 다)·고명(1개, 4개 이상) 화면을 찍는다. 그릇이 아래 판에 가리지 않고, 접시와 고명 칸이 어긋나지 않고, 떡방아 장면의 토끼와 도트 크기가 같아 보이는지 본다.
- [ ] **Step 2:** 1280×720 국물·반죽 화면을 art-src/help/broth.png, dough.png로 저장 → `cd art-src && python bake.py help`
- [ ] **Step 3:** `npm test`, `npm run build` 통과
- [ ] **Step 4: 사용자에게 화면 사진 보내고 확인받기** (확인 전에는 push하지 않는다)
- [ ] **Step 5: 커밋, 확인받은 뒤 push** — 복사본 정리: junction은 `cmd //c rmdir "C:\Users\yeonj\<복사본>\node_modules"`(역슬래시)로 먼저 끊고 worktree 삭제
