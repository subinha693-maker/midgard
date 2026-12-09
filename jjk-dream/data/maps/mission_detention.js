/* ─────────────────────────────────────────
   1장 메인 ② 에이쇼 소년원 (안쪽 기숙동에서 특급 주령과 지는 전투)
   ───────────────────────────────────────── */
DATA.maps.mission_detention = {
  name: "에이쇼 소년원",
  tileset: "vx_stone",
  ground: [
    "TTTTTTTTTTTTTTT",
    "TWWWWWWWWWWWWWT",
    "T~~...........T",
    "T~~...........T",
    "T.............T",
    "TTTTT.....TTTTT",
    "TWWWT.....TWWWT",
    "T......~~.....T",
    "T......~~.....T",
    "T.............T",
    "TTTTTT...TTTTTT",
    "TWWWWT...TWWWWT",
    "T.............T",
    "T.............T",
    "T.............T",
    "TTTTTT...TTTTTT",
  ],
  props: [
    { prop: "chair_front", at: [2, 12] },
    { prop: "chair_front", at: [12, 12] },
    { prop: "desk_long", at: [11, 8] },
  ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch1_m2\" && !소년원_조우",
    list: [ { troop: "detention_g3", at: [3, 8], wander: 2 }, { troop: "detention_g3", at: [11, 13], wander: 2 } ],
  },
  events: [
    // 안쪽: 특급 주령과 마주친다
    { id: "tokkyu", at: [6, 3], w: 3, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch1_m2\"", pages: [ { run: "ch1_m2_tokkyu" } ] },
    { id: "body", at: [12, 13], mark: "sign", pages: [ { run: "ch1_m2_body" } ] },
    { id: "exit", at: [6, 15], w: 3, trigger: "touch", pages: [ { run: "mission_exit" } ] },
  ],
};
