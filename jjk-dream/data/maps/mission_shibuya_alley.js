/* ─────────────────────────────────────────
   3장 메인 ② 사츠키 「칼집 밖」 — 시부야 뒷골목
   · 가운데쯤 마키와 이야기하는 곳, 오른쪽 끝에 카게 가문의 사자
   ───────────────────────────────────────── */
DATA.maps.mission_shibuya_alley = {
  name: "시부야 · 뒷골목",
  tileset: "vx_stone",
  shade: { color: "#0a0a1a", alpha: 0.38 },
  ground: [
    "UUUUUUUUUUUUUUUUUUUU",
    "VVVVVVVVVVVVVVVVVVVV",
    "U.......UUUU.......U",
    "U.......VVVV.......U",
    "U..................U",
    "U..................U",
    "...................U",
    "U.........~~.......U",
    "UUUUUUUUUUUUUUUUUUUU"
  ],
  props: [
    { prop: "trash_can", at: [3, 4] }, { prop: "vending_black", at: [14, 2] }, { prop: "manhole", at: [7, 6] },
  ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch3_m2_satsuki\" && !사츠키_결별",
    list: [ { troop: "kage_retainers", at: [6, 4], wander: 1, sight: 3 }, { troop: "kage_retainers", at: [13, 6], wander: 1, sight: 3 } ],
  },
  events: [
    { id: "exit", at: [0, 6], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "maki", at: [9, 4], w: 2, mark: "sign", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m2_satsuki\" && !사츠키_결별", pages: [ { run: "ch3_m2_satsuki_maki" } ] },
    { id: "envoy", name: "카게 가문의 사자", sprite: "ef_monk", at: [17, 5], dir: "left",
      show: "임무중 && 진행임무 == \"ch3_m2_satsuki\" && !사츠키_결별", pages: [ { run: "ch3_m2_satsuki_boss" } ] },
  ],
};
