# 대사(스크립트) 작성 안내 — 청춘주술록 2

대사 파일은 `data/script/` 안에 있습니다. (`ch1_s1.js` 스테이지 1 · `ch1_s2.js` 스테이지 2 · `ch1_s3.js` 스테이지 3 · `ch1_end.js` 1장 엔딩)
파일 하나에 장면 여러 개를 이렇게 적습니다.

```js
// 임시 초안입니다. 마음대로 고치세요.
DATA.script.장면ID = [
  { text: '레케가 골목을 내려다본다.' },
  { say: '레케', text: '…시작할까.' },
  { move: 'reke', to: [11, 10] },
];
```

- **한 줄 = 한 동작.** 위에서 아래로 차례대로 실행됩니다.
- 장면이 도는 동안에는 레케를 움직일 수 없고, 유암귀 시계도 멈춥니다.
- 새 대사 파일을 만들면 `data/manifest.js` 에 한 줄 추가해야 불러옵니다.
- 좌표 `[x, y]` 는 타일 칸 번호입니다(왼쪽 위가 `[0, 0]`). 게임 안에서 **F9 → 디버그** 메뉴로 지금 레케 위치를 볼 수 있습니다.
- `time`, `wait` 처럼 시간을 받는 값의 단위는 **프레임(1/60초)** 입니다. 60 = 1초.
- 모든 줄에 `if: '조건'` 을 붙일 수 있습니다. 조건이 맞을 때만 그 줄을 실행합니다.
- 글 속의 `{플래그이름}` 은 그 플래그 값으로 바뀝니다.

인물 id 는 맵 파일(`data/maps/…`)의 `actors`·`enemies` 에 적힌 id 와 `reke` 입니다.
`@hook` 은 "방금 장면을 부른 적"(게이지 반 넘김 등)을 뜻합니다.

---

## 1. 말·글

| 동작 | 예 | 설명 |
|---|---|---|
| `say` | `{ say: '레케', text: '…시작할까.' }` | 이름표가 붙은 대사. 이름이 `data/actors.js` 의 `speakers` 에 있으면 얼굴 그림이 함께 나옴. `face: null` 로 얼굴 끄기, `pos: 'top'` 이면 위쪽 창, `auto: 90` 이면 90프레임 뒤 저절로 넘어감 |
| `text` | `{ text: '눈이 내린다.' }` | 이름 없는 서술 |
| `think` | `{ think: '…늦었네.' }` | 속마음 (기울임 글씨) |
| `tutorial` | `{ tutorial: ['첫 줄', '둘째 줄'], id: 'shadow' }` | 조작 안내 창. `id` 를 주면 한 번만 나옴 (플래그 `튜토_<id>`). 핸드폰에서는 "Shift" 같은 키 이름이 버튼 이름으로 바뀜 (`config.touchWords`) |
| `nameplate` | `{ nameplate: '미도카와 레케', sub: '1급 주술사' }` | 인물 소개 이름판 |
| `phone` | `{ phone: ['형님: 다음 주소 줄게'], title: '문자' }` | 휴대폰 화면. `'보낸사람: 내용'` 꼴로 적으면 말풍선이 나뉨. `send: true` 면 보낸 쪽 말풍선 |
| `card` | `{ card: ['2018년 12월.', '신주쿠.'], fadeIn: true }` | 검은 화면에 글 여러 줄 (오프닝 자막). `each`(줄 간격 프레임), `hold`, `keep: true`(끝나도 검은 화면 유지) |
| `notice` | `{ notice: '단서를 얻었다', time: 90 }` | 화면 가운데 짧은 알림. `wait: false` 면 기다리지 않음 |

## 2. 화면 구석 표시

| 동작 | 예 | 설명 |
|---|---|---|
| `hud` | `{ hud: { name: 'STAGE 1 — 밤의 골목', target: '주저사 하가 류지', cond: '처단' } }` | 왼쪽 위 스테이지 표시 |
| | `{ hud: false }` | 표시 끄기 |
| | `{ hud: '표적 처단' }` | 가운데 큰 글씨로 한 번 번쩍 (`hold` 프레임) |
| `clue` | `{ clue: 'haga_note' }` | 단서 얻기. id 는 `data/stages.js` 의 `DATA.clues`. 이미 있으면 아무 일 없음 |

## 3. 플래그·조건·선택지

