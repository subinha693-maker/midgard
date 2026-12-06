# 카게 사츠키 (주술회전 개인 팬게임 · 비상업)

비주얼노벨 + 턴제 전투. Vite + TypeScript, 프레임워크 없이 DOM.

## 실행

```bash
cd kage-satsuki
npm install
npm run dev        # http://localhost:5173
npm test           # 엔진 단위 테스트
npm run build      # dist/ (상대 경로라 어느 정적 호스팅에서도 열림)
```

## 폴더

| 경로 | 내용 |
| --- | --- |
| `src/engine/types.ts` | 상태 변수, 씬·노드·효과 타입 |
| `src/engine/state.ts` | 초기 상태, 효과 적용, clamp, 호감도 1위 계산 |
| `src/engine/condition.ts` | 조건식 미니 파서 (`eval` 없음) |
| `src/engine/runner.ts` | 씬 진행기 (화면과 분리), 데이터 점검 `validateScenes` |
| `src/engine/save.ts` | localStorage 3슬롯 |
| `src/data/` | **스토리 데이터** (씬, 인물 색·그림 경로, 배경) |
| `src/data/story/` | 2~5차 아크(8~30장), 엔딩 23개, 2~5차 전투 25개, 육성 기간 p6~p10 |
| `src/data/audio.ts` | 사운드 파일 목록 |
| `src/ui/` | 화면 (타이틀, 대화, 선택지, 전투, 기본 화면, 엔딩, 갤러리, 로그, 저장, 디버그) |
| `src/ui/fx.ts` · `audio.ts` | 알림·연출 · 효과음/배경음 |

## 씬 데이터 형식

마스터 프롬프트 형식 그대로이고, 두 가지를 더했다.

- `Scene.bg`: 배경 키 (`src/data/backgrounds.ts`)
- 노드 `{ type: 'summary', title }`: 챕터 결산 화면 (변수 요약 + 저장 + 계속)
- `Effect.set`: `route2` / `affiliation` / `clanFate` 지정
- 노드 `{ type: 'ending', id, title, grade }`: 엔딩 화면 (검은 화면에 등급·제목, 갤러리에 기록, 「타이틀로」)
- 효과 노드의 `fx: 'artCutIn'`: 컷인을 보여 준 뒤 이어 간다
- 전투의 `firstStrikeIf`: 조건이 참이면 기습이 안 통하는 적에게도 첫 공격 1번만 기습

없는 씬으로 `goto` 하면 "준비 중" 씬이 자동으로 나온다.

## 조건식

`&& || ! == != >= <= > < ( )`, 숫자, `'문자열'`, `true/false`, 변수 경로.

```
aesthetic >= 3 && affection.itadori >= 40 && choices.report == 'hide'
battles.ch6 == 'perfect' || flags.if_black
```

계산값: `topChar`(호감도 1위 루트 인물, 동점이면 `choices.eve_pick`), `topAffection`, `ifCount`(켜진 IF 수).
없는 값은 `==` 비교도 크기 비교도 거짓이다.

## 그림 교체

- 인물: `src/data/characters.ts` 의 `image` 에 경로 (예: `images/satsuki.png` 를 `public/images/` 에 둠)
- 배경: `src/data/backgrounds.ts` 의 `image`

## 전투 (2단계)

- 계산: `src/engine/battle.ts` (수치는 `TUNING`), 화면: `src/ui/battleView.ts`
- 데이터: `src/data/battles.ts` — 적(`ENEMIES`)과 전투(`BATTLES`). 씬의 `battle` 노드가 `battleId` 로 찾는다.
  데이터가 없는 전투는 결과를 골라 넘어가는 임시 화면이 나온다.
- 행동: 베기(부위 선택) / 은기척골(다음 공격 기습, 쿨다운 6턴) / 해부도 보기(약점 공개) / 방어 / 예술적 일격(게이지 100%)
- 적 속성: `stealthResistance` (none·half·immune·until_touch), `shiftEvery`(약점 이동), `counterChance`(약점 아닌 곳 베면 반격),
  `offWeakMult`(약점 아닌 곳 피해 배율)
