/* ─────────────────────────────────────────
   임무 맵 · 고전 근처 폐교 (서브: 폐교의 3급 주령)
   · symbols : 맵에 보이는 적 { if, list: [{ troop, at, wander, sight, speed }], random: { count, troops } }
               (옛 방식 encounter: 걸을 때 무작위 전투 { troops, steps, if } 도 아직 됨)
   · 맨 아래 출구를 밟으면 임무를 포기하고 돌아갈지 묻는다
   ───────────────────────────────────────── */
DATA.maps.mission_school = {
  name: "폐교",
  tileset: "vx_stone",
  ground: [
    "TTTTTTTTTTTTTTT",
    "TWWWWWWWWWWWWWT",
    "T,,,,,,,,,,,,,T",
    "T,,,,,,,,,,,,,T",
    "T,,,,,,,,,,,,,T",
    "TTTTT,,,,,TTTTT",
    "TWWWT,,,,,TWWWT",
    "T,,,,,,,,,,,,,T",
    "T,,,,,,,,,,,,,T",
    "T,,,,,,,,,,,,,T",
    "T,,,,,,,,,,,,,T",
    "T,,,,,,,,,,,,,T",
    "T,,,,,,,,,,,,,T",
    "TTTTTT...TTTTTT",
  ],
  props: [
    { prop: "desk_long", at: [2, 8] },
    { prop: "desk_long", at: [4, 9] },
    { prop: "desk_long", at: [11, 8] },
    { prop: "desk_long", at: [3, 11] },
    { prop: "desk_long", at: [10, 11] },
    { prop: "chair_front", at: [12, 9] },
    { prop: "whiteboard", at: [2, 2] },
  ],
  symbols: { if: "임무중", random: { count: 3, troops: ["g4_wasps", "g4_mixed", "g4_bats"] } },
  events: [
    // 주령의 근원 (임무 목표)
    { id: "boss", name: "근원", at: [7, 3], mark: "curse", block: true,
      show: "임무중 && 진행임무 == \"sub_school\"",
      pages: [ { run: "sub_school_boss" } ] },
    // 2장 서브: 폐교 옥상의 주령
    { id: "rooftop", name: "옥상의 주령", at: [7, 3], mark: "curse", block: true,
      show: "임무중 && 진행임무 == \"ch2_sub_rooftop\"",
      pages: [ { run: "ch2_sub_rooftop_boss" } ] },
    // 출구: 포기하고 돌아가기
    { id: "exit", at: [6, 13], w: 3, trigger: "touch", pages: [ { run: "mission_exit" } ] },
  ],
};