| 동작 | 예 | 설명 |
|---|---|---|
| `flag` | `{ flag: '하가처단' }` | 플래그 켜기 (true) |
| | `{ flag: '하수인_순찰', value: false }` | 값 정하기 |
| | `{ flag: { 창고진입: true, 표적표시: true } }` | 여러 개 한꺼번에 |
| `add` | `{ add: '횟수', n: 1 }` | 숫자 더하기 |
| `if` | `{ if: '하수인_기절', then: [ …동작… ], else: [ …동작… ] }` | 조건에 따라 나뉨 |
| `choice` | `{ choice: [{ text: '들어간다', then: [...] }, '그만둔다'], set: '고른것' }` | 선택지. `set` 을 주면 고른 번호(1부터)를 플래그에 넣음. `cancel: true` 면 취소 가능 |

플래그는 반드시 `data/flags.js` 에 설명과 함께 적어 두세요.

**조건 쓰는 법** — `하수인_기절`, `!창고진입`(아님), `a && b`, `a || b`, `횟수 >= 2`, `단서:haga_note`(그 단서가 있나).

## 4. 시간·화면 효과

| 동작 | 예 | 설명 |
|---|---|---|
| `wait` | `{ wait: 30 }` | 30프레임 기다림 |
| `fade` | `{ fade: 'out', time: 30 }` / `{ fade: 'in' }` | 암전·밝아짐. `color: '#ffffff'` 로 흰 화면, `wait: false` 면 안 기다림 |
| `shake` | `{ shake: 3, time: 20 }` | 화면 흔들기 (세기, 길이) |
| `sfx` | `{ sfx: 'found' }` | 효과음. 이름은 `systems/Audio.js` 의 목록 (select cursor cancel buzz step tap shutter alarm suspect found ready clue hit thud chop hiss whistle phone slash squelch heal) |
| `bgm` | `{ bgm: 'night' }` / `{ bgm: null }` | 배경음 바꾸기·끄기 (orgel · night · battle) |
| `mono` | `{ mono: true, mute: true }` | 흑백 + 소리 끄기 (유암귀 연출). `{ mono: false, mute: false }` 로 되돌림 |
| `snow` | `{ snow: 3 }` | 눈 양 (0 = 없음, 1~4). `reverse: 70` 이면 70프레임 동안 눈이 거꾸로 올라감 |
| `cutin` | `{ cutin: 'yuanki' }` / `{ cutin: 'fist' }` | 컷인. `text` 로 붓글씨 바꾸기, `time`(초) |
| `alarm` | `{ alarm: true }` | 화면 가장자리 붉은 경보 켜기·끄기 |
| `lamp` | `{ lamp: 'alley_lamp', mode: 'on' }` | 맵의 불빛(`lights` 의 id) 켜기 `on`·끄기 `off`·깜빡임 `flicker`. id 를 `fluor` 로 주면 창고 형광등 전체 |
| `decor` | `{ decor: 'billboard', state: 'news' }` | 맵 장식 상태 바꾸기 (전광판 news/ad, 분필 자국 blood, show/hide) |
| `breath` | `{ breath: false }` | 레케 입김 끄기(숨 참기)·켜기 |

## 5. 인물·카메라

| 동작 | 예 | 설명 |
|---|---|---|
| `move` | `{ move: 'henchman', to: [30, 19], speed: 2.6 }` | 길을 찾아 걸어감. `path: [x1,y1, x2,y2…]` 로 정확한 길, `face: 'up'` 도착 후 방향, `through: true` 벽 무시, `wait: false` 다음 줄로 바로 넘어감 (여럿 동시에 걷게 할 때) |
| `face` | `{ face: 'haga', dir: 'down' }` | 방향 바꾸기 (up/down/left/right) |
| `emote` | `{ emote: 'haga', icon: '!' }` | 머리 위 아이콘 (`!` 빨강, `?` 노랑, 그 밖의 글자). `wait: false` |
| `show` / `hide` | `{ hide: 'haga', fade: 20 }` | 보이기·숨기기. 적을 숨기면 그 적은 사라짐(`gone`) |
| `warp` | `{ warp: 'reke', to: [33, 26], dir: 'right' }` | 순간이동 |
| `pose` | `{ pose: 'haga', as: 'fall' }` | 자세: `stand` `lie`(쓰러짐) `fall`(넘어짐) `kneel`(무릎) `crouch`(웅크림) `swell`(부풂) `melt`(녹아내림) |
| `cam` | `{ cam: [16, 12], time: 60 }` | 카메라를 칸으로 옮김 (`time: 0` 이면 바로) |
| | `{ cam: 'henchman', follow: true }` | 그 인물 따라가기 |
| | `{ cam: 'reke' }` | 레케 따라가기 (조작 돌아오기 전에 꼭) |

## 6. 잠입 관련