- 전투 설정: `mode: 'defeat' | 'survive'`, `turns`, `cannotLose`, `extraActions`(조건부 특수 행동, 예: IF-흑 "그 틈을 벤다")
- 결과: `win`·`perfect`(예술적 일격 성공 후 승리)·`lose`, 생존전은 `survive`·`faint`. 일격 성공마다 미학 +1.
  패배해도 게임오버 없이 기록 후 다음 노드(또는 `goto`)로 이어진다.

## 육성 · 대화 · 선물 (기획서 「육성·대화·선물·전투 시스템」)

- 챕터 사이에 육성 기간이 열린다 (씬의 `{ type: 'training', period }` 노드). 1차 아크는 1·2·2·2·5주, 총 12주.
- 한 주 = 평일 3칸(월·화 / 수·목 / 금) + 주말 1칸. 외출은 금요일·주말만.
- 데이터: `src/data/training.ts` (스케줄, 가게, 선물, 화제, 인물 취향·대사, 호감도 20/40/60/80 이벤트 24개, 기간).
- 계산: `src/engine/training.ts` (`TRAIN_TUNING` 에 수치).
- 육성 스탯 5개(술식·주력량·결계술·체력·근력, 0~999, E~S)가 전투 수치가 된다 (`src/engine/battle.ts` 의 `derived`, `UNLOCKS`).
- 전투 확장: 주력 자원, 흑섬 타이밍 바, 술식 공개, 속박, 간이영역·영역전개, 지원 요청(호감도 40+).
- 수치는 전부 1차 제안값. 밸런스 단계에서 조정한다.

## 기본 화면 (홈 허브)

육성 노드에 오면 기본 화면이 열린다.

- 위 띠: ○월 ○주차 · 평일 n/3(또는 주말), 용돈, 기간 이름, 「다음 원작 사건」까지 남은 주
- 왼쪽: 사츠키 전신(`portraits/satsuki_full.jpg`)과 상태에 따른 혼잣말 한 줄
- 카드 5장: 육성(수업·훈련·임무·휴식) / 대화(찾아갈 사람, ♥와 다음 이야기까지 남은 양, 못 만나는 사람은 회색과 이유) / 외출(금·주말, 장소마다 만날 수 있는 얼굴) / 상점(선물·장비·회복, 칸을 쓰지 않음) / 원작 사건으로
- 아래 띠: 스탯 5개, 피로·스트레스, 호감도 1위 얼굴
- 한 주 4칸을 다 쓰면 결산 창. 마지막 주에는 「원작 사건으로」가 빛나고 안내가 뜬다. 주가 다 지나면 사건이 자동으로 시작된다.
- 「원작 사건으로」는 언제든: 남은 주를 건너뛴다. 사건 이름은 육성 다음 장면의 제목이다.

## 엔딩 갤러리 · 디버그

- 본 엔딩은 세이브와 따로 `localStorage` 에 남는다. 타이틀의 「엔딩 갤러리」 23칸, 못 본 칸은 ???.
- 디버그 메뉴: 「이 변수로 판정」(지금 변수로 어느 엔딩인지 미리 보기), 「적용 후 엔딩 판정으로」(`ending_eval` 로 이동).
- 테스트 메뉴(디버그 → `test_01_lines`) → 전투 시험 → 「2~5차 전투 25개」.

## 소리

`public/sfx/`, `public/bgm/` 에 mp3 를 넣고 `src/data/audio.ts` 목록에 이름을 적으면 재생된다. 목록에 없으면 조용히 넘어간다.

- 효과음: slash, blackflash, art, hit, domain, ui_select, week_end
- 배경음: home(기본 화면), daily(이야기), battle, boss(영역전개·생존전), sad(비터·배드 엔딩), ending
