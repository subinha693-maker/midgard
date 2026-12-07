/* ─────────────────────────────────────────
   1장 메인 ③ 사토미 고교 강당 — 장 보스 마히토
   ───────────────────────────────────────── */
DATA.maps.mission_satomi = {
  name: "사토미 고교 · 강당",
  tileset: "dorm",
  ground: [
    "#BBBBBBBBBBBBB#",
    "#bbbbbbbbbbbbb#",
    "#,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,#",
    "#,,,,,,,,,,,,,#",
    "#######,#######",
  ],
  props: [
    { prop: "window", at: [2, 1] },
    { prop: "window", at: [11, 1] },
    { prop: "double_door", at: [6, 1] },
    { prop: "chair_back", at: [2, 6] }, { prop: "chair_back", at: [3, 6] }, { prop: "chair_back", at: [4, 6] },
    { prop: "chair_back", at: [10, 6] }, { prop: "chair_back", at: [11, 6] }, { prop: "chair_back", at: [12, 6] },
  ],
  events: [
    { id: "mahito", name: "마히토", sprite: "mahito", at: [7, 3], dir: "down",
      show: "임무중 && 진행임무 == \"ch1_m3\"", pages: [ { run: "ch1_m3_mahito" } ] },
    { id: "itadori", name: "이타도리", sprite: "itadori", at: [7, 8], dir: "up", show: "사토미_이타도리_등장 && !파티:itadori" },
  ],
};
