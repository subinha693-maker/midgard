/* ─────────────────────────────────────────
   2장 서브 · 안개 속 기차 (사키 개인 서브 「도쿄 밖 온천 의뢰」)
   · 맨 앞 칸 쪽(오른쪽)에 안개의 주령
   ───────────────────────────────────────── */
DATA.maps.mission_train = {
  name: "기차 · 안개 속",
  tileset: "dorm",
  ground: [
    "#BBBBBBBBBBBBBBBB#",
    "#bbbbbbbbbbbbbbbb#",
    "#,,,,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,,,,#",
    ",,,,,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,,,,#",
    "##################"
  ],
  props: [
    { prop: "window", at: [2, 1] }, { prop: "window", at: [6, 1] }, { prop: "window", at: [10, 1] }, { prop: "window", at: [14, 1] },
    { prop: "chair_front", at: [2, 2] }, { prop: "chair_front", at: [3, 2] },
    { prop: "chair_front", at: [6, 2] }, { prop: "chair_front", at: [7, 2] },
    { prop: "chair_back", at: [2, 5] }, { prop: "chair_back", at: [3, 5] },
    { prop: "chair_back", at: [10, 5] }, { prop: "chair_back", at: [11, 5] },
  ],
  events: [
    { id: "exit", at: [0, 4], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "window", at: [11, 2], mark: "sign", show: "임무중 && 진행임무 == \"ch2_sub_saki\"", pages: [ { run: "ch2_sub_saki_window" } ] },
    { id: "fog", at: [16, 3], h: 2, mark: "curse", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch2_sub_saki\" && 균열_가장자리", pages: [ { run: "ch2_sub_saki_boss" } ] },
  ],
};
