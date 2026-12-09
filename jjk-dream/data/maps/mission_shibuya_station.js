/* ─────────────────────────────────────────
   3장 메인 ② 요루 「훔친 시간」 — 시부야역 지하 승강장
   · 가운데에서 같은 순간이 되풀이되고(메구미 이탈), 오른쪽 끝에 승강장의 주령
   · 아래 줄 물웅덩이(~)는 선로 자리
   ───────────────────────────────────────── */
DATA.maps.mission_shibuya_station = {
  name: "시부야역 · 지하 승강장",
  tileset: "vx_stone",
  shade: { color: "#06101a", alpha: 0.36 },
  ground: [
    "TTTTTTTTTTTTTTTTTTTT",
    "WWWWWWWWWWWWWWWWWWWW",
    "T..................T",
    "T....TT......TT....T",
    "T....WW......WW....T",
    "T..................T",
    "...................T",
    "T~~~~~~~~~~~~~~~~~~T",
    "TTTTTTTTTTTTTTTTTTTT"
  ],
  props: [ { prop: "bench_h", at: [2, 2] }, { prop: "bench_h", at: [16, 2] }, { prop: "vending_blue", at: [9, 2] } ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch3_m2_yoru\"",
    list: [ { troop: "shibuya_kaihen", at: [4, 5], wander: 2, sight: 3 } ],
    random: { count: 1, troops: ["shibuya_kaihen", "shibuya_g2"] },
  },
  events: [
    { id: "exit", at: [0, 6], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "loop", at: [9, 5], h: 2, mark: "sign", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m2_yoru\" && 요루_무리 == 0", pages: [ { run: "ch3_m2_yoru_mid" } ] },
    { id: "boss", at: [18, 5], h: 2, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m2_yoru\" && 요루_무리 > 0", pages: [ { run: "ch3_m2_yoru_boss" } ] },
  ],
};
