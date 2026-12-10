/* ─────────────────────────────────────────
   상태이상 · 버프 (전투)
   · turns   : 기본 지속. 그 캐릭터 '자신의 행동 횟수'로 센다 (스킬에서 따로 정하면 그쪽이 우선)
               자기 행동 중에 건 상태는 그 행동에서는 줄지 않는다 (2턴 = 다음 2번의 행동 동안)
   · until   : "nextTurn" 이면 다음 자기 턴이 시작될 때 풀림 (방어, 되감기)
   · bad     : true 면 해로운 상태 (되짚기·아이템으로 풀 수 있음)
   · stack   : 이미 걸려 있을 때 — "refresh"(다시 처음부터, 기본) / "extend"(extendBy 만큼 늘림)
   ── 효과 ──
   · dotPct      : 자기 턴 시작마다 최대 체력의 몇 % 감소
   · skip        : 행동 불가 / skipChance : 그 확률로 행동 불가
   · confuseChance : 그 확률로 정신을 못 차려 아무나 공격
   · seal        : 못 쓰게 막는 스킬 종류 목록 ("술식", "영역" …)
   · untargetable: 적이 노릴 수 없음 (편 전체가 그러면 공격이 빗나감)
   · taunt       : 적이 이 캐릭터만 노림
   · charge      : 행동게이지 충전 배율 (×2 = 2배 빨리 참)
   · stats       : 능력치 배율 { atk: 1.2 }
   · hit / evade : 명중·회피 확률 +
   · damageRate  : 받는 피해 배율 (방어 0.5)
   · nullify     : 받는 피해와 상태이상을 없던 일로 / reflect : 받을 피해 × 이 값을 공격자에게 돌려줌
   · critNext    : 다음 공격 치명타 확정 (한 번 쓰면 풀림)
   · breakOnAttack : 공격하면 풀림 (은신)
   · onExpire    : 끝날 때 거는 상태 { state: "brain", turns: 2 }
   · icon / color : 상태창에 표시할 글자와 색
   ───────────────────────────────────────── */
DATA.states = {
  // ── 해로운 상태 ──
  curse:    { name: "저주", icon: "저", color: "#b46cff", bad: true, turns: 3, dotPct: 5 },
  fear:     { name: "공포", icon: "공", color: "#8a8aff", bad: true, turns: 3, skipChance: 0.3 },
  bind:     { name: "속박", icon: "속", color: "#ffb04a", bad: true, turns: 1, skip: true },
  ce_chaos: { name: "주력 혼란", icon: "혼", color: "#ff6ad5", bad: true, turns: 2, seal: ["술식", "영역"] },
  brain:    { name: "뇌 부담", icon: "뇌", color: "#ff5b5b", bad: true, turns: 2, dotPct: 5, confuseChance: 0.3,
              stack: "extend", extendBy: 2 },
  bleed:    { name: "출혈", icon: "혈", color: "#ff3b3b", bad: true, turns: 3, dotPct: 6 },
  slow:     { name: "속도 저하", icon: "느", color: "#6ab0ff", bad: true, turns: 3, charge: 0.5 },

  // ── 이로운 상태 ──
  guard:      { name: "방어", icon: "방", color: "#9fd8ff", until: "nextTurn", damageRate: 0.5 },
  hidden:     { name: "은신", icon: "은", color: "#c8c8c8", turns: 2, untargetable: true, breakOnAttack: true },
  crit_next:  { name: "급소 노림", icon: "급", color: "#ffd27a", turns: 99, critNext: true },
  time_sense: { name: "시간 인식", icon: "시", color: "#9fffe0", turns: 3, hit: 0.5, evade: 0.4 },
  accel:      { name: "가속", icon: "가", color: "#7affc0", turns: 3, charge: 2, onExpire: { state: "brain", turns: 2 } },
  taunt:      { name: "도발", icon: "도", color: "#ff9a6a", turns: 2, taunt: true },
  rewind:     { name: "되감기", icon: "되", color: "#ffe9a0", until: "nextTurn", nullify: true },
  counter_rewind: { name: "반격 회귀", icon: "반", color: "#ffe9a0", until: "nextTurn", nullify: true, reflect: 1.0 },
  overtime:   { name: "시간 외 노동", icon: "외", color: "#ffd27a", turns: 3, stats: { atk: 1.3 } },
  endure:     { name: "버티기", icon: "버", color: "#9fd8ff", until: "nextTurn", damageRate: 0.6 },

  // ── 4장 ──
  tatto:          { name: "탈토", icon: "토", color: "#ffffff", turns: 3, evade: 0.35 },
  usurped:        { name: "당신 대신", icon: "대", color: "#8a7aa0", bad: true, turns: 1, skip: true },
  //  rescue: 동료가 구해 줘야 하는 상태 (OC 동료가 '흔들어 깨우기'·'감싸기'로 가장 먼저 풀어 줌)
  sleep:          { name: "잠듦", icon: "잠", color: "#9a90c8", bad: true, turns: 3, skip: true, rescue: true },
  sinking:        { name: "가라앉음", icon: "침", color: "#4a4a6a", bad: true, turns: 4, dotPct: 6, stats: { atk: 0.6, mat: 0.6 }, rescue: true },
  clock_weak:     { name: "드러난 약점", icon: "약", color: "#ffd27a", turns: 999, damageRate: 1.4 },
  itadori_voice:  { name: "목소리", icon: "목", color: "#ff9a6a", turns: 99, stats: { atk: 1.3, mat: 1.4 } },

  // ── 영역전개 (스킬 쪽 domain 값으로 걸림) ──
  domain_muon:  { name: "무음묵화", icon: "영", color: "#ffffff", turns: 3, untargetable: true },
  domain_shiku: { name: "시공단절", icon: "영", color: "#ffffff", turns: 3 },
  domain_kangou: { name: "감합암예정체", icon: "영", color: "#ffffff", turns: 3, stats: { atk: 1.4, mat: 1.6 }, hit: 1 },
};
