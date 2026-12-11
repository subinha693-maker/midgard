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

  // ── 화면 ──
  nightDark: 0.38,            // 밤의 어둠 (0~1)
  shadowAlpha: 0.34,          // 그림자 칸을 더 어둡게
  flickerSec: 3.2,            // 형광등 깜빡임 주기 (초)
  flickerOffSec: 0.9,         // 그중 꺼져 있는 시간 (초) — 꺼지면 그 칸이 그림자
  lightColors: ['#9fd8ff', '#ffd59a', '#ff6a8a', '#e8f0ff'],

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
