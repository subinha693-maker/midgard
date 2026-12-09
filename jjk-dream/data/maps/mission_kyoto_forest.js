/* ─────────────────────────────────────────
   2장 메인 ② 교토 자매교 교류회 — 단체전의 숲
   · 가운데: 교토 2학년(마이·미와) → 오른쪽 위 공터: 토도 → 맨 안쪽: 하나미
   · 숲에 풀린 2급 주령이 돌아다닌다 (symbols)
   ───────────────────────────────────────── */
DATA.maps.mission_kyoto_forest = {
  name: "교류회 · 고전 뒷숲",
  tileset: "kogen_out",
  ground: [
    "ffffffffffffffffffffffff",
    "fFFFFFFFFFFFFFFFFFFFFFFf",
    "f......tt.......tt.....f",
    "f..,,,,......,,,,......f",
    "f..,,,,..ff..,,,,..ff..f",
    "f........FF........FF..f",
    "ft.....................f",
    "f...ff.......tt........f",
    "f...FF.......tt....,,,,f",
    "f..................,,,,f",
    "f.......ff.............f",
    "f.......FF......ff.....f",
    "f...............FF.....f",
    "ftt...,,,,.............f",
    "......,,,,..........tttf",
    "ffffffffffffffffffffffff"
  ],
  props: [
    { prop: "tree_big", at: [5, 9] },
    { prop: "tree_big", at: [17, 13] },
  ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch2_m2\" && !교류회_하나미",
    random: { count: 4, troops: ["kyoto_curse", "kyoto_curse2"] },
  },
  events: [
    { id: "exit", at: [0, 14], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    // 교토 2학년 (사람이라 도트 대신 목표 표시)
    { id: "kyoto", at: [11, 9], w: 2, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch2_m2\" && !교류회_교토전", pages: [ { run: "ch2_m2_kyoto" } ] },
    { id: "todo", name: "토도", sprite: "todo", at: [17, 6], dir: "left",
      show: "임무중 && 진행임무 == \"ch2_m2\" && 교류회_교토전 && !교류회_토도전", pages: [ { run: "ch2_m2_todo" } ] },
    { id: "hanami", at: [20, 3], w: 2, mark: "curse", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch2_m2\" && 교류회_토도전", pages: [ { run: "ch2_m2_hanami" } ] },
  ],
};
