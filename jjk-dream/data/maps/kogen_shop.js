/* ─────────────────────────────────────────
   도쿄 고전 · 비품 창고 — 보조감독관 이지치의 상점
   진열품은 data/shops.js (진행도에 따라 늘어남)
   ───────────────────────────────────────── */
DATA.maps.kogen_shop = {
  name: "도쿄 고전 · 비품 창고",
  tileset: "dorm",
  base: true,
  ground: [
    "#DDDDDDDDD#",
    "#ddddddddd#",
    "#,,,,,,,,,#",
    "#,,,,,,,,,#",
    "#,,,,,,,,,#",
    "#,,,,,,,,,#",
    "#,,,,,,,,,#",
    "#####,#####",
  ],
  props: [
    { prop: "bookshelf",    at: [1, 2] },
    { prop: "bookshelf2",   at: [8, 2] },
    { prop: "desk_long",    at: [3, 3] },
    { prop: "desk_long",    at: [5, 3] },
    { prop: "water_cooler", at: [9, 5] },
    { prop: "shutter",      at: [4, 1] },
  ],
  portals: [
    { at: [5, 7], to: "kogen_grounds", pos: [20, 15], dir: "down" },
  ],
  events: [
    { id: "ijichi", name: "이지치", sprite: "ijichi", at: [5, 2], dir: "down", pages: [ { run: "kogen_shop" } ] },
    // 카운터 너머로 말을 건다
    { id: "counter", at: [3, 3], w: 4, pages: [ { run: "kogen_shop" } ] },
  ],
};
