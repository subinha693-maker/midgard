/* ─────────────────────────────────────────
   3장 메인 ① 시부야 · 장막 — 밤의 번화가 (할로윈 인파의 흔적)
   · 가운데 길에 갇힌 일반인, 오른쪽 끝에 저주사와 1급 주령
   ───────────────────────────────────────── */
DATA.maps.mission_shibuya_street = {
  name: "시부야 · 번화가",
  tileset: "vx_stone",
  shade: { color: "#1a0a2a", alpha: 0.34 },
  ground: [
    "UUUUUUUUUUUUUUUUUUUUUU",
    "VVVVVVVVVVVVVVVVVVVVVV",
    "U.....,,,,....,,,,...U",
    "U....................U",
    "U....UUU.......UUU...U",
    "U....VVV.......VVV....",
    "U.....................",
    "......................",
    "U....UUU.......UUU...U",
    "U....VVV.......VVV...U",
    "UUUUUUUUUUUUUUUUUUUUUU"
  ],
  props: [
    { prop: "vending_black", at: [3, 2] }, { prop: "vending_blue", at: [12, 2] },
    { prop: "trash_can", at: [9, 3] }, { prop: "trash_can", at: [19, 3] },
    { prop: "manhole", at: [11, 7] },
  ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch3_m1\" && !시부야_장막전",
    list: [ { troop: "shibuya_g2", at: [6, 6], wander: 2, sight: 3 }, { troop: "shibuya_g2b", at: [14, 3], wander: 2, sight: 3 } ],
    random: { count: 1, troops: ["shibuya_g2", "shibuya_kaihen"] },
  },
  events: [
    { id: "exit", at: [0, 7], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "people", name: "일반인", sprite: "ef_girl_green", at: [11, 2], dir: "down",
      show: "임무중 && 진행임무 == \"ch3_m1\" && !시부야_구조_끝", pages: [ { run: "ch3_m1_rescue" } ] },
    { id: "boss", at: [21, 5], h: 2, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m1\"", pages: [ { run: "ch3_m1_boss" } ] },
  ],
};