| 동작 | 예 | 설명 |
|---|---|---|
| `gauge` | `{ gauge: 'eye_w1', value: 100 }` | 적의 경계 게이지를 억지로 정함 (`'@all'` 이면 전부). **연출용 — 발각 처리는 하지 않음** |
| `enemy` | `{ enemy: 'eye1', state: 'turnAway' }` | 적 상태: `turnAway`(고개 돌림·게이지 내림) `look:down`(그쪽 보기) `down`(기절) `dead`(죽음) `gone`(사라짐). 여러 개면 `['eye_w1','eye_w2']` |
| `checkpoint` | `{ checkpoint: 'start' }` | 지금 상태를 체크포인트로 저장 (실패 시 "다시 하기"가 여기로). `start` 는 스테이지 시작점 |

## 7. 장면·스테이지 흐름

| 동작 | 예 | 설명 |
|---|---|---|
| `goto` | `{ goto: 'ch1_s1_end' }` | 지금 장면을 끝내고 다른 장면으로 |
| `call` | `{ call: 'ch1_s1_eyes_hold' }` | 다른 장면을 실행하고 돌아옴 |
| `stage` | `{ stage: 'stage2' }` | 스테이지 시작 (맵이 아직 없으면 "준비 중" 뒤 타이틀) |
| `battle` | `{ battle: 'mud_rampage', forced: true }` | 전투. 이름은 `data/troops.js`. `forced: true` = 대본상 강제 전투라 평가의 발각 횟수에서 뺌. `lose: true` = 져도 실패로 안 넘어감. 결과는 플래그 `전투결과` (1 이김 · 2 짐) |
| `stageEnd` | `{ stageEnd: true }` | 스테이지 클리어 처리 (최고 랭크 기록 + 자동 저장) |
| `result` | `{ result: true }` | 결과 화면 (처단·발각·체술·단서·일반인·시간·평가) |
| `fail` | `{ fail: 'fled' }` | 임무 실패 화면. 이유 글은 `stages.js` 의 `failTexts` |
| `comingSoon` | `{ comingSoon: 'STAGE 2 — 잠든 병동', sub: '준비 중' }` | "준비 중" 화면 |
| `title` | `{ title: true }` | 타이틀로 |
| `end` | `{ end: true }` | 이 장면을 여기서 끝냄 |

---

## 8. 스테이지 2·3 에서 새로 생긴 동작

| 동작 | 예 | 설명 |
|---|---|---|
| `mapGo` | `{ mapGo: 'stage2_stairs', at: [4, 14], dir: 'up' }` | 같은 스테이지의 다른 맵(층)으로. 맵마다 적·이벤트 상태는 기억됨. 앞뒤에 `fade` 를 붙이면 자연스러움 |
| `objective` | `{ objective: '탈출' }` | 오른쪽 위 목표 글을 바꾸고 「목표 변경」 알림. `notice: false` 면 알림 없음 |
| `timer` | `{ timer: 'shift', sec: 'shiftChangeSec', label: '교대', script: 'ch1_s2_shift_end' }` | 화면 위 카운트다운. `sec` 는 초(숫자) 또는 `config.js` 의 이름. 0 이 되면 `script`. `{ timer: 'shift', stop: true }` 로 멈춤 |
| `clock` | `{ clock: '02:03' }` | 게임 안 시계를 맞춤 (스테이지 2) |
| `alertAll` | `{ alertAll: '경계 — 병동 전체' }` | 맵 전체 경계: 모든 적의 시야가 넓어지고 게이지가 빨리 참. `false` 로 끔 |
| `edgeWave` | `{ edgeWave: true }` | 화면 가장자리가 꿈처럼 일렁임 (탈출 장면). `false` 로 끔 |
| `dreamTiles` | `{ dreamTiles: 'grow', from: [11, 8], n: 0 }` | 꿈 칸(카펫 무늬, 발소리가 커짐). `'grow'` 한 점에서 번짐 / `'blink'` 몇 칸만 깜빡 / `'all'` 전부 / `'off'` 끔 |
| `walkers` | `{ walkers: 'home' }` | 몽유 환자 전부 병실로 돌아감. `near: 3` 이면 레케 둘레 3칸만 |
| `hideBody` | `{ hideBody: true }` | 방금 기절시킨 사람을 가까운 그림자 칸으로 옮김 (끌기 튜토리얼용) |
| `detect` | `{ detect: 'mushokki' }` | 그 적에게 들킨 것으로 처리 (그 적의 `onDetect` → 없으면 전투/표적 도주) |
| `overlay` | `{ overlay: 'carousel', area: [6,6,11,6], time: 90 }` | 현실 위에 꿈 풍경 겹치기. `area: [x, y, 가로, 세로]` (칸). `state`: `idle` `spin`(돌기) `burst`(전구 터짐) `empty`(아무도 없음). `{ overlay: false }` 로 닫음 |
| `unravel` | `{ unravel: 'mushokki' }` | 적이 실밥 풀리듯 터지는 연출 |
| `shards` | `{ shards: true }` | 빛 조각이 쏟아지는 연출 |
| `fragment` | `{ fragment: 'classroom', state: 'look', text: '…', time: 110 }` | 꿈 조각 한 장을 크게 보여 줌. 종류: `carousel` `funeral` `shinjuku` `classroom`. `{ fragment: false }` 닫기, `{ fragment: 'classroom', shatter: true }` 깨지며 닫기. 그림 파일은 `assets.js` 의 `fragments` |
| `breathWave` | `{ breathWave: true }` | 노인의 숨소리 파형(화면 아래)을 켬. `'calm'` 잠잠함부터 다시, `false` 끔 |
| `room` | `{ room: 'tatami' }` | 바뀌는 집에서 그 방 입구로 |
| `giveItem` / `takeItem` | `{ giveItem: 'ribbon' }` | 도구 주기·빼기 (`skills.js` 의 `DATA.items`) |
| `chapterEnd` | `{ chapterEnd: true, lines: ['청춘주술록 2', '1장 — 잠든 사람들, 끝.'], next: '2장 — 증인' }` | 장 끝 화면 → 「다음 장 준비 중」 → 타이틀. 플래그 `1장_클리어` 를 켬 (`flag:` 로 다른 이름) |
| `decor` | `{ decor: 'ribbon_c', state: 'fly' }` | 장식 상태. `hide` `show`, 리본은 `fly`(날아가 사라짐) |

