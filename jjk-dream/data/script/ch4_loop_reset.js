/* ─────────────────────────────────────────
   임시 초안입니다. 마음대로 고치세요.
   · 4장 메인 ② 종이 울리면 — "불러오는 중이에요~" → 아침 7시 (반복_횟수 +1, 단서는 남음)
   · 한 줄 = 한 동작. 고치고 저장 → 브라우저 F5 → 디버그(F9) "장면 바로 재생"
   · 쓸 수 있는 동작 전체 목록: docs/script_guide.md
   ───────────────────────────────────────── */
DATA.script.ch4_loop_reset = [
  { fakeSave: "open" },
  { fakeSave: "load" },
  { add: { 반복_횟수: 1 } },
  { set: { 칸야_시계탑: false } },
  { heal: true },
  { warp: "ch4_dorm", to: [2, 3], dir: "down", fade: false },
  { fakeSave: "close" },
  { clock: "07:00" },
  { sound: "alarm" },
  { goto: "ch4_loop_morning" },
];
