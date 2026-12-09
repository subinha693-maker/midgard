/* ─────────────────────────────────────────
   2장 메인 ③ 주태구상도 — 야소하치 다리 아래 강가 (밤)
   · 다리 두 개로 강을 건너 아래 강가 공터(목표)로
   · legend : 이 맵에서만 쓰는 글자 (강물)
   ───────────────────────────────────────── */
DATA.maps.mission_yasohachi = {
  name: "야소하치 다리 · 강가",
  tileset: "kogen_out",
  legend: {
    "~": { name: "밤의 강물", color: "#16223a", solid: true },
  },
  ground: [
    "ffffffffffffffffffffffff",
    "fFFFFFFFFFFFFFFFFFFFFFFf",
    "f.......,,,,,,,.......tf",
    "........=======........f",
    "f......==.....==.......f",
    "f.....==.......==......f",
    "f~~~~~==~~~~~~~==~~~~~~f",
    "f~~~~~==~~~~~~~==~~~~~~f",
    "f.....==.......==......f",
    "f..tt..............tt..f",
    "f.........,,,,.........f",
    "ffffffffffffffffffffffff"
  ],
  props: [
    { prop: "bench_h", at: [3, 2] },
    { prop: "trash_can", at: [19, 2] },
  ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch2_m3\" && !야소하치_에소전",
    list: [ { troop: "yaso_rot", at: [11, 4], wander: 2 } ],
    random: { count: 2, troops: ["yaso_rot", "yaso_rot2"] },
  },
  events: [
    { id: "exit", at: [0, 3], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "trace", at: [4, 9], mark: "sign", show: "임무중 && 진행임무 == \"ch2_m3\"", pages: [ { run: "ch2_m3_trace" } ] },
    { id: "boss", at: [10, 10], w: 4, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch2_m3\"", pages: [ { run: "ch2_m3_boss" } ] },
  ],
};