### 조건에 새로 쓸 수 있는 것
- `맵:stage2_hospital_1f` — 레케가 지금 그 맵에 있으면 참 (시간표 장면처럼 어느 맵에서든 불리는 장면에서 "그 맵에 있을 때만" 대사를 넣을 때)
- `적:guardA == 1` — 적 상태 (0 살아 있음 · 1 기절 · 2 죽음)
- 글자를 비교할 때는 따옴표: `처단방식 == "유암귀"`

### 결과 화면에서 쓰는 값 (`stages.js` 의 `rank`·`resultRows`)
`발각` `단서` `단서전체` `체술` `구조`(512호) `분신`(흩뜨린 횟수) `처단방식`(`"유암귀"` / `"전투"`) `잠든사람무사`

---

## 맵 데이터 (스테이지 2·3 에서 늘어난 것)

### 맵 전체
| 이름 | 예 | 설명 |
|---|---|---|
| `schedule` | `[{ id: 'shift', at: '02:00', script: '…' }]` | 게임 안 시각이 되면 장면 (스테이지 전체에 걸 때는 `stages.js` 의 `schedule`) |
| `dream` | `[[1, 7, 38, 9]]` | 꿈 칸이 될 수 있는 곳. `dreamMode: 'blink'`, `dreamBlink: 4`(한 번에 몇 칸) |
| `rooms` | `{ tatami: { area, entry, dir, name, onFirst } }` | 한 맵 안의 방. 카메라가 방 안만 비춤. `onFirst` 처음 들어갈 때 장면 |
| `doors` | `[{ id: 'school_A', at: [3, 2], hint: true }]` | 확인 키로 여는 문. `hint` 문은 `doorHintIf` 조건일 때 옅게 빛남 |
| `doorGraph` | `{ school_A: ['carousel', 'funeral'] }` | 문 → 방. 배열이면 그 문을 여는 횟수마다 다음 방 (마지막 것은 계속). `{ map, at, dir, script }` 이면 다른 맵으로 |
| `breath` | `true` | 노인의 숨소리를 쓰는 맵 |

