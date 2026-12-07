/* ─────────────────────────────────────────
   전투 설정 (전투 자체는 전투 단계에서 만든다. 수치만 미리 둠)
   ───────────────────────────────────────── */
DATA.battleConfig = {
  gaugeMax: 100,
  gaugePerTick: 0.1,          // 매 틱 게이지 += 속도 × 이 값 × 충전 배율
  startGauge: [0, 20],        // 시작 게이지 무작위 범위
  tieBreak: ["speed", "allyFirst"],
  previewTurns: 6,
  focus: { max: 100, onHit: 10, onDamaged: 15 },
  guard: { damageRate: 0.5, mpRecoverRate: 0.10 },
  domain: { focusCost: 100, mpCost: "all", perBattle: 1, duration: 3 },
  kokusenFocus: 50,
};
