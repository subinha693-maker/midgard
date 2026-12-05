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
| `src/ui/` | 화면 (타이틀, 대화, 선택지, 결산, 로그, 저장, 디버그) |

## 씬 데이터 형식

마스터 프롬프트 형식 그대로이고, 두 가지를 더했다.

- `Scene.bg`: 배경 키 (`src/data/backgrounds.ts`)
- 노드 `{ type: 'summary', title }`: 챕터 결산 화면 (변수 요약 + 저장 + 계속)
- `Effect.set`: `route2` / `affiliation` / `clanFate` 지정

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
