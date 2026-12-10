/* ─────────────────────────────────────────
   4장 · 6월의 1학년 교실
   · 창가 맨 뒷자리에 '또 하나의 메구미' (칸야가 맡은 배역)
   · 메인 ② 동안 그 자리는 비고, 책상 위에 빨간 리본
   ───────────────────────────────────────── */
DATA.maps.ch4_classroom = {
  copyOf: "kogen_classroom",
  name: "도쿄 고전 · 1학년 교실 (6월)",
  base: true,
  tint: [
    { if: "완료:ch4_m2", color: "#1a0612", alpha: 0.34, mode: "multiply" },
    { color: "#fff0c8", alpha: 0.16, mode: "screen" },
  ],
  portals: [
    { at: [7, 9], to: "ch4_grounds", pos: [12, 7], dir: "down" },
  ],
  events: [
    { id: "board", at: [10, 1], w: 2, mark: "sign", pages: [ { run: "ch4_board" } ] },
    { id: "whiteboard", at: [6, 2], w: 2, pages: [ { run: "ch4_whiteboard" } ] },
    // 창가의 메구미
    { id: "donggi", name: "동기 메구미", sprite: "megumi", at: [12, 7], dir: "left",
      show: "평온_일수 >= 1 && !칸야_정체공개 && 평온_장면 != 1", pages: [ { run: "ch4_npc_donggi" } ] },
    // 1-2 장면 동안만: 이타도리·쿠기사키
    { id: "itadori", name: "이타도리", sprite: "itadori", at: [5, 7], dir: "up", show: "평온_장면 == 2" },
    { id: "kugisaki", name: "쿠기사키", sprite: "kugisaki", at: [7, 7], dir: "up", show: "평온_장면 == 2" },
    { id: "donggi2", name: "동기 메구미", sprite: "megumi", at: [12, 7], dir: "left", show: "평온_장면 == 2" },
    // 고죠 선생님 (메인 ② 뒤에는 없다)
    { id: "gojo", name: "고죠", sprite: "gojo", at: [9, 2], dir: "down",
      show: "평온_일수 >= 1 && !완료:ch4_m2 && 평온_장면 != 2", pages: [ { run: "ch4_npc_gojo" } ] },
    // 메인 ②: 빈 창가 자리의 빨간 리본 / 1회차는 들어오면 자동
    { id: "ribbon", at: [12, 7], show: "임무중 && 진행임무 == \"ch4_m2\"", pages: [ { run: "ch4_ribbon" } ] },
    { id: "loop1", at: [7, 8], trigger: "auto", show: "임무중 && 진행임무 == \"ch4_m2\" && 반복_횟수 == 1", pages: [ { run: "ch4_m2_loop1" } ] },
  ],
};
