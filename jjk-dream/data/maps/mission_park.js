/* ─────────────────────────────────────────
   임무 맵 · 시민 공원 (s01 ~ s04 가 함께 씀)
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
  encounter: { troops: ["park_g4"], steps: [12, 22], if: "임무중 && 진행임무 != \"s03\"" },
  events: [
    { id: "exit", at: [0, 9], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    // s01: 벤치에 들러붙은 주령
    { id: "s01", at: [4, 6], w: 2, mark: "curse", show: "진행임무 == \"s01\"", pages: [ { run: "park_s01" } ] },
    // s02: 반복 퇴치
    { id: "s02", at: [17, 8], mark: "curse", show: "진행임무 == \"s02\"", pages: [ { run: "park_s02" } ] },
    // s03: 떨어진 학생증
    { id: "s03", at: [12, 7], mark: "sign", show: "진행임무 == \"s03\"", pages: [ { run: "park_s03" } ] },
    // s04: 깊은 곳의 기척
    { id: "s04", at: [19, 8], mark: "curse", show: "진행임무 == \"s04\"", pages: [ { run: "park_s04" } ] },
  ],
};
