# 청춘주술록 2

타일 탑뷰 잠입 암살 게임입니다. 발각되면 턴제 전투로 넘어갑니다.
지금 들어 있는 내용은 엔진 전체와 1장 「잠든 사람들」 전부입니다.
스테이지 1 「밤의 골목」 → 스테이지 2 「잠든 병동」 → 스테이지 3 「악몽이 새는 집」 → 1장 엔딩 「증인」 → 「2장 — 증인 준비 중」 → 타이틀.

- **실행** — `index.html` 을 브라우저로 열면 됩니다. 서버가 없어도 되고, 인터넷이 없어도 됩니다 (Phaser 는 `lib/` 에 들어 있음).
- **핸드폰·태블릿** — 화면 버튼이 저절로 나옵니다. 세로·가로 둘 다 됩니다. 컴퓨터에서 버튼을 보려면 주소 끝에 `#touch` 를 붙이세요.
- **디버그** — F9 키 (핸드폰에서는 오른쪽 위 DBG 버튼). `data/config.js` 의 `debug: false` 로 끕니다.

## 조작

| | 키보드 | 핸드폰 |
|---|---|---|
| 이동 | 방향키 / WASD | 왼쪽 조이스틱 |
| 은신 걸음 (느리게, 발소리 없음) | Shift 누르는 동안 | 은신 버튼 (눌러서 켜고 끔) |
| 체술 (사람 적, 등 뒤에서) | Z | 체술 |
| 유암귀 (2칸 안, 쿨타임 7분) | X | 유암귀 |
| 확인 · 조사 · 대사 넘김 | Enter / Space | 확인 (또는 화면 누르기) |
| 취소 · 일시정지 | Esc | 취소·메뉴 |

## 파일

```
index.html                 시작 파일 (스크립트 불러오는 순서, 화면 버튼 모양 CSS)
main.js                    화면 크기·글꼴·공통 그리기 도우미, Phaser 시작, 장면 목록
lib/phaser.min.js          Phaser 3 (로컬 사본)

systems/                   ── 게임 규칙 (화면과 무관한 부분)
  Loader.js                data 파일 불러오기, 오류·경고를 화면 오른쪽 아래에 표시
  Store.js                 저장소 (메모리 → localStorage → 아티팩트 저장소)
  Flags.js                 플래그 읽기·쓰기, 영구 플래그(타이틀에서도 남는 것)
  Condition.js             조건 글 해석 ('하수인_기절 && !창고진입' 등)
  Input.js                 키보드 입력 (화면 버튼도 여기로 들어옴)
  TouchPad.js              핸드폰용 화면 버튼·조이스틱
  Audio.js                 효과음·배경음 (파일이 없으면 합성음) + 설정값
  FX.js                    흑백 필터, 색이 남는 덧그림(눈·붉은 실·컷인)
  GameState.js             게임 진행 상태 (HP·도구·단서·스테이지 기록), 이번 판 기록
  Save.js                  세이브 (자동 1 + 슬롯 3, 버전 포함, 옛 세이브 변환 자리)
  Cooldown.js              유암귀 쿨타임 시계 (게임 시간 배율, 전투 턴 감소)
  Stealth.js               시야 부채꼴, 벽 가림, 그림자, 발소리, 필드 적 움직임·순찰
  Battle.js                전투 시작·끝 (스테이지 멈춤/재개), 피해 계산
  Result.js                결과 집계·평가(S/A/B/C)·최고 기록
  Tutorial.js              조작 안내 (한 번만, 핸드폰이면 키 이름 바꿈)
  Script.js                대사 실행기 (동작 목록 → docs/script_guide.md)
  Debug.js                 F9 디버그 메뉴
  Art.js                   그림 파일이 없을 때 쓰는 대체 그림 (주령·꿈 풍경·꿈 조각)

scenes/                    ── 화면
  BootScene.js             그림 불러오기, 불빛·어두운 그림 만들기
  TitleScene.js            타이틀 (오르골, 새 게임·이어하기·스테이지 선택·단서 수첩·설정)
  StoryScene.js            스테이지 들어가기·타이틀로 돌아가기
  StageScene.js            잠입 맵 (맵 그리기, 레케 조작, 적 시야·게이지, 체술, 유암귀, 체크포인트, 실패)
  StageExt.js              스테이지 2·3 기능 (층 이동, 시계·시간표·타이머, 끌기, 몽유 환자, 꿈 칸, 시야 공유,
                           바뀌는 문, 숨소리, 분신 흩뜨리기, 꿈 풍경 겹치기, 실밥 연출)
  BattleScene.js           턴제 전투 (ATB 게이지, 연격·흘려치기·간파·유암귀·회복약, 적 준비 행동, 안내)
  ResultScene.js           스테이지 결과 화면
  PauseScene.js            일시정지 메뉴 + 단서 수첩·저장 슬롯 메뉴
  UIScene.js               맨 위 화면: 대사창, 메뉴, 알림, HUD, 컷인, 실패 화면, 암전

data/                      ── 고쳐서 쓰는 곳 (모두 DATA.xxx = 꼴)
  manifest.js              불러올 data 파일 목록 (새 파일은 여기에 추가)
  config.js                모든 수치 (시야, 게이지, 은신, 쿨타임, 전투, 평가…)
  flags.js                 플래그 목록과 설명
  assets.js                그림·소리 파일 이름 (나중에 쓸 파일 이름도 planned 에)
  actors.js                레케 능력치, 말하는 사람 이름표·얼굴
  enemies.js               필드 적(시야·종류)과 전투 능력치·행동
  troops.js                전투 무리 (튜토리얼 안내, noLose 등)
  skills.js                레케 스킬, 회복약
  stages.js                스테이지 정의 (HUD, 평가 기준, 실패 글, 디버그 바로가기), 단서
  tiles.js                 타일 시트, 맵 글자 → 타일, 소품
  maps/stage1_alley.js     스테이지 1 맵 (글자 지도, 소품, 불빛, 인물, 적, 이벤트, 체크포인트)
  script/ch1_s1.js         스테이지 1 대사 (0 오프닝 ~ 1-7 의뢰)
  maps/stage2_hospital.js  스테이지 2 맵 4개 (1층·주차장 / 비상계단 / 5층 서쪽 병동 / 편의점 앞)
  maps/stage3_house.js     스테이지 3 맵 3개 (골목·마당 / 바뀌는 집 / 안방) + 엔딩 의무실
  script/ch1_s2.js         스테이지 2 대사 (2-0 ~ 2-7)
  script/ch1_s3.js         스테이지 3 대사 (3-0 ~ 3-6)
  script/ch1_end.js        1장 엔딩 「증인」

assets/                    그림 (받은 그림을 투명 PNG 로 바꾼 것)
  tilesets/ characters/ faces/ enemies/
  source/                  받은 원본 JPG
tools/key_black.py         JPG 의 검은 바탕을 지워 PNG 로 만드는 도구
docs/script_guide.md       대사 작성 안내 (모든 동작)
```

