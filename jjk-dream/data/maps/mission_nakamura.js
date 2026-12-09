/* ─────────────────────────────────────────
   2장 서브 · 나카무라 본가 (히로 개인 서브 「나카무라 본가」)
   · 왼쪽 위 책장 = 집안 기록 / 오른쪽 위 = 창고의 주령
   ───────────────────────────────────────── */
DATA.maps.mission_nakamura = {
  name: "나카무라 본가",
  tileset: "dorm",
  ground: [
    "#AAAAAAAAAAAA#",
    "#aaaaaaaaaaaa#",
    "#............#",
    "#............#",
    "#....AAAA....#",
    "#....aaaa....#",
    "#............#",
    "#............#",
    "#............#",
    "#............#",
    "######..######"
  ],
  props: [
    { prop: "bookshelf", at: [2, 2] },
    { prop: "table_dark", at: [6, 7] },
    { prop: "vase", at: [12, 2] },
    { prop: "rug_small", at: [6, 9] },
  ],
  events: [
    { id: "exit", at: [6, 10], w: 2, trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "records", at: [2, 2], w: 2, mark: "sign", show: "임무중 && 진행임무 == \"ch2_sub_hiro\"", pages: [ { run: "ch2_sub_hiro_records" } ] },
    { id: "curse", at: [10, 3], mark: "curse", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch2_sub_hiro\" && 균열_과거", pages: [ { run: "ch2_sub_hiro_boss" } ] },
  ],
};
