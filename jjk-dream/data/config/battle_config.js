/* ─────────────────────────────────────────
   전투 설정 — 숫자만 고치고 F5
   · 공식(문자열)에 쓸 수 있는 글자
       a = 행동하는 쪽, b = 맞는 쪽.  a.atk a.mat a.def a.mdf a.spd a.luk a.level a.hp a.mhp(최대 체력) a.mp a.mmp
       Math.max(…), Math.min(…), Math.random() 도 됨
   ───────────────────────────────────────── */
DATA.battleConfig = {
  // 화면: "front" = 프론트뷰(적 일러스트 가운데, 아군은 아래 상태창) / "side" = 사이드뷰(적 왼쪽, 아군 도트 오른쪽)
  view: "front",

  // ── 행동게이지 ──
  gauge: {
    max: 100,               // 이 값에 닿으면 행동할 수 있음
    perTick: 0.1,           // 한 틱마다 게이지 += 속도 × perTick × 충전 배율
    start: [0, 20],         // 전투 시작 게이지 (무작위 범위)
    afterAction: 0,         // 행동한 뒤 게이지
    // 여러 명이 동시에 max 를 넘으면: 게이지가 더 높은 쪽 → 아래 순서대로 비교
    //   "speed" = 속도가 높은 쪽, "ally" = 아군 먼저
    tieBreak: ["speed", "ally"],
  },
  // 심볼 인카운터: 뒤를 잡으면 '선제'(아군 게이지 +gauge), 뒤를 잡히면 '기습'(적 게이지 +gauge)
  advantage: { gauge: 50 },

  // ── 동료 자동 행동 ──
  // true  = 파티 1번(주인공)만 명령, 나머지는 알아서 움직임 / false = 모두 직접 명령
  allyAuto: true,
  allyPace: 0.5,            // 동료 행동 연출 속도 배율 (pace × 이 값. 작을수록 빠름)
  allyAi: { healBelow: 0.35, keepMp: 0.30, mix: 0.85 },   // 체력 35% 이하면 회복·보호 우선 · 주력 30%는 남김 · 가장 센 공격의 85% 이상인 기술은 골고루 섞어 씀
  // 버티기/지는 전투의 턴 세기는 data/troops.js 의 countBy: "round"(기본, 모두 한 번씩) | "leader"(주인공 행동) | "enemy"(적 대장 행동)

  // ── 출전과 교대 (4장: 파티가 메구미 + OC 넷 = 5명) ──
  //  activeMax : 한 번에 싸우는 최대 인원 (파티가 이보다 많으면 나머지는 대기). 3명 이하 파티는 지금까지와 같음
  //  mode      : "turn"  = 주인공 차례에 '교대' 명령으로 언제든 바꿈
  //              "phase" = 교대 명령 없이, 전투(단계)마다 무리의 benchShift 만큼 돌아가며 출전
  //              "off"   = 교대 없음 (앞의 activeMax 명만)
  //  swapFree  : true 면 교대해도 차례를 쓰지 않음 (바꾼 뒤 바로 명령을 고름)
  bench: { activeMax: 4, mode: "turn", swapFree: true },

  // ── 집중 (0~100) ──
  focus: { max: 100, onHit: 10, onDamaged: 15, keepAfterBattle: false },

  // ── 방어: 다음 내 행동까지 받는 피해 × damageRate, 주력 최대치의 mpRecoverRate 회복
  guard: { damageRate: 0.5, mpRecoverRate: 0.10 },

  // ── 영역전개: 주력 전부 + 집중 100, 전투당 1회, 3행동 지속 (스킬 쪽 수치가 우선)
  domain: { focusCost: 100, perBattle: 1, duration: 3 },

  // ── 피해 계산 ──
  damage: {
    physical:  "a.atk * 2 - b.def",       // 체술 스킬에 formula 가 없을 때
    technique: "a.mat * 2 - b.mdf",       // 술식·영역 스킬에 formula 가 없을 때
    variance: 0.10,                       // ±10% 흔들림
    min: 1,
    critRate: "0.05 + a.luk / 800",       // 치명타 확률
    critMult: 1.5,
    hitRate: "0.97 - Math.max(0, b.luk - a.luk) / 1000",  // 명중 확률 (상태·날씨 보정은 따로 더함)
  },

  // ── 도주: 확률 = base + (아군 평균 속도 / 적 평균 속도 - 1) × perSpeedRatio  (실패하면 턴 소모)
  escape: { base: 0.5, perSpeedRatio: 0.5, min: 0.1, max: 0.95 },

  // ── 전투 뒤 ──
  afterBattle: { reviveHp: 1 },           // 쓰러진 아군은 체력 1로 일어남

  // ── 화면 연출 속도 (프레임, 60 = 1초) ──
  pace: { banner: 40, hitGap: 14, afterAction: 18, popup: 50 },
};

/* 날씨 (사키의 천심우). 전장에 하나만 유지되고, 새 날씨가 오면 바뀐다.
   지속시간은 날씨를 부른 사람의 행동 횟수로 센다.
   · healPct : 같은 편이 자기 턴을 시작할 때 최대 체력의 몇 % 회복
   · evade   : 같은 편 회피 확률 +
   · color   : 화면에 덮는 색
   · start / end : 날씨가 시작될 때·끝날 때 나오는 글 */
DATA.weathers = {
  rain: { name: "비",   healPct: 5, color: "#3a5a9a", alpha: 0.18, effect: "rain",
          start: "비가 내리기 시작했다.", end: "비가 그쳤다." },
  fog:  { name: "안개", evade: 0.25, color: "#d8d8e8", alpha: 0.22, effect: "fog",
          start: "안개가 짙게 깔렸다.", end: "안개가 걷혔다." },
};
