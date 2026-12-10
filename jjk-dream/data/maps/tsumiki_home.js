/* ─────────────────────────────────────────
   4장 · 츠미키의 집 (저녁 밥상)
   · VX 타일 (vx_stone 의 나무 바닥 · 베이지 벽) — 장면 전용, 밖으로 나가는 문 없음
   ───────────────────────────────────────── */
DATA.maps.tsumiki_home = {
  name: "츠미키의 집",
  tileset: "vx_stone",
  tint: { color: "#ffb070", alpha: 0.14, mode: "screen" },
  ground: [
    "UUUUUUUUUUU",
    "VVVnVVVnVVV",
    "U,,,,,,,,,U",
    "U,,,,,,,,,U",
    "U,,,,,,,,,U",
    "U,,,,,,,,,U",
    "U,,,,,,,,,U",
    "UUUUUUUUUUU",
  ],
  legend: {
    "n": { name: "창문", tile: ["V", "vxB:0,5"], solid: true },
  },
  props: [
    { prop: "table_light", at: [4, 3] },
    { prop: "bookshelf",   at: [8, 2] },
    { prop: "rug_small",   at: [1, 5] },
    { prop: "tv",          at: [1, 2] },
  ],
  portals: [],
  events: [
    { id: "tsumiki", name: "츠미키", sprite: "tsumiki", at: [6, 3], dir: "left" },
  ],
  start: [3, 4],
};
