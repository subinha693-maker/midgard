/* ─────────────────────────────────────────
   임시 대사입니다. 마음대로 고치세요.
   · 한 줄 = 한 동작. 고치고 저장 → 브라우저 F5 → 디버그(F9) "장면 바로 재생"
   · 쉼표(,) 와 따옴표(" ") 만 지우지 않게 주의
   · 쓸 수 있는 동작 전체 목록: docs/script_guide.md
   ───────────────────────────────────────── */
// 고죠 — 이타도리와 함께 왔을 때 : 캐릭터 이동, 전투 시작, 파티 이탈
DATA.script.test_gojo_battle = [
  { turn: "고죠", dir: "player" },
  { say: "고죠", text: "오, 둘 다 왔네. 그럼 간단한 시험 하나 볼까?" },
  { move: "고죠", route: ["right", "right"] },
  { turn: "고죠", dir: "left" },
  { say: "고죠", text: "꿈속 주령 몇 마리 풀어 둘게. 져도 괜찮아~ 꿈이니까." },
  { shake: 10, time: 30 },
  { battle: "test_gojo_trial", lose: "continue" },
  { if: "전투결과 == 1", then: [
    { say: "고죠", text: "합격! 상으로 이거." },
    { item: "energy_drink", count: 2 },
  ] },
  { if: "전투결과 == 2", then: [
    { say: "고죠", text: "음~ 다음엔 잘하겠지." },
  ] },
  { if: "전투결과 == 3", then: [
    { say: "고죠", text: "도망치는 것도 실력이야. 진짜로." },
  ] },
  { say: "이타도리", text: "난 잠깐 쉬다 올게. 복도에 있을 테니까 불러." },
  { leave: "itadori" },
  { set: "테스트_고죠_전투" },
  { move: "고죠", route: ["left", "left"] },
];
