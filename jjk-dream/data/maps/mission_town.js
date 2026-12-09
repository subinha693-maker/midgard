/* ─────────────────────────────────────────
   2장 서브 · 도쿄 뒷골목 (사츠키 개인 서브 「가문의 첫 일」)
   · 오른쪽 끝에 의뢰 대상(주저사). 왼쪽 끝이 출구
   ───────────────────────────────────────── */
DATA.maps.mission_town = {
  name: "도쿄 · 뒷골목",
  tileset: "vx_stone",
  ground: [
    "UUUUUUUUUUUUUUUUUUUU",
    "VVVVVVVVVVVVVVVVVVVV",
    "U.......UUUU.......U",
    "U.......VVVV.......U",
    "U..................U",
    "U..................U",
    "...................U",
    "U..........~~......U",
    "UUUUUUUUUUUUUUUUUUUU"
  ],
  props: [
    { prop: "trash_can", at: [3, 4] },
    { prop: "vending_black", at: [13, 2] },
    { prop: "manhole", at: [8, 6] },
  ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch2_sub_satsuki\" && 사츠키_첫일 == 0",
    list: [ { troop: "g3_haikyo", at: [6, 4], wander: 2, sight: 3 }, { troop: "g3_haikyo2", at: [14, 6], wander: 2, sight: 3 } ],
  },
  events: [
    { id: "exit", at: [0, 6], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "target", at: [17, 4], mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch2_sub_satsuki\" && 사츠키_첫일 == 0", pages: [ { run: "ch2_sub_satsuki_target" } ] },
    { id: "megumi", name: "메구미", sprite: "megumi", at: [10, 5], dir: "down",
      show: "임무중 && 진행임무 == \"ch2_sub_satsuki\" && 사츠키_첫일 > 0", pages: [ { run: "ch2_sub_satsuki_megumi" } ] },
  ],
};