## 스테이지 1 장면 ID

`ch1_s1_opening` → `ch1_s1_roof` → `ch1_s1_eyes` → `ch1_s1_backdoor` (실패: `ch1_s1_backdoor_fail`) → `ch1_s1_warehouse` → `ch1_s1_yuanki` → `ch1_s1_rampage` → `ch1_s1_end` → `ch1_s1_after` → "STAGE 2 — 잠든 병동 준비 중" → 타이틀

## 스테이지 2 장면 ID

`ch1_s2_opening` → (창문) `ch1_s2_window_in` → `ch1_s2_lobby_talk` → 02:00 `ch1_s2_shift` (교대 3분) → `ch1_s2_shift_end`
→ 비상계단 `ch1_s2_stairs` → 5층 `ch1_s2_ward` → 512호 `ch1_s2_512` (`ch1_s2_512_save` / `ch1_s2_512_pass`) → 507호 `ch1_s2_507` → 리본 `ch1_s2_dream`
→ 탈출 `ch1_s2_escape_start` (전투) → `ch1_s2_from_5f` → `ch1_s2_escape_1f` → `ch1_s2_exit` → 결과 → `ch1_s2_after` → 스테이지 3

## 스테이지 3 장면 ID

`ch1_s3_opening` → `ch1_s3_yard` → 현관 `ch1_s3_enter_house` → `ch1_s3_house`
→ 방 (`ch1_s3_funeral` `ch1_s3_shinjuku` `ch1_s3_carousel` `ch1_s3_tatami`) → 단서 `ch1_s3_photo` `ch1_s3_note`
→ 안방 `ch1_s3_bedroom_front` → `ch1_s3_peek` → 유암귀 `ch1_s3_kill` (들키면 `ch1_s3_boss_battle`)
→ `ch1_s3_fragments` → `ch1_s3_after` → 결과 → `ch1_s3_report` → 엔딩 `ch1_end` → 「2장 — 증인 준비 중」 → 타이틀

바뀌는 집의 가장 짧은 길: 학교 복도 오른쪽 문 → 장례식장 → 왼쪽 문 → 다다미방 → 오른쪽 문 → 안방. (단서를 얻거나 길을 잃으면 이 문들이 옅게 빛남)
어떤 순서로 문을 열어도 안방으로 가는 길이 남도록 되어 있습니다 (갇히는 순서 없음).
문이 어느 방으로 이어지는지는 `data/maps/stage3_house.js` 의 `doorGraph` 에서 고칩니다.
