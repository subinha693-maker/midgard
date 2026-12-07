/* ─────────────────────────────────────────
   임무 맵 · 폐교 (m01, m02 임시)
   · encounter : 걸을 때 무작위 전투 { troops, steps: [최소, 최대], if }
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
  encounter: { troops: ["g4_wasps", "g4_mixed", "g4_bats"], steps: [10, 20], if: "임무중" },
  events: [
    // 주령의 근원 (임무 목표)
    { id: "boss", name: "근원", at: [7, 3], mark: "curse", block: true,
      show: "임무중 && (진행임무 == \"m01\" || 진행임무 == \"m02\")",
      pages: [ { run: "mission_school_boss" } ] },
    // 출구: 포기하고 돌아가기
    { id: "exit", at: [6, 13], w: 3, trigger: "touch", pages: [ { run: "mission_exit" } ] },
  ],
};
