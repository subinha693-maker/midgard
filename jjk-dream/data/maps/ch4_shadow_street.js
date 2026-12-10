/* ─────────────────────────────────────────
   4장 메인 ③ · 그림자에 잠긴 시부야 (교차로)
   · copyOf: 3장 mission_shibuya_street 의 거리를 빌려 오고 짙은 어둠을 덧씌움
   · 오른쪽 끝 = 시부야역 앞 계단 (우산을 쓴 사키)
   ───────────────────────────────────────── */
DATA.maps.ch4_shadow_street = {
  copyOf: "mission_shibuya_street",
  name: "그림자 속 시부야 · 교차로",
  tint: { color: "#05030c", alpha: 0.52, mode: "multiply" },
  symbols: {
    if: "임무중 && 진행임무 == \"ch4_m3\"",
    list: [ { troop: "ch4_shade_g1", at: [7, 6], wander: 2, sight: 3 }, { troop: "ch4_shade_g2", at: [14, 3], wander: 2, sight: 3 } ],
    random: { count: 1, troops: ["ch4_shade_g1"] },
  },
  events: [
    { id: "exit", at: [0, 7], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "saki", name: "사키", sprite: "saki", at: [19, 6], dir: "left", mark: "goal",
      show: "임무중 && 진행임무 == \"ch4_m3\" && !합류_사키", pages: [ { run: "ch4_m3_saki" } ] },
    { id: "station", at: [21, 5], h: 3, trigger: "touch", pages: [ { run: "ch4_m3_to_station" } ] },
  ],
};
