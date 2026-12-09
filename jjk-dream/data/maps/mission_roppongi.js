/* ─────────────────────────────────────────
   1장 메인 ① 롯폰기 폐건물 (3급 주령 던전 → 맨 위 방에 근원)
   ───────────────────────────────────────── */
DATA.maps.mission_roppongi = {
  name: "롯폰기 폐건물",
  tileset: "vx_stone",
  ground: [
    "TTTTTTTTTTTTTTTTTT",
    "TWWWWWWWWWWWWWWWWT",
    "T................T",
    "T................T",
    "TTTTTTT....TTTTTTT",
    "TWWWWWT....TWWWWWT",
    "T.........T......T",
    "T.........T......T",
    "T...TTTTTTT...TTTT",
    "T...TWWWWWT...TWWT",
    "T................T",
    "TTTTTT......TTTTTT",
    "TWWWWT......TWWWWT",
    "T................T",
    "T................T",
    "TTTTTTT...TTTTTTTT",
  ],
  props: [
    { prop: "desk_long", at: [12, 6] },
    { prop: "chair_front", at: [15, 7] },
    { prop: "trash_can", at: [1, 13] },
    { prop: "trash_can", at: [2, 6] },
    { prop: "water_cooler", at: [16, 13] },
    { prop: "sofa_brown", at: [3, 13] },   // [6,10] 은 왼쪽 계단 통로를 막아서 옮김
  ],
  symbols: { if: "임무중 && 진행임무 == \"ch1_m1\"", random: { count: 3, troops: ["g3_haikyo", "g3_haikyo2"] } },
  events: [
    { id: "boss", at: [8, 2], w: 2, mark: "curse", block: true,
      show: "임무중 && 진행임무 == \"ch1_m1\"", pages: [ { run: "ch1_m1_boss" } ] },
    { id: "graffiti", at: [16, 6], mark: "sign", pages: [ { run: "ch1_m1_graffiti" } ] },
    { id: "exit", at: [7, 15], w: 3, trigger: "touch", pages: [ { run: "mission_exit" } ] },
  ],
};
