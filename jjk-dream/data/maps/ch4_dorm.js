/* ─────────────────────────────────────────
   4장 · 6월의 기숙사 (메구미의 방)
   · copyOf: 바닥·소품은 kogen_dorm 을 그대로 빌려 오고, 밝은 색조만 덧씌운다
   · 메인 ② 동안은 아침 7시로 되돌아오는 방, 메인 ② 뒤에는 창밖이 검게 번진다
   ───────────────────────────────────────── */
DATA.maps.ch4_dorm = {
  copyOf: "kogen_dorm",
  name: "도쿄 고전 · 기숙사 (6월)",
  base: true,
  // 위에서부터 조건이 맞는 첫 색조
  tint: [
    { if: "완료:ch4_m2", color: "#1a0612", alpha: 0.34, mode: "multiply" },
    { color: "#fff0c8", alpha: 0.16, mode: "screen" },
  ],
  portals: [
    { at: [6, 8], to: "ch4_grounds", pos: [3, 8], dir: "down" },
  ],
  events: [
    // 침대: 쉬기(평온한 날이 하루씩 지나감) · 저장
    { id: "bed", at: [1, 2], h: 2, pages: [ { run: "ch4_bed" } ] },
    { id: "mirror", at: [11, 2], pages: [ { run: "ch4_mirror" } ] },
    { id: "calendar", at: [4, 1], pages: [ { run: "ch4_calendar" } ] },
  ],
};