### 적 (`data/enemies.js` 또는 맵의 `enemies` 항목, 맵 쪽이 우선)
| 이름 | 설명 |
|---|---|
| `if` / `goneIf` | 조건이 맞아야 나타남 / 조건이 맞으면 사라짐 (교대 경비원) |
| `civilian` | 일반인. 유암귀 불가, 다치게 하면 `failOnCivilianHarm` 스테이지는 실패 |
| `sleepwalker` | 몽유 환자. 시야 없음, `hear`(듣는 범위 칸) 안에서 뛰면 비명 → `stages.js` 의 `onScream`. `talk: ['…']` 혼잣말 |
| `noBody` / `noDrag` / `noTakedown` / `noYuanki` | 체술로 쓰러뜨릴 수 없음 / 끌 수 없음 / 체술 불가 / 유암귀 불가 |
| `visionIf` | 이 조건일 때만 시야가 있음 (간호사가 깼을 때) |
| `ride: '적ID'` | 그 적 등에 매달려 같이 움직임 (512호 주령) |
| `linkGroup` | 같은 그룹은 의심을 나눔. 시야 끝이 붉은 실로 이어져 보임 |
| `zone: { w, h }` | 시야 대신 움직이는 감지 구역 (하늘의 손 그림자) |
| `smoke: { r }` | 둘레 r 칸을 그림자 칸으로 (향 연기) |
| `breathLink` | `'body'` 노인이 비명 지를 때만 눈뜸 / `'clone'` 뒤척임·비명 때 눈뜸 |
| `ceiling` | 천장에 매달린 높이(px). `yuankiFrom: [[x,y], …]` 유암귀를 쓸 수 있는 칸 |
| `takedownable` + `scatter` | 주령이지만 체술이 통하고, 쓰러지지 않고 흩어졌다가 `config.cloneScatterSec` 뒤 다시 모임 |
| `noBattle` | 들켜도 전투에 끼지 않음 |

### 인물 (`actors`)
- `block: true` 레케가 지나갈 수 없음 / `onBump: [ … ]` 레케가 부딪히면 그 동작들 (노인의 비명)
- `pose: 'lie'` 누운 모습, `hidden: true` 처음엔 안 보임 (`show` 로 보이기)

### 장식 (`decor`)
`futon`(이불) `board`(칠판, text) `portraits`(영정 n개) `photo` `cranes`(종이학 n개) `drawing`(크레파스 그림) `bonsai` `plate`(문패, text) `sign`(글자 판: text bg color w) `lamp_post`(가로등) `store`(편의점 불빛, text w) `ribbon`(빨간 리본)

### 전투 무리 (`data/troops.js`)
- `protect: { name, hp, def }` 지켜야 할 사람. HP 0 이면 실패 (몽식귀 보스전의 겐사이)
- `enemies: [{ enemy, cycle: 1 }]` 같은 적 여럿의 행동 순서를 어긋나게
- 적 행동(`enemies.js` battle.actions): `status: 'drowsy'`(졸음) `all: true`(전체 공격, 지킬 사람에게도) `heal` `scream` `interrupt`(간파로 끊을 수 있음, `cancelText`) `prepare` `escape`

---

## 장면이 불리는 곳 (맵·스테이지 데이터)

- **스테이지 시작** — `stages.js` 의 `intro`.
- **맵 이벤트** — 맵 파일의 `events`.
  - `{ id, at: [x,y] 또는 area: [x1,y1,x2,y2], script }` 는 밟으면 실행.
  - `on: 'check'` 이면 앞에 서서 확인 키(조사)를 눌러야 실행.
  - 밟는 이벤트는 기본 한 번만 (`once: false` 면 매번), 조사 이벤트는 `once: true` 일 때만 한 번. `if` 로 조건을 붙일 수 있음.
- **적에게 붙는 것** — 맵의 `enemies` 항목.
  - `onDetect` 들켰을 때 (전투 대신 이 장면)
  - `onTakedown` 체술 성공
  - `onTakedownFail` 정면 체술 실패
  - `onKill` 유암귀로 처단
- **방** — 맵 `rooms` 의 `onFirst`, 문 `doorGraph` 의 `script`.
- **인물** — 맵 `actors` 의 `onBump`.
- **stages.js**
  - `onTargetFlee` 표적이 도망칠 때 (스테이지 3 은 몽식귀 보스전)
  - `onScream` 몽유 환자가 비명 지를 때
  - `schedule` 게임 안 시각이 되면 (`[{ id, at: '02:00', script }]`)
  - `hooks.gaugeHalf` 지정한 적의 게이지가 처음 50 을 넘을 때 (`@hook` 이 그 적)
- **전투 안내** — `troops.js` 의 `tutorial` / `events`: `[{ when, text }]`.
  - `when` 은 `start`, `turn:2`(레케 두 번째 차례), `prepare`(적이 큰 기술 준비), `kanpa`(간파 사용), `hpHalf`(적 HP 절반), `win`.

## 디버그 (F9, 핸드폰은 오른쪽 위 DBG)

- 장면 바로가기 (`stages.js` 의 `debugJumps`)
- 플래그 켜고 끄기
- 유암귀 쿨타임 초기화
- 시야 표시 켜기·끄기
- 발각 무시
- 게임 시간 배속
