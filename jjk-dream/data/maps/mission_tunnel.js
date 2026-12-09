/* ─────────────────────────────────────────
   서브 · 상점가 터널의 저주
   ───────────────────────────────────────── */
DATA.maps.mission_tunnel = {
  name: "상점가 지하 터널",
  tileset: "vx_stone",
  ground: [
    "UUUUUUUUUUUUUUUUUUUUUU",
    "VVVVVVVVVVVVVVVVVVVVVV",
    "......................",
    "......................",
    "...........~~.........",
    "UUUUUUUUUUUUUUUUUUUUUU",
  ],
  props: [ { prop: "trash_can", at: [5, 2] }, { prop: "vending_black", at: [9, 2] }, { prop: "manhole", at: [15, 3] } ],
  symbols: { if: "임무중 && (진행임무 == \"sub_tunnel\" || 진행임무 == \"ch2_sub_station\")", random: { count: 3, troops: ["g4_bats", "g4_mixed"] } },
  events: [
    { id: "curse", at: [20, 3], mark: "curse", show: "임무중 && 진행임무 == \"sub_tunnel\"", pages: [ { run: "sub_tunnel_boss" } ] },
    { id: "station", at: [20, 3], mark: "curse", show: "임무중 && 진행임무 == \"ch2_sub_station\"", pages: [ { run: "ch2_sub_station_boss" } ] },
    { id: "exit", at: [0, 3], trigger: "touch", pages: [ { run: "mission_exit" } ] },
  ],
};
