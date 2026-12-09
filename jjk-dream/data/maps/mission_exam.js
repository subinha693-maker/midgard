/* ─────────────────────────────────────────
   2장 메인 ① 준1급 승급 심사 — 사이타마 폐병원
   · 위층 병동 안쪽(목표 표시)에 준1급 주령
   · symbols : 맵에 보이는 적 (data/maps 아무 파일의 symbols 설명은 docs/script_guide.md)
   ───────────────────────────────────────── */
DATA.maps.mission_exam = {
  name: "사이타마 · 폐병원",
  tileset: "vx_stone",
  ground: [
    "TTTTTTTTTTTTTTT",
    "TWWWWWWWWWWWWWT",
    "T.............T",
    "T.............T",
    "T.............T",
    "TTTTTT...TTTTTT",
    "TWWWWW...WWWWWT",
    "T.............T",
    "T..~~.........T",
    "T.............T",
    "TTT...TTTT...TT",
    "TWW...WWWW...WT",
    "T.............T",
    "T.............T",
    "T.............T",
    "TTTTTT...TTTTTT"
  ],
  props: [
    { prop: "bed_single", at: [2, 2] },
    { prop: "bed_single", at: [4, 2] },
    { prop: "bed_single", at: [11, 2] },
    { prop: "desk_long", at: [11, 12] },
    { prop: "chair_front", at: [2, 13] },
    { prop: "water_cooler", at: [13, 7] },
  ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch2_m1\"",
    list: [
      { troop: "exam_g2", at: [10, 8], wander: 3 },
      { troop: "exam_g2b", at: [4, 13], wander: 2 },
    ],
    random: { count: 1, troops: ["exam_g2"] },
  },
  events: [
    { id: "boss", at: [6, 3], w: 3, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch2_m1\"", pages: [ { run: "ch2_m1_boss" } ] },
    { id: "chart", at: [12, 12], mark: "sign", show: "임무중 && 진행임무 == \"ch2_m1\"", pages: [ { run: "ch2_m1_chart" } ] },
    { id: "exit", at: [6, 15], w: 3, trigger: "touch", pages: [ { run: "mission_exit" } ] },
  ],
};
