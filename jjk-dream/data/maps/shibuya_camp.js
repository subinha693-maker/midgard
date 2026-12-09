/* ─────────────────────────────────────────
   3장 · 시부야 외곽 임시 천막 (보조감독 이지치)
   · 메인 사이에 돌아오는 곳. 이지치 = 다음 지령·응급 처치(1회), 간이 침상 = 저장, 비품 상자 = 상점
   · 출구 없음 (오늘 밤은 거점으로 돌아가지 않는다)
   ───────────────────────────────────────── */
DATA.maps.shibuya_camp = {
  name: "시부야 외곽 · 임시 천막",
  tileset: "vx_stone",
  shade: { color: "#0a0820", alpha: 0.32 },
  ground: [
    "TTTTTTTTTTTTT",
    "WWWWWWWWWWWWW",
    "T,,,,,,,,,,,T",
    "T,,,,,,,,,,,T",
    "T,,,,,,,,,,,T",
    "T...........T",
    "T...........T",
    "T...........T",
    "T...........T",
    "TTTTTTTTTTTTT"
  ],
  props: [
    { prop: "desk_long", at: [5, 2] },
    { prop: "water_cooler", at: [10, 2] },
    { prop: "bench_h", at: [2, 7] },
  ],
  events: [
    { id: "ijichi", name: "이지치", sprite: "ijichi", at: [6, 3], dir: "down", pages: [ { run: "ch3_camp_ijichi" } ] },
    { id: "cot", at: [2, 3], mark: "sign", pages: [ { run: "ch3_camp_cot" } ] },
    { id: "crate", at: [9, 3], mark: "sign", pages: [ { run: "ch3_camp_crate" } ] },
    { id: "itadori", name: "이타도리", sprite: "itadori", at: [9, 6], dir: "left",
      show: "고죠_봉인 && !OC결말_봄", pages: [ { run: "ch3_camp_itadori" } ] },
    { id: "megumi", name: "메구미", sprite: "megumi", at: [3, 6], dir: "right",
      show: "고죠_봉인", pages: [ { run: "ch3_camp_megumi" } ] },
  ],
};
