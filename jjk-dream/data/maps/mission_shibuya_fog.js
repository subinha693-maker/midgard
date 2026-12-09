/* ─────────────────────────────────────────
   3장 메인 ② 사키 「안개 끝에서」 — 시부야 외곽, 도쿄의 끝
   · 오른쪽으로 갈수록 안개(~). 끝에는 아무것도 없는 하얀 공간
   · 돌아오면(사키_돌아옴) 가운데에 바다 비린내의 주령
   ───────────────────────────────────────── */
DATA.maps.mission_shibuya_fog = {
  name: "도쿄의 끝 · 안개",
  tileset: "kogen_out",
  shade: { color: "#c8c8d8", alpha: 0.18 },
  legend: {
    "~": { name: "하얀 안개", color: "#e8e8f0", solid: true },
  },
  ground: [
    "ffffffffffffffffffffffff",
    "fFFFFFFFFFFFFFFFFFFFFFFf",
    "f...........,,,,,,~~~~~~",
    "f..t.......,,,,,,,~~~~~~",
    "f..........,,,,,,,~~~~~~",
    "f.....=====,,,,,,,~~~~~~",
    "======.....,,,,,,,,,,,,~",
    "f..........,,,,,,,~~~~~~",
    "f..t.......,,,,,,,~~~~~~",
    "ffffffffffffffffffffffff"
  ],
  props: [ { prop: "bench_h", at: [2, 4] } ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch3_m2_saki\" && !사키_도망",
    list: [ { troop: "shibuya_g2b", at: [6, 3], wander: 2, sight: 3 } ],
  },
  events: [
    { id: "exit", at: [0, 6], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "flee", at: [8, 2], h: 7, trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m2_saki\" && !사키_도망", pages: [ { run: "ch3_m2_saki_flee" } ] },
    { id: "edge", at: [22, 6], mark: "sign", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m2_saki\" && 사키_도망 && !사키_돌아옴", pages: [ { run: "ch3_m2_saki_edge" } ] },
    { id: "boss", at: [5, 6], mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m2_saki\" && 사키_돌아옴", pages: [ { run: "ch3_m2_saki_boss" } ] },
  ],
};
