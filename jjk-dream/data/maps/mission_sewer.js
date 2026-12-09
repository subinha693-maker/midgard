/* ─────────────────────────────────────────
   1장 메인 ③ 지하수로 (개변 인간) → 오른쪽 끝 사다리에서 사토미 고교로
   ───────────────────────────────────────── */
DATA.maps.mission_sewer = {
  name: "가와사키 · 지하수로",
  tileset: "vx_stone",
  ground: [
    "TTTTTTTTTTTTTTTTTTTT",
    "TWWWWWWWWWWWWWWWWWWT",
    "T....~~~~~~~~~~~...T",
    "T....~~~~~~~~~~~...T",
    "T..................T",
    "T~~~~...~~~~~~.....T",
    "........~~~~~~..~~~T",
    "T...~.......~~..~~~T",
    "T...~~~~~~..~~.....T",
    "T........~.........T",
    "T........~.........T",
    "TTTTTTTTTTTTTTTTTTTT",
  ],
  props: [],
  symbols: { if: "임무중 && 진행임무 == \"ch1_m3\"", random: { count: 3, troops: ["sewer_kaihen", "sewer_kaihen2"] } },
  events: [
    { id: "kaihen", at: [12, 9], mark: "curse", show: "임무중 && !수로_개변_쓰러뜨림", pages: [ { run: "ch1_m3_kaihen" } ] },
    { id: "ladder", at: [18, 9], mark: "sign", show: "임무중", pages: [ { run: "ch1_m3_ladder" } ] },
    { id: "exit", at: [0, 6], trigger: "touch", pages: [ { run: "mission_exit" } ] },
  ],
};
