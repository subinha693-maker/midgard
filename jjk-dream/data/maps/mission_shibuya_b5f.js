/* ─────────────────────────────────────────
   3장 메인 ③ 마지막 막 — 시부야역 지하 5층
   · 오른쪽 끝에서 메구미가 궁지에 몰린다 (마허라가)
   ───────────────────────────────────────── */
DATA.maps.mission_shibuya_b5f = {
  name: "시부야역 · 지하 5층",
  tileset: "vx_stone",
  shade: { color: "#000000", alpha: 0.42 },
  ground: [
    "TTTTTTTTTTTTTTTTTT",
    "WWWWWWWWWWWWWWWWWW",
    "T................T",
    "T...TT......TT...T",
    "T...WW......WW...T",
    "T................T",
    ".................T",
    "T................T",
    "TTTTTTTTTTTTTTTTTT"
  ],
  props: [ { prop: "bench_h", at: [7, 2] } ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch3_m3\" && !마허라가전",
    list: [ { troop: "shibuya_kaihen", at: [8, 6], wander: 1, sight: 3 } ],
  },
  events: [
    { id: "exit", at: [0, 6], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "last", at: [15, 5], h: 3, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m3\" && !마허라가전", pages: [ { run: "ch3_m3_mahoraga" } ] },
  ],
};
