/* ─────────────────────────────────────────
   3장 메인 ② 히로 「되감을 수 없는 것」 — 시부야 · 무너진 빌딩
   · 가운데에서 다친 사람을 발견(되감지 못함), 오른쪽 위에 무너진 건물의 주령 (버티기)
   ───────────────────────────────────────── */
DATA.maps.mission_shibuya_ruin = {
  name: "시부야 · 무너진 빌딩",
  tileset: "vx_stone",
  shade: { color: "#1a1008", alpha: 0.32 },
  ground: [
    "TTTTTTTTTTTTTTTTTTTTT",
    "WWWWWWWWWWWWWWWWWWWWW",
    "T.......~~.........TT",
    "T..gg...~~....gg...TT",
    "T..................TT",
    "T.......TTT........TT",
    "T.......WWW.........T",
    "....................T",
    "T..gg.........~~....T",
    "TTTTTTTTTTTTTTTTTTTTT"
  ],
  props: [ { prop: "trash_can", at: [5, 2] }, { prop: "manhole", at: [12, 7] } ],
  symbols: {
    if: "임무중 && 진행임무 == \"ch3_m2_hiro\" && !히로_못되감음",
    list: [ { troop: "shibuya_kaihen", at: [5, 5], wander: 2, sight: 3 } ],
    random: { count: 1, troops: ["shibuya_g2"] },
  },
  events: [
    { id: "exit", at: [0, 7], trigger: "touch", pages: [ { run: "mission_exit" } ] },
    { id: "hurt", name: "다친 사람", sprite: "ef_girl_pink", at: [12, 4], dir: "down",
      show: "임무중 && 진행임무 == \"ch3_m2_hiro\" && !히로_못되감음", pages: [ { run: "ch3_m2_hiro_mid" } ] },
    { id: "boss", at: [18, 3], h: 2, mark: "goal", trigger: "touch",
      show: "임무중 && 진행임무 == \"ch3_m2_hiro\" && 히로_못되감음", pages: [ { run: "ch3_m2_hiro_boss" } ] },
  ],
};
