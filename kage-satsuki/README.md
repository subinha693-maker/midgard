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
