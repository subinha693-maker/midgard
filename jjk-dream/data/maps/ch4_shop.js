/* ─────────────────────────────────────────
   4장 · 6월의 비품 창고 (이지치의 상점)
   ───────────────────────────────────────── */
DATA.maps.ch4_shop = {
  copyOf: "kogen_shop",
  name: "도쿄 고전 · 비품 창고 (6월)",
  base: true,
  tint: [
    { if: "완료:ch4_m2", color: "#1a0612", alpha: 0.3, mode: "multiply" },
    { color: "#fff0c8", alpha: 0.14, mode: "screen" },
  ],
  portals: [
    { at: [5, 7], to: "ch4_grounds", pos: [20, 15], dir: "down" },
  ],
  events: [
    { id: "ijichi", name: "이지치", sprite: "ijichi", at: [5, 2], dir: "down", pages: [ { run: "kogen_shop" } ] },
    { id: "counter", at: [3, 3], w: 4, pages: [ { run: "kogen_shop" } ] },
  ],
};
