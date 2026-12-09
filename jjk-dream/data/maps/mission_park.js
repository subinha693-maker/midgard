/* ─────────────────────────────────────────
   임무 맵 · 시민 공원 (s02 반복 퇴치, 공원 화장실 괴담이 함께 씀)
   · 진행임무 에 따라 목표 이벤트가 다른 곳에 나타난다
   · 왼쪽 끝 길이 출구
   ───────────────────────────────────────── */
DATA.maps.mission_park = {
  name: "시민 공원",
  tileset: "kogen_out",
  ground: [
    "ffffffffffffffffffffff",
    "ffffffffffffffffffffff",
    "fFFFFFFFFFFFFFFFFFFFFf",
    "ftt................ttf",
    "ft.,,,,.===========.tf",
    "f..,,,,.==....=......f",
    "f..,,,,.==.tt.=.,,,,.f",
    "f..,,,,.==.t..=.,,,,.f",
    "f.......==....=.,,,,.f",
    "===============.,,,,.f",
    "ftt..tt....t.......ttf",
    "ffffffffffffffffffffff",
    "ffffffffffffffffffffff",
  ],
  props: [
    { prop: "bench_h",     at: [4, 5] },
    { prop: "bench_h",     at: [17, 5] },
    { prop: "tree_big",    at: [11, 3] },
    { prop: "trash_can",   at: [7, 5] },
    { prop: "vending_blue", at: [20, 7] },
    { prop: "manhole",     at: [12, 9] },
  ],
  symbols: { if: "임무중", random: { count: 3, troops: ["park_g4"] } },
  events: [
    { id: "exit", at: [0, 9], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    // s02: 반복 퇴치
    { id: "s02", at: [17, 8], mark: "curse", show: "진행임무 == \"s02\"", pages: [ { run: "park_s02" } ] },
    // 공원 화장실 괴담 (오른쪽 끝 화장실 앞)
    { id: "toilet", at: [19, 8], mark: "curse", show: "진행임무 == \"sub_toilet\"", pages: [ { run: "sub_toilet_boss" } ] },
    // 2장 요루 개인 서브 「같은 하루」
    { id: "yoru", at: [16, 6], mark: "curse", show: "진행임무 == \"ch2_sub_yoru\"", pages: [ { run: "ch2_sub_yoru_boss" } ] },
  ],
};
