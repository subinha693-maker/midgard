// 모든 수치는 여기서 고친다. (지시서에 나오는 숫자는 전부 이 파일의 값)
DATA.config = {
  debug: true,                // 디버그 메뉴(F9) 켜기
  firstStage: 'stage1',       // 새 게임이면 시작할 스테이지

  // ── 이동 ──
  walkSpeed: 4.2,             // 걷기 (칸/초)
  sneakSpeedRate: 0.5,        // 은신 걸음 속도 배율 (Shift)
  footstepRadius: 2,          // 그냥 걸으면 이 칸 수 안의 적이 소리 난 쪽을 돌아봄
  footstepGauge: 50,          // 발소리를 들은 적의 게이지 (의심 상태가 되는 값)

  // ── 시야·발각 ──
  vision: { range: 5, angle: 60 },   // 기본 시야 (칸, 도) — 적마다 따로 정할 수 있음
  gaugeRiseBase: 40,          // 시야 안에 있을 때 초당 오르는 기본값
  gaugeNearRate: 2.2,         // 거리 보정: 바로 앞일 때 배율
  gaugeFarRate: 0.6,          // 거리 보정: 시야 끝일 때 배율
  shadowGaugeRate: 0.35,      // 그림자 칸에 있으면 배율
  sneakGaugeRate: 0.7,        // 은신 걸음 중이면 배율
  gaugeFall: 15,              // 시야 밖이면 초당 줄어드는 값
  suspectAt: 50,              // 이 값부터 의심 (노란 ?)
  alarmRadius: 5,             // 발각되면 이 칸 수 안의 적도 함께 전투
  alertDuration: 20,          // 전투에서 이긴 뒤 근처 적이 의심 상태로 돌아다니는 시간 (초)
  bodyDetection: true,        // 쓰러진 몸을 보면 의심
  enemyWalkSpeed: 1.6,        // 순찰 걸음 (칸/초)
  enemyAlertSpeed: 2.6,       // 의심해서 다가올 때
  turnSpeed: 150,             // 적이 고개 돌리는 속도 (도/초)

  // ── 유암귀 ──
  yuankiRange: 2,             // 쓸 수 있는 거리 (칸)
  yuankiCooldownSec: 420,     // 쿨타임 (게임 안 시간, 초) = 7분
  gameTimeScale: 7,           // 게임 안 시간 배율 (7 → 실제 1분이면 다 참)
  battleTurnSec: 30,          // 전투에서 레케 차례마다 줄어드는 쿨타임 (게임 안 초)
  yuankiBossRate: 0.4,        // 전투에서 보스에게 쓰면 최대 HP 의 이만큼 피해
  yuankiMonoSec: 0.3,         // 연출: 흑백·무음
  yuankiThreadSec: 0.4,       // 연출: 붉은 실
  yuankiCutinSec: 0.75,       // 연출: 컷인

  // ── 스테이지 2·3 (일반인·몽유 환자·꿈) ──
  dragSpeedRate: 0.4,         // 기절한 사람을 끌고 걸을 때 속도 배율
  shiftChangeSec: 180,        // 경비 교대 시간 (게임 안 초) — 「교대 03:00」
  escapeLimitSec: 120,        // 탈출 구간: 이 시간이 지나면 복도가 막힘 (게임 안 초)
  walkerHearRadius: 2,        // 몽유 환자의 "듣는 범위" 기본 반지름 (칸)
  walkerSpeed: 0.55,          // 몽유 환자 걸음 (칸/초)
  walkerGatherSpeed: 0.75,    // 탈출 구간에서 507호 쪽으로 모일 때
  walkerFreezeSec: 12,        // 전투가 끝난 뒤 그 주변 환자가 멈춰 있는 시간 (실제 초)
  screamRushRadius: 9,        // 비명이 나면 이 칸 수 안의 악몽 주령이 몰려와 전투
  dreamFootstepRadius: 4,     // 꿈 칸에서 그냥 걸으면 발소리 반경 (칸)
  dreamGrowSec: 2.2,          // 탈출 구간: 이 초마다 꿈 칸이 한 칸씩 늘어남 (실제 초)
  alertGaugeRate: 1.5,        // 맵 전체 경계 중 게이지가 차는 배율
  alertVisionPlus: 1,         // 맵 전체 경계 중 시야 거리 덤 (칸)
  alertSpeedRate: 1.4,        // 맵 전체 경계 중 순찰 속도 배율
  civilianHarmRadius: 0,      // 전투가 시작될 때 이 칸 수 안의 일반인이 휘말림 → 실패 (0 = 끔)
  drowsyRate: 0.6,            // [졸음] 중 레케의 행동 게이지 속도 배율
  drowsyTurns: 3,             // [졸음] 지속 (레케 차례 수)
  linkThread: true,           // 시야를 나누는 주령끼리 붉은 실 표시
  doorHint: true,             // 다다미방 단서를 다 보면 정답 문에 옅은 빛
  breathCycleSec: 12,         // 노인 숨소리 한 바퀴 (초, 조금씩 불규칙)
  breathJitter: 0.25,         // 불규칙한 정도 (0 ~ 0.5)
  breathPhases: { calm: 0.55, toss: 0.25, scream: 0.2 },   // 한 바퀴 안의 비율: 잠잠함 / 뒤척임 / 비명
  cloneScatterSec: 10,        // 분신을 체술로 흩뜨리면 다시 모이기까지 (실제 초)

  // ── 화면 ──
  nightDark: 0.38,            // 밤의 어둠 (0~1)
  shadowAlpha: 0.34,          // 그림자 칸을 더 어둡게
  flickerSec: 3.2,            // 형광등 깜빡임 주기 (초)
  flickerOffSec: 0.9,         // 그중 꺼져 있는 시간 (초) — 꺼지면 그 칸이 그림자
  lightColors: ['#9fd8ff', '#ffd59a', '#ff6a8a', '#e8f0ff', '#5aff9a', '#ffb070', '#c8a0ff'],

  // ── 전투 ──
  battle: {
    atbRate: 3.2,             // 속도 × 이 값 = 초당 게이지
    startGauge: 40,           // 시작 게이지 (0~이 값 무작위)
    rekeHeadStart: 30,        // 레케 시작 게이지 덤
    spread: 0.1,              // 피해 흔들림 (±10%)
  },
  startItems: { potion: 2 },  // 처음 가진 도구

  // 핸드폰(화면 버튼)일 때 안내 글의 키 이름을 바꿈
  touchWords: {
    '방향키로': '왼쪽 조이스틱으로',
    'Shift를 누르고 있으면': '[은신] 버튼을 켜 두면',
    '(Z 키)': '([체술] 버튼)',
    '(X 키)': '([유암귀] 버튼)',
  },

  settingsDefault: { sfx: 7, bgm: 5, textSpeed: 2 },
};
